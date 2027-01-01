import { Link } from "react-router-dom";
import { Loading } from "./components";
import { useResource } from "./hooks";
import type { Appointment } from "../utils";
export function VisitHistory({ patientId }: { patientId: number }) {
  const { data, error, reload } = useResource<Appointment[]>(
    "appointment/history/patient/" + patientId,
  );
  return (
    <details className="clinic">
      <summary>Visit history · Patient #{patientId}</summary>
      {!data ? (
        <Loading error={error} reload={reload} />
      ) : data.length ? (
        data.map((a) => (
          <div key={a.appointment_id}>
            <Link
              className="action"
              to={"/admin-appointment-detail/" + a.appointment_id}
            >
              {a.appointment_date.slice(0, 10)} · {a.appointment_time} ·{" "}
              {a.dr_name} · {a.status}
            </Link>
          </div>
        ))
      ) : (
        <p>No visits yet</p>
      )}
    </details>
  );
}
