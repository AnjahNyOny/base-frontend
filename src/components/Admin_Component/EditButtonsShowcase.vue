<template>
  <section class="h-[calc(100vh-120px)] min-h-0 px-4 sm:px-6 py-4">
    <div
      class="h-full min-h-0 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-[380px,1fr]">
      <!-- Left: toolbar + list -->
      <div class="flex flex-col min-h-0 border-r border-slate-200">
        <div class="p-3 sm:p-4 border-b flex items-center gap-2">
          <div class="relative flex-1">
            <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input ref="searchInput" v-model.trim="q" @keyup.enter="onSearch" type="text"
              placeholder="Rechercher (nom, email, sujet, message)…"
              class="w-full pl-9 pr-3 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-300" />
          </div>
          <button @click="refresh"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
            :disabled="loadingList" title="Rafraîchir">
            <i :class="loadingList ? 'fas fa-spinner animate-spin' : 'fas fa-rotate-right'"></i>
          </button>
        </div>

        <!-- Status filter tabs -->
        <div class="px-3 sm:px-4 py-2 flex flex-wrap gap-2 border-b">
          <button v-for="t in tabs" :key="t.key" @click="switchStatus(t.key)"
            class="h-8 px-3 rounded-full text-xs font-medium transition-all border"
            :class="status === t.key ? 'bg-white text-slate-900 border-slate-200 shadow-sm' : 'bg-slate-50/70 text-slate-600 hover:bg-slate-100 border-slate-200'">
            <i :class="t.icon" class="mr-2"></i>{{ t.label }}
          </button>
        </div>

        <!-- Bulk bar -->
        <div class="px-3 sm:px-4 py-2 text-sm text-slate-600 flex items-center justify-between">
          <div>
            <span class="font-medium">{{ selectedIds.length }}</span> sélection(s)
            <button class="ml-2 underline hover:text-slate-900" @click="selectedIds = []"
              :disabled="!selectedIds.length">Effacer</button>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
              @click="bulkSetStatus('read')" :disabled="!selectedIds.length || loadingList">
              <i class="fas fa-envelope-open-text"></i> Marquer lu
            </button>
            <button
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
              @click="bulkSetStatus('archived')" :disabled="!selectedIds.length || loadingList">
              <i class="fas fa-box-archive"></i> Archiver
            </button>
          </div>
        </div>

        <!-- List -->
        <div class="flex-1 min-h-0 overflow-y-auto">
          <ul class="divide-y">
            <li v-for="it in items" :key="it.id" class="px-3 sm:px-4 py-3 hover:bg-slate-50 cursor-pointer"
              :class="current?.id === it.id ? 'bg-slate-50' : ''" @click="openThread(it.id)">
              <div class="flex items-start gap-2">
                <input type="checkbox" class="mt-1" :value="it.id" @click.stop v-model="selectedIds" />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <div class="truncate font-semibold text-slate-900">
                      {{ it.nom || 'Inconnu' }} <span class="ml-1 text-slate-400">•</span>
                      <span class="text-slate-600">{{ it.email }}</span>
                    </div>
                    <div class="shrink-0 text-[11px] text-slate-500">{{ fmtDate(it.created_at) }}</div>
                  </div>
                  <div class="truncate text-sm text-slate-700">{{ it.sujet || '(sans sujet)' }}</div>
                  <div class="truncate text-xs text-slate-500">{{ it.message }}</div>
                  <div class="mt-1 flex items-center gap-1 flex-wrap">
                    <span class="inline-flex items-center rounded-full px-2 py-[2px] text-[11px]"
                      :class="badgeClass(it.status)">{{ it.status }}</span>
                    <span v-for="lab in it.labels || []" :key="lab"
                      class="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2 py-[2px] text-[11px]">
                      <i class="fas fa-tag mr-1"></i>{{ lab }}
                    </span>
                  </div>
                </div>
              </div>
            </li>
            <li v-if="!loadingList && !items.length" class="px-4 py-10 text-center text-slate-500">Aucun message.</li>
          </ul>
        </div>

        <!-- Pagination -->
        <div class="px-3 sm:px-4 py-3 border-t text-sm text-slate-600 flex items-center justify-between">
          <div>Page {{ page }} — {{ items.length }} affiché(s)</div>
          <div class="flex items-center gap-2">
            <button @click="prev" :disabled="page <= 1 || loadingList"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50">
              <i class="fas fa-arrow-left"></i> Précédent
            </button>
            <button @click="next" :disabled="loadingList"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50">
              Suivant <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Right: thread -->
      <div class="flex flex-col min-h-0">
        <!-- Header thread -->
        <div class="p-4 border-b flex items-center justify-between">
          <div class="min-w-0">
            <h3 class="text-lg font-semibold text-slate-900 truncate">
              {{ current?.sujet || 'Sélectionne un message' }}
            </h3>
            <p class="text-sm text-slate-600 truncate">
              <span class="font-medium">{{ current?.nom }}</span>
              <span class="text-slate-400"> — </span>
              <span>{{ current?.email }}</span>
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
              :disabled="!current" @click="markStatus('handled')" title="Marquer traité">
              <i class="fas fa-clipboard-check"></i> Traité
            </button>
            <button
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
              :disabled="!current" @click="removeThread" title="Supprimer le thread">
              <i class="fas fa-trash"></i>
            </button>
            <button
              class="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-700"
              @click="closeThread" title="Fermer">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          <div v-if="loadingThread" class="text-slate-500 text-sm">Chargement…</div>

          <template v-else-if="thread">
            <!-- Message d’origine -->
            <article class="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
              <div class="flex items-center justify-between">
                <div class="text-sm text-slate-600">
                  <span class="font-medium">{{ thread.inbox.nom }}</span>
                  <span class="text-slate-400"> — </span>
                  <span>{{ thread.inbox.email }}</span>
                </div>
                <div class="text-xs text-slate-500">{{ fmtDate(thread.inbox.created_at) }}</div>
              </div>
              <h4 class="mt-2 text-slate-900 font-semibold">{{ thread.inbox.sujet || '(sans sujet)' }}</h4>
              <p class="mt-2 text-slate-700 whitespace-pre-line">{{ thread.inbox.message }}</p>

              <div v-if="(thread.inbox.attachments || []).length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip v-for="(a, i) in thread.inbox.attachments" :key="'inbox-a-' + i" :file="a"
                  :clickable="true" />
              </div>
            </article>

            <!-- Réponses envoyées -->
            <article v-for="r in thread.replies" :key="r.id"
              class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-center justify-between text-sm">
                <div class="text-slate-700"><i class="fas fa-paper-plane mr-2 text-brand-600"></i>Réponse envoyée</div>
                <div class="text-xs text-slate-500">{{ fmtDate(r.created_at) }}</div>
              </div>
              <h5 class="mt-1 font-semibold text-slate-900">{{ r.subject }}</h5>
              <p class="mt-1 text-slate-700 whitespace-pre-line">{{ r.body_text }}</p>

              <div v-if="(r.attachments || []).length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip v-for="(a, i) in r.attachments" :key="'rep-a-' + r.id + '-' + i" :file="a"
                  :clickable="true" />
              </div>

              <div class="mt-2 text-[11px]">
                <span class="inline-flex items-center rounded-full px-2 py-[2px]"
                  :class="r.status === 'sent' ? 'bg-emerald-100 text-emerald-700' : r.status === 'failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'">
                  {{ r.status }}
                </span>
                <span v-if="r.last_error" class="ml-2 text-rose-600">Erreur: {{ r.last_error }}</span>
              </div>
            </article>
          </template>

          <p v-else class="text-slate-500 text-sm">Choisis un message dans la liste pour afficher le fil.</p>
        </div>

        <!-- Composer -->
        <div class="border-t p-4" v-if="current">
          <form @submit.prevent="sendReply" class="space-y-3">
            <div class="grid sm:grid-cols-[1fr,220px] gap-3">
              <input v-model.trim="reply.subject" type="text" placeholder="Objet de la réponse"
                class="w-full rounded-xl border border-slate-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-300" />
              <select v-model="reply.template"
                class="rounded-xl border border-slate-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-300">
                <option value="">— Modèle rapide —</option>
                <option value="ack">Accusé de réception</option>
                <option value="meeting">Proposer un call</option>
              </select>
            </div>

            <textarea v-model.trim="reply.message" rows="5" placeholder="Ton message…"
              class="w-full rounded-xl border border-slate-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-300"></textarea>

            <!-- Dropzone -->
            <div class="rounded-xl border-2 border-dashed transition p-4"
              :class="dragActive ? 'border-brand-400 bg-brand-50/30' : 'border-slate-300 hover:border-slate-400'"
              @dragenter.prevent="onDragEnter" @dragover.prevent="onDragOver" @dragleave.prevent="onDragLeave"
              @drop.prevent="onDrop" @click="openFileDialog">
              <div class="flex items-center gap-3 text-slate-600">
                <i class="fas fa-paperclip text-slate-500"></i>
                <div class="text-sm">
                  <div class="font-medium">Glisse-dépose des fichiers ici, ou <span class="underline">clique pour
                      sélectionner</span></div>
                  <div class="text-xs text-slate-500">Max {{ MAX_FILES }} fichiers • {{ prettyBytes(MAX_SIZE) }} chacun
                    •
                    Images/PDF/Office/ZIP</div>
                </div>
              </div>
              <input ref="fileInput" type="file" class="hidden" multiple :accept="acceptMimes" @change="onFilePick" />
            </div>

            <!-- Liste des pièces jointes -->
            <div v-if="attachments.length" class="space-y-2">
              <div class="text-xs text-slate-500">Pièces jointes ({{ attachments.length }}/{{ MAX_FILES }})</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                <div v-for="(a, idx) in attachments" :key="a.uid"
                  class="flex items-center gap-3 rounded-lg border p-2 bg-white">
                  <div class="w-12 h-12 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center">
                    <img v-if="a.previewUrl && isImage(a.mime || a.name)" :src="a.previewUrl"
                      class="w-full h-full object-cover" />
                    <i v-else class="fas fa-file text-slate-500"></i>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium text-slate-800">{{ a.name }}</div>
                    <div class="text-xs text-slate-500">{{ prettyBytes(a.size) }}</div>

                    <div v-if="a.uploading" class="mt-1">
                      <div class="h-1.5 bg-slate-200 rounded">
                        <div class="h-1.5 bg-brand-600 rounded" :style="{ width: ((a.progress ?? 1)) + '%' }"></div>
                      </div>
                      <div class="text-[11px] text-slate-500 mt-1">{{ Math.round(a.progress ?? 1) }}%</div>
                    </div>

                    <div v-if="a.error" class="mt-1 text-[11px] text-rose-600">Erreur: {{ a.error }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button v-if="a.uploading" type="button" class="text-amber-600 hover:text-amber-700"
                      @click="cancelUpload(idx)" title="Annuler l’upload">
                      <i class="fas fa-circle-xmark"></i>
                    </button>
                    <button type="button" class="text-slate-500 hover:text-rose-600" @click="removeAttachment(idx)"
                      title="Retirer la pièce jointe">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="text-xs text-slate-500">Envoyé à <strong>{{ current.email }}</strong></div>
              <div class="flex items-center gap-2">
                <button type="button"
                  class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
                  @click="resetComposer">
                  Annuler
                </button>
                <button type="submit"
                  class="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50"
                  :disabled="sending || !canSend || hasUploading">
                  <i :class="sending ? 'fas fa-spinner animate-spin' : 'fas fa-paper-plane'"></i>
                  Envoyer
                </button>
              </div>
            </div>
          </form>
        </div>

      </div>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { h } from "vue";
import { useToast } from "vue-toastification";

/** Chip d’attachement (thread) — version render() (pas de template inline) */
const AttachmentChip = {
  name: "AttachmentChip",
  props: { file: { type: Object, required: true }, clickable: { type: Boolean, default: true } },
  computed: {
    isImg() { return this.file && /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(this.file.mime || this.file.name || ""); },
    href() { return this.file.url || this.file.path || "#"; },
    label() { return this.file.name || "fichier"; }
  },
  methods: {
    prettyBytes(n = 0) {
      const units = ["B", "KB", "MB", "GB"]; let i = 0, v = Number(n) || 0;
      while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
      return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
    }
  },
  render() {
    const chipInner = [
      h("span", { class: "w-6 h-6 rounded bg-slate-100 overflow-hidden flex items-center justify-center" },
        this.isImg && this.href
          ? [h("img", { src: this.href, class: "w-full h-full object-cover" })]
          : [h("i", { class: "fas fa-paperclip text-slate-500 text-xs" })]
      ),
      h("span", { class: "text-xs text-slate-700 truncate max-w-[180px]" }, this.label),
      this.clickable ? h("i", { class: "fas fa-arrow-up-right-from-square text-[10px] text-slate-400 group-hover:text-slate-500" }) : null
    ];

    if (this.clickable) {
      return h("a", {
        href: this.href, target: "_blank", rel: "noopener",
        class: "group inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white hover:bg-slate-50"
      }, chipInner);
    }
    return h("span", { class: "inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white" }, [
      h("i", { class: "fas fa-paperclip text-slate-500 text-xs" }),
      h("span", { class: "text-xs text-slate-700 truncate max-w-[180px]" }, this.label)
    ]);
  }
};

const API = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

// petit debounce
function debounce(fn, wait = 400) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), wait); }; }

