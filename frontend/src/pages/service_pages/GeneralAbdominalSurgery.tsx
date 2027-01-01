import React, { useEffect, useState } from 'react'
import Breadcrumb from "../../components/Breadcrumb";
import svc3 from "../../assets/images/service_dtls-1.jpg";
import galleryImg1 from "../../assets/images/service_dtls-3.jpg";
import galleryImg2 from "../../assets/images/service_dtls-4.jpg";
import galleryImg3 from "../../assets/images/service_dtls-5.jpg";
import { Link } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstace';

interface RecentPost {
  blogid: number;
  title: string;
  blog_img: string;
  created_on: string;
}
const GeneralAbdominalSurgery:React.FC = () => {
          const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  async function fetchRecentPosts() {
    try {
      const resp = await axiosInstance.get("blogs/allblogs?page=1&limit=10");

      const blogs: RecentPost[] = resp.data.blogs || [];

      const sortedBlogs = blogs.sort(
        (a, b) =>
          new Date(b.created_on).getTime() - new Date(a.created_on).getTime()
      );

      setRecentPosts(sortedBlogs.slice(0, 3));
    } catch (err) {
      console.error("Error fetching recent posts:", err);
    }
  }
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    useEffect(() => {
      fetchRecentPosts();
    }, []);
  return (
    <div>
      <Breadcrumb
        title="General Abdominal Surgery"
        items={[
          { label: "Home", link: "/" },
          { label: "General Abdominal Surgery" },
        ]}
      />

      <div className="service_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            <div
              className="col-xl-9 col-lg-8 wow fadeInLeft"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInLeft",
              }}
            >
              <div className="service_dstails_img">
                <span>
                  <i className="fas fa-heartbeat" aria-hidden="true"></i>
                </span>
                <img src={svc3} alt="service" className="img-fluid w-100" />
              </div>

              <div className="tf_service_details_text" style={{ marginTop: "50px" }}>
                <h3>General Abdominal Surgery</h3>
                <p>
                  General Abdominal Surgery involves the diagnosis and surgical treatment of
                  diseases affecting the abdominal organs such as the stomach, intestines,
                  gallbladder, appendix, liver, and abdominal wall.
                </p>

                <p>
                  Under the expertise of{" "}
                  <strong>Dr. Amardeep (MBBS, MS, FMAS)</strong>, we provide safe and effective
                  surgical solutions using modern techniques focused on faster recovery and
                  minimal discomfort.
                </p>

                <p>
                  We specialize in <strong>laparoscopic (minimally invasive) surgery</strong>,
                  which uses small incisions and advanced equipment to deliver precise
                  treatment with reduced pain and quicker healing.
                </p>

                <ul>
                  <li>Appendectomy (Appendix removal)</li>
                  <li>Gallbladder surgery (Cholecystectomy)</li>
                  <li>Hernia repair (Inguinal, Umbilical, Incisional)</li>
                  <li>Intestinal and bowel surgeries</li>
                  <li>Emergency abdominal surgeries</li>
                </ul>

                <p>
                  Symptoms such as persistent abdominal pain, swelling, digestive problems,
                  nausea, vomiting, or unexplained weight loss may indicate the need for
                  surgical evaluation. Early intervention helps prevent serious complications.
                </p>

                <h3>Why Choose Us for General Abdominal Surgery?</h3>

                <p>
                  We use state-of-the-art surgical equipment and follow strict safety
                  protocols. Our team provides detailed pre-operative counseling and
                  personalized post-operative care to ensure a smooth and comfortable
                  recovery.
                </p>

                <p>
                  From consultation to complete recovery, we are committed to delivering
                  compassionate, reliable, and high-quality abdominal surgical care.
                </p>
              </div>

              {/* Gallery Section */}
              <div className="row">
                <div className="col-xl-4 col-sm-6">
                  <a
                    className="service_details_gallery venobox vbox-item"
                    data-gall="gallery01"
                    href={galleryImg1}
                  >
                    <img
                      src={galleryImg1}
                      alt="gallery1"
                      className="img-fluid w-100"
                    />
                    <div className="overlay">
                      <i className="fal fa-plus" aria-hidden="true"></i>
                    </div>
                  </a>
                </div>

                <div className="col-xl-4 col-sm-6">
                  <a
                    className="service_details_gallery venobox vbox-item"
                    data-gall="gallery01"
                    href={galleryImg2}
                  >
                    <img
                      src={galleryImg2}
                      alt="gallery2"
                      className="img-fluid w-100"
                    />
                    <div className="overlay">
                      <i className="fal fa-plus" aria-hidden="true"></i>
                    </div>
                  </a>
                </div>

                <div className="col-xl-4 col-sm-6">
                  <a
                    className="service_details_gallery venobox vbox-item"
                    data-gall="gallery01"
                    href={galleryImg3}
                  >
                    <img
                      src={galleryImg3}
                      alt="gallery3"
                      className="img-fluid w-100"
                    />
                    <div className="overlay">
                      <i className="fal fa-plus" aria-hidden="true"></i>
                    </div>
                  </a>
                </div>
              </div>

            </div>

            {/* Sidebar */}
            <div
              className="col-xl-3 col-lg-4 wow fadeInRight"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInLeft",
                position: "relative",
              }}
            >
              <div
                id="sticky_sidebar"
                className=""
                style={{
                  willChange: "transform",
                  transform: "translateZ(0px)",
                }}
              >
                {/* Categories */}
                <div className="service_dtls_rightside">
                  <h5>Services</h5>
                  <ul className="sidebar_category">
                    <li>
                      <Link to="/service-details/laparoscopic-surgery">Laparoscopic</Link>
                    </li>
                    <li>
                      <Link to="/service-details/gallbladder-surgery">Gallbladder</Link>
                    </li>
                    <li>
                      <Link to="/service-details/hernia-surgery">Hernia</Link>
                    </li>
                    <li>
                      <Link to="/service-details/appendix-surgery">Appendix</Link>
                    </li>
                    <li>
                      <Link to="/service-details/abdominal-surgery">General Abdominal Sugeries</Link>
                    </li>
                    <li>
                      <Link to="#">Minor Surgical Procedures</Link>
                    </li>
                  </ul>
                </div>

                {/* Recent Posts */}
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

                {/* Tags */}
                <div className="service_dtls_rightside sidebar_tags">
                  <h5>Post Tags</h5>
                  <ul className="d-flex flex-wrap">
                    <li>
                      <a href="#">Appointment</a>
                    </li>
                    <li>
                      <a href="#">Doctors</a>
                    </li>
                    <li>
                      <a href="#">Importance</a>
                    </li>
                    <li>
                      <a href="#">Health</a>
                    </li>
                    <li>
                      <a href="#">Best</a>
                    </li>
                    <li>
                      <a href="#">Hospital</a>
                    </li>
                    <li>
                      <a href="#">Laboratory</a>
                    </li>
                    <li>
                      <a href="#">Antibiotics</a>
                    </li>
                    <li>
                      <a href="#">Doctors</a>
                    </li>
                  </ul>
                </div>
              </div>

              <div
                id="sticky_sidebar"
                className="jquery-stickit-spacer"
                style={{
                  height: "1429.19px",
                  visibility: "hidden",
                  display: "none",
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GeneralAbdominalSurgery
