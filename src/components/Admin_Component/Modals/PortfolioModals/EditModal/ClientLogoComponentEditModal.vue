<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Card -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl animate-[modalIn_.2s_ease-out]"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-handshake"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier — Partenaires / Logos Clients
            </h2>
            <p class="text-ink-500 text-sm">Mettez à jour le titre de la section et la liste des logos.</p>
          </div>
          <button
            @click="$emit('close')"
            class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            aria-label="Fermer"
          >
            <i class="fas fa-xmark"></i>
          </button>
        </div>
      </div>

      <!-- Scrollable content -->
      <div class="overflow-y-auto max-h-[calc(90vh-64px-72px)] px-6 sm:px-8 py-6 space-y-8">
        <!-- Section Title -->
        <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-5 sm:p-6">
          <h3 class="text-ink-900 font-semibold mb-4 flex items-center gap-2">
            <i class="fas fa-heading text-brand-600"></i>
            Titre de la section
          </h3>

          <div class="grid grid-cols-1 gap-4">
            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
              <input
                type="text"
                v-model="editablePartnerTitle.titre"
                @blur="markHeaderTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  headerTouched.titre && headerErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: Nos partenaires"
              />
              <p v-if="headerTouched.titre && headerErrors.titre" class="mt-1 text-xs text-red-600">
                {{ headerErrors.titre }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
              <textarea
                v-model="editablePartnerTitle.description"
                rows="3"
                maxlength="300"
                @blur="markHeaderTouched('description')"
                :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  headerTouched.description && headerErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Bref texte d’introduction…"
              ></textarea>
              <p v-if="headerTouched.description && headerErrors.description" class="mt-1 text-xs text-red-600">
                {{ headerErrors.description }}
              </p>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editablePartnerTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- Toolbar -->
        <section>
          <h3 class="sr-only">Liste des logos</h3>
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un logo…"
              />
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="toggleAllSmart"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
              >
                <i :class="allExpanded ? 'fas fa-minus-square' : 'fas fa-plus-square'"></i>
                {{ allExpanded ? 'Tout fermer' : 'Tout ouvrir' }}
              </button>

              <button
                type="button"
                @click="addLogoRow"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
              >
                <i class="fas fa-plus"></i>
                Ajouter un logo
              </button>
            </div>
          </div>

          <!-- Logos list -->
          <div
            v-for="(logo, _i) in filteredLogos"
            :key="logo.id || getIndex(logo)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Row header -->
            <button
              type="button"
              class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(getIndex(logo))"
            >
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-image"></i>
              </span>

              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ logo.titre || `Logo ${getIndex(logo) + 1}` }}
              </span>

              <span
                v-if="!logo.id"
                class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium"
              >
                Nouveau
              </span>

              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateLogo(getIndex(logo))"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer"
                  title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(logo), logo.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer"
                >
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>

              <i
                class="fas fa-chevron-down text-ink-400 transition-transform duration-200"
                :class="{ 'rotate-180': isExpanded(getIndex(logo)) }"
              ></i>
            </button>

            <!-- Row details -->
            <div v-show="isExpanded(getIndex(logo))" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="logo.titre"
                    @blur="markLogoTouched(getIndex(logo), 'titre')"
                    :ref="el => setTitleRef(getIndex(logo), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      logosTouched[getIndex(logo)]?.titre && logosErrors[getIndex(logo)]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Entreprise X"
                  />
                  <p v-if="logosTouched[getIndex(logo)]?.titre && logosErrors[getIndex(logo)]?.titre" class="mt-1 text-xs text-red-600">
                    {{ logosErrors[getIndex(logo)].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="logo.description"
                    rows="3"
                    @blur="markLogoTouched(getIndex(logo), 'description')"
                    :ref="el => setDescRef(getIndex(logo), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      logosTouched[getIndex(logo)]?.description && logosErrors[getIndex(logo)]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Texte bref… (max 300 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="logosTouched[getIndex(logo)]?.description && logosErrors[getIndex(logo)]?.description" class="text-xs text-red-600">
                      {{ logosErrors[getIndex(logo)].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(logo) }}/300</span>
                  </div>
                </div>

                <!-- ImagePicker + Bibliothèque -->
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                    Image (drag & drop / bibliothèque)
                  </label>
                  <ImagePicker
                    v-model="logo.image_url"
                    :use-library="true"
                    @open-library="() => { library.activeIdx = getIndex(logo); library.show = true; }"
                  />
                  <p v-if="logosTouched[getIndex(logo)]?.image_url && logosErrors[getIndex(logo)]?.image_url" class="mt-1 text-xs text-red-600">
                    {{ logosErrors[getIndex(logo)].image_url }}
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                    Texte alternatif (alt)
                  </label>
                  <input
                    type="text"
                    v-model="logo.alt"
                    @blur="markLogoTouched(getIndex(logo), 'alt')"
                    :ref="el => setAltRef(getIndex(logo), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      logosTouched[getIndex(logo)]?.alt && logosErrors[getIndex(logo)]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Description de l’image"
                  />
                  <p v-if="logosTouched[getIndex(logo)]?.alt && logosErrors[getIndex(logo)]?.alt" class="mt-1 text-xs text-red-600">
                    {{ logosErrors[getIndex(logo)].alt }}
                  </p>
                </div>
              </div>

              <!-- Mobile actions -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(logo), logo.id)"
                  class="inline-flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  <i class="fas fa-trash-can"></i>
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Footer -->
      <div class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
        <button
          @click="$emit('close')"
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          Annuler
        </button>
        <button
          @click="saveChanges"
          type="button"
          :disabled="hasErrors || isSaving"
          :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i class="fas fa-floppy-disk"></i>
          <span v-if="!isSaving">Enregistrer</span>
          <span v-else>Enregistrement…</span>
        </button>
      </div>

      <!-- Confirm delete -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${logoToDeleteTitle || 'ce logo'} » ?`"
        @confirm="deleteLogo"
        @cancel="showConfirm = false"
      />
    </div>

    <!-- 📚 Bibliothèque d’images -->
    <FileLibraryModal
      :show="library.show"
      :multiple="false"
      :returnPathOnly="false"
      @close="library.show = false"
      @picked="onPickFromLibrary"
    />
  </div>
</template>

<script>
import http from "@/api/http";
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByCode } from "@/utils/pageUtils";

// 🔸 mêmes composants que ton exemple
import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";
import FileLibraryModal from "@/components/Admin_Component/Shared/ui/FileLibraryModal.vue";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "ClientLogoComponentEditModal",
  components: { ConfirmationModal, ImagePicker, FileLibraryModal },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true }, // { partnerTitle, logoList }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" },
  },
  data() {
    return {
      toast: null,
      editablePartnerTitle: {
        ...(this.data?.partnerTitle || {}),
        titre: this.data?.partnerTitle?.titre ?? "",
        description: this.data?.partnerTitle?.description ?? "",
      },
      editableLogoList: Array.isArray(this.data?.logoList)
        ? this.data.logoList.map(l => ({
            ...l,
            titre: l?.titre ?? "",
            description: l?.description ?? "",
            image_url: l?.image_url ?? "",
            alt: l?.alt ?? "",
          }))
        : [],
      // UI
      searchQuery: "",
      expanded: [],
      showConfirm: false,
      logoToDeleteIndex: null,
      logoToDeleteId: null,
      logoToDeleteTitle: null,
      isSaving: false,
      _snapshot: null,
      // validation
      headerTouched: { titre: false, description: false },
      logosTouched: [],
      // refs
      titleRefs: {}, descRefs: {}, urlRefs: {}, altRefs: {},
      // bibliothèque
      library: { show: false, activeIdx: null },
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    filteredLogos() {
      const q = (this.searchQuery || "").toLowerCase();
      if (!q) return this.editableLogoList;
      return this.editableLogoList.filter(l => {
        const t = (l.titre || "").toLowerCase();
        const d = (l.description || "").toLowerCase();
        return t.includes(q) || d.includes(q);
      });
    },
    headerErrors() {
      const desc = this.editablePartnerTitle?.description || "";
      return {
        titre: !(this.editablePartnerTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    logosErrors() {
      return this.editableLogoList.map(l => {
        const errors = { titre: null, description: null, image_url: null, alt: null };
        const title = (l.titre || "").trim();
        const desc = (l.description || "");
        const url = (l.image_url || "").trim();
        const alt = (l.alt || "").trim();

        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;
        // ✅ accepte http(s) OU path local /uploads/…
        if (url && !/^https?:\/\//i.test(url) && !url.startsWith("/uploads/")) {
          errors.image_url = "URL invalide (http/https) ou path /uploads/…";
        }
        if (url && !alt) errors.alt = "Requis si une image est fournie.";
        return errors;
      });
    },
    hasErrors() {
      if (this.headerErrors.titre) return true;
      return this.logosErrors.some(e => e.titre || e.description || e.image_url || e.alt);
    },
    allExpanded() {
      const total = this.editableLogoList.length;
      if (total === 0) return false;
      const openCount = this.expanded.filter(Boolean).length;
      return openCount === total;
    },
  },
  methods: {
    // 📚 Bibliothèque — callback
    onPickFromLibrary(valueOrArray) {
      const value = Array.isArray(valueOrArray) ? valueOrArray[0] : valueOrArray;
      if (this.library.activeIdx != null && value) {
        this.editableLogoList[this.library.activeIdx].image_url = value;
        this.markLogoTouched(this.library.activeIdx, "image_url");
      }
      this.library.show = false;
      this.library.activeIdx = null;
    },

    // refs
    setTitleRef(i, el) { if (el) this.titleRefs[i] = el; },
    setDescRef(i, el) { if (el) this.descRefs[i] = el; },
    setUrlRef(i, el) { if (el) this.urlRefs[i] = el; },
    setAltRef(i, el) { if (el) this.altRefs[i] = el; },
    focusFirstField(i) {
      const el = this.titleRefs[i] || this.descRefs[i] || this.urlRefs[i] || this.altRefs[i];
      if (el && typeof el.focus === "function") el.focus();
    },
    focusFirstErrorField() {
      if (this.headerErrors.titre) {
        const headerInput = this.$el.querySelector("input[type='text']");
        if (headerInput) { headerInput.focus(); return; }
      }
      for (let i = 0; i < this.logosErrors.length; i++) {
        const e = this.logosErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
        if (e.image_url && this.urlRefs[i]) { this.urlRefs[i].focus(); return; }
        if (e.alt && this.altRefs[i]) { this.altRefs[i].focus(); return; }
      }
    },

    // indices / helpers
    getIndex(l) { return this.editableLogoList.indexOf(l); },
    descCount(l) { return (l?.description || "").length; },
    resolveId(obj) {
      const raw = obj && obj.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
      const str = String(raw);
      if (/^\d+$/.test(str)) return Number(str);
      return null;
    },

    // touched
    markHeaderTouched(field) { this.headerTouched[field] = true; },
    markLogoTouched(idx, field) {
      if (!this.logosTouched[idx]) {
        this.logosTouched[idx] = { titre: false, description: false, image_url: false, alt: false };
      }
      this.logosTouched[idx][field] = true;
    },

    // accordion
    isExpanded(i) { return !!this.expanded[i]; },
    toggle(i) {
      const next = [...this.expanded];
      next[i] = !next[i];
      this.expanded = next;
      if (this.expanded[i]) this.$nextTick(() => this.focusFirstField(i));
    },
    toggleAllSmart() {
      const total = this.editableLogoList.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableLogoList.map(() => shouldOpen);
    },

    // list ops
    addLogoRow() {
      const blank = { titre: "", description: "", image_url: "", alt: "" };
      this.editableLogoList.push(blank);
      this.expanded = this.editableLogoList.map((_, i) => i === this.editableLogoList.length - 1);
      this.logosTouched.push({ titre: false, description: false, image_url: false, alt: false });
      this.$nextTick(() => this.focusFirstField(this.editableLogoList.length - 1));
    },
    duplicateLogo(idx) {
      const src = this.editableLogoList[idx];
      const copy = { ...src, id: null, titre: `${src.titre || "Logo"} (copie)` };
      this.editableLogoList.splice(idx + 1, 0, copy);
      this.expanded = this.editableLogoList.map((_, i) => (i === idx + 1 ? true : this.expanded[i] || false));
      this.logosTouched.splice(idx + 1, 0, {
        titre: true, description: !!copy.description, image_url: !!copy.image_url, alt: !!copy.alt
      });
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },

    // delete (optimistic + rollback)
    confirmDeletion(index, id) {
      this.logoToDeleteIndex = index;
      this.logoToDeleteId = id ?? null;
      const l = this.editableLogoList?.[index];
      this.logoToDeleteTitle = l?.titre || `Logo ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteLogo() {
      try {
        if (!this.logoToDeleteId) {
          this.editableLogoList.splice(this.logoToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          this.toast.success("Logo retiré.");
          return;
        }
        const idx = this.logoToDeleteIndex;
        const removed = this.editableLogoList.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;

        // delete image if exists
        try {
          const { data: imgs = [] } = await http.get("images", { params: { contenu_id: this.logoToDeleteId } });
          const img = Array.isArray(imgs) ? imgs[0] : null;
          if (img?.id) await http.delete(`images/${img.id}`);
        } catch {}

        const resp = await fetch(`${API_BASE}/api/client-logo/${this.logoToDeleteId}`, { method: "DELETE" });
        if (!resp.ok) {
          // rollback
          this.editableLogoList.splice(idx, 0, removed);
          let errMsg = "Erreur lors de la suppression";
          try { const e = await resp.json(); if (e?.message) errMsg = e.message; } catch {}
          throw new Error(errMsg);
        }

        this.toast.success("Logo supprimé avec succès !");
      } catch (e) {
        this.showConfirm = false;
        this.toast.error(e?.message || "Erreur lors de la suppression.");
        console.error(e);
      }
    },

    // ===== /api/images (Option 1) =====
    async upsertImageForContenu(contenuId, imageUrl, altText) {
      try {
        const url = (imageUrl || "").trim();
        const alt = (altText || "").trim();

        if (!contenuId) return;

        if (!url) {
          // suppression de l'image existante s'il y en a une
          const { data: imgs = [] } = await http.get("images", { params: { contenu_id: contenuId } });
          const current = Array.isArray(imgs) ? imgs[0] : null;
          if (current?.id) {
            await http.delete(`images/${current.id}`);
          }
          return;
        }

        // upsert par contenu (⚠️ body requis)
        await http.put(`images/by-contenu/${contenuId}`, {
          contenu_id: Number(contenuId),
          image_url: url,
          alt: alt || null,
        });
      } catch (e) {
        console.warn("[ClientLogoEditModal] upsertImageForContenu failed:", e?.response?.data || e);
      }
    },

    async resolvePageId() {
      let pageIdNum = Number(this.pageId);
      if (Number.isFinite(pageIdNum) && pageIdNum > 0) return pageIdNum;

      const lang = (this.langue || "fr").trim() || "fr";
      const resolved = await fetchPageIdByCode(this.pageCode || "home", lang);
      pageIdNum = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(pageIdNum) && pageIdNum > 0 ? pageIdNum : null;
    },

    // SAVE (texte + images via /api/images)
    async saveChanges() {
      try {
        if (this.isSaving) return;

        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          return;
        }

        this.isSaving = true;
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editablePartnerTitle)),
          list: JSON.parse(JSON.stringify(this.editableLogoList)),
        };

        // 1) Resolve page_id
        const pageIdNum = await this.resolvePageId();
        if (!pageIdNum) {
          this.toast.error("Identifiant de page introuvable (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        // 2) Créer les nouveaux logos (sans id)
        for (const l of this.editableLogoList) {
          const lid = this.resolveId(l);
          if (!lid) {
            const payload = {
              titre: (l.titre || "").trim(),
              description: (l.description || "").trim(),
              page_id: pageIdNum,
            };
            const { data } = await http.post("client-logo", payload);
            const newId = data?.id ?? data?.insertId ?? null;
            if (newId) {
              l.id = newId;
            }
          }
        }

        // 3) PUT bulk (titre + items SANS images)
        //    récupère l’id du titre si nécessaire via GET agrégé
        const titleId = Number(this.editablePartnerTitle?.id);
        if (!Number.isFinite(titleId) || titleId <= 0) {
          const { data } = await http.get("client-logo", { params: { page_id: pageIdNum } });
          const tid = Number(data?.title?.id);
          if (Number.isFinite(tid) && tid > 0) this.editablePartnerTitle.id = tid;
        }

        const partnerTitlePayload = {
          id: this.editablePartnerTitle?.id,
          titre: (this.editablePartnerTitle?.titre || "").trim(),
          description: (this.editablePartnerTitle?.description || "").trim(),
        };

        if (!partnerTitlePayload.id) {
          this.toast.error("ID du titre introuvable (partnerTitle.id). Rechargez la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const logoListPayload = this.editableLogoList
          .filter(l => this.resolveId(l))
          .map(l => ({
            id: Number(this.resolveId(l)),
            titre: (l.titre || "").trim(),
            description: (l.description || "").trim(),
          }));

        await http.put("client-logo", {
          partnerTitle: partnerTitlePayload,
          logoList: logoListPayload,
        });

        // 4) Upsert images via /api/images
        for (const l of this.editableLogoList) {
          const cid = this.resolveId(l);
          if (!cid) continue;
          await this.upsertImageForContenu(cid, l.image_url, l.alt);
        }

        this.toast.success("Section Partenaires sauvegardée.");
        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");
      } catch (e) {
        // rollback
        if (this._snapshot) {
          this.editablePartnerTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableLogoList = JSON.parse(JSON.stringify(this._snapshot.list));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        console.error("[ClientLogoEditModal] saveChanges error:", e);
        this.toast.error(e?.message || "Erreur lors de la sauvegarde");
      }
    },
  },
  mounted() {
    this.expanded = this.editableLogoList.map(() => false);
    this.logosTouched = this.editableLogoList.map(() => ({ titre: false, description: false, image_url: false, alt: false }));
    if (this.logosTouched.length !== this.editableLogoList.length) {
      this.logosTouched = this.editableLogoList.map((_, i) => this.logosTouched[i] || { titre: false, description: false, image_url: false, alt: false });
    }
  },
};
</script>

<style scoped>
@keyframes modalIn {
  from { opacity: 0; transform: translateY(6px) scale(.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.rotate-180 { transform: rotate(180deg); }
</style>
