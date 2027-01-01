import React, { useEffect } from "react";
import Breadcrumb from "../components/Breadcrumb";

const WhyChooseUs: React.FC = () => {

  useEffect(() => {
    const cards = document.querySelectorAll(".animate-card");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-10");
            entry.target.classList.add("opacity-100", "translate-y-0");
          }
        });
      },
      { threshold: 0.2 }
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (

    <div className="bg-gray-50">

      {/* HERO SECTION — STRUCTURE SAME */}
      <Breadcrumb
        title="Why Choose Us"
        items={[
          { label: "Home", link: "/" },
          { label: "Why Choose Us" }
        ]}
      />

      {/* CONTENT SECTION */}
    <section className="container py-5">
  <div className="row g-4">

    {[
      {
        icon: "fa-user-md",
        title: "Experienced Specialists",
        text: "Our doctors have 10+ years of experience in advanced surgical and non-surgical treatments."
      },
      {
        icon: "fa-hospital",
        title: "Modern Infrastructure",
        text: "Equipped with state-of-the-art operation theatres and diagnostic technology."
      },
      {
        icon: "fa-heartbeat",
        title: "Patient-First Care",
        text: "We focus on comfort, safety, transparency and fast recovery."
      },
      {
        icon: "fa-clock",
        title: "Quick Appointments",
        text: "Easy booking, minimal waiting time and dedicated support staff."
      },
      {
        icon: "fa-shield-alt",
        title: "Transparent Pricing",
        text: "No hidden charges. Clear communication before every procedure."
      },
      {
        icon: "fa-smile",
        title: "High Patient Satisfaction",
        text: "Thousands of happy patients and consistently positive feedback."
      }
    ].map((item, index) => (

      <div className="col-md-6 col-lg-4" key={index}>
        
        <div
          className="card border-0 h-100 text-center p-4 animate-card opacity-0 translate-y-10"
          style={{
            borderRadius: "18px",
            transition: "all 0.35s ease",
            cursor: "pointer",
            background: "#fff",
            boxShadow: "0 5px 20px rgba(0,0,0,0.05)"
          }}

          onMouseEnter={(e) => {

            e.currentTarget.style.transform = "translateY(-12px) scale(1.03)";
            e.currentTarget.style.boxShadow =
              "0 20px 40px rgba(13,110,253,0.15), 0 0 25px rgba(13,110,253,0.25)";

            const icon = e.currentTarget.querySelector(".icon-circle") as HTMLElement;
            if (icon) {
              icon.style.transform = "scale(1.2)";
            }
          }}

          onMouseLeave={(e) => {

            e.currentTarget.style.transform = "translateY(0) scale(1)";
            e.currentTarget.style.boxShadow =
              "0 5px 20px rgba(0,0,0,0.05)";

            const icon = e.currentTarget.querySelector(".icon-circle") as HTMLElement;
            if (icon) {
              icon.style.transform = "scale(1)";
            }
          }}
        >

          {/* ICON */}
          <div
            className="icon-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
            style={{
              width: "75px",
              height: "75px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #0d6efd, #0dcaf0)",
              color: "#fff",
              fontSize: "30px",
              transition: "all 0.35s ease",
              boxShadow: "0 5px 15px rgba(13,110,253,0.25)"
            }}
          >
            <i className={`fas ${item.icon}`}></i>
          </div>


          {/* TITLE */}
          <h5
            className="fw-bold mb-2"
            style={{
              color: "#0a2540",
              fontSize: "18px"
            }}
          >
            {item.title}
          </h5>


          {/* TEXT */}
          <p
            style={{
              color: "#6c757d",
              fontSize: "15px",
              lineHeight: "1.6"
            }}
          >
            {item.text}
          </p>

        </div>

      </div>

    ))}

  </div>
</section>

    </div>
  );
};

export default WhyChooseUs;
