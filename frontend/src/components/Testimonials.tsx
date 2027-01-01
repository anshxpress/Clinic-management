import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import axiosInstance, { baseURL } from "../utils/axiosInstace";

interface TestimonialData {
  testimonial_Id: number;
  is_active: number;
  rating: number;
  author_name: string;
  author_image: string;
  author_designation: string;
  testimonial_text: string;
  created_on: string;
  updated_on: string;
}

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);

  const fetchAllTestimonial = async () => {
    try {
      const resp = await axiosInstance.get(`testimonials/showtestimonials`);
      const list = resp.data?.data || resp.data || [];
      setTestimonials(list);
    } catch (err) {
      console.error("Error fetching testimonials:", err);
    }
  };

  useEffect(() => {
    fetchAllTestimonial();
  }, []);

const slidesCount = testimonials.length;

const NextArrow: React.FC<import("react-slick").CustomArrowProps> = ({ className, style, onClick }) => {
  return (
    <div
      className={className}                    // keep existing classes
      style={{ ...style, color: "black", fontSize: "24px", zIndex: 10, border: "none", background: "transparent", filter: "invert(1)",}}     // change arrow color to black
      onClick={onClick}
    />
  );
};

const PrevArrow: React.FC<import("react-slick").CustomArrowProps> = ({ className, style, onClick }) => {
  return (
    <div
      className={className}                   
      style={{ ...style, color: "black", fontSize: "24px", zIndex: 10, border: "none", background: "transparent", filter: "invert(1)",}}    
      onClick={onClick}
    />
  );
};

const settings = {
  dots: true,
  infinite: slidesCount > 3,
  speed: 500,
  slidesToShow: slidesCount >= 3 ? 3 : slidesCount,
  slidesToScroll: 1,
  autoplay: slidesCount > 3,
  autoplaySpeed: 3000,
  arrows: true,
  swipe: true,
  draggable: true,
  nextArrow: <NextArrow />,
  prevArrow: <PrevArrow />,
  responsive: [
    {
      breakpoint: 1200,
      settings: {
        slidesToShow: slidesCount >= 3 ? 3 : slidesCount,
      },
    },
    {
      breakpoint: 992,
      settings: {
        slidesToShow: slidesCount >= 2 ? 2 : slidesCount,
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

  if (!testimonials.length) return null;

  return (
    <section className="review pt_100 xs_pt_70 pb_100 xs_pb_70">
      <div className="container">
        <div className="row">
          <div className="col-xl-12">
            <div className="common_heading center_heading mb_45">
              <h5>Testimonials</h5>
              <h2>What Our Clients Say</h2>
            </div>
          </div>
        </div>

        <Slider {...settings}>
          {testimonials.map((item) => (
            <div key={item.testimonial_Id} className="px-2 ">
              <div className="single_review">
                <p className="review_icon">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <i className="fas fa-star" key={idx}></i>
                  ))}
                </p>

                <p>{item.testimonial_text}</p>

                <div className="reviewer_info">
                  <div className="img">
                    <img
                      src={baseURL + item.author_image || "/default-user.png"}
                      alt={item.author_name}
                      className="img-fluid w-100"
                    />
                  </div>
                  <h3>{item.author_name}</h3>
                  <span>{item.author_designation}</span>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};
export default Testimonials;
