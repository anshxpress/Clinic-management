import { useParams } from "react-router-dom";
import { useFetch } from "../../utils/useFetch";
import { VisitHistory } from "../../clinic/VisitHistory";
import { Page, Loading } from "../../clinic/components";

export default function AdminPatientDetails() {
  const { id } = useParams();
  const { data, error, refetch } = useFetch<Record<string,string>[]>("patients/show-patient/"+id);
  const patient = data?.[0];
  return (
    <Page title="Patient details">
      {!patient ? (
        <Loading
          error={error || (data ? "Patient not found" : "")}
          reload={refetch}
        />
      ) : (
        <>
          <article>
            <dl className="patient-facts">
              {Object.entries({
                name: "Name",
                mobile: "Mobile",
                email: "Email",
                gender: "Gender",
                dob: "Date of birth",
                address: "Address",
                city: "City",
              }).map(([key, label]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{patient[key] || "—"}</dd>
                </div>
              ))}
            </dl>
          </article>
          <article>
            <VisitHistory patientId={Number(id)} />
          </article>
        </>
      )}
    </Page>
  );
}
