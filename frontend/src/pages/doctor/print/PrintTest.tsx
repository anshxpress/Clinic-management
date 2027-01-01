import { forwardRef } from "react";
import type { AppointmentData, AppointmentTest } from "../../../utils";

const logo = "/favicon_io/android-chrome-192x192.png";

const formatDate = (dateString?: string) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
};

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between text-sm py-1">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-900">{value}</span>
  </div>
);

interface PrintTestProps {
  data: AppointmentData;
  tests?: AppointmentTest[];
}

const PrintTest = forwardRef<HTMLDivElement, PrintTestProps>(
  ({ data, tests }, ref) => {
    if (!data) return null;

    const documentNo = "TS-"+data.appointment_id;

    const hasStructuredTests = tests && tests.length > 0;

    return (
      <div
        ref={ref}
        className="bg-white text-gray-900 w-[210mm] min-h-[297mm] p-[18mm] font-sans"
      >
        <style>{`
          @media print {
            body { margin:0; }
            table, ol { page-break-inside: avoid; }
          }
        `}</style>

        {/* HEADER */}
        <div className="flex justify-between items-center border-b pb-6 mb-6">
          <div className="flex gap-4 items-center">
            <img
              src={logo}
              alt="Hospital Logo"
              className="w-14 h-14 object-contain"
            />
            <div className="text-xs text-gray-500">
              Excellence in Healthcare
            </div>
          </div>

          <div className="text-right p-5 flex flex-col items-end gap-1">
            <div className="text-2xl font-semibold tracking-widest mb-1 uppercase">
              Diagnostics
            </div>
            <div className="text-sm text-gray-500">Ref: {documentNo}</div>
            <div className="text-sm text-gray-500">
              Date: {formatDate(data.appointment_date)}
            </div>
          </div>
        </div>

        {/* META BLOCK */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="border rounded-lg p-4">
            <div className="font-semibold mb-2">Patient Details</div>
            <Row label="Name" value={data.patient_name} />
            <Row label="Mobile" value={data.patient_mobile} />
            <Row label="Gender" value={data.patient_gender} />
          </div>

          <div className="border rounded-lg p-4">
            <div className="font-semibold mb-2">Visit Details</div>
            <Row label="Doctor" value={data.dr_name} />
            <Row label="Specialty" value={data.category || "-"} />
            <Row label="Visit Date" value={formatDate(data.appointment_date)} />
          </div>
        </div>

        {/* TESTS CONTENT */}
        <div className="border rounded-lg p-6 min-h-[300px]">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">
            Recommended Clinical Tests
          </h2>

          {hasStructuredTests ? (
            <table className="w-full text-sm text-gray-800">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left w-12">#</th>
                  <th className="py-2 text-left">Test Name</th>
                  <th className="py-2 text-left">Instructions</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((t, idx) => (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="py-2">{idx + 1}</td>
                    <td className="py-2">{t.test_name}</td>
                    <td className="py-2">{t.instructions || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : data.tests ? (
            <ol className="list-decimal pl-6 space-y-4 text-gray-800">
              {data.tests.split("\n").map((line: string, idx: number) => {
                if (!line.trim()) return null;
                return (
                  <li key={idx} className="pl-2 leading-relaxed">
                    {line}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-400 italic">
              No tests prescribed for this visit.
            </div>
          )}
        </div>

        {/* FOOTER & SIGNATURE */}
        <div className="mt-16 flex justify-between items-end">
          <div className="text-xs text-gray-500">
            <div>This document is computer generated.</div>
            <div className="mt-2">
              Patient #{data.patient_id}
            </div>
          </div>

          <div className="text-right border-t border-gray-300 pt-2 px-8">
            <div className="font-semibold text-gray-800">{data.dr_name}</div>
            <div className="text-sm text-gray-500">Consulting Doctor</div>
            <div className="text-sm text-gray-500">{data.category}</div>
          </div>
        </div>
      </div>
    );
  },
);

export default PrintTest;
