import { useState,useEffect } from 'react';
import { FaPlus } from "react-icons/fa";
import React from 'react'
import axios from "../utils/axiosInstace";

export type Faq={faq_id:number;question:string;answer:string;type:string};
const FaqHistory:React.FC<{onCreate:()=>void;onEdit:(faq:Faq)=>void}> = ({onCreate, onEdit}) => {
  const [faq, Setfaq] = useState<Faq[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<number|null>(null);
  const fetchingfaq = async () => {
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}faq/all`
    );
    const response = await res.data;
    Setfaq(response);
  };
  useEffect(() => {
    fetchingfaq();
  }, []);
  const handleDelete = (id:number) => {
    setToDeleteId(id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}faq/delete/${toDeleteId}`,
    );
    Setfaq(
      faq.filter((item) => item.faq_id !== toDeleteId)
    );
    setShowModal(false);
    setToDeleteId(null);
  };

  return (
    <div className="admin-panel">
      <div className="dashboard_content">
        <div className="admin-toolbar">
          <h1>FAQs</h1>
          <button onClick={onCreate} className="common_btn h-10 gap-2 flex justify-center items-center"><FaPlus /> faq</button>
        </div>  
        <div className="admin-list">
          <div className="table-responsive">
            <table data-records="" className="table">
              <tbody>
                <tr>
                  <th>SN</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Type</th>
                  <th>Action</th>
                </tr>
                {faq.map((data, index) => (
                  <tr className="tabile_row" key={data.faq_id}>
                    <td data-label="No." className="sn">
                      <p>{index + 1}</p>
                    </td>
                    <td data-label="Question" className="question">
                      <p>{data.question}</p>
                    </td>
                    <td data-label="Answer" className="answer">
                      <p>
                        {data.answer}
                      </p>
                    </td>
                    <td data-label="Type" className="type">
                      <p>{data.type}</p>
                    </td>
                    <td data-label="Actions" >
                      <button
                          onClick={() => onEdit(data)}
                          style={{ borderRadius: "9999px"}}
                          className="bg-blue-300 mb-2 flex items-center justify-center w-[65px]"
                        >
                          Edit
                      </button>


                      <button onClick={() => handleDelete(data.faq_id)} className='bg-red-400  w-16' style={{ borderRadius: "9999px"}}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
}

export default FaqHistory