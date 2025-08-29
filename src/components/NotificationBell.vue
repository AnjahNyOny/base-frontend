<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import { useInbox } from "@/store/inbox";

type Notif = {
  at: number | string;
  subject?: string;
  preview?: string;
  from?: { name?: string; email?: string };
  type?: "info" | "warning" | "success" | "error" | "test" | string;
  threadId?: number | string;
  messageId?: string | null;
  source?: string;
};

const store = useStore();
const router = useRouter();
const inbox = useInbox();

// ---- Fallback local (si module Vuex absent) ----
const localFeed = ref<Notif[]>([]);
const localUnread = ref(0);

function normalize(n: any): Notif {
  return {
    at: n?.at ?? Date.now(),
    subject: n?.subject ?? undefined,
    preview: n?.preview ?? undefined,
    from: n?.from ?? { name: n?.nom ?? undefined, email: n?.email ?? undefined },
    type: n?.type ?? "info",
    threadId: n?.threadId ?? n?.thread_id ?? n?.id,
    messageId: n?.messageId ?? n?.message_id ?? undefined,
    source: n?.source ?? undefined,
  };
}

// ---- Vuex getters (avec garde) ----
const vuexUnread = computed<number>(() => {
  const v = (store.getters as any)?.["notifications/unreadCount"];
  return typeof v === "number" ? v : 0;
});

const vuexItems = computed<Notif[]>(() => {
  const getter = (store.getters as any)?.["notifications/lastItems"];
  const rows =
    typeof getter === "function"
      ? getter(10)
      : (store.state as any)?.notifications?.items ?? [];
  return (rows as any[]).map(normalize);
});

// ---- Source affichée ----
const notifications = computed<Notif[]>(() =>
  vuexItems.value.length ? vuexItems.value : localFeed.value.slice(0, 50)
);
const unreadCount = computed<number>(() =>
  vuexUnread.value > 0 ? vuexUnread.value : localUnread.value
);

// ---- UI ----
const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);

// Icône pleine si non-lus, contour sinon
const bellIconClass = computed(() =>
  unreadCount.value > 0 ? "fa-solid fa-bell bell-ico" : "fa-regular fa-bell bell-ico"
);

function toggle() {
  open.value = !open.value;
}
function closePanel() {
  open.value = false;
}

async function markAllAsRead() {
  try {
    await store.dispatch("notifications/markAllRead");
  } catch { /* module absent */ }
  localUnread.value = 0;
}

