import React, { useEffect } from "react";
import "./App.css";
import "./clinic/clinic.css";
// import "animate.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import NavSwitcher from "./components/NavSwitcher";
import Header from "./components/Header";
import "open-iconic/font/css/open-iconic-bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "react-toastify/dist/ReactToastify.css";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import { Route, Routes, useLocation } from "react-router-dom";
import ContactUs from "./pages/ContactUs";
import AboutUsPage from "./pages/AboutUsPage";
const DoctorDashboard = React.lazy(
  () => import("./pages/doctor/DoctorDashboard"),
);
const AppointmentsList = React.lazy(
  () => import("./pages/doctor/AppointmentsList"),
);
import PrivacyPolicy from "./pages/common/PrivacyPolicy";
import Login from "./pages/common/Login";
import ForgotPassword from "./pages/common/ForgotPassword";
import FAQPage from "./pages/common/FAQPage";
import AppointmentPage from "./pages/common/AppointmentPage";
import OurServicesPage from "./pages/common/OurServicesPage";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import Category from "./pages/common/Category";
const Testimonials = React.lazy(() => import("./pages/Testimonials"));
const Patients = React.lazy(() => import("./pages/Patients"));
const AdminPatientDetails = React.lazy(
  () => import("./pages/doctor/AdminPatientDetails"),
);
import OurTeamPage from "./pages/common/OurTeamPage";
const ContactList = React.lazy(() => import("./pages/doctor/ContactList"));
const AdminFaq = React.lazy(() => import("./pages/AdminFaq"));
const OurTeamList = React.lazy(() => import("./pages/doctor/OurTeamList"));
const AdminAppointmentDetail = React.lazy(
  () => import("./pages/doctor/AdminAppointmentDetail"),
);
import DoctorDetail from "./pages/common/DoctorDetail";
const AdminAccountSettings = React.lazy(
  () => import("./pages/doctor/AdminAccountSettings"),
);
import ServiceDetails from "./pages/ServiceDetails";
import ScrollToTop from "./components/ScrollToTop";
const CityList = React.lazy(() => import("./pages/doctor/CityList"));
import Error404 from "./pages/common/Error404";
import ComplaintPage from "./pages/doctor/ComplaintPage";
const StateReport = React.lazy(() => import("./pages/doctor/StateReport"));
import Blogs from "./pages/Blogs";
import BlogContent from "./pages/BlogContent";
import LaparoscopicSurgery from "./pages/service_pages/LaparoscopicSurgery";
import AppendixSurgery from "./pages/service_pages/AppendixSurgery";
import GallbladderSurgery from "./pages/service_pages/GallbladderSurgery";
import GeneralAbdominalSurgery from "./pages/service_pages/GeneralAbdominalSurgery";
import PilesFissureFistula from "./pages/service_pages/PilesFissureFistula";
import TraumaEmergencySurgery from "./pages/service_pages/TraumaEmergencySurgery";
import { useDispatch } from "react-redux";
const Operations = React.lazy(() => import("./clinic/Operations"));
import type { AppDispatch } from "./store/store";
import { restoreFromStorage } from "./store/authSlice";
const BlogEditor = React.lazy(() => import("./pages/BlogEditor"));
const SettingsList = React.lazy(() => import("./pages/SettingsList"));
import HerniaSurgery from "./pages/service_pages/HerniaSurgery";
const AdminComplaints = React.lazy(() => import("./pages/AdminComplaints"));
import TermsConditions from "./pages/common/TermsConditions";
import WhyChooseUs from "./pages/WhyChooseUs";
import Cookies from "./pages/Cookies";

const App: React.FC = () => {
  const { pathname } = useLocation();
  const dashboard =
    /^\/(admin-|contact-list|clinic\/|appointments|patients|statsreports|settings|cities|category|blogs-editor|testimonials)/.test(
      pathname,
    );
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(restoreFromStorage());
  }, [dispatch]);

  return (
    <>
      {!dashboard && <NavSwitcher />}
      {!dashboard && <Header />}
      <ScrollToTop />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={true}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
      <React.Suspense
        fallback={
          <div className="clinic-shell" role="status">
            Loading…
          </div>
        }
      >
        <Routes>
          <Route
            path="/clinic/:section"
            element={
              <ProtectedRoute requiredRole="admin">
                <Operations />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Home />} />
          {/* <Route path="/appointments" element={<AppointmentsList />} /> */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/raise-complaint" element={<ComplaintPage />} />
          <Route path="/faqs" element={<FAQPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUs />} />
          <Route path="/book-appointment" element={<AppointmentPage />} />
          <Route path="/our-services" element={<OurServicesPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-condition" element={<TermsConditions />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/about-us" element={<AboutUsPage />} />
          <Route
            path="/category"
            element={
              <ProtectedRoute requiredRole="admin">
                <Category />
              </ProtectedRoute>
            }
          />

          <Route path="/blog" element={<Blogs />} />
          <Route path="/blog/:id" element={<BlogContent />} />

          <Route path="/doctor-detail" element={<DoctorDetail />} />
          <Route path="/service-details" element={<ServiceDetails />} />
          <Route
            path="/service-details/laparoscopic-surgery"
            element={<LaparoscopicSurgery />}
          />
          <Route
            path="/service-details/appendix-surgery"
            element={<AppendixSurgery />}
          />
          <Route
            path="/service-details/gallbladder-surgery"
            element={<GallbladderSurgery />}
          />
          <Route
            path="/service-details/abdominal-surgery"
            element={<GeneralAbdominalSurgery />}
          />
          <Route
            path="/service-details/hernia-surgery"
            element={<HerniaSurgery />}
          />
          <Route
            path="/service-details/piles-fissure-fistula"
            element={<PilesFissureFistula />}
          />
          <Route
            path="/service-details/trauma-emergency-surgery"
            element={<TraumaEmergencySurgery />}
          />

          <Route path="/*" element={<Error404 />} />
          {/* Protected routes */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/contact-list"
            element={
              <ProtectedRoute requiredRole="admin">
                <ContactList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/appointments"
            element={
              <ProtectedRoute requiredRole="admin">
                <AppointmentsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statsreports"
            element={
              <ProtectedRoute requiredRole="admin">
                <StateReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/testimonials"
            element={
              <ProtectedRoute requiredRole="admin">
                <Testimonials />
              </ProtectedRoute>
            }
          />

          <Route
            path="/patients"
            element={
              <ProtectedRoute requiredRole="admin">
                <Patients />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-patient-details/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminPatientDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-faq"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminFaq />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-complaints"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminComplaints />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-team"
            element={
              <ProtectedRoute requiredRole="admin">
                <OurTeamList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-appointment-detail/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminAppointmentDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-account-settings"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminAccountSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute requiredRole="admin">
                <SettingsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/history"
            element={
              <ProtectedRoute requiredRole="admin">
                <SettingsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/create"
            element={
              <ProtectedRoute requiredRole="admin">
                <SettingsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/edit/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <SettingsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cities"
            element={
              <ProtectedRoute requiredRole="admin">
                <CityList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/blogs-editor"
            element={
              <ProtectedRoute requiredRole="admin">
                <BlogEditor />
              </ProtectedRoute>
            }
          />

          <Route path="/our-team" element={<OurTeamPage />} />
        </Routes>
      </React.Suspense>

      {!dashboard && <Footer />}
    </>
  );
};

export default App;
