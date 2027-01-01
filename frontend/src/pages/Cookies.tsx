import React from "react";
import Breadcrumb from "../components/Breadcrumb";

const Cookies: React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="Cookies Policy"
        items={[
          { label: "Home", link: "/" },
          { label: "Cookies Policy" },
        ]}
      />

      <section className="py-5" style={{ backgroundColor: "#f4f8fc" }}>
        <div className="container">

          <div className="mb-4">
            <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
              Last updated: January 2025
            </p>
          </div>

          {/* INTRO */}
          <div
            className="mb-5 p-4 rounded-3"
            style={{
              background: "#ffffff",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow =
                "0 8px 20px rgba(0,0,0,0.05)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow = "none")
            }
          >
            <p
              className="text-secondary mb-0"
              style={{ fontSize: "16px", lineHeight: "1.9" }}
            >
              This Cookies Policy explains how Dr Amardeep uses cookies and
              similar technologies when you visit our website. These
              technologies help us enhance performance, improve security,
              and provide a better browsing experience.
            </p>
          </div>

          {/* SECTION COMPONENT STYLE REUSE */}
          {[
            {
              title: "What are cookies?",
              content:
                "Cookies are small text files stored on your device when you visit a website. They help websites remember user preferences and ensure proper functionality."
            },
            {
              title: "Why we use cookies",
              content:
                "We use cookies to improve website performance, maintain security, analyze traffic, and enhance user experience."
            },
            {
              title: "Types of cookies we use",
              content:
                "Essential cookies ensure functionality. Performance cookies help us understand user behavior. Preference cookies remember your settings."
            },
            {
              title: "Managing cookies",
              content:
                "You can control or disable cookies through your browser settings. Disabling cookies may affect certain website features."
            },
            {
              title: "Contact us",
              content:
                "For any questions regarding this Cookies Policy, contact us at dramardeep@gmail.com."
            }
          ].map((section, index) => (
            <div
              key={index}
              className="mb-4 p-4 rounded-3"
              style={{
                background: "#ffffff",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.boxShadow =
                  "0 10px 25px rgba(0,0,0,0.06)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.boxShadow = "none")
              }
            >
              <h5
                className="fw-semibold mb-3"
                style={{
                  borderLeft: "4px solid #0d6efd",
                  paddingLeft: "12px",
                }}
              >
                {section.title}
              </h5>

              <p
                className="text-secondary mb-0"
                style={{ lineHeight: "1.9" }}
              >
                {section.content}
              </p>
            </div>
          ))}

        </div>
      </section>
    </>
  );
};

export default Cookies;
