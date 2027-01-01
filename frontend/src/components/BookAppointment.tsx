import {BookingSlots} from "../clinic/BookingSlots";
import {message as messageFor,today} from "../clinic/hooks";
import React, { useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import appoinment_img from "../assets/images/dramardeep4k.png";
import appoinment_bg from "../assets/images/appointment_bg.jpg";
import axiosInstance from "../utils/axiosInstace";
// import { toast } from "react-toastify";
const AppointmentSchema = Yup.object().shape({
  patientName: Yup.string().required("Patient name is required"),
  mobile: Yup.string()
    .matches(/^[0-9]{10}$/, "Enter a valid 10-digit number")
    .required("Mobile number is required"),
  date: Yup.string().required("Date is required"),
  time: Yup.string().required("Please select time"),
});

interface AppointmentFormValues {
  patientName: string;
  mobile: string;
  email: string;
  date: string;
  time: string;
}

const BookAppointment: React.FC = () => {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  const handleSubmit = async (
    values: AppointmentFormValues,
    { resetForm }: { resetForm: () => void }
  ) => {
    try {
      const response = await axiosInstance.post(
        `appointment/create-appointment-by-user`,
        values
      );

      if (response.status === 200) {
        setMessage("Appointment booked successfully!");
        setMessageType("success");
        // toast.success(message);
        resetForm();
        setTimeout(() => {
          setMessage("");
        }, 3000);
      } else {
        setMessage("Failed to book appointment. Please try again.");
        setMessageType("error");
        // toast.error(message);
      }
    } catch (error) {
      setMessage(messageFor(error));
      setMessageType("error");
    }
  };

  return (
    <section className="appoinment pt_185 xs_pt_70 pb_100 xs_pb_70">
      <div className="container">
        <div
          className="appoinment_bg"
          style={{ background: `url(${appoinment_bg})` }}
        >
          <div className="appoinment_overlay">
            <div className="row">
              <div
                className="col-xl-7 col-lg-7 wow fadeInLeft"
                data-wow-duration="1s"
                style={{
                  visibility: "visible",
                  animationDuration: "1s",
                  animationName: "fadeInLeft",
                }}
              >
                <div className="appoinment_form">
                  <div className="common_heading mb_30">
                    <h5>Appointment</h5>
                    <h2>Book an appointment</h2>
                  </div>

                  <Formik
                    initialValues={{
                      patientName: "",
                      mobile: "",
                      email: "",
                      date: "",
                      time: "", doctor_id:"",
                    }}
                    validationSchema={AppointmentSchema}
                    onSubmit={handleSubmit}
                  >
                    {({ errors, touched, isSubmitting }) => (
                      <Form>
                        <div className="row">
                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <Field
                                type="text"
                                name="patientName"
                                placeholder="Patient Name*"
                              />
                              {errors.patientName && touched.patientName && (
                                <div className="text-white small mt-1">
                                  {errors.patientName}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <Field
                                type="text"
                                name="mobile"
                                placeholder="Mobile*"
                              />
                              {errors.mobile && touched.mobile && (
                                <div className="text-white small mt-1">
                                  {errors.mobile}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Email */}
                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <Field
                                type="email"
                                name="email"
                                placeholder="Email address (optional)"
                              />
                              {errors.email && touched.email && (
                                <div className="text-white small mt-1">
                                  {errors.email}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <Field type="date" name="date" min={today()} />
                              {errors.date && touched.date && (
                                <div className="text-white small mt-1">
                                  {errors.date}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <BookingSlots/>
                              {errors.time && touched.time && (
                                <div className="text-white small mt-1">
                                  {errors.time}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6 col-sm-6">
                            <div className="appoinment_form_input">
                              <button
                                type="submit"
                                className="common_btn z-1"
                                disabled={isSubmitting}
                              >
                                {isSubmitting
                                  ? "Booking..."
                                  : "Book Appointment"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>

                  {message && (
                    <div
                      style={{
                        marginTop: "30px",
                        marginBottom: "15px",
                        padding: "10px",
                        borderRadius: "6px",
                        backgroundColor: messageType === "success" ? "#28a745" : "#dc3545",
                        color: "white",
                        textAlign: "center",
                      }}
                    >
                      {message}
                    </div>
                  )}

                </div>
              </div>

              <div className="col-xl-5 col-lg-5 d-none d-lg-block overflow-visible" style={{maxHeight: '20vh'}}>
  <div>
    <img
      src={appoinment_img}
      alt="appointment"
      style={{
    minWidth: '400px',
    minHeight: '300px',
    maxWidth: 'none',
    transform: 'translateY(-25%)'
  }}
    />
  </div>
</div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BookAppointment;
