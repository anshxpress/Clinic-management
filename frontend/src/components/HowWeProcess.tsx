import React from "react";

const HowWeProcess: React.FC = () => {
  return (
    <section
      className="process pt_100 xs_pt_70 pb_95 xs_pb_65"
      style={{ background: "url(images/work_bg.jpg)" }}
    >
      <div className="container-fluid process_shape  px-3 px-md-5">
        <div className="container">
          <div className="row">
            <div className="col-xl-12">
              <div className="common_heading center_heading mb_25">
                <h5>How We Work</h5>
                <h2>Our Working Process</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="work_process_area">
          <div className="row">
            <div
              className="col-xl-3 col-sm-6 col-lg-3 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="single_process">
                <span className="process_number num1">01</span>
                <h4>fill the form</h4>
                <p>
                  Lorem ipsum dolor sit amet consectetur ipsam adipisicing elit.
                  Rem quia officia quaerat ipsam!
                </p>
              </div>
            </div>
            <div
              className="col-xl-3 col-sm-6 col-lg-3 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="single_process">
                <span className="process_number num2">02</span>
                <h4>Book an Appointment</h4>
                <p>
                  Lorem ipsum dolor sit amet consectetur ipsam adipisicing elit.
                  Rem quia officia quaerat ipsam!
                </p>
              </div>
            </div>
            <div
              className="col-xl-3 col-sm-6 col-lg-3 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="single_process">
                <span className="process_number num3">03</span>
                <h4>Check-Ups</h4>
                <p>
                  Lorem ipsum dolor sit amet consectetur ipsam adipisicing elit.
                  Rem quia officia quaerat ipsam!
                </p>
              </div>
            </div>
            <div
              className="col-xl-3 col-sm-6 col-lg-3 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="single_process">
                <span className="process_number num4">04</span>
                <h4>Get Reports</h4>
                <p>
                  Lorem ipsum dolor sit amet consectetur ipsam adipisicing elit.
                  Rem quia officia quaerat ipsam!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowWeProcess;
