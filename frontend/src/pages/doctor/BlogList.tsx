import {useCallback} from "react";
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstace";
import ConfirmationModal from "../ConfirmationModal";
import { toast } from "react-toastify";
import BlogDetailsModal from "../BlogDetailsModal";

interface BlogListProps {
  onAddClick: () => void;
  onEditClick: (item: BlogData) => void;
}

interface BlogData {
  blogid: number,
  isactive: number,
  title: string,
  blogtext: string,
  author: string,
  blog_img: string,
  tags: string,
  category_name: string,
  created_on: string,
  updated_on: string
}

export default function BlogList({
  onAddClick,
  onEditClick,
}: BlogListProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const [items, setItems] = useState<BlogData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [, setTotalBlogs] = useState(0);
  const [searchTerm] = useState("");

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedBlog, setselectedBlog] = useState<BlogData | null>(null);


  const blogsPerpage = 10;

  const fetchList = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");

    try {
      const response = await axiosInstance.get(
        `/blogs/allblogs`,
        {
          params: { page, limit: blogsPerpage, search: searchTerm },
        }
      );
      setItems(response.data.blogs);
      setTotalBlogs(response.data.pagination?.totalBlogs || 0);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error(err);
      setError("Failed to load testimonials.");
    } finally {
      setLoading(false);
    }
  },[searchTerm]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;
    try {
      await axiosInstance.delete(`/blogs/blog/${id}`);
      setItems((prev) => prev.filter((r) => r.blogid !== id));
      setShowPopup(null);
      toast.success("Blog deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete Testimonial");
    }
  };

  useEffect(() => {
    fetchList(currentPage);
  }, [fetchList,currentPage]);




  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        <div className="admin-toolbar">
          <h1>Blog List</h1>
          <div className="flex gap-3">
            <button
              onClick={() => onAddClick()}
              className="bg-blue-400 text-white px-4 py-2 rounded-xl common_btn h-10 gap-2 flex items-center text-sm font-medium hover:bg-blue-700 transition duration-200 ease-in-out"
            >
              + Add Blog
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* <div className="mb-4 flex items-center gap-3">
        <input
          type="text"
          placeholder="Search By Title or Author or Category"
          value={searchTerm}
          onChange={(e) => {
            setCurrentPage(1);
            setSearchTerm(e.target.value);
          }}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <span className="text-sm text-gray-500">
          Showing {items.length} of {totalBlogs} Testimonials
        </span>
      </div> */}

      <div className="overflow-x-auto">
        <table data-records="" className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{" "}
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400">
                  No blogs found.
                </td>
              </tr>
            ) : (
              items.map((blog) => (
                <tr key={blog.blogid} className="border-t hover:bg-gray-50">
                  <td data-label="Image" className="px-4 py-3 flex items-center gap-3">
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${blog.blog_img
                        }`}
                      alt={""}
                      className="max-w-10 max-h-10 rounded object-cover"
                    />
                  </td>
                  <td data-label="Author" className="px-4 py-3 text-green-600">{blog.author}</td>
                  <td data-label="Category" className="px-4 py-3 text-green-600">{blog.category_name}</td>
                  <td data-label="Tags" className="px-4 py-3 text-green-600">{blog.tags}</td>
                  <td data-label="Created" className="px-4 py-3">{blog.created_on.split("T")[0]}</td>
                  <td data-label="Actions" className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      onClick={() => {
                        setselectedBlog(blog);
                        setDetailsModalOpen(true);
                      }}
                      className="bg-green-300 flex items-center justify-center !rounded-[9999px] w-[65px]"
                    >
                      View
                    </button>
                    <button
                      onClick={() => onEditClick(blog)}
                      className="bg-blue-300 flex items-center justify-center !rounded-[9999px] w-[65px]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(blog.blogid)}
                      className="bg-red-400 flex items-center justify-center !rounded-[9999px] w-[65px]"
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

      {/* Pagination */}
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




      <ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={async () => {
          if (showPopup) {
            await handleDelete(showPopup);
          }
        }}
        title="Confirm Delete"
        message="Are you sure you want to delete this blog?"
      />

      {/* attach modal */}
      {detailsModalOpen && selectedBlog && (
        <BlogDetailsModal
          onClose={() => setDetailsModalOpen(false)}
          blogId={selectedBlog?.blogid}
        />
      )}
    </div>
  );
}
