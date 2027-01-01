import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstace";
import LoadingSpinner from "../../pages/common/LoadingSpinner";
import { FaUserCheck } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface PatientHistoryCardProps {
  refreshTrigger: number;
}

const PatientHistoryCard: React.FC<PatientHistoryCardProps> = ({
  refreshTrigger,
}) => {
  const navigate = useNavigate();
  const [completedPatients, setCompletedPatients] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch a larger batch to ensure we find recent completed appointments
      // Assuming existing backend doesn't support specific filtering by status efficiently in list API
      // so we filter client-side for now based on the "latest" requirement.
      const response = await axiosInstance.get("appointment?limit=50&status=Completed");
      const allAppointments:HistoryRow[] = response.data.data;

      if (Array.isArray(allAppointments)) {
        const sortedCompleted = allAppointments
  .filter((appt) => appt.status === "Completed")
          .sort((a, b) => {
            // Priority 1: Sort by updated_at (recently modified/completed)
            if (a.updated_at && b.updated_at) {
                const updatedA = new Date(a.updated_at).getTime();
                const updatedB = new Date(b.updated_at).getTime();
                if (updatedA !== updatedB) {
                    return updatedB - updatedA;
                }
            }

            // Priority 2: Sort by appointment date/time descending (newest first)
            const getDateStr = (dateStr: string) => {
                if(!dateStr) return "";
                return dateStr.split(' ')[0]; // Take only the date part YYYY-MM-DD
            };

            const datePartA = getDateStr(a.appointment_date);
            const timePartA = a.appointment_time || "00:00";
            const dateTimeA = new Date(`${datePartA}T${timePartA}`).getTime();

            const datePartB = getDateStr(b.appointment_date);
            const timePartB = b.appointment_time || "00:00";
            const dateTimeB = new Date(`${datePartB}T${timePartB}`).getTime();

            // Fallback to just ID if dates are invalid or equal, assuming higher ID = newer
            if (isNaN(dateTimeA) || isNaN(dateTimeB)) {
                 return Number(b.appointment_id) - Number(a.appointment_id);
            }
            
            if (dateTimeA === dateTimeB) {
                 return Number(b.appointment_id) - Number(a.appointment_id);
            }

            return dateTimeB - dateTimeA;
          })
          .slice(0, 3); // Take top 3

        setCompletedPatients(sortedCompleted);
      }
    } catch (err) {
      console.error("Failed to fetch patient history", err);
      setError("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

if (loading) {
  return (
    <div className="flex justify-center py-2">
      <LoadingSpinner />
    </div>
  );
}

  return (
    <div className="mb-4 bg-white rounded-lg shadow-sm">
      <div className="p-3 bg-green-50 rounded-t-lg border-b border-green-100 flex items-center gap-2">
        <FaUserCheck className="text-green-600" />
        <h6 className="m-0 font-semibold text-green-800">
          Recent Completed Patients
        </h6>
      </div>
      <div className="p-3">
  {error ? (
    <p className="text-red-500 text-sm">{error}</p>
  ) : completedPatients.length === 0 ? (
    <p className="text-sm text-gray-500">No completed visits</p>
  ) : (
    <div className="recent-patients">
      {completedPatients.map((patient) => (
        <div
          key={patient.appointment_id}
          onClick={() =>
            navigate(`/admin-appointment-detail/${patient.appointment_id}`)
          }
          className="flex flex-col p-3 border rounded-md bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <div className="flex flex-wrap gap-2 justify-between items-start mb-1">
            <span className="font-medium text-gray-800">
              {patient.patient_name}
            </span>
            <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
              {patient.appointment_time}
            </span>
          </div>

          <div className="flex justify-between items-end">
            <div className="text-xs text-gray-500">
              <div>
                {patient.appointment_date &&
                patient.appointment_date !== "0000-00-00 00:00:00"
                  ? new Date(patient.appointment_date).toLocaleDateString()
                  : "N/A"}
              </div>

              <div className="truncate w-32" title={patient.reason}>
                {patient.reason}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )}
</div>
    </div>
  );
};

export default PatientHistoryCard;

type HistoryRow=import("../../utils").Appointment & {updated_at?:string};
