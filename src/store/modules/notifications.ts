// src/store/modules/notifications.ts
export type NotifItem = {
  at: number | string;
  subject?: string;
  preview?: string;
  from?: { name?: string; email?: string };
  type?: string;
};

export type NotifState = {
  unread: number;
  items: NotifItem[];
  maxItems: number;
};

/* =========================
   Persistance (localStorage)
   ========================= */
const STORAGE_KEY = "hs_notifs";

function loadFromStorage(): NotifItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: NotifItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* no-op */
  }
}

/** Convertit divers formats d'horodatage en epoch (ms) */
function toEpoch(at: unknown): number {
  if (typeof at === "number") return at;
  if (typeof at === "string") {
    const t = Date.parse(at);
    return Number.isFinite(t) ? t : Date.now();
  }
  return Date.now();
}

/* =========================
   State / Getters
   ========================= */
const state = (): NotifState => ({
  unread: 0,
  items: [],
  maxItems: 50,
});

const getters = {
  unreadCount: (s: NotifState) => s.unread,
  lastItems:
    (s: NotifState) =>
    (limit = 10): NotifItem[] =>
      s.items.slice(0, limit),
};

/* =========================
   Mutations
   ========================= */
const mutations = {
  PUSH_MESSAGE(s: NotifState, payload: any) {
    console.log("[notif] payload reçu =>", payload);

    // Supporte les payloads plats ou sous-clé data
    const p = payload || {};
    const data = p.data || p;

    // Horodatage
    const at =
      p.at ??
      data.at ??
      (typeof data.date === "string" ? Date.parse(data.date) : undefined) ??
      Date.now();

    const msg: NotifItem = {
      at: toEpoch(at),
      subject:
        p.subject ??
        data.subject ??
        data.title ??
        data.topic ??
        data.threadSubject ??
        data.from?.name ??
        "(Sans sujet)",
      preview:
        p.preview ??
        data.preview ??
        data.text ??
        data.body ??
        data.snippet ??
        "",
      from:
        p.from ??
        data.from ??
        (data.sender ? { name: data.sender } : undefined) ??
        {},
      type: p.type ?? data.type ?? p.event ?? "info",
    };

    s.items.unshift(msg);
    if (s.items.length > s.maxItems) s.items.pop();
    s.unread++;

    // Persist
    saveToStorage(s.items);

    console.log("msg ajouté =>", msg);
    console.log("premier élément dans state =>", s.items[0]);
  },

  CLEAR_UNREAD(s: NotifState) {
    s.unread = 0;
    // Pas besoin de repersister (le compteur n’est pas stocké)
  },

  RESET(s: NotifState) {
    s.unread = 0;
    s.items = [];
    saveToStorage(s.items);
  },

  HYDRATE_FROM_STORAGE(s: NotifState, arr: NotifItem[]) {
    s.items = Array.isArray(arr) ? arr.slice(0, s.maxItems) : [];
    s.unread = 0; // on repart à 0 à l’ouverture de l’app
    saveToStorage(s.items); // normalise si besoin
  },
};

/* =========================
   Actions
   ========================= */
const actions = {
  receivedMessage({ commit }: any, payload: any) {
    commit("PUSH_MESSAGE", payload);
  },

  markAllRead({ commit }: any) {
    commit("CLEAR_UNREAD");
  },

  resetAll({ commit }: any) {
    commit("RESET");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  },

  hydrateFromStorage({ commit }: any) {
    const items = loadFromStorage();
    commit("HYDRATE_FROM_STORAGE", items);
  },
};

/* =========================
   Module export
   ========================= */
// ⚠️ Pas de plugins ici (les plugins Vuex ne s’attachent qu’au store racine).
export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};