import DOMPurify from "dompurify";
import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstace";

interface BlogDetailsModalProps {
  onClose: () => void;
  blogId: string | number | null | undefined;
}

interface BlogData {
  blogid: number;
  isactive: number;
  title: string;
  blogtext: string;
  author: string;
  blog_img: string;
  tags: string;
  category_name: string;
  created_on: string;
  updated_on: string;
}

const BlogDetailsModal: React.FC<BlogDetailsModalProps> = ({
  onClose,
  blogId,
}) => {
  const [blogDetails, setBlogDetails] = useState<BlogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseURL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchDetails = async () => {
      if (!blogId) return;

      setLoading(true);
      setError("");

      try {
        const res = await axiosInstance.get(`/blogs/blog/${blogId}`);
        setBlogDetails(res.data || null);
      } catch (err) {
        console.error(err);
        setError("Failed to load blog details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [blogId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/50">
        <i className="fas fa-spinner fa-spin text-4xl text-green-700 mb-4"></i>
        <p className="text-xl text-green-800">Loading blog details...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-3xl max-h-[90vh] flex flex-col relative">

        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">
            {blogDetails?.title || "Blog Details"}
          </h2>
          <button
            onClick={onClose}
            className="text-xl text-gray-600 hover:text-red-500"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {error ? (
            <p className="text-red-600 text-center">{error}</p>
          ) : blogDetails ? (
            <>
              {/* Blog Image */}
              <img
                src={baseURL + blogDetails.blog_img}
                alt="Blog"
                className="w-full h-56 object-cover rounded-lg border mb-4"
              />

              {/* Meta Info */}
              <div className="mb-4 space-y-1">
                <p className="text-sm"><b>Author:</b> {blogDetails.author}</p>
                <p className="text-sm"><b>Category:</b> {blogDetails.category_name}</p>
                <p className="text-sm"><b>Tags:</b> {blogDetails.tags}</p>
                <p className="text-xs text-gray-500">
                  <b>Created:</b> {blogDetails.created_on}
                </p>
                <p className="text-xs text-gray-500">
                  <b>Updated:</b> {blogDetails.updated_on}
                </p>
              </div>

              {/* Blog Content */}
              <div
                className="prose max-w-none text-gray-800"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(blogDetails.blogtext, {USE_PROFILES:{html:true}, FORBID_TAGS:["style","form","input","img"], FORBID_ATTR:["style"]}),
                }}
              />
            </>
          ) : (
            <p>No blog details available.</p>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-red-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default BlogDetailsModal;
