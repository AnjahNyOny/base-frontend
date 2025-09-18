<!-- src/components/Admin_Component/Modals/HomeModals/EditModals/ServicesEditModal.vue -->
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
              <!-- bouton Dupliquer tout vers autre langue -->
              <button type="button" @click="requestDuplicateAll"
                :disabled="isDuplicating || dupAll.loading || editableServices.length === 0"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink-700 bg-ink-100 hover:bg-ink-200 disabled:opacity-60">
                <i class="fas fa-language"></i>
                <span>{{ langue === 'fr' ? 'Tout → EN' : 'All → FR' }}</span>
              </button>


              <label class="ml-1 inline-flex items-center gap-2 text-xs text-ink-600 select-none">
                <input type="checkbox" v-model="dupSkipAsk" @change="persistDupSkipAsk"
                  class="rounded border-ink-300" />
                {{ langue === 'fr' ? 'Ne plus demander' : 'Don’t ask again' }}
              </label>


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
              <!-- Indicateur de liaison i18n -->
              <span v-if="linkStatusLoading"
                class="ml-2 inline-flex items-center rounded-full bg-ink-100 text-ink-600 ring-1 ring-ink-200 px-2 py-0.5 text-[11px]"
                title="Vérification…">
                <i class="fa-solid fa-spinner fa-spin mr-1"></i> …
              </span>

              <span v-else-if="serviceKeyStatus(service) === 'linked'"
                class="ml-2 inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] font-medium"
                :title="`Lié avec la version ${otherLang().toUpperCase()}`">
                <i class="fa-solid fa-link mr-1"></i> Lié {{ otherLang().toUpperCase() }}
              </span>

              <span v-else-if="serviceKeyStatus(service) === 'unlinked'"
                class="ml-2 inline-flex items-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 px-2 py-0.5 text-[11px] font-medium"
                :title="`Aucune version ${otherLang().toUpperCase()} liée`">
                <i class="fa-solid fa-unlink mr-1"></i> Non lié
              </span>

              <span v-else
                class="ml-2 inline-flex items-center rounded-full bg-ink-100 text-ink-600 ring-1 ring-ink-200 px-2 py-0.5 text-[11px]"
                title="Clé manquante (service_key)">
                —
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
                </button>
                <button type="button" @click.stop="requestDuplicateOne(idx)"
                  class="inline-flex items-center justify-center h-8 px-2.5 rounded-md text-ink-600 hover:bg-ink-50"
                  :title="langue === 'fr' ? 'Dupliquer vers EN' : 'Duplicate to FR'">
                  <i class="fas fa-language mr-1"></i>
                  <span class="hidden md:inline">{{ langue === 'fr' ? '→ EN' : '→ FR' }}</span>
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

                  <!-- Debug: service_key en lecture seule -->
                  <p class="mt-2 text-[11px] text-ink-500">
                    <span class="font-mono">service_key:</span>
                    <code>{{ service.service_key || '—' }}</code>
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

      <!-- Modal de confirmation (SUPPRESSION) -->
      <ConfirmationModal v-if="showConfirm" variant="danger"
        :title="langue === 'fr' ? 'Supprimer le service ?' : 'Delete this service?'"
        :subtitle="serviceToDeleteTitle || ''" :message="langue === 'fr'
          ? 'Cette action est irréversible. Le service et ses médias associés seront supprimés.'
          : 'This action cannot be undone. The service and linked media will be removed.'" confirmLabel="Supprimer"
        confirmIcon="fa-solid fa-trash-can" :loading="isDeleting" autofocus="cancel" :closeOnBackdrop="false"
        @cancel="showConfirm = false" @confirm="deleteService" />


      <!-- Confirmer la duplication d’un service -->
      <ConfirmationModal v-if="dupOne.show" variant="brand"
        :title="langue === 'fr' ? 'Dupliquer ce service ?' : 'Duplicate this service?'"
        :subtitle="langue === 'fr' ? 'Vers ' + otherLang().toUpperCase() : 'To ' + otherLang().toUpperCase()" :message="dupOne.title || (langue === 'fr'
          ? 'Le service sera copié sur la page cible. Les services déjà liés seront ignorés.'
          : 'The service will be copied to the target page. Already linked services will be skipped.')"
        confirmLabel="Dupliquer" confirmIcon="fa-solid fa-language" :loading="dupOne.loading" autofocus="confirm"
        @cancel="dupOne.show = false" @confirm="confirmDuplicateOne" />


      <!-- Confirmer la duplication de TOUS les services -->
      <ConfirmationModal v-if="dupAll.show" variant="brand"
        :title="langue === 'fr' ? 'Tout dupliquer ?' : 'Duplicate all?'"
        :subtitle="(langue === 'fr' ? 'Vers ' : 'To ') + otherLang().toUpperCase()" :message="langue === 'fr'
          ? `${dupAll.count} service(s) seront dupliqués. Les services déjà présents côté cible seront ignorés.`
          : `${dupAll.count} service(s) will be duplicated. Services already present on target will be skipped.`"
        :confirmIcon="'fa-solid fa-language'" :confirmLabel="langue === 'fr' ? 'Tout dupliquer' : 'Duplicate all'"
        :loading="dupAll.loading" autofocus="confirm" @cancel="dupAll.show = false" @confirm="confirmDuplicateAll" />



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

      // Dupliquer tous les services vers l'autre page
      isDuplicating: false,

      // Liaison i18n
      linkedKeys: new Set(),      // clés déjà présentes côté langue cible
      targetPageId: null,         // page_id de la langue cible
      linkStatusLoading: false,   // indicateur de chargement

      // confirmations UX (nouveau flow)
      dupOne: { show: false, index: null, title: '', loading: false },
      dupAll: { show: false, count: 0, loading: false },

      isDeleting: false,

      dupSkipAsk: JSON.parse(localStorage.getItem("svc_dup_skip") || "false"),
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
    // 🔥 si la langue change pendant l’édition, on recalcule la map de liens
    langue(newVal, oldVal) {
      if (newVal !== oldVal) this.refreshLinkMap();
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
      this.isDeleting = true;
      try {
        // non persisté → suppression locale seulement
        if (!this.serviceToDeleteId) {
          this.editableServices.splice(this.serviceToDeleteIndex, 1);
          this.servicesTouched.splice(this.serviceToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.toast.success("Service retiré.");
          return;
        }
        // persisté → API puis mise à jour locale
        await http.delete(`services/${this.serviceToDeleteId}`);
        const idx = this.serviceToDeleteIndex;
        this.editableServices.splice(idx, 1);
        this.servicesTouched.splice(idx, 1);
        this.$emit("content-deleted");
        this.toast.success("Service supprimé avec succès !");
      } catch (error) {
        this.toast.error(error?.message || "Erreur lors de la suppression.");
      } finally {
        this.isDeleting = false;
        this.showConfirm = false;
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
              // 🔥 récupère la clé logique de liaison immédiatement (si renvoyée par l’API)
              if (data?.service_key) s.service_key = data.service_key;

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

        // notifier parent + rafraîchir la map de liens i18n
        this.$emit("saved");
        await this.refreshLinkMap();

        // reset snapshot
        this.isSaving = false;
        this._snapshot = null;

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
      if (!s.slug) {
        this.toast?.error("Ce service n’a pas encore de slug.");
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

    async duplicateToOtherLang(idx, { noConfirm = false } = {}) {
      try {
        const svc = this.editableServices[idx];
        const sourceId = this.resolveServiceId(svc);
        if (!sourceId) {
          this.toast?.info(this.langue === 'fr'
            ? "Enregistre d’abord ce service (il doit avoir un ID)."
            : "Please save this service first (it needs an ID).");
          return;
        }

        // const fromLang = (this.langue || 'fr').trim();
        const toLang = this.otherLang();

        // pageCode te vient déjà des props (par défaut 'home')
        const code = this.pageCode || 'home';
        const out = await fetchPageIdByCode(code, toLang);
        const targetPid = Number(
          typeof out === 'number' ? out : (out?.page_id ?? out?.id ?? NaN)
        );
        if (!Number.isFinite(targetPid)) {
          this.toast?.error(this.langue === 'fr'
            ? "Impossible de trouver la page cible."
            : "Target page not found.");
          return;
        }

        // si on n’a pas encore demandé la confirmation, on ouvre le modal et on sort
        if (!noConfirm) {
          this.dupOne = { show: true, index: idx, title: svc?.titre || 'Service', loading: false };
          return;
        }


        // Laisse le back gérer le slug et l’unicité.
        const payload = { target_page_id: targetPid };

        const { data } = await http.post(`services/${sourceId}/duplicate`, payload);

        this.toast?.success(this.langue === 'fr'
          ? `Dupliqué vers ${toLang.toUpperCase()} (slug: ${data?.slug || '—'}).`
          : `Duplicated to ${toLang.toUpperCase()} (slug: ${data?.slug || '—'}).`);

        // Rafraîchir la map de liens (badges)
        await this.refreshLinkMap();
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.langue === 'fr'
          ? "Erreur lors de la duplication."
          : "Duplication failed."));
      }
    },

    // Résout le page_id pour une langue donnée (utilise le prop pageId si c’est la langue courante)
    async ensurePageIdForLang(lang) {
      const currentLang = (this.langue || 'fr').trim();
      const code = this.pageCode || 'home';

      // si on demande la même langue que la modale et qu’on a déjà pageId → retourne-le
      if (lang === currentLang) {
        const pid = Number(this.pageId);
        if (Number.isFinite(pid) && pid > 0) return pid;
      }
      // sinon on fetch via le code page
      const out = await fetchPageIdByCode(code, lang);
      const pid = Number(typeof out === 'number' ? out : (out?.page_id ?? out?.id ?? NaN));
      if (!Number.isFinite(pid) || pid <= 0) {
        throw new Error(`page_id introuvable pour { code:${code}, langue:${lang} }`);
      }
      return pid;
    },

    // Langue opposée
    otherLang() {
      const from = (this.langue || 'fr').trim();
      return from === 'fr' ? 'en' : 'fr';
    },

    // ✅ Dupliquer TOUT vers l’autre langue (skippe ceux déjà présents côté cible)
    async duplicateAllToOtherLang({ noConfirm = false } = {}) {
      try {
        if (this.isDuplicating) return;
        this.isDuplicating = true;

        const fromLang = (this.langue || 'fr').trim();
        const toLang = this.otherLang();

        // Résoudre page_id source/cible
        const sourcePid = await this.ensurePageIdForLang(fromLang);
        const targetPid = await this.ensurePageIdForLang(toLang);

        // Filtrer les services qui ont un ID (donc déjà créés)
        const items = (this.editableServices || []).map((s, i) => ({ s, i }))
          .filter(({ s }) => this.resolveServiceId(s));

        if (items.length === 0) {
          this.toast?.info(fromLang === 'fr'
            ? "Aucun service sauvegardé. Enregistre au moins un service avant de dupliquer."
            : "No saved services found. Please save at least one service first.");
          this.isDuplicating = false;
          return;
        }

        // si pas encore confirmé, ouvrir le modal et sortir
        if (!noConfirm) {
          this.dupAll = { show: true, count: items.length, loading: false };
          this.isDuplicating = false;
          return;
        }

        let skipped = 0, created = 0, failed = 0;

        // Traitement séquentiel (simple et sûr)
        for (const { s } of items) {
          const id = this.resolveServiceId(s);
          const slug = String(s?.slug || '').trim();
          if (!id || !slug) { skipped++; continue; }

          // 1) Vérifier si une paire existe déjà côté cible, pour éviter les doublons
          try {
            const { data: res } = await http.get('service-detail/resolve-slug', {
              params: {
                source_page_id: sourcePid,
                target_page_id: targetPid,
                slug,
              }
            });
            if (res?.found) {
              // déjà présent côté cible → on skip
              skipped++;
              continue;
            }
          } catch {
            // si l’endpoint n’est pas dispo, on ignore et on tente la duplication
          }

          // 2) Dupliquer côté cible
          try {
            await http.post(`services/${id}/duplicate`, { target_page_id: targetPid });
            created++;
          } catch (_e) {
            failed++;
          }
        }

        // Résumé
        const msg = fromLang === 'fr'
          ? `Duplication terminée : ${created} créé(s), ${skipped} ignoré(s), ${failed} échec(s).`
          : `Done: ${created} created, ${skipped} skipped, ${failed} failed.`;

        if (failed > 0) this.toast?.error(msg); else this.toast?.success(msg);

        // Rafraîchir badges
        await this.refreshLinkMap();

        // (Optionnel) demander au parent de rafraîchir
        this.$emit('saved');
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || 'Erreur duplication.');
      } finally {
        this.isDuplicating = false;
      }
    },

    // Renvoie 'linked' | 'unlinked' | 'missing'
    serviceKeyStatus(s) {
      const key = s?.service_key;
      if (!key) return 'missing';
      return this.linkedKeys.has(key) ? 'linked' : 'unlinked';
    },

    // Va chercher la liste des services de la langue cible et construit l’ensemble des service_key
    async refreshLinkMap() {
      try {
        this.linkStatusLoading = true;
        const toLang = this.otherLang();
        const targetPid = await this.ensurePageIdForLang(toLang);
        this.targetPageId = targetPid;

        const { data } = await http.get('services', { params: { page_id: targetPid } });
        const targetServices = Array.isArray(data?.services) ? data.services : [];

        const set = new Set();
        for (const s of targetServices) {
          if (s?.service_key) set.add(s.service_key);
        }
        this.linkedKeys = set;
      } catch (e) {
        // En cas d'erreur, on vide le set pour éviter des faux positifs
        this.linkedKeys = new Set();
      } finally {
        this.linkStatusLoading = false;
      }
    },





    // --- Bulk duplicate (UX)
    persistDupSkipAsk() {
      localStorage.setItem("svc_dup_skip", JSON.stringify(this.dupSkipAsk));
    },


    requestDuplicateOne(idx) {
      const svc = this.editableServices[idx];
      const sid = this.resolveServiceId(svc);
      if (!sid) {
        this.toast?.info(this.langue === 'fr'
          ? "Enregistre d’abord ce service (il doit avoir un ID)."
          : "Please save this service first (it needs an ID).");
        return;
      }
      // Bypass si "Ne plus demander"
      if (this.dupSkipAsk) {
        this.duplicateToOtherLang(idx, { noConfirm: true });
        return;
      }
      this.dupOne = { show: true, index: idx, title: svc?.titre || 'Service', loading: false };

    },



    async confirmDuplicateOne() {
      const idx = this.dupOne.index;
      this.dupOne.loading = true;
      try {
        await this.duplicateToOtherLang(idx, { noConfirm: true });
      } finally {
        this.dupOne.loading = false;
        this.dupOne.show = false;
      }
    },

    requestDuplicateAll() {
      const count = this.editableServices.filter(s => this.resolveServiceId(s)).length;
      if (!count) {
        this.toast?.info(this.langue === 'fr'
          ? "Aucun service enregistré à dupliquer."
          : "No saved services to duplicate.");
        return;
      }
      // Bypass si "Ne plus demander"
      if (this.dupSkipAsk) {
        this.duplicateAllToOtherLang({ noConfirm: true });
        return;
      }
      this.dupAll = { show: true, count, loading: false };
    },

    async confirmDuplicateAll() {
      this.dupAll.loading = true;
      try {
        this.dupAll.show = false;
        await this.duplicateAllToOtherLang({ noConfirm: true });
      } finally {
        this.dupAll.loading = false;
      }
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

    // 🔥 charger la map de liens i18n au montage
    this.refreshLinkMap();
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
