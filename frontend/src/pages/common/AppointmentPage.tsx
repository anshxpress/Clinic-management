import React from 'react'
import Breadcrumb from '../../components/Breadcrumb';
import BookAppointment from '../../components/BookAppointment';

const AppointmentPage: React.FC = () => {
  return (
        <>
    <Breadcrumb
      title="Appointment"
      items={[{ label: "Home", link: "/" }, { label: "Appointment" }]}
      />
    <BookAppointment/>
      </>
  );
}

export default AppointmentPage