import React, { useState, useEffect } from 'react';
import axiosInstance from '../utils/axiosInstace';

const CreateEditfaq:React.FC<{ mode: string; faq: {question:string;answer:string;type:string;faq_id:number}|null; onBack: () => void }> = ({ mode, faq, onBack }) => {
  const [form, setForm] = useState({
    question: '',
    answer: '',
    type: '',
  });

  useEffect(() => {
    if (mode === 'edit' && faq) {
      setForm({
        question: faq.question,
        answer: faq.answer,
        type: faq.type,
       });
    }
  }, [mode, faq]);

  const handleChange = (e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    const formData = { ...form };
    if (mode === 'create') {
      await axiosInstance.post(`faq/add`,
        formData
      );
    } else if(faq) {
      await axiosInstance.put(`faq/update/${faq.faq_id}`,
        formData
      );
    }
    onBack();
  };

  return (
    <div className="admin-panel admin-form">
      <div className="admin-form-body">
        <div className="admin-toolbar">
          <h2 className="text-2xl font-bold text-gray-800">
            {mode === "create" ? "Create faq" : "Edit faq"}
          </h2>
          <button
            className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm font-medium text-gray-700"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6 w-full pt-4">
          {/* question */}
          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Question</label>
            <input
              name="question"
              value={form.question}
              onChange={handleChange}
              placeholder="Enter question"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>
          {/* question */}
          <div className="mb-3">
            <label className="block mb-2 text-gray-700 ">Answer</label>
            <input
              name="answer"
              value={form.answer}
              onChange={handleChange}
              placeholder="Enter answer"
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            />
          </div>
          {/* Type */}
          <div className="mb-3">
            <label className="block mb-2 text-gray-700">Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
              required
            >
              <option value="">Select type</option>
              <option value="admin">Admin</option>
              <option value="reception">Reception</option>
              <option value="patient">Patient</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 justify-center pt-4">
            <button type="submit" className="common_btn">
              {mode === "create" ? "Create" : "Update"} faq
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

export default CreateEditfaq;