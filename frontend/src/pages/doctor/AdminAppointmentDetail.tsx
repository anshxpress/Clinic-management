import { useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import api from "../../utils/axiosInstace";
import {
  Page,
  PatientPicker,
  Loading,
  type Item,
} from "../../clinic/components";
import { can, today, useAction, useResource } from "../../clinic/hooks";
import { Billing } from "../../clinic/Billing";
import { VisitHistory } from "../../clinic/VisitHistory";

import PrintTest from "./print/PrintTest";
import type {
  AppointmentData,
  AppointmentTest,
  AppointmentMedication,
  ChiefComplaint,
} from "../../utils";

type Visit = AppointmentData & {
  appointment_id: number;
  patient_id: number;
  appointmentCreatedBy: string;
  vitals: string;
  history: string;
  allergies: string;
  advice: string;
  signed_at: string;
};
const clinicalFields = {
  complaints: ["complaint", "duration", "severity"],
  medications: [
    "medicine_name",
    "dosage",
    "frequency",
    "duration",
    "instructions",
  ],
  tests: ["test_name", "instructions"],
};
type Kind = keyof typeof clinicalFields;
type Entry = AppointmentTest | AppointmentMedication | ChiefComplaint;
const titles = {
  complaints: "Chief complaints",
  medications: "Medicines",
  tests: "Diagnostic tests",
};
function Orders({
  visit,
  kind,
  items,
  onUpdate,
  locked,
}: {
  visit: number;
  kind: Kind;
  items: Item[];
  onUpdate: () => void;
  locked: boolean;
}) {
  const url = "appointment/" + visit + "/" + kind;
  const { data, error, reload } = useResource<Entry[]>(url);
  const { run, busy } = useAction();
  const [editing, setEditing] = useState<Entry | null>(null);
  const fields = clinicalFields[kind];
  const columns = kind === "tests" ? [...fields, "stage", "result"] : fields;
  const refresh = () => {
    setEditing(null);
    reload();
    onUpdate();
  };
  const value = (row: Entry | null, key: string) =>
    String(row?.[key as keyof Entry] ?? "");
  return (
    <article>
      <h2>{titles[kind]}</h2>
      {!data ? (
        <Loading error={error} reload={reload} />
      ) : data.length ? (
        <div className="scroll">
          <table data-records="">
            <thead>
              <tr>
                {columns.map((k) => (
                  <th key={k}>{k.replace("_", " ")}</th>
                ))}
                {!locked && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  {columns.map((k) => (
                    <td data-label={k.replaceAll("_", " ")} key={k}>
                      {value(row, k) || "—"}
                    </td>
                  ))}
                  {!locked && (
                    <td data-label="Actions">
                      <button
                        className="secondary"
                        onClick={() => setEditing(row)}
                      >
                        Edit
                      </button>
                      <button
                        className="danger"
                        disabled={busy}
                        onClick={() => {
                          if (confirm("Remove this entry?"))
                            run(async () => {
                              await api.delete(url + "/" + row.id);
                              refresh();
                            });
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No entries yet</p>
      )}
      {!locked && (
        <form
          key={editing?.id || 0}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              values = Object.fromEntries(new FormData(form));
            run(async () => {
              if (editing) await api.put(url + "/" + editing.id, values);
              else await api.post(url, values);
              form.reset();
              refresh();
            });
          }}
        >
          <datalist id={kind}>
            {items
              .filter(
                (i) =>
                  i.active &&
                  ((i.kind === "test" && kind === "tests") ||
                    (i.kind === "medicine" && kind === "medications")),
              )
              .map((i) => (
                <option key={i.id} value={i.name}>
                  {i.unit} · ₹{i.price}
                </option>
              ))}
          </datalist>
          <div className="fields">
            {fields.map((k, i) => (
              <label key={k}>
                {k.replace("_", " ")}
                {!i ? " *" : ""}
                <input
                  list={i ? undefined : kind}
                  autoComplete="off"
                  required={!i}
                  name={k}
                  defaultValue={value(editing, k)}
                />
              </label>
            ))}
            <button disabled={busy}>{editing ? "Update" : "Add"}</button>
            {editing && (
              <button
                className="secondary"
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </article>
  );
}
function Consultation({
  a,
  items,
  reload,
  onUpdate,
}: {
  a: Visit;
  items: Item[];
  reload: () => void;
  onUpdate: () => void;
}) {
  const base = "appointment/" + a.appointment_id;
  const { run, busy } = useAction();
  const locked = !!a.signed_at;
  const docs = useResource<{ id: number; created_at: string }[]>(
    base + "/documents",
  );
  const [tests, setTests] = useState<AppointmentTest[]>([]);
  const testRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({
    contentRef: testRef,
    documentTitle: "Test order",
    onBeforePrint: async () => {
      const result = await api.get(base + "/tests");
      setTests(result.data);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
    },
    onPrintError: () => alert("Unable to load test orders"),
  });
  function openDocument(key: string | number) {
    run(async () => {
      const r = await api.get(base + "/documents/" + key, {
        responseType: "blob",
      });
      const href = URL.createObjectURL(r.data),
        anchor = document.createElement("a");
      anchor.href = href;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
    }, "");
  }
  return (
    <>
      <article>
        <div className="summary">
          <h2>Consultation</h2>
          {locked && <span className="pill">Finalized {a.signed_at}</span>}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const sign =
              (e.nativeEvent as SubmitEvent).submitter?.id === "sign";
            if (
              sign &&
              !confirm(
                "Finalize the saved orders and these notes? Clinical editing will be locked.",
              )
            )
              return;
            const values = Object.fromEntries(new FormData(e.currentTarget));
            run(async () => {
              await api.put(base + "/notes", { ...values, sign });
              reload();
            });
          }}
        >
          <div className="fields">
            {(
              ["history", "allergies", "vitals", "diagnosis", "advice"] as const
            ).map((k) => (
              <label key={k}>
                {k[0].toUpperCase() + k.slice(1)}
                <textarea
                  defaultValue={a[k] || ""}
                  name={k}
                  readOnly={locked}
                />
              </label>
            ))}
          </div>
          {!locked && (
            <>
              <button disabled={busy}>Save notes</button>
              <button id="sign" className="secondary" disabled={busy}>
                Finalize consultation
              </button>
            </>
          )}
        </form>
      </article>
      {(["complaints", "medications", "tests"] as Kind[]).map((k) => (
        <Orders
          key={k}
          visit={a.appointment_id}
          kind={k}
          items={items}
          onUpdate={onUpdate}
          locked={locked}
        />
      ))}
      <article>
        <h2>Documents</h2>
        <p>Printouts include saved entries only.</p>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              const [details, complaints, medications, orders] =
                await Promise.all([
                  api.get(base),
                  api.get(base + "/complaints"),
                  api.get(base + "/medications"),
                  api.get(base + "/tests"),
                ]);
              const { generatePrescriptionPDF } = await import(
                "./print/generatePrescriptionPDF"
              );
              await generatePrescriptionPDF(details.data, {
                complaints: complaints.data,
                medications: medications.data,
                tests: orders.data,
              });
            }, "")
          }
        >
          Prescription PDF
        </button>
        <button className="secondary" onClick={() => print()}>
          Print test order
        </button>
        <div style={{ display: "none" }}>
          <PrintTest data={a} tests={tests} ref={testRef} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              body = new FormData(form);
            run(async () => {
              await api.post(base + "/upload-prescription", body);
              form.reset();
              docs.reload();
              reload();
            });
          }}
        >
          <div className="fields">
            <label>
              Prescription · JPEG, PNG or PDF, up to 5 MB
              <input
                type="file"
                required
                name="prescription"
                accept=".jpg,.jpeg,.png,.pdf"
              />
            </label>
            <button disabled={busy}>Upload prescription</button>
          </div>
        </form>
        {docs.error && <p role="alert">{docs.error}</p>}
        {docs.data?.map((d) => (
          <button
            className="secondary"
            key={d.id}
            onClick={() => openDocument(d.id)}
          >
            View · {d.created_at}
          </button>
        ))}
        {a.uploaded_prescription && !docs.data?.length && (
          <button onClick={() => openDocument("latest")}>
            View prescription
          </button>
        )}
      </article>
    </>
  );
}
function Detail({ id }: { id: string }) {
  const url = "appointment/" + id;
  const { data: a, error, reload } = useResource<Visit>(url);
  const items = useResource<Item[]>("billing/catalog");
  const { busy, run } = useAction();
  const [revision, setRevision] = useState(0);
  if (!a) return <Loading error={error} reload={reload} />;
  const desk = can("doctor", "reception");
  const verify = (patient_id: number) => {
    if (confirm("Confirm patient #" + patient_id + " for this visit?"))
      run(async () => {
        await api.patch(url + "/verify", { patient_id });
        reload();
      });
  };
  return (
    <>
      <article>
        <div className="summary">
          <h2>
            {a.patient_name} · #{a.patient_id}
          </h2>
          <span className="pill">{a.status}</span>
        </div>
        <p>
          {a.patient_mobile} · {a.patient_gender}{" "}
          {a.patient_dob && " · DOB " + String(a.patient_dob).slice(0, 10)}
          <br />
          {a.dr_name} · {a.appointment_date.slice(0, 10)} · {a.appointment_time}
        </p>
        <Link className="action" to="/appointments">
          All appointments
        </Link>
        {desk && (
          <>
            <Link
              className="action"
              to={"/admin-patient-details/" + a.patient_id}
            >
              Patient details
            </Link>
            <VisitHistory patientId={a.patient_id} />
            {a.appointmentCreatedBy === "patient" && a.status === "Booked" && (
              <div className="panel">
                <h3>Verify online booking</h3>
                <p>
                  Confirm the patient's identity before linking an existing
                  chart.
                </p>
                <button disabled={busy} onClick={() => verify(a.patient_id)}>
                  Confirm as new patient
                </button>
                <PatientPicker onSelect={(p) => verify(p.patient_id)} />
              </div>
            )}
            <div className="fields">
              <label>
                Status
                <select
                  disabled={busy}
                  value={a.status}
                  onChange={(e) => {
                    const status = e.target.value;
                    run(async () => {
                      await api.patch(url + "/status", { status });
                      reload();
                    });
                  }}
                >
                  {[
                    "Booked",
                    "Confirmed",
                    "Completed",
                    "Cancelled",
                    "No show",
                    "Rescheduled",
                    "scheduled",
                    "Pending",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {a.appointment_date.slice(0, 10) === today() && (
                <button
                  disabled={busy}
                  onClick={() =>
                    run(
                      () =>
                        api.post("clinic/queue", {
                          appointment_id: id,
                          stage: "Waiting",
                        }),
                      "Checked in",
                    )
                  }
                >
                  Check in
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const next_visit = new FormData(e.currentTarget).get("date");
                run(async () => {
                  await api.patch(url + "/next-visit", { next_visit });
                  reload();
                });
              }}
            >
              <div className="fields">
                <label>
                  Next visit
                  <input
                    key={a.next_visit || ""}
                    type="date"
                    name="date"
                    defaultValue={a.next_visit?.slice(0, 10)}
                  />
                </label>
                <button className="secondary" disabled={busy}>
                  Save follow-up
                </button>
              </div>
            </form>
          </>
        )}
      </article>
      {items.error && <Loading error={items.error} reload={items.reload} />}
      {can("doctor") && (
        <Consultation
          a={a}
          items={items.data || []}
          reload={reload}
          onUpdate={() => setRevision((n) => n + 1)}
        />
      )}
      <Billing
        visit={a.appointment_id}
        items={items.data || []}
        revision={revision}
      />
    </>
  );
}
export default function AdminAppointmentDetail() {
  const { id } = useParams();
  return (
    <Page title={"Visit #" + id}>
      <Detail id={id!} key={id} />
    </Page>
  );
}
