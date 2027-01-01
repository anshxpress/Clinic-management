import { useFormikContext } from "formik";
import { useEffect } from "react";
import { useResource } from "./hooks";
export type Doctor = { dr_id: string; dr_name: string };
export function BookingSlots() {
  const { values, setFieldValue } = useFormikContext<{
    doctor_id: string;
    date: string;
    time: string;
  }>();
  const doctors = useResource<Doctor[]>("appointment/doctor/all");
  useEffect(() => {
    if (doctors.data?.length === 1 && !values.doctor_id)
      setFieldValue("doctor_id", doctors.data[0].dr_id);
  }, [doctors.data, values.doctor_id, setFieldValue]);
  const slots = useResource<string[]>(
    values.date && values.doctor_id
      ? "appointment/slots?doctor=" +
          encodeURIComponent(values.doctor_id) +
          "&date=" +
          values.date
      : "",
  );
  useEffect(() => {
    setFieldValue("time", "", false);
  }, [values.doctor_id, values.date, setFieldValue]);
  return (
    <div className="booking-slots">
      <select
        required
        aria-label="Doctor"
        value={values.doctor_id || ""}
        onChange={(e) => setFieldValue("doctor_id", e.target.value)}
      >
        <option value="">Choose doctor</option>
        {doctors.data?.map((d) => (
          <option key={d.dr_id} value={d.dr_id}>
            {d.dr_name}
          </option>
        ))}
      </select>
      <select
        required
        aria-label="Appointment time"
        value={values.time}
        onChange={(e) => setFieldValue("time", e.target.value)}
      >
        <option value="">
          {slots.data?.length === 0
            ? "No slots available"
            : "Select time (IST)"}
        </option>
        {slots.data?.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      {(doctors.error || slots.error) && (
        <button
          type="button"
          onClick={() => {
            doctors.reload();
            slots.reload();
          }}
        >
          Retry loading slots
        </button>
      )}
    </div>
  );
}