export default {
  name: "AdminContactInbox",
  components: { AttachmentChip },
  data() {
    return {
      progress: 0,
      toast: useToast(),
      // filters
      q: "",
      status: "new",
      tabs: [
        { key: "new", label: "Nouveaux", icon: "fas fa-inbox" },
        { key: "read", label: "Lus", icon: "fas fa-envelope-open-text" },
        { key: "handled", label: "Traités", icon: "fas fa-clipboard-check" },
        { key: "archived", label: "Archivés", icon: "fas fa-box-archive" },
        { key: "all", label: "Tous", icon: "fas fa-layer-group" },
      ],
      // pagination
      page: 1, pageSize: 20,

      // list pane
      loadingList: false, items: [], total: 0, selectedIds: [],

      // thread pane
      current: null, thread: null, loadingThread: false,

      // composer
      reply: { subject: "", message: "", template: "" },
      attachments: [],    // [{ uid, name, size, mime, path?, url?, diskPath?, previewUrl?, uploading, progress, error }]
      dragActive: false,
      sending: false,

      // upload constraints
      MAX_FILES: 8,
      MAX_SIZE: 10 * 1024 * 1024, // 10 MB
      acceptMimes: "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar",

      // annulation upload
      uploadControllers: {}, // { [uid]: AbortController }
    };
  },
  computed: {
    canSend() { return !!(this.reply.subject && this.reply.message && this.current?.id); },
    hasUploading() { return this.attachments.some(a => a.uploading); },
  },
  watch: {
    status() { this.page = 1; this.fetchList(); },
    q: { handler: debounce(function () { this.page = 1; this.fetchList(); }, 400), immediate: false },
    "reply.template"(k) {
      if (k === "ack") {
        this.reply.subject ||= "Accusé de réception";
        this.reply.message ||= "Bonjour,\n\nMerci pour votre message. Nous revenons vers vous très vite.\n\nCordialement,\nAnjah R.";
      } else if (k === "meeting") {
        this.reply.subject ||= "Proposition d’échange";
        this.reply.message ||= "Bonjour,\n\nMerci pour votre prise de contact. Seriez-vous disponible pour un bref appel ?\n\nCordialement,\nAnjah R.";
      }
    }
  },
  mounted() {
    this.fetchList();
    window.addEventListener("keydown", this.onKey);
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this.onKey);
    this.attachments.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
  },
  methods: {
    /* ---------- UI utils ---------- */
    badgeClass(s) {
      if (s === "new") return "bg-amber-100 text-amber-700";
      if (s === "read") return "bg-sky-100 text-sky-700";
      if (s === "handled") return "bg-emerald-100 text-emerald-700";
      if (s === "archived") return "bg-slate-200 text-slate-700";
      return "bg-slate-100 text-slate-700";
    },
    fmtDate(d) { try { return new Date(d).toLocaleString(); } catch { return d || "—"; } },
    prettyBytes(n = 0) {
      const units = ["B", "KB", "MB", "GB"]; let i = 0, v = Number(n) || 0;
      while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
      return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
    },
    isImage(m) { return /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(m || ""); },

    switchStatus(k) { this.status = k; },
    onSearch() { this.page = 1; this.fetchList(); },
    refresh() { this.fetchList(); },

    onKey(e) {
      const isMac = navigator.platform?.toUpperCase().includes("MAC");
      const meta = isMac ? e.metaKey : e.ctrlKey;
      if (meta && e.key.toLowerCase() === "f") { e.preventDefault(); this.$refs.searchInput?.focus(); }
    },

    /* ---------- API: list + thread ---------- */
    async fetchList() {
      this.loadingList = true;
      try {
        const params = {
          page: this.page, pageSize: this.pageSize,
          q: this.q || undefined,
          status: this.status === "all" ? undefined : this.status,
        };
        const { data } = await axios.get(`${API}/api/contact/threads`, { params });
        this.items = data?.items || [];
        this.total = data?.total || 0;

        if (this.current && !this.items.some(i => i.id === this.current.id)) {
          this.current = null; this.thread = null;
        }
        if (!this.current && this.items.length) this.openThread(this.items[0].id);
        this.selectedIds = this.selectedIds.filter(id => this.items.some(i => i.id === id));
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors du chargement de la liste.");
        this.items = [];
      } finally {
        this.loadingList = false;
      }
    },
    prev() { if (this.page > 1) { this.page -= 1; this.fetchList(); } },
    next() { this.page += 1; this.fetchList(); },

    async openThread(id) {
      this.loadingThread = true;
      try {
        const { data } = await axios.get(`${API}/api/contact/threads/${id}`);
        this.thread = data || null;
        this.current = data?.inbox || null;
      } catch (e) {
        console.error(e);
        this.toast.error("Impossible d’ouvrir la conversation.");
        this.thread = null; this.current = null;
      } finally {
        this.loadingThread = false;
      }
    },

    async markStatus(s) {
      if (!this.current) return;
      try {
        await axios.patch(`${API}/api/contact/threads/${this.current.id}/status`, { status: s });
        this.toast.success("Statut mis à jour.");
        await this.fetchList();
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de mise à jour du statut.");
      }
    },

    async removeThread() {
      if (!this.current) return;
      if (!confirm("Supprimer ce thread (inbox + réponses) ?")) return;
      try {
        await axios.delete(`${API}/api/contact/threads/${this.current.id}`);
        this.toast.success("Thread supprimé.");
        this.current = null; this.thread = null;
        await this.fetchList();
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de la suppression.");
      }
    },

    async bulkSetStatus(s) {
      if (!this.selectedIds.length) return;
      try {
        await axios.post(`${API}/api/contact/threads/bulk/status`, { ids: this.selectedIds, status: s });
        this.toast.success("Mise à jour effectuée.");
        this.selectedIds = [];
        await this.fetchList();
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de l’opération.");
      }
    },

    /* ---------- Helpers réactivité PJ ---------- */
    patchAttachment(uid, patch) {
      const i = this.attachments.findIndex(a => a.uid === uid);
      if (i === -1) return;
      this.attachments = [
        ...this.attachments.slice(0, i),
        { ...this.attachments[i], ...patch },
        ...this.attachments.slice(i + 1),
      ];
    },

    /* ---------- Upload ---------- */
    openFileDialog() { this.$refs.fileInput?.click(); },
    onDragEnter() { this.dragActive = true; },
    onDragOver() { this.dragActive = true; },
    onDragLeave() { this.dragActive = false; },
    onDrop(e) {
      this.dragActive = false;
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) this.handleFiles(files);
    },
    onFilePick(e) {
      const files = Array.from(e.target.files || []);
      e.target.value = "";
      if (files.length) this.handleFiles(files);
    },
    handleFiles(files) {
      const room = this.MAX_FILES - this.attachments.length;
      const batch = files.slice(0, Math.max(0, room));
      if (batch.length < files.length) {
        this.toast.info(`Limite: ${this.MAX_FILES} fichier(s). Les fichiers excédentaires ont été ignorés.`);
      }
      batch.forEach(file => {
        if (file.size > this.MAX_SIZE) {
          this.toast.error(`${file.name}: dépasse ${this.prettyBytes(this.MAX_SIZE)}.`);
          return;
        }
        const uid = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const item = {
          uid,
          name: file.name,
          size: file.size,
          mime: file.type || "",
          previewUrl: this.isImage(file.type) ? URL.createObjectURL(file) : null,
          uploading: true,
          progress: 1,
          error: null,
          url: null, path: null, diskPath: null,
        };
        this.attachments = [...this.attachments, item];
        this.uploadFile(file, item);
      });
    },

    cancelUpload(idx) {
      const a = this.attachments[idx];
      const c = this.uploadControllers[a.uid];
      if (c?.abort) c.abort();
    },

    async uploadFile(file, item) {
      const controller = new AbortController();
      this.uploadControllers[item.uid] = controller;

      let ticker = setInterval(() => {
        const a = this.attachments.find(x => x.uid === item.uid);
        if (!a || !a.uploading) return;
        const next = Math.min(95, (a.progress || 1) + 2);
        this.patchAttachment(item.uid, { progress: next });
      }, 400);

      const form = new FormData();
      form.append("file", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API}/api/upload`, true);

      xhr.upload.onprogress = (e) => {
        const total = e?.total ?? 0;
        const loaded = e?.loaded ?? 0;
        if (total > 0) {
          const pct = Math.max(1, Math.min(99, Math.round((loaded / total) * 100)));
          this.patchAttachment(item.uid, { progress: pct });
        }
      };

      xhr.onload = () => {
        try {
          const raw = xhr.responseText || "{}";
          const data = JSON.parse(raw);
          const payload = Array.isArray(data?.files) ? data.files[0] : (data?.file || data);

          this.patchAttachment(item.uid, {
            url: payload?.url || null,
            path: payload?.path || null,
            diskPath: payload?.diskPath || null,   // 👈 on garde le chemin disque si dispo
            name: payload?.name || item.name,
            size: payload?.size || item.size,
            mime: payload?.mime || payload?.contentType || item.mime,
            progress: 100,
            uploading: false,
            error: null,
          });
          this.toast.success("Fichier uploadé.");
        } catch (e) {
          console.error("[upload] parse error", e, xhr.responseText);
          this.patchAttachment(item.uid, { error: "Réponse invalide du serveur", uploading: false, progress: 0 });
          this.toast.error("Réponse invalide du serveur");
        }
      };

      const stopTicker = () => { if (ticker) { clearInterval(ticker); ticker = null; } };
      xhr.onloadend = stopTicker;
      xhr.onerror = () => { stopTicker(); this.patchAttachment(item.uid, { error: "Erreur réseau", uploading: false, progress: 0 }); this.toast.error("Erreur réseau"); };
      xhr.onabort = () => { stopTicker(); this.patchAttachment(item.uid, { error: "Upload annulé", uploading: false, progress: 0 }); };

      if (controller?.signal) {
        controller.signal.addEventListener("abort", () => { try { xhr.abort(); } catch { } }, { once: true });
      }

      xhr.send(form);
    },

    removeAttachment(idx) {
      const a = this.attachments[idx];
      if (a?.uploading) this.cancelUpload(idx);
      if (a?.previewUrl) URL.revokeObjectURL(a.previewUrl);
      this.attachments = [...this.attachments.slice(0, idx), ...this.attachments.slice(idx + 1)];
    },

    /* ---------- Composer ---------- */
    resetComposer() {
      this.reply = { subject: "", message: "", template: "" };
      this.attachments.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      this.attachments = [];
      this.progress = 0;
      this.sending = false;
    },

    /* ---------- Envoi de la réponse ---------- */
    async sendReply() {
      if (!this.current?.id) return;

      const readyAttachments = this.attachments
        .filter(a => !a.uploading && !a.error)
        .map(a => ({
          name: a.name, size: a.size, mime: a.mime,
          path: a.path || null,           // chemin web (statique)
          url: a.url || null,             // url publique
          diskPath: a.diskPath || null,   // 👈 chemin disque absolu si dispo
        }));

      this.sending = true;
      this.progress = 1;

      try {
        const payload = {
          subject: this.reply.subject,
          body: this.reply.message,      // backend attend "body"
          attachments: readyAttachments
        };

        await axios.post(`${API}/api/contact/threads/${this.current.id}/reply`, payload, {
          headers: { "Content-Type": "application/json" },
          onUploadProgress: () => {
            this.progress = Math.min(95, (this.progress || 1) + 4);
          }
        });

        this.progress = 100;
        this.toast.success("Réponse envoyée.");
        setTimeout(() => {
          this.progress = 0;
          this.sending = false;
          this.resetComposer();
          this.openThread(this.current.id);
        }, 300);
      } catch (err) {
        console.error("[sendReply] error", err);
        const msg = err?.response?.data?.error || err?.message || "Échec de l’envoi.";
        this.toast.error(msg);
        this.progress = 0;
        this.sending = false;
      }
    },

    closeThread() {
      this.current = null;
      this.thread = null;
    },

    closeModal() {
      this.progress = 0;
      this.$emit('close');
    }
  },
};
</script>