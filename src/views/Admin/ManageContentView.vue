<template>
  <div>
    <!-- Barre supérieure (glassy) -->
    <div
      class="sticky z-40 flex items-center justify-between px-4 sm:px-6 py-2.5
             bg-white/90 backdrop-blur-md border-b border-gray-200/60 shadow-sm
             min-h-[var(--mcv-bar-h,52px)]"
      style="top: 0; --mcv-bar-h: 52px"
    >
      <!-- Langues -->
      <div class="flex items-center gap-2">
        <button
          v-for="lang in ['fr', 'en']"
          :key="lang"
          :aria-pressed="currentLang === lang"
          class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-full
                 border transition-all duration-200
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          :class="{
            'bg-brand-500 text-white border-brand-500 hover:bg-brand-600': currentLang === lang,
            'bg-white text-ink-700 border-gray-300 hover:bg-gray-50': currentLang !== lang
          }"
          @click="changerLangue(lang)"
        >
          <i :class="lang === 'fr' ? 'fas fa-flag' : 'fas fa-language'"></i>
          <span class="uppercase">{{ lang }}</span>
        </button>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-full
                 bg-white text-ink-700 border border-gray-300 hover:bg-gray-50
                 shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          @click="loadContent"
        >
          <i class="fas fa-rotate-right"></i>
          <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Refresh' : 'Rafraîchir' }}</span>
        </button>

        <button
          :aria-pressed="isEditMode"
          class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-full
                 shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          :class="{
            'bg-red-500 text-white hover:bg-red-600': isEditMode,
            'bg-brand-500 text-white hover:bg-brand-600': !isEditMode
          }"
          @click="onToggleEditMode"
        >
          <i :class="isEditMode ? 'fas fa-toggle-on' : 'fas fa-toggle-off'"></i>
          <span class="hidden sm:inline">
            {{ isEditMode ? "Désactiver l'édition" : "Activer l'édition" }}
          </span>
        </button>
      </div>
    </div>

    <!-- Navigation -->
    <nav
      class="sticky z-30 bg-white/85 backdrop-blur-md border-b border-gray-200/60"
      style="top: var(--mcv-bar-h, 52px)"
    >
      <div class="max-w-7xl mx-auto px-4 py-2.5 flex justify-between items-center">
        <img src="@/assets/img/logo/H&S Conseil-logos_black.png" alt="Logo" class="h-20 object-contain" />

        <div class="flex flex-wrap gap-1.5 sm:gap-2">
          <button
            v-for="view in ['home', 'about', 'portfolio', 'contact', 'footer']"
            :key="view"
            @click="setCurrentView(view)"
            :aria-current="currentView === view ? 'page' : undefined"
            class="relative px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            :class="{
              'text-brand-600 bg-brand-50': currentView === view,
              'text-ink-700 hover:bg-gray-50': currentView !== view
            }"
          >
            {{ getLabel(view) }}
            <span
              v-if="currentView === view"
              class="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 bg-brand-500 rounded transition-all"
            />
          </button>
        </div>
      </div>
    </nav>

    <!-- TOGGLES d’activation (toutes pages supportées) -->
    <div
      v-if="resolvedPageId && toggleableEntries.length"
      class="bg-white/85 backdrop-blur-md border-b border-gray-200/60"
    >
      <div class="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center gap-2">
        <!-- Boutons/toggles individuels -->
        <button
          v-for="e in toggleableEntries"
          :key="'tgl-' + e.code"
          type="button"
          :aria-pressed="isEnabled(e.code)"
          @click="requestToggle(e.code, e.label, !isEnabled(e.code))"
          class="group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium shadow-sm transition"
          :class="isEnabled(e.code)
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
              : 'bg-white border-gray-300 text-ink-600 hover:bg-gray-50'"
          :title="isEnabled(e.code) ? (currentLang==='en'?'Hide section':'Masquer la section')
                                     : (currentLang==='en'?'Show section':'Afficher la section')"
        >
          <i :class="isEnabled(e.code) ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash'"></i>
          <span>{{ e.label }}</span>
          <span class="ml-1 h-2 w-2 rounded-full" :class="isEnabled(e.code) ? 'bg-emerald-500' : 'bg-gray-300'" />
        </button>

        <!-- Séparateur -->
        <span class="mx-1 text-ink-300 select-none">|</span>

        <!-- Actions rapides -->
        <button
          type="button"
          class="text-xs px-2 py-1 rounded-full border bg-white hover:bg-gray-50"
          @click="requestToggleAll(true)"
        >
          <i class="fa-solid fa-toggle-on mr-1"></i>{{ currentLang === 'en' ? 'Enable all' : 'Tout activer' }}
        </button>
        <button
          type="button"
          class="text-xs px-2 py-1 rounded-full border bg-white hover:bg-gray-50"
          @click="requestToggleAll(false)"
        >
          <i class="fa-solid fa-toggle-off mr-1"></i>{{ currentLang === 'en' ? 'Disable all' : 'Tout masquer' }}
        </button>
      </div>

      <div class="max-w-7xl mx-auto px-4 pb-2 -mt-1 text-[11px] text-ink-500">
        <i class="fa-regular fa-eye mr-1"></i>
        {{ currentLang === 'en'
            ? 'These toggles affect the current page and language only.'
            : 'Ces toggles affectent uniquement la page et la langue courantes.' }}
      </div>
    </div>

    <!-- Contenu dynamique -->
    <div>
      <component
        v-for="(entry, idx) in componentEntries"
        :key="(entry.key || idx) + '-' + reloadTick"
        :is="entry.comp"
        :isEditMode="isEditMode"
        :page-id="resolvedPageId"
        @edit="openEditModal(entry.modalKey, $event)"
        @add="openAddModal(entry.addModalKey)"
      />
    </div>

    <!-- Modals d’édition -->
    <teleport to="body">
      <component
        v-if="isModalOpen && currentModal"
        :is="currentModalComponent"
        :key="'edit-' + currentModal"
        :data="editableData"
        :langue="currentLang"
        :page-id="resolvedPageId"
        :page-code="currentPageCode"
        @close="closeModal"
        @save="handleChildSave"
        @saved="handleSavedFromChild"
        @content-deleted="handleDelete"
        @open-detail="openServiceDetailModal"
      />
    </teleport>

    <!-- Modal de confirmation (toggles) -->
    <teleport to="body">
      <ConfirmationModal
        v-if="confirm.show"
        :variant="confirm.mode === 'all' ? 'brand' : (confirm.nextVal ? 'brand' : 'danger')"
        :title="confirmTitle"
        :message="confirmMessage"
        :confirmLabel="confirmButtonLabel"
        :confirmIcon="confirm.nextVal ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash'"
        :loading="confirm.loading"
        autofocus="confirm"
        :closeOnBackdrop="false"
        @cancel="confirm.show = false"
        @confirm="confirmProceed"
      />
    </teleport>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import http from "@/api/http";
