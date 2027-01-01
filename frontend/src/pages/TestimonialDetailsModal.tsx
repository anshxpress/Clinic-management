import {useCallback} from "react";
import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";

interface BlogDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  blogId: string | number | null | undefined;
}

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

const TestimonialDetailsModal: React.FC<BlogDetailsModalProps> = ({
  onClose,
  blogId,
}) => {
  const [blogtDetails, setBlogDetails] = useState<TestimonialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseURL = import.meta.env.VITE_API_BASE_URL;

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axiosInstance.get(`/testimonials/showtestimonial/${blogId}`);
      setBlogDetails(res.data[0]);
    } catch (err) {
      console.error(err);
      setError("Failed to load restaurant details.");
    } finally {
      setLoading(false);
    }
  },[blogId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md bg-black/50">
        <i className="fas fa-spinner fa-spin text-4xl text-green-700 mb-4"></i>
        <p className="text-xl text-green-800">Loading restaurant details...</p>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/50">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-6 relative">
          <button
            className="absolute top-3 right-3 text-gray-600 hover:text-red-500 text-xl"
            onClick={onClose}
          >
            ✕
          </button>

          {error ? (
            <p className="text-red-600 text-center">{error}</p>
          ) : blogtDetails ? (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center space-x-4">
                <img
                  src={baseURL + blogtDetails.author_image}
                  alt="Logo"
                  className="w-16 h-16 rounded-full border object-cover"
                />
                <div>
                  {/* <h2 className="text-xl font-bold">{blogtDetails.title}</h2> */}
                  <p className="text-xs text-gray-500">
                    <b>Author: </b>
                    {blogtDetails.author_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    <b>Designation: </b>
                    {blogtDetails.author_designation}
                  </p>
                  <p className="text-xs text-gray-500">
                    <b>Rating: </b>
                    {Array.from({length: blogtDetails.rating}).map((_, index)=><i className="fas fa-star" aria-hidden="true" key={index} />)}
                  </p>
                  <p className="text-xs text-gray-500">
                    <b>Testimonial ID: </b>
                    {blogtDetails.testimonial_Id}
                  </p>
                </div>
              </div>

              {/* Description */}
              {blogtDetails.testimonial_text && (
                <p className="text-sm text-gray-700">
                  <b>Content: </b>
                  {blogtDetails.testimonial_text}
                </p>
              )}
            </div>
          ) : (
            <p>No details available.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default TestimonialDetailsModal;
