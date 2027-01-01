import {isAxiosError} from "axios";
import Breadcrumb from "../components/Breadcrumb";
import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";
import ShimmerBlogCard from "../components/ShimmerBlogCard";
import ErrorComponent from "./common/ComponentError";
import { Link } from "react-router-dom";
import {
  FaWhatsapp,
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLink,
} from "react-icons/fa";

interface BlogData {
  blogid: number;
  title: string;
  blogtext: string;
  author: string;
  blog_img: string;
  tags: string;
  category_name: string;
  isactive: number;
  created_on: string;
  updated_on: string;
}

export default function Blogs() {
  const [blogs, setBlogs] = useState<BlogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(9);
  const [, setTotalBlogs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [openShareId, setOpenShareId] = useState<number | null>(null);
  const [sharePosition, setSharePosition] = useState({ top: 0, left: 0 });

  const [searchQuery] = useState("");
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const fetchBlogs = async (
    page: number,
    limit: number,
    query: string = "",
    signal: AbortSignal
  ) => {
    try {
      setLoading(true);

      const params: Record<string, string|number> = { page, limit };
      if (query && query.trim() !== "") {
        params.query = query.trim();
      }

      const response = await axiosInstance.get(`blogs/allblogs`, {
        params,
        signal,
      });

      const { blogs, pagination } = response.data;

      if (!signal.aborted) {
        setBlogs(blogs);
        setTotalBlogs(pagination.totalBlogs);
        setTotalPages(pagination.totalPages);
        setCurrentPage(pagination.currentPage);
        setError(null);
      }
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      if (err.name === "CanceledError") return;
      setError(err.message);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  };


  useEffect(() => {
    const controller = new AbortController();
    fetchBlogs(currentPage, itemsPerPage, searchQuery, controller.signal);
    return () => controller.abort();
  }, [currentPage, itemsPerPage, searchQuery]);

  const copyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    alert("Link copied!");
    setOpenShareId(null);
  };

  function RenderBlog() {
    return (
      <div className="row">
        {blogs.map((item) => (
          <div
            key={item.blogid}
            className="col-xl-4 col-md-6 col-lg-4 wow fadeInUp"
          >
            <div className="single_blog">
              <div className="blog_img">
                <Link to="#" className="category">
                  {item.category_name}
                </Link>
                <img
                  src={`${apiUrl}${item.blog_img}`}
                  alt={item.title}
                  className="img-fluid w-100"
                />
              </div>

              <div className="blog_text">
                <ul className="d-flex flex-wrap blog_date">
                  <li>
                    <i className="fas fa-user"></i>
                    {item.author}
                  </li>
                  <li>
                    <i className="fas fa-calendar-alt"></i>
                    {dateFormat(item.updated_on)}
                  </li>
                </ul>

                <Link to={`/blog/${item.blogid}`} className="blog_heading">
                  {item.title}
                </Link>

                <p>{item.blogtext}</p>

                <div className="blog_text_icon">
                  <Link className="blog_link fw-bold" to={`/blog/${item.blogid}`}>
                    read more <i className="fa-solid fa-arrow-right"></i>
                  </Link>

                  <ul className="d-flex flex-wrap blog_react">
                    <li>
                      <i className="fas fa-comment-lines"></i>5
                    </li>
                    <li>
                      <i className="fas fa-heart"></i>20
                    </li>

                    {/* SHARE ICON */}
                    <li>
                      <i
                        className="fas fa-share-alt cursor-pointer"
                        onClick={(e) => {
                          const rect = (e.target as HTMLElement).getBoundingClientRect();

                          setSharePosition({
                            top: rect.bottom + window.scrollY + 8,
                            left: rect.left + window.scrollX - 200,
                          });

                          setOpenShareId(
                            openShareId === item.blogid ? null : item.blogid
                          );
                        }}

                      ></i>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* SHARE BOX */}
            {openShareId === item.blogid && (
              <div
                className="absolute w-56 rounded-xl bg-white shadow-xl border border-gray-200 z-[9999]"
                style={{
                  top: sharePosition.top,
                  left: sharePosition.left,
                }}
              >

                <ul className="py-2 text-sm">
                  <li>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        window.location.origin + "/blog/" + item.blogid
                      )}`}
                      target="_blank"
                      className="inline-flex flex-row items-center gap-3 px-4 py-2 hover:bg-gray-100 whitespace-nowrap w-full"
                    >
                      <FaWhatsapp className="text-green-500 text-lg shrink-0" />
                      <span className="leading-none">WhatsApp</span>
                    </a>
                  </li>

                  <li>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.origin + "/blog/" + item.blogid
                        }`}
                      target="_blank"
                      className="inline-flex flex-row items-center gap-3 px-4 py-2 hover:bg-gray-100 whitespace-nowrap w-full"
                    >
                      <FaFacebookF className="text-blue-600 text-lg shrink-0" />
                      <span className="leading-none">Facebook</span>
                    </a>
                  </li>

                  <li>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${window.location.origin + "/blog/" + item.blogid
                        }`}
                      target="_blank"
                      className="inline-flex flex-row items-center gap-3 px-4 py-2 hover:bg-gray-100 whitespace-nowrap w-full"
                    >
                      <FaTwitter className="text-sky-500 text-lg shrink-0" />
                      <span className="leading-none">Twitter</span>
                    </a>
                  </li>

                  <li>
                    <a
                      href="https://www.instagram.com/"
                      target="_blank"
                      className="inline-flex flex-row items-center gap-3 px-4 py-2 hover:bg-gray-100 whitespace-nowrap w-full"
                    >
                      <FaInstagram className="text-pink-500 text-lg shrink-0" />
                      <span className="leading-none">Instagram</span>
                    </a>
                  </li>

                  <li
                    onClick={() =>
                      copyLink(window.location.origin + "/blog/" + item.blogid)
                    }
                    className="inline-flex flex-row items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer whitespace-nowrap w-full"
                  >
                    <FaLink className="text-gray-700 text-lg shrink-0" />
                    <span className="leading-none">Copy Link</span>
                  </li>
                </ul>

              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  function Pagination() {
    if (totalPages <= 1) return null;

    return (
      <div className="row mt_60">
        <div className="col-12">
          <ul className="pagination justify-content-center">
            {Array.from({ length: totalPages }).map((_, i) => (
              <li
                key={i}
                className={`page-item ${currentPage === i + 1 ? "active" : ""
                  }`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {(i + 1).toString().padStart(2, "0")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  function dateFormat(date: string) {
    return date.split("T")[0];
  }

  if (error) return <ErrorComponent />;

  return (
    <div>
      <Breadcrumb
        title="Popular Blogs"
        items={[{ link: "/", label: "Home" }, { label: "Blogs" }]}
      />
      <section className="blog_page pt_75 pb_100">
        <div className="container">
          {loading ? (
            <ShimmerBlogCard />
          ) : (
            <>
              <RenderBlog />
              <Pagination />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
