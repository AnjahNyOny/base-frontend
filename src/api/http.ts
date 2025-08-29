import axios from "axios";

// Base de l’API : ton front appelle souvent via /api (proxy Vite), donc pas de baseURL obligatoire.
// Mais si tu préfères, mets: baseURL: process.env.VUE_APP_API_BASE || "http://localhost:5001"
const http = axios.create({
  withCredentials: false,
});

// Intercepteur: ajoute le Bearer automatiquement s’il existe en localStorage
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default http;