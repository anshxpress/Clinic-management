import React from "react";
import Slider from "react-slick";

import serviceItem1 from "../assets/images/our-medical-service-item-one.jpg";
import serviceItem2 from "../assets/images/our-medical-service-item-two.jpg";
import serviceItem3 from "../assets/images/our-medical-service-item-three.jpg";
import serviceItem4 from "../assets/images/our-medical-service-item-four.jpg";
import serviceBG from "../assets/images/service_bg.jpg";
import { Link } from "react-router-dom";

interface Service {
  id: number;
  title: string;
  description: string;
  iconClass: string;
  image: string;
  link: string;
}

const services: Service[] = [
  {
    id: 1,
    title: "Laparoscopic Surgery",
    description:
      "Advanced minimally invasive surgical procedures ensuring faster recovery, reduced pain, and minimal scarring.",
    iconClass: "fas fa-procedures",
    image: serviceItem1,
    link: "/service-details/laparoscopic-surgery",
  },
  {
    id: 2,
    title: "Gallbladder Surgery",
    description:
      "Laparoscopic cholecystectomy for safe and effective treatment of gallstones and gallbladder diseases.",
    iconClass: "fas fa-user-md",
    image: serviceItem2,
    link: "/service-details/gallbladder-surgery",
  },
  {
    id: 3,
    title: "Hernia Surgery",
    description:
      "Laparoscopic and open repair of inguinal, umbilical, ventral, and incisional hernias.",
    iconClass: "fas fa-band-aid",
    image: serviceItem3,
    link: "/service-details/hernia-surgery",
  },
  {
    id: 4,
    title: "Appendix Surgery ",
    description:
      "Emergency and planned appendectomy using minimally invasive surgical techniques.",
    iconClass: "fas fa-ambulance",
    image: serviceItem4,
    link: "/service-details/appendix-surgery",
  },
  {
    id: 5,
    title: "Fissure & Fistula Treatment",
    description:
      "Comprehensive surgical care for anorectal conditions using modern and painless procedures.",
    iconClass: "fas fa-stethoscope",
    image: serviceItem1,
    link: "/service-details/piles-fissure-fistula",
  },
  {
    id: 6,
    title: "General Abdominal Surgery",
    description:
      "Surgical management of abdominal conditions including intestinal obstruction, abscesses, and infections.",
    iconClass: "fas fa-hospital",
    image: serviceItem2,
    link: "/service-details/abdominal-surgery",
  },
  {
    id: 7,
    title: "Thyroid & Breast Surgery",
    description:
      "Surgical treatment for thyroid disorders and benign breast conditions with precision and care.",
    iconClass: "fas fa-notes-medical",
    image: serviceItem3,
    link: "/service-details/thyroid-breast-surgery",
  },
  {
    id: 8,
    title: "Trauma & Emergency Surgery",
    description:
      "Immediate surgical intervention for trauma, injuries, and critical emergency conditions.",
    iconClass: "fas fa-first-aid",
    image: serviceItem4,
    link: "/service-details/trauma-emergency-surgery",
  },
  {
    id: 9,
    title: "Minor Surgical Procedures",
    description:
      "Safe and efficient minor surgeries with same-day discharge and minimal hospital stay.",
    iconClass: "fas fa-clock",
    image: serviceItem1,
    link: "/service-details/daycare-surgery",
  },
];

const OurServices: React.FC = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,       // show 3 items at a time
    slidesToScroll: 1,     // slide 1 item at a time
    autoplay: true,
    autoplaySpeed: 3000,   // auto-slide every 3 second
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  function getPageToRender(name: string){
    switch (name) {
      case "Laparoscopic Surgery":
        return 1;
      case "Laparoscopic Cholecystectomy":
        return 2;
      case "Hernia Surgery":
        return 3;
      case "Appendix Surgery":
        return 4;
      case "General Abdominal Surgeries":
        return 5;
      case "Piles, Fissure & Fistula Treatment":
        return 6;
      case "Thyroid & Breast Surgery":
        return 7;
      case "Trauma & Emergency Surgery":
        return 8;
      case "Minor Surgical Procedures":
        return 9;
      default:
        return 1;
    }
  }

  return (
    <section
      className="service"
      style={{
        backgroundImage: `url(${serviceBG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="service_overlay pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row">
            <div className="col-xl-12">
              <div className="common_heading center_heading mb_15">
                <h5>Our Service</h5>
                <h2>Our Medical Service</h2>
              </div>
            </div>
          </div>

          <Slider {...settings}>
            {services.map((service) => (
              <div key={service.id} className="px-2">
                <div className="single_service">
                  <div className="service_img position-relative">
                    <span className="tf_service_icon">
                      <i className={service.iconClass} aria-hidden="true" />
                    </span>
                    <img
                      src={service.image}
                      alt={service.title}
                      className="img-fluid w-100"
                    />
                  </div>
                  <div className="service_text">
                    <Link to={service.link} state={{pageNo: getPageToRender(service.title)}} className="service_heading text-decoration-none">
                      {service.title}
                    </Link>
                    <p>{service.description.substring(0, 80)}...</p>
                    <Link to={service.link} className="service_link" state={{pageNo: getPageToRender(service.title)}}>
                      Read more{" "}
                      <i
                        className="fas fa-long-arrow-right"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default OurServices;

