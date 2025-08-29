// src/lib/axios.ts
import axios from "axios";
const getBaseURL = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  const isLocalhost =
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  
  if (isLocalhost) {
    return "http://localhost:3000";
  }
  
  return typeof window !== "undefined" ? window.location.origin : "";
};

const resolvedBase = getBaseURL();

const api = axios.create({
  baseURL: `${resolvedBase}/api`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Add request interceptor to handle auth tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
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
      const requestUrl: string = error.config?.url || "";
      const isAuthRoute =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/signup") ||
        requestUrl.includes("/auth/forgot-password") ||
        requestUrl.includes("/auth/reset-password") ||
        requestUrl.includes("/auth/profile");

      const onAuthPage =
        typeof window !== "undefined" && window.location.pathname === "/auth";
      if (isAuthRoute || onAuthPage) {
        return Promise.reject(error);
      }
      const token = localStorage.getItem("token");
      if (!token) {
        if (typeof window !== "undefined") {
          window.location.href = "/auth";
        }
      } else {
        console.warn(
          "401 response with valid token, letting component handle it"
        );
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export default api;