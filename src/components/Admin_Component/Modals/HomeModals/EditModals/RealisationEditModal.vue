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
      role="dialog" aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-diagram-project"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier — Réalisations
            </h2>
            <p class="text-ink-500 text-sm">
              Mettez à jour le titre de la section et les éléments (stats / réalisations).
            </p>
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
              <label for="real-title" class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Titre
              </label>
              <input
                id="real-title"
                type="text"
                v-model="editableTitle.titre"
                @blur="markHeaderTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  headerTouched.titre && headerErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: Nos réalisations"
              />
              <p v-if="headerTouched.titre && headerErrors.titre" class="mt-1 text-xs text-red-600">
                {{ headerErrors.titre }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Description
              </label>
              <textarea
                v-model="editableTitle.description"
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
                {{ (editableTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- Toolbar -->
        <section>
          <h3 class="sr-only">Liste des éléments</h3>
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un élément…"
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
                @click="addItem"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
              >
                <i class="fas fa-plus"></i>
                Ajouter une réalisation
              </button>
            </div>
          </div>

          <!-- Items -->
          <div
            v-for="(item, _i) in filteredItems"
            :key="item.id || getIndex(item)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Row header -->
            <button
              type="button"
              class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(getIndex(item))"
            >
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-chart-column"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ item.titre || `Élément ${getIndex(item) + 1}` }}
              </span>
              <span v-if="!item.id" class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>

              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateItem(getIndex(item))"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer"
                  title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(item), item.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer"
                >
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>

              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200" :class="{ 'rotate-180': isExpanded(getIndex(item)) }"></i>
            </button>

            <!-- Row details -->
            <div v-show="isExpanded(getIndex(item))" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="item.titre"
                    @blur="markItemTouched(getIndex(item), 'titre')"
                    :ref="el => setTitleRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[getIndex(item)]?.titre && itemsErrors[getIndex(item)]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Projets"
                  />
                  <p v-if="itemsTouched[getIndex(item)]?.titre && itemsErrors[getIndex(item)]?.titre" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[getIndex(item)].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description / valeur</label>
                  <textarea
                    v-model="item.description"
                    rows="3"
                    @blur="markItemTouched(getIndex(item), 'description')"
                    :ref="el => setDescRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      itemsTouched[getIndex(item)]?.description && itemsErrors[getIndex(item)]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: 99% / 78 / “+ de 120 clients” (max 300 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="itemsTouched[getIndex(item)]?.description && itemsErrors[getIndex(item)]?.description" class="text-xs text-red-600">
                      {{ itemsErrors[getIndex(item)].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(item) }}/300</span>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">URL de l’image</label>
                  <input
                    type="text"
                    v-model="item.image_url"
                    @blur="markItemTouched(getIndex(item), 'image_url')"
                    :ref="el => setUrlRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[getIndex(item)]?.image_url && itemsErrors[getIndex(item)]?.image_url ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="https://…"
                  />
                  <p v-if="itemsTouched[getIndex(item)]?.image_url && itemsErrors[getIndex(item)]?.image_url" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[getIndex(item)].image_url }}
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Texte alternatif (alt)</label>
                  <input
                    type="text"
                    v-model="item.alt"
                    @blur="markItemTouched(getIndex(item), 'alt')"
                    :ref="el => setAltRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[getIndex(item)]?.alt && itemsErrors[getIndex(item)]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Description de l’image"
                  />
                  <p v-if="itemsTouched[getIndex(item)]?.alt && itemsErrors[getIndex(item)]?.alt" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[getIndex(item)].alt }}
                  </p>
                </div>
              </div>

              <!-- Row footer actions (mobile) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(item), item.id)"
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

      <!-- Confirm -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${itemToDeleteTitle || 'cet élément'} » ?`"
        @confirm="deleteItem"
        @cancel="showConfirm = false"
      />
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "RealisationEditModal",
  components: { ConfirmationModal },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true }, // { realisationTitle, realisationStats }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "realisation" },
  },
  data() {
    return {
      toast: null,
      editableTitle: {
        ...(this.data?.realisationTitle || {}),
        titre: this.data?.realisationTitle?.titre ?? "",
        description: this.data?.realisationTitle?.description ?? "",
      },
      editableItems: Array.isArray(this.data?.realisationStats)
        ? this.data.realisationStats.map(s => ({
            ...s,
            titre: s?.titre ?? "",
            description: s?.description ?? "",
            image_url: s?.image_url ?? "",
            alt: s?.alt ?? "",
          }))
        : [],
      // UI state
      searchQuery: "",
      expanded: [],
      showConfirm: false,
      itemToDeleteIndex: null,
      itemToDeleteId: null,
      itemToDeleteTitle: null,
      // validation/touched
      headerTouched: { titre: false, description: false },
      itemsTouched: [],
      // focus refs
      titleRefs: {}, descRefs: {}, urlRefs: {}, altRefs: {},
      // save
      isSaving: false,
      _snapshot: null,
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    filteredItems() {
      const q = (this.searchQuery || "").toLowerCase();
      if (!q) return this.editableItems;
      return this.editableItems.filter(s => {
        const t = (s.titre || "").toLowerCase();
        const d = (s.description || "").toLowerCase();
        return t.includes(q) || d.includes(q);
      });
    },
    headerErrors() {
      const desc = this.editableTitle?.description || "";
      return {
        titre: !(this.editableTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    itemsErrors() {
      return this.editableItems.map(s => {
        const errors = { titre: null, description: null, image_url: null, alt: null };
        const title = (s.titre || "").trim();
        const desc = (s.description || "");
        const url = (s.image_url || "").trim();
        const alt = (s.alt || "").trim();
        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;
        if (url && !/^https?:\/\/.+/i.test(url)) errors.image_url = "URL invalide (http ou https).";
        if (url && !alt) errors.alt = "Requis si une image est fournie.";
        return errors;
      });
    },
    hasErrors() {
      if (this.headerErrors.titre) return true;
      return this.itemsErrors.some(e => e.titre || e.description || e.image_url || e.alt);
    },
    allExpanded() {
      const total = this.editableItems.length;
      if (total === 0) return false;
      return this.expanded.length === total && this.expanded.every(Boolean);
    },
  },
  methods: {
    // refs setters
    setTitleRef(i, el) { if (el) this.titleRefs[i] = el; },
    setDescRef(i, el) { if (el) this.descRefs[i] = el; },
    setUrlRef(i, el)  { if (el) this.urlRefs[i]  = el; },
    setAltRef(i, el)  { if (el) this.altRefs[i]  = el; },
    focusFirstField(i) {
      const el = this.titleRefs[i] || this.descRefs[i] || this.urlRefs[i] || this.altRefs[i];
      if (el && typeof el.focus === "function") el.focus();
    },
    focusFirstErrorField() {
      if (this.headerErrors.titre) {
        const headerInput = this.$el.querySelector("#real-title");
        if (headerInput) { headerInput.focus(); return; }
      }
      for (let i = 0; i < this.itemsErrors.length; i++) {
        const e = this.itemsErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
        if (e.image_url && this.urlRefs[i]) { this.urlRefs[i].focus(); return; }
        if (e.alt && this.altRefs[i]) { this.altRefs[i].focus(); return; }
      }
    },

    // helpers
    getIndex(item) { return this.editableItems.indexOf(item); },
    descCount(s) { return (s?.description || "").length; },
    resolveId(s) {
      const raw = s && s.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
      const str = String(raw);
      if (/^\d+$/.test(str)) return Number(str);
      return null;
    },

    // touched
    markHeaderTouched(field) { this.headerTouched[field] = true; },
    markItemTouched(idx, field) {
      if (!this.itemsTouched[idx]) {
        this.itemsTouched[idx] = { titre: false, description: false, image_url: false, alt: false };
      }
      this.itemsTouched[idx][field] = true;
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
      const total = this.editableItems.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableItems.map(() => shouldOpen);
    },

    // list ops
    addItem() {
      const blank = { titre: "", description: "", image_url: "", alt: "" };
      this.editableItems.push(blank);
      this.itemsTouched.push({ titre: false, description: false, image_url: false, alt: false });
      this.expanded = this.editableItems.map((_, i) => i === this.editableItems.length - 1);
      this.$nextTick(() => this.focusFirstField(this.editableItems.length - 1));
    },
    duplicateItem(idx) {
      const src = this.editableItems[idx];
      const copy = { ...src, id: null, titre: `${src.titre || "Élément"} (copie)` };
      this.editableItems.splice(idx + 1, 0, copy);
      this.itemsTouched.splice(idx + 1, 0, { titre: true, description: !!copy.description, image_url: !!copy.image_url, alt: !!copy.alt });
      this.expanded = this.editableItems.map((_, i) => (i === idx + 1 ? true : this.expanded[i] || false));
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },

    // delete (optimistic + rollback)
    confirmDeletion(index, id) {
      this.itemToDeleteIndex = index;
      this.itemToDeleteId = id ?? null;
      const s = this.editableItems?.[index];
      this.itemToDeleteTitle = s?.titre || `Élément ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteItem() {
      try {
        if (!this.itemToDeleteId) {
          this.editableItems.splice(this.itemToDeleteIndex, 1);
          this.itemsTouched.splice(this.itemToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          this.toast.success("Élément retiré.");
          return;
        }
        const idx = this.itemToDeleteIndex;
        const removed = this.editableItems.splice(idx, 1)[0];
        const removedTouched = this.itemsTouched.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;

        const resp = await fetch(`${API_BASE}/api/realisation/${this.itemToDeleteId}`, { method: "DELETE" });
        if (!resp.ok) {
          // rollback
          this.editableItems.splice(idx, 0, removed);
          this.itemsTouched.splice(idx, 0, removedTouched || { titre: false, description: false, image_url: false, alt: false });
          let errMsg = "Erreur lors de la suppression";
          try { const e = await resp.json(); if (e?.message) errMsg = e.message; } catch {}
          throw new Error(errMsg);
        }
        this.toast.success("Élément supprimé avec succès !");
      } catch (e) {
        this.showConfirm = false;
        this.toast.error(e?.message || "Erreur lors de la suppression.");
        console.error("[RealisationEditModal] deleteItem error:", e);
      }
    },

    // images: upsert (optionnel)
    async upsertImageForContenu(contenuId, imageUrl, altText) {
      try {
        const { data: existing = [] } = await axios.get(`${API_BASE}/api/images`, { params: { contenu_id: contenuId } });
        const current = Array.isArray(existing) ? existing[0] : null;

        const url = (imageUrl || "").trim();
        const alt = (altText || "").trim();

        if (!url) {
          if (current?.id) await axios.delete(`${API_BASE}/api/images/${current.id}`);
          return;
        }

        if (current?.id) {
          await axios.put(`${API_BASE}/api/images/${current.id}`, { image_url: url, alt: alt || null });
        } else {
          await axios.post(`${API_BASE}/api/images`, { contenu_id: contenuId, image_url: url, alt: alt || null });
        }
      } catch (e) {
        console.warn("[RealisationEditModal] upsertImageForContenu error:", e?.response?.data || e.message);
      }
    },

    // SAVE (create missing via POST, then bulk PUT)
    async saveChanges() {
      try {
        if (this.isSaving) return;

        // validations UI
        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          return;
        }

        this.isSaving = true;
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableTitle)),
          items: JSON.parse(JSON.stringify(this.editableItems)),
        };

        // page_id
        let pageIdNum = Number(this.pageId);
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          const lang = (this.langue || "fr").trim() || "fr";
          const resolved = await fetchPageIdByLangAndTitle(this.pageCode || "realisation", lang);
          pageIdNum = Number(resolved?.page_id ?? resolved?.id ?? resolved);
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          this.toast.error("Identifiant de page introuvable (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        // 1) POST for new items (no id)
        for (const s of this.editableItems) {
          const sid = this.resolveId(s);
          if (!sid) {
            const payload = {
              titre: (s.titre || "").trim(),
              description: (s.description || "").trim(),
              page_id: pageIdNum,
            };
            const { data } = await axios.post(`${API_BASE}/api/realisation`, payload);
            const newId = data?.id ?? data?.insertId ?? null;
            if (newId) {
              s.id = newId;
              // optionnel: créer image
              if ((s.image_url && s.image_url.trim()) || (s.alt && s.alt.trim())) {
                try { await this.upsertImageForContenu(newId, s.image_url, s.alt); } catch {}
              }
            }
          } else {
            // item existant: upsert image si champs modifiés
            if ((s.image_url && s.image_url.trim()) || (s.alt && s.alt.trim())) {
              try { await this.upsertImageForContenu(sid, s.image_url, s.alt); } catch {}
            } else {
              // si l'url est vide → supprime image liée si existante
              try { await this.upsertImageForContenu(sid, "", ""); } catch {}
            }
          }
        }

        // 2) PUT bulk: title + items (sans images)
        const titlePayload = {
          id: this.editableTitle?.id,
          titre: (this.editableTitle?.titre || "").trim(),
          description: (this.editableTitle?.description || "").trim(),
        };
        if (!titlePayload.id) {
          // essayer de le résoudre via /api/contenu
          try {
            const lang = (this.langue || "fr").trim() || "fr";
            const res = await fetch(`${API_BASE}/api/contenu?type=realisation_title&langue=${encodeURIComponent(lang)}`);
            if (res.ok) {
              const j = await res.json().catch(() => ({}));
              const tid = j?.singleContenu?.id;
              if (tid) titlePayload.id = tid;
            }
          } catch {}
        }
        if (!titlePayload.id) {
          this.toast.error("ID du titre introuvable (realisationTitle.id). Rechargez la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const listPayload = this.editableItems
          .filter(s => this.resolveId(s))
          .map(s => ({
            id: Number(this.resolveId(s)),
            titre: (s.titre || "").trim(),
            description: (s.description || "").trim(),
            image_url: (s.image_url || "").trim() || null,
            alt: (s.alt || "").trim(),
          }));

        await axios.put(`${API_BASE}/api/realisation`, {
          realisationTitle: titlePayload,
          realisationList: listPayload,
        });

        this.toast.success("Réalisations sauvegardées.");
        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");
      } catch (e) {
        // rollback
        if (this._snapshot) {
          this.editableTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableItems = JSON.parse(JSON.stringify(this._snapshot.items));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        console.error("[RealisationEditModal] saveChanges error:", e);
        this.toast.error(e?.message || "Erreur lors de la sauvegarde");
      }
    },
  },
  mounted() {
    this.expanded = this.editableItems.map(() => false);
    this.itemsTouched = this.editableItems.map(() => ({ titre: false, description: false, image_url: false, alt: false }));
    if (this.itemsTouched.length !== this.editableItems.length) {
      this.itemsTouched = this.editableItems.map((_, i) => this.itemsTouched[i] || { titre: false, description: false, image_url: false, alt: false });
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