import React from "react";
import Breadcrumb from "../../components/Breadcrumb";
import svc3 from "../../assets/images/service_dtls-1.jpg";
import galleryImg1 from "../../assets/images/service_dtls-3.jpg";
import galleryImg2 from "../../assets/images/service_dtls-4.jpg";
import galleryImg3 from "../../assets/images/service_dtls-5.jpg";
import { Link } from "react-router-dom";

const TraumaEmergencySurgery: React.FC = () => {
  return (
    <div>
      <Breadcrumb
        title="Trauma & Emergency Surgery"
        items={[
          { label: "Home", link: "/" },
          { label: "Trauma & Emergency Surgery" },
        ]}
      />

      <div className="service_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            {/* Main Content */}
            <div
              className="col-xl-9 col-lg-8 wow fadeInLeft"
              data-wow-duration="1s"
            >
              <div className="service_dstails_img">
                <span>
                  <i className="fas fa-ambulance" aria-hidden="true"></i>
                </span>
                <img src={svc3} alt="service" className="img-fluid w-100" />
              </div>

              <div
                className="tf_service_details_text"
                style={{ marginTop: "50px" }}
              >
                <h3>Trauma & Emergency Surgery</h3>

                <p>
                  Trauma and emergency surgery focuses on the immediate
                  management of life-threatening injuries and acute surgical
                  conditions. These situations require rapid diagnosis,
                  decisive action, and expert surgical care.
                </p>

                <p>
                  Under the supervision of{" "}
                  <strong>Dr. Amardeep (MBBS, MS, FMAS)</strong>, emergency
                  surgical cases are handled with a structured and timely
                  approach to stabilize patients and prevent complications.
                </p>

                <ul>
                  <li>Immediate response to critical injuries</li>
                  <li>24/7 emergency surgical care</li>
                  <li>Advanced trauma management protocols</li>
                  <li>Multidisciplinary support for critical patients</li>
                  <li>Focus on patient safety and recovery</li>
                </ul>

                <p>
                  Trauma and emergency surgeries commonly include management of
                  road traffic accidents, internal bleeding, abdominal trauma,
                  perforations, and other acute surgical emergencies.
                </p>

                <h3>Emergency Surgical Capabilities</h3>

                <p>
                  The facility is equipped with modern operation theatres,
                  emergency diagnostic tools, and trained medical staff to
                  handle complex trauma cases efficiently.
                </p>

                <p>
                  Strict emergency protocols and rapid intervention ensure the
                  best possible outcomes during critical situations.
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
                      <i className="fal fa-plus"></i>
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
                      <i className="fal fa-plus"></i>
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
                      <i className="fal fa-plus"></i>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div
              className="col-xl-3 col-lg-4 wow fadeInRight"
              data-wow-duration="1s"
            >
              <div className="service_dtls_rightside">
                <h5>Services</h5>
                <ul className="sidebar_category">
                  <li>
                    <Link to="#">Trauma Surgery</Link>
                  </li>
                  <li>
                    <Link to="#">Emergency Surgery</Link>
                  </li>
                  <li>
                    <Link to="#">Accident & Injury Care</Link>
                  </li>
                  <li>
                    <Link to="#">Abdominal Trauma</Link>
                  </li>
                  <li>
                    <Link to="#">Critical Care Surgery</Link>
                  </li>
                </ul>
              </div>
            </div>
            {/* Sidebar end */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TraumaEmergencySurgery;
