import {isAxiosError} from "axios";
import * as Yup from "yup";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInstace";
import { ErrorMessage, Field, Form, Formik, type FormikHelpers } from "formik";
import { useEffect, useState } from "react";

interface CreateTestimonialProps {
  onBack: () => void;
  initialValues?: TestimonialData;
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


const getValidationSchema = (isEdit: boolean) =>
  Yup.object().shape({
    author_name: Yup.string().required("Author name is required"),
    author_designation: Yup.string().required("Author designation is required"),
    testimonial_text: Yup.string().required("Testimonial is required"),
    rating: Yup.number().positive(),
    author_image: Yup.mixed()
      .nullable()
      .when([], () =>
        isEdit
          ? Yup.mixed().nullable()
          : Yup.mixed().required("Author image is required")
      )
      .test(
        "fileType",
        "Only image files allowed",
        (v) => !v || v instanceof File
      ),
  });

export default function CreateTestimonials({
  onBack,
  initialValues,
}: CreateTestimonialProps) {
  const [ratinng, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);

  function handleClick(index: number) {
    setRating(index);
  }

  useEffect(()=>{
    setRating(initialValues?.rating || 0);
  }, [initialValues?.rating]);

  const isEdit = Boolean(initialValues);
  const formInitial = initialValues
    ? {
        author_name: initialValues.author_name || "",
        author_designation: initialValues.author_designation || "",
        testimonial_text: initialValues.testimonial_text || "",
        rating: initialValues.rating || 0,
        author_image: null as File | null,
      }
    : {
        author_name: "",
        author_designation: "",
        testimonial_text: "",
        rating: 0,
        author_image: null as File | null,
      };
  const handleSubmit = async (
    values: typeof formInitial,
    { setSubmitting, setStatus }: FormikHelpers<typeof formInitial>
  ) => {
    const data = new FormData();
    console.log(values);
    data.append("author_name", values.author_name);
    data.append("author_designation", values.author_designation);
    data.append("testimonial_text", values.testimonial_text);
    data.append("rating", values.rating.toString());

    if (values.author_image) {
      data.append("author_image", values.author_image);
    } else if (initialValues) {
      // if editing and user didn't provide a new file, optionally send existing path
      data.append("author_image", initialValues.author_image || "");
    }

    try {
      const token = sessionStorage.getItem("token");
      // const baseURL = import.meta.env.VITE_API_BASE_URL;
      const headers: Record<string, string> = {
        "Content-Type": "multipart/form-data",
      };
      if (token) headers["x-access-token"] = token;
      if (isEdit) {
        await axiosInstance.put(`testimonials/update/${initialValues!.testimonial_Id}`, data, {
          headers,
        });
        toast.success("Testimonial updated successfully", {
          position: "top-right",
        });
      } else {
        await axiosInstance.post(`testimonials/add`, data, {
          headers,
        });
        toast.success("Testimonial added successfully", {
          position: "top-right",
        });
      }
      onBack();
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      console.error(err);
      setStatus(err.response?.data?.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  const maxStars = 5;

  return (
    <div className="admin-panel admin-form">
      <div className="admin-toolbar">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? "Edit Testimonial" : "Create Testimonial"}
        </h2>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm"
        >
          ← Back
        </button>
      </div>

      <Formik
        initialValues={formInitial}
        validationSchema={getValidationSchema(isEdit)}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ setFieldValue, isSubmitting, values, status }) => (
          <Form className="grid grid-cols-1 gap-6">
            {/* Title */}
            <div className="flex flex-col">
              <label className="font-medium">
                Author Name<span className="text-red-500">*</span>
              </label>
              <Field
                name="author_name"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage
                name="author_name"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            <div className="flex flex-col">
              <label className="font-medium">
                Author Designation<span className="text-red-500">*</span>
              </label>
              <Field
                name="author_designation"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage
                name="author_designation"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Star rating */}
            <div className="flex space-x-1 text-2xl cursor-pointer">
              {Array.from({ length: maxStars }).map((_, index) => {
                const starValue = index + 1;
                return (
                  <i
                    key={index}
                    className={`fas fa-star ${
                      starValue <= (hoverRating || ratinng)
                        ? "text-yellow-400"
                        : "text-gray-300"
                    } transition-colors duration-200`}
                    aria-hidden="true"
                    onClick={() => {
                      setFieldValue("rating", starValue);
                      handleClick(starValue)
                    }}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                  />
                );
              })}
            </div>

            {/* Testimonial */}
            <div className="flex flex-col">
              <label className="font-medium">
                Testimonial<span className="text-red-500">*</span>
              </label>
              <Field
                as="textarea"
                name="testimonial_text"
                rows={8}
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300 resize-y"
              />
              <ErrorMessage
                name="testimonial_text"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Blog Image Upload */}
            <div className="flex flex-col">
              <label className="font-medium">
                Blog Image{" "}
                {isEdit ? (
                  "(leave blank to keep existing)"
                ) : (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFieldValue("author_image", e.currentTarget.files?.[0] || null)
                }
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage
                name="author_image"
                component="div"
                className="text-red-500 text-xs mt-1"
              />

              {values.author_image && (
                <img
                  src={URL.createObjectURL(values.author_image)}
                  alt="Preview"
                  className="mt-2 w-32 h-32 object-cover rounded-md border"
                />
              )}

              {!values.author_image &&
                isEdit &&
                initialValues?.author_image && (
                  <div className="mt-2">
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${
                        initialValues.author_image
                      }`}
                      alt="Existing"
                      className="w-32 h-32 object-cover rounded-md border"
                    />
                  </div>
                )}
            </div>

            {/* Submit Error & Button */}
            <div className="text-right">
              {status && (
                <div className="text-red-500 text-sm mb-2">{status}</div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-400 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-md transition"
              >
                {isSubmitting
                  ? isEdit
                    ? "Updating..."
                    : "Saving..."
                  : isEdit
                  ? "Update Testimonial"
                  : "Save Testimonial"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
