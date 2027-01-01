import {isAxiosError} from "axios";
import { ErrorMessage, Field, Form, Formik, type FormikHelpers } from "formik";
import * as Yup from "yup";
import axiosInstance from "../utils/axiosInstace";
import CitySearchDropdown from "../components/shared/CitySearchDropdown";

interface CreatePatientsProps {
  onBack: () => void;
  initialValues?: PatientData;
}

interface PatientData {
  patient_id: number;
  name: string;
  email: string;
  mobile: string;
  gender: string;
  dob: string | null;
  address: string;
  city: string;
  city_id?: string;
  isActive: number;
  created_date: string;
  updated_date: string;
}

const getValidationSchema = () =>
  Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email"),
    mobile: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
      .required("Mobile number is required"),
    gender: Yup.string().required("Gender is required"),
    dob: Yup.date().nullable().required("Date of birth is required"),
    address: Yup.string().required("Address is required"),
    city_id: Yup.string().nullable(),
  });

export default function CreatePatients({ onBack, initialValues }: CreatePatientsProps) {
  const isEdit = Boolean(initialValues);

  const formInitial = initialValues
    ? {
        name: initialValues.name || "",
        email: initialValues.email || "",
        mobile: initialValues.mobile || "",
        gender: initialValues.gender || "",
        dob: initialValues.dob ? dateFormatter(initialValues.dob) : "",
        address: initialValues.address || "",
        city_id: initialValues.city_id || "",
      }
    : {
        name: "",
        email: "",
        mobile: "",
        gender: "",
        dob: "",
        address: "",
        city_id: "",
      };

  const handleSubmit = async (
    values: typeof formInitial,
    { setSubmitting, setStatus }: FormikHelpers<typeof formInitial>
  ) => {
    try {
      const token = sessionStorage.getItem("token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["x-access-token"] = token;

      if (isEdit) {
        await axiosInstance.post(`/patients/update-patient/${initialValues!.patient_id}`, values, {
          headers,
        });
      } else {
        await axiosInstance.post(`/patients/create-patient`, values, {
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

  function dateFormatter(dateValue: string){
    return new Date(dateValue).toISOString().split("T")[0];
  }

  return (
    <div className="admin-panel admin-form">
      <div className="admin-toolbar">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? "Edit Patient" : "Create Patient"}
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

            {/* Gender */}
            <div className="flex flex-col">
              <label className="font-medium">
                Gender<span className="text-red-500">*</span>
              </label>
              <Field
                as="select"
                name="gender"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Field>
              <ErrorMessage
                name="gender"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Date of Birth */}
            <div className="flex flex-col">
              <label className="font-medium">
                Date of Birth<span className="text-red-500">*</span>
              </label>
              <Field
                name="dob"
                type="date"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300"
              />
              <ErrorMessage
                name="dob"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* Address */}
            <div className="flex flex-col">
              <label className="font-medium">
                Address<span className="text-red-500">*</span>
              </label>
              <Field
                as="textarea"
                name="address"
                rows={3}
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-blue-300 resize-y"
              />
              <ErrorMessage
                name="address"
                component="div"
                className="text-red-500 text-xs mt-1"
              />
            </div>

            {/* City */}
            <div className="flex flex-col">
              <label className="font-medium">
                City
              </label>
              <CitySearchDropdown name="city_id" label="Select City" />
              <ErrorMessage
                name="city_id"
                component="div"
                className="text-red-600 text-sm mt-1"
              />
              <ErrorMessage
                name="city"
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
                  ? "Update Patient"
                  : "Save Patient"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
