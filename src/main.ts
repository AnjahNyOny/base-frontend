// src/main.ts
import { createApp } from "vue";
import i18n from "./i18n";
import App from "./App.vue";
import router from "./router";
import store from "./store";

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

// ⬇️ IMPORTANT : importe la détection admin
import { socket, isAdminContext } from "./realtime";
import { useInbox } from "./store/inbox";
import CustomToast from "@/components/CustomToast.vue";

// main.ts (tout en haut)
(window as any).__API_BASE__ = "http://localhost:5001";
(window as any).__UPLOADS_ORIGIN__ = "http://localhost:5001"; // optionnel si égal au précédent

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
  if (!isAdminContext()) return; // ⬅️ stop en site public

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

// ✅ n’hydrate et n’écoute le socket QUE côté Admin
if (isAdminContext()) {
  ensureNotificationsModuleForAdmin();
  (store as any).dispatch("notifications/hydrateFromStorage").catch(() => {});

  socket.on("message.ingested", async (msg: any) => {
    console.log("[socket] message.ingested reçu =>", msg);

    // 1) Vuex notifications
    try { await (store as any).dispatch("notifications/receivedMessage", msg); } catch {}

    // 2) Toast custom admin
    toast(
      { component: CustomToast, props: { subject: msg?.subject, preview: msg?.preview, at: msg?.at || new Date().toISOString() } },
      { timeout: 6000, hideProgressBar: true, closeButton: false, icon: false }
    );

    // 3) Pinia inbox
    try { const inbox = useInbox(); await inbox.handleMessageIngested(msg); } catch {}
  });
}

// toutes les 5 min, on vire un token expiré et on renvoie vers /login si on est en /admin
setInterval(() => {
  const tok = localStorage.getItem('auth_token');
  if (!tok) return;
  try {
    const payload = JSON.parse(atob(tok.split('.')[1]));
    if (Date.now() >= payload.exp * 1000) {
      localStorage.removeItem('auth_token');
      if (location.pathname.startsWith('/admin')) {
        location.href = '/login';
      }
    }
  } catch {}
}, 5 * 60 * 1000);

app.mount("#app");