import React from 'react'
import footer_bg from "../assets/images/footer_bg.jpg";
import footer_logo from "../assets/images/0logo.png";
import { Link } from 'react-router-dom';
const Footer: React.FC = () => {
  return (
    <footer className="mt_60" style={{ background: `url(${footer_bg})` }}>
      <div className="container">
        <div className="row">
          <div
            className="col-xl-12 wow fadeInUp"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInUp",
            }}
          >
            <div className="subscription">
              <div className="row justify-content-between align-items-center">
                <div className="col-xxl-6 col-lg-6 col-xl-7">
                  <div className="subscribe_text">
                    <h2>Subscribe for the Exclusive Updates!</h2>
                  </div>
                </div>
                <div className="col-xxl-5 col-lg-6 col-xl-5">
                  <form action="#" className="subscrib_form sm:flex-column ">
                    <input type="text" placeholder="your Email Address" />
                    <button className="common_btn subscrib_btn">
                      Subscribe
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row mt_10">
          <div className="col-lg-3 col-sm-9 col-md-6">
            <div className="footer_left">
              <Link to="/" className="tf_footer_logo">
                <img
                  src={footer_logo}
                  alt="MediFax"
                  className="img-fluid w-100"
                />
              </Link>
              <p>
                There are to popular belie Lorem is Ipsum is not simply random.
              </p>
              <div className="footer_mail">
                <span>Hello to :</span>
                <a href="mailto:dramardeep@gmail.com">dramardeep@gmail.com</a>
              </div>
              <div className="tf_footer_icon d-flex flex-wrap align-items-center">
                <span>Follow :</span>
                <ul className="d-flex flex-wrap">
                  <li>
                    <a href="#">
                      <i className="fab fa-facebook-f" aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fab fa-twitter" aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fab fa-pinterest-p" aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fab fa-linkedin-in" aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-lg-2 col-sm-6 col-md-4">
            <div className="quick_link">
              <h5>Company</h5>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/about-us">About Us</Link>
                </li>
                <li>
                  <Link to="/our-team">Our Team</Link>
                </li>
                <li>
                  <Link to="/contact-us">Contact Us</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="col-lg-2 col-sm-6 col-md-3">
            <div className="quick_link">
              <h5>Important</h5>
              <ul>
                <li>
                  <Link to="/our-services">Our Services</Link>
                </li>
                <li>
                  <Link to="/book-appointment">Appointment</Link>
                </li>
                <li>
                  <Link to="/faqs">faq</Link>
                </li>
                <li>
                  <Link to="/raise-complaint">Complain </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="col-lg-2 col-sm-6 col-md-3">
            <div className="quick_link">
              <h5>Quick Link</h5>
              <ul>
                <li>
                 <Link to="/why-choose-us">Why Choose Us</Link>
                </li>
                {/* <li>
                  <Link to="/pricing">Pricing Plan</Link>
                </li> */}
                {/* <li>
                  <Link to="/blog">News &amp; Articles</Link>
                </li> */}
                <li>
                  <Link to="/privacy-policy">Privacy Policy</Link>
                </li>
                <li>
                  <Link to="/terms-condition">Terms &amp; Conditions</Link>
                </li>
                <li>
                  <Link to="/cookies">Cookies</Link>
                </li>
                <li>
                  <Link to="/login">login</Link>
                </li>
                {/* <li>
                  <a href="#">Subscribe</a>
                </li> */}
              </ul>
            </div>
          </div>
          <div className="col-lg-3 col-sm-6 col-md-6 order-md-2">
            <div className="address">
              <h5>Official Info</h5>
              <div className="tf_footer_address">
                <p>
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />
                  SH 50,R.P Mishra Road, Opposite Domino's, Kashipur, Samastipur
                </p>
                <a href="mailto:dramardeep@gmail.com">
                  <i className="fas fa-envelope" aria-hidden="true" />
                  dramardeep@gmail.com
                </a>
                <a href="tel:+919117866198">
                  <i className="fas fa-phone-alt" aria-hidden="true" />
                  +91 9117866198
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="row mt_70 xs_mt_45 sm_margin ">
          <div className="col-xl-12">
            <div className="copyright d-flex flex-wrap justify-content-between">
              <p>2025 Dr Amardeep. All rights reserved.</p>
              <ul className="d-flex flex-wrap">
                <li>
                  <Link to="/terms-condition">Terms and conditions</Link>
                </li>
                <li>
                  <Link to="/cookies">Cookies</Link>
                </li>
                <li>
                  <Link to="/privacy-policy">Privacy policy</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer