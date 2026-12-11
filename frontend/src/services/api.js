import axios from "axios";

const API = axios.create({
  baseURL: "https://bank-management-system-zhka.vercel.app",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach login token to API requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
