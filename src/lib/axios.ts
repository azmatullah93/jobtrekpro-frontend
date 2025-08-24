// src/lib/axios.ts
import axios from "axios";

// Prefer configurable API base URL via Vite env, fallback to local dev default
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
      const requestUrl: string = error.config?.url || "";
      const isAuthRoute =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/signup") ||
        requestUrl.includes("/auth/forgot-password") ||
        requestUrl.includes("/auth/reset-password") ||
        requestUrl.includes("/auth/profile");

      // If we're already on the auth page or this 401 came from an auth route,
      // let the caller handle it so toasts/messages can be shown without reload
      const onAuthPage =
        typeof window !== "undefined" && window.location.pathname === "/auth";
      if (isAuthRoute || onAuthPage) {
        return Promise.reject(error);
      }

      // Only logout on critical auth failures, not on missing endpoints
      // Check if this is a critical auth failure (like invalid token)
      const token = localStorage.getItem("token");
      if (!token) {
        // No token, redirect to auth
        if (typeof window !== "undefined") {
          window.location.href = "/auth";
        }
      } else {
        // Has token but got 401, might be expired - let the component handle it
        console.warn("401 response with valid token, letting component handle it");
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
