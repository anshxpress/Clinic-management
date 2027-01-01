import React from 'react'

const NavSwitcher:React.FC = () => {
  return (
    <section className="topbar" style={{}}>
      <div className="container">
        <div className="row">
          <div className="col-xl-9 col-lg-9 d-none d-md-block">
            <ul className="topbar_link d-flex flex-wrap">
              <li>
                <a href="tel:+919117866198">
                  <i className="fas fa-phone-alt" aria-hidden="true" />
                  +91 9117866198
                </a>
              </li>
              <li>
                <a href="mailto:dramardeep@gmail.com">
                  <i className="fas fa-envelope" aria-hidden="true" />
                  dramardeep@gmail.com
                </a>
              </li>
              <li>
                <p>
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />
                  SH 50,R.P Mishra Road, Opposite Domino's, Kashipur, Samastipur
                </p>
              </li>
            </ul>
          </div>
          <div className="col-xl-3 col-lg-3 d-md-none d-lg-block">
            <ul className="topbar_icon d-flex flex-wrap">
              <li>
                <a href="#">
                  <i className="fab fa-facebook-f" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="#">
                  <i className="fab fa-twitter" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="#">
                  <i className="fab fa-youtube" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="#">
                  <i className="fab fa-google-plus-g" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NavSwitcher