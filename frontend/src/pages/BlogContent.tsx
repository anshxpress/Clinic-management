import { Link, useParams } from "react-router-dom";
import Breadcrumb from "../components/Breadcrumb";
import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";
interface BlogData {
  blogid: number;
  isactive: number;
  title: string;
  blogtext: string;
  author: string;
  blog_img: string;
  tags: string;
  category_name: string;
  created_on: string;
  updated_on: string;
}

interface RecentPost {
  blogid: number;
  title: string;
  blog_img: string;
  created_on: string;
}
export default function BlogContent() {
  const { id } = useParams();

  const [blog, setBlog] = useState<BlogData | null>(null);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);

  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  useEffect(() => {
    if (id) fetchBlog(id);
    fetchRecentPosts();
  }, [id]);


  async function fetchBlog(blogId: string) {
    try {
      const resp = await axiosInstance.get(`blogs/blog/${blogId}`);
      setBlog(resp.data);
    } catch (err) {
      console.error("Error fetching blog:", err);
    }
  }

  async function fetchRecentPosts() {
    try {
      const resp = await axiosInstance.get(
        "blogs/allblogs?page=1&limit=10"
      );

      const blogs: RecentPost[] = resp.data.blogs || [];

      const sortedBlogs = blogs.sort(
        (a, b) =>
          new Date(b.created_on).getTime() -
          new Date(a.created_on).getTime()
      );

      setRecentPosts(sortedBlogs.slice(0, 3));
    } catch (err) {
      console.error("Error fetching recent posts:", err);
    }
  }


  function dateFormat(date: string) {
    return date ? date.split("T")[0] : "";
  }
   const pageUrl = encodeURIComponent(window.location.href);
   const shareText = encodeURIComponent("Check this out!");

  return (
    <div>
      <Breadcrumb
        title="Popular Blogs"
        items={[{ link: "/", label: "Home" }, { label: "Blogs" }]}
      />

      <section className="blog_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            <div className="col-xl-9 col-lg-8 wow fadeInLeft">
              <div className="blog_details_content">
                <div className="blog_details_img">
                  <img
                    src={`${apiUrl}${blog?.blog_img}`}
                    alt="blog"
                    className="img-fluid w-100"
                  />
                </div>

                <div className="blog_details_header d-flex flex-wrap justify-content-between">
                  <ul className="blog_details_header_left d-flex flex-wrap">
                    <li>
                      <span>{blog?.category_name}</span>
                    </li>
                    <li>
                      <i className="far fa-user"></i> {blog?.author}
                    </li>
                    <li>
                      <i className="far fa-calendar-alt"></i>{" "}
                      {dateFormat(blog?.updated_on || "")}
                    </li>
                  </ul>
                </div>

                <div className="blog_details_text">
                  <h2 className="details_title">{blog?.title}</h2>
                  <p>{blog?.blogtext}</p>
                </div>
              </div>
            </div>

            <div className="col-xl-3 col-lg-4 wow fadeInRight">
              <div id="sticky_sidebar">
                <div className="service_dtls_rightside">
                  <h4>Search</h4>
                  <form action="#" className="blog_form">
                    <input type="text" placeholder="Search..." />
                    <button className="_blog_btn">
                      <i className="fas fa-search"></i>
                    </button>
                  </form>
                </div>

                <div className="service_dtls_rightside">
                  <h5>Categories</h5>
                  <ul className="sidebar_category">
                    <li>
                      <a href="#">Urology</a>
                    </li>
                    <li>
                      <a href="#">Gynecologist</a>
                    </li>
                    <li>
                      <a href="#">Medicine</a>
                    </li>
                    <li>
                      <a href="#">Child Care</a>
                    </li>
                    <li>
                      <a href="#">Covid Test</a>
                    </li>
                    <li>
                      <a href="#">Dentist</a>
                    </li>
                  </ul>
                </div>

                <div className="service_dtls_rightside">
                  <h5>Recent Post</h5>
                  <ul className="sidebar_post list-unstyled">
                    {recentPosts.length === 0 ? (
                      <li className="p-2">No recent posts found</li>
                    ) : (
                      recentPosts.map((post) => (
                        <li
                          key={post.blogid}
                          className="d-flex align-items-center mb-3"
                        >
                          <div
                            className="flex-shrink-0 me-3"
                            style={{ width: "70px" }}
                          >
                            <img
                              src={`${apiUrl}${post.blog_img}`}
                              alt={post.title}
                              className="img-fluid rounded"
                              style={{ height: "60px", objectFit: "cover" }}
                            />
                          </div>
                          <div className="flex-grow-1">
                            <Link
                              to={`/blog/${post.blogid}`}
                              className="text-decoration-none text-dark fw-medium"
                            >
                              {post.title.substring(0, 20)}...
                            </Link>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div className="blog_details_share d-flex flex-wrap justify-content-between">
            <ul className="tags d-flex flex-wrap align-items-center">
              {blog?.tags.split(",").map((tag, index) => (
                <li key={index}>
                  <Link to="#">{tag.trim()}</Link>
                </li>
              ))}
            </ul>
            <ul className="share d-flex flex-wrap align-items-center">
              <li>Share :</li>

              <li>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-facebook-f" aria-hidden="true"></i>
                </a>
              </li>

              <li>
                <a
                  href={`https://twitter.com/intent/tweet?url=${pageUrl}&text=${shareText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-twitter" aria-hidden="true"></i>
                </a>
              </li>

              <li>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    navigator.clipboard.writeText(window.location.href);
                  }}
                >
                  <i className="fab fa-instagram-square" aria-hidden="true"></i>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
