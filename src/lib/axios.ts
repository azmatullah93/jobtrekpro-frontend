// src/lib/axios.ts
import axios from "axios";

const api = axios.create({
  // baseURL: "http://localhost:3000/api", // Updated to include /api prefix
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  withCredentials: true, // send cookies if your backend uses sessions
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Add request interceptor to handle auth tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem("token");
      window.location.href = "/auth";
    }
    return Promise.reject(error);
  }
);

export default api;
