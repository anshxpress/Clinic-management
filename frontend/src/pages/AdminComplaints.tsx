import { useState } from "react";
import ComplaintsList from "../components/ComplaintsList";
import CreateComplaint from "../components/CreateComplaint";

interface ComplaintData {
  complainid: number;
  name: string;
  email: string;
  mobile: string;
  complaintType: string;
  subject: string;
  message: string;
  status: string;
}

const AdminComplaints = () => {
  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">("list");
  const [editItem, setEditItem] = useState<ComplaintData | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode("add");
  };

  const handleEdit = (item: ComplaintData) => {
    setEditItem(item);
    setViewMode("edit");
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode("list");
  };
  return (
    <>
      {viewMode === "list" && (
        <ComplaintsList
          onAddClick={handleAdd}
          onEditClick={handleEdit}
        ></ComplaintsList>
      )}
      {viewMode === "add" && <CreateComplaint onBack={handleBackToList} />}
      {viewMode === "edit" && editItem && (
        <CreateComplaint onBack={handleBackToList} initialValues={editItem} />
      )}
    </>
  );
};

export default AdminComplaints;
