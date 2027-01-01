import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Breadcrumb from "../components/Breadcrumb";
import contact_img from "../assets/images/contact_img.jpg";
import axiosInstance from "../utils/axiosInstace";

const ContactUs: React.FC = () => {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const validationSchema = Yup.object({
    name: Yup.string().required("Full name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobile: Yup.string().required("mobile number is required"),
    subject: Yup.string().required("Subject is required"),
    message: Yup.string().required("Message is required"),
  });

  const initialValues = {
    name: "",
    email: "",
    mobile: "",
    subject: "",
    message: "",
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: {resetForm:()=>void}
  ) => {
    setSuccess("");
    setError("");

    try {
      const response = await axiosInstance.post(
        `contact/createcontact`,
        values
      );

      if (response.status === 201) {
        setSuccess("Your message has been sent successfully!");
        resetForm();
      } else {
        setError("Failed to send your message. Please try again later.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <>
      <Breadcrumb
        title="Contact Us"
        items={[{ label: "Home", link: "/" }, { label: "Contact" }]}
      />

      <section className="contact mt_75 xs_mt_45 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            {/* Contact Info Cards */}
            <div
              className="col-xl-3 col-md-6 col-lg-4 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="contact_address">
                <span className="contact_icon">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />
                </span>
                <h4>Office Address</h4>
                <p>16/A, Romadan House City, Tower New York, United States</p>
              </div>
            </div>

            <div
              className="col-xl-3 col-md-6 col-lg-4 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="contact_address">
                <span className="contact_icon icon_2">
                  <i className="fas fa-phone-alt" aria-hidden="true" />
                </span>
                <h4>Phone Number</h4>
                <a className="" href="tel:+919117866198">
                  +91 9117866198
                </a>
              </div>
            </div>

            <div
              className="col-xl-3 col-md-6 col-lg-4 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="contact_address">
                <span className="contact_icon icon_3">
                  <i className="fas fa-envelope-open" aria-hidden="true" />
                </span>
                <h4>Email Address</h4>
                <a href="mailto:support.dramardeep@gmail.com">
                  support.dramardeep@gmail.com
                </a>
                <a href="mailto:dramardeep@gmail.com">dramardeep@gmail.com</a>
              </div>
            </div>

            <div
              className="col-xl-3 col-md-6 col-lg-4 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="contact_address">
                <span className="contact_icon icon_4">
                  <i className="fas fa-globe" aria-hidden="true" />
                </span>
                <h4>Website Address</h4>
                <a href="https://www.dramardeep.com">www.dramardeep.com</a>
              </div>
            </div>
          </div>

          {/* Contact Form Section */}
          <div className="contact_form_area mt_100 xs_mt_70">
            <div className="row">
              <div
                className="col-lg-4 wow fadeInLeft"
                data-wow-duration="1s"
                style={{
                  visibility: "visible",
                  animationDuration: "1s",
                  animationName: "fadeInLeft",
                }}
              >
                <div className="contact_img">
                  <img
                    src={contact_img}
                    alt="contact img"
                    className="img-fluid w-100"
                  />
                </div>
              </div>

              <div
                className="col-lg-8 wow fadeInRight"
                data-wow-duration="1s"
                style={{
                  visibility: "visible",
                  animationDuration: "1s",
                  animationName: "fadeInRight",
                }}
              >
                <Formik
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={handleSubmit}
                >
                  {({ isSubmitting }) => (
                    <Form className="contact_form">
                      {success && (
                        <div className="alert alert-success mb-3">
                          {success}
                        </div>
                      )}
                      {error && (
                        <div className="alert alert-danger mb-3">{error}</div>
                      )}

                      <div className="row">
                        <div className="col-md-6">
                          <Field
                            type="text"
                            name="name"
                            placeholder="Full Name"
                          />
                          <ErrorMessage
                            name="name"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-md-6">
                          <Field
                            type="email"
                            name="email"
                            placeholder="Email Address"
                          />
                          <ErrorMessage
                            name="email"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-md-6">
                          <Field
                            type="text"
                            name="mobile"
                            placeholder="mobile Number"
                          />
                          <ErrorMessage
                            name="mobile"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-xl-12">
                          <Field
                            type="text"
                            name="subject"
                            placeholder="Subject"
                          />
                          <ErrorMessage
                            name="subject"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-xl-12">
                          <Field
                            as="textarea"
                            rows={5}
                            name="message"
                            placeholder="Message"
                          />
                          <ErrorMessage
                            name="message"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-xl-12">
                          <button
                            type="submit"
                            className="common_btn"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? "Submitting..." : "Submit Now"}
                          </button>
                        </div>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>

          <div
            className="row mt_100 xs_mt_70 wow fadeInUp"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInUp",
            }}
          >
            {/* <div className="col-xl-12">
              <div className="tf_contact_map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.2527999752!2d-74.14448764398652!3d40.69763123336165!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2sbd!4v1685551467309!5m2!1sen!2sbd"
                  width={600}
                  height={450}
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div> */}
            <div
              className="col-xl-12"
              style={{ padding: 0, overflow: "hidden" }}
            >
              <div
                className="tf_contact_map"
                style={{
                  width: "100%",
                  maxWidth: "100%",
                  overflow: "hidden",
                }}
              >
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3627.808338811996!2d85.77460314855843!3d25.856037500000014!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed91004e726679%3A0x1a3a8a7b2e11cb74!2sKeshav%20Medical!5e1!3m2!1sen!2sin!4v1771243715368!5m2!1sen!2sin"
                  style={{
                    border: 0,
                    width: "100%",
                    height: "480px",
                    display: "block",
                  }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactUs;
