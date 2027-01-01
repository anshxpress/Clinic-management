import { useState } from "react";
import BlogList from "./doctor/BlogList";
import CreateBlogs from "./doctor/CreateBlog";

export default function BlogEditor() {
  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">("list");
  const [editItem, setEditItem] = useState<NonNullable<React.ComponentProps<typeof CreateBlogs>["initialValues"]> | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode("add");
  };

  const handleEdit = (item: NonNullable<React.ComponentProps<typeof CreateBlogs>["initialValues"]>) => {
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
        <BlogList onAddClick={handleAdd} onEditClick={handleEdit}></BlogList>
      )}
      {viewMode === "add" && <CreateBlogs onBack={handleBackToList} />}
      {viewMode === "edit" && editItem && (
        <CreateBlogs onBack={handleBackToList} initialValues={editItem} />
      )}
    </>
  );
}
