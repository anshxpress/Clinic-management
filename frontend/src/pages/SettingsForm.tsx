import React, { useState, useEffect } from "react";
import axios from "../utils/axiosInstace";
import { toast } from "react-toastify";

interface SettingsFormProps {
  mode: "create" | "edit";
  setting?: Setting|null;
  onBack?: () => void;
}

const SettingsForm: React.FC<SettingsFormProps> = ({ mode, setting, onBack }) => {
  const api = import.meta.env.VITE_API_BASE_URL;
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    setting_name: "",
    setting_value: "",
    isactive: 1,
  });

  const handleBack = () => {
    if (onBack) onBack();
    else window.history.back();
  };

  useEffect(() => {
    if (mode === "edit" && setting) {
      setForm({
        setting_name: setting.setting_name,
        setting_value: setting.setting_value,
        isactive: setting.isactive,
      });
    }
  }, [mode, setting]);

  const handleChange = (e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleStatus = () => {
    if (mode === "edit") return;
    setForm({ ...form, isactive: form.isactive === 1 ? 2 : 1 });
  };

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "edit") {
        await axios.put(`${api}settings/updatesetting`, {
          setting_id: setting?.setting_id,
          setting_name: form.setting_name,
          setting_value: form.setting_value,
        });
        toast.success("Setting updated successfully");
      } else {
        await axios.post(`${api}settings/addsetting`, form);
        toast.success("Setting created successfully");
      }
      handleBack();
    } catch {
      toast.error("Failed to save setting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel admin-form">
      <div className="admin-form-body">
        {/* Header */}
        <div className="admin-toolbar">
          <h2 className="text-lg sm:text-xl font-semibold">
            {mode === "create" ? "Add New Setting" : "Edit Setting"}
          </h2>

          <button
            className="bg-gray-100 hover:bg-gray-200 px-4 py-3 rounded-md text-sm font-medium text-gray-700 w-full sm:w-auto"
            onClick={handleBack}
          >
            ← Back
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6 w-full pt-4">
            {/* Setting Name */}
            <div>
              <label className="block mb-2 text-gray-700">
                Setting Name
              </label>
              <input
                type="text"
                className="form-control w-full"
                name="setting_name"
                value={form.setting_name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Setting Value */}
            <div>
              <label className="block mb-2 text-gray-700">
                Setting Value
              </label>
              <input
                type="text"
                className="form-control w-full"
                name="setting_value"
                value={form.setting_value}
                onChange={handleChange}
                required
              />
            </div>

            {/* Status */}
            <div>
              <label className="block mb-2 text-gray-700">
                Status
              </label>

              {mode === "create" ? (
                <div className="form-check form-switch fs-5">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={form.isactive === 1}
                    onChange={toggleStatus}
                  />
                  <label className="form-check-label">
                    {form.isactive === 1 ? "Active" : "Inactive"}
                  </label>
                </div>
              ) : (
                <div className="bg-info text-white text-sm p-3 rounded-md text-center max-w-full break-words">
                  Status cannot be changed while editing (backend restricted)
                </div>

              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row mt-4 gap-4 justify-center pt-6">
              <button
                type="submit"
                className="common_btn w-full sm:w-auto"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : mode === "create"
                    ? "Create Setting"
                    : "Update Setting"}
              </button>

              <button
                type="button"
                className="bg-gray-100 hover:bg-gray-200 px-7 py-3 text-gray-700 font-bold
             border border-gray-300 shadow rounded-md
             w-full sm:w-[140px]"
                onClick={handleBack}
              >
                Back
              </button>

            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsForm;


export type Setting={setting_name:string;setting_value:string;isactive:number;setting_id:number};