import modalKeyMap from "@/config/modalKeyMap";
import saveStrategyMap from "@/config/saveStrategyMap";
import viewMap from "@/config/viewMap";
import modalMap from "@/config/modalMap";
import addModalMap from "@/config/addModalMap";
import addHandlers from "@/config/addHandlers";
import saveHandlers from "@/config/saveHandlers";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import { mapGetters, mapActions } from "vuex";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";

/** Codes “officiels” par page */
const VIEW_CODE_MAP = {
  home: [
    { code: "hero",        labelFR: "Hero",           labelEN: "Hero" },
    { code: "services",    labelFR: "Services",       labelEN: "Services" },
    { code: "projects",    labelFR: "Réalisations",   labelEN: "Projects" },
    { code: "testimonials",labelFR: "Témoignages",    labelEN: "Testimonials" },
  ],
  about: [
    { code: "company_overview", labelFR: "Présentation",   labelEN: "Overview" },
    { code: "team",             labelFR: "Équipe",         labelEN: "Team" },
    { code: "why_choose_us",              labelFR: "Pourquoi nous",  labelEN: "Why us" },
    { code: "quality",          labelFR: "Qualité",        labelEN: "Quality" },
  ],
  portfolio: [
    { code: "cases",        labelFR: "Cas",            labelEN: "Cases" },
    { code: "clients",      labelFR: "Clients",        labelEN: "Clients" },
    { code: "gallery",      labelFR: "Galerie",        labelEN: "Gallery" },
    { code: "testimonials", labelFR: "Témoignages",    labelEN: "Testimonials" },
    { code: "focus",        labelFR: "Focus",          labelEN: "Focus" },
  ],
  contact: [],
  footer: [],
};

