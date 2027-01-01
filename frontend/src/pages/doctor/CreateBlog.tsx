import {isAxiosError} from "axios";
import * as Yup from "yup";
import { toast } from "react-toastify";
import {
  ErrorMessage,
  Field,
  Form,
  Formik,
  type FormikHelpers,
} from "formik";
import axiosInstance from "../../utils/axiosInstace";
import JoditEditorComponent from "../../components/shared/JoditComponent";

interface CreateBlogsProps {
  onBack: () => void;
  initialValues?: BlogData;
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

const BlogValidation = (isEdit: boolean) =>
  Yup.object().shape({
    title: Yup.string().required("Title is required"),
    author: Yup.string().required("Author is required"),
    category_name: Yup.string().required("Category is required"),
    blogtext: Yup.string().required("Blog text is required"),
    tags: Yup.string().required("Tags are required"),
    blog_img: Yup.mixed()
      .nullable()
      .when([], () =>
        isEdit
          ? Yup.mixed().nullable()
          : Yup.mixed().required("Blog image is required")
      )
      .test(
        "fileType",
        "Only image files allowed",
        (v) => !v || v instanceof File
      ),
  });

export default function CreateBlogs({ onBack, initialValues }: CreateBlogsProps) {
  const isEdit = Boolean(initialValues);

  const formInitial = initialValues
    ? {
        blogid: initialValues.blogid,
        isactive: initialValues.isactive,
        title: initialValues.title || "",
        blogtext: initialValues.blogtext || "",
        author: initialValues.author || "",
        blog_img: null as File | null,
        tags: initialValues.tags || "",
        category_name: initialValues.category_name || "",
        created_on: initialValues.created_on || "",
        updated_on: initialValues.updated_on || "",
      }
    : {
        blogid: 0,
        isactive: 1,
        title: "",
        blogtext: "",
        author: "",
        blog_img: null as File | null,
        tags: "",
        category_name: "",
        created_on: "",
        updated_on: "",
      };

  const handleSubmit = async (
    values: typeof formInitial,
    { setSubmitting, setStatus }: FormikHelpers<typeof formInitial>
  ) => {
    const data = new FormData();

    data.append("title", values.title);
    data.append("author", values.author);
    data.append("blogtext", values.blogtext);
    data.append("tags", values.tags);
    data.append("category_name", values.category_name);
    data.append("isactive", values.isactive.toString());

    // Handle image logic
    if (values.blog_img) {
      data.append("blog_img", values.blog_img);
    } else if (initialValues) {
      data.append("blog_img", initialValues.blog_img || "");
    }

    try {
      const token = sessionStorage.getItem("token");

      const headers: Record<string, string> = {
        "Content-Type": "multipart/form-data",
      };
      if (token) headers["x-access-token"] = token;

      if (isEdit) {
        await axiosInstance.put(`blogs/blog/${initialValues?.blogid}`, data, {
          headers,
        });
        toast.success("Blog updated successfully");
      } else {
        await axiosInstance.post(`blogs/addblog`, data, { headers });
        toast.success("Blog created successfully");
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

  return (
    <div className="admin-panel admin-form">
      <div className="admin-toolbar">
        <h2 className="text-2xl font-bold">
          {isEdit ? "Edit Blog" : "Create Blog"}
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
        validationSchema={BlogValidation(isEdit)}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ setFieldValue, isSubmitting, status }) => (
          <Form className="grid grid-cols-1 gap-6">
            {/* Title */}
            <div className="flex flex-col">
              <label className="font-medium">
                Title <span className="text-red-500">*</span>
              </label>
              <Field
                name="title"
                type="text"
                className="mt-1 p-2 border rounded"
              />
              <ErrorMessage
                name="title"
                component="div"
                className="text-red-500 text-xs"
              />
            </div>

            {/* Author */}
            <div className="flex flex-col">
              <label className="font-medium">
                Author <span className="text-red-500">*</span>
              </label>
              <Field
                name="author"
                type="text"
                className="mt-1 p-2 border rounded"
              />
              <ErrorMessage
                name="author"
                component="div"
                className="text-red-500 text-xs"
              />
            </div>

            {/* Category */}
            <div className="flex flex-col">
              <label className="font-medium">
                Category <span className="text-red-500">*</span>
              </label>
              <Field
                name="category_name"
                type="text"
                className="mt-1 p-2 border rounded"
              />
              <ErrorMessage
                name="category_name"
                component="div"
                className="text-red-500 text-xs"
              />
            </div>

            {/* Tags */}
            <div className="flex flex-col">
              <label className="font-medium">
                Tags <span className="text-red-500">*</span>
              </label>
              <Field
                name="tags"
                type="text"
                className="mt-1 p-2 border rounded"
              />
              <ErrorMessage
                name="tags"
                component="div"
                className="text-red-500 text-xs"
              />
            </div>

            {/* Blog Text */}
            <div className="flex flex-col">
              <label className="font-medium">
                Blog Text <span className="text-red-500">*</span>
              </label>
              <Field
                name="blogtext"
                className="form-control"
                component={JoditEditorComponent}
                type="text"
              />
              <ErrorMessage
                name="blogtext"
                component="div"
                className="text-danger"
              />
            </div>

            {/* Image */}
            <div className="flex flex-col">
              <label className="font-medium">
                Blog Image {!isEdit && <span className="text-red-500">*</span>}
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFieldValue("blog_img", e.target.files?.[0] || null)
                }
                className="mt-1 p-2 border rounded"
              />

              <ErrorMessage
                name="blog_img"
                component="div"
                className="text-red-500 text-xs"
              />

              {isEdit && initialValues?.blog_img && (
                <img
                  src={initialValues.blog_img}
                  alt="Current"
                  className="w-32 mt-2 rounded"
                />
              )}
            </div>

            {status && <div className="text-red-500 text-sm">{status}</div>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              {isSubmitting
                ? "Saving..."
                : isEdit
                ? "Update Blog"
                : "Create Blog"}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
