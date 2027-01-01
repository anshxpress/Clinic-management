import Breadcrumb from "../components/Breadcrumb";

// Main service image
import svc3 from "../assets/images/service_dtls-3.jpg";

// Gallery images
import galleryImg1 from "../assets/images/service_dtls-3.jpg";
import galleryImg2 from "../assets/images/service_dtls-4.jpg";
import galleryImg3 from "../assets/images/service_dtls-5.jpg";

// Comment images
import commentImg1 from "../assets/images/comment-1.png";
import commentImg2 from "../assets/images/comment-2.png";
import commentImg3 from "../assets/images/comment-3.png";

// Recent post images

export default function DiagonoseAndResearchServiceDetails() {
  return (
    <div>
      <Breadcrumb
        title="Service Details"
        items={[{ label: "Home", link: "/" }, { label: "Service Details" }]}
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

              <div className="tf_service_details_text">
                <h3>Diagonose And Research</h3>
                <p>
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the industry's is a
                  standard dummy text ever since the 1500s, when an unknown
                  printer took a galley of type and scrambled it to make a type
                  specimen book Et harum quidem rerum facilis est et expedita
                  distinctio. Nam libero tempore, cum soluta nob is est eligendi
                  optio cumque nihil impedit quo minus.
                </p>
                <p>
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the industry's is a
                  standard dummy text ever since the 1500s, when an unknown
                  printer took a galley of type and scrambled it to make a type
                  specimen book Et harum.
                </p>

                <ul>
                  <li>
                    Dramatically syndicate alternative infrastructures through
                    backward-compatible.
                  </li>
                  <li>
                    Economically sound information without maintainable
                    alignments.
                  </li>
                  <li>
                    Collaboratively syndicate world-className information after
                    principle-centered.
                  </li>
                  <li>
                    Collaboratively network bricks-and-clicks best practices via
                    economically sound.
                  </li>
                  <li>
                    Compellingly generate resource maximizing imperatives
                    through.
                  </li>
                </ul>

                <p>
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the industry's is a
                  standard dummy text ever since the 1500s, when an unknown
                  printer took a galley of type and scrambled it to make a type
                  specimen book Et harum.
                </p>

                <h3>Capabilities</h3>

                <p>
                  Aorem Ipsum is simply dummy text of the printing anda
                  typesetting industry. Lorem Ipsum has been the indust ry's
                  isastandard dummy Lorem Ipsum is simply dummy ypesetting
                  industry.
                </p>

                <p>
                  Aorem Ipsum is simply dummy text of the printing anda
                  typesetting industry. Lorem Ipsum has been the indust ry's
                  isastandard dummy Lorem Ipsum is simply dummy ypesetting
                  industry.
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

              {/* Process Section */}
              <div className="row">
                <div className="col-xl-4 col-sm-6">
                  <div className="tf_service_dtls_process">
                    <i className="fas fa-eye" aria-hidden="true"></i>
                    <h5>Appointment</h5>
                    <p>
                      Lorem ipsum dolor sit amet sectetur adipiscng elit sed
                      doing smod tempor incididunt.
                    </p>
                  </div>
                </div>

                <div className="col-xl-4 col-sm-6">
                  <div className="tf_service_dtls_process">
                    <i className="fas fa-heartbeat" aria-hidden="true"></i>
                    <h5>Instant Checkup</h5>
                    <p>
                      Lorem ipsum dolor sit amet sectetur adipiscng elit sed
                      doing smod tempor incididunt.
                    </p>
                  </div>
                </div>

                <div className="col-xl-4 col-sm-6">
                  <div className="tf_service_dtls_process">
                    <i className="fad fa-capsules"></i>
                    <h5>Get Report</h5>
                    <p>
                      Lorem ipsum dolor sit amet sectetur adipiscng elit sed
                      doing smod tempor incididunt.
                    </p>
                  </div>
                </div>
              </div>

              {/* PDF Links */}
              <ul className="tf_service_pdf_link pt_25">
                <li>
                  <a href="#">
                    <i className="fas fa-file-pdf" aria-hidden="true"></i>{" "}
                    Download on <span>PDF</span>
                  </a>
                </li>
                <li>
                  <a href="#">
                    <i className="fas fa-file-word" aria-hidden="true"></i>{" "}
                    Download on <span>Doc</span>
                  </a>
                </li>
              </ul>

              {/* Comments Section */}
              <div className="comment_area">
                <h2>Total Review (04)</h2>

                <div className="single_comment">
                  <div className="comment_img">
                    <img
                      src={commentImg1}
                      alt="review"
                      className="img-fluid w-100"
                    />
                  </div>
                  <div className="comment_text">
                    <h4>
                      Robert Smith{" "}
                      <span>
                        <i className="fal fa-clock" aria-hidden="true"></i>4
                        hour ago
                      </span>
                    </h4>
                    <span className="rating">
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                    </span>
                    <p>
                      But the majority have suffered alteration in some form, by
                      injected humour, or randomi sed its wordsn look even
                      slightly believable.
                    </p>
                    <a href="#">
                      <i className="fal fa-reply-all" aria-hidden="true"></i>{" "}
                      reply
                    </a>
                  </div>
                </div>

                <div className="single_comment commant_reply">
                  <div className="comment_img">
                    <img
                      src={commentImg2}
                      alt="review"
                      className="img-fluid w-100"
                    />
                  </div>
                  <div className="comment_text">
                    <h4>
                      Steven Smith{" "}
                      <span>
                        <i className="fal fa-clock" aria-hidden="true"></i>1
                        hour ago
                      </span>
                    </h4>
                    <span className="rating">
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                    </span>
                    <p>
                      But the majority have suffered alteration in some form, by
                      injected humour, or randomi sed its wordsn look even
                      slightly believable.
                    </p>
                    <a href="#">
                      <i className="fal fa-reply-all" aria-hidden="true"></i>{" "}
                      reply
                    </a>
                  </div>
                </div>

                <div className="single_comment">
                  <div className="comment_img">
                    <img
                      src={commentImg3}
                      alt="review"
                      className="img-fluid w-100"
                    />
                  </div>
                  <div className="comment_text">
                    <h4>
                      Deni Rover{" "}
                      <span>
                        <i className="fal fa-clock" aria-hidden="true"></i>6
                        hour ago
                      </span>
                    </h4>
                    <span className="rating">
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                    </span>
                    <p>
                      But the majority have suffered alteration in some form, by
                      injected humour, or randomi sed its wordsn look even
                      slightly believable.
                    </p>
                    <a href="#">
                      <i className="fal fa-reply-all" aria-hidden="true"></i>{" "}
                      reply
                    </a>
                  </div>
                </div>

                <div className="single_comment">
                  <div className="comment_img">
                    <img
                      src={commentImg1}
                      alt="review"
                      className="img-fluid w-100"
                    />
                  </div>
                  <div className="comment_text">
                    <h4>
                      Robert Smith{" "}
                      <span>
                        <i className="fal fa-clock" aria-hidden="true"></i>4
                        hour ago
                      </span>
                    </h4>
                    <span className="rating">
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                      <i className="fas fa-star" aria-hidden="true"></i>
                    </span>
                    <p>
                      But the majority have suffered alteration in some form, by
                      injected humour, or randomi sed its wordsn look even
                      slightly believable.
                    </p>
                    <a href="#">
                      <i className="fal fa-reply-all" aria-hidden="true"></i>{" "}
                      reply
                    </a>
                  </div>
                </div>
              </div>

              {/* Review Input */}
              <form className="comment_input_area">
                <h2>Leave a Review</h2>

                <p>
                  <i className="fas fa-star" aria-hidden="true"></i>
                  <i className="fas fa-star" aria-hidden="true"></i>
                  <i className="fas fa-star" aria-hidden="true"></i>
                  <i className="fas fa-star" aria-hidden="true"></i>
                  <i className="fas fa-star" aria-hidden="true"></i>
                </p>

                <div className="row">
                  <div className="col-xl-6">
                    <input type="text" placeholder="Name..." />
                  </div>
                  <div className="col-xl-6">
                    <input type="text" placeholder="Email..." />
                  </div>
                  <div className="col-xl-12 mt-4 mb-4">
                    <textarea
                      rows={4}
                      placeholder="Write A Comment..."
                    ></textarea>
                  </div>
                  <div className="col-xl-12">
                    <a href="#" className="common_btn">
                      Submit Now
                    </a>
                  </div>
                </div>
              </form>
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
                {/* Search */}
                <div className="service_dtls_rightside">
                  <h4>Search</h4>
                  <form action="#" className="blog_form">
                    <input type="text" placeholder="Search..." />
                    <button className="_blog_btn">
                      <i className="fas fa-search" aria-hidden="true"></i>
                    </button>
                  </form>
                </div>

                {/* Categories */}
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

                {/* Recent Posts */}
                {/*
                <div className="service_dtls_rightside">
                  <h5>Recent Post</h5>
                  <ul className="sidebar_post">
                    <li>
                      <div className="recent_post_img">
                        <img
                          src={recentPost1}
                          alt="post"
                          className="img-fluid w-100"
                        />
                      </div>
                      <div className="recent_post_text">
                        <p>
                          <i
                            className="fas fa-calendar-alt"
                            aria-hidden="true"
                          ></i>{" "}
                          22 June 2023
                        </p>
                        <a href="#">Precious Tips To Help You Get Better.</a>
                      </div>
                    </li>

                    <li>
                      <div className="recent_post_img">
                        <img
                          src={recentPost2}
                          alt="post"
                          className="img-fluid w-100"
                        />
                      </div>
                      <div className="recent_post_text">
                        <p>
                          <i
                            className="fas fa-calendar-alt"
                            aria-hidden="true"
                          ></i>{" "}
                          22 June 2023
                        </p>
                        <a href="#">Precious Tips To Help You Get Better.</a>
                      </div>
                    </li>

                    <li>
                      <div className="recent_post_img">
                        <img
                          src={recentPost3}
                          alt="post"
                          className="img-fluid w-100"
                        />
                      </div>
                      <div className="recent_post_text">
                        <p>
                          <i
                            className="fas fa-calendar-alt"
                            aria-hidden="true"
                          ></i>{" "}
                          22 June 2023
                        </p>
                        <a href="#">Precious Tips To Help You Get Better.</a>
                      </div>
                    </li>
                  </ul>
                </div>
                */}

                {/* Tags */}
                {/*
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
                {/* Tags */}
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
