import React, { useState } from "react";
import FaqHistory from "../components/FaqHistory";
import CreateEditFaq from "../components/CreateEditFaq";

const AdminFaq: React.FC = () => {
  const [view, setView] = useState("history");
  const [currentFaq, setCurrentFaq] = useState<
    import("../components/FaqHistory").Faq | null
  >(null);

  const handleCreate = () => {
    setView("create");
    setCurrentFaq(null);
  };

  const handleEdit = (faq: import("../components/FaqHistory").Faq) => {
    setView("edit");
    setCurrentFaq(faq);
  };

  const handleBack = () => {
    setView("history");
    setCurrentFaq(null);
  };

  return (
    <>
      {view === "history" && (
        <FaqHistory onCreate={handleCreate} onEdit={handleEdit} />
      )}
      {(view === "create" || view === "edit") && (
        <CreateEditFaq mode={view} faq={currentFaq} onBack={handleBack} />
      )}
    </>
  );
};

export default AdminFaq;
