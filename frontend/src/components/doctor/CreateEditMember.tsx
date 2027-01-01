import axios from "../../utils/axiosInstace";
import { useState, useEffect } from "react";

const CreateEditMember = ({ mode, member, onBack }: {mode:string;member:(import("../../utils").Member & Partial<Record<"description"|"linkedin"|"portfolio"|"twitter"|"sequence",string>>) | null;onBack:()=>void}) => {
  const [form, setForm] = useState({
    name: "",
    designation: "",
    department: "",
    image: "",
    description: "",
    linkedin: "",
    portfolio: "",
    twitter: "",
    sequence: "",
  });
  const [imageFile, setImageFile] = useState<File|null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (mode === "edit" && member) {
      setForm({
        ...member,
        name: member.name || "",
        designation: member.designation || "",
        department: member.department || "",
        image: member.image || "",
        description: member.description || "",
        linkedin: member.linkedin || "",
        portfolio: member.portfolio || "",
        twitter: member.twitter || "",
        sequence: member.sequence || "",
      });
      if (member.image) {
        setPreview(`${member.image}`);
      }
    }
  }, [mode, member]);

  const handleChange = (e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      formData.append(key, form[key as keyof typeof form]);
    });

    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (mode === "create") {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}ourteam/addteammate`,
        formData
      );
    } else {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}ourteam/updateteammate/${
          member?.id
        }`,
        formData
      );
    }
    onBack();
  };

  return (
    <div
      className="admin-panel admin-form"
    >
      <div className="admin-form-body">
        <div className="admin-toolbar">
          <h2 className="text-2xl font-bold text-gray-800">
            {mode === "create" ? "Create Appointment" : "Edit Appointment"}
          </h2>
          <button
            className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm font-medium text-gray-700"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6 w-full pt-4">
          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter name"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Designation</label>
            <input
              name="designation"
              value={form.designation}
              onChange={handleChange}
              placeholder="Enter designation"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Department</label>
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="Enter department"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Description</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter description"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">LinkedIn</label>
            <input
              name="linkedin"
              value={form.linkedin}
              onChange={handleChange}
              placeholder="Enter LinkedIn"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Twitter</label>
            <input
              name="twitter"
              value={form.twitter}
              onChange={handleChange}
              placeholder="Enter twitter"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Portfolio</label>
            <input
              name="portfolio"
              value={form.portfolio}
              onChange={handleChange}
              placeholder="Enter portfolio"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Sequence</label>
            <input
              name="sequence"
              value={form.sequence}
              onChange={handleChange}
              placeholder="Enter sequence"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>

          {/* Image Upload */}
          {/* <div className="mb-3">
            <label className="block mb-2 text-gray-700">Profile Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 w-32 h-32 object-cover rounded-full border border-gray-300"
              />
            )}
          </div> */}

          <div className="mb-3">
            <label className="block mb-2 text-gray-700">Profile Image</label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
            />

            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  marginTop: "12px",
                  border: "2px solid #d1d5db",
                }}
              />
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 justify-center pt-4">
            <button type="submit" className="common_btn">
              {mode === "create" ? "Create" : "Update"} Teammate
            </button>
            <button
              type="button"
              onClick={onBack}
              className="bg-gray-100 hover:bg-gray-200 px-7 py-3 text-gray-700 font-bold border border-gray-300 shadow"
              style={{ borderRadius: "50px", width: "24%" }}
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditMember;
