const router = require("express").Router();
const admin = require("../middleware/adminAuth");
const {
  pool,
  transaction,
  route,
  check,
  audit,
  field,
  date,
  id,
  visit,
} = require("../lib/clinic");
const { book, slots, statuses, ensureUnbilled } = require("../lib/schedule");
const clinical = admin.allow("doctor");
const reception = admin.allow("doctor", "reception");

router.get(
  "/doctor/all",
  route(async (req, res) =>
    res.json(
      (
        await pool.query(
          "SELECT dr_id,dr_name FROM doctor WHERE isactive=1 ORDER BY dr_name",
        )
      )[0],
    ),
  ),
);
router.get(
  "/slots",
  route(async (req, res) =>
    res.json(
      await slots(pool, field(req.query.doctor, 80, true), req.query.date),
    ),
  ),
);
router.post(
  "/create-appointment-by-user",
  route(async (req, res) => res.json(await book(req, true))),
);
router.use(admin.staff);
router.use("/stats", admin.allow("accounts"), require("./reports"));
router.get(
  "/dashboardsummary",
  admin,
  route(async (req, res) => {
    const [[summary]] = await pool.query(
      "SELECT COUNT(*) total,COUNT(CASE WHEN status='Completed' THEN 1 END) completed,COUNT(CASE WHEN status NOT IN('Completed','Cancelled','No show') THEN 1 END) pending,(SELECT COUNT(*) FROM feedbacks WHERE isActive=1) feedbacks FROM appointments WHERE isActive=1",
    );
    const [[today]] = await pool.query(
      "SELECT COUNT(*) visits,COUNT(CASE WHEN status='Completed' THEN 1 END) completed,(SELECT COALESCE(SUM(amount),0) FROM clinic_payments WHERE DATE(paid_at)=CURDATE()) collected,(SELECT COUNT(*) FROM clinic_queue q JOIN appointments a ON q.appointment_id=a.appointment_id WHERE q.day=CURDATE() AND a.isActive=1 AND a.status NOT IN ('Completed','Cancelled','No show') AND q.stage='Waiting') waiting,(SELECT COUNT(*) FROM appointments WHERE next_visit<=CURDATE() AND isActive=1 AND status NOT IN ('Cancelled','No show')) followups,(SELECT COUNT(*) FROM clinic_lab l JOIN appointments a ON a.appointment_id=l.appointment_id WHERE l.stage NOT IN ('Reviewed','Cancelled') AND a.isActive=1 AND a.status NOT IN ('Cancelled','No show')) tests FROM appointments WHERE isActive=1 AND DATE(appointment_date)=CURDATE()",
    );
    res.json({ ...summary, today });
  }),
);
router.get(
  "/patient-search",
  reception,
  route(async (req, res) => {
    const q = field(req.query.query, 160, true);
    check(q.length >= 2 || /^\d$/.test(q), "Enter at least two characters");
    const [rows] = await pool.query(
      "SELECT patient_id,name,mobile,gender,dob FROM patients WHERE isActive=1 AND (patient_id=? OR mobile=? OR email=? OR name LIKE ?) ORDER BY name LIMIT 25",
      [/^\d+$/.test(q) ? q : 0, q, q, "%" + q + "%"],
    );
    res.json(rows);
  }),
);
router.get(
  "/history/patient/:id",
  reception,
  route(async (req, res) => {
    const [rows] = await pool.query(
      "SELECT a.appointment_id,a.appointment_date,a.appointment_time,a.status,a.next_visit,a.dr_name FROM appointments a WHERE a.patient_id=? AND a.isActive=1 ORDER BY a.appointment_date DESC,a.appointment_id DESC",
      [id(req.params.id)],
    );
    res.json(rows);
  }),
);
router.get(
  ["/", "/allappointments"],
  admin.allow("doctor", "reception", "accounts"),
  route(async (req, res) => {
    const { search, status, date: day } = req.query;
    const page = id(req.query.page || 1),
      limit = Math.min(100, id(req.query.limit || 10));
    let sql =
      " FROM appointments a JOIN patients p ON a.patient_id=p.patient_id WHERE a.isActive=1";
    const args = [];
    if (search) {
      sql +=
        " AND (p.name LIKE ? OR p.mobile LIKE ? OR p.email LIKE ? OR CAST(a.patient_id AS CHAR)=?)";
      const q = field(search, 160, true);
      args.push("%" + q + "%", "%" + q + "%", "%" + q + "%", q);
    }
    if (status) {
      sql += " AND a.status=?";
      args.push(field(status, 40, true));
    }
    if (req.query.doctor) {
      sql += " AND a.doctor_id=?";
      args.push(field(req.query.doctor, 80, true));
    }
    if (day) {
      sql += " AND DATE(a.appointment_date)=?";
      args.push(date(day));
    }
    const [[{ total }]] = await pool.query("SELECT COUNT(*) total" + sql, args);
    const [data] = await pool.query(
      "SELECT a.appointment_id,a.patient_id,a.doctor_id,a.dr_name,a.appointmentCreatedBy,a.appointment_date,a.appointment_time,a.status,a.payment_status,p.name patient_name,p.mobile patient_mobile,p.gender,p.email" +
        sql +
        " ORDER BY a.appointment_date DESC,a.appointment_time,a.appointment_id DESC LIMIT ? OFFSET ?",
      [...args, limit, (page - 1) * limit],
    );
    res.json(
      req.path === "/allappointments"
        ? data
        : { data, page, limit, total, totalPages: Math.ceil(total / limit) },
    );
  }),
);
router.post(
  "/createappointment",
  reception,
  route(async (req, res) => res.status(201).json(await book(req))),
);
router.put(
  "/:id",
  reception,
  route(async (req, res) =>
    res.json(await book(req, false, id(req.params.id))),
  ),
);
router.patch(
  "/:id/status",
  reception,
  route(async (req, res) => {
    const status = req.body.status;
    check(statuses.includes(status), "Unknown status");
    const key = id(req.params.id);
    await transaction(async (c) => {
      const a = await visit(c, key);
      if (["Cancelled", "No show"].includes(a.status))
        check(false, "Rebook using Edit to check slot availability", 409);
      if (["Cancelled", "No show"].includes(status))
        await ensureUnbilled(c, key, a);
      await c.query("UPDATE appointments SET status=? WHERE appointment_id=?", [
        status,
        key,
      ]);
      await audit(c, req, "Status: " + status, key);
    });
    res.json({ status });
  }),
);
router.patch(
  "/:id/next-visit",
  reception,
  route(async (req, res) => {
    const key = id(req.params.id);
    const next = req.body.next_visit ? date(req.body.next_visit) : null;
    await transaction(async (c) => {
      const a = await visit(c, key);
      check(
        !next || next >= a.appointment_date.slice(0, 10),
        "Follow-up precedes visit",
      );
      await c.query(
        "UPDATE appointments SET next_visit=? WHERE appointment_id=?",
        [next, key],
      );
      await audit(c, req, "Follow-up updated", key);
    });
    res.json({ next_visit: next });
  }),
);
router.patch(
  "/:id/verify",
  reception,
  route(async (req, res) => {
    const key = id(req.params.id),
      pid = id(req.body.patient_id);
    await transaction(async (c) => {
      const a = await visit(c, key);
      check(
        a.appointmentCreatedBy === "patient" && a.status === "Booked",
        "Only new online bookings can be verified",
        409,
      );
      await ensureUnbilled(c, key, a);
      const [[used]] = await c.query(
        "SELECT appointment_id FROM clinic_notes WHERE appointment_id=? UNION ALL SELECT appointment_id FROM appointment_chief_complaints WHERE appointment_id=? UNION ALL SELECT appointment_id FROM appointment_tests WHERE appointment_id=? UNION ALL SELECT appointment_id FROM appointment_medications WHERE appointment_id=? UNION ALL SELECT appointment_id FROM clinic_documents WHERE appointment_id=?",
        Array(5).fill(key),
      );
      check(
        !used && !a.uploaded_prescription,
        "Cannot relink a clinical record",
        409,
      );
      const [[p]] = await c.query(
        "SELECT patient_id FROM patients WHERE patient_id=? AND isActive=1 FOR UPDATE",
        [pid],
      );
      check(p, "Patient not found", 404);
      await c.query(
        "UPDATE appointments SET patient_id=?,status='Confirmed' WHERE appointment_id=?",
        [pid, key],
      );
      if (pid !== a.patient_id)
        await c.query(
          "UPDATE patients SET isActive=0 WHERE patient_id=? AND NOT EXISTS(SELECT 1 FROM appointments WHERE patient_id=?)",
          [a.patient_id, a.patient_id],
        );
      await audit(
        c,
        req,
        "Patient verified " + a.patient_id + " to " + pid,
        key,
      );
    });
    res.json({ success: true });
  }),
);
router.delete(
  "/:id",
  admin,
  route(async (req, res) => {
    const key = id(req.params.id);
    await transaction(async (c) => {
      const a = await visit(c, key);
      await ensureUnbilled(c, key, a);
      check(a.status !== "Completed", "Cannot archive a completed visit", 409);
      await c.query(
        "UPDATE appointments SET isActive=0 WHERE appointment_id=?",
        [key],
      );
      await audit(c, req, "Visit archived", key);
    });
    res.json({ success: true });
  }),
);
router.get(
  "/:id",
  admin.allow("doctor", "reception", "accounts"),
  route(async (req, res) => {
    const key = id(req.params.id);
    const [[a]] = await pool.query(
      "SELECT a.*,p.name patient_name,p.mobile patient_mobile,p.gender patient_gender,p.dob patient_dob,d.email dr_email,d.category,d.full_address dr_full_address FROM appointments a JOIN patients p ON p.patient_id=a.patient_id LEFT JOIN doctor d ON d.dr_id=a.doctor_id WHERE a.appointment_id=? AND a.isActive=1",
      [key],
    );
    check(a, "Visit not found", 404);
    if (["admin", "doctor"].includes(req.admin.usertype)) {
      const [[notes]] = await pool.query(
        "SELECT * FROM clinic_notes WHERE appointment_id=?",
        [key],
      );
      res.json({ ...a, ...notes });
    } else {
      const {
        patient_name,
        patient_mobile,
        patient_id,
        appointment_date,
        appointment_time,
        dr_name,
        status,
        appointmentCreatedBy,
        next_visit,
      } = a;
      res.json({
        appointment_id: key,
        patient_name,
        patient_mobile,
        patient_id,
        appointment_date,
        appointment_time,
        dr_name,
        status,
        appointmentCreatedBy,
        next_visit,
      });
    }
  }),
);
router.use(clinical, require("./clinical"));
module.exports = router;
