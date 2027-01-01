import React, { useEffect, useState } from "react";
import Breadcrumb from "../../components/Breadcrumb";
import svcImg from "../../assets/images/service_dtls-1.jpg";
import galleryImg1 from "../../assets/images/service_dtls-3.jpg";
import galleryImg2 from "../../assets/images/service_dtls-4.jpg";
import galleryImg3 from "../../assets/images/service_dtls-5.jpg";
import { Link } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstace";

interface RecentPost {
  blogid: number;
  title: string;
  blog_img: string;
  created_on: string;
}

const PilesFissureFistula: React.FC = () => {
  const [, setRecentPosts] = useState<RecentPost[]>([]);

  const fetchRecentPosts = async () => {
    try {
      const resp = await axiosInstance.get("blogs/allblogs?page=1&limit=10");
      const blogs: RecentPost[] = resp.data.blogs || [];
      const sorted = blogs.sort(
        (a, b) =>
          new Date(b.created_on).getTime() -
          new Date(a.created_on).getTime()
      );
      setRecentPosts(sorted.slice(0, 3));
    } catch (error) {
      // console.log not allowed
    }
  };

  useEffect(() => {
    fetchRecentPosts();
  }, []);

  return (
    <div>
      <Breadcrumb
        title="Piles, Fissure & Fistula Treatment"
        items={[
          { label: "Home", link: "/" },
          { label: "Piles, Fissure & Fistula" },
        ]}
      />

      <div className="service_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            {/* LEFT CONTENT */}
            <div className="col-xl-9 col-lg-8">
              <div className="service_dstails_img">
                <span>
                  <i className="fas fa-procedures"></i>
                </span>
                <img src={svcImg} alt="service" className="img-fluid w-100" />
              </div>

              <div className="tf_service_details_text">
                <h3>Piles, Fissure & Fistula Treatment</h3>

                <p>
                  Piles, fissure, and fistula are common anorectal conditions
                  that can cause significant discomfort, pain, and bleeding if
                  left untreated. Early diagnosis and proper treatment ensure
                  quick relief and prevent complications.
                </p>

                <p>
                  <strong>Dr. Amardeep (MBBS, MS, FMAS)</strong> offers advanced
                  and minimally invasive treatment options for piles, fissure,
                  and fistula with a focus on patient comfort and faster
                  recovery.
                </p>

                <ul>
                  <li>Minimally invasive and laser procedures</li>
                  <li>Reduced pain and bleeding</li>
                  <li>Short hospital stay</li>
                  <li>Quick recovery and minimal downtime</li>
                  <li>Low recurrence rate</li>
                </ul>

                <p>
                  Treatment plans are customized based on the severity of the
                  condition and patient health. Both surgical and non-surgical
                  options are available depending on diagnosis.
                </p>

                <h3>Advanced Proctology Care</h3>

                <p>
                  Our center is equipped with modern medical technology to
                  deliver safe, effective, and hygienic treatment for anorectal
                  disorders.
                </p>

                <p>
                  Strict sterilization protocols and international medical
                  standards are followed for all procedures.
                </p>
              </div>

              {/* GALLERY */}
              <div className="row">
                {[galleryImg1, galleryImg2, galleryImg3].map((img, index) => (
                  <div key={index} className="col-xl-4 col-sm-6">
                    <a
                      className="service_details_gallery venobox vbox-item"
                      data-gall="gallery01"
                      href={img}
                    >
                      <img src={img} alt="gallery" className="img-fluid w-100" />
                      <div className="overlay">
                        <i className="fal fa-plus"></i>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="col-xl-3 col-lg-4">
              <div className="service_dtls_rightside">
                <h5>Services</h5>
                <ul className="sidebar_category">
                  <li>
                    <Link to="/laparoscopic-surgery">Laparoscopic Surgery</Link>
                  </li>
                  <li>
                    <Link to="/gallbladder-surgery">Gallbladder Surgery</Link>
                  </li>
                  <li>
                    <Link to="/hernia-surgery">Hernia Surgery</Link>
                  </li>
                  <li>
                    <Link to="/service-details/piles-fissure-fistula">
                      Piles, Fissure & Fistula
                    </Link>
                  </li>
                </ul>
              </div>

              {/*<div className="service_dtls_rightside">
                <h5>Recent Posts</h5>
                <ul className="sidebar_post list-unstyled">
                  {recentPosts.map((post) => (
                    <li key={post.blogid} className="d-flex mb-3">
                      <img
                        src={`${apiUrl}${post.blog_img}`}
                        alt={post.title}
                        className="img-fluid rounded me-2"
                        style={{ width: "60px", height: "60px" }}
                      />
                      <Link to={`/blog/${post.blogid}`}>
                        {post.title.substring(0, 25)}...
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>*/}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PilesFissureFistula;