<template>
  <div
    v-if="show"
    class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
  >
    <div
      class="relative w-[min(1200px,92vw)] max-h-[88vh] overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-2xl"
      role="dialog" aria-modal="true"
    >
      <!-- Header -->
      <div class="px-5 sm:px-6 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
        <span class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <i class="fas fa-images"></i>
        </span>
        <div class="min-w-0">
          <h2 class="text-base sm:text-lg font-semibold text-ink-900">Bibliothèque d’images</h2>
          <p class="text-xs text-ink-500 truncate">
            Glissez & déposez pour l’uploader, ou cliquez sur un élément pour le sélectionner.
          </p>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <!-- recherche -->
          <div class="relative hidden sm:block">
            <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
            <input
              v-model.trim="q"
              type="search"
              placeholder="Rechercher…"
              class="w-[260px] rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2 shadow-sm
                     focus:border-brand-400 focus:ring-2 focus:ring-brand-300 text-sm"
            />
          </div>

          <!-- toggle multi -->
          <button
            type="button"
            @click="multipleMode = !multipleMode; if (!multipleMode) { selected.clear(); }"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium border transition"
            :class="multipleMode
              ? 'bg-brand-50 text-brand-700 border-brand-200'
              : 'bg-ink-50 text-ink-700 border-ink-200 hover:bg-ink-100'"
            title="Activer/Désactiver la sélection multiple"
          >
            <i class="fas" :class="multipleMode ? 'fa-check-square' : 'fa-square'"></i>
            Sélection multiple
          </button>

          <button
            type="button"
            @click="$emit('close')"
            class="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-400 hover:text-ink-700 hover:bg-ink-50"
            aria-label="Fermer"
          >
            <i class="fas fa-xmark"></i>
          </button>
        </div>
      </div>

      <!-- Drag & drop + browse + search (mobile) -->
      <div class="px-5 sm:px-6 py-3 border-b border-gray-100">
        <div class="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div
            class="flex-1 rounded-lg border border-dashed border-ink-300 bg-ink-25 p-3 text-xs text-ink-500"
            @dragover.prevent="isDropping = true"
            @dragleave.prevent="isDropping = false"
            @drop.prevent="onDrop"
            :class="isDropping ? 'ring-2 ring-brand-300 border-brand-300' : ''"
          >
            <span class="font-semibold">Glissez & déposez</span> ici pour envoyer un fichier (10 Mo max).
          </div>
          <div class="flex items-center gap-2">
            <label class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium
                           bg-white border border-gray-300 hover:bg-ink-50 cursor-pointer">
              <i class="fas fa-folder-open text-ink-600"></i>
              Parcourir…
              <input type="file" class="hidden" accept="image/*" @change="onFileChange" />
            </label>
            <div class="sm:hidden relative">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="q"
                type="search"
                placeholder="Rechercher…"
                class="w-[220px] rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2 shadow-sm
                       focus:border-brand-400 focus:ring-2 focus:ring-brand-300 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Grid -->
      <div class="px-5 sm:px-6 py-5 overflow-auto" style="max-height: calc(88vh - 176px);">
        <div class="grid gap-4" :class="gridCols">
          <div
            v-for="item in filtered"
            :key="item.path"
            class="group relative rounded-xl border border-gray-200 bg-white shadow-soft overflow-hidden"
            :class="selected.has(item.path) ? 'ring-2 ring-brand-400' : ''"
            @click="pick(item)"
          >
            <img
              :src="item.url"
              class="w-full h-40 object-cover"
              :alt="item.name"
              loading="lazy"
            />

            <!-- SELECTION BADGE (top-left) -->
            <button
              type="button"
              class="select-badge"
              :class="selected.has(item.path) ? 'is-selected' : (multipleMode ? 'is-idle' : 'is-hidden')"
              @click.stop="pick(item)"
              :aria-pressed="selected.has(item.path) ? 'true' : 'false'"
              aria-label="Sélectionner"
            >
              <i v-if="selected.has(item.path)" class="fas fa-check"></i>
              <span v-else class="dot"></span>
            </button>

            <!-- Action buttons (top-right, vertical) -->
            <div
              class="absolute top-2 right-2 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
              @click.stop
            >
              <button
                type="button"
                class="glass-btn glass-open"
                @click="openInNewTab(item)"
                title="Ouvrir"
                aria-label="Ouvrir"
              >
                <i class="fa-regular fa-eye"></i>
              </button>
              <button
                type="button"
                class="glass-btn glass-del"
                @click="askDeleteOne(item)"
                title="Supprimer"
                aria-label="Supprimer"
              >
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>

            <!-- filename -->
            <div class="px-3 py-2 border-t border-gray-100">
              <div class="text-[12px] text-ink-700 truncate" :title="item.name">{{ item.name }}</div>
              <div class="text-[11px] text-ink-400">{{ formatSize(item.size) }}</div>
            </div>
          </div>
        </div>

        <!-- empty -->
        <div v-if="!loading && filtered.length === 0" class="text-center py-12 text-ink-500">
          Aucune image.
        </div>
      </div>

      <!-- Footer -->
      <div class="px-5 sm:px-6 py-4 border-t border-gray-100 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <button
            v-if="multipleMode && selected.size"
            type="button"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700"
            @click="askDeleteBulk"
          >
            <i class="fas fa-trash"></i> Supprimer ({{ selected.size }})
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
            @click="$emit('close')"
          >
            Fermer
          </button>
        </div>
      </div>

      <!-- Confirmations -->
      <ConfirmationModal
        v-if="confirm.open && confirm.mode === 'one'"
        :message="`Supprimer définitivement « ${confirm.payload?.name} » ?`"
        @confirm="deleteOne(confirm.payload)"
        @cancel="confirm = { open:false, mode:null, payload:null }"
      />
      <ConfirmationModal
        v-if="confirm.open && confirm.mode === 'bulk'"
        :message="`Supprimer définitivement ${selected.size} fichier(s) sélectionné(s) ?`"
        @confirm="deleteBulk"
        @cancel="confirm = { open:false, mode:null, payload:null }"
      />
    </div>
  </div>