export default {
  name: "ManageContentView",
  components: { ConfirmationModal },
  data() {
    return {
      currentView: localStorage.getItem("currentView") || "home",
      currentLang: localStorage.getItem("locale") || "fr",
      isModalOpen: false,
      currentModal: null,
      editableData: null,
      toast: useToast(),
      isAddModalOpen: false,
      currentAddModal: null,
      pageIdForAdd: null,
      pageIds: {}, // clé = `${code}:${langue}`
      reloadTick: 0,
      _scrollLocked: false,
      _prevOverflow: "",
      _prevPaddingRight: "",
      componentStates: {}, // { code: true/false } pour la page/langue courantes

      // Confirmation des actions de toggle
      confirm: { show: false, mode: null, code: null, label: "", nextVal: null, loading: false },
    };
  },
  computed: {
    ...mapGetters(["isEditMode", "getLangue"]),

    currentComponents() {
      return viewMap[this.currentView] || [];
    },

    componentEntries() {
      return this.currentComponents.map((comp) => {
        const key =
          comp?.__asyncKey ||
          comp?.name ||
          comp?.__name ||
          comp?.displayName ||
          comp?.options?.name ||
          (comp?.__file ? comp.__file.split("/").pop().replace(/\.vue$/, "") : undefined) ||
          "unknown";

        const modalKeyFromMap = modalKeyMap[key];
        const modalKey = modalKeyFromMap || (modalMap[key] ? key : undefined);
        const addModalKey =
          (key === "ServicesComponent" || key === "CompanyOverview" || key === "TeamSection" || key === "WhyChooseUs")
            ? null
            : (addModalMap[key] ? key : null);

        if (!modalKey) {
          // eslint-disable-next-line no-console
          console.warn(
            "[ManageContentView] Aucun modalKeyMap pour le composant:",
            key,
            "— ajoute une entrée dans modalKeyMap, ou tague le composant async avec __asyncKey."
          );
        }

        return { comp, key, modalKey, addModalKey };
      });
    },

    currentModalComponent() {
      return modalMap[this.currentModal] || null;
    },
    currentAddModalComponent() {
      return addModalMap[this.currentAddModal] || null;
    },
    currentPageCode() {
      return this.currentView;
    },
    resolvedPageId() {
      const key = `${this.currentPageCode}:${this.getLangue}`;
      return this.pageIds[key] || null;
    },

    /** Entrées de toggles pour la page courante (labels localisés) */
    toggleableEntries() {
      const list = VIEW_CODE_MAP[this.currentView] || [];
      const isEN = (this.currentLang || this.getLangue) === "en";
      return list.map((it) => ({
        code: it.code,
        label: isEN ? it.labelEN : it.labelFR,
      }));
    },

    // Textes du modal de confirmation
    confirmTitle() {
      if (this.confirm.mode === "all") {
        return this.confirm.nextVal
          ? (this.currentLang === "en" ? "Enable all sections?" : "Tout activer ?")
          : (this.currentLang === "en" ? "Hide all sections?" : "Tout masquer ?");
      }
      return this.confirm.nextVal
        ? (this.currentLang === "en" ? "Show this section?" : "Afficher cette section ?")
        : (this.currentLang === "en" ? "Hide this section?" : "Masquer cette section ?");
    },
    confirmMessage() {
      if (this.confirm.mode === "all") {
        return this.currentLang === "en"
          ? "This will change visibility for all toggles on this page (current language only)."
          : "Cela changera la visibilité de tous les blocs de cette page (langue courante uniquement).";
      }
      return this.currentLang === "en"
        ? `Section: ${this.confirm.label}`
        : `Section : ${this.confirm.label}`;
    },
    confirmButtonLabel() {
      if (this.confirm.nextVal) {
        return this.currentLang === "en" ? "Yes, show" : "Oui, afficher";
      }
      return this.currentLang === "en" ? "Yes, hide" : "Oui, masquer";
    },
  },
  watch: {
    getLangue: {
      immediate: true,
      async handler(newLang) {
        await this.ensurePageId(this.currentPageCode, newLang);
      },
    },
    currentView: {
      immediate: true,
      async handler(newCode) {
        await this.ensurePageId(newCode, this.getLangue);
      },
    },
    isModalOpen: "syncBodyScrollLock",
    isAddModalOpen: "syncBodyScrollLock",
    resolvedPageId: {
      immediate: true,
      handler(val) {
        if (val) this.loadComponentStates();
      },
    },
  },
  mounted() {
    const storedLang = localStorage.getItem("locale");
    if (storedLang) {
      this.currentLang = storedLang;
      this.$store.commit("setLangue", storedLang);
    }
    const storedView = localStorage.getItem("currentView");
    if (storedView) this.currentView = storedView;

    const storedEditMode = localStorage.getItem("isEditMode");
    if (storedEditMode !== null) this.toggleEditMode(storedEditMode === "true");

    this.ensurePageId(this.currentView, this.getLangue);
    this.syncBodyScrollLock();
  },
  beforeUnmount() {
    this.unlockScroll();
  },
  methods: {
    ...mapActions(["toggleEditMode"]),

    async ensurePageId(code, langue) {
      if (!code || !langue) return;
      const key = `${code}:${langue}`;
      if (!this.pageIds[key]) {
        try {
          const idOrObj = await fetchPageIdByCode(code, langue);
          const id = typeof idOrObj === "number" ? idOrObj : (idOrObj?.page_id ?? idOrObj?.id ?? null);
          if (id) this.pageIds[key] = id;
          else console.warn("[ManageContentView] fetchPageIdByCode returned no id for", code, langue, idOrObj);
        } catch (e) {
          console.error(`[ManageContentView] Impossible de récupérer page_id pour ${code}/${langue}`, e);
        }
      }
    },

    changerLangue(lang) {
      this.currentLang = lang;
      this.$store.commit("setLangue", lang);
      localStorage.setItem("locale", lang);

      const currentPath = this.$route.path;
      const newPath = /^\/[a-z]{2}\//.test(currentPath)
        ? currentPath.replace(/^\/[a-z]{2}/, `/${lang}`)
        : currentPath;
      this.$router.push(newPath);
    },

    getLabel(view) {
      const labels = {
        home: { fr: "Accueil", en: "Home" },
        about: { fr: "À propos", en: "About" },
        portfolio: { fr: "Portfolio", en: "Portfolio" },
        contact: { fr: "Contact", en: "Contact" },
        footer: { fr: "Pied de page", en: "Footer" },
      };
      return labels[view]?.[this.currentLang] || view;
    },

    setCurrentView(view) {
      this.currentView = view;
      localStorage.setItem("currentView", view);
    },

    onToggleEditMode() {
      const newMode = !this.isEditMode;
      this.toggleEditMode(newMode);
      localStorage.setItem("isEditMode", newMode);
    },

    isSelfManaged(modalKey) {
      return saveStrategyMap[modalKey] === "self";
    },

    async openEditModal(modalKey, data) {
      await this.ensurePageId(this.currentPageCode, this.getLangue);
      if (!modalKey) {
        this.toast?.error(this.currentLang === "en"
          ? "No edit modal configured for this component."
          : "Aucun modal d’édition configuré pour ce composant.");
        return;
      }
      this.currentModal = modalKey;
      this.editableData = data;
      this.isModalOpen = true;
    },

    async openAddModal(modalKey) {
      if (!modalKey) {
        this.toast?.error(this.currentLang === "en"
          ? "No add modal configured for this component."
          : "Aucun modal d’ajout configuré pour ce composant.");
        return;
      }
      try {
        const codePage = this.currentView;
        const langue = this.currentLang;
        const pageData = await fetchPageIdByCode(codePage, langue);
        const resolvedId = typeof pageData === "number"
          ? pageData
          : (pageData?.page_id ?? pageData?.id ?? null);

        if (!resolvedId) {
          throw new Error(`Impossible de déterminer l'id de page pour { codePage: ${codePage}, langue: ${langue} }`);
        }

        this.pageIdForAdd = resolvedId;
        this.currentAddModal = modalKey;
        this.isAddModalOpen = true;
      } catch (e) {
        console.error("[ManageContentView] openAddModal error:", e);
        this.toast?.error(this.currentLang === "en"
          ? "Error opening the add modal (page id not found)."
          : "Erreur lors de l'ouverture de la modal d’ajout (page introuvable).");
      }
    },

    closeModal() {
      this.isModalOpen = false;
      this.currentModal = null;
      this.editableData = null;
    },
    closeAddModal() {
      this.isAddModalOpen = false;
      this.currentAddModal = null;
    },

    async handleDelete() {
      await this.loadContent();
    },
    async handleSavedFromChild() {
      this.closeModal();
      await this.loadContent();
    },
    async handleChildSave(data) {
      if (this.isSelfManaged(this.currentModal)) {
        await this.handleSavedFromChild();
        return;
      }
      await this.handleSave(data);
    },

    async handleSave(data) {
      try {
        const handler = saveHandlers[this.currentModal];
        if (!handler) {
          this.closeModal();
          await this.loadContent();
          return;
        }
        await handler(data);
        this.closeModal();
      } catch (e) {
        console.error("Erreur lors de la sauvegarde :", e.message);
      }
    },

    async loadContent() {
      this.reloadTick++;
    },

    async handleAdd(payload) {
      try {
        const handler = addHandlers[this.currentAddModal];
        if (!handler) throw new Error(`Aucun handler d'ajout pour la clé: ${this.currentAddModal}`);

        const fullPayload = {
          ...payload,
          langue: this.currentLang,
          page_id: this.pageIdForAdd || payload?.page_id,
        };
        if (!fullPayload?.page_id) throw new Error("page_id manquant pour la création.");

        await handler(fullPayload);
        this.toast.success(this.currentLang === "en" ? "Added successfully!" : "Ajout effectué avec succès !");
        this.closeAddModal();
        await this.loadContent();
      } catch (error) {
        console.error("[ManageContentView] handleAdd error:", error);
        const msg = error?.response?.data?.message || error?.message || "Erreur lors de l'ajout.";
        this.toast.error(msg);
      }
    },

    // Scroll lock pour modals
    syncBodyScrollLock() {
      if (this.isModalOpen || this.isAddModalOpen) this.lockScroll();
      else this.unlockScroll();
    },
    lockScroll() {
      if (this._scrollLocked) return;
      const doc = document.documentElement;
      const body = document.body;
      const sbw = window.innerWidth - doc.clientWidth;

      this._prevOverflow = body.style.overflow;
      this._prevPaddingRight = body.style.paddingRight;

      body.style.overflow = "hidden";
      if (sbw > 0) body.style.paddingRight = `${sbw}px`;
      this._scrollLocked = true;
    },
    unlockScroll() {
      if (!this._scrollLocked) return;
      const body = document.body;
      body.style.overflow = this._prevOverflow || "";
      body.style.paddingRight = this._prevPaddingRight || "";
      this._scrollLocked = false;
    },

    openServiceDetailModal(payload) {
      this.closeModal();
      this.currentModal = "ServiceDetail";
      this.editableData = payload;
      this.isModalOpen = true;
    },

    // === Gestion des toggles ===
    async loadComponentStates() {
      const pid = this.resolvedPageId;
      if (!pid) return;
      try {
        const { data } = await http.get("page-components", { params: { page_id: pid } });
        const map = {};
        for (const it of (data?.items || [])) map[it.code] = !!it.is_enabled;
        this.componentStates = map;
      } catch {
        this.componentStates = {};
      }
    },

    isEnabled(code) {
      if (!code) return true;
      return Object.prototype.hasOwnProperty.call(this.componentStates, code)
        ? this.componentStates[code]
        : true; // par défaut ON si absent
    },

    async toggleEnabled(code, nextVal, { silent = false } = {}) {
      const pid = this.resolvedPageId;
      if (!pid || !code) return;
      await http.put(`page-components/${pid}/${code}`, { is_enabled: nextVal ? 1 : 0 });
      this.componentStates = { ...this.componentStates, [code]: !!nextVal };
      if (!silent) {
        this.toast?.success(this.currentLang === "en" ? "Updated" : "Mis à jour");
      }
      await this.loadContent();
    },

    async toggleAll(nextVal) {
      const pid = this.resolvedPageId;
      if (!pid) return;
      const items = this.toggleableEntries.map((e) => ({
        code: e.code,
        is_enabled: nextVal ? 1 : 0,
      }));
      await http.put(`page-components/${pid}`, { items });
      // Refresh local states
      const ns = { ...this.componentStates };
      for (const e of this.toggleableEntries) ns[e.code] = !!nextVal;
      this.componentStates = ns;

      const msg = nextVal
        ? (this.currentLang === "en" ? "All sections enabled" : "Toutes les sections activées")
        : (this.currentLang === "en" ? "All sections hidden" : "Toutes les sections masquées");
      this.toast?.success(msg);
      await this.loadContent();
    },

    // === Confirmation ===
    requestToggle(code, label, nextVal) {
      this.confirm = { show: true, mode: "one", code, label, nextVal, loading: false };
    },
    requestToggleAll(nextVal) {
      this.confirm = { show: true, mode: "all", code: null, label: "", nextVal, loading: false };
    },
    async confirmProceed() {
      try {
        this.confirm.loading = true;
        if (this.confirm.mode === "one") {
          await this.toggleEnabled(this.confirm.code, this.confirm.nextVal, { silent: true });
          this.toast?.success(this.currentLang === "en" ? "Updated" : "Mis à jour");
        } else if (this.confirm.mode === "all") {
          await this.toggleAll(this.confirm.nextVal);
        }
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || "Erreur");
      } finally {
        this.confirm.loading = false;
        this.confirm.show = false;
      }
    },
  },
};
</script>

<style scoped>
.container { max-width: 1200px; }
</style>
