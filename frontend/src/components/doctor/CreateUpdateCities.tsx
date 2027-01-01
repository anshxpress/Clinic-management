import React from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import axiosInstance from "../../utils/axiosInstace";

interface CreateUpdateCitiesProps {
  mode: "create" | "edit";
  city?: {
    city_id: string;
    cityname: string;
    statename: string;
    country: string;
    pincode: string;
  };
  onBack: () => void;
}

const citySchema = Yup.object().shape({
  cityname: Yup.string().required("City Name is required"),
  statename: Yup.string().required("State Name is required"),
  country: Yup.string().required("Country Name is required"),
  pincode: Yup.string().required("Pincode is required"),
});

const CreateUpdateCities: React.FC<CreateUpdateCitiesProps> = ({
  mode,
  city,
  onBack,
}) => {
  const initialValues = {
    cityname: city?.cityname || "",
    statename: city?.statename || "",
    country: city?.country || "",
    pincode: city?.pincode || "",
    city_id: city?.city_id || "",
  };

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      if (mode === "create") {
        await axiosInstance.post("city/createcity", values);
      } else {
        await axiosInstance.put(`city/${values.city_id}`, values);
      }
      onBack();
    } catch (error) {
      console.error("Error saving city:", error);
    }
  };

  return (
    <div
      className="admin-panel admin-form"
    >
      <div className="admin-form-body">
        {/* Header */}
        <div className="admin-toolbar">
          <h2 className="text-2xl font-bold text-gray-800">
            {mode === "create" ? "Create City" : "Edit City"}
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
          validationSchema={citySchema}
          enableReinitialize
          onSubmit={handleSubmit}
        >
          {({ errors, touched }) => (
            <Form className="space-y-6 w-full pt-4">
              {/* City Name */}
              <div className="mb-3">
                <label className="block mb-2 text-gray-700">City Name</label>
                <Field
                  name="cityname"
                  placeholder="Enter city name"
                  className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                />
                {errors.cityname && touched.cityname && (
                  <p className="text-red-500 text-sm">{errors.cityname}</p>
                )}
              </div>

              {/* Pincode */}
              <div className="mb-3">
                <label className="block mb-2 text-gray-700">Pincode</label>
                <Field
                  name="pincode"
                  placeholder="Enter pincode"
                  className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                />
                {errors.pincode && touched.pincode && (
                  <p className="text-red-500 text-sm">{errors.pincode}</p>
                )}
              </div>

              {/* State Name */}
              <div className="mb-3">
                <label className="block mb-2 text-gray-700">State Name</label>
                <Field
                  name="statename"
                  placeholder="Enter state name"
                  className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                />
                {errors.statename && touched.statename && (
                  <p className="text-red-500 text-sm">{errors.statename}</p>
                )}
              </div>

              {/* Country */}
              <div className="mb-3">
                <label className="block mb-2 text-gray-700">Country</label>
                <Field
                  name="country"
                  placeholder="Enter country name"
                  className="form-control w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                />
                {errors.country && touched.country && (
                  <p className="text-red-500 text-sm">{errors.country}</p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-4 justify-center pt-4">
                <button type="submit" className="common_btn">
                  {mode === "create" ? "Create" : "Update"} City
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
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CreateUpdateCities;
