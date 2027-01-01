import {useCallback} from "react";
import { can, message, today, useResource } from "../../clinic/hooks";
import { useState, useEffect, useRef } from "react";
import { FaPlus } from "react-icons/fa";
import React from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstace";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LoadingSpinner from "../../pages/common/LoadingSpinner";
import ElementNotFound from "../../pages/common/ElementNotFound";
import ErrorDisplay from "../shared/ErrorDisplay";
import PatientHistoryCard from "./PatientHistoryCard";
import type { Appointment, AppointmentResponse } from "../../utils";

interface AppointmentHistoryProps {
  onCreate: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onEdit: (appointment: Appointment) => void;
}

const AppointmentHistory: React.FC<AppointmentHistoryProps> = ({
  onCreate,
  onEdit,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [appointment, Setappointment] = useState<Appointment[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);
  const doctors = useResource<{ dr_id: string; dr_name: string }[]>(
    "appointment/doctor/all",
  );
  const [doctor, chooseDoctor] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedDate, setSelectedDate] = useState(today());
  const limit = 50;
  const navigate = useNavigate();

  const fetchingAppointment = useCallback(async () => {
    let url = `${
      import.meta.env.VITE_API_BASE_URL
    }appointment?page=${page}&limit=${limit}`;
    if (debouncedSearch) {
      url += `&search=${encodeURIComponent(debouncedSearch)}`;
    }

    if (doctor) url += "&doctor=" + encodeURIComponent(doctor);
    if (statusFilter) {
      url += `&status=${statusFilter}`;
    }

    if (selectedDate) {
      url += `&date=${selectedDate}`;
    }
    setError("");
    setLoading(true);
    try {
      const result = await axiosInstance.get(url);
      const response: AppointmentResponse = result.data;
      Setappointment(response.data);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError(message(err));
    } finally {
      setLoading(false);
    }
  },[page,doctor,statusFilter,selectedDate,debouncedSearch]);

  // Debounce search input — waits 500ms after user stops typing
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [searchTerm]);

  useEffect(() => {
    fetchingAppointment();
  }, [fetchingAppointment]);
  const handleDelete = (id?: string) => {
    if (!id) return;
    setToDeleteId(id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    setError("");
    try {
      await axiosInstance.delete("appointment/" + toDeleteId);
      toast.success("Appointment archived");
      Setappointment(
        appointment.filter(
          (item: Appointment) => item.appointment_id !== toDeleteId,
        ),
      );
    } catch (err) {
      setError(message(err));
      toast.error("Delete failed");
    }
    setShowModal(false);
    setToDeleteId(null);
  };

  async function handleUpdateStatus(
    appointmentId: string,
    statusValue: string,
  ) {
    setError("");
    setLoading(true);
    try {
      await axiosInstance.patch("appointment/" + appointmentId + "/status", {
        status: statusValue,
      });
      toast.success("Appointment status updated");
    } catch (err) {
      setError(message(err));
      toast.error("Status update failed ⚠️");
    } finally {
      setLoading(false);
    }

    // To render after stsatus update
    await fetchingAppointment();
    if (statusValue === "Completed") {
      setHistoryRefreshTrigger((prev) => prev + 1);
    }
  }

  const changeDate = (days: number) => {
    setPage(1);
    const current = new Date(selectedDate || today());
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split("T")[0]);
  };

  return (
    <div className="admin-panel">
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />

      <div className="dashboard_content">
        <div className="admin-toolbar">
          <h1>Appointments</h1>
          {can("doctor", "reception") && (
            <button
              onClick={onCreate}
              className="flex items-center justify-center h-10 gap-2 common_btn"
            >
              <FaPlus /> Appointment
            </button>
          )}
        </div>
        <PatientHistoryCard refreshTrigger={historyRefreshTrigger} />
        <div className="appointment-filters">
          {/* LEFT SIDE - STATUS DROPDOWN */}
          <div>
            <select
              className="reservation_input select_2"
              aria-label="Filter appointment status"
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
            >
              <option value="">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="Pending">Pending</option>
              <option value="Booked">Booked</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No show">No show</option>
              <option value="Rescheduled">Rescheduled</option>
            </select>
          </div>

          <select
            aria-label="Filter doctor"
            className="form-select"
            value={doctor}
            onChange={(e) => {
              setPage(1);
              chooseDoctor(e.target.value);
            }}
          >
            <option value="">All doctors</option>
            {doctors.data?.map((d) => (
              <option key={d.dr_id} value={d.dr_id}>
                {d.dr_name}
              </option>
            ))}
          </select>
          <div className="visit-date">
            <button
              className="px-3 py-1 bg-gray-200 rounded"
              aria-label="Previous day"
              onClick={() => changeDate(-1)}
            >
              ◀
            </button>

            <input
              type="date"
              aria-label="Appointment date"
              value={selectedDate}
              onChange={(e) => {
                setPage(1);
                setSelectedDate(e.target.value);
              }}
              className="px-2 py-1 border rounded"
            />

            <button
              className="px-3 py-1 bg-gray-200 rounded"
              aria-label="Next day"
              onClick={() => changeDate(1)}
            >
              ▶
            </button>
          </div>
        </div>
        <div className="visit-search">
          <input
            type="text"
            placeholder="Search by patient name or mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button aria-label="Search" onClick={fetchingAppointment}>
            <i className="fas fa-search" />
          </button>
          {searchTerm && (
            <button
              aria-label="Clear search"
              onClick={() => (setSearchTerm(""), fetchingAppointment())}
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        {/* Add the error in here */}
        {error && <ErrorDisplay error={error} />}

        <div className="admin-list">
          <div className="table-responsive">
            <table data-records="" className="table">
              <tbody>
                <tr>
                  <th className="sn">SN</th>
                  <th className="name">Doctor</th>
                  <th className="date">Date</th>
                  <th className="chamber">Patient</th>
                  <th className="status">Status</th>
                  <th className="edit">Action</th>
                  <th className="status">Status Update</th>
                </tr>
                {loading ? (
                  <LoadingSpinner />
                ) : appointment.length == 0 ? (
                  <ElementNotFound title="Appointment" />
                ) : appointment && appointment.length > 0 ? (
                  appointment.map((data: Appointment, index) => (
                    <tr
                      className="tabile_row"
                      key={data.appointment_id}
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigate(
                          `/admin-appointment-detail/${data.appointment_id}`,
                        )
                      }
                    >
                      <td data-label="No." className="sn">
                        <p>{index + 1}</p>
                      </td>
                      <td data-label="Doctor" className="name">
                        <p>{data.dr_name}</p>
                        <span>{data.reason}</span>
                      </td>
                      <td data-label="Date" className="date">
                        <p>
                          {data.appointment_date !== "0000-00-00 00:00:00"
                            ? new Date(
                                data.appointment_date,
                              ).toLocaleDateString()
                            : "N/A"}
                        </p>
                        <span className="date_time">
                          {data.appointment_time}
                        </span>
                      </td>
                      <td data-label="Patient" className="chamber">
                        <p>{data.patient_name}</p>
                        <span className="patientMobile">
                          {data.patient_mobile}
                        </span>
                      </td>
                      <td data-label="Status" className="status">
                        <button
                          className={
                            data.status === "Pending" ? "pending_btn" : ""
                          }
                        >
                          {data.status}
                        </button>
                      </td>
                      <td data-label="Actions">
                        {can("doctor", "reception") && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(data);
                            }}
                            style={{ borderRadius: "9999px" }}
                            className="flex items-center justify-center mb-2 bg-blue-300"
                          >
                            Edit
                          </button>
                        )}

                        {can() && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(data.appointment_id);
                            }}
                            className="w-16 mb-2 bg-red-400"
                            style={{ borderRadius: "9999px" }}
                          >
                            Archive
                          </button>
                        )}

                        <button
                          className="flex items-center justify-center bg-green-300"
                          style={{ borderRadius: "9999px" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(
                              `/admin-appointment-detail/${data.appointment_id}`,
                            );
                          }}
                        >
                          View
                        </button>
                      </td>
                      <td data-label="Update status">
                        <select
                          disabled={!can("doctor", "reception")}
                          value={data.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            data.appointment_id &&
                            handleUpdateStatus(
                              data.appointment_id,
                              e.target.value,
                            )
                          }
                          className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="scheduled">Scheduled</option>
                          <option value="Pending">Pending</option>
                          <option value="Booked">Booked</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="No show">No show</option>
                          <option value="Rescheduled">Rescheduled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">
                      No Appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {/* Pagination */}
        <div className="row mt_60">
          <div className="col-12">
            <div id="pagination">
              <nav aria-label="...">
                <ul className="pagination justify-content-center">
                  <li className="page-item">
                    <button
                      className="page-link"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      <i
                        className="fas fa-angle-double-left"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                  <li className="page-item">
                    <a className="page-link active" href="#">
                      {page}
                    </a>
                  </li>
                  <li className="page-item">
                    <button
                      className="page-link"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= totalPages}
                    >
                      <i
                        className="fas fa-angle-double-right"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-[400px] rounded-lg bg-white shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between rounded-t-lg border-b border-gray-300 bg-green-200 px-4 py-2">
                <h4 className="text-sm font-semibold text-gray-800">
                  Confirmation
                </h4>
                <button
                  onClick={() => setShowModal(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 hover:text-gray-900 transition"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">
                  Delete appointment?
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  The visit will be archived and hidden from the active list.
                </p>
              </div>

              <div className="flex justify-end gap-3 rounded-b-lg border-t border-gray-200 bg-gray-50 px-4 py-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded border border-gray-300 bg-white px-4 py-1 text-sm text-gray-700 hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="rounded bg-red-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentHistory;
