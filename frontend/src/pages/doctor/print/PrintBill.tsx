import { forwardRef } from "react";
import { currency } from "../../../clinic/hooks";
export type Bill = {
  clinic?: {name:string;registration?:string;address?:string;phone?:string;rate:string}; tax?:string;
  number: string | null;
  issued_at: string;
  status: string;
  subtotal: string;
  discount: string;
  total: string;
  paid: string;
  balance: string;
  identity: {
    patient_id: number;
    name: string;
    mobile: string;
    appointment_date: string;
    dr_name: string;
  };
  lines: {
    id?: number;
    source_id?: number;
    name: string;
    kind: string;
    price: string;
    unit: string;
    quantity: number;
  }[];
  payments: {
    id: number;
    amount: string;
    paid_at: string;
    reference: string;
    method: string;
  }[];
};
const PrintBill = forwardRef<
  HTMLDivElement,
  { bill: Bill; remove?: (id: number) => void }
>(({ bill, remove }, ref) => {
  const p = bill.identity;
  return (
    <div ref={ref} className="clinic">
      <style>
        {"@media print { @page { margin: 15mm } tr {break-inside: avoid} }"}
      </style>
      <div className="summary">
        <h2>{bill.number ? "Invoice " + bill.number : "Draft bill"}</h2>
        <span className="pill">{bill.status}</span>
      </div>
      <p>
        {bill.clinic?.name || "Clinic"} · {p.dr_name}<br/>{[bill.clinic?.address,bill.clinic?.phone,bill.clinic?.registration].filter(Boolean).join(" · ")}
        <br />
        {p.name} · Patient #{p.patient_id} · {p.mobile}
        <br />
        Visit {p.appointment_date.slice(0, 10)}{" "}
        {bill.issued_at && " · Issued " + bill.issued_at}
      </p>
      <div className="scroll">
        <table data-records="">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit price</th>
              <th>Amount</th>
              {remove && <th className="no-print" />}
            </tr>
          </thead>
          <tbody>
            {bill.lines.map((l) => (
              <tr key={l.id || 0}>
                <td data-label="Description">
                  {l.name}
                  <br />
                  <small>
                    {l.kind} · {l.unit}
                  </small>
                </td>
                <td data-label="Quantity">{l.quantity}</td>
                <td data-label="Unit price">{currency(l.price)}</td>
                <td data-label="Amount">
                  {currency(Number(l.price) * l.quantity)}
                </td>
                {remove && (
                  <td data-label="Actions" className="no-print">
                    {l.id && (
                      <button className="danger" onClick={() => remove(l.id!)}>
                        Remove
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="summary">
        <span>
          Subtotal {currency(bill.subtotal)} · Discount{" "}
          {currency(bill.discount)} {Number(bill.tax)>0 && <>· Tax ({bill.clinic?.rate}%) {currency(bill.tax || 0)}</>}
        </span>
        <strong>Total {currency(bill.total)}</strong>
      </div>
      {bill.payments.length > 0 && (
        <div className="scroll">
          <table data-records="">
            <thead>
              <tr>
                <th>Receipt</th>
                <th>Received</th>
                <th>Method / reference</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {bill.payments.map((p) => (
                <tr key={p.id}>
                  <td data-label="Receipt">#{p.id}</td>
                  <td data-label="Received">{p.paid_at}</td>
                  <td data-label="Method / reference">
                    {p.method} {p.reference}
                  </td>
                  <td data-label="Amount">{currency(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="summary">
        <span>Paid {currency(bill.paid)}</span>
        <strong>Balance {currency(bill.balance)}</strong>
      </div>
    </div>
  );
});
export default PrintBill;