</template>

<script>
import http from "@/api/http";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";

export default {
  name: "FileLibraryModal",
  components: { ConfirmationModal },
  props: {
    show: { type: Boolean, default: false },
    multiple: { type: Boolean, default: false },
    returnPathOnly: { type: Boolean, default: false },
  },
  emits: ["close", "pick", "picked"],
  data() {
    return {
      items: [],
      loading: false,
      q: "",
      isDropping: false,
      multipleMode: false, // désactivé par défaut
      selected: new Set(),
      confirm: { open: false, mode: null, payload: null },
    };
  },
  computed: {
    filtered() {
      const q = this.q.toLowerCase();
      if (!q) return this.items;
      return this.items.filter((i) => i.name.toLowerCase().includes(q));
    },
    gridCols() {
      return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
    },
  },
  watch: {
    show(val) {
      if (val) {
        this.refresh();
        this.multipleMode = !!this.multiple; // on suit la prop, mais reste false par défaut
        this.selected.clear();
      }
    },
  },
  methods: {
    async refresh() {
      try {
        this.loading = true;
        const { data } = await http.get("files/images", { params: { page: 1, pageSize: 200 } });
        this.items = Array.isArray(data?.items) ? data.items : [];
      } catch (e) {
        console.error("[FileLibrary] list error:", e);
      } finally {
        this.loading = false;
      }
    },
    formatSize(n) {
      if (!Number.isFinite(n)) return "";
      if (n < 1024) return `${n} o`;
      if (n < 1024 * 1024) return `${Math.round(n / 1024)} Ko`;
      return `${(n / (1024 * 1024)).toFixed(1)} Mo`;
    },
    async onFileChange(e) {
      const file = e.target?.files?.[0];
      if (file) await this.uploadFile(file);
      e.target.value = "";
    },
    async onDrop(e) {
      this.isDropping = false;
      const file = e.dataTransfer?.files?.[0];
      if (file) await this.uploadFile(file);
    },
    async uploadFile(file) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        await http.post("upload/image", fd, { headers: { "Content-Type": "multipart/form-data" } });
        await this.refresh();
      } catch (e) {
        console.error("[FileLibrary] upload error:", e);
      }
    },
    pick(item) {
      if (this.multipleMode) {
        if (this.selected.has(item.path)) this.selected.delete(item.path);
        else this.selected.add(item.path);
        return;
      }
      const value = this.returnPathOnly ? item.path : item.url;
      this.$emit("pick", value);
      this.$emit("picked", value);
      this.$emit("close");
    },
    openInNewTab(item) {
      window.open(item.url, "_blank", "noopener");
    },
    askDeleteOne(item) {
      this.confirm = { open: true, mode: "one", payload: item };
    },
    async deleteOne(item) {
      try {
        await http.delete("files/images", { params: { path: item.path } });
        this.confirm = { open: false, mode: null, payload: null };
        this.selected.delete(item.path);
        await this.refresh();
      } catch (e) {
        console.error("[FileLibrary] delete one error:", e);
      }
    },
    askDeleteBulk() {
      if (!this.selected.size) return;
      this.confirm = { open: true, mode: "bulk", payload: null };
    },
    async deleteBulk() {
      try {
        const paths = Array.from(this.selected);
        await http.post("files/images/bulk-delete", { paths });
        this.confirm = { open: false, mode: null, payload: null };
        this.selected.clear();
        await this.refresh();
      } catch (e) {
        console.error("[FileLibrary] bulk delete error:", e);
      }
    },
  },
};
</script>

<style scoped>
/* Glassy action buttons (top-right) */
.glass-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  width: 32px;
  border-radius: 9999px;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: background 0.25s ease, transform 0.2s ease;
}
.glass-btn:hover { transform: scale(1.05); }
.glass-open { background: rgba(37, 99, 235, 0.35); }
.glass-open:hover { background: rgba(37, 99, 235, 0.6); }
.glass-del  { background: rgba(220, 38, 38, 0.35); }
.glass-del:hover  { background: rgba(220, 38, 38, 0.6); }

/* Selection badge (top-left) */
.select-badge {
  position: absolute;
  top: .5rem; left: .5rem;
  height: 28px; width: 28px;
  border-radius: 9999px;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(255,255,255,.25);
  backdrop-filter: blur(8px);
  transition: background .2s ease, transform .16s ease, opacity .16s ease;
}
.select-badge.is-hidden { opacity: 0; pointer-events: none; }
.select-badge.is-idle   { background: rgba(255,255,255,.22); }
.select-badge.is-idle .dot {
  height: 10px; width: 10px; border-radius: 9999px;
  background: rgba(255,255,255,.7);
}
.select-badge.is-selected {
  background: rgba(37, 99, 235, .88);
  color: #fff;
  box-shadow: 0 6px 18px rgba(37,99,235,.35);
}
.select-badge.is-selected i { font-size: 12px; line-height: 1; }
.select-badge:hover { transform: scale(1.06); }
</style>
