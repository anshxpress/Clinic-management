import { useState } from "react";
import CreatePatients from "./CreatePatient";
import PatientsList from "./PatientsList";

interface PatientData {
  patient_id: number;
  name: string;
  email: string;
  mobile: string;
  gender: string;
  dob: string|null;
  address: string;
  city: string;
  isActive: number;
  created_date: string;
  updated_date: string;
}

export default function Patients() {
  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">("list");
  const [editItem, setEditItem] = useState<PatientData | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode("add");
  };

  const handleEdit = (item: PatientData) => {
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
        <PatientsList
          onAddClick={handleAdd}
          onEditClick={handleEdit}
        ></PatientsList>
      )}
      {viewMode === "add" && <CreatePatients onBack={handleBackToList} />}
      {viewMode === "edit" && editItem && (
        <CreatePatients onBack={handleBackToList} initialValues={editItem} />
      )}
    </>
  );
}
