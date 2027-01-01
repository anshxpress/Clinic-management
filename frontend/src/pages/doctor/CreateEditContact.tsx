import {isAxiosError} from "axios";
import * as yup from "yup";
import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import axiosInstance from "../../utils/axiosInstace";
import { toast } from "react-toastify";
import type { Contact } from "./ContactHistory";

const validationSchema = yup.object({
  name: yup.string().required("Name is required"),
  mobile: yup.string().required("Mobile is required").matches(/^[6789]\d{9}$/, "Invalid mobile number"),
  email: yup.string().email("Invalid email").required("Email is required"),
  subject: yup.string().required("Subject is required"),
  message: yup.string().required("Message is required"),
});

interface Props {
  mode: "create" | "edit";
  contact: Contact | null;
  onBack: () => void;
}

const CreateEditContact = ({ mode, contact, onBack }: Props) => {
  const [initialValues, setInitialValues] = useState({
    name: "",
    email: "",
    mobile: "",
    subject: "",
    message: "",
    userid: 1,
    isactive: 1,
  });

  useEffect(() => {
    if (mode === "edit" && contact) {
      setInitialValues({
        name: contact.name || "",
        email: contact.email || "",
        mobile: contact.mobile || "",
        subject: contact.subject || "",
        message: contact.message || "",
        userid: contact.userid ?? 1,
        isactive: contact.isactive ?? 1,
      });
    }
  }, [mode, contact]);

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      if (mode === "create") {
        await axiosInstance.post("contact/createcontact", values);
        toast.success("Contact created successfully");
      } else if (mode === "edit" && contact) {
        await axiosInstance.put(
          `contact/updatecontact/${contact.contactid}`,
          values
        );
        toast.success("Contact updated successfully");
      }
      onBack();
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="admin-panel admin-form">
      <div className="admin-form-body">
        <div className="admin-toolbar">
          <h2 className="text-2xl font-bold text-gray-800">
            {mode === "create" ? "Create Contact" : "Edit Contact"}
          </h2>
          <button
            onClick={onBack}
            className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm font-medium text-gray-700"
          >
            ← Back
          </button>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          enableReinitialize
          onSubmit={handleSubmit}
        >
          <Form className="space-y-6 w-full pt-4">

            <div>
              <label className="block mb-2 text-gray-700">Name</label>
              <Field
                name="name"
                placeholder="Enter name"
                required
                className="form-control w-full px-4 py-3 border border-gray-300 rounded-md"
              />
              <ErrorMessage name="name" component="div" className="text-red-500 text-sm" />
            </div>

            <div>
              <label className="block mb-2 text-gray-700">Mobile</label>
              <Field
                name="mobile"
                maxLength={10}
                placeholder="Enter mobile"
                required
                className="form-control w-full px-4 py-3 border border-gray-300 rounded-md"
              />
              <ErrorMessage name="mobile" component="div" className="text-red-500 text-sm" />
            </div>

            <div>
              <label className="block mb-2 text-gray-700">Email</label>
              <Field
                name="email"
                placeholder="Enter email"
                required
                className="form-control w-full px-4 py-3 border border-gray-300 rounded-md"
              />
              <ErrorMessage name="email" component="div" className="text-red-500 text-sm" />
            </div>

            <div>
              <label className="block mb-2 text-gray-700">Subject</label>
              <Field
                name="subject" 
                required          
                className="form-control w-full px-4 py-3 border border-gray-300 rounded-md"
              />
              <ErrorMessage name="subject" component="div" className="text-red-500 text-sm" />
            </div>

            <div>
              <label className="block mb-2 text-gray-700">Message</label>
              <Field
                as="textarea"
                rows={4}
                name="message"
                placeholder="Enter message"
                required
                className="form-control w-full px-4 py-3 border border-gray-300 rounded-md"
              />
              <ErrorMessage name="message" component="div" className="text-red-500 text-sm" />
            </div>

            <div className="flex gap-4 justify-center pt-4">
              <button type="submit" className="common_btn">
                {mode === "create" ? "Create" : "Update"} Contact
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

          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default CreateEditContact;
