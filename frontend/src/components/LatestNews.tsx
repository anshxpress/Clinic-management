import React from 'react'
import blog1 from '../assets/images/blog-1.jpg'
const LatestNews:React.FC = () => {
  return (
    <section className="blog pt_100 xs_pt_70 pb_100 xs_pb_70">
      <div className="container">
        <div className="row">
          <div className="col-xl-12">
            <div className="common_heading center_heading mb_15">
              <h5>Latest News</h5>
              <h2>Latest Post &amp; Articles</h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div
            className="col-xl-4 col-md-6 col-lg-4 wow fadeInUp"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInUp",
            }}
          >
            <div className="single_blog">
              <div className="blog_img">
                <a href="#" className="category">
                  Medical
                </a>
                <img src={blog1} alt="blog img" className=" img-fluid w-100" />
              </div>
              <div className="blog_text">
                <ul className="d-flex flex-wrap blog_date">
                  <li>
                    <i className="fas fa-user" aria-hidden="true" />
                    Admin
                  </li>
                  <li>
                    <i className="fas fa-calendar-alt" aria-hidden="true" />
                    22 june 2023
                  </li>
                </ul>
                <a href="blog_details.html" className="blog_heading">
                  Telehealth Services Are Ready To Help Your Family
                </a>
                <p>
                  Lorem ipsum dolor sit amet consectetur adipisicing. Veritatis
                  consectetur ipsum.
                </p>
                <div className="blog_text_icon">
                  <a className="blog_link" href="blog_details.html">
                    read more{" "}
                    <i className="far fa-long-arrow-right" aria-hidden="true" />
                  </a>
                  <ul className="d-flex flex-wrap blog_react">
                    <li>
                      <i className="fas fa-comment-lines" aria-hidden="true" />5
                    </li>
                    <li>
                      <i className="fas fa-heart" aria-hidden="true" />
                      20
                    </li>
                    <li>
                      <i className="fas fa-share-alt" aria-hidden="true" />
                      15
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div
            className="col-xl-4 col-md-6 col-lg-4 wow fadeInUp"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInUp",
            }}
          >
            <div className="single_blog">
              <div className="blog_img">
                <a href="#" className="category blue">
                  Hospital
                </a>
                <img src={blog1} alt="blog img" className=" img-fluid w-100" />
              </div>
              <div className="blog_text">
                <ul className="d-flex flex-wrap blog_date">
                  <li>
                    <i className="fas fa-user" aria-hidden="true" />
                    Admin
                  </li>
                  <li>
                    <i className="fas fa-calendar-alt" aria-hidden="true" />
                    22 june 2023
                  </li>
                </ul>
                <a href="blog_details.html" className="blog_heading">
                  Doccure – Making your clinic painless visit
                </a>
                <p>
                  Lorem ipsum dolor sit amet consectetur adipisicing. Veritatis
                  consectetur amet.
                </p>
                <div className="blog_text_icon">
                  <a className="blog_link" href="blog_details.html">
                    read more{" "}
                    <i className="far fa-long-arrow-right" aria-hidden="true" />
                  </a>
                  <ul className="d-flex flex-wrap blog_react">
                    <li>
                      <i className="fas fa-comment-lines" aria-hidden="true" />5
                    </li>
                    <li>
                      <i className="fas fa-heart" aria-hidden="true" />
                      20
                    </li>
                    <li>
                      <i className="fas fa-share-alt" aria-hidden="true" />
                      15
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div
            className="col-xl-4 col-md-6 col-lg-4 wow fadeInUp"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInUp",
            }}
          >
            <div className="single_blog">
              <div className="blog_img">
                <a href="#" className="category red">
                  Doctor
                </a>
                <img src={blog1} alt="blog img" className=" img-fluid w-100" />
              </div>
              <div className="blog_text">
                <ul className="d-flex flex-wrap blog_date">
                  <li>
                    <i className="fas fa-user" aria-hidden="true" />
                    Admin
                  </li>
                  <li>
                    <i className="fas fa-calendar-alt" aria-hidden="true" />
                    22 june 2023
                  </li>
                </ul>
                <a href="blog_details.html" className="blog_heading">
                  What are the benefits of Online Doctor Booking
                </a>
                <p>
                  Lorem ipsum dolor sit amet consectetur adipisicing. Veritatis
                  consectetur.
                </p>
                <div className="blog_text_icon">
                  <a className="blog_link" href="blog_details.html">
                    read more{" "}
                    <i className="far fa-long-arrow-right" aria-hidden="true" />
                  </a>
                  <ul className="d-flex flex-wrap blog_react">
                    <li>
                      <i className="fas fa-comment-lines" aria-hidden="true" />5
                    </li>
                    <li>
                      <i className="fas fa-heart" aria-hidden="true" />
                      20
                    </li>
                    <li>
                      <i className="fas fa-share-alt" aria-hidden="true" />
                      15
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LatestNews