import React from 'react'
import Breadcrumb from '../../components/Breadcrumb';
import errorImage from "../../assets/images/errore-img.png";
const PageNotFoundError: React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="Page Not Found"
        items={[{ label: "Home", link: "/" }, { label: "Page Not Found" }]}
      />
      <section className="error mt_100 xs_mt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row justify-content-center">
            <div
              className="col-xl-6 col-sm-10 col-md-9 col-lg-8 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              <div className="error_img">
                <img
                  src={errorImage}
                  alt="error"
                  className="img-fluid w-100"
                />
              </div>
              <div className="error_text text-center">
                <h3>Opos! Nothing Was Found</h3>
                <p>
                  Sorry This page is not found take a look at our most popular
                </p>
                <a href="#" className="common_btn">
                  Go To Home
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default PageNotFoundError