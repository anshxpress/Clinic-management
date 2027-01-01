import React, { useState, useEffect } from "react";
import { FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstace";

interface City {
  city_id: string;
  cityname: string;
  statename: string;
  country: string;
  pincode: string;
}

interface CitiesProps {
  onCreate: () => void;
  onEdit: (city: City) => void;
}

const Cities: React.FC<CitiesProps> = ({ onCreate, onEdit }) => {
  const [cities, setCities] = useState<City[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [showModal, setShowModal] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Fetch All Cities
  const fetchCities = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axiosInstance.get("cities/showallcities");
      setCities(res.data || []);
    } catch (error) {
      console.error("Error fetching cities:", error);
      setError("Failed to load cities.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCities();
  }, []);

  // Pagination calculations
  const totalPages = Math.ceil(cities.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedCities = cities.slice(indexOfFirstItem, indexOfLastItem);

  // Open Delete Modal
  const handleDelete = (id: string) => {
    setToDeleteId(id);
    setShowModal(true);
  };

  // Confirm Delete
  const confirmDelete = async () => {
    if (!toDeleteId) return;

    try {
      await axiosInstance.delete(`cities/deletecity/${toDeleteId}`);
      setCities((prev) => prev.filter((item) => item.city_id !== toDeleteId));
    } catch (error) {
      console.error("Delete failed:", error);
    }

    setShowModal(false);
    setToDeleteId(null);
  };

  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        {/* Header */}
        <div className="admin-toolbar">
          <h1>Cities</h1>
          <button
            onClick={onCreate}
            className="common_btn h-10 gap-2 flex justify-center items-center"
          >
            <FaPlus /> City
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* TABLE */}
        <div className="admin-list">
          <div className="table-responsive">
            <table data-records="" className="table">
              <tbody>
                <tr>
                  <th className="sn">SN</th>
                  <th className="name">City</th>
                  <th className="chamber">State</th>
                  <th className="date">Country</th>
                  <th className="status">Pincode</th>
                  <th className="edit">Action</th>
                </tr>

                {/* Loading */}
                {loading && (
                  <tr>
                    <td colSpan={6} className="text-center py-4">
                      Loading...
                    </td>
                  </tr>
                )}

                {/* Empty */}
                {!loading && cities.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-4">
                      No Cities Found
                    </td>
                  </tr>
                )}

                {/* Data Rows */}
                {!loading &&
                  paginatedCities.map((data, index) => (
                    <tr className="tabile_row" key={data.city_id}>
                      <td data-label="No." className="sn">
                        <p>{indexOfFirstItem + index + 1}</p>
                      </td>

                      <td data-label="City" className="name">
                        <p>{data.cityname}</p>
                        <span>{data.statename}</span>
                      </td>

                      <td data-label="State" className="chamber">
                        <p>{data.statename}</p>
                      </td>

                      <td data-label="Country" className="date">
                        <p>{data.country}</p>
                      </td>

                      <td data-label="Pincode" className="status">
                        <p>{data.pincode}</p>
                      </td>

                      <td data-label="Actions">
                        {/* EDIT */}
                        <button
                          onClick={() => onEdit(data)}
                          style={{ borderRadius: "9999px" }}
                          className="bg-blue-300 mb-2 w-20 flex items-center justify-center"
                        >
                          Edit
                        </button>

                        {/* DELETE */}
                        <button
                          onClick={() => handleDelete(data.city_id)}
                          className="bg-red-400 mb-2 w-20 flex items-center justify-center"
                          style={{ borderRadius: "9999px" }}
                        >
                          Delete
                        </button>

                        {/* VIEW */}
                        <button
                          className="bg-green-300 flex items-center justify-center w-20"
                          style={{ borderRadius: "9999px" }}
                          onClick={() =>
                            navigate(`/admin-cities-detail/${data.city_id}`)
                          }
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="row mt_60">
            <div className="col-12">
              <div id="pagination">
                <nav aria-label="Pagination">
                  <ul className="pagination justify-content-center align-items-center gap-2">

                    {/* Prev */}
                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage((p) => p - 1)}
                        disabled={currentPage === 1}
                      >
                        <i className="fas fa-angle-double-left" />
                      </button>
                    </li>

                    {/* First Page */}
                    <li className={`page-item ${currentPage === 1 ? "active" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(1)}
                      >
                        1
                      </button>
                    </li>

                    {/* Left Dots */}
                    {currentPage > 3 && (
                      <li className="page-item disabled">
                        <span className="page-link">…</span>
                      </li>
                    )}

                    {/* Middle Pages */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (page) =>
                          page !== 1 &&
                          page !== totalPages &&
                          page >= currentPage - 1 &&
                          page <= currentPage + 1
                      )
                      .map((page) => (
                        <li
                          key={page}
                          className={`page-item ${currentPage === page ? "active" : ""}`}
                        >
                          <button
                            className="page-link"
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </button>
                        </li>
                      ))}

                    {/* Right Dots */}
                    {currentPage < totalPages - 2 && (
                      <li className="page-item disabled">
                        <span className="page-link">…</span>
                      </li>
                    )}

                    {/* Last Page */}
                    {totalPages > 1 && (
                      <li
                        className={`page-item ${currentPage === totalPages ? "active" : ""
                          }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(totalPages)}
                        >
                          {totalPages}
                        </button>
                      </li>
                    )}

                    {/* Next */}
                    <li
                      className={`page-item ${currentPage === totalPages ? "disabled" : ""
                        }`}
                    >
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage((p) => p + 1)}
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


        {/* MODAL */}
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
                  This action will permanently delete the appointment record.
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

export default Cities;
