import axios from "axios";

export const baseURL = import.meta.env.VITE_API_BASE_URL;

const axiosInstance = axios.create({
  baseURL,

  // timeout: 10000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    // Some screens already include the API prefix for shared media URLs.
    // Avoid adding it twice when the website and API share a domain.
    if (baseURL?.startsWith("/") && config.url?.startsWith(baseURL)) {
      config.baseURL = "";
    }
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_CANCELED") {
      console.log("Request canceled:", error.message);
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      !error.config?.url?.endsWith("/login")
    ) {
      console.warn("Unauthorized: clearing token...");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("userType");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
