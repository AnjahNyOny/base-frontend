// src/main.ts
import { createApp } from "vue";
import i18n from "./i18n";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import http from "./api/http";

import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';

import "@/assets/main.css";
import "@fortawesome/fontawesome-free/css/all.css";

import Toast, { createToastInterface, POSITION, type PluginOptions } from "vue-toastification";
import "vue-toastification/dist/index.css";
import "@/assets/toast-premium.css";

import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { fab } from "@fortawesome/free-brands-svg-icons";

import { createPinia } from "pinia";
import { socket, isAdminContext } from "./realtime";
import { useInbox } from "./store/inbox";
import CustomToast from "@/components/CustomToast.vue";

// ------------------------------------------------------------------
// Bases d’URL (Vue CLI => process.env.VUE_APP_*)
// .env.development doit contenir, sans /api final:
//   VUE_APP_API_BASE=http://10.0.0.47:5001
//   VUE_APP_UPLOADS_ORIGIN=http://10.0.0.47:5001
// ------------------------------------------------------------------
const API_BASE = String(process.env.VUE_APP_API_BASE || window.location.origin).replace(/\/+$/, "");
const UPLOADS_ORIGIN = String(process.env.VUE_APP_UPLOADS_ORIGIN || process.env.VUE_APP_API_BASE || API_BASE).replace(/\/+$/, "");

// Rendre accessible aux modules qui lisent window.*
(window as any).__API_BASE__ = API_BASE;
(window as any).__UPLOADS_ORIGIN__ = UPLOADS_ORIGIN;

library.add(fas, fab);

// --- Options Toast “premium” par défaut ---
const toastOptions: PluginOptions = {
  position: POSITION.TOP_RIGHT,
  timeout: 2100,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.5,
  hideProgressBar: false,
  closeButton: false,
  icon: true,
  newestOnTop: true,
  maxToasts: 5,
  transition: "Vue-Toastification__fade",
  toastClassName: "toast-premium",
  bodyClassName: "toast-premium__body",
  containerClassName: "toast-premium__container",
};

const app = createApp(App);
const pinia = createPinia();
app.component("FontAwesomeIcon", FontAwesomeIcon);
app.use(pinia).use(store).use(router).use(i18n).use(Toast, toastOptions);

const toast = createToastInterface(toastOptions);

/** Enregistre le module notifications seulement côté Admin */
function ensureNotificationsModuleForAdmin() {
  if (!isAdminContext()) return;

  const path = ["notifications"];
  const s: any = store as any;

  if (typeof s.hasModule === "function" && !s.hasModule(path)) {
    s.registerModule(path, {
      namespaced: true,
      state: () => ({ items: [] as any[], lastReadAt: 0 }),
      getters: {
        unreadCount(state: any): number {
          return state.items.filter((n: any) => {
            const at = new Date(n.at || Date.now()).getTime();
            return at > state.lastReadAt;
          }).length;
        },
        lastItems: (state: any) => (n = 10) => state.items.slice(-n).reverse(),
      },
      mutations: {
        PUSH(state: any, n: any) {
          state.items.push(n);
          try { localStorage.setItem("notifications:items", JSON.stringify(state.items)); } catch {}
        },
        MARK_ALL_READ(state: any) {
          state.lastReadAt = Date.now();
          try { localStorage.setItem("notifications:lastReadAt", String(state.lastReadAt)); } catch {}
        },
        HYDRATE(state: any, payload: { items?: any[]; lastReadAt?: number }) {
          if (Array.isArray(payload.items)) state.items = payload.items;
          if (typeof payload.lastReadAt === "number") state.lastReadAt = payload.lastReadAt;
        },
      },
      actions: {
        receivedMessage({ commit }: any, n: any) { commit("PUSH", n); },
        markAllRead({ commit }: any) { commit("MARK_ALL_READ"); },
        hydrateFromStorage({ commit }: any) {
          try {
            const rawItems = localStorage.getItem("notifications:items") || "[]";
            const rawRead  = localStorage.getItem("notifications:lastReadAt") || "0";
            commit("HYDRATE", { items: JSON.parse(rawItems), lastReadAt: Number(rawRead) || 0 });
          } catch { commit("HYDRATE", { items: [], lastReadAt: 0 }); }
        },
      },
    });
  }
}

// ------------------------------------------------------------------
// Gestion Realtime (SSE + Socket.IO) — uniquement côté /admin
// ------------------------------------------------------------------
function setupRealtimeForAdmin() {
  if (!isAdminContext()) return;

  ensureNotificationsModuleForAdmin();
  (store as any).dispatch("notifications/hydrateFromStorage").catch(() => {});

  const inbox = useInbox();

  const handleInbound = async (msg: any) => {
    try { await (store as any).dispatch("notifications/receivedMessage", msg); } catch {}

    toast(
      { component: CustomToast, props: { subject: msg?.subject, preview: msg?.preview, at: msg?.at || new Date().toISOString() } },
      { timeout: 6000, hideProgressBar: true, closeButton: false, icon: false }
    );

    try { await inbox.handleMessageIngested(msg); } catch {}
  };

  // ---- SSE (source de vérité) ----
  try {
    const sse = new EventSource(`${API_BASE}/api/inbound/sse`, { withCredentials: true } as EventSourceInit);
    sse.addEventListener("message.ingested", (ev: MessageEvent) => {
      try { handleInbound(JSON.parse(ev.data || "{}")); } catch { /* ignore */ }
    });
    sse.onmessage = (ev) => {
      // fallback pour serveurs qui utilisent l’event par défaut
      try { handleInbound(JSON.parse(ev.data || "{}")); } catch { /* ignore */ }
    };
    sse.onerror = (ev) => {
      // Le navigateur va auto-retry ; on log juste
      console.warn("[SSE] error, will auto-retry:", ev);
    };
  } catch (e) {
    console.warn("[SSE] init error:", (e as any)?.message || e);
  }

  // ---- Socket.IO en appoint (si /admin namespace est actif côté serveur) ----
  try {
    socket.on && socket.on("connect", () => console.info("[realtime] connected (socket.io)"));
    socket.on && socket.on("connect_error", (err: any) => console.warn("[realtime] connect_error:", err?.message || err));
    socket.on && socket.on("message.ingested", (msg: any) => handleInbound(msg));
  } catch (e) {
    console.warn("[realtime] socket init error:", (e as any)?.message || e);
  }
}

// ------------------------------------------------------------------
// Token expiré → ménage régulier
// ------------------------------------------------------------------
setInterval(() => {
  const tok = localStorage.getItem("auth_token");
  if (!tok) return;
  try {
    const payload = JSON.parse(atob(tok.split(".")[1]));
    if (Date.now() >= payload.exp * 1000) {
      localStorage.removeItem("auth_token");
      if (location.pathname.startsWith("/admin")) {
        location.href = "/login";
      }
    }
  } catch {}
}, 5 * 60 * 1000);

// ------------------------------------------------------------------
// Boot
// ------------------------------------------------------------------
const appInstance = app;
appInstance.mount("#app");

// Démarre le realtime (après mount, pour éviter les courses)
setupRealtimeForAdmin();

// Petit log de sanity
console.log("[BOOT] API_BASE =", API_BASE, "| UPLOADS_ORIGIN =", UPLOADS_ORIGIN);
