// // src/services/http.ts
// import axios from "axios";

// /**
//  * Base d’API (Vue CLI):
//  *   .env.development → VUE_APP_API_BASE=http://10.0.0.47:5001
//  *   .env.production  → VUE_APP_API_BASE=https://babacode.ca
//  *
//  * ⚠️ NE PAS terminer par /api dans l’env — on l’ajoute ici.
//  */
// const RUNTIME_BASE =
//   (window as any).__API_BASE__ ||
//   (process.env as any)?.VUE_APP_API_BASE ||
//   window.location.origin;

// export const API_BASE = String(RUNTIME_BASE || "").replace(/\/+$/, ""); // ex: http://10.0.0.47:5001
// export const API_URL  = `${API_BASE}/api`;                              // ex: http://10.0.0.47:5001/api

// /** Construit une URL d’API sûre: apiUrl("contact/threads") -> .../api/contact/threads */
// export const apiUrl = (path: string) =>
//   `${API_URL}/${String(path || "").replace(/^\/+/, "")}`;

// /**
//  * Instance Axios standardisée
//  * - baseURL = <API_URL>
//  * - withCredentials = true (cookies si besoin)
//  * - Bearer auto si localStorage.auth_token
//  */
// const http = axios.create({
//   baseURL: API_URL,
//   withCredentials: true,
// });

// // Ajout automatique du Bearer token si présent
// http.interceptors.request.use((config) => {
//   try {
//     const token = localStorage.getItem("auth_token");
//     if (token) {
//       config.headers = config.headers || {};
//       (config.headers as any).Authorization = `Bearer ${token}`;
//     }
//   } catch {
//     // ignore
//   }
//   return config;
// });

// export default http;
// src/api/http.ts
import axios, { AxiosInstance } from "axios";

/**
 * Ne mets PAS /api dans VUE_APP_API_BASE.
 * Exemples:
 *  - dev : http://10.0.0.47:5001
 *  - prod: https://babacode.ca
 */
const RUNTIME_BASE =
  (window as any).__API_BASE__ ||
  (import.meta as any)?.env?.VITE_API_BASE || // si Vite
  (process.env as any)?.VUE_APP_API_BASE ||   // si Vue CLI
  window.location.origin;

export const API_BASE: string = String(RUNTIME_BASE || "").replace(/\/+$/, "");
export const API_URL: string = `${API_BASE}/api`;

/** Construit une URL d’API sûre: apiUrl("contact/threads") -> .../api/contact/threads */
export const apiUrl = (path: string): string =>
  `${API_URL}/${String(path || "").replace(/^\/+/, "")}`;

const http: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Ajout automatique du Bearer token si présent
http.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore
  }
  return config;
});

export default http;
