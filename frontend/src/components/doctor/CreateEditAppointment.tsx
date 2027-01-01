import { useState, type FormEvent } from "react";
import type { Appointment } from "../../utils";
import type { Doctor } from "../../clinic/BookingSlots";
import { PatientPicker, type Person } from "../../clinic/components";
import { today, useResource, useAction } from "../../clinic/hooks";
import api from "../../utils/axiosInstace";

export default function CreateEditAppointment({
  mode,
  appointment: a,
  onBack,
}: {
  mode: string;
  appointment: Appointment | null;
  onBack: () => void;
}) {
  const edit = mode === "edit" && !!a;
  const [person, select] = useState<Person | null>(null);
  const [day, setDay] = useState(a?.appointment_date.slice(0, 10) || today());
  const [selected, setDoctor] = useState(a?.doctor_id || "");
  const doctors = useResource<Doctor[]>("appointment/doctor/all");
  const cities =
    useResource<{ city_id: string; cityname: string }[]>("cities/active");
  const doctor = selected || String(doctors.data?.[0]?.dr_id || "");
  const times = useResource<string[]>(
    doctor && day
      ? "appointment/slots?doctor=" +
          encodeURIComponent(doctor) +
          "&date=" +
          day
      : "",
  );
  const retained =
    edit && day === a.appointment_date.slice(0, 10) && doctor === a.doctor_id
      ? a.appointment_time
      : "";
  const { run, busy } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const payload = {
      ...values,
      doctor_id: doctor,
      patient_id: a?.patient_id || person?.patient_id,
    };
    run(async () => {
      try {
        if (edit) await api.put("appointment/" + a.appointment_id, payload);
        else await api.post("appointment/createappointment", payload);
        onBack();
      } catch (error) {
        times.reload();
        throw error;
      }
    });
  }
  return (
    <div className="clinic">
      <h1>{edit ? "Edit visit" : "Book a visit"}</h1>
      <form onSubmit={submit}>
        <article>
          {edit ? (
            <h2>
              #{a.patient_id} · {a.patient_name} · {a.patient_mobile}
            </h2>
          ) : person ? (
            <>
              <h2>
                #{person.patient_id} · {person.name} · {person.mobile}
              </h2>
              <button
                type="button"
                className="secondary"
                onClick={() => select(null)}
              >
                Change patient
              </button>
            </>
          ) : (
            <>
              <PatientPicker onSelect={select} />
              <h3>Or register a new patient</h3>
              <div className="fields">
                <label>
                  Full name
                  <input name="name" required />
                </label>
                <label>
                  Mobile
                  <input
                    name="mobile"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                  />
                </label>
                <label>
                  Date of birth
                  <input name="dob" type="date" max={today()} />
                </label>
                <label>
                  Gender
                  <select name="gender" required>
                    <option value="">Choose</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>
                  Email
                  <input name="email" type="email" />
                </label>
                <label>
                  Address
                  <input name="address" />
                </label>
                <label>
                  City
                  <select name="city_id">
                    <option value="">Select city</option>
                    {cities.data?.map((c) => (
                      <option key={c.city_id} value={c.city_id}>
                        {c.cityname}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
        </article>
        <article>
          <h2>Schedule</h2>
          <div className="fields">
            <label>
              Doctor
              <select
                required
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
              >
                <option value="">Choose doctor</option>
                {doctors.data?.map((d) => (
                  <option value={d.dr_id} key={d.dr_id}>
                    {d.dr_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Visit date
              <input
                name="appointment_date"
                required
                type="date"
                value={day}
                min={edit ? undefined : today()}
                onChange={(e) => setDay(e.target.value)}
              />
            </label>
            <label>
              Available time (IST)
              <select
                key={doctor + day}
                name="appointment_time"
                required
                defaultValue={retained}
              >
                <option value="">Choose a time</option>
                {[...new Set([retained, ...(times.data || [])])]
                  .filter(Boolean)
                  .map((t) => (
                    <option key={t}>{t}</option>
                  ))}
              </select>
            </label>
            <label>
              Status
              <select name="status" defaultValue={a?.status || "Booked"}>
                {[
                  "Booked",
                  "Confirmed",
                  "Rescheduled",
                  "Completed",
                  "Cancelled",
                  "No show",
                  "scheduled",
                  "Pending",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          {times.data?.length === 0 && !retained && (
            <p>No slots available for this date.</p>
          )}
          {(times.error || doctors.error) && (
            <p role="alert">{times.error || doctors.error}</p>
          )}
          <button disabled={busy}>Save appointment</button>
          <button className="secondary" type="button" onClick={onBack}>
            Back
          </button>
        </article>
      </form>
    </div>
  );
}
