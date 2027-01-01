import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";
import ConfirmationModal from "./ConfirmationModal";
import { useNavigate } from "react-router-dom";

interface PatientListProps {
  onAddClick: () => void;
  onEditClick: (item: PatientData) => void;
}

interface PatientData {
  patient_id: number;
  name: string;
  email: string;
  mobile: string;
  gender: string;
  dob: string | null;
  address: string;
  city: string;
  isActive: number;
  created_date: string;
  updated_date: string;
}

export default function PatientsList({
  onAddClick,
  onEditClick,
}: PatientListProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const [items, setItems] = useState<PatientData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();
  const psPerpage = 10;

  const fetchList = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get(`/patients/show-patients`);
      setItems(response.data);
      setTotalPages(Math.ceil(response.data.length / psPerpage));
    } catch (err) {
      console.error(err);
      setError("Failed to load patients.");
    } finally {
      setLoading(false);
    }
  };




  const handleDelete = async (id: number) => {
    try {
      await axiosInstance.delete(`/patients/delete-patient/${id}`);
      setItems((prev) => prev.filter((r) => r.patient_id !== id));
      setShowPopup(null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const dateFormatter = (dateValue: string) =>
    new Date(dateValue).toISOString().split("T")[0];

  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        <div className="admin-toolbar">
          <h1>Patients</h1>


          <div className="patient-actions">
            <input
              type="text"
              placeholder="Search Patients..."
              value={searchTerm}
              onChange={(e) => {
                setCurrentPage(1);
                setSearchTerm(e.target.value);
              }}

              className="border h-10 gap-2 p-2 rounded-md"

            />

            <button

              onClick={onAddClick}
              className="common_btn h-12 gap-2 flex items-center"

            >
              + Add Patient
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table data-records="" className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Patient Id</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{" "}
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-gray-400">
                  No Patients found.
                </td>
              </tr>
            ) : (
              //items.map((p) => (
              items
                .slice(
                  (currentPage - 1) * psPerpage,
                  currentPage * psPerpage
                )
                .map((p) => (

                  <tr key={p.patient_id} className="hover:bg-gray-200">
                    <td data-label="Patient ID" className="px-4 py-3 font-bold">{p.patient_id}</td>
                    <td data-label="Name" className="px-4 py-3">{p.name}</td>
                    <td data-label="Email" className="px-4 py-3">
                      {p.email || ""}
                    </td>
                    <td data-label="Mobile" className="px-4 py-3">{p.mobile}</td>
                    <td data-label="Gender" className="px-4 py-3">{p.gender}</td>
                    <td data-label="DOB" className="px-4 py-3">
                      {p.dob ? dateFormatter(p.dob) : ""}
                    </td>
                    <td data-label="City" className="px-4 py-3">
                      {p.city}
                    </td>
                    <td data-label="Address" className="px-4 py-3">
                      {p.address}
                    </td>
                    <td data-label="Actions" className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2 justify-center">
                        <button
                          onClick={() => onEditClick(p)}
                          className="bg-blue-300 flex items-center justify-center !rounded-[9999px] w-[65px]"
                        >
                          Edit
                        </button>
                        <button
                          hidden={sessionStorage.getItem("userType")!=="admin"}
                          onClick={() => setShowPopup(p.patient_id)}
                          className="bg-red-400 flex items-center justify-center !rounded-[9999px] w-[65px]"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() =>
                            navigate(
                              `/admin-patient-details/${p.patient_id}`
                            )
                          }
                          className="bg-green-300 flex items-center justify-center !rounded-[9999px] w-[65px]"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="row mt_60">
          <div className="col-12">
            <div id="pagination">
              <nav aria-label="Page navigation">
                <ul className="pagination justify-content-center flex-wrap gap-2">

                  {/* Prev */}
                  <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button
                      className="page-link"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                    >
                      <i className="fas fa-angle-double-left" />
                    </button>
                  </li>

                  {/* Page Numbers with Ellipsis */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      if (totalPages <= 5) return true;
                      if (page === 1 || page === totalPages) return true;
                      if (Math.abs(page - currentPage) <= 1) return true;
                      return false;
                    })
                    .map((page, index, array) => (
                      <>
                        {index > 0 && page - array[index - 1] > 1 && (
                          <li className="page-item disabled">
                            <span className="page-link">...</span>
                          </li>
                        )}

                        <li
                          key={page}
                          className={`page-item ${currentPage === page ? "active" : ""
                            }`}
                        >
                          <button
                            className="page-link"
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </button>
                        </li>
                      </>
                    ))}

                  {/* Next */}
                  <li
                    className={`page-item ${currentPage === totalPages ? "disabled" : ""
                      }`}
                  >
                    <button
                      className="page-link"
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(prev + 1, totalPages)
                        )
                      }
                      disabled={currentPage === totalPages}
                    >
                      <i className="fas fa-angle-double-right" />
                    </button>
                  </li>

                </ul>
              </nav>
            </div>
          </div>
        </div>
      )}


      <ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={async () => {
          if (showPopup) {
            await handleDelete(showPopup);
          }
        }}
        title="Confirm Delete"
        message="Are you sure you want to delete this Patient?"
      />
    </div>
  );
}
