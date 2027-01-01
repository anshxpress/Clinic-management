import React, { useEffect, useState } from 'react'
import faqIMG from "../assets/images/faq-img.jpg";
import axiosInstance from '../utils/axiosInstace';

interface FaqItem {
  faq_id: number;
  question: string;
  answer: string;
}

const FAQ:React.FC = () => {
  const [faqData, setFaqData] = useState<FaqItem[]>([]);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const fetchFaq = async () => {
    try {
      const res = await axiosInstance.get(`faq`);
      setFaqData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching FAQ:", err);
    }
  };

  useEffect(() => {
    fetchFaq();
  }, []);

   const toggleFaq = (id: number) => {
     setActiveFaq((prev) => (prev === id ? null : id));
   };
  return (
    <section className="faq pt_100 xs_pt_70 pb_100 xs_pb_70">
      <div className="container">
        <div className="row">
          <div className="col-xl-12">
            <div className="common_heading center_heading mb_25">
              <h5>FAQ</h5>
              <h2>Frequently Asked Questions</h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div
            className="col-xl-7 col-lg-6 wow fadeInLeft"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInLeft",
            }}
          >
            <div
              className="faq_accordion accordion accordion-flush"
              id="faqAccordion"
            >
              {faqData.map((faq) => {
                return (
                  <div className="accordion-item" key={faq.faq_id}>
                    <h2
                      className="accordion-header"
                      id={`flush-heading${faq.faq_id}`}
                    >
                      <button
                        className={`accordion-button ${
                          activeFaq === faq.faq_id ? "" : "collapsed"
                        }`}
                        type="button"
                        onClick={() => toggleFaq(faq.faq_id)}
                      >
                        {faq.question}
                      </button>
                    </h2>
                    <div
                      className={`accordion-collapse ${
                        activeFaq === faq.faq_id ? "show" : "collapse"
                      }`}
                    >
                      <div className="accordion-body">{faq.answer}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div
            className="col-xl-5 col-lg-6 wow fadeInRight"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInRight",
            }}
          >
            <div className="faq_img ">
              <img
                src={faqIMG}
                alt="faq"
                className="img-fluid w-100 h-10 mt-1.5"
              />
              <a
                className="play_btn venobox vbox-item"
                data-autoplay="true"
                data-vbtype="video"
                href="https://www.youtube.com/watch?v=i_glB8n4KLE&list=PPSV"
              >
                <i className="fas fa-play" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQