<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Modal -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-briefcase"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">Modifier les études de cas</h2>
            <p class="text-ink-500 text-sm">Titre de section + liste des études de cas (avec image/alt).</p>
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
              <label for="section-title" class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
              <input
                id="section-title"
                type="text"
                v-model="editableCaseTitle.titre"
                @blur="markSectionTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.titre && sectionErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: Études de cas"
              />
              <p v-if="sectionTouched.titre && sectionErrors.titre" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.titre }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
              <textarea
                v-model="editableCaseTitle.description"
                rows="3"
                maxlength="300"
                @blur="markSectionTouched('description')"
                :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.description && sectionErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Bref texte d’introduction…"
              ></textarea>
              <p v-if="sectionTouched.description && sectionErrors.description" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.description }}
              </p>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editableCaseTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- List (accordion + tools) -->
        <section>
          <h3 class="sr-only">Liste des études de cas</h3>

          <!-- Toolbar -->
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher…"
              />
            </div>
            <div class="flex items-center gap-2">
              <button type="button" @click="toggleAllSmart" class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
                <i :class="allExpanded ? 'fas fa-minus-square' : 'fas fa-plus-square'"></i>
                {{ allExpanded ? 'Tout fermer' : 'Tout ouvrir' }}
              </button>
              <button type="button" @click="addCaseItem" class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">
                <i class="fas fa-plus"></i>
                Ajouter une étude
              </button>
            </div>
          </div>

          <!-- Items -->
          <div
            v-for="(item, idx) in editableCases"
            :key="item.id || item.__key || idx"
            v-if="matchesSearch(item)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Row header -->
            <button type="button" class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60" @click="toggle(idx)">
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-briefcase"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ item.titre || `Étude ${idx + 1}` }}
              </span>
              <span v-if="!item.id" class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button type="button" @click.stop="duplicateCase(idx)" class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50" aria-label="Dupliquer">
                  <i class="fas fa-clone"></i>
                </button>
                <button type="button" @click.stop="confirmDeletion(idx, item.id)" class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50" aria-label="Supprimer">
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200" :class="{ 'rotate-180': isExpanded(idx) }"></i>
            </button>

            <!-- Row details -->
            <div v-show="isExpanded(idx)" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="item.titre"
                    @blur="markItemTouched(idx, 'titre')"
                    :ref="el => setTitleRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[idx]?.titre && itemsErrors[idx]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Transformation digitale"
                  />
                  <p v-if="itemsTouched[idx]?.titre && itemsErrors[idx]?.titre" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[idx].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="item.description"
                    rows="3"
                    maxlength="300"
                    @blur="markItemTouched(idx, 'description')"
                    :ref="el => setDescRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      itemsTouched[idx]?.description && itemsErrors[idx]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Bref descriptif (max 300 caractères)..."
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="itemsTouched[idx]?.description && itemsErrors[idx]?.description" class="text-xs text-red-600">
                      {{ itemsErrors[idx].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(item) }}/300</span>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">URL de l'image</label>
                  <input
                    type="text"
                    v-model="item.image_url"
                    @blur="markItemTouched(idx, 'image_url')"
                    :ref="el => setUrlRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[idx]?.image_url && itemsErrors[idx]?.image_url ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="https://…"
                  />
                  <p v-if="itemsTouched[idx]?.image_url && itemsErrors[idx]?.image_url" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[idx].image_url }}
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Texte alternatif (alt)</label>
                  <input
                    type="text"
                    v-model="item.alt"
                    @blur="markItemTouched(idx, 'alt')"
                    :ref="el => setAltRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[idx]?.alt && itemsErrors[idx]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Description de l’image"
                  />
                  <p v-if="itemsTouched[idx]?.alt && itemsErrors[idx]?.alt" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[idx].alt }}
                  </p>
                </div>
              </div>

              <!-- Row footer (mobile) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button type="button" @click.stop="confirmDeletion(idx, item.id)" class="inline-flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium">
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
          @click="onCancel"
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          Annuler
        </button>
        <button
          @click="saveChanges"
          type="button"
          :disabled="hasErrors"
          :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i class="fas fa-floppy-disk"></i>
          Enregistrer
        </button>
      </div>

      <!-- Confirm delete -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${itemToDeleteTitle || 'cet élément'} » ?`"
        @confirm="deleteCase"
        @cancel="showConfirm = false"
      />
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import axios from "axios";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "CaseComponentEditModal",
  components: { ConfirmationModal },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true }, // { caseStudiesTitle, caseStudies }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "portfolio" },
  },
  data() {
    return {
      toast: null,

      editableCaseTitle: this.deepClone(this.data?.caseStudiesTitle) || {},
      editableCases: this.withLocalKeys(this.deepClone(this.data?.caseStudies) || []),

      // UI
      searchQuery: "",
      expanded: [],
      sectionTouched: { titre: false, description: false },
      itemsTouched: [],

      // delete
      showConfirm: false,
      itemToDeleteIndex: null,
      itemToDeleteId: null,
      itemToDeleteTitle: null,

      // save
      isSaving: false,
      _snapshot: null,
      _initialHash: null,

      // refs
      titleRefs: {},
      descRefs: {},
      urlRefs: {},
      altRefs: {},

      _localIds: 0,
      _onKeydown: null,
    };
  },
  created() {
    this.toast = useToast();
    console.log("[CaseEditModal] created props:", {
      langue: this.langue, pageId: this.pageId, pageCode: this.pageCode,
      titleId: this.editableCaseTitle?.id, items: (this.editableCases || []).length
    });
  },
  computed: {
    sectionErrors() {
      const desc = this.editableCaseTitle?.description || "";
      return {
        titre: !(this.editableCaseTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    itemsErrors() {
      return this.editableCases.map((s) => {
        const errors = { titre: null, image_url: null, description: null, alt: null };
        const title = (s.titre || "").replace(/\s+/g, " ").trim();
        const desc = s.description || "";
        const url = (s.image_url || "").trim();
        const alt = (s.alt || "").replace(/\s+/g, " ").trim();

        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;
        if (url && !/^https?:\/\/.+/i.test(url)) errors.image_url = "URL invalide (http ou https).";
        if (url && !alt) errors.alt = "Requis si une image est fournie.";
        return errors;
      });
    },
    hasErrors() {
      if (this.sectionErrors.titre) return true;
      return this.itemsErrors.some((e) => e.titre || e.image_url || e.description || e.alt);
    },
    allExpanded() {
      const total = this.editableCases.length;
      if (total === 0) return false;
      return this.expanded.length === total && this.expanded.every(Boolean);
    },
    hasUnsavedChanges() {
      try {
        const cur = JSON.stringify({ t: this.editableCaseTitle, s: this.editableCases });
        return this._initialHash !== cur;
      } catch { return false; }
    },
  },
  watch: {
    data: {
      deep: false,
      immediate: false,
      handler(val, oldVal) {
        if (!val || val === oldVal) return;
        console.log("[CaseEditModal] props.data changed:", val);
        this.editableCaseTitle = this.deepClone(val.caseStudiesTitle) || {};
        this.editableCases = this.withLocalKeys(this.deepClone(val.caseStudies) || []);
        this.expanded = this.editableCases.map(() => false);
        this.itemsTouched = this.editableCases.map(() => ({ titre: false, description: false, image_url: false, alt: false }));
        this.$nextTick(() => {
          try { this._initialHash = JSON.stringify({ t: this.editableCaseTitle, s: this.editableCases }); } catch {}
        });
      },
    },
  },
  methods: {
    // utils
    deepClone(o) { return JSON.parse(JSON.stringify(o ?? null)); },
    _nextLocalKey() { this._localIds += 1; return `local_${this._localIds}`; },
    withLocalKeys(arr) {
      return (arr || []).map(s => (s?.id ? s : { ...s, __key: s.__key || this._nextLocalKey() }));
    },

    // search
    matchesSearch(s) {
      const q = (this.searchQuery || "").toLowerCase();
      if (!q) return true;
      return ((s.titre || "").toLowerCase().includes(q) || (s.description || "").toLowerCase().includes(q));
    },

    // refs / focus
    setTitleRef(idx, el) { if (el) this.titleRefs[idx] = el; },
    setDescRef(idx, el) { if (el) this.descRefs[idx] = el; },
    setUrlRef(idx, el) { if (el) this.urlRefs[idx] = el; },
    setAltRef(idx, el) { if (el) this.altRefs[idx] = el; },
    focusFirstField(idx) {
      const el = this.titleRefs[idx] || this.descRefs[idx] || this.urlRefs[idx] || this.altRefs[idx];
      if (el && typeof el.focus === "function") el.focus();
    },
    focusFirstErrorField() {
      if (this.sectionErrors.titre) {
        const headerInput = this.$el.querySelector("#section-title");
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

    // UI state
    markSectionTouched(field) { this.sectionTouched[field] = true; },
    markItemTouched(idx, field) {
      if (!this.itemsTouched[idx]) this.itemsTouched[idx] = { titre: false, description: false, image_url: false, alt: false };
      this.itemsTouched[idx][field] = true;
    },
    descCount(s) { return (s?.description || "").length; },
    isExpanded(idx) { return !!this.expanded[idx]; },
    toggle(idx) {
      const arr = [...this.expanded];
      arr[idx] = !arr[idx];
      this.expanded = arr;
      if (this.expanded[idx]) this.$nextTick(() => this.focusFirstField(idx));
    },
    toggleAllSmart() {
      const total = this.editableCases.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableCases.map(() => shouldOpen);
    },
    addCaseItem() {
      const blank = { __key: this._nextLocalKey(), titre: "", description: "", image_url: "", alt: "" };
      this.editableCases.push(blank);
      this.expanded = this.editableCases.map((_, i) => i === this.editableCases.length - 1);
      this.itemsTouched.push({ titre: false, description: false, image_url: false, alt: false });
      this.$nextTick(() => this.focusFirstField(this.editableCases.length - 1));
    },
    duplicateCase(idx) {
      const src = this.editableCases[idx];
      const copy = { ...src, id: null, image_id: null, __key: this._nextLocalKey(), titre: `${src.titre || "Étude"} (copie)` };
      this.editableCases.splice(idx + 1, 0, copy);
      this.expanded = this.editableCases.map((_, i) => i === idx + 1 ? true : this.expanded[i] || false);
      this.itemsTouched.splice(idx + 1, 0, { titre: true, description: !!copy.description, image_url: !!copy.image_url, alt: !!copy.alt });
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },

    // delete flow
    confirmDeletion(index, id) {
      this.itemToDeleteIndex = index;
      this.itemToDeleteId = id;
      const s = this.editableCases?.[index];
      this.itemToDeleteTitle = s?.titre || `Étude ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteCase() {
      const toast = this.toast;
      try {
        if (!this.itemToDeleteId) {
          this.editableCases.splice(this.itemToDeleteIndex, 1);
          this.itemsTouched.splice(this.itemToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          toast.success("Élément retiré.");
          return;
        }

        const idx = this.itemToDeleteIndex;
        const removed = this.editableCases.splice(idx, 1)[0];
        const removedTouched = this.itemsTouched.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;

        const resp = await fetch(`${API_BASE}/api/case-component/${this.itemToDeleteId}`, { method: "DELETE" });
        if (!resp.ok) {
          // rollback
          this.editableCases.splice(idx, 0, removed);
          this.itemsTouched.splice(idx, 0, removedTouched || { titre: false, description: false, image_url: false, alt: false });
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.message || "Erreur lors de la suppression");
        }

        toast.success("Étude supprimée avec succès !");
      } catch (error) {
        this.showConfirm = false;
        toast.error(error?.message || "Erreur lors de la suppression.");
        console.error("[CaseEditModal] delete error:", error);
      }
    },

    // id helpers
    resolveId(s) {
      const raw = s && s.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
      if (/^\d+$/.test(String(raw))) return Number(raw);
      return null;
    },

    // image sync (préférence: image_id → PUT /api/images/:id ; sinon upsert by-contenu ; sinon POST)
    async syncImageForItem(item) {
      const contenuId = this.resolveId(item);
      if (!contenuId) return;

      const url = (item.image_url || "").trim();
      const alt = (item.alt || "").trim();

      // Rien à enregistrer ET pas d'image existante → rien à faire
      if (!url && !alt && !item.image_id) return;

      try {
        if (url || alt) {
          if (item.image_id) {
            console.log("[CaseEditModal] PUT image by id:", item.image_id, { url, alt });
            const { data: upd } = await axios.put(`${API_BASE}/api/images/${item.image_id}`, { image_url: url, alt });
            return upd;
          }
          // upsert by-contenu (si dispo)
          try {
            console.log("[CaseEditModal] upsert by-contenu:", contenuId, { url, alt });
            const { data: upserted } = await axios.put(`${API_BASE}/api/images/by-contenu/${contenuId}`, { image_url: url, alt });
            // si l’endpoint renvoie l’id, on le conserve
            if (upserted?.id && !item.image_id) item.image_id = upserted.id;
            return upserted;
          } catch (e1) {
            console.warn("[CaseEditModal] upsert by-contenu failed, fallback POST:", e1?.message || e1);
            const { data: created } = await axios.post(`${API_BASE}/api/images`, { contenu_id: contenuId, image_url: url, alt });
            if (created?.id) item.image_id = created.id;
            return created;
          }
        } else if (!url && !alt && item.image_id) {
          // Si l’utilisateur a tout effacé → optionnel: delete
          console.log("[CaseEditModal] DELETE image:", item.image_id);
          await axios.delete(`${API_BASE}/api/images/${item.image_id}`).catch(() => {});
          item.image_id = null;
        }
      } catch (e) {
        console.warn("[CaseEditModal] image sync warning:", e?.message || e);
      }
    },

    // save
    async saveChanges() {
      const toast = this.toast;
      try {
        if (this.isSaving) return;
        this.isSaving = true;

        // snapshot
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableCaseTitle)),
          items: JSON.parse(JSON.stringify(this.editableCases)),
        };

        // validate
        if (this.hasErrors) {
          toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          this.isSaving = false;
          return;
        }

        // page_id requis
        let pageIdNum = Number(this.pageId);
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          console.warn("[CaseEditModal] pageId non fourni ou invalide. Assure-toi que ManageContentView transmet bien :page-id.");
          toast.error("page_id manquant — impossible d’enregistrer.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const BASE = API_BASE;

        // 1) CREATE nouveaux items (sans id)
        const createdIds = [];
        for (const s of this.editableCases) {
          const sid = this.resolveId(s);
          if (!sid) {
            const payload = {
              titre: (s.titre || "").trim(),
              description: (s.description || "").trim(),
              page_id: pageIdNum,
            };
            console.log("[CaseEditModal] POST /case-component payload:", payload);
            const { data } = await axios.post(`${BASE}/api/case-component`, payload);
            const newId = data?.id ?? data?.insertId ?? null;
            if (newId) {
              s.id = newId;
              createdIds.push(newId);
              // image initiale (optionnelle)
              if ((s.image_url && s.image_url.trim()) || (s.alt && s.alt.trim())) {
                try {
                  console.log("[CaseEditModal] POST image for new item:", newId);
                  const { data: createdImg } = await axios.post(`${BASE}/api/images`, {
                    contenu_id: newId,
                    image_url: s.image_url?.trim() || "",
                    alt: s.alt?.trim() || "",
                  });
                  if (createdImg?.id) s.image_id = createdImg.id;
                } catch (e) {
                  console.warn("[CaseEditModal] image not created (optional) for new item:", newId, e?.message || e);
                }
              }
            }
          }
        }

        // 2) BULK UPDATE (titre + items, SANS images)
        const caseTitlePayload = {
          id: this.editableCaseTitle?.id,
          titre: (this.editableCaseTitle?.titre || "").trim(),
          description: (this.editableCaseTitle?.description || "").trim(),
        };
        if (!caseTitlePayload.id) {
          toast.error("ID du titre introuvable. Recharge la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const caseListPayload = this.editableCases
          .filter((s) => this.resolveId(s))
          .map((s) => ({
            id: Number(this.resolveId(s)),
            titre: (s.titre || "").trim(),
            description: (s.description || "").trim(),
          }));

        const bulk = { caseTitle: caseTitlePayload, caseList: caseListPayload };
        console.log("[CaseEditModal] PUT /case-component payload:", bulk);
        await axios.put(`${BASE}/api/case-component`, bulk);

        // 3) Sync images item par item (PUT id → sinon by-contenu → sinon POST)
        for (const s of this.editableCases) {
          await this.syncImageForItem(s);
        }
        console.log("[CaseEditModal] images synced.");

        const createdMsg = createdIds.length ? `${createdIds.length} créé(s)` : "";
        toast.success(`Études de cas sauvegardées. ${createdMsg}`.trim());

        // done
        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved"); // le parent recharge

        // reset hash
        this.$nextTick(() => {
          try { this._initialHash = JSON.stringify({ t: this.editableCaseTitle, s: this.editableCases }); } catch {}
        });
      } catch (error) {
        // rollback
        if (this._snapshot) {
          this.editableCaseTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableCases = JSON.parse(JSON.stringify(this._snapshot.items));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        console.error("[CaseEditModal] save error:", error);
        const msg = error?.response?.data?.message || error?.message || "Erreur lors de la sauvegarde";
        this.toast.error(msg);
      }
    },

    onCancel() {
      if (this.hasUnsavedChanges) {
        if (!confirm("Vous avez des modifications non enregistrées. Quitter quand même ?")) return;
      }
      this.$emit("close");
    },
  },
  mounted() {
    console.log("[CaseEditModal] mounted:", { title: this.editableCaseTitle, itemsCount: this.editableCases.length, pageId: this.pageId });

    this.expanded = this.editableCases.map(() => false);
    this.itemsTouched = this.editableCases.map(() => ({ titre: false, description: false, image_url: false, alt: false }));

    try { this._initialHash = JSON.stringify({ t: this.editableCaseTitle, s: this.editableCases }); } catch {}

    // Ctrl/Cmd + S
    this._onKeydown = (e) => {
      const isMac = typeof navigator !== "undefined" && navigator.platform && navigator.platform.toUpperCase().includes("MAC");
      if ((isMac && e.metaKey && e.key === "s") || (!isMac && e.ctrlKey && e.key === "s")) {
        e.preventDefault();
        this.saveChanges();
      }
    };
    window.addEventListener("keydown", this._onKeydown);
  },
  beforeUnmount() {
    if (this._onKeydown) window.removeEventListener("keydown", this._onKeydown);
  },
};
</script>

<style scoped>
.rotate-180 { transform: rotate(180deg); }
</style>