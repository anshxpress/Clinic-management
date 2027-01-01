import {isAxiosError} from "axios";
import * as Yup from "yup";
import axiosInstance from "../utils/axiosInstace";
import { ErrorMessage, Field, Form, Formik, type FormikHelpers } from "formik";
interface CreateComplaintProps {
  onBack: () => void;
  initialValues?: ComplaintData;
}

interface ComplaintData {
  complainid: number;
  name: string;
  email: string;
  mobile: string;
  complaintType: string;
  subject: string;
  message: string;
}

const getValidationSchema = () =>
  Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobile: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
      .required("Mobile number is required"),
    complaintType: Yup.string().required("Complaint Type is Reduired"),
    subject: Yup.string().required("Subject is reduired"),
    message: Yup.string().required("Message is requied"),
  });

const CreateComplaint = ({ onBack, initialValues }: CreateComplaintProps) => {
  const isEdit = Boolean(initialValues);

  const formInitial = initialValues
    ? {
        name: initialValues.name || "",
        email: initialValues.email || "",
        mobile: initialValues.mobile || "",
        complaintType: initialValues.complaintType || "",
        subject: initialValues.subject || "",
        message: initialValues.message || "",
      }
    : {
        name: "",
        email: "",
        mobile: "",
        complaintType: "",
        subject: "",
        message: "",
      };

  const handleSubmit = async (
    values: typeof formInitial,
    { setSubmitting, setStatus }: FormikHelpers<typeof formInitial>
  ) => {
    console.log(values)
    try {
      const token = sessionStorage.getItem("token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["x-access-token"] = token;

      if (isEdit) {
        await axiosInstance.put(`/complains/update-complaint/${initialValues?.complainid}`, values, {
          headers,
        });
      } else {
        await axiosInstance.post(`/complains/create-complaint`, values, {
          headers,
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

  return (
    <div className="admin-panel admin-form">
      <div className="admin-toolbar">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? "Edit Complaint" : "Create Complaint"}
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
        validationSchema={getValidationSchema()}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, status }) => (
          <Form className="grid grid-cols-1 gap-6">
            {/* Name */}
            <div className="flex flex-col">
              <label className="font-medium">
                Name<span className="text-red-500">*</span>
              </label>
              <Field
                name="name"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="name"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col">
              <label className="font-medium">
                Email<span className="text-red-500">*</span>
              </label>
              <Field
                name="email"
                type="email"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="email"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Mobile */}
            <div className="flex flex-col">
              <label className="font-medium">
                Mobile<span className="text-red-500">*</span>
              </label>
              <Field
                name="mobile"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="mobile"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Complaint Type */}
            <div className="flex flex-col">
              <label className="font-medium">
                complaintType<span className="text-red-500">*</span>
              </label>
              <Field
                name="complaintType"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="complaintType"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Subject */}
            <div className="flex flex-col">
              <label className="font-medium">
                Subject<span className="text-red-500">*</span>
              </label>
              <Field
                name="subject"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="subject"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>            
 

            {/* Address */}
            <div className="flex flex-col">
              <label className="font-medium">
                Message<span className="text-red-500">*</span>
              </label>
              <Field
                name="message"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="message"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

 

            {/* Status + Submit Button */}
            <div className="text-right">
              {status && (
                <div className="text-red-500 text-sm mb-2">{status}</div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-500 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-md transition"
              >
                {isSubmitting
                  ? isEdit
                    ? "Updating..."
                    : "Saving..."
                  : isEdit
                  ? "Update Complaint"
                  : "Save Complaint"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateComplaint;
