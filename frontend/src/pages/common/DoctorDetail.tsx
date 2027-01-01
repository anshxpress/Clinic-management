import {BookingSlots} from "../../clinic/BookingSlots";
import axios from "axios";
import {toast} from "react-toastify";
import { useState, useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import Breadcrumb from "../../components/Breadcrumb";

function DoctorDetail() {
  const [testimonials,setTestimonials]=useState<{testimonial_Id:number;author_image:string;author_name:string;created_on:string;author_designation:string;rating:number;testimonial_text:string}[]>([]);
  //  Fetching testimonials
  const fetchTestimonials = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}testimonials/showtestimonials`
      );
      setTestimonials(response.data);
    } catch (error) {
      console.error("Error fetching testimonials:", error);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  //    Appointment form handlers
  const validationSchema = Yup.object({
    patientName: Yup.string()
      .required("Name is required")
      .min(2, "Name must be at least 2 characters"),
    email: Yup.string().email("Invalid email format"),
    mobile: Yup.string()
      .required("Mobile is required")
      .matches(/^\d{10}$/, "Enter a valid 10-digit mobile number"),
    date: Yup.string().required("Date is required"),
    time: Yup.string().required("Time is required"),
  });
  //   Testimonial form handlers
  const testimonialSchema = Yup.object({
    author_name: Yup.string().required("Name is required"),
    author_designation: Yup.string().required("Designation is required"),
    testimonial_text: Yup.string().required("Review is required"),
    rating: Yup.number()
      .min(1, "Rating must be at least 1")
      .max(5, "Rating must be at most 5")
      .required("Rating is required"),
    author_image: Yup.mixed().required("Image is required"),
  });

  const handleSubmit = async (values: Record<string,string>, { resetForm }: {resetForm:()=>void}) => {
    try {
      await axios.post(
        `${
          import.meta.env.VITE_API_BASE_URL
        }appointment/create-appointment-by-user`,
        values
      );
      toast.success("Appointment booked successfully!");
      resetForm();
    } catch (error) {
      toast.error(axios.isAxiosError(error) ? error.response?.data?.message || "Unable to save" : "Something went wrong!");
    }
  };

  const handleTestimonialSubmit = async (
    values:{author_name:string;author_designation:string;testimonial_text:string;rating:number;author_image:File|null},
    { resetForm }:{resetForm:()=>void}
  ) => {
    const formData = new FormData();
    formData.append("author_name", values.author_name);
    formData.append("author_designation", values.author_designation);
    formData.append("testimonial_text", values.testimonial_text);
    formData.append("rating", String(values.rating));
    if(values.author_image)formData.append("author_image", values.author_image);

    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}testimonials/add-inactive`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      )
      .then(() => {
        toast.success("Testimonial added successfully!");
        // Update testimonials list
      resetForm();
      const input=document.querySelector<HTMLInputElement>('input[name="author_image"]'); if(input) input.value="";
      })
     
    } catch (error) {
      toast.error(axios.isAxiosError(error) ? error.response?.data?.message || "Unable to save" : "Something went wrong!");
    }
  };
  const formatDateTime = (isoString:string) => {
    const date = new Date(isoString);
    const options:Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return date.toLocaleString("en-GB", options);
  };

  return (
    <>
      <Breadcrumb
        title="Team Detail"
        items={[
          { label: "Doctor detail", link: "/doctor-detail" },
          { label: "doctor detail" },
        ]}
      />
      <section className="team_details pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 wow fadeInLeft" data-wow-duration="1s">
              <div className="row">
                <div className="col-xl-5 col-md-5 col-lg-5">
                  <div className="team_details_img">
                    <img
                      src="https://pngtree.com/freepng/confident-male-doctor-in-white-coat_15610908.html"
                      alt="team"
                      className="img-fluid w-100"
                    />
                  </div>
                </div>
                <div className="col-xl-7 col-md-7 col-lg-7">
                  <div className="team_details_img_text">
                    <h3>Dr. Amardeep</h3>
                    <p style={{ marginTop: "-20px" }}>physiotherapy</p>
                    <p className="p-0 m-0">A physiotherapy doctor who specializes in restoring movement, reducing pain, and improving overall physical function. Experienced in assessing musculoskeletal injuries, designing personalized rehab programs, and using evidence-based techniques like manual therapy, therapeutic exercises, and electrotherapy. Skilled at working with patients recovering from sports injuries, post-surgery conditions, and chronic pain, ensuring faster and safer recovery.</p>
                    <a
                      href={`callto:+91 9117866198`}
                      style={{ textDecoration: "none" }}
                    >
                      Call: +91 9117866198
                    </a>
                    <a
                      href={`mailto:dramardeep@gmail.com`}
                      style={{ textDecoration: "none" }}
                    >
                      Email: dramardeep@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="biography">
                <h3>Biography of Dr. Amardeep </h3>
                <div className="biography_text">
                  <h4 className="mb-3">Educational Background</h4>
                  <p className="mb-4">
                    The doctor completed an MBBS degree from a reputed
                    international university, followed by an M.D. in Internal
                    Medicine. Their academic journey includes extensive clinical
                    training, research involvement, and hands-on rotations
                    across multiple specialties. Strong knowledge of
                    diagnostics, patient care, and modern medical practices
                    forms the foundation of their medical expertise
                  </p>

                  <h4 className="mb-3">Medical Experience & Skills</h4>

                  <p>
                    The doctor has gained extensive medical experience through
                    years of clinical practice, handling diverse patient cases
                    across internal medicine, emergency care, and general
                    diagnosis. Skilled in treatment planning, patient
                    counseling, and modern medical procedures, they are known
                    for accurate assessments, strong decision-making,
                    compassionate care, and consistent commitment to quality
                    healthcare delivery.
                  </p>
                </div>
              </div>

              <div className="comment_area">
                <h2>Total Review ({testimonials.length})</h2>
                {testimonials.map((testimonial) => (
                  <div key={testimonial.testimonial_Id} className="single_comment flex">
                    <div className="comment_img">
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL}${testimonial.author_image}`}
                        alt="review"
                        className="img-fluid w-100"
                      />
                    </div>
                    <div className="comment_text">
                      <h4>
                        {testimonial.author_name}
                        <span className="">
                          <i className="fas fa-clock"></i>{" "}
                          {formatDateTime(testimonial.created_on)}
                        </span>
                      </h4>
                      <p className="p-0 m-0">
                        {testimonial.author_designation}
                      </p>
                      <span className="rating">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <i key={i} className="fas fa-star"></i>
                        ))}
                      </span>
                      <p>{testimonial.testimonial_text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Formik
                initialValues={{
                  author_name: "",
                  author_designation: "",
                  testimonial_text: "",
                  rating: 5,
                  author_image: null,
                }}
                validationSchema={testimonialSchema}
                onSubmit={handleTestimonialSubmit}
              >
                {({ errors, setFieldValue }) => (
                  <Form className="comment_input_area">
                    <h2>Leave a Review</h2>
                    <p>
                      {[...Array(5)].map((_, i) => (
                        <label key={i}>
                          <Field
                            type="radio"
                            name="rating"
                            value={i + 1}
                            style={{ display: "none" }}
                          />
                          <i
                            className={
                              i < (errors.rating ? 0 : 5)
                                ? "fas fa-star"
                                : "far fa-star"
                            }
                          ></i>
                        </label>
                      ))}
                    </p>
                    <div className="row">
                      <div className="col-xl-6">
                        <Field
                          name="author_name"
                          placeholder="Name*"
                          className="form-control"
                        />
                        <ErrorMessage
                          name="author_name"
                          component="div"
                          className="error text-danger"
                        />
                      </div>
                      <div className="col-xl-6">
                        <Field
                          name="author_designation"
                          placeholder="Designation*"
                          className="form-control"
                        />
                        <ErrorMessage
                          name="author_designation"
                          component="div"
                          className="error text-danger"
                        />
                      </div>
                      <div className="col-xl-12 mt-4 mb-4">
                        <Field
                          as="textarea"
                          rows="4"
                          name="testimonial_text"
                          placeholder="Write a review..."
                          className="form-control"
                        />
                        <ErrorMessage
                          name="testimonial_text"
                          component="div"
                          className="error text-danger"
                        />
                      </div>
                      <div className="col-xl-12">
                        <input
                          type="file"
                          name="author_image"
                          onChange={(e) =>
                            setFieldValue("author_image", e.target.files?.[0])
                          }
                          accept="image/*"
                          className="form-control"
                        />
                        <ErrorMessage
                          name="author_image"
                          component="div"
                          className="error text-danger"
                        />
                      </div>
                      <div className="col-xl-12">
                        <button
                          type="submit"
                          className="common_btn"
                          style={{ marginTop: "14px" }}
                        >
                          Submit Now
                        </button>
                      </div>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
            <div className="col-lg-4 wow fadeInRight" data-wow-duration="1s">
              <div className="team_details_sidebar" id="sticky_sidebar">
                <Formik
                  initialValues={{
                    patientName: "",
                    email: "",
                    mobile: "",
                    date: "",
                    time: "", doctor_id:"",
                  }}
                  validationSchema={validationSchema}
                  onSubmit={handleSubmit}
                >
                  {() => (
                    <Form className="team_details_form">
                      <h5>Make an Appointment</h5>
                      <div className="row">
                        <div className="col-lg-12">
                          <Field
                            type="text"
                            name="patientName"
                            placeholder="Name*"
                            className="bg-white"
                          />
                          <ErrorMessage
                            name="patientName"
                            component="div"
                            className="error text-danger"
                          />
                        </div>
                        <div className="col-lg-12">
                          <Field
                            type="email"
                            name="email"
                            placeholder="Email"
                            className="bg-white"
                          />
                          <ErrorMessage
                            name="email"
                            component="div"
                            className="error text-danger"
                          />
                        </div>
                        <div className="col-lg-12">
                          <Field
                            type="text"
                            name="mobile"
                            placeholder="Mobile*"
                            className="bg-white"
                          />
                          <ErrorMessage
                            name="mobile"
                            component="div"
                            className="error text-danger"
                          />
                        </div>
                        <div className="col-lg-12">
                          <Field
                            type="date"
                            name="date"
                            className="bg-white w-full h-[50px] p-3.5 outline-none"
                            style={{ borderRadius: "12px" }}
                          />
                          <ErrorMessage
                            name="date"
                            component="div"
                            className="error text-danger"
                          />
                        </div>
                        <div className="col-lg-12 mt-3.5">
                          <BookingSlots/>
                          <ErrorMessage
                            name="time"
                            component="div"
                            className="error text-danger"
                          />
                        </div>
                        <div className="col-xl-12">
                          <button
                            type="submit"
                            className="common_btn w-100"
                            style={{ marginTop: "14px" }}
                          >
                            Appointment
                          </button>
                        </div>
                      </div>
                    </Form>
                  )}
                </Formik>
                <div className="team_details_timeing">
                  <h5>Appointment hours</h5><p>Choose a date and doctor to see available times in IST.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default DoctorDetail;
