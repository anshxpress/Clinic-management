import { useEffect, useState, type ReactNode } from "react";
import { useResource } from "./hooks";

export function Page({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <div className="clinic">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
export function Loading({
  error,
  reload,
}: {
  error: string;
  reload: () => void;
}) {
  return error ? (
    <div className="alert alert-danger" role="alert">
      {error} <button onClick={reload}>Retry</button>
    </div>
  ) : (
    <p role="status">Loading…</p>
  );
}
export interface Item {
  id: number;
  kind: string;
  name: string;
  unit: string;
  category: string;
  price: string;
  cost: string;
  details: string;
  active: number;
}
export type Person = {
  patient_id: number;
  name: string;
  mobile: string;
  dob: string;
  gender: string;
};
export function PatientPicker({ onSelect }: { onSelect: (p: Person) => void }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  const { data, error } = useResource<Person[]>(
    term.length > 1 || /^\d$/.test(term)
      ? "appointment/patient-search?query=" + encodeURIComponent(term)
      : "",
  );
  return (
    <div>
      <label>
        Find an existing patient
        <input
          type="search"
          placeholder="Name, ID, mobile or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {q.trim() === term &&
        data &&
        (data.length ? (
          data.map((p) => (
            <button
              className="secondary"
              type="button"
              key={p.patient_id}
              onClick={() => {
                onSelect(p);
                setQ("");
              }}
            >
              #{p.patient_id} · {p.name} · {p.mobile} · {p.dob || "DOB unknown"}
            </button>
          ))
        ) : (
          <p>No match found</p>
        ))}
    </div>
  );
}
