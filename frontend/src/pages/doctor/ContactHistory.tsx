import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstace";
import { toast } from "react-toastify";
import { FaPlus } from "react-icons/fa";
import LoadingSpinner from "../../pages/common/LoadingSpinner";

import { MdDeleteForever } from "react-icons/md";

import { FiEdit } from "react-icons/fi";
export interface Contact {
  contactid: number;
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  isactive: number;
  userid: number;
}
interface ContactHistoryProps {
  onCreate: () => void;
  onEdit: (contact: Contact) => void;
}

const ContactHistory: React.FC<ContactHistoryProps> = ({
  onCreate,
  onEdit,
}) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<number | null>(null);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("contact/getcontacts");
      setContacts(res.data);
    } catch (err) {
      toast.error("Failed to fetch contacts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);
  const handleDelete = (id: number) => {
    setToDeleteId(id);
    setShowModal(true);
  };
  const confirmDelete = async () => {
    // if (!window.confirm("Are you sure you want to delete this contact?")) return;
    // setShowModal(true);

    try {
      await axiosInstance.delete(`contact/deletecontact/${toDeleteId}`);
      toast.success("Contact deleted");
      setShowModal(false);
      fetchContacts();
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleStatusChange = async (contactid: number, isactive: number) => {
    try {
      await axiosInstance.put(`contact/toggleisactive/${contactid}`, {
        isactive,
      });
      toast.success("Status updated");
      fetchContacts();
    } catch {
      toast.error("Status update failed");
    }
  };

  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        <div className="admin-toolbar">
          <h1>Contact List</h1>
          <button
            onClick={onCreate}
            className="common_btn h-10 gap-2 flex items-center"
          >
            <FaPlus /> Create Contact
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="table-responsive">
            <table data-records="" className="table table-bordered">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Subject</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.length > 0 ? (
                  contacts.map((c) => (
                    <tr key={c.contactid}>
                      <td data-label="ID">{c.contactid}</td>
                      <td data-label="Name">{c.name}</td>
                      <td data-label="Email">{c.email}</td>
                      <td data-label="Mobile">{c.mobile}</td>
                      <td data-label="Subject">{c.subject}</td>
                      <td data-label="Message">{c.message}</td>

                      <td data-label="Status">
                        <select
                          value={c.isactive}
                          className="form-select"
                          onChange={(e) =>
                            handleStatusChange(
                              c.contactid,
                              Number(e.target.value),
                            )
                          }
                        >
                          <option value={1}>Pending</option>
                          <option value={2}>Received</option>
                        </select>
                      </td>

                      <td data-label="Actions" className="table-actions">
                        <button
                          aria-label="Edit contact"
                          className="text-blue-400"
                          onClick={() => onEdit(c)}
                        >
                          <FiEdit className="text-2xl" />
                        </button>
                        <button
                          aria-label="Delete contact"
                          className="text-red-500 font-semibold"
                          onClick={() => handleDelete(c.contactid)}
                        >
                          <MdDeleteForever className="text-2xl" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center">
                      No contacts found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-[400px] rounded-lg bg-white shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between rounded-t-lg border-b border-gray-300 bg-green-200 px-4 py-2">
                <h4 className="text-sm font-semibold text-gray-800">
                  Confirmation
                </h4>
                <button
                  onClick={() => setShowModal(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 hover:text-gray-900 transition"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">
                  Delete appointment?
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  This action will permanently delete the appointment record.
                </p>
              </div>

              <div className="flex justify-end gap-3 rounded-b-lg border-t border-gray-200 bg-gray-50 px-4 py-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded border border-gray-300 bg-white px-4 py-1 text-sm text-gray-700 hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="rounded bg-red-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactHistory;
