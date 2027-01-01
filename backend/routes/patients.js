const router = require("express").Router();
const { pool, route, transaction, audit, check, id } = require("../lib/clinic");
const { patient, addPatient } = require("../lib/schedule");
const query =
  "SELECT p.*,c.cityname AS city FROM patients p LEFT JOIN cities c ON p.city_id=c.city_id WHERE p.isActive=1";
router.get(
  "/show-patients",
  route(async (req, res) =>
    res.json((await pool.query(query + " ORDER BY p.patient_id DESC"))[0]),
  ),
);
router.get(
  "/show-patient/:id",
  route(async (req, res) => {
    const [rows] = await pool.query(query + " AND p.patient_id=?", [
      id(req.params.id),
    ]);
    check(rows.length, "Patient not found", 404);
    res.json(rows);
  }),
);
router.post(
  "/create-patient",
  route(async (req, res) => {
    const insertId = await transaction(async (c) => {
      const key = await addPatient(c, req.body);
      await audit(c, req, "Patient registered", key);
      return key;
    });
    res.status(201).json({ insertId });
  }),
);
async function update(req, res) {
  const key = id(req.params.id),
    archive = req.method === "DELETE";
  await transaction(async (c) => {
    if (archive) {
      const [[visit]] = await c.query(
        "SELECT appointment_id FROM appointments WHERE patient_id=? AND isActive=1 AND status NOT IN ('Completed','Cancelled','No show') LIMIT 1 FOR UPDATE",
        [key],
      );
      check(!visit, "Close open appointments first", 409);
    }
    const [r] = await c.query(
      "UPDATE patients SET ? WHERE patient_id=? AND isActive=1",
      [archive ? { isActive: 0 } : patient(req.body), key],
    );
    check(r.affectedRows, "Patient not found", 404);
    await audit(c, req, archive ? "Patient archived" : "Patient updated", key);
  });
  res.json({ success: true });
}
router.post("/update-patient/:id", route(update));
router.delete(
  "/delete-patient/:id",
  require("../middleware/adminAuth"),
  route(update),
);
module.exports = router;
