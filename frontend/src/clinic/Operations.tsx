import Management, {StockLedger} from "./Management";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../utils/axiosInstace";
import { Loading, Page, type Item } from "./components";
import { can, currency, today, useAction, useResource } from "./hooks";
import type { Doctor } from "./BookingSlots";

const titles: Record<string, string> = {
  management:"Clinic settings & reviews",
  doctors: "Doctor directory",
  catalog: "Prices & services",
  batches: "Pharmacy stock",
  lab: "Laboratory",
  expenses: "Clinic expenses",
  dues: "Outstanding bills",
  schedule: "Doctor hours",
  staff: "Staff access",
  audit: "Activity log",
  queue: "Today's queue",
  "follow-ups": "Follow-ups",
};
const labels: Record<string, string> = {
  medicine: "Medicines",
  test: "Diagnostic tests",
  consultation: "Consultation",
  procedure: "Procedures",
};
const fields: Record<string, string[]> = {
  doctors: ["dr_name", "category", "email", "mobile", "isactive"],
  batches: ["name", "batch", "supplier", "expiry", "received", "stock"],
  lab: [
    "patient_id",
    "name",
    "appointment_date",
    "test_name",
    "instructions",
    "stage",
    "result",
  ],
  expenses: ["spent_on", "category", "description", "amount"],
  dues: ["name", "total", "balance"],
  schedule: ["dr_name", "day", "opens", "closes", "closed"],
  staff: ["name", "email", "role", "isactive"],
  audit: ["created_at", "actor", "event", "record_id"],
  queue: ["token", "name", "dr_name", "arrival", "stage"],
  "follow-ups": ["next_visit", "name", "mobile", "dr_name"],
};
type Row = Record<string, string | number>;
function Catalog() {
  const { data, error, reload } = useResource<Item[]>("billing/catalog");
  const [kind, choose] = useState("medicine");
  const [q, setQ] = useState("");
  const [item, select] = useState<Item | null>(null);
  const history = useResource<Row[]>(
    item ? "billing/catalog/" + item.id + "/history" : "",
  );
  const { run, busy } = useAction();
  const filtered = data?.filter(
    (i) =>
      i.kind === kind &&
      [i.name, i.category, i.details]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    run(async () => {
      const values = { ...payload, kind, active: !!payload.active };
      if (item) await api.put("billing/catalog/" + item.id, values);
      else await api.post("billing/catalog", values);
      form.reset();
      select(null);
      reload();
    }, "Price saved");
  }
  return (
    <>
      <article>
        <div className="price-tabs">
          {Object.entries(labels).map(([k, name]) => (
            <button
              key={k}
              aria-pressed={kind === k}
              className={kind === k ? "" : "secondary"}
              onClick={() => {
                choose(k);
                select(null);
                setQ("");
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <hr />
        <h2>
          {item ? "Edit" : "Add"} {kind}
        </h2>
        {kind === "consultation" && (
          <p>
            The active consultation price is copied to new appointments. Prior
            visits keep their original fee.
          </p>
        )}
        <form key={kind + (item?.id || 0)} onSubmit={save}>
          <div className="fields">
            <label>
              Name
              <input
                required
                name="name"
                defaultValue={item?.name}
                placeholder={
                  kind === "medicine" ? "Name and strength" : "Service name"
                }
              />
            </label>
            <label>
              Category
              <input name="category" defaultValue={item?.category || ""} />
            </label>
            <label>
              Billing unit
              <input
                required
                name="unit"
                defaultValue={
                  item?.unit ||
                  (
                    {
                      medicine: "tablet",
                      test: "test",
                      consultation: "visit",
                      procedure: "procedure",
                    } as Record<string, string>
                  )[kind]
                }
              />
            </label>
            <label>
              Patient price (₹)
              <input
                type="number"
                required
                min="0"
                step=".01"
                name="price"
                defaultValue={item?.price}
              />
            </label>
            <label>
              Cost (₹)
              <input
                type="number"
                min="0"
                step=".01"
                name="cost"
                defaultValue={item?.cost}
              />
            </label>
            <label>
              {kind === "medicine"
                ? "Generic / manufacturer"
                : kind === "test"
                  ? "Lab / instructions"
                  : "Details"}
              <input name="details" defaultValue={item?.details || ""} />
            </label>
          </div>
          <label
            style={{ display: "flex", alignItems: "center", margin: "12px 0" }}
          >
            <input
              name="active"
              type="checkbox"
              defaultChecked={!item || !!item.active}
            />{" "}
            Available for new visits
          </label>
          <button disabled={busy}>
            {item ? "Update price" : "Add to catalog"}
          </button>
          {item && (
            <button
              type="button"
              className="secondary"
              onClick={() => select(null)}
            >
              Cancel
            </button>
          )}
        </form>
        {item && (
          <details>
            <summary>Price history</summary>
            {history.data?.map((h) => (
              <p key={h.id}>
                {h.created_at} · {currency(h.price)} · {h.actor}
              </p>
            ))}
          </details>
        )}
      </article>
      <article>
        <div className="summary">
          <h2>
            {labels[kind]} · {filtered?.length || 0}
          </h2>
        </div>
        <input
          placeholder="Search by name, category or details"
          aria-label="Search prices"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {!data ? (
          <Loading error={error} reload={reload} />
        ) : filtered?.length ? (
          <div className="scroll">
            <table data-records="">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Unit</th>
                  <th>Cost</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td data-label="Item">
                      {i.name}
                      <br />
                      <small>{i.details}</small>
                    </td>
                    <td data-label="Category">{i.category}</td>
                    <td data-label="Unit">{i.unit}</td>
                    <td data-label="Cost">{currency(i.cost)}</td>
                    <td data-label="Price">{currency(i.price)}</td>
                    <td data-label="Availability">
                      {i.active ? "Active" : "Inactive"}
                    </td>
                    <td data-label="Actions">
                      <button
                        className="secondary"
                        onClick={() => {
                          select(i);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No matching items</p>
        )}
      </article>
    </>
  );
}
function Records({ section: s }: { section: string }) {
  const url = s === "staff" ? "users/staff" : "clinic/" + s;
  const { data, error, reload } = useResource<Row[]>(url);
  useEffect(()=>{if(s!=="batches")return;window.addEventListener("stock-change",reload);return()=>window.removeEventListener("stock-change",reload)},[s,reload]);
 const catalog = useResource<Item[]>(s === "batches" ? "billing/catalog" : "");
  const doctors = useResource<Doctor[]>(
    s === "schedule" ? "appointment/doctor/all" : "",
  );
  const [search, filter] = useState("");
  const [doctor, editDoctor] = useState<Row | null>(null);
  const [lab, selectLab] = useState<Row | null>(null);
  const { busy, run } = useAction();
  const rows = data?.filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const cols = fields[s];
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    run(async () => {
      await api.post(url, body);
 if(s==="batches")window.dispatchEvent(new Event("stock-change"));
      form.reset();
      selectLab(null);
      editDoctor(null);
      reload();
    });
  }
  const form =
    s === "doctors" ? (
      <>
        <input type="hidden" name="dr_id" value={doctor?.dr_id || ""} />
        <label>
          Doctor name
          <input name="dr_name" required defaultValue={doctor?.dr_name} />
        </label>
        <label>
          Specialty
          <input name="category" defaultValue={doctor?.category || ""} />
        </label>
        <label>
          Public email
          <input name="email" type="email" defaultValue={doctor?.email || ""} />
        </label>
        <label>
          Public phone
          <input name="mobile" defaultValue={doctor?.mobile || ""} />
        </label>
        <label>
          Available for bookings
          <input
            name="isactive"
            type="checkbox"
            defaultChecked={!doctor || !!doctor.isactive}
          />
        </label>
      </>
    ) : s === "staff" ? (
      <>
        <label>
          Full name
          <input name="name" required />
        </label>
        <label>
          Email
          <input type="email" name="email" required />
        </label>
        <label>
          Role
          <select name="role">
            {["doctor", "reception", "accounts", "pharmacy", "lab"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Initial password
          <input
            name="password"
            type="password"
            minLength={10}
            autoComplete="new-password"
            required
          />
        </label>
      </>
    ) : s === "expenses" ? (
      <>
        <label>
          Date
          <input name="spent_on" type="date" defaultValue={today()} required />
        </label>
        <label>
          Category
          <input name="category" required />
        </label>
        <label>
          Details
          <input name="description" />
        </label>
        <label>
          Amount (₹)
          <input name="amount" type="number" min=".01" step=".01" required />
        </label>
      </>
    ) : s === "schedule" && can() ? (
      <>
        <label>
          Doctor
          <select name="doctor_id" required>
            {doctors.data?.map((d) => (
              <option value={d.dr_id} key={d.dr_id}>
                {d.dr_name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" name="day" min={today()} required />
        </label>
        <label>
          Open
          <input type="time" name="opens" defaultValue="09:00" required />
        </label>
        <label>
          Close
          <input type="time" name="closes" defaultValue="21:00" required />
        </label>
        <label>
          Day off
          <input type="checkbox" name="closed" />
        </label>
      </>
    ) : s === "batches" ? (
      <>
        <label>
          Medicine
          <select name="item_id" required>
            <option value="">Select medicine</option>
            {catalog.data
              ?.filter((i) => i.kind === "medicine" && i.active)
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} · {i.unit}
                </option>
              ))}
          </select>
        </label>
        <label>
          Batch number
          <input name="batch" required />
        </label>
        <label>
          Supplier
          <input name="supplier" />
</label><label>Supplier invoice<input name="reference" maxLength={100}/></label><label>Unit cost (₹)<input name="unit_cost" type="number" step="0.01" min="0" placeholder="Catalog cost"/>
        </label>
        <label>
          Expiry date
          <input type="date" name="expiry" required min={today()} />
        </label>
        <label>
          Units received
          <input type="number" min="1" name="stock" required />
        </label>
      </>
    ) : lab ? (
      <>
        <input type="hidden" name="test_id" value={lab.test_id} />
        <label>
          Stage
          <select name="stage" defaultValue={lab.stage}>
            {[
              "Ordered",
              "Collected",
              "Processing",
              "Reported",
              ...(can("doctor") ? ["Reviewed"] : []),
              "Cancelled",
            ].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Result / report
          <textarea name="result" defaultValue={lab.result || ""} />
        </label>
      </>
    ) : null;
  return (
    <>
      {form && (
        <article>
          <h2>
            {lab
              ? lab.name + " · " + lab.test_name
              : doctor
                ? "Edit doctor"
                : s === "batches"
                  ? "Receive stock"
                  : s === "schedule"
                    ? "Set availability"
                    : "New entry"}
          </h2>
          {s === "schedule" && (
            <p>
              Default hours are 09:00–21:00 IST. Set exceptions by date before
              taking bookings.
            </p>
          )}
          {s === "batches" && (
            <p>
              Stock tracking starts with the first batch. Adding medicines to
              draft bills reserves units.
            </p>
          )}
          <form key={lab?.test_id || doctor?.dr_id || s} onSubmit={submit}>
            <div className="fields">{form}</div>
            <button disabled={busy}>Save</button>
            {doctor && (
              <button
                type="button"
                className="secondary"
                onClick={() => editDoctor(null)}
              >
                Cancel
              </button>
            )}
            {lab && (
              <button
                type="button"
                className="secondary"
                onClick={() => selectLab(null)}
              >
                Cancel
              </button>
            )}
          </form>
        </article>
      )}
      <article>
        <div className="summary">
          <h2>
            {titles[s]} · {rows?.length || 0}
          </h2>
          <button className="secondary" onClick={reload}>
            Refresh
          </button>
        </div>
        {s === "queue" && (
          <p>Check patients in from today's appointment details.</p>
        )}
        {s === "follow-ups" && (
          <p>
            Open the original visit to update or clear a follow-up after
            contacting the patient.
          </p>
        )}
        <input
          type="search"
          value={search}
          placeholder="Search records"
          aria-label="Search records"
          onChange={(e) => filter(e.target.value)}
        />
        {!data ? (
          <Loading error={error} reload={reload} />
        ) : rows?.length ? (
          <div className="scroll">
            <table data-records="">
              <thead>
                <tr>
                  {cols.map((k) => (
                    <th key={k}>{k.replaceAll("_", " ")}</th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr
                    key={r.id || r.userid || r.test_id || r.appointment_id || i}
                  >
                    {cols.map((k) => (
                      <td
                        data-label={k.replaceAll("_", " ")}
                        key={k}
                        className={
                          (k === "expiry" && String(r[k]) < today()) ||
                          (k === "stock" && Number(r[k]) <= 10) ||
                          (k === "next_visit" && String(r[k]) <= today())
                            ? "warning"
                            : ""
                        }
                      >
                        {["balance", "amount", "total"].includes(k)
                          ? currency(r[k])
                          : ["closed", "isactive"].includes(k)
                            ? r[k]
                              ? "Yes"
                              : "No"
                            : (r[k] ?? "—")}
                      </td>
                    ))}
                    <td data-label="Actions">
                      {r.appointment_id &&
                        can("doctor", "reception", "accounts") && (
                          <Link
                            className="action"
                            to={"/admin-appointment-detail/" + r.appointment_id}
                          >
                            Visit
                          </Link>
                        )}
                      {s === "doctors" && (
                        <button
                          onClick={() => {
                            editDoctor(r);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Edit
                        </button>
                      )}
                      {s === "staff" && (
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() =>
                            run(async () => {
                              await api.patch(url + "/" + r.userid, {
                                active: !r.isactive,
                              });
                              reload();
                            })
                          }
                        >
                          {r.isactive ? "Deactivate" : "Activate"}
                        </button>
                      )}
                      {s === "lab" &&
                        !["Cancelled", "Reviewed"].includes(
                          String(r.stage),
                        ) && (
                          <button
                            onClick={() => {
                              selectLab(r);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            Update
                          </button>
                        )}
                      {s === "queue" && r.stage === "Waiting" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            run(async () => {
                              await api.post(url, {
                                appointment_id: r.appointment_id,
                                stage: "In consultation",
                              });
                              reload();
                            })
                          }
                        >
                          Call in
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No records to show.</p>
        )}
      </article>
    </>
  );
}
export default function Operations() {
  const s = useParams().section || "";
  return (
    <Page title={titles[s] || "Clinic"}>
      {s==="management"? <Management/> : s === "catalog" ? (
        <Catalog />
      ) : Object.hasOwn(fields, s) ? (
        <Records key={s} section={s} />
      ) : (
        <p>Page unavailable</p>
      )}
    {s==="batches"&&<StockLedger/>}
    </Page>
  );
}
