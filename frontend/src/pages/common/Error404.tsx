import React from 'react'
import Breadcrumb from '../../components/Breadcrumb'
import { Link } from 'react-router-dom';
import errorimg from "../../assets/images/errore-img.png";
const Error404:React.FC = () => {
  return (
    <div>
      <Breadcrumb
        title="Error 404"
        items={[{ label: "Home", link: "/" }, { label: "Error 404" }]}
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
                  src={errorimg}
                  alt="error"
                  className="img-fluid w-100"
                />
              </div>
              <div className="error_text text-center">
                <h3>Opos! Nothing Was Found</h3>
                <p>
                  Sorry This page is not found take a look at our most popular
                </p>
                <Link to="/" className="common_btn">
                  Go To Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Error404