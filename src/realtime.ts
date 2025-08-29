// // src/realtime.ts
// import { io, Socket } from "socket.io-client";

// const URL =
//   (import.meta as any)?.env?.VITE_SOCKET_URL ||
//   (process as any)?.env?.VUE_APP_SOCKET_URL ||
//   "http://localhost:5001";

// export const socket: Socket = io(URL, {
//   withCredentials: true,
//   reconnection: true,
//   transports: ["websocket", "polling"],
// });

// socket.on("connect", () => {
//   console.log("[realtime] connected", socket.id);
// });
// socket.on("disconnect", (r) => {
//   console.log("[realtime] disconnected:", r);
// });
// socket.on("connect_error", (e) => {
//   console.warn("[realtime] connect_error:", e?.message || e);
// });

// // Helpers optionnels
// export const on = <T=any>(event: string, cb: (p: T) => void) => {
//   socket.on(event, cb as any);
//   return () => socket.off(event, cb as any);
// };
// export const off = (event: string, cb: (...a:any[])=>void) => socket.off(event, cb as any);
// export const emit = (event: string, payload?: any) => socket.emit(event, payload);
// src/realtime.ts (ADMIN APP)
// services/realtime.js
// src/realtime.ts
// src/realtime.ts
import { io } from "socket.io-client";

const BASE = (process.env as any).VUE_APP_API_BASE || window.location.origin;

// 👉 Détecte si on est dans l’UI Admin (chemin /admin ou variable d’env)
function isAdminContext() {
  try {
    const p = window.location.pathname;
    if (/^\/admin(\/|$)/.test(p)) return true;
    // fallback: activer explicitement via .env du bundle admin
    if ((process.env as any).VUE_APP_IS_ADMIN === "1") return true;
  } catch {}
  return false;
}

// 👉 Socket no-op par défaut (site public)
type NoopSocket = { on: (..._a: any[]) => void; off: (..._a: any[]) => void; emit: (..._a: any[]) => void; connected?: boolean };
let socket: NoopSocket = { on() {}, off() {}, emit() {}, connected: false };

// 👉 En contexte admin uniquement, on ouvre la vraie connexion
if (isAdminContext()) {
  socket = io(`${BASE.replace(/\/$/, "")}/admin`, {
    withCredentials: true,
    transports: ["websocket"],
  });
}

export { socket, isAdminContext };