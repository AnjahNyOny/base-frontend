// src/services/apiClient.js
import axios from "axios";

const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE || "",
  timeout: 15000,
  withCredentials: false,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Une erreur réseau est survenue.";
    return Promise.reject(new Error(msg));
  }
);

export default api;