function formatTime(at?: number | string) {
  const d = typeof at === "number" ? new Date(at) : new Date(at ?? Date.now());
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function typeIcon(t?: string) {
  switch ((t || "info").toLowerCase()) {
    case "success": return "fa-solid fa-circle-check";
    case "warning": return "fa-solid fa-triangle-exclamation";
    case "error":   return "fa-solid fa-circle-exclamation";
    case "test":    return "fa-solid fa-flask";
    default:        return "fa-solid fa-circle-info";
  }
}
function typeClass(t?: string) {
  const k = (t || "info").toLowerCase();
  return {
    info: "type-chip info",
    success: "type-chip success",
    warning: "type-chip warning",
    error: "type-chip error",
    test: "type-chip test",
  }[k] || "type-chip info";
}

async function goToThread(n: Notif) {
  const tid = Number(n.threadId);
  closePanel();
  if (!Number.isFinite(tid)) return;

  if (router.currentRoute.value.name !== "AdminContactInbox") {
    await router.push({ name: "AdminContactInbox" });
  }
  inbox.status = "all";
  inbox.page = 1;
  await inbox.fetchList();
  await inbox.openThread(tid);
}

// ---- Fallback évènementiel (si tu pousses via window.dispatchEvent) ----
function onPush(e: Event) {
  const detail = (e as CustomEvent).detail;
  const n = normalize(detail);
  localFeed.value = [n, ...localFeed.value].slice(0, 50);
  localUnread.value += 1;
}

function handleOutside(e: MouseEvent) {
  if (!open.value) return;
  const el = rootEl.value;
  if (el && !el.contains(e.target as Node)) closePanel();
}
function handleEsc(e: KeyboardEvent) {
  if (e.key === "Escape" && open.value) closePanel();
}

onMounted(() => {
  document.addEventListener("click", handleOutside, true);
  document.addEventListener("keydown", handleEsc, true);
  window.addEventListener("notifications:push", onPush as EventListener);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", handleOutside, true);
  document.removeEventListener("keydown", handleEsc, true);
  window.removeEventListener("notifications:push", onPush as EventListener);
});
</script>

<template>
  <div class="notif-zone" ref="rootEl">
    <!-- Cloche -->
    <button class="bell" @click="toggle" type="button" aria-label="Notifications" title="Notifications">
      <i :class="bellIconClass"></i>
      <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
    </button>

    <!-- Panel -->
    <transition name="fade-slide">
      <div v-if="open" class="panel" role="dialog" aria-label="Notifications">
        <!-- Header -->
        <div class="panel-header">
          <div class="title-wrap">
            <span class="title">Notifications</span>
            <span class="sub">{{ notifications.length }} récentes</span>
          </div>
          <div class="actions">
            <button class="clear" type="button" @click="markAllAsRead">
              <i class="fa-regular fa-envelope-open"></i>
              Marquer comme lues
            </button>
            <button class="close" type="button" @click="closePanel" aria-label="Fermer">✕</button>
          </div>
        </div>

        <!-- Corps scrollable -->
        <div class="panel-body">
          <ul v-if="notifications.length" class="list">
            <li v-for="(n, i) in notifications" :key="i" class="item" @click="goToThread(n)">
              <div class="lead">
                <i :class="typeIcon(n.type)" class="lead-icon" aria-hidden="true"></i>
                <span :class="typeClass(n.type)">{{ (n.type || 'info').toUpperCase() }}</span>
                <span class="time">{{ formatTime(n.at) }}</span>
              </div>

              <div class="subject">{{ n.subject || "(Sans sujet)" }}</div>

              <div class="meta" v-if="n.from?.name || n.from?.email">
                <i class="fa-regular fa-user"></i>
                <span class="from">
                  {{ n.from?.name || n.from?.email }}
                  <span v-if="n.from?.name && n.from?.email" class="email">
                    &lt;{{ n.from?.email }}&gt;
                  </span>
                </span>
              </div>

              <div class="preview" :class="{ muted: !n.preview }">
                {{ n.preview || "Pas de contenu" }}
              </div>
            </li>
          </ul>

          <div v-else class="empty">
            <i class="fa-regular fa-bell-slash empty-ico"></i>
            <div>Aucune notification</div>
            <small>Vous verrez ici les nouveaux messages entrants.</small>
          </div>
        </div>

        <!-- Footer -->
        <div class="panel-footer">
          <button class="see-all" type="button" @click="router.push({ name: 'AdminContactInbox' }); closePanel();">
            Voir tout <i class="fa-solid fa-arrow-right-long"></i>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* ================== Position/anchor ================== */
/* Si le composant est placé DANS le header, on laisse "relative".
   Si tu l'utilises en dehors, tu peux passer à "fixed" (top/right). */
.notif-zone{
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  z-index: 3000;
}

/* ================== Bell (solide, brand) ================== */
.bell{
  position:relative;
  background:#ffffff;
  border:1px solid rgba(100,116,139,.35); /* ink-500 alpha */
  border-radius:14px;
  padding:8px 10px;
  cursor:pointer;
  box-shadow:0 10px 26px rgba(16,24,40,.16);
  transition: box-shadow .15s ease, transform .05s ease, border-color .15s ease, background .2s ease;
}
.bell:hover{
  background:#f8fafc;
  border-color: rgba(100,116,139,.50);
  box-shadow:0 18px 36px rgba(16,24,40,.22);
}
.bell:active{ transform: translateY(1px); }
.bell-ico{ font-size:18px; color:#111827; } /* ink-900 */

/* Badge non-lus */
.badge{
  position:absolute; top:-6px; right:-6px;
  background:#ef4444;
  color:#fff; border-radius:9999px; font-size:10px; line-height:1;
  padding:3px 6px; font-weight:800;
  box-shadow:0 6px 14px rgba(220,38,38,.35);
  border:1px solid rgba(255,255,255,.9);
}

/* ================== Panel (coins arrondis, pas transparent) ================== */
.panel{
  position:absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 400px;
  max-height: min(85dvh, 560px);
  background:#ffffff;                    /* solide */
  border:1px solid rgba(148,163,184,.35);
  border-radius:16px;                     /* coins arrondis */
  overflow: hidden;                       /* pour arrondis nets + scroll interne propre */
  display:flex; flex-direction:column;
  box-shadow:0 28px 56px rgba(16,24,40,.18);
}

/* Header */
.panel-header{
  display:flex; align-items:center; justify-content:space-between;
  padding:12px 12px;
  background:#f8fafc;                     /* pas transparent */
  border-bottom:1px solid rgba(203,213,225,.75);
}
.title-wrap{ display:flex; flex-direction:column; }
.title{ font-weight:800; color:#111827; letter-spacing:.2px; }
.sub{ color:#64748b; font-size:12px; margin-top:2px; }
.actions{ display:flex; align-items:center; gap:8px; }
.clear{
  background:#2f6fff; color:#fff; border:none; cursor:pointer;
  font-size:12px; padding:6px 10px; border-radius:10px; font-weight:700;
  box-shadow:0 8px 18px rgba(47,111,255,.25);
}
.clear i{ margin-right:6px; }
.clear:hover{ filter:brightness(1.05); }
.close{
  background:transparent; border:none; color:#475569; font-size:16px; line-height:1;
  padding:6px 8px; border-radius:10px; cursor:pointer;
}
.close:hover{ background: rgba(0,0,0,.06); }

/* Body -> la zone qui SCROLLE */
.panel-body{
  flex:1 1 auto;
  min-height:0;            /* clé du scroll dans un flex container */
  overflow:hidden;         /* on scroll dans .list pour garder le padding du body */
}
.list{
  height:100%;
  overflow:auto;
  padding:6px 0;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}
.list::-webkit-scrollbar{ width:8px; }
.list::-webkit-scrollbar-thumb{ background:#cbd5e1; border-radius:8px; }

/* Item */
.item{
  padding:12px 14px; border-bottom:1px solid rgba(241,245,249,.95);
  cursor:pointer; transition: background .12s ease, transform .06s ease;
}
.item:hover{ background:#f8fafc; }
.item:active{ transform: translateY(1px); }

/* Tête */
.lead{ display:flex; align-items:center; gap:8px; margin-bottom:6px; }
.lead-icon{ color:#64748b; font-size:14px; }
.type-chip{
  font-size:10px; font-weight:800; padding:3px 6px; border-radius:999px;
  border:1px solid transparent;
}
.type-chip.info{ background:#eef2ff; color:#3730a3; border-color:#c7d2fe; }
.type-chip.success{ background:#ecfdf5; color:#065f46; border-color:#a7f3d0; }
.type-chip.warning{ background:#fffbeb; color:#92400e; border-color:#fde68a; }
.type-chip.error{ background:#fef2f2; color:#991b1b; border-color:#fecaca; }
.type-chip.test{ background:#f5f3ff; color:#6d28d9; border-color:#ddd6fe; }
.time{ margin-left:auto; font-size:12px; color:#6b7280; white-space:nowrap; }

/* Corps */
.subject{ font-weight:700; color:#111827; word-break:break-word; }
.meta{ display:flex; align-items:center; gap:6px; margin-top:2px; color:#64748b; font-size:12px; }
.from .email{ color:#9ca3af; margin-left:4px; }
.preview{ margin-top:6px; font-size:13px; color:#334155; line-height:1.35; }
.preview.muted{ color:#94a3b8; font-style:italic; }

/* Empty */
.empty{
  padding:28px 14px; color:#6b7280; font-size:14px; text-align:center;
  display:flex; flex-direction:column; gap:6px; align-items:center; justify-content:center;
}
.empty-ico{ font-size:24px; color:#94a3b8; }

/* Footer */
.panel-footer{
  flex:0 0 auto;
  display:flex; justify-content:flex-end; gap:8px;
  padding:10px 12px;
  border-top:1px solid rgba(203,213,225,.75);
  background:#ffffff;                       /* solide */
}
.see-all{
  background:#2f6fff; color:#fff; border:none; border-radius:10px;
  padding:8px 10px; font-size:12px; font-weight:700; cursor:pointer;
  box-shadow:0 2px 8px rgba(47,111,255,.25);
}
.see-all i{ margin-left:6px; }

/* ================== Dark mode ================== */
:global(.dark) .bell{
  background:#0b1220;
  border-color: rgba(148,163,184,.25);
  box-shadow: 0 10px 26px rgba(0,0,0,.45);
}
:global(.dark) .bell-ico{ color:#e5e7eb; }
:global(.dark) .badge{ border-color: rgba(15,23,42,.8); }

:global(.dark) .panel{
  background:#0f172a;
  border-color: rgba(148,163,184,.22);
  box-shadow:0 28px 56px rgba(0,0,0,.6);
  color:#e5e7eb;
}
:global(.dark) .panel-header{
  background:#0b1220;
  border-bottom-color: rgba(71,85,105,.55);
}
:global(.dark) .title{ color:#f8fafc; }
:global(.dark) .sub{ color:#94a3b8; }
:global(.dark) .close{ color:#cbd5e1; }
:global(.dark) .close:hover{ background: rgba(255,255,255,.06); }

:global(.dark) .list::-webkit-scrollbar-thumb{ background:#475569; }
:global(.dark) .item{ border-bottom-color: rgba(51,65,85,.85); }
:global(.dark) .item:hover{ background:#101827; }
:global(.dark) .subject{ color:#f1f5f9; }
:global(.dark) .preview{ color:#cbd5e1; }
:global(.dark) .preview.muted{ color:#94a3b8; }
:global(.dark) .panel-footer{ background:#0f172a; border-top-color: rgba(71,85,105,.55); }

/* ================== Transitions ================== */
.fade-slide-enter-active, .fade-slide-leave-active { transition: all .16s ease; }
.fade-slide-enter-from { opacity:0; transform: translateY(-6px); }
.fade-slide-leave-to   { opacity:0; transform: translateY(-6px); }
</style>