import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import contact_img from "../../assets/images/contact_img.jpg";
import Breadcrumb from "../../components/Breadcrumb";
import axiosInstance from "../../utils/axiosInstace";

const ComplaintPage:React.FC = () => {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const validationSchema = Yup.object({
    name: Yup.string().required("Full name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobile: Yup.string().required("Mobile number is required"),
    complaintType: Yup.string().required("Complaint type is required"),
    message: Yup.string().required("Message is required"),
    subject: Yup.string().required("Subject is required"),
  });

  const initialValues = {
    name: "",
    email: "",
    mobile: "",
    complaintType: "",
    message: "",
    subject: "",
  };

  const handleSubmit = async (values: typeof initialValues, { resetForm }: {resetForm:()=>void}) => {
    setSuccess("");
    setError("");

    try {
      const response = await axiosInstance.post(
        `complains/create-complaint`,
        values
      );
      if (response.status === 201) {
        setSuccess("Complaint submitted successfully!");
        resetForm();
      } else {
        setError("Failed to submit complaint.");
      }

      setSuccess("Complaint submitted successfully!");
      resetForm();

    } catch (err) {
      console.error(err);
      setError("Something went wrong.");
    }
  };

  return (
    <>
      <Breadcrumb
        title="Complaint"
        items={[{ label: "Home", link: "/" }, { label: "Complaint" }]}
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
          <div className="contact_form_area mt_70">
            <div className="row">
              <div className="col-lg-4">
                <div className="contact_img">
                  <img
                    src={contact_img}
                    alt="complaint img"
                    className="img-fluid w-100"
                  />
                </div>
              </div>

              <div className="col-lg-8">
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
                            placeholder="Mobile Number"
                          />
                          <ErrorMessage
                            name="mobile"
                            component="div"
                            className="text-danger small"
                          />
                        </div>

                        <div className="col-md-6">
                          <Field as="select" name="complaintType">
                            <option value="">Select Complaint Type</option>
                            <option value="Service Issue">
                              Nurse/Staff Behavior
                            </option>
                            <option value="Payment Issue">
                              Pharmacy Issue
                            </option>
                            <option value="Treatment Issue">
                              Treatment Issue
                            </option>
                            <option value="Product Issue">
                              Discharge Process Issue
                            </option>
                            <option value="Other">Other</option>
                          </Field>
                          <ErrorMessage
                            name="complaintType"
                            component="div"
                            className="text-danger small"
                          />
                        </div>
                        {/* <div className="col-xl-12">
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
                                    </div> */}

                        <div className="col-xl-12">
                          <Field
                            as="textarea"
                            rows={5}
                            name="subject"
                            placeholder="Complaint Subject"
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
                            {isSubmitting
                              ? "Submitting..."
                              : "Submit Complaint"}
                          </button>
                        </div>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ComplaintPage;
