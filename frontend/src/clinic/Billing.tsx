import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import api from "../utils/axiosInstace";
import { Loading, type Item } from "./components";
import { can, currency, useAction, useResource } from "./hooks";
import PrintBill, { type Bill } from "../pages/doctor/print/PrintBill";

type Order = { id: number; kind: string; name: string };
type Batch = {
  id: number;
  item_id: number;
  batch: string;
  expiry: string;
  stock: number;
};
export function Billing({
  visit,
  items,
  revision,
}: {
  visit: number;
  items: Item[];
  revision: number;
}) {
  const url = "billing/" + visit;
  const { data: bill, error, reload } = useResource<Bill>(url);
  const cashier = can("accounts", "reception");
  const orders = useResource<Order[]>(
    cashier ? url + "/orders?v=" + revision : "",
  );
  const batches = useResource<Batch[]>(cashier ? "clinic/batches" : "");
  const [chosen, setChosen] = useState("");
  const [source, setSource] = useState("");
  const [discount, setDiscount] = useState<string | null>(null);
  const [refund, setRefund] = useState(false);
  const { busy, run } = useAction();
  const request = useRef("");
  const printRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({
    contentRef: printRef,
    documentTitle: bill?.number || "Invoice",
  });
  if (!bill) return <Loading error={error} reload={reload} />;
  const available = items.filter((i) => i.active && i.kind !== "consultation");
  const selected = available.find((i) => i.id === Number(chosen));
  const lots = batches.data?.filter((b) => b.item_id === selected?.id) || [];
  const requested = orders.data?.filter(
    (o) => !bill.lines.some((l) => l.kind === o.kind && l.source_id === o.id),
  );
  const applied = discount ?? String(bill.discount || 0);
  const refresh = () => {
    reload();
    batches.reload();
    orders.reload();
  };
  function remove(id: number) {
    if (confirm("Remove this draft charge and restore any reserved stock?"))
      run(async () => {
        await api.delete(url + "/charges/" + id);
        refresh();
      });
  }
  return (
    <article>
      <PrintBill
        ref={printRef}
        bill={bill}
        remove={cashier && !bill.number ? remove : undefined}
      />
      {bill.number && (
        <button className="secondary" onClick={() => print()}>
          Print bill
        </button>
      )}
      {cashier && !bill.number && (
        <>
          {can() && (
            <details>
              <summary>Adjust consultation fee</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fee = new FormData(e.currentTarget).get("fee");
                  run(async () => {
                    await api.put(url + "/fee", { fee });
                    reload();
                  });
                }}
              >
                <div className="fields">
                  <label>
                    Consultation (₹)
                    <input
                      name="fee"
                      type="number"
                      min="0"
                      step=".01"
                      defaultValue={bill.lines[0].price}
                      required
                    />
                  </label>
                  <button disabled={busy}>Update fee</button>
                </div>
              </form>
            </details>
          )}
          <hr />
          <h3>Add a charge</h3>
          <p>
            Only charge for medicines supplied here and tests or procedures
            confirmed for clinic billing.
          </p>
          {orders.error && <p role="alert">{orders.error}</p>}
          {requested?.map((o) => {
            const matches = available.filter(
              (i) => i.kind === o.kind && i.name === o.name,
            );
            return (
              <div key={o.kind + o.id}>
                {o.name} · {o.kind}{" "}
                {matches.length ? (
                  matches.map((i) => (
                    <button
                      className="secondary"
                      key={i.id}
                      onClick={() => {
                        setChosen(String(i.id));
                        setSource(String(o.id));
                      }}
                    >
                      Select {i.unit} · {currency(i.price)}
                    </button>
                  ))
                ) : (
                  <small>External or unpriced</small>
                )}
              </div>
            );
          })}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const values = Object.fromEntries(new FormData(form));
              run(async () => {
                await api.post(url + "/charges", {
                  ...values,
                  item_id: chosen,
                  source_id: source,
                });
                setChosen("");
                setSource("");
                form.reset();
                refresh();
              }, "Charge added");
            }}
          >
            <div className="fields">
              <label>
                {source ? "Linked order" : "Item"}
                <select
                  required
                  value={chosen}
                  onChange={(e) => {
                    setChosen(e.target.value);
                    setSource("");
                  }}
                >
                  <option value="">Choose a charge</option>
                  {available.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} · {i.unit} · {currency(i.price)}
                    </option>
                  ))}
                </select>
              </label>
              {lots.length > 0 && (
                <label>
                  Batch
                  <select required name="batch_id">
                    <option value="">Select batch</option>
                    {lots.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.batch} · {l.stock} left · {l.expiry}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Quantity
                <input
                  name="quantity"
                  type="number"
                  defaultValue={1}
                  min="1"
                  max="10000"
                  required
                />
              </label>
              <button disabled={busy || !chosen}>Add charge</button>
            </div>
          </form>
          <hr />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                confirm(
                  "Issue this invoice? Charges and prices will be locked.",
                )
              )
                run(async () => {
                  await api.post(url + "/issue", {
                    expected: bill.subtotal, rate:bill.clinic?.rate || 0,
                    discount: applied,
                  });
                  refresh();
                }, "Invoice issued");
            }}
          >
            <div className="fields">
              <label>
                Discount (₹)
                <input
                  disabled={!can()}
                  min="0"
                  max={bill.subtotal}
                  step=".01"
                  type="number"
                  required
                  value={applied}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </label>
              <button disabled={busy}>
                Issue invoice ·{" "}
                {currency(Number(bill.subtotal) - Number(applied) + Math.round((Number(bill.subtotal)-Number(applied))*Number(bill.clinic?.rate || 0))/100)}
              </button>
            </div>
          </form>
        </>
      )}
      {cashier && bill.number && (
        <form
          onChange={() => {
            request.current = "";
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const values = Object.fromEntries(new FormData(form));
            if (
              !confirm(
                "Record " +
                  (refund ? "refund" : "payment") +
                  " of " +
                  currency(String(values.amount)) +
                  "?",
              )
            )
              return;
            request.current ||= crypto.randomUUID();
            run(async () => {
              await api.post(url + "/payments", {
                ...values,
                refund,
                request_id: request.current,
              });
              request.current = "";
              form.reset();
              setRefund(false);
              refresh();
            }, "Transaction recorded");
          }}
        >
          <div className="fields">
            {can() && (
              <label>
                Type
                <select
                  value={refund ? "refund" : "payment"}
                  onChange={(e) => setRefund(e.target.value === "refund")}
                >
                  <option value="payment">Payment</option>
                  <option value="refund">Refund</option>
                </select>
              </label>
            )}
            <label>
              Method
              <select name="method">
                <option>Cash</option>
                <option>Online</option>
              </select>
            </label>
            <label>
              Amount (₹)
              <input
                required
                type="number"
                step=".01"
                min=".01"
                max={refund ? bill.paid : bill.balance}
                name="amount"
              />
            </label>
            <label>
              Reference / reason
              <input
                name="reference"
                required={refund}
                placeholder="Required for online"
              />
            </label>
            <button
              disabled={busy || Number(refund ? bill.paid : bill.balance) <= 0}
            >
              {refund ? "Refund" : "Record payment"}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
