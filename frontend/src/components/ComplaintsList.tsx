import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";
import ConfirmationModal from "../pages/ConfirmationModal";

interface ComplaintData {
  complainid: number;
  name: string;
  email: string;
  mobile: string;
  complaintType: string;
  subject: string;
  message: string;
  status: string;
  created_on: string;
}
interface ComplaintListProps {
  onAddClick: () => void;
  onEditClick: (item: ComplaintData) => void;
}

const ComplaintsList = ({ onAddClick, onEditClick }: ComplaintListProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState<ComplaintData[]>([]);
  const [showPopup, setShowPopup] = useState<number | null>(null);

  async function fetchComaplints() {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/complains/getcomplaints");
      setItems(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load Complaints.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchComaplints();
  }, []);

  async function handleUpdateStatus(cid: number, status: string) {
    try {
      const token = sessionStorage.getItem("token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["x-access-token"] = token;
      await axiosInstance.put(
        `/complains/status/${cid}`,
        { status },
        { headers },
      );
      fetchComaplints();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(cid: number) {
    try {
      await axiosInstance.put(`complains/delete/${cid}`);
      fetchComaplints();
      setShowPopup(null);
    } catch (err) {
      console.error(err);
    }
  }
  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <h1>Complaints</h1>
        <div className="flex gap-3">
          <button
            onClick={() => onAddClick()}
            className="bg-blue-400 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition duration-200 ease-in-out"
          >
            + Add Complaint
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table
          data-records=""
          className="min-w-full text-sm text-left border rounded-xl"
        >
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Complaint Id</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created on</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{" "}
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400">
                  No Complaints found.
                </td>
              </tr>
            ) : (
              items.map((complaint) => (
                <tr
                  key={complaint.complainid}
                  className="border-t hover:bg-gray-50"
                >
                  <td data-label="ID" className="px-4 py-3 text-green-600">
                    {complaint.complainid || ""}
                  </td>
                  <td data-label="Name" className="px-4 py-3 text-green-600">
                    {complaint.name || ""}
                  </td>
                  <td data-label="Email" className="px-4 py-3 text-green-600">
                    {complaint.email || "'"}
                  </td>
                  <td data-label="Mobile" className="px-4 py-3 text-green-600">
                    {complaint.mobile || ""}
                  </td>
                  <td data-label="Message" className="px-4 py-3 text-green-600">
                    {complaint.message || ""}
                  </td>
                  <td data-label="Status" className="px-4 py-3 text-green-600">
                    {complaint.status || ""}
                  </td>
                  <td data-label="Created" className="px-4 py-3 text-green-600">
                    {complaint.created_on.split("T")[0]}
                  </td>
                  <td
                    data-label="Actions"
                    className="px-4 py-3 flex items-center gap-2 justify-center"
                  >
                    <button
                      className="bg-blue-300 flex items-center justify-center !rounded-[9999px] w-[65px]"
                      onClick={() => onEditClick(complaint)}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-red-400 flex items-center justify-center !rounded-[9999px] w-[65px]"
                      onClick={() => {
                        setShowPopup(complaint.complainid);
                      }}
                    >
                      Delete
                    </button>
                    <select
                      value={complaint.status}
                      onChange={(e) =>
                        handleUpdateStatus(complaint.complainid, e.target.value)
                      }
                      className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In-Progress">In-Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={async () => {
          if (showPopup) {
            await handleDelete(showPopup);
          }
        }}
        title="Confirm Delete"
        message="Are you sure you want to delete this Complaint?"
      />
    </div>
  );
};

export default ComplaintsList;
