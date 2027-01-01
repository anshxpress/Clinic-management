import React, { useEffect } from 'react'
import banner_bg from '../assets/images/banner_bg.jpg'
// import bannerImg from '../assets/images/banner_img.png'
// import bannerImg from '../assets/images/dramardeepsir.png'
import bannerImg from '../assets/images/dramardeep4k.png'
import callImg from '../assets/images/Call.png'
import videocallImg from '../assets/images/Video-call.png'
import reviewImg from '../assets/images/Review.png'
import reactImg from '../assets/images/react.png'
import stethoscopeImg from '../assets/images/shape-1.png'
import { Link } from 'react-router-dom'

const Banner: React.FC = () => {


  useEffect(() => {
    const counters = document.querySelectorAll<HTMLSpanElement>(".counter");
    const speed = 180;

    counters.forEach(counter => {
      const updateCount = () => {
        const target = +counter.getAttribute("data-target")!;
        const count = +counter.innerText;
        const increment = target / speed;

        if (count < target) {
          counter.innerText = Math.ceil(count + increment).toString();
          setTimeout(updateCount, 20);
        } else {
          counter.innerText = target.toString();
        }
      };

      updateCount();
    });
  }, []);


  return (
    <section className="banner" style={{ background: `url(${banner_bg})` }}>
      <div className="container">
        <div className="row justify-content-between">
          <div
            className="col-xxl-5 col-md-9 col-xl-6 col-lg-6 wow fadeInLeft"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInLeft",
            }}
          >
            <div className="banner_text pt-0">
            <img src={stethoscopeImg} alt="stethoscope_img" style={{height: "100px", width: "100px"}} className='img-fluid zoom-image'/>
              <h5>Welcome to Dr Amardeep</h5>
              <h1>We Are Committed To Your Health</h1>
              <p>
                It is a established fact that a reader will be distracted by the
                content of a page when looking at this layout.
              </p>
              <Link to="/book-appointment" className="common_btn">
                book an appointment
              </Link>
              <ul className="banner_counter d-flex flex-wrap">
                <li>
                  <h3>
                    <span className="counter" data-target="355">0</span>k+
                  </h3>
                  <p>Recovered Patients</p>
                </li>
                <li>
                  <h3>
                    <span className="counter" data-target="98">0</span>%
                  </h3>
                  <p>Good Review</p>
                </li>
                <li>
                  <h3>
                    <span className="counter" data-target="120">0</span>+
                  </h3>
                  <p>Popular Doctors</p>
                </li>
              </ul>
            </div>
          </div>
          <div
            className="col-xxl-6 col-lg-6 col-xl-6 wow fadeInRight"
            data-wow-duration="1s"
            style={{
              visibility: "visible",
              animationDuration: "1s",
              animationName: "fadeInRight",
            }}
          >
            <div className="banner_img">
              <div className="img">
                <img src={bannerImg} alt="img" className="img-fluid w-100" />
              </div>
              <div className="react">
                <img
                  src={reactImg}
                  alt="react img"
                  className="img-fluid w-100"
                />
              </div>
              <div className="video_call">
                <img
                  src={videocallImg}
                  alt="video img"
                  className="img-fluid w-100"
                />
              </div>
              <div className="call">
                <img src={callImg} alt="call img" className="img-fluid w-100" />
              </div>
              <div className="review">
                <img
                  src={reviewImg}
                  alt="review img"
                  className="img-fluid w-100"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Banner