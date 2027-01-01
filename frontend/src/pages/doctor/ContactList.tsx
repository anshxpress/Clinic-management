import React, { useState } from "react";
import ContactHistory from "./ContactHistory";
import CreateEditContact from "./CreateEditContact";

type ViewMode = "history" | "create" | "edit";

const ContactList: React.FC = () => {
  const [view, setView] = useState<ViewMode>("history");
  const [currentContact, setCurrentContact] = useState<any | null>(null);

  const handleCreate = () => {
    setView("create");
    setCurrentContact(null);
  };

  const handleEdit = (contact: any) => {
    setView("edit");
    setCurrentContact(contact);
  };

  const handleBack = () => {
    setView("history");
    setCurrentContact(null);
  };

  return (
    <>
      {view === "history" && (
        <ContactHistory onCreate={handleCreate} onEdit={handleEdit} />
      )}

      {(view === "create" || view === "edit") && (
        <CreateEditContact
          mode={view}
          contact={currentContact}
          onBack={handleBack}
        />
      )}
    </>
  );
};

export default ContactList;
