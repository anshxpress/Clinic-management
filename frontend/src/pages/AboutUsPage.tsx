import React from 'react'
import Breadcrumb from '../components/Breadcrumb'
import AboutUs from '../components/AboutUs';
import BookAppointment from '../components/BookAppointment';
import EmergencyHelpline from '../components/EmergencyHelpline';
import OurTeam from '../components/OurTeam';
import Rating from '../components/Rating';

const AboutUsPage: React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="About Us"
        items={[{ label: "Home", link: "/" }, { label: "About Us" }]}
      />
      <AboutUs />
      {/* <HowWeProcess /> */}
      <BookAppointment />
      <EmergencyHelpline />
      <OurTeam />
      <Rating />
    </>
  );
};

export default AboutUsPage