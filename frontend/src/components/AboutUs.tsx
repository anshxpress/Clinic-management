import React from 'react'
import about_img_2 from "../assets/images/dramardeep4k.png";
import about_img_1 from "../assets/images/aboutus2.png";
import { Link } from 'react-router-dom';
// import about_img_3 from "../assets/images/react.png";
const AboutUs:React.FC = () => {
  return (
    <section className="about pt_100 xs_pt_70 pb_100 xs_pb_70">
      <div className="container">
        <div className="row align-items-center">
          {/* LEFT – Doctor Images */}
          <div
            className="col-xl-6 col-sm-9 col-lg-5 col-md-7 wow fadeInLeft"
            data-wow-duration="1s"
          >
            <div className="about_img">
              <div className="about_img_1">
                <img
                  src={about_img_1}
                  alt="Dr Amardeep with Patients"
                  className="img-fluid w-100"
                />
              </div>

              <div className="about_img_2">
                <img
                  src={about_img_2}
                  alt="Dr Amardeep Surgeon"
                  className="img-fluid w-100"
                />
              </div>
            </div>
          </div>

          {/* RIGHT – Doctor Details */}
          <div
            className="col-xl-6 col-sm-12 col-lg-7 wow fadeInRight"
            data-wow-duration="1s"
          >
            <div className="common_heading">
              <h5>Doctor Profile</h5>

              <h2>Dr. Amardeep</h2>

              <h4 className="doctor_degree">MBBS, MS, FMAS</h4>

              <p className="doctor_speciality">
                Laparoscopic & General Surgeon
              </p>

              <p>
                Dr. Amardeep is a highly experienced laparoscopic and general
                surgeon, known for advanced minimally invasive procedures and
                patient-centric care. He has successfully treated thousands of
                patients with modern surgical techniques.
              </p>
            </div>

            {/* Highlights */}
            <ul className="flex-wrap about_iteam d-block mb_30">
              <li>15+ Years of Clinical Experience</li>
              <li>Advanced Laparoscopic Surgery</li>
              <li>Minimally Invasive Procedures</li>
              <li>Trusted by 10,000+ Patients</li>
              <li>Member – Association of Surgeons of India</li>
            </ul>

            {/* CTA */}
            <Link
              to="/book-appointment"
              className="common_btn text-decoration-none"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutUs