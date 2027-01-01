const { check, field, id, date, now, transaction, audit } = require("./clinic");
const statuses = [
  "Booked",
  "Confirmed",
  "Completed",
  "Cancelled",
  "No show",
  "Rescheduled",
  "scheduled",
  "Pending",
];
function minutes(s) {
  const match = /^(\d{1,2})[:.](\d{2})\s*(am|pm)?$/i.exec(s.trim());
  if (!match) return NaN;
  const [, h, m, period] = match;
  if (+m > 59 || (period ? +h < 1 || +h > 12 : +h > 23)) return NaN;
  return (
    60 * (period ? (+h % 12) + (period.toLowerCase() === "pm" ? 12 : 0) : +h) +
    Number(m)
  );
}
const clock = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
function interval(value) {
  const [start, end] = String(value).split(/\s+to\s+|\s*-\s*/i);
  const a = minutes(start),
    b = end ? minutes(end) : a + 30;
  return [a, b];
}
async function slots(c, doc, day, ignore = 0, lock = false) {
  const [[hours]] = await c.query(
    "SELECT * FROM clinic_schedule WHERE doctor_id=? AND day=?",
    [doc, date(day)],
  );
  if (hours?.closed) return [];
  const [busy] = await c.query(
    "SELECT appointment_time FROM appointments WHERE (doctor_id=? OR doctor_id IS NULL OR doctor_id='') AND DATE(appointment_date)=? AND appointment_id<>? AND isActive=1 AND LOWER(status) NOT IN ('cancelled','no show')" +
      (lock ? " FOR UPDATE" : ""),
    [doc, day, ignore],
  );
  const answer = [],
    current = now();
  for (
    let m = minutes(hours?.opens || "09:00");
    m + 30 <= minutes(hours?.closes || "21:00");
    m += 30
  ) {
    if (day + "T" + clock(m) < current.slice(0, 16)) continue;
    if (
      !busy.some((row) => {
        const [a, b] = interval(row.appointment_time);
        return !Number.isFinite(a + b) || (a < m + 30 && b > m);
      })
    )
      answer.push(clock(m) + " to " + clock(m + 30));
  }
  return answer;
}
function patient(b) {
  const mobile = field(b.mobile, 10, true),
    email = field(b.email, 255);
  check(/^\d{10}$/.test(mobile), "Enter a ten-digit mobile number");
  check(!email || /^\S+@\S+\.\S+$/.test(email), "Invalid email");
  check(
    !b.dob || date(b.dob) <= now().slice(0, 10),
    "Birth date cannot be in the future",
  );
  return {
    name: field(b.name, 160, true),
    mobile,
    email,
    dob: b.dob || null,
    gender: field(b.gender, 30),
    address: field(b.address, 1000),
    city_id: field(b.city_id, 80),
  };
}
async function addPatient(c, b, publicBooking = false) {
  const data = patient(b);
  // Public submissions cannot establish identity. Reception reconciles returning patients.
  if (!publicBooking) {
    const [matches] = await c.query(
      "SELECT patient_id FROM patients WHERE isActive=1 AND mobile=? AND name=? AND dob <=> ? FOR UPDATE",
      [data.mobile, data.name, data.dob],
    );
    check(
      !matches.length,
      "Matching patient already exists. Select the existing record.",
      409,
    );
  }
  const [r] = await c.query("INSERT INTO patients SET ?", {
    ...data,
    isActive: 1,
  });
  return r.insertId;
}
function book(req, publicBooking = false, key = null) {
  return transaction(async (c) => {
    const b = req.body;
    const day = date(publicBooking ? b.date : b.appointment_date);
    const status = publicBooking ? "Booked" : b.status;
    check(statuses.includes(status), "Invalid status");
    const [[d]] = await c.query(
      "SELECT dr_id,dr_name FROM doctor WHERE dr_id=? AND isactive=1 FOR UPDATE",
      [field(b.doctor_id, 80, true)],
    );
    check(d, "Select an available doctor");
    const [[old]] = key
      ? await c.query(
          "SELECT * FROM appointments WHERE appointment_id=? AND isActive=1 FOR UPDATE",
          [key],
        )
      : [[]];
    if (key) check(old, "Visit not found", 404);
    const time = field(publicBooking ? b.time : b.appointment_time, 80, true);
    const moved =
      !old ||
      old.doctor_id !== d.dr_id ||
      old.appointment_date.slice(0, 10) !== day ||
      old.appointment_time !== time;
    if (old && (moved || ["Cancelled", "No show"].includes(status)))
      await ensureUnbilled(c, key, old);
    if (
      !["Cancelled", "No show"].includes(status) &&
      (moved || ["Cancelled", "No show"].includes(old?.status))
    ) {
      check(
        (await slots(c, d.dr_id, day, key || 0, true)).includes(time),
        "Slot unavailable. Choose another time.",
        409,
      );
    }
    const values = {
      doctor_id: d.dr_id,
      dr_name: d.dr_name,
      appointment_date: day,
      appointment_time: time,
      status,
    };
    if (old) {
      check(
        !b.patient_id || Number(b.patient_id) === Number(old.patient_id),
        "Patient cannot be changed during an edit",
      );
      await c.query("UPDATE appointments SET ? WHERE appointment_id=?", [
        values,
        key,
      ]);
      if (moved)
        await c.query("DELETE FROM clinic_queue WHERE appointment_id=?", [key]);
    } else {
      let patientId;
      if (!publicBooking && b.patient_id) {
        const [[p]] = await c.query(
          "SELECT patient_id FROM patients WHERE patient_id=? AND isActive=1 FOR UPDATE",
          [id(b.patient_id)],
        );
        check(p, "Select an active patient");
        patientId = p.patient_id;
      } else
        patientId = await addPatient(
          c,
          publicBooking
            ? { name: b.patientName, mobile: b.mobile, email: b.email }
            : b,
          publicBooking,
        );
      const [[fee]] = await c.query(
        "SELECT price FROM clinic_catalog WHERE kind='consultation' AND active=1 ORDER BY id LIMIT 1",
      );
      const [r] = await c.query("INSERT INTO appointments SET ?", {
        ...values,
        patient_id: patientId,
        appointmentCreatedBy: publicBooking ? "patient" : "doctor",
        isActive: 1,
        ...(fee ? { fees: fee.price } : {}),
      });
      key = r.insertId;
    }
    await audit(c, req, old ? "Visit updated" : "Appointment created", key);
    return publicBooking
      ? { message: "Appointment booked" }
      : { appointment_id: key };
  });
}
async function ensureUnbilled(c, key, a) {
  const [[record]] = await c.query(
    "SELECT id FROM clinic_invoices WHERE appointment_id=? UNION ALL SELECT id FROM clinic_charges WHERE appointment_id=?",
    [key, key],
  );
  check(
    !record && !Number(a.payment_cash) && !Number(a.payment_online),
    "Cannot move or cancel a visit with charges or payments",
    409,
  );
}
module.exports = {
  book,
  slots,
  patient,
  addPatient,
  statuses,
  minutes,
  ensureUnbilled,
};
