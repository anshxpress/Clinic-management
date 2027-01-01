const router = require("express").Router();
const {
  pool,
  route,
  date,
  check,
  id,
  visit,
  transaction,
  field,
  audit,
  now,
  money,
  rupees,
} = require("../lib/clinic");
const { minutes } = require("../lib/schedule");
const admin = require("../middleware/adminAuth");
const desk = admin.allow("doctor", "reception");
const finance = admin.allow("accounts");
const pharmacy = admin.allow("pharmacy");
const lab = admin.allow("lab", "doctor");
function list(path, auth, sql, args = () => []) {
  router.get(
    path,
    auth,
    route(async (req, res) => res.json((await pool.query(sql, args(req)))[0])),
  );
}
list(
  "/doctors",
  admin,
  "SELECT dr_id, dr_name, email, mobile, category, isactive FROM doctor ORDER BY dr_name",
);
list("/audit", admin, "SELECT * FROM clinic_audit ORDER BY id DESC LIMIT 200");
list(
  "/expenses",
  finance,
  "SELECT * FROM clinic_expenses ORDER BY spent_on DESC,id DESC LIMIT 200",
);
list(
  "/dues",
  admin.allow("accounts", "reception"),
  "SELECT i.id,i.appointment_id,p.name,i.total,i.total-COALESCE((SELECT SUM(amount) FROM clinic_payments t WHERE t.appointment_id=i.appointment_id),0) balance FROM clinic_invoices i JOIN appointments a ON a.appointment_id=i.appointment_id JOIN patients p ON p.patient_id=a.patient_id HAVING balance>0 ORDER BY i.id DESC",
);
list(
  "/batches",
  admin.allow("pharmacy", "accounts", "reception", "doctor"),
  "SELECT b.*,i.name FROM clinic_batches b JOIN clinic_catalog i ON i.id=b.item_id ORDER BY expiry",
);
list(
  "/schedule",
  desk,
  "SELECT s.*,d.dr_name FROM clinic_schedule s JOIN doctor d ON s.doctor_id=d.dr_id ORDER BY s.day DESC LIMIT 200",
);
list(
  "/follow-ups",
  desk,
  "SELECT a.appointment_id,a.next_visit,p.name,p.mobile,a.dr_name FROM appointments a JOIN patients p ON p.patient_id=a.patient_id WHERE a.isActive=1 AND a.next_visit IS NOT NULL AND a.status NOT IN ('Cancelled','No show') ORDER BY a.next_visit",
);
list(
  "/queue",
  desk,
  "SELECT q.*,p.name,a.dr_name FROM clinic_queue q JOIN appointments a ON a.appointment_id=q.appointment_id JOIN patients p ON p.patient_id=a.patient_id WHERE q.day=? AND a.isActive=1 AND a.status NOT IN('Cancelled','No show','Completed') ORDER BY token",
  () => [now().slice(0, 10)],
);
list(
  "/lab",
  lab,
  "SELECT l.*,t.test_name,t.instructions,p.name,p.patient_id,a.appointment_date FROM clinic_lab l JOIN appointment_tests t ON t.id=l.test_id JOIN appointments a ON a.appointment_id=l.appointment_id JOIN patients p ON p.patient_id=a.patient_id WHERE a.isActive=1 AND a.status NOT IN ('Cancelled','No show') ORDER BY l.stage IN ('Reviewed','Cancelled'),l.test_id DESC",
);
function action(path, auth, fn) {
  router.post(
    path,
    auth,
    route(async (req, res) => {
      await transaction(async (c) => {
        const key = await fn(c, req.body, req);
        await audit(c, req, path.slice(1) + " updated", key);
      });
      res.json({ success: true });
    }),
  );
}
action("/doctors", admin, async (c, b) => {
  const key = b.dr_id
    ? field(b.dr_id, 80, true)
    : "dr" + require("crypto").randomInt(1000000, 10000000);
  const values = {
    dr_name: field(b.dr_name, 120, true),
    category: field(b.category, 120),
    email: field(b.email, 255),
    mobile: field(b.mobile, 30),
    isactive: b.isactive ? 1 : 0,
  };
  if (b.dr_id) {
    const [[d]] = await c.query(
      "SELECT dr_id FROM doctor WHERE dr_id=? FOR UPDATE",
      [key],
    );
    check(d, "Doctor not found", 404);
    if (!values.isactive) {
      const [[pending]] = await c.query(
        "SELECT appointment_id FROM appointments WHERE doctor_id=? AND isActive=1 AND status NOT IN ('Completed','Cancelled','No show') LIMIT 1",
        [key],
      );
      check(!pending, "Reassign or close existing visits first", 409);
    }
    await c.query("UPDATE doctor SET ? WHERE dr_id=?", [values, key]);
  } else await c.query("INSERT INTO doctor SET ?", { ...values, dr_id: key });
  return key;
});
action("/expenses", finance, async (c, b, req) => {
  const amount = money(b.amount);
  check(amount > 0);
  const [r] = await c.query("INSERT INTO clinic_expenses SET ?", {
    category: field(b.category, 80, true),
    description: field(b.description),
    amount: rupees(amount),
    spent_on: date(b.spent_on),
    actor: req.admin.userid,
  });
  return r.insertId;
});
action("/batches", pharmacy, async (c, b, req) => {
  const [[item]] = await c.query(
    "SELECT id,cost FROM clinic_catalog WHERE id=? AND active=1 AND kind='medicine' FOR UPDATE",
    [id(b.item_id)],
  );
  check(
    item && date(b.expiry) >= now().slice(0, 10),
    "Select an active medicine and a valid expiry",
  );
  const [r] = await c.query("INSERT INTO clinic_batches SET ?", {
    item_id: item.id,
    batch: field(b.batch, 80, true),
    supplier: field(b.supplier, 140),
    expiry: b.expiry,
    stock: id(b.stock),
    received: id(b.stock),
  });
  await c.query("INSERT INTO clinic_stock_log(batch_id,movement,qty,unit_cost,reference,actor) VALUES(?,?,?,?,?,?)",[r.insertId,"Receipt",id(b.stock),rupees(money(b.unit_cost || item.cost || 0)),field(b.reference,100),req.admin.userid]);
  return r.insertId;
});
list("/stock-log",pharmacy,"SELECT m.*,b.batch,b.supplier,i.name FROM clinic_stock_log m JOIN clinic_batches b ON m.batch_id=b.id JOIN clinic_catalog i ON i.id=b.item_id ORDER BY m.id DESC LIMIT 500");
action("/stock-log",pharmacy,async(c,b,req)=>{
 const qty=id(b.qty);
 const [[batch]]=await c.query("SELECT * FROM clinic_batches WHERE id=? FOR UPDATE",[id(b.batch_id)]);
 check(batch&&batch.stock>=qty,"Select an available batch with enough units",409);
 check(["Supplier return","Write-off"].includes(b.movement),"Invalid stock movement");
 const [[receipt]]=await c.query("SELECT unit_cost FROM clinic_stock_log WHERE batch_id=? AND movement='Receipt' LIMIT 1",[batch.id]);
 await c.query("UPDATE clinic_batches SET stock=stock-? WHERE id=?",[qty,batch.id]);
 const [r]=await c.query("INSERT INTO clinic_stock_log(batch_id,movement,qty,unit_cost,reference,actor) VALUES(?,?,?,?,?,?)",[batch.id,b.movement,-qty,receipt?.unit_cost??null,field(b.reference,100,true),req.admin.userid]);
 return r.insertId;
});
action("/schedule", admin, async (c, b) => {
  const [[doc]] = await c.query(
    "SELECT dr_id FROM doctor WHERE dr_id=? FOR UPDATE",
    [field(b.doctor_id, 80, true)],
  );
  check(
    doc && date(b.day) >= now().slice(0, 10),
    "Choose a doctor and a current or future date",
  );
  const opens = field(b.opens, 5, true),
    closes = field(b.closes, 5, true);
  check(minutes(opens) + 30 <= minutes(closes), "Invalid working hours");
  const [[existing]] = await c.query(
    "SELECT appointment_id FROM appointments WHERE doctor_id=? AND DATE(appointment_date)=? AND isActive=1 AND status NOT IN ('Cancelled','No show') LIMIT 1 FOR UPDATE",
    [b.doctor_id, b.day],
  );
  check(
    !existing,
    "Reschedule existing visits before changing availability",
    409,
  );
  const values = { opens, closes, closed: b.closed ? 1 : 0 };
  await c.query(
    "INSERT INTO clinic_schedule SET doctor_id=?,day=?,? ON DUPLICATE KEY UPDATE ?",
    [b.doctor_id, b.day, values, values],
  );
  return b.doctor_id;
});
action("/queue", desk, async (c, b) => {
  const a = await visit(c, b.appointment_id),
    day = now().slice(0, 10);
  check(
    a.appointment_date.slice(0, 10) === day &&
      !["Cancelled", "Completed", "No show"].includes(a.status),
    "Only today's open visits can check in",
  );
  check(["Waiting", "In consultation"].includes(b.stage));
  const [[existing]] = await c.query(
    "SELECT token FROM clinic_queue WHERE appointment_id=? FOR UPDATE",
    [a.appointment_id],
  );
  if (existing)
    await c.query("UPDATE clinic_queue SET stage=? WHERE appointment_id=?", [
      b.stage,
      a.appointment_id,
    ]);
  else {
    const [[last]] = await c.query(
      "SELECT token FROM clinic_queue WHERE day=? ORDER BY token DESC LIMIT 1 FOR UPDATE",
      [day],
    );
    await c.query("INSERT INTO clinic_queue SET ?", {
      appointment_id: a.appointment_id,
      day,
      stage: b.stage,
      token: (last?.token || 0) + 1,
    });
  }
  return a.appointment_id;
});
action("/lab", lab, async (c, b, req) => {
  const test = id(b.test_id);
  check(
    [
      "Ordered",
      "Collected",
      "Processing",
      "Reported",
      "Reviewed",
      "Cancelled",
    ].includes(b.stage),
  );
  check(
    b.stage !== "Reviewed" || req.admin.usertype !== "lab",
    "Doctor review required",
    403,
  );
  const result = field(
    b.result,
    5000,
    ["Reported", "Reviewed"].includes(b.stage),
  );
  if (b.stage === "Cancelled") {
    const [[billed]] = await c.query(
      "SELECT id FROM clinic_charges WHERE source_id=? AND kind='test' FOR UPDATE",
      [test],
    );
    check(!billed, "Cannot cancel a billed order", 409);
  }
  const [r] = await c.query(
    "UPDATE clinic_lab SET stage=?,result=? WHERE test_id=? AND stage NOT IN ('Reviewed','Cancelled')",
    [b.stage, result, test],
  );
  check(r.affectedRows, "Test closed or unavailable", 409);
  return test;
});
module.exports = router;
