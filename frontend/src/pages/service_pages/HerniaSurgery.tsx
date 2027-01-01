import React, { useEffect, useState } from "react";
import Breadcrumb from "../../components/Breadcrumb";
import svc3 from "../../assets/images/service_dtls-1.jpg";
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

const HerniaSurgery: React.FC = () => {
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  async function fetchRecentPosts() {
    try {
      const resp = await axiosInstance.get("blogs/allblogs?page=1&limit=10");
      const blogs: RecentPost[] = resp.data.blogs || [];
      const sortedBlogs = blogs.sort(
        (a, b) =>
          new Date(b.created_on).getTime() -
          new Date(a.created_on).getTime()
      );
      setRecentPosts(sortedBlogs.slice(0, 3));
    } catch (err) {
      // no console.log allowed
    }
  }

  useEffect(() => {
    fetchRecentPosts();
  }, []);

  return (
    <div>
      <Breadcrumb
        title="Hernia Surgery"
        items={[{ label: "Home", link: "/" }, { label: "Hernia Surgery" }]}
      />

      <div className="service_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            <div className="col-xl-9 col-lg-8">
              <div className="service_dstails_img">
                <span>
                  <i className="fas fa-heartbeat"></i>
                </span>
                <img src={svc3} alt="service" className="img-fluid w-100" />
              </div>

              <div className="tf_service_details_text">
                <h3>Hernia Surgery</h3>
                <p>
                  Hernia surgery is a medical procedure used to repair a hernia
                  by placing the protruding tissue back into its proper
                  position. Modern surgical techniques ensure minimal discomfort
                  and faster recovery.
                </p>

                <p>
                  Under the expertise of{" "}
                  <strong>Dr. Amardeep (MBBS, MS, FMAS)</strong>, hernia
                  surgeries are performed using advanced and minimally invasive
                  methods, ensuring patient safety and excellent outcomes.
                </p>

                <ul>
                  <li>Minimally invasive surgical techniques</li>
                  <li>Reduced pain and faster recovery</li>
                  <li>Low risk of complications</li>
                  <li>Short hospital stay</li>
                  <li>High success rate</li>
                </ul>

                <p>
                  Hernia surgery is commonly performed for inguinal, umbilical,
                  incisional, and other abdominal wall hernias. Personalized
                  treatment plans are provided based on patient condition.
                </p>

                <h3>Advanced Hernia Treatment</h3>

                <p>
                  Our surgical facility is equipped with modern technology and
                  follows strict safety protocols to deliver effective and safe
                  hernia treatment.
                </p>

                <p>
                  All procedures adhere to international surgical standards and
                  sterilization guidelines.
                </p>
              </div>

              {/* Gallery */}
              <div className="row">
                {[galleryImg1, galleryImg2, galleryImg3].map((img, i) => (
                  <div key={i} className="col-xl-4 col-sm-6">
                    <a
                      className="service_details_gallery venobox vbox-item"
                      data-gall="gallery01"
                      href={img}
                    >
                      <img
                        src={img}
                        alt="gallery"
                        className="img-fluid w-100"
                      />
                      <div className="overlay">
                        <i className="fal fa-plus"></i>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-xl-3 col-lg-4">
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

              <div className="service_dtls_rightside">
                <h5>Recent Post</h5>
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HerniaSurgery;