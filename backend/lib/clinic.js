const pool = require("../db").promise();
function check(ok, message = "Invalid input", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { httpStatus: status });
}
const id = (value) => {
  check(
    ["string", "number"].includes(typeof value) &&
      /^[1-9]\d*$/.test(String(value)) &&
      Number.isSafeInteger(Number(value)),
    "Invalid ID",
  );
  return Number(value);
};
function field(value, max = 255, required = false) {
  check(value == null || typeof value === "string", "Expected text");
  const s = value?.trim() || "";
  check(
    s.length <= max && (!required || s.length),
    "Required field missing or too long",
  );
  return s || null;
}
function money(value) {
  check(
    ["string", "number"].includes(typeof value) &&
      /^(0|[1-9]\d{0,7})(\.\d{1,2})?$/.test(String(value)),
    "Enter a positive amount with up to two decimal places",
  );
  return Math.round(Number(value) * 100);
}
const rupees = (cents) => (cents / 100).toFixed(2);
function date(value) {
  check(
    typeof value === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(value) &&
      !isNaN(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value,
    "Invalid date",
  );
  return value;
}
// The clinic operates in India. Persist calendar dates without UTC conversion.
const now = () => new Date(Date.now() + 330 * 60000).toISOString();
async function transaction(job) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const result = await job(c);
    await c.commit();
    return result;
  } catch (err) {
    await c.rollback();
    throw err;
  } finally {
    c.release();
  }
}
const route = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
async function visit(c, key) {
  const [[a]] = await c.query(
    "SELECT * FROM appointments WHERE appointment_id=? AND isActive=1 FOR UPDATE",
    [id(key)],
  );
  check(a, "Visit not found", 404);
  return a;
}
async function audit(c, req, event, key) {
  await c.query(
    "INSERT INTO clinic_audit(actor,event,record_id) VALUES(?,?,?)",
    [req.admin?.userid || "public", event, String(key)],
  );
}
module.exports = {
  pool,
  check,
  id,
  field,
  money,
  rupees,
  date,
  now,
  transaction,
  route,
  visit,
  audit,
};
