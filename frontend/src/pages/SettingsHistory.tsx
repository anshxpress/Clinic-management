import {useCallback} from "react";
import type {Setting} from "./SettingsForm";
import React, { useEffect, useState } from "react";
import axios from "../utils/axiosInstace";
import { toast } from "react-toastify";
import { FaPlus } from "react-icons/fa";

const SettingsHistory: React.FC<{onCreate:()=>void;onEdit:(s:Setting)=>void}> = ({ onCreate, onEdit }) => {
  const api = import.meta.env.VITE_API_BASE_URL;
  const [settings, setSettings] = useState<Setting[]>([]);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await axios.get(`${api}settings/allsettings`);
      setSettings(res.data);
    } catch {
      toast.error("Failed to load settings");
    }
  },[api]);

  const handleDelete = async () => {
    if (!confirmId) return;

    try {
      await axios.delete(`${api}settings/removesetting/${confirmId}`);
      toast.success("Setting deleted");
      fetchSettings();
    } catch {
      toast.error("Delete failed");
    } finally {
      setConfirmId(null);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        {/* Header */}
        <div className="admin-toolbar">
          <h1>Settings</h1>

          <button
            onClick={onCreate}
            className="common_btn h-10 gap-2 flex justify-center items-center w-full sm:w-auto"
          >
            <FaPlus /> Add Setting
          </button>
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block table-responsive">
          <table className="table border w-full">
            <tbody>
              <tr>
                <th className="text-center py-4">ID</th>
                <th className="py-4">Name</th>
                <th className="py-4">Value</th>
                <th className="py-4">Status</th>
                <th className="py-4">Action</th>
              </tr>

              {settings.length > 0 ? (
                settings.map((data) => (
                  <tr key={data.setting_id}>
                    <td className="text-center">{data.setting_id}</td>

                    <td>{data.setting_name}</td>

                    <td className="break-all">{data.setting_value}</td>

                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-sm text-white ${
                          data.isactive === 1 ? "bg-green-500" : "bg-gray-400"
                        }`}
                      >
                        {data.isactive === 1 ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="flex gap-2">
                      <button
                        onClick={() => onEdit(data)}
                        className="bg-blue-400 text-white px-3 py-1 rounded-full"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => setConfirmId(data.setting_id)}
                        className="bg-red-500 text-white px-3 py-1 rounded-full"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-400">
                    No settings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARD VIEW */}
        <div className="md:hidden space-y-4">
          {settings.length > 0 ? (
            settings.map((data) => (
              <div
                key={data.setting_id}
                className="border rounded-lg p-4 shadow-sm"
              >
                <p>
                  <strong>ID:</strong> {data.setting_id}
                </p>

                <p>
                  <strong>Name:</strong> {data.setting_name}
                </p>

                <p className="break-all">
                  <strong>Value:</strong> {data.setting_value}
                </p>

                <p className="my-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm text-white ${
                      data.isactive === 1 ? "bg-green-500" : "bg-gray-400"
                    }`}
                  >
                    {data.isactive === 1 ? "Active" : "Inactive"}
                  </span>
                </p>

                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => onEdit(data)}
                    className="flex-1 bg-blue-400 text-white py-2 rounded-md"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => setConfirmId(data.setting_id)}
                    className="flex-1 bg-red-500 text-white py-2 rounded-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-400 py-6">No settings found.</p>
          )}
        </div>
      </div>

      {/* DELETE CONFIRM MODAL */}
      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-[400px] rounded-lg bg-white shadow-lg">
            {/* Header */}
            <div className="flex items-center justify-between rounded-t-lg border-b border-gray-300 bg-green-200 px-4 py-2">
              <h4 className="text-sm font-semibold text-gray-800">
                Confirmation
              </h4>
              <button
                onClick={() => setConfirmId(null)}
                className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 hover:text-gray-900 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="px-4 py-3">
              <p className="text-sm font-medium text-gray-900">
                Delete setting?
              </p>
              <p className="mt-1 text-xs text-gray-600">
                This action will permanently delete this setting.
              </p>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 rounded-b-lg border-t border-gray-200 bg-gray-50 px-4 py-2">
              <button
                onClick={() => setConfirmId(null)}
                className="rounded border border-gray-300 bg-white px-4 py-1 text-sm text-gray-700 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded bg-red-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsHistory;
