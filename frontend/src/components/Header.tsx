import React, { useState, useEffect } from 'react';
import logo1 from "../assets/images/1logoamardeep.png";
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../store/authSlice';
import { useDispatch } from 'react-redux';

const BREAKPOINT_LG = 992;

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const userType = sessionStorage.getItem('userType') || '';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => {
    if (window.innerWidth < BREAKPOINT_LG) {
      setIsMenuOpen(prev => !prev);
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen(prev => !prev);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= BREAKPOINT_LG) {
        setIsMenuOpen(true);
      } 
      else{
        setIsMenuOpen(false);
      }
      setIsSearchOpen(false);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const menuClassName = `navbar-collapse ${isMenuOpen ? 'show' : 'collapse'}`;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const AuthButtons = () => {
    if (userType) {
      return (
        <li>
          <button onClick={handleLogout} className="common_btn d-flex align-items-center" >
            <i className="fas fa-sign-out-alt me-1" /> Logout
          </button>
        </li>
      );
    }
    return null;
  };

  return (
    <>
      <style>{`
        .nav-link.active {
          color: #007bff !important;
          font-weight: 600;
        }
      `}</style>
      
      <nav className="navbar navbar-expand-lg main_menu" style={{
        position: "sticky",
        top: 0,
        zIndex: 9999,
      }}>
        <div className="container">
          <Link className="navbar-brand" to="/">
            <img src={logo1} alt="logo" className="img-fluid w-100" />
          </Link>

          {/* Menu Toggle Button */}
          <button
            className="navbar-toggler"
            type="button"
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-label="Toggle navigation"
          >
            {isMenuOpen && window.innerWidth < BREAKPOINT_LG ? (
              <i className="fas fa-times" /> 
            ) : (
              <i className="fas fa-bars bar_icon" />
            )}
          </button>

          {/* Menu Links */}
          <div className={menuClassName} id="navbarSupportedContent">
            <ul className="navbar-nav mx-auto d-flex align-items-center">
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActive('/') ? 'active' : ''}`} 
                  to="/" 
                  onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                >
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActive('/about-us') ? 'active' : ''}`} 
                  to="/about-us" 
                  onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                >
                  About
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActive('/our-services') ? 'active' : ''}`} 
                  to="/our-services" 
                  onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                >
                  Services
                </Link>
              </li>
              {/*
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActive('/blog') ? 'active' : ''}`} 
                  to="/blog" 
                  onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                >
                  Blog
                </Link>
              </li>
              */}
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActive('/contact-us') ? 'active' : ''}`} 
                  to="/contact-us" 
                  onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                >
                  Contact
                </Link>
              </li>
              {userType && (
                <li className="nav-item">
                  <Link 
                    className={`nav-link ${isActive('/admin-dashboard') ? 'active' : ''}`} 
                    to="/admin-dashboard" 
                    onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}
                  >
                    Dashboard
                  </Link>
                </li>
              )}
            </ul>

            <ul className="menu_btn d-flex align-items-center gap-2 mb-0">
              <li>
                <div 
                  role="button" 
                  tabIndex={0} 
                  className="menu_search_icon" 
                  onClick={toggleSearch}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleSearch(); }}
                >
                  <i className="fas fa-search" />
                </div>
              </li>
              <li>
                <Link to="/book-appointment" className="common_btn text-decoration-none" onClick={window.innerWidth < BREAKPOINT_LG ? toggleMenu : undefined}>
                  Appointment
                </Link>
              </li>
              {AuthButtons()}
            </ul>
          </div>
        </div>
      </nav>

      {/* Search Overlay */}
      <div className={`menu_search ${isSearchOpen ? "show_search" : ""}`}>
        <form onSubmit={(e) => e.preventDefault()}>
          <input type="text" placeholder="Search" className="bg-white" />
          <button className="common_btn" type="submit">
            Search
          </button>
          <span className="close_search" onClick={closeSearch}>
            <i className="fas fa-times" aria-hidden="true" />
          </span>
        </form>
      </div>
    </>
  );
};

export default Header;