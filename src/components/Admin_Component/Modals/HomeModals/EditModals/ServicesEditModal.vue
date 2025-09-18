<template>
  <!-- Backdrop -->
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')" tabindex="-1">
    <!-- Modal card -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl animate-[modalIn_.2s_ease-out]"
      role="dialog" aria-modal="true">
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span
            class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-layer-group"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">Modifier les services</h2>
            <p class="text-ink-500 text-sm">Mettez à jour le titre de la section et le contenu de chaque carte.</p>
          </div>
          <button @click="$emit('close')"
            class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            aria-label="Fermer">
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
              <label for="section-title" class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Titre
              </label>
              <input id="section-title" type="text" v-model="editableServiceTitle.titre"
                @blur="markSectionTouched('titre')" :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.titre && sectionErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]" placeholder="Ex: Nos Services" />
              <p v-if="sectionTouched.titre && sectionErrors.titre" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.titre }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
              <textarea v-model="editableServiceTitle.description" rows="3" maxlength="300"
                @blur="markSectionTouched('description')" :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.description && sectionErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]" placeholder="Bref texte d’introduction…"></textarea>
              <p v-if="sectionTouched.description && sectionErrors.description" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.description }}
              </p>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editableServiceTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- Services list (accordion + tools) -->
        <section>
          <h3 class="sr-only">Liste des services</h3>

          <!-- Toolbar -->
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input v-model.trim="searchQuery" type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un service…" />
            </div>
            <div class="flex items-center gap-2">
              <button type="button" @click="toggleAllSmart"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
                <i :class="allExpanded ? 'fas fa-minus-square' : 'fas fa-plus-square'"></i>
                {{ allExpanded ? 'Tout fermer' : 'Tout ouvrir' }}
              </button>
              <button type="button" @click="addService"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">
                <i class="fas fa-plus"></i>
                Ajouter un service
              </button>
            </div>
          </div>

          <!-- Accordion items -->
          <div v-for="(service, idx) in filteredServices" :key="service.id || service.__key || `idx_${idx}`"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4">
            <!-- Row header -->
            <button type="button" class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(idx)">
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-layer-group"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ service.titre || `Service ${idx + 1}` }}
              </span>
              <span v-if="!service.id"
                class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button type="button" @click.stop="duplicateService(idx)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer" title="Dupliquer">
                  <i class="fas fa-clone"></i>
                </button>
                <button type="button" @click.stop="confirmDeletion(idx, service.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer">
                  <i class="fas fa-trash-can"></i>
                </button>
                <button type="button" @click.stop="openDetail(service)"
                  class="inline-flex items-center justify-center h-8 px-2.5 rounded-md text-ink-600 hover:bg-ink-50"
                  aria-label="Détails" title="Détails du service">
                  <i class="fas fa-pen-ruler"></i>
                  <span class="ml-1 hidden sm:inline">Détails</span>
                </button>
              </div>
              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200"
                :class="{ 'rotate-180': isExpanded(idx) }"></i>
            </button>

            <!-- Row details -->
            <div v-show="isExpanded(idx)" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Titre -->
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input type="text" v-model="service.titre" @blur="markServiceTouched(idx, 'titre')"
                    :ref="el => setTitleRef(idx, el)" :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      servicesTouched[idx]?.titre && servicesErrors[idx]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]" placeholder="Ex: Intégration SAP" />
                  <p v-if="servicesTouched[idx]?.titre && servicesErrors[idx]?.titre" class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[idx].titre }}
                  </p>
                </div>

                <!-- Description -->
                <div class="sm:col-span-2">
                  <label
                    class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea v-model="service.description" rows="3" maxlength="300"
                    @blur="markServiceTouched(idx, 'description')" :ref="el => setDescRef(idx, el)" :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      servicesTouched[idx]?.description && servicesErrors[idx]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]" placeholder="Détail bref du service… (max 300 caractères)"></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="servicesTouched[idx]?.description && servicesErrors[idx]?.description"
                      class="text-xs text-red-600">
                      {{ servicesErrors[idx].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(service) }}/300</span>
                  </div>
                </div>

                <!-- Image -->
                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                    Image (drag & drop / bibliothèque)
                  </label>
                  <ImagePicker v-model="service.image_url" :use-library="true"
                    @open-library="() => { library.activeIdx = idx; library.show = true; }" />
                  <p v-if="servicesTouched[idx]?.image_url && servicesErrors[idx]?.image_url"
                    class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[idx].image_url }}
                  </p>
                </div>

                <!-- Alt image -->
                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Texte alternatif
                    (alt)</label>
                  <input type="text" v-model="service.alt" @blur="markServiceTouched(idx, 'alt')"
                    :ref="el => setAltRef(idx, el)" :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      servicesTouched[idx]?.alt && servicesErrors[idx]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]" placeholder="Description de l’image" />
                  <p v-if="servicesTouched[idx]?.alt && servicesErrors[idx]?.alt" class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[idx].alt }}
                  </p>
                </div>

                <!-- Icône (icon_alt) -->
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                    Icône (optionnel)
                  </label>
                  <IconPicker v-model="service.icon_alt"
                    :help="'Ex: icon:fa-solid fa-microchip • L’icône s’affiche dans le cartouche, l’image reste le visuel principal.'" />
                  <p v-if="servicesTouched[idx]?.icon_alt && servicesErrors[idx]?.icon_alt"
                    class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[idx].icon_alt }}
                  </p>
                </div>
              </div>

              <!-- Row footer actions (mobile) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button type="button" @click.stop="confirmDeletion(idx, service.id)"
                  class="inline-flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium">
                  <i class="fas fa-trash-can"></i>
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Sticky footer actions -->
      <div
        class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
        <button @click="onCancel" type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300">
          Annuler
        </button>
        <button @click="saveChanges" type="button" :disabled="hasErrors"
          :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''" class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed">
          <i class="fas fa-floppy-disk"></i>
          Enregistrer
        </button>
      </div>

      <!-- Modal de confirmation -->
      <ConfirmationModal v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${serviceToDeleteTitle || 'ce service'} » ?`"
        @confirm="deleteService" @cancel="showConfirm = false" />
    </div>

    <!-- 📚 Bibliothèque d’images -->
    <FileLibraryModal :show="library.show" :multiple="false" :returnPathOnly="false" @close="library.show = false"
      @picked="onPickFromLibrary" />
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";
import FileLibraryModal from "@/components/Admin_Component/Shared/ui/FileLibraryModal.vue";
import IconPicker from "@/components/Admin_Component/Shared/ui/IconPicker.vue";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "ServicesEditModal",
  components: { ConfirmationModal, ImagePicker, FileLibraryModal, IconPicker },
  emits: ["close", "saved", "content-deleted", "open-detail"],
  props: {
    data: { type: Object, required: true },
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" },
  },
  data() {
    return {
      toast: null,
      editableServiceTitle: this.deepClone(this.data?.serviceTitle) || {},
      editableServices: this.deepClone(this.data?.services) || [],
      showConfirm: false,
      serviceToDeleteIndex: null,
      serviceToDeleteId: null,
      serviceToDeleteTitle: null,
      searchQuery: "",
      expanded: [],

      sectionTouched: { titre: false, description: false },
      servicesTouched: [],

      titleRefs: {},
      descRefs: {},
      urlRefs: {},
      altRefs: {},

      isSaving: false,
      _snapshot: null,
      _initialHash: null,

      _localIds: 0,
      _onKeydown: null,

      // Bibliothèque
      library: { show: false, activeIdx: null },
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    filteredServices() {
      const q = (this.searchQuery || "").trim().toLowerCase();
      if (!q) return this.editableServices;
      return this.editableServices.filter((s) => {
        const t = (s?.titre || "").toLowerCase();
        const d = (s?.description || "").toLowerCase();
        return t.includes(q) || d.includes(q);
      });
    },

    sectionErrors() {
      const desc = this.editableServiceTitle?.description || "";
      return {
        titre: !(this.editableServiceTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },

    servicesErrors() {
      return this.editableServices.map((s) => {
        const errors = { titre: null, image_url: null, description: null, alt: null, icon_alt: null };
        const title = (s?.titre || "").replace(/\s+/g, " ").trim();
        const desc = s?.description || "";
        const url = (s?.image_url || "").trim();
        const alt = (s?.alt || "").replace(/\s+/g, " ").trim();
        const icon = (s?.icon_alt || "").trim();

        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;

        // Image: si url fourni → alt requis + URL valide
        if (url) {
          if (!/^https?:\/\//i.test(url) && !url.startsWith("/uploads/")) {
            errors.image_url = "URL invalide (http/https) ou path /uploads/…";
          }
          if (!alt) errors.alt = "Requis si une image est fournie.";
        }

        // Icône: optionnelle, mais si présente doit commencer par icon:
        if (icon && !/^icon:/i.test(icon)) {
          errors.icon_alt = "Format attendu: icon:fa-solid fa-…";
        }

        return errors;
      });
    },

    hasErrors() {
      if (this.sectionErrors.titre) return true;
      return this.servicesErrors.some((e) => e.titre || e.image_url || e.description || e.alt || e.icon_alt);
    },

    allExpanded() {
      const total = this.editableServices.length;
      if (total === 0) return false;
      return this.expanded.length === total && this.expanded.every(Boolean);
    },

    hasUnsavedChanges() {
      try {
        const cur = JSON.stringify({ t: this.editableServiceTitle, s: this.editableServices });
        return this._initialHash !== cur;
      } catch {
        return false;
      }
    },
  },
  watch: {
    data: {
      deep: false,
      immediate: false,
      handler(val, oldVal) {
        if (!val || val === oldVal) return;
        this.editableServiceTitle = this.deepClone(val.serviceTitle) || {};
        this.editableServices = this.deepClone(val.services) || [];
        this.ensureLocalKeys();
        this.expanded = this.editableServices.map(() => false);
        this.servicesTouched = this.editableServices.map(() => ({
          titre: false,
          description: false,
          image_url: false,
          alt: false,
          icon_alt: false,
        }));
        this.$nextTick(() => {
          try {
            this._initialHash = JSON.stringify({ t: this.editableServiceTitle, s: this.editableServices });
          } catch { }
        });
      },
    },
  },
  methods: {
    // --- Bibliothèque: callback
    onPickFromLibrary(valueOrArray) {
      const value = Array.isArray(valueOrArray) ? valueOrArray[0] : valueOrArray;
      if (this.library.activeIdx != null && value) {
        this.editableServices[this.library.activeIdx].image_url = value;
      }
      this.library.show = false;
      this.library.activeIdx = null;
    },

    deepClone(obj) { return JSON.parse(JSON.stringify(obj ?? null)); },

    // ---- keys
    _nextLocalKey() { this._localIds += 1; return `local_${this._localIds}`; },
    ensureLocalKeys() {
      this.editableServices = this.editableServices.map((s) => {
        if (!s?.id && !s?.__key) return { ...s, __key: this._nextLocalKey() };
        return s;
      });
    },

    // ---- refs / focus
    setTitleRef(i, el) { if (el) this.titleRefs[i] = el; },
    setDescRef(i, el) { if (el) this.descRefs[i] = el; },
    setUrlRef(i, el) { if (el) this.urlRefs[i] = el; },
    setAltRef(i, el) { if (el) this.altRefs[i] = el; },
    focusFirstField(i) {
      const el = this.titleRefs[i] || this.descRefs[i] || this.urlRefs[i] || this.altRefs[i];
      if (el?.focus) el.focus();
    },
    focusFirstErrorField() {
      if (this.sectionErrors.titre) {
        const headerInput = this.$el.querySelector("#section-title");
        if (headerInput) { headerInput.focus(); return; }
      }
      for (let i = 0; i < this.servicesErrors.length; i++) {
        const e = this.servicesErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
        if (e.image_url && this.urlRefs[i]) { this.urlRefs[i].focus(); return; }
        if (e.alt && this.altRefs[i]) { this.altRefs[i].focus(); return; }
      }
    },

    // ---- row actions
    duplicateService(idx) {
      const src = this.editableServices[idx] || {};
      const copy = { ...src, id: null, __key: this._nextLocalKey(), titre: `${src?.titre || "Service"} (copie)` };
      this.editableServices.splice(idx + 1, 0, copy);
      this.expanded = this.editableServices.map((_, i) => (i === idx + 1 ? true : this.expanded[i] || false));
      this.servicesTouched.splice(idx + 1, 0, {
        titre: true,
        description: !!copy.description,
        image_url: !!copy.image_url,
        alt: !!copy.alt,
        icon_alt: !!copy.icon_alt,
      });
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },

    resolveServiceId(s) {
      const raw = s?.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const asNum = Number(raw);
      if (Number.isFinite(asNum) && asNum > 0) return asNum;
      if (/^\d+$/.test(String(raw))) return Number(raw);
      return null;
    },

    // ---- touch/validate helpers
    markSectionTouched(f) { this.sectionTouched[f] = true; },
    markServiceTouched(i, f) {
      if (!this.servicesTouched[i])
        this.servicesTouched[i] = { titre: false, description: false, image_url: false, alt: false, icon_alt: false };
      this.servicesTouched[i][f] = true;
    },
    descCount(s) { return (s?.description || "").length; },

    // ---- delete
    confirmDeletion(index, id) {
      this.serviceToDeleteIndex = index;
      this.serviceToDeleteId = id;
      const s = this.editableServices?.[index];
      this.serviceToDeleteTitle = s?.titre || `Service ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteService() {
      try {
        if (!this.serviceToDeleteId) {
          this.editableServices.splice(this.serviceToDeleteIndex, 1);
          this.servicesTouched.splice(this.serviceToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          this.toast.success("Service retiré.");
          return;
        }
        const idx = this.serviceToDeleteIndex;
        const removed = this.editableServices.splice(idx, 1)[0];
        const removedTouched = this.servicesTouched.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;

        await http.delete(`services/${this.serviceToDeleteId}`);

        this.toast.success("Service supprimé avec succès !");
      } catch (error) {
        this.showConfirm = false;
        this.toast.error(error?.message || "Erreur lors de la suppression.");
      }
    },

    // ---- save
    async saveChanges() {
      try {
        if (this.isSaving) return;
        this.isSaving = true;

        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableServiceTitle)),
          services: JSON.parse(JSON.stringify(this.editableServices)),
        };

        // page_id (avec fallback)
        let pageIdNum = Number(this.pageId);
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          const lang = (this.langue || "fr").trim() || "fr";
          const resolvedId = await fetchPageIdByCode(this.pageCode || "home", lang);
          pageIdNum = Number(
            typeof resolvedId === "number" ? resolvedId : resolvedId?.page_id ?? resolvedId?.id ?? NaN
          );
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          this.toast.error("Identifiant de page introuvable pour l’ajout (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        // Validation
        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          this.isSaving = false;
          return;
        }

        // 1) Créations (services sans id)
        const createdIds = [];
        for (const s of this.editableServices) {
          const sid = this.resolveServiceId(s);
          if (!sid) {
            const payload = {
              titre: (s.titre || "").trim(),
              description: (s.description || "").trim(),
              page_id: pageIdNum,
            };
            const { data } = await http.post("services", payload);
            const newId = data?.id ?? data?.service?.id ?? data?.insertId ?? null;
            if (newId) {
              s.id = newId;
              createdIds.push(newId);
              // créer/associer média (image et/ou icône) si fournis
              if ((s.image_url && s.image_url.trim()) || (s.alt && s.alt.trim()) || (s.icon_alt && s.icon_alt.trim())) {
                await http.post("images", {
                  contenu_id: newId,
                  image_url: s.image_url?.trim() || "",
                  alt: (s.alt || "").trim() || null,      // alt image uniquement
                  icon_alt: (s.icon_alt || "").trim() || null, // token icône
                }).catch(() => { });
              }
            }
          }
        }

        // 2) Bulk update (titre + items)
        const servicesTitlePayload = {
          id: this.editableServiceTitle?.id,
          titre: (this.editableServiceTitle?.titre || "").trim(),
          description: (this.editableServiceTitle?.description || "").trim(),
        };
        if (!servicesTitlePayload.id) {
          this.toast.error("ID du titre introuvable (servicesTitle.id). Recharge la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const servicesListPayload = this.editableServices
          .filter((s) => this.resolveServiceId(s))
          .map((s) => ({
            id: Number(this.resolveServiceId(s)),
            titre: (s.titre || "").trim(),
            description: (s.description || "").trim(),
          }));

        await http.put("services", {
          servicesTitle: servicesTitlePayload,
          servicesList: servicesListPayload,
          page_id: pageIdNum,
        });

        // 3) Upsert images (image_url/alt/icon_alt)
        try {
          const upserts = this.editableServices
            .filter((s) => this.resolveServiceId(s))
            .filter((s) =>
              (s.image_url && s.image_url.trim()) ||
              (s.alt && s.alt.trim()) ||
              (s.icon_alt && s.icon_alt.trim())
            )
            .map((s) =>
              http.put(`images/by-contenu/${this.resolveServiceId(s)}`, {
                image_url: s.image_url?.trim() || "",
                alt: (s.alt || "").trim(),
                icon_alt: (s.icon_alt || "").trim(),
              })
            );
          await Promise.all(upserts);
        } catch { /* silencieux */ }

        const createdMsg = createdIds.length ? `${createdIds.length} créé(s)` : "";
        this.toast.success(`Services sauvegardés. ${createdMsg}`.trim());

        // reset + notifier parent
        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");

        this.$nextTick(() => {
          try {
            this._initialHash = JSON.stringify({ t: this.editableServiceTitle, s: this.editableServices });
          } catch { }
        });
      } catch (error) {
        if (this._snapshot) {
          this.editableServiceTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableServices = JSON.parse(JSON.stringify(this._snapshot.services));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        this.toast.error(error?.message || "Erreur lors de la sauvegarde");
      }
    },

    // ---- UI state
    isExpanded(i) { return !!this.expanded[i]; },
    toggle(i) {
      const arr = [...this.expanded];
      arr[i] = !arr[i];
      this.expanded = arr;
      if (this.expanded[i]) this.$nextTick(() => this.focusFirstField(i));
    },
    toggleAllSmart() {
      const total = this.editableServices.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableServices.map(() => shouldOpen);
    },
    addService() {
      const blank = { __key: this._nextLocalKey(), titre: "", description: "", image_url: "", alt: "", icon_alt: "" };
      this.editableServices.push(blank);
      this.expanded = this.editableServices.map((_, i) => i === this.editableServices.length - 1);
      this.servicesTouched.push({ titre: false, description: false, image_url: false, alt: false, icon_alt: false });
      this.$nextTick(() => this.focusFirstField(this.editableServices.length - 1));
    },

    onCancel() {
      if (this.hasUnsavedChanges && !confirm("Vous avez des modifications non enregistrées. Quitter quand même ?"))
        return;
      this.$emit("close");
    },

    async openDetail(s) {
      const sid = this.resolveServiceId(s);
      if (!sid) {
        this.toast?.error("Enregistrez d’abord le service pour ouvrir les détails.");
        return;
      }
      // on récupère un page_id fiable (même logique que saveChanges)
      let pageIdNum = Number(this.pageId);
      if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
        const lang = (this.langue || this.$store.getters.getLangue || "fr");
        const resolvedId = await fetchPageIdByCode(this.pageCode || "home", lang);
        pageIdNum = Number(typeof resolvedId === "number" ? resolvedId : (resolvedId?.page_id ?? resolvedId?.id ?? NaN));
      }

      this.$emit("open-detail", {
        contenu_id: sid,
        slug: s.slug,                          // ⚠️ suppose exposé par GET /api/services
        titre: s.titre,
        hero_fallback: { image_url: s.image_url || "", alt: s.alt || "" },
        page_id: pageIdNum,
        langue: this.langue || this.$store.getters.getLangue || "fr",
      });
    },
  },
  mounted() {
    this.ensureLocalKeys();
    this.expanded = this.editableServices.map(() => false);
    this.servicesTouched = this.editableServices.map(() => ({
      titre: false, description: false, image_url: false, alt: false, icon_alt: false,
    }));
    if (this.servicesTouched.length !== this.editableServices.length) {
      this.servicesTouched = this.editableServices.map(
        (_, i) => this.servicesTouched[i] || { titre: false, description: false, image_url: false, alt: false, icon_alt: false }
      );
    }
    try { this._initialHash = JSON.stringify({ t: this.editableServiceTitle, s: this.editableServices }); } catch { }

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
@keyframes modalIn {
  from {
    opacity: 0;
    transform: translateY(6px) scale(.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.rotate-180 {
  transform: rotate(180deg);
}
</style>
