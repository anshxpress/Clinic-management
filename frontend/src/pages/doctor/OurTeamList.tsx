import { useState } from "react";
import MemberHistory from "../../components/doctor/MemberHistory";
import CreateEditMember from "../../components/doctor/CreateEditMember";

const OurTeamList: React.FC = () => {
  const [view, setView] = useState("history");
  const [currentmember, setCurrentmember] = useState<
    import("../../utils").Member | null
  >(null);

  // Show create form
  const handleCreate = () => {
    setView("create");
    setCurrentmember(null);
  };

  // Show edit form with member data
  const handleEdit = (member: import("../../utils").Member) => {
    setView("edit");
    setCurrentmember(member);
  };

  // Go back to history after create/edit
  const handleBack = () => {
    setView("history");
    setCurrentmember(null);
  };
  return (
    <>
      {view === "history" && (
        <MemberHistory onCreate={handleCreate} onEdit={handleEdit} />
      )}
      {(view === "create" || view === "edit") && (
        <CreateEditMember
          mode={view}
          member={currentmember}
          onBack={handleBack}
        />
      )}
    </>
  );
};

export default OurTeamList;
