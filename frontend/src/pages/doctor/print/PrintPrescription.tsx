import { forwardRef } from "react";
import type {
  AppointmentData,
  ChiefComplaint,
  AppointmentTest,
  AppointmentMedication,
} from "../../../utils";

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

interface PrintPrescriptionProps {
  data: AppointmentData;
  complaints?: ChiefComplaint[];
  tests?: AppointmentTest[];
  medications?: AppointmentMedication[];
}

const PrintPrescription = forwardRef<HTMLDivElement, PrintPrescriptionProps>(
  ({ data, complaints, tests, medications }, ref) => {
    if (!data) return null;

    const documentNo = `${data.appointment_date?.replace(/-/g, "") || "00000000"}-${data.patient_mobile?.slice(-4) || "0000"}-RX`;

    const hasComplaints = complaints && complaints.length > 0;
    const hasTests = tests && tests.length > 0;
    const hasMedications = medications && medications.length > 0;

    return (
      <div
        ref={ref}
        className="bg-white text-gray-900 w-[210mm] min-h-[297mm] p-[18mm] font-sans"
      >
        <style>{`
          @media print {
            body { margin:0; }
            .print-section { page-break-inside: avoid; }
          }
        `}</style>

        {/* ─── HEADER ─── */}
        <div className="flex justify-between items-start border-b pb-6 mb-6">
          <div>
            <div className="flex gap-3 items-center mb-2">
              <img
                src={logo}
                alt="Hospital Logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <div className="text-lg font-bold text-gray-800">
                  {data.dr_name}
                </div>
                <div className="text-xs text-gray-500">{data.category}</div>
              </div>
            </div>
            <div className="text-xs text-gray-500 leading-relaxed mt-1">
              SH 50, R.P Mishra Road, Opposite Domino's,
              <br />
              Kashipur, Samastipur
              <br />
              +91 9117866198 • dramardeep@gmail.com
            </div>
          </div>

          <div className="text-right flex flex-col items-end gap-1">
            <div className="text-2xl font-semibold tracking-widest mb-1">
              PRESCRIPTION
            </div>
            <div className="text-sm text-gray-500">Ref: {documentNo}</div>
            <div className="text-sm text-gray-500">
              Date: {formatDate(data.appointment_date)}
            </div>
          </div>
        </div>

        {/* ─── PATIENT & VISIT INFO ─── */}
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

        {/* ─── CHIEF COMPLAINTS ─── */}
        <div className="print-section mb-6">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
            Chief Complaints
          </h3>
          {hasComplaints ? (
            <table className="w-full text-sm text-gray-800">
              <thead>
                <tr className="border-b">
                  <th className="py-1 text-left w-10">#</th>
                  <th className="py-1 text-left">Complaint</th>
                  <th className="py-1 text-left">Duration</th>
                  <th className="py-1 text-left">Severity</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, idx) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-1">{idx + 1}</td>
                    <td className="py-1">{c.complaint}</td>
                    <td className="py-1">{c.duration || "-"}</td>
                    <td className="py-1">{c.severity || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : data.reason ? (
            <ul className="list-disc pl-6 space-y-1 text-gray-800 text-sm">
              {data.reason.split("\n").map((line, idx) => {
                if (!line.trim()) return null;
                return (
                  <li key={idx} className="leading-relaxed">
                    {line}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">Not available</p>
          )}
        </div>

        {/* ─── LOCAL EXAMINATION (Tests) ─── */}
        <div className="print-section mb-6">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
            Local Examination
          </h3>
          {hasTests ? (
            <table className="w-full text-sm text-gray-800">
              <thead>
                <tr className="border-b">
                  <th className="py-1 text-left w-10">#</th>
                  <th className="py-1 text-left">Test Name</th>
                  <th className="py-1 text-left">Instructions</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((t, idx) => (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="py-1">{idx + 1}</td>
                    <td className="py-1">{t.test_name}</td>
                    <td className="py-1">{t.instructions || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : data.tests ? (
            <ul className="list-disc pl-6 space-y-1 text-gray-800 text-sm">
              {data.tests.split("\n").map((line, idx) => {
                if (!line.trim()) return null;
                return (
                  <li key={idx} className="leading-relaxed">
                    {line}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">Not available</p>
          )}
        </div>

        {/* ─── DIAGNOSIS ─── */}
        <div className="print-section mb-6">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
            Diagnosis
          </h3>
          {data.diagnosis ? (
            <ul className="list-disc pl-6 space-y-1 text-gray-800 text-sm">
              {data.diagnosis.split("\n").map((line, idx) => {
                if (!line.trim()) return null;
                return (
                  <li key={idx} className="leading-relaxed">
                    {line}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">Not available</p>
          )}
        </div>

        {/* ─── PLAN OF MANAGEMENT (Medications) ─── */}
        <div className="print-section mb-6">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
            Plan of Management
          </h3>
          {hasMedications ? (
            <table className="w-full text-sm text-gray-800">
              <thead>
                <tr className="border-b">
                  <th className="py-1 text-left w-10">#</th>
                  <th className="py-1 text-left">Medicine</th>
                  <th className="py-1 text-left">Dosage</th>
                  <th className="py-1 text-left">Frequency</th>
                  <th className="py-1 text-left">Duration</th>
                  <th className="py-1 text-left">Instructions</th>
                </tr>
              </thead>
              <tbody>
                {medications.map((m, idx) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="py-1">{idx + 1}</td>
                    <td className="py-1">{m.medicine_name}</td>
                    <td className="py-1">{m.dosage || "-"}</td>
                    <td className="py-1">{m.frequency || "-"}</td>
                    <td className="py-1">{m.duration || "-"}</td>
                    <td className="py-1">{m.instructions || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : data.prescription ? (
            <ul className="list-disc pl-6 space-y-1 text-gray-800 text-sm">
              {data.prescription.split("\n").map((line, idx) => {
                if (!line.trim()) return null;
                return (
                  <li key={idx} className="leading-relaxed">
                    {line}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-400 italic text-sm">Not available</p>
          )}
        </div>

        {/* ─── FOOTER & SIGNATURE ─── */}
        <div className="mt-16 flex justify-between items-end">
          <div className="text-xs text-gray-500">
            <div>Thank you for visiting Dr. Amardeep Hospital</div>
            <div className="mt-1">+91 9117866198 • dramardeep@gmail.com</div>
            <div>
              SH 50, R.P Mishra Road, Opposite Domino's, Kashipur, Samastipur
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

export default PrintPrescription;
