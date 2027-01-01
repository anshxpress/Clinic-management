import React from "react";

interface AppointmentPrintViewProps {
  details: import("../../utils").AppointmentData;
}

const AppointmentPrintView = React.forwardRef<HTMLDivElement, AppointmentPrintViewProps>((props,ref) => {
  const { details } = props;

  return (
    <div ref={ref} className="printContent p-8 text-gray-900 w-full max-w-4xl px-4">
      {/* Doctor Name */}
      <h1 className="text-3xl font-semibold mb-6">{details.dr_name}</h1>

      {/* Doctor Details */}
      <div className="mt-3 text-sm">
        <p>{details.dr_email}</p>
      </div>

      {/* Patient & Doctor Details Card */}
      <div className="border border-blue-300 rounded-xl p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-700 mb-3">Patient Details</h2>
        <div className="grid grid-cols-2 text-sm">
          <p><strong>Patient Name:</strong> {details.patient_name} </p>
          <p><strong>Category:</strong> {details.category}</p>
          <p><strong>DOB:</strong> {String(details.patient_dob || "")}</p>
          <p><strong>Date:</strong> {new Date(details.appointment_date).toLocaleDateString()}</p>
          <p><strong>Gender:</strong> {details.patient_gender}</p>
        </div>
      </div>

      {/* Reason */}
      <div className="border border-blue-300 rounded-xl p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-700 mb-3">Reason</h2>
        <div className="text-sm leading-6">
          <ol className="space-y-1" style={{
            listStyleType: 'decimal'
          }}>
            {details?.reason?.split('\n').map((line:string, idx:number) => (
              <li key={idx}>{line}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Local Examination */}
      <div className="border border-blue-300 rounded-xl p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-700 mb-3">Local Examination</h2>
        <div className="text-sm leading-6">
          <ol className="space-y-1" style={{
            listStyleType: 'decimal'
          }}>
            {details?.tests?.split('\n').map((line:string, idx:number) => (
              <li key={idx}>{line}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Prescription */}
      <div className="border border-blue-300 rounded-xl p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-700 mb-3">Prescription</h2>
        <div className="text-sm leading-6">
          <ol className="space-y-1" style={{
            listStyleType: 'decimal'
          }}>
            {details?.prescription?.split('\n').map((line:string, idx:number) => (
              <li key={idx}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
});

export default AppointmentPrintView;

