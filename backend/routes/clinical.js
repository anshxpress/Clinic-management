const router = require("express").Router();
const {
  pool,
  check,
  field,
  id,
  visit,
  route,
  transaction,
  audit,
} = require("../lib/clinic");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const upload = require("multer")({
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});
const dir = process.env.CLINIC_DOCUMENTS || path.join(__dirname, "../private");
async function editable(c, key) {
  const a = await visit(c, key);
  const [[notes]] = await c.query(
    "SELECT signed_at FROM clinic_notes WHERE appointment_id=?",
    [key],
  );
  check(!notes?.signed_at, "This consultation is finalized", 409);
  check(
    a.status !== "Cancelled" && a.status !== "No show",
    "Visit closed",
    409,
  );
}
router.put(
  "/:id/notes",
  route(async (req, res) => {
    const key = id(req.params.id);
    const notes = Object.fromEntries(
      ["vitals", "allergies", "history", "diagnosis", "advice"].map((k) => [
        k,
        field(req.body[k], 3000),
      ]),
    );
    await transaction(async (c) => {
      await editable(c, key);
      await c.query(
        "INSERT INTO clinic_notes SET appointment_id=?, ? ON DUPLICATE KEY UPDATE ?",
        [key, notes, notes],
      );
      if (req.body.sign === true) {
        check(notes.diagnosis, "Record a diagnosis before finalizing");
        await c.query(
          "UPDATE clinic_notes SET signed_at=NOW(),signed_by=? WHERE appointment_id=?",
          [req.admin.userid, key],
        );
      }
      await audit(
        c,
        req,
        req.body.sign ? "Consultation signed" : "Clinical notes updated",
        key,
      );
    });
    res.json({ success: true });
  }),
);
for (const [kind, table, fields] of [
  [
    "complaints",
    "appointment_chief_complaints",
    ["complaint", "duration", "severity"],
  ],
  ["tests", "appointment_tests", ["test_name", "instructions"]],
  [
    "medications",
    "appointment_medications",
    ["medicine_name", "dosage", "frequency", "duration", "instructions"],
  ],
]) {
  const base = "/:id/" + kind;
  router.get(
    base,
    route(async (req, res) => {
      const select =
        kind === "tests"
          ? "SELECT t.*,l.stage,l.result FROM appointment_tests t LEFT JOIN clinic_lab l ON t.id=l.test_id"
          : "SELECT t.* FROM " + table + " t";
      const [rows] = await pool.query(
        select +
          " JOIN appointments a ON a.appointment_id=t.appointment_id WHERE a.isActive=1 AND t.appointment_id=? ORDER BY t.id",
        [id(req.params.id)],
      );
      res.json(rows);
    }),
  );
  async function save(req, res) {
    const key = id(req.params.id),
      row = req.params.row ? id(req.params.row) : null;
    const remove = req.method === "DELETE";
    const data = remove
      ? null
      : Object.fromEntries(
          fields.map((k, i) => [
            k,
            field(
              req.body[k],
              k === "instructions" ? 2000 : i === 0 ? 255 : 120,
              i === 0,
            ),
          ]),
        );
    const result = await transaction(async (c) => {
      await editable(c, key);
      if (row) {
        const [[billed]] = await c.query(
          "SELECT id FROM clinic_charges WHERE appointment_id=? AND kind=? AND source_id=?",
          [key, kind === "tests" ? "test" : "medicine", row],
        );
        check(
          !billed || kind === "complaints",
          "Remove the linked charge before changing this item",
          409,
        );
        if (kind === "tests") {
          const [[lab]] = await c.query(
            "SELECT stage FROM clinic_lab WHERE test_id=? FOR UPDATE",
            [row],
          );
          check(
            !lab || ["Ordered", "Cancelled"].includes(lab.stage),
            "Test already in progress",
            409,
          );
          if (remove)
            await c.query(
              "DELETE FROM clinic_lab WHERE test_id=? AND appointment_id=?",
              [row, key],
            );
        }
        const [r] = await c.query(
          (remove ? "DELETE FROM " + table : "UPDATE " + table + " SET ?") +
            " WHERE id=? AND appointment_id=?",
          remove ? [row, key] : [data, row, key],
        );
        check(r.affectedRows, "Entry not found", 404);
      } else {
        const [r] = await c.query("INSERT INTO " + table + " SET ?", {
          ...data,
          appointment_id: key,
        });
        if (kind === "tests")
          await c.query(
            "INSERT INTO clinic_lab(test_id,appointment_id,stage) VALUES(?,?,'Ordered')",
            [r.insertId, key],
          );
        await audit(c, req, "Added " + kind, r.insertId);
        return r.insertId;
      }
      await audit(c, req, (remove ? "Removed " : "Edited ") + kind, row);
      return row;
    });
    res.status(row ? 200 : 201).json({ id: result });
  }
  router.post(base, route(save));
  router.put(base + "/:row", route(save));
  router.delete(base + "/:row", route(save));
}
router.post(
  "/:id/upload-prescription",
  upload.single("prescription"),
  route(async (req, res) => {
    const key = id(req.params.id),
      bytes = req.file?.buffer;
    check(bytes, "Select a document");
    const ext =
      bytes.subarray(0, 5).toString() === "%PDF-"
        ? "pdf"
        : bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
          ? "png"
          : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
            ? "jpg"
            : null;
    check(ext, "Select a JPEG, PNG or PDF");
    const filename = crypto.randomUUID() + "." + ext;
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, filename), bytes, { flag: "wx" });
    try {
      await transaction(async (c) => {
        const a = await visit(c, key);
        if (a.uploaded_prescription) {
          await c.query(
            "INSERT INTO clinic_documents(appointment_id,kind,filename) SELECT ?,'prescription',? WHERE NOT EXISTS (SELECT 1 FROM clinic_documents WHERE appointment_id=? AND filename=?)",
            [key, a.uploaded_prescription, key, a.uploaded_prescription],
          );
        }
        await c.query(
          "INSERT INTO clinic_documents(appointment_id,kind,filename) VALUES(?,'prescription',?)",
          [key, filename],
        );
        await c.query(
          "UPDATE appointments SET uploaded_prescription=? WHERE appointment_id=?",
          [filename, key],
        );
        await audit(c, req, "Document added", key);
      });
    } catch (e) {
      await fs.unlink(path.join(dir, filename));
      throw e;
    }
    res.json({ file: filename });
  }),
);
router.get(
  "/:id/documents",
  route(async (req, res) => {
    const [rows] = await pool.query(
      "SELECT id,created_at FROM clinic_documents WHERE appointment_id=? ORDER BY id DESC",
      [id(req.params.id)],
    );
    res.json(rows);
  }),
);
router.get(
  "/:id/documents/:doc",
  route(async (req, res) => {
    const key = id(req.params.id);
    const [[doc]] =
      req.params.doc === "latest"
        ? await pool.query(
            "SELECT uploaded_prescription filename FROM appointments WHERE appointment_id=? AND isActive=1",
            [key],
          )
        : await pool.query(
            "SELECT filename FROM clinic_documents WHERE appointment_id=? AND id=?",
            [key, id(req.params.doc)],
          );
    check(
      doc?.filename && /^[\w-]+\.(pdf|png|jpe?g)$/i.test(doc.filename),
      "Document unavailable",
      404,
    );
    const root = doc.filename.startsWith("prescription_")
      ? path.join(__dirname, "../uploads/prescriptions")
      : dir;
    await audit(pool, req, "Document opened", key);
    res.sendFile(doc.filename, { root, cacheControl: false });
  }),
);
module.exports = router;
