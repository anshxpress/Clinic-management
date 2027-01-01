import React, { useState } from "react";
import AppointmentHistory from "../../components/doctor/AppointmentHistory";
import CreateEditAppointment from "../../components/doctor/CreateEditAppointment";

const AppointmentsList: React.FC = () => {
  const [view, setView] = useState("history");
  const [currentAppointment, setCurrentAppointment] = useState<import("../../utils").Appointment | null>(null);

  // Show create form
  const handleCreate = () => {
    setView("create");
    setCurrentAppointment(null); // no appointment for create
  };

  // Show edit form with appointment data
  const handleEdit = (appointment: import("../../utils").Appointment) => {
    setView("edit");
    setCurrentAppointment(appointment);
  };

  // Go back to history after create/edit
  const handleBack = () => {
    setView("history");
    setCurrentAppointment(null);
  };
  return (
    <>
      {view === "history" && (
        <AppointmentHistory onCreate={handleCreate} onEdit={handleEdit} />
      )}
      {(view === "create" || view === "edit") && (
        <CreateEditAppointment
          mode={view}
          appointment={currentAppointment}
          onBack={handleBack}
        />
      )}
    </>
  );
};

export default AppointmentsList;
