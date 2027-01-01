import { useState } from "react";
import TestimonialList from "./doctor/TestimonialList";
import CreateTestimonials from "./CreateTestimonial";

interface TestimonialData {
  testimonial_Id: number;
  is_active: number;
  rating: number;
  author_name: string;
  author_image: string;
  author_designation: string;
  testimonial_text: string;
  created_on: string;
  updated_on: string;
}

export default function Testimonials() {
  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">("list");
  const [editItem, setEditItem] = useState<TestimonialData | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode("add");
  };

  const handleEdit = (item: TestimonialData) => {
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
        <TestimonialList
          onAddClick={handleAdd}
          onEditClick={handleEdit}
        ></TestimonialList>
      )}
      {viewMode === "add" && <CreateTestimonials onBack={handleBackToList} />}
      {viewMode === "edit" && editItem && (
        <CreateTestimonials
          onBack={handleBackToList}
          initialValues={editItem}
        />
      )}
    </>
  );
}
