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
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier les services
            </h2>
            <p class="text-ink-500 text-sm">
              Mettez à jour le titre de la section et le contenu de chaque carte.
            </p>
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
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Description
              </label>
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

          <!-- Toolbar: search + actions -->
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input v-model.trim="searchQuery" type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un service…" />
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
              <button type="button" @click="addService"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">
                <i class="fas fa-plus"></i>
                Ajouter un service
              </button>
            </div>
          </div>

          <!-- Accordion items -->
          <div v-for="(service, _i) in filteredServices" :key="service.id || getIndex(service)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4">
            <!-- Row header (compact) -->
            <button type="button" class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(getIndex(service))">
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-layer-group"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ service.titre || `Service ${getIndex(service) + 1}` }}
              </span>
              <span v-if="!service.id"
                class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>
              <!-- quick actions -->
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateService(getIndex(service))"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer"
                  title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button type="button" @click.stop="confirmDeletion(getIndex(service), service.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer">
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
              <!-- chevron -->
              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200"
                :class="{ 'rotate-180': isExpanded(getIndex(service)) }"></i>
            </button>

            <!-- Details -->
            <div v-show="isExpanded(getIndex(service))" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="service.titre"
                    @blur="markServiceTouched(getIndex(service), 'titre')"
                    :ref="el => setTitleRef(getIndex(service), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      servicesTouched[getIndex(service)]?.titre && servicesErrors[getIndex(service)]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Intégration SAP"
                  />
                  <p v-if="servicesTouched[getIndex(service)]?.titre && servicesErrors[getIndex(service)]?.titre"
                    class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[getIndex(service)].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label
                    class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="service.description"
                    rows="3"
                    @blur="markServiceTouched(getIndex(service), 'description')"
                    :ref="el => setDescRef(getIndex(service), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      servicesTouched[getIndex(service)]?.description && servicesErrors[getIndex(service)]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Détail bref du service… (max 300 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="servicesTouched[getIndex(service)]?.description && servicesErrors[getIndex(service)]?.description"
                      class="text-xs text-red-600">
                      {{ servicesErrors[getIndex(service)].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(service) }}/300</span>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">URL de
                    l'image</label>
                  <input
                    type="text"
                    v-model="service.image_url"
                    @blur="markServiceTouched(getIndex(service), 'image_url')"
                    :ref="el => setUrlRef(getIndex(service), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      servicesTouched[getIndex(service)]?.image_url && servicesErrors[getIndex(service)]?.image_url ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="https://…"
                  />
                  <p v-if="servicesTouched[getIndex(service)]?.image_url && servicesErrors[getIndex(service)]?.image_url"
                    class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[getIndex(service)].image_url }}
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Texte alternatif
                    (alt)</label>
                  <input
                    type="text"
                    v-model="service.alt"
                    @blur="markServiceTouched(getIndex(service), 'alt')"
                    :ref="el => setAltRef(getIndex(service), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      servicesTouched[getIndex(service)]?.alt && servicesErrors[getIndex(service)]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Description de l’image"
                  />
                  <p v-if="servicesTouched[getIndex(service)]?.alt && servicesErrors[getIndex(service)]?.alt"
                    class="mt-1 text-xs text-red-600">
                    {{ servicesErrors[getIndex(service)].alt }}
                  </p>
                </div>

              </div>

              <!-- Row footer actions (mobile-visible) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button type="button" @click.stop="confirmDeletion(getIndex(service), service.id)"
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
        <button @click="$emit('close')" type="button"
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
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${serviceToDeleteTitle || 'ce service'} » ?`"
        @confirm="deleteService"
        @cancel="showConfirm = false"
      />
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";
import axios from "axios";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  components: { ConfirmationModal },
  emits: ['close', 'save', 'saved', 'content-deleted'],
  props: {
    data: {
      type: Object,
      required: true,
    },
    // nouveaux
    langue: {
      type: String,
      default: null,
    },
    pageId: {
      type: [Number, String],
      default: null,
    },
    pageCode: {
      type: String,
      default: 'home', // Services appartient à la page Home
    },
  },
  data() {
    return {
      toast: null,
      editableServiceTitle: { ...this.data.serviceTitle },
      editableServices: [...this.data.services],
      showConfirm: false,
      serviceToDeleteIndex: null,
      serviceToDeleteId: null,
      serviceToDeleteTitle: null,
      searchQuery: '',
      expanded: [], // boolean array aligned with editableServices
      // inline validation state
      sectionTouched: { titre: false, description: false },
      servicesTouched: [], // array of { titre:boolean, description:boolean, image_url:boolean, alt:boolean } per service
      // Focusable field refs for each row
      titleRefs: {},
      descRefs: {},
      urlRefs: {},
      altRefs: {},
      isSaving: false,
      _snapshot: null,
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    filteredServices() {
      const q = (this.searchQuery || '').toLowerCase();
      if (!q) return this.editableServices;
      return this.editableServices.filter(s => {
        const t = (s.titre || '').toLowerCase();
        const d = (s.description || '').toLowerCase();
        return t.includes(q) || d.includes(q);
      });
    },
    sectionErrors() {
      const desc = this.editableServiceTitle?.description || '';
      return {
        titre: !(this.editableServiceTitle?.titre || '').trim()
          ? 'Le titre de la section est obligatoire.'
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    servicesErrors() {
      // returns an array of error-maps aligned with editableServices
      return this.editableServices.map(s => {
        const errors = { titre: null, image_url: null, description: null, alt: null };
        const title = (s.titre || '').trim();
        const desc = (s.description || '');
        const url = (s.image_url || '').trim();
        const alt = (s.alt || '').trim();

        if (!title) errors.titre = 'Le titre est obligatoire.';
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;
        if (url && !/^https?:\/\/.+/i.test(url)) errors.image_url = 'URL invalide (doit commencer par http ou https).';
        if (url && !alt) errors.alt = 'Requis si une image est fournie.';
        return errors;
      });
    },
    hasErrors() {
      if (this.sectionErrors.titre) return true;
      return this.servicesErrors.some(e => e.titre || e.image_url || e.description || e.alt);
    },
    allExpanded() {
      const total = this.editableServices.length;
      if (total === 0) return false;
      return this.expanded.length === total && this.expanded.every(Boolean);
    },
  },
  methods: {
    setTitleRef(idx, el) { if (el) this.titleRefs[idx] = el; },
    setDescRef(idx, el) { if (el) this.descRefs[idx] = el; },
    setUrlRef(idx, el) { if (el) this.urlRefs[idx] = el; },
    setAltRef(idx, el) { if (el) this.altRefs[idx] = el; },
    focusFirstField(idx) {
      const el = this.titleRefs[idx] || this.descRefs[idx] || this.urlRefs[idx] || this.altRefs[idx];
      if (el && typeof el.focus === 'function') el.focus();
    },
    focusFirstErrorField() {
      // Section errors take priority
      if (this.sectionErrors.titre) {
        const headerInput = this.$el.querySelector('#section-title');
        if (headerInput) { headerInput.focus(); return; }
      }
      // Then first service error
      for (let i = 0; i < this.servicesErrors.length; i++) {
        const e = this.servicesErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
        if (e.image_url && this.urlRefs[i]) { this.urlRefs[i].focus(); return; }
        if (e.alt && this.altRefs[i]) { this.altRefs[i].focus(); return; }
      }
    },
    duplicateService(idx) {
      const src = this.editableServices[idx];
      const copy = { ...src, id: null, titre: `${src.titre || 'Service'} (copie)` };
      this.editableServices.splice(idx + 1, 0, copy);
      // keep expanded states; open the new one
      this.expanded = this.editableServices.map((_, i) => i === idx + 1 ? true : this.expanded[i] || false);
      // init touched for the new row
      this.servicesTouched.splice(idx + 1, 0, { titre: true, description: !!copy.description, image_url: !!copy.image_url, alt: !!copy.alt });
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },
    // Normalize a potential id coming from API/UI; return a valid numeric id or null
    resolveServiceId(s) {
      const raw = s && s.id;
      if (raw === undefined || raw === null || raw === '') return null;
      // Accept numeric-like strings
      const asNum = Number(raw);
      if (Number.isFinite(asNum) && asNum > 0) return asNum;
      const str = String(raw);
      if (/^\d+$/.test(str)) return Number(str);
      return null; // treat anything else as no-id (create)
    },
    markSectionTouched(field) {
      this.sectionTouched[field] = true;
    },
    markServiceTouched(idx, field) {
      if (!this.servicesTouched[idx]) {
        this.servicesTouched[idx] = { titre: false, description: false, image_url: false, alt: false };
      }
      this.servicesTouched[idx][field] = true;
    },
    descCount(s) {
      return (s?.description || '').length;
    },
    confirmDeletion(index, id) {
      this.serviceToDeleteIndex = index;
      this.serviceToDeleteId = id;
      const s = this.editableServices?.[index];
      this.serviceToDeleteTitle = s?.titre || `Service ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteService() {
      const toast = this.toast;
      try {
        // If new/unsaved: remove locally
        if (!this.serviceToDeleteId) {
          this.editableServices.splice(this.serviceToDeleteIndex, 1);
          this.servicesTouched.splice(this.serviceToDeleteIndex, 1);
          this.$emit('content-deleted');
          this.showConfirm = false;
          toast.success('Service retiré.');
          return;
        }

        // Optimistic: remove first, then call API; rollback on failure
        const idx = this.serviceToDeleteIndex;
        const removed = this.editableServices.splice(idx, 1)[0];
        const removedTouched = this.servicesTouched.splice(idx, 1)[0];
        this.$emit('content-deleted');
        this.showConfirm = false;

        const resp = await fetch(`${process.env.VUE_APP_API_BASE}/api/services/${this.serviceToDeleteId}`, { method: 'DELETE' });
        if (!resp.ok) {
          // rollback
          this.editableServices.splice(idx, 0, removed);
          this.servicesTouched.splice(idx, 0, removedTouched || { titre:false, description:false, image_url:false, alt:false });
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.message || 'Erreur lors de la suppression');
        }

        toast.success("Service supprimé avec succès !");
      } catch (error) {
        this.showConfirm = false;
        this.toast.error(error?.message || "Erreur lors de la suppression.");
        console.error("Erreur :", error);
      }
    },
    async saveChanges() {
      const toast = this.toast;
      try {
        if (this.isSaving) return;
        this.isSaving = true;
        // snapshot for rollback
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableServiceTitle)),
          services: JSON.parse(JSON.stringify(this.editableServices)),
        };
        // Guard: validate/coerce pageId (avec fallback dynamique)
        let pageIdNum = Number(this.pageId);
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          try {
            const lang = (this.langue || 'fr').trim() || 'fr';
            const resolvedId = await fetchPageIdByLangAndTitle(this.pageCode || 'home', lang);
            pageIdNum = Number(resolvedId);
          } catch (e) {
            console.warn("[ServicesEditModal] Échec de résolution page_id via fetchPageIdByLangAndTitle:", e?.message || e);
          }
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          toast.error("Identifiant de page introuvable pour l’ajout (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }
        // 0) Validation
        if (this.hasErrors) {
          toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          this.isSaving = false;
          return;
        }

        const BASE = API_BASE;

        // Resolve language and ensure the section title has an id
        const lang = (this.langue || 'fr').trim() || 'fr';

        // Some initial loads might miss the title id; try to resolve it from API
        if (!this.editableServiceTitle?.id) {
          try {
            const resTitle = await fetch(`${BASE}/api/contenu?type=services_title&langue=${encodeURIComponent(lang)}`);
            if (resTitle.ok) {
              const dataTitle = await resTitle.json().catch(() => ({}));
              const resolvedId = dataTitle?.singleContenu?.id;
              if (resolvedId) {
                this.editableServiceTitle.id = resolvedId;
                console.log("[ServicesEditModal] servicesTitle.id resolved from API:", resolvedId);
              }
            }
          } catch (e) {
            console.warn("[ServicesEditModal] Unable to resolve servicesTitle.id from API:", e?.message || e);
          }
        }

        // 1) CREATE the services that don't have an ID yet (one by one)
        //    -> backend route: POST /api/services
        const createdIds = [];
        for (const s of this.editableServices) {
          const sid = this.resolveServiceId(s);
          if (!sid) {
            const payload = {
              titre: (s.titre || "").trim(),
              description: (s.description || "").trim(),
              page_id: pageIdNum, // backend createService requires page_id
            };
            const url = `${BASE}/api/services`;
            const { data } = await axios.post(url, payload);
            const newId = data?.id ?? data?.service?.id ?? data?.insertId ?? null;
            if (newId) {
              s.id = newId;
              createdIds.push(newId);
              // Si une image a été saisie dans l'UI, on l’upsert via l’API images (si présente dans ton backend)
              if ((s.image_url && s.image_url.trim()) || (s.alt && s.alt.trim())) {
                try {
                  await axios.post(`${BASE}/api/images`, {
                    contenu_id: newId,
                    image_url: s.image_url?.trim() || null,
                    alt: s.alt?.trim() || "",
                  });
                } catch (e) {
                  console.warn("[ServicesEditModal] Image non créée (optionnelle):", e);
                }
              }
            }
          }
        }

        // 2) BULK UPDATE Title + items
        //    -> backend route: PUT /api/services
        //    Le backend attend: { servicesTitle, servicesList }
        //    Note: le backend met à jour 'icon' sur contenu. On mappe depuis s.icon si présent (sinon null).
        const servicesTitlePayload = {
          id: this.editableServiceTitle?.id,
          titre: (this.editableServiceTitle?.titre || "").trim(),
          description: (this.editableServiceTitle?.description || "").trim(),
          // Optionnel: si tu gères la date côté UI, tu peux ajouter date_publication ici
          // date_publication: this.editableServiceTitle?.date_publication || null,
        };

        if (!servicesTitlePayload.id) {
          toast.error("ID du titre introuvable (servicesTitle.id). Recharge la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const servicesListPayload = this.editableServices
          .filter(s => this.resolveServiceId(s)) // ne garder que ceux qui ont un id (créés ou existants)
          .map(s => ({
            id: Number(this.resolveServiceId(s)),
            titre: (s.titre || "").trim(),
            description: (s.description || "").trim(),
            // Optionnel: date_publication si tu le tiens côté UI
            // date_publication: s.date_publication || null,
          }));

        const bulkUrl = `${BASE}/api/services`;
        await axios.put(bulkUrl, {
          servicesTitle: servicesTitlePayload,
          servicesList: servicesListPayload,
        });

        const createdMsg = createdIds.length ? `${createdIds.length} créé(s)` : "";
        toast.success(`Services sauvegardés. ${createdMsg}`.trim());

        // ✅ only notify completion (parent will close + reload via @saved)
        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");
      } catch (error) {
        if (this._snapshot) {
          this.editableServiceTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableServices = JSON.parse(JSON.stringify(this._snapshot.services));
          this._snapshot = null;
        }
        this.isSaving = false;
        // if validation error, bring focus to first invalid field
        this.$nextTick(() => this.focusFirstErrorField());
        console.error(error);
        const msg = error?.message || "Erreur lors de la sauvegarde";
        toast.error(msg);
      }
    },
    getIndex(service) {
      return this.editableServices.indexOf(service);
    },
    isExpanded(idx) {
      return !!this.expanded[idx];
    },
    toggle(idx) {
      const arr = [...this.expanded];
      arr[idx] = !arr[idx];
      this.expanded = arr;
      if (this.expanded[idx]) {
        this.$nextTick(() => this.focusFirstField(idx));
      }
    },
    toggleAll(open) {
      this.expanded = this.editableServices.map(() => !!open);
    },
    toggleAllSmart() {
      // Determine if all are currently expanded
      const total = this.editableServices.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total; // if at least one closed -> open all, else close all
      this.expanded = this.editableServices.map(() => shouldOpen);
    },
    addService() {
      const blank = { titre: '', description: '', image_url: '', alt: '' }; // no id here
      this.editableServices.push(blank);
      // open the newly added
      this.expanded = this.editableServices.map((_, i) => i === this.editableServices.length - 1);
      // init touched object for the new service
      this.servicesTouched.push({ titre: false, description: false, image_url: false, alt: false });
      this.$nextTick(() => this.focusFirstField(this.editableServices.length - 1));
    },
  },
  mounted() {
    this.expanded = this.editableServices.map(() => false);
    this.servicesTouched = this.editableServices.map(() => ({ titre: false, description: false, image_url: false, alt: false }));
    if (this.servicesTouched.length !== this.editableServices.length) {
      this.servicesTouched = this.editableServices.map((_, i) => this.servicesTouched[i] || { titre: false, description: false, image_url: false, alt: false });
    }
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

/* Smooth rotation utility for accordion chevron */
.rotate-180 {
  transform: rotate(180deg);
}
</style>