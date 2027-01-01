const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
async function migrate(
  pool = require("./lib/clinic").pool,
  { seed = true } = {},
) {
  const statements = fs
    .readFileSync(path.join(__dirname, "schema.sql"), "utf8")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const sql of statements) await pool.query(sql);
  // Existing deployments may have case-insensitive enums or integer amounts.
  // Report incompatible schemas instead of silently changing existing columns.
  const [cols] = await pool.query("SHOW COLUMNS FROM appointments");
  for (const name of ["fees", "discount", "payment_cash", "payment_online"]) {
    const col = cols.find((c) => c.Field === name);
    assert(col, "Missing appointments." + name);
    if (!/^decimal\(\d+,2\)$/.test(col.Type))
      console.warn(
        "Review precision before using fractional charges: appointments." +
          name,
      );
  }
  // Import existing collected amounts once, dated to the visit when no collection date exists.
  for (const [column, method] of [
    ["payment_cash", "Cash"],
    ["payment_online", "Online"],
  ]) {
    await pool.query(
      "INSERT INTO clinic_payments(appointment_id,amount,method,reference,actor,request_id,paid_at) SELECT a.appointment_id,a." +
        column +
        ",?,'Opening balance','migration',CONCAT('legacy-',?,a.appointment_id),COALESCE(a.appointment_date,NOW()) FROM appointments a WHERE a." +
        column +
        ">0 AND NOT EXISTS(SELECT 1 FROM clinic_invoices i WHERE i.appointment_id=a.appointment_id) AND NOT EXISTS(SELECT 1 FROM clinic_payments p WHERE p.appointment_id=a.appointment_id AND p.method=?)",
      [method, method, method],
    );
  }
  await pool.query(
    "INSERT INTO clinic_lab(test_id,appointment_id,stage) SELECT t.id,t.appointment_id,'Ordered' FROM appointment_tests t LEFT JOIN clinic_lab l ON t.id=l.test_id WHERE l.test_id IS NULL",
  );
  if (!seed) return;
  if (process.env.INIT_ADMIN_EMAIL && process.env.INIT_ADMIN_PASSWORD) {
    const [[existing]] = await pool.query(
      "SELECT COUNT(*) n FROM users WHERE usertype='admin'",
    );
    if (!existing.n) {
      assert(
        process.env.INIT_ADMIN_PASSWORD.length >= 12,
        "Use at least 12 characters",
      );
      await pool.query(
        "INSERT INTO users(userid,username,name,email,password,usertype,isactive) VALUES(?,?,?,?,?,'admin',1)",
        [
          require("crypto").randomUUID(),
          "admin",
          "Administrator",
          process.env.INIT_ADMIN_EMAIL,
          await bcrypt.hash(process.env.INIT_ADMIN_PASSWORD, 12),
        ],
      );
    }
  }
  if (process.env.INIT_DOCTOR_NAME) {
    await pool.query(
      "INSERT INTO doctor(dr_id,dr_name,isactive) SELECT ?,?,1 WHERE NOT EXISTS(SELECT 1 FROM doctor)",
      [require("crypto").randomUUID(), process.env.INIT_DOCTOR_NAME],
    );
  }
}
if (require.main === module) {
  const { pool: defaultPool } = require("./lib/clinic");
  require("./local/profile")
    .migrateLocal(migrate)
    .then(() => console.log("Clinic schema ready"))
    .catch((e) => {
      console.error(e.code || e.message);
      process.exitCode = 1;
    })
    .finally(() => defaultPool.end());
}
module.exports = migrate;
