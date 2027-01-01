import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstace";
import ConfirmationModal from "../ConfirmationModal";
import TestimonialDetailsModal from "../TestimonialDetailsModal";
import { toast } from "react-toastify";

interface TestimonialListProps {
  onAddClick: () => void;
  onEditClick: (item: TestimonialData) => void;
}

interface TestimonialData {
  testimonial_Id: number;
  is_active: number;
  rating: number;
  author_name: string;
  author_image: string;
  author_designation: string;
  testimonial_text: string;
  created_on: string;
  updated_on: string;
}

export default function TestimonialList({
  onAddClick,
  onEditClick,
}: TestimonialListProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const [items, setItems] = useState<TestimonialData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [, setTotalBlogs] = useState(0);
  const [searchTerm] = useState("");

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedBlog, setselectedBlog] = useState<TestimonialData | null>(
    null,
  );

  const blogsPerpage = 10;

  const fetchList = async (page = 1) => {
    setLoading(true);
    setError("");

    try {
      const response = await axiosInstance.get(
        `/testimonials/showtestimonials`,
      );

      console.log("Full API Response:", response.data);

      const allData = response.data;

      setTotalBlogs(allData.length);

      const calculatedTotalPages = Math.ceil(allData.length / blogsPerpage);
      setTotalPages(calculatedTotalPages);

      const startIndex = (page - 1) * blogsPerpage;
      const endIndex = startIndex + blogsPerpage;

      const paginatedData = allData.slice(startIndex, endIndex);

      setItems(paginatedData);
    } catch (err) {
      console.error(err);
      setError("Failed to load testimonials.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this Testimonial?"))
      return;
    try {
      await axiosInstance.put(`/testimonials/delete/${id}`);
      setItems((prev) => prev.filter((r) => r.testimonial_Id !== id));
      setShowPopup(null);
      toast.success("Blog deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete Testimonial");
    }
  };

  useEffect(() => {
    fetchList(currentPage);
  }, [currentPage, searchTerm]);

  return (
    <div className="admin-panel testimonials-list">
      <div>
        <div className="admin-toolbar">
          <h1>Testimonials</h1>

          <button
            onClick={() => onAddClick()}
            className="flex items-center justify-center h-10 gap-2 common_btn"
          >
            + Add Testimonial
          </button>
        </div>
      </div>
      {error && (
        <div className="p-3 mb-4 text-red-700 bg-red-100 rounded-lg">
          {error}
        </div>
      )}
      {/* <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search By Title or Author or Category"
          value={searchTerm}
          onChange={(e) => {
            setCurrentPage(1);
            setSearchTerm(e.target.value);
          }}
          className="w-full max-w-md p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <span className="text-sm text-gray-500">
          Showing {items.length} of {totalBlogs} Testimonials
        </span>
      </div> */}

      <div className="overflow-x-auto border border-gray-100 rounded-2xl">
        <table
          data-records=""
          className="table"
          style={{ tableLayout: "fixed" }}
        >
          {/* <thead className="text-sm text-gray-600 bg-gray-50">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-700">Image</th>
              <th className="px-4 py-3 font-medium text-gray-700">Author</th>
              <th className="px-4 py-3 font-medium text-gray-700">Rating</th>
              <th className="px-4 py-3 font-medium text-gray-700">Author Designation</th>
              <th className="px-4 py-3 font-medium text-gray-700">Created</th>
              <th className="px-4 py-3 font-medium text-center text-gray-700">Actions</th>
            </tr>
          </thead> */}

          <tbody>
            <tr>
              <th className="text-center sn" style={{ minWidth: "80px" }}>
                Image
              </th>
              <th
                className="text-left name"
                style={{ minWidth: "180px", paddingLeft: "60px" }}
              >
                Author
              </th>
              <th
                className="text-center status"
                style={{ width: "160px", paddingRight: "35px" }}
                //
              >
                Rating
              </th>
              <th
                className="text-left name"
                style={{
                  minWidth: "200px",
                  paddingLeft: "40px",
                  whiteSpace: "nowrap",
                }}
              >
                Author Designation
              </th>
              <th
                className="text-center date"
                style={{ minWidth: "130px", paddingLeft: "25px" }}
              >
                Created
              </th>
              <th className="text-center" style={{ minWidth: "140px" }}>
                Action
              </th>
            </tr>

            {loading ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{" "}
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  No Testimonials found.
                </td>
              </tr>
            ) : (
              items.map((blog) => (
                <tr key={blog.testimonial_Id} className="tabile_row">
                  <td
                    data-label="Image"
                    className="sn"
                    style={{
                      minWidth: "80px",
                      textAlign: "center",
                      verticalAlign: "middle",
                    }}
                  >
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${
                        blog.author_image
                      }`}
                      style={{
                        width: 90,
                        height: 95,
                        objectFit: "cover",
                        borderRadius: "30%",
                        margin: "0 auto",
                      }}
                    />
                  </td>

                  <td
                    data-label="Author"
                    className="name"
                    style={{ minWidth: "180px", verticalAlign: "middle" }}
                  >
                    <p className="mb-0" style={{ paddingLeft: "60px" }}>
                      {blog.author_name}
                    </p>
                  </td>

                  <td
                    data-label="Rating"
                    className="status"
                    style={{
                      width: "160px",
                      textAlign: "center",
                      verticalAlign: "middle",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "4px",
                        padding: "6px 10px",
                        borderRadius: "9999px",
                        backgroundColor: "#0d6efd",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {Array.from({ length: blog.rating }).map((_, i) => (
                        <i
                          key={i}
                          className="fas fa-star"
                          style={{ color: "#fff", fontSize: "12px" }}
                        />
                      ))}
                    </div>
                  </td>

                  <td
                    data-label="Designation"
                    className="name"
                    style={{
                      minWidth: "200px",
                      paddingLeft: "90px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <p className="mb-0">{blog.author_designation}</p>
                  </td>

                  <td
                    data-label="Created"
                    className="date"
                    style={{
                      minWidth: "130px",
                      textAlign: "center",
                      verticalAlign: "middle",
                      paddingLeft: "40px",
                    }}
                  >
                    <p className="mb-0">{blog.created_on.split("T")[0]}</p>
                  </td>

                  <td
                    data-label="Actions"
                    style={{
                      minWidth: "140px",
                      textAlign: "center",
                      verticalAlign: "middle",
                      paddingLeft: "50px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "6px",
                        paddingRight: "20px",
                      }}
                    >
                      <button
                        style={{
                          backgroundColor: "#28a745",
                          color: "#fff",
                          padding: "6px 18px",
                          borderRadius: "999px",
                          fontSize: "13px",
                          border: "none",
                        }}
                        onClick={() => {
                          setselectedBlog(blog);
                          setDetailsModalOpen(true);
                        }}
                      >
                        View
                      </button>
                      <button
                        style={{
                          backgroundColor: "#0d6efd",
                          color: "#fff",
                          padding: "6px 18px",
                          borderRadius: "999px",
                          fontSize: "13px",
                          border: "none",
                        }}
                        onClick={() => onEditClick(blog)}
                      >
                        Edit
                      </button>
                      <button
                        style={{
                          backgroundColor: "#dc3545",
                          color: "#fff",
                          padding: "6px 18px",
                          borderRadius: "999px",
                          fontSize: "13px",
                          border: "none",
                        }}
                        onClick={() => setShowPopup(blog.testimonial_Id)}
                      >
                        Delete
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
              <nav aria-label="...">
                <ul className="pagination justify-content-center flex-wrap gap-2">
                  {/* Prev */}
                  <li
                    className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage((p) => p - 1)}
                      disabled={currentPage === 1}
                    >
                      <i className="fas fa-angle-double-left" />
                    </button>
                  </li>

                  {/* Page Numbers */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <li
                        key={page}
                        className={`page-item ${
                          currentPage === page ? "active" : ""
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      </li>
                    ),
                  )}

                  {/* Next */}
                  <li
                    className={`page-item ${
                      currentPage === totalPages ? "disabled" : ""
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
      {/* attach modal */}
      {detailsModalOpen && selectedBlog && (
        <TestimonialDetailsModal
          isOpen={detailsModalOpen}
          onClose={() => setDetailsModalOpen(false)}
          blogId={selectedBlog?.testimonial_Id}
        />
      )}
    </div>
  );
}
