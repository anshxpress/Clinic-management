import {useCallback} from "react";
import { useEffect, useState } from "react";
import axios from "../../utils/axiosInstace";
import { FaPlus } from "react-icons/fa";
import LoadingSpinner from "../../pages/common/LoadingSpinner";
import ElementNotFound from "../../pages/common/ElementNotFound";

interface CategoryType {
  category_id: number;
  category_name: string;
  isactive: number;
}

interface FormType {
  category_name: string;
  isactive: number;
}

function Category() {
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<CategoryType[]>(
    [],
  );

  const [loading, setLoading] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [formData, setFormData] = useState<FormType>({
    category_name: "",
    isactive: 1,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;


  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE = `${import.meta.env.VITE_API_BASE_URL}category/`;



  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}getallcategories`);
      setCategories(res.data);
      setFilteredCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  },[API_BASE]);
 useEffect(()=>{fetchCategories()},[fetchCategories]);

  const handleSearch = () => {
    setCurrentPage(1);
    if (!searchTerm.trim()) {
      setFilteredCategories(categories);
      return;
    }

    const filtered = categories.filter((cat) =>
      cat.category_name.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    setFilteredCategories(filtered);
  };

  const openCreateModal = () => {
    setFormData({ category_name: "", isactive: 1 });
    setShowCreate(true);
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API_BASE}createcategory`, formData);
      setShowCreate(false);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = async (id: number) => {
    try {
      const res = await axios.get(`${API_BASE}getcategorybyid/${id}`);
      setFormData({
        category_name: res.data.category_name,
        isactive: res.data.isactive,
      });
      setEditId(id);
      setShowEdit(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async () => {
    try {
      await axios.put(`${API_BASE}updatecategory`, {
        category_id: editId,
        category_name: formData.category_name,
        isactive: formData.isactive,
      });
      setShowEdit(false);
      setEditId(null);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setDeleteId(id);
    setShowDelete(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_BASE}deletecategory/${deleteId}`);
      setShowDelete(false);
      setDeleteId(null);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const paginatedCategories = filteredCategories.slice(
    indexOfFirstItem,
    indexOfLastItem
  );


  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        {/* Header */}
        <div className="admin-toolbar">
          <h1>Categories</h1>

          <button
            className="flex items-center justify-center h-10 gap-2 common_btn"
            onClick={openCreateModal}
          >
            <FaPlus /> Category
          </button>
        </div>

        {/* Search box */}
        <div className="visit-search">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button aria-label="Search categories" onClick={handleSearch}>
            <i className="fas fa-search" />
          </button>

          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm("");
                setFilteredCategories(categories);
                setCurrentPage(1);
              }}
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        <div className="admin-list">
          <div className="table-responsive">
            <table data-records="" className="table">
              <tbody>
                <tr>
                  <th className="sn">ID</th>
                  <th className="name">Category Name</th>
                  <th className="status">Status</th>
                  <th className="edit">Action</th>
                </tr>

                {loading ? (
                  <LoadingSpinner />
                ) : filteredCategories.length === 0 ? (
                  <ElementNotFound title="Category" />
                ) : (
                  paginatedCategories.map((cat) => (
                    <tr key={cat.category_id} className="tabile_row">
                      <td data-label="ID" className="sn">
                        <p>{cat.category_id}</p>
                      </td>

                      <td data-label="Category" className="name">
                        <p>{cat.category_name}</p>
                      </td>

                      <td data-label="Status" className="status">
                        <button
                          className={cat.isactive === 1 ? "" : "pending_btn"}
                        >
                          {cat.isactive === 1 ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td data-label="Actions">
                        <button
                          onClick={() => openEditModal(cat.category_id)}
                          style={{ borderRadius: "9999px" }}
                          className="flex items-center justify-center mb-2 bg-blue-300"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => openDeleteModal(cat.category_id)}
                          className="w-16 mb-2 bg-red-400"
                          style={{ borderRadius: "9999px" }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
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


        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="flex justify-center items-center bg-[#f9f9f9] rounded-lg shadow-lg">
              <div className="admin-category-form">
                <div className="m-2 flex justify-between">
                  <h3>Create New Category</h3>
                </div>

                <form>
                  <div className="space-y-6 w-full pt-2">
                    <div className="mb-3">
                      <label className="block mb-2 text-gray-700">
                        Category Name
                      </label>
                      <input
                        type="text"
                        value={formData.category_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            category_name: e.target.value,
                          })
                        }
                        className="form-control"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="block mb-2 text-gray-700">Status</label>
                      <select
                        value={formData.isactive}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isactive: Number(e.target.value),
                          })
                        }
                        className="form-control"
                      >
                        <option value={1}>Active</option>
                        <option value={0}>Inactive</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center pt-4">
                      <button
                        className="common_btn"
                        onClick={handleCreate}
                        type="button"
                      >
                        Create
                      </button>

                      <button
                        className="btn btn-secondary"
                        style={{
                          borderRadius: "50px",
                          fontSize: "16px",
                          height: "45px",
                        }}
                        type="button"
                        onClick={() => setShowCreate(false)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEdit && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="flex justify-center items-center bg-[#f9f9f9] rounded-lg shadow-lg">
              <div className="admin-category-form">
                <div className="m-2 flex justify-between">
                  <h3>Edit Category</h3>
                </div>

                <form>
                  <div className="space-y-6 w-full pt-2">
                    <div className="mb-3">
                      <label className="block mb-2 text-gray-700">
                        Category Name
                      </label>
                      <input
                        type="text"
                        value={formData.category_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            category_name: e.target.value,
                          })
                        }
                        className="form-control"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="block mb-2 text-gray-700">Status</label>
                      <select
                        value={formData.isactive}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isactive: Number(e.target.value),
                          })
                        }
                        className="form-control"
                      >
                        <option value={1}>Active</option>
                        <option value={0}>Inactive</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center pt-4">
                      <button
                        className="common_btn"
                        type="button"
                        onClick={handleEdit}
                      >
                        Update
                      </button>

                      <button
                        className="btn btn-secondary"
                        style={{
                          borderRadius: "50px",
                          fontSize: "16px",
                          height: "45px",
                        }}
                        type="button"
                        onClick={() => setShowEdit(false)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {showDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-[400px] rounded-lg bg-white shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between rounded-t-lg border-b border-gray-300 bg-green-200 px-4 py-2">
                <h4 className="text-sm font-semibold text-gray-800">
                  Confirmation
                </h4>
                <button
                  onClick={() => setShowDelete(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 hover:text-gray-900 transition"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="px-4 py-3 text-left">
                <p className="text-sm font-medium text-gray-900">
                  Delete category?
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  This action will permanently delete this category.
                </p>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 rounded-b-lg border-t border-gray-200 bg-gray-50 px-4 py-2">
                <button
                  onClick={() => setShowDelete(false)}
                  className="rounded border border-gray-300 bg-white px-4 py-1 text-sm text-gray-700 hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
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
}

export default Category;
