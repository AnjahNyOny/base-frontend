<template>
  <div>
    <!-- Barre supérieure (glassy) : colle au haut du SCROLLER local -->
    <div class="sticky z-40 flex items-center justify-between px-4 sm:px-6 py-2.5
             bg-white/90 backdrop-blur-md border-b border-gray-200/60 shadow-sm
             min-h-[var(--mcv-bar-h,52px)]" style="top: 0; --mcv-bar-h: 52px">
      <!-- Sélecteur de langue -->
      <div class="flex items-center gap-2">
        <button v-for="lang in ['fr', 'en']" :key="lang" :aria-pressed="currentLang === lang" class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-full
                 border transition-all duration-200
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300" :class="{
                  'bg-brand-500 text-white border-brand-500 hover:bg-brand-600': currentLang === lang,
                  'bg-white text-ink-700 border-gray-300 hover:bg-gray-50': currentLang !== lang
                }" @click="changerLangue(lang)">
          <i :class="lang === 'fr' ? 'fas fa-flag' : 'fas fa-language'"></i>
          <span class="uppercase">{{ lang }}</span>
        </button>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2 sm:gap-3">
        <button type="button" class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-full
                 bg-white text-ink-700 border border-gray-300 hover:bg-gray-50
                 shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          @click="loadContent">
          <i class="fas fa-rotate-right"></i>
          <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Refresh' : 'Rafraîchir' }}</span>
        </button>

        <button :aria-pressed="isEditMode" class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-full
                 shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300" :class="{
                  'bg-red-500 text-white hover:bg-red-600': isEditMode,
                  'bg-brand-500 text-white hover:bg-brand-600': !isEditMode
                }" @click="onToggleEditMode">
          <i :class="isEditMode ? 'fas fa-toggle-on' : 'fas fa-toggle-off'"></i>
          <span class="hidden sm:inline">
            {{ isEditMode ? "Désactiver l'édition" : "Activer l'édition" }}
          </span>
        </button>
      </div>
    </div>

    <!-- Navigation (colle juste sous la barre, toujours dans le même scroller) -->
    <nav class="sticky z-30 bg-white/85 backdrop-blur-md border-b border-gray-200/60"
      style="top: var(--mcv-bar-h, 52px)">
      <div class="max-w-7xl mx-auto px-4 py-2.5 flex justify-between items-center">
        <img src="@/assets/img/logo/H&S Conseil-logos_black.png" alt="Logo" class="h-20 object-contain" />

        <div class="flex flex-wrap gap-1.5 sm:gap-2">
          <button v-for="view in ['home', 'about', 'portfolio', 'contact', 'footer']" :key="view"
            @click="setCurrentView(view)" :aria-current="currentView === view ? 'page' : undefined" class="relative px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300" :class="{
                    'text-brand-600 bg-brand-50': currentView === view,
                    'text-ink-700 hover:bg-gray-50': currentView !== view
                  }">
            {{ getLabel(view) }}
            <span v-if="currentView === view"
              class="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 bg-brand-500 rounded transition-all" />
          </button>
        </div>
      </div>
    </nav>

    <!-- Contenu dynamique -->
    <div>
      <component v-for="(entry, idx) in componentEntries" :key="(entry.key || idx) + '-' + reloadTick" :is="entry.comp"
        :isEditMode="isEditMode" :page-id="resolvedPageId" @edit="openEditModal(entry.modalKey, $event)"
        @add="openAddModal(entry.addModalKey)" />
    </div>

    <!-- Modals d’édition -->
    <teleport to="body">
      <component v-if="isModalOpen && currentModal" :is="currentModalComponent" :key="'edit-' + currentModal"
        :data="editableData" :langue="currentLang" :page-id="resolvedPageId" :page-code="currentPageCode"
        @close="closeModal" @save="handleChildSave" @saved="handleSavedFromChild" @content-deleted="handleDelete"
        @open-detail="openServiceDetailModal" />
    </teleport>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import modalKeyMap from "@/config/modalKeyMap";
import saveStrategyMap from "@/config/saveStrategyMap";
import viewMap from "@/config/viewMap";
import modalMap from "@/config/modalMap";
import addModalMap from "@/config/addModalMap";
import addHandlers from "@/config/addHandlers";
import saveHandlers from "@/config/saveHandlers";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import { mapGetters, mapActions } from "vuex";
// import NotificationBell from "@/components/NotificationBell.vue";

export default {
  name: "ManageContentView",
  // component : {NotificationBell},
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
      // pageIds: { home: null, about: null, portfolio: null, contact: null, footer: null },
      pageIds: {}, // clé = `${code}:${langue}`
      reloadTick: 0,
      _scrollLocked: false,
      _prevOverflow: '',
      _prevPaddingRight: '',
    };
  },
  computed: {
    ...mapGetters(["isEditMode", "getLangue"]),

    // Raw list from the map (may contain async components)
    currentComponents() {
      return viewMap[this.currentView] || [];
    },

    // Normalize entries so we can reliably derive a key and the modal mapping
    componentEntries() {
      return this.currentComponents.map((comp) => {
        // Prefer an explicit async key if components were tagged
        const key =
          comp?.__asyncKey ||
          comp?.name ||
          comp?.__name ||
          comp?.displayName ||
          comp?.options?.name ||
          // Dev-only hint: some async wrappers carry __file
          (comp?.__file ? comp.__file.split("/").pop().replace(/\.vue$/, "") : undefined) ||
          "unknown";

        const modalKeyFromMap = modalKeyMap[key];
        const modalKey = modalKeyFromMap || (modalMap[key] ? key : undefined);
        const addModalKey =
          (key === 'ServicesComponent' || key === 'CompanyOverview' || key === 'TeamSection' || key === 'WhyChooseUs')
            ? null
            : (addModalMap[key] ? key : null);

        if (!modalKey) {
          console.warn('[ManageContentView] Aucun modalKeyMap pour le composant:', key,
            '— ajoute une entrée dans modalKeyMap, ou tague le composant async avec __asyncKey.');
        }

        return {
          comp,
          key,
          modalKey,
          addModalKey,
        };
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
    // resolvedPageId() {
    //   return this.pageIds[this.currentPageCode] || null;
    // },
    resolvedPageId() {
      const key = `${this.currentPageCode}:${this.getLangue}`;
      return this.pageIds[key] || null;
    },
  },
  watch: {
    getLangue: {
      immediate: true,
      async handler(newLang) {
        await this.ensurePageId(this.currentPageCode, newLang);
      }
    },
    currentView: {
      immediate: true,
      async handler(newCode) {
        await this.ensurePageId(newCode, this.getLangue);
      }
    },
    isModalOpen: 'syncBodyScrollLock',
    isAddModalOpen: 'syncBodyScrollLock',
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
      // if (!this.pageIds[code]) {
      const key = `${code}:${langue}`;
      if (!this.pageIds[key]) {
        try {
          const idOrObj = await fetchPageIdByCode(code, langue);
          const id = typeof idOrObj === 'number' ? idOrObj : (idOrObj?.page_id ?? idOrObj?.id ?? null);
          if (id) {
            // this.pageIds[code] = id;
            this.pageIds[key] = id;
          } else {
            console.warn('[ManageContentView] fetchPageIdByCode returned no id for', code, langue, idOrObj);
          }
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
      return saveStrategyMap[modalKey] === 'self';
    },
    async openEditModal(modalKey, data) {
      await this.ensurePageId(this.currentPageCode, this.getLangue);
      if (!modalKey) {
        this.toast?.error(this.currentLang === 'en'
          ? 'No edit modal configured for this component.'
          : 'Aucun modal d’édition configuré pour ce composant.');
        return;
      }
      this.currentModal = modalKey;
      this.editableData = data;
      this.isModalOpen = true;
    },
    async openAddModal(modalKey) {
      if (!modalKey) {
        this.toast?.error(this.currentLang === 'en'
          ? 'No add modal configured for this component.'
          : 'Aucun modal d’ajout configuré pour ce composant.');
        return;
      }
      try {
        const codePage = this.currentView;
        const langue = this.currentLang;

        // fetchPageIdByCode may return a number or an object
        const pageData = await fetchPageIdByCode(codePage, langue);
        const resolvedId = typeof pageData === 'number'
          ? pageData
          : (pageData?.page_id ?? pageData?.id ?? null);

        if (!resolvedId) {
          throw new Error(`Impossible de déterminer l'id de page pour { codePage: ${codePage}, langue: ${langue} }`);
        }

        this.pageIdForAdd = resolvedId;
        this.currentAddModal = modalKey;
        this.isAddModalOpen = true;
      } catch (e) {
        console.error('[ManageContentView] openAddModal error:', e);
        this.toast?.error(this.currentLang === 'en'
          ? 'Error opening the add modal (page id not found).'
          : "Erreur lors de l'ouverture de la modal d’ajout (page introuvable)."
        );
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
        // Le modal a déjà persisté => on ferme + reload
        await this.handleSavedFromChild();
        return;
      }
      // Parent-managed: on délègue au saveHandlers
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
    // async loadContent() {
    //   const current = this.currentView;
    //   this.currentView = "";
    //   await this.$nextTick();
    //   this.currentView = current;
    // },
    async loadContent() { this.reloadTick++; },
    async handleAdd(payload) {
      try {
        const handler = addHandlers[this.currentAddModal];
        if (!handler) {
          throw new Error(`Aucun handler d\'ajout pour la clé: ${this.currentAddModal}`);
        }

        const fullPayload = {
          ...payload,
          langue: this.currentLang,
          page_id: this.pageIdForAdd || payload?.page_id,
        };

        if (!fullPayload?.page_id) {
          throw new Error('page_id manquant pour la création.');
        }

        await handler(fullPayload);
        this.toast.success(this.currentLang === 'en' ? 'Added successfully!' : 'Ajout effectué avec succès !');
        this.closeAddModal();
        await this.loadContent();
      } catch (error) {
        console.error('[ManageContentView] handleAdd error:', error);
        const msg = error?.response?.data?.message || error?.message || 'Erreur lors de l\'ajout.';
        this.toast.error(msg);
      }
    },
    syncBodyScrollLock() {
      if (this.isModalOpen || this.isAddModalOpen) this.lockScroll();
      else this.unlockScroll();
    },
    lockScroll() {
      if (this._scrollLocked) return;
      const doc = document.documentElement;
      const body = document.body;
      const sbw = window.innerWidth - doc.clientWidth; // scrollbar width

      this._prevOverflow = body.style.overflow;
      this._prevPaddingRight = body.style.paddingRight;

      body.style.overflow = 'hidden';
      if (sbw > 0) body.style.paddingRight = `${sbw}px`; // évite le “layout shift”
      this._scrollLocked = true;
    },
    unlockScroll() {
      if (!this._scrollLocked) return;
      const body = document.body;
      body.style.overflow = this._prevOverflow || '';
      body.style.paddingRight = this._prevPaddingRight || '';
      this._scrollLocked = false;
    },
    openServiceDetailModal(payload) {
      // payload attendu: { contenu_id, slug, titre, hero_fallback?:{image_url,alt}, page_id, langue }
      this.closeModal();                               // on ferme le modal courant (Services)
      this.currentModal = "ServiceDetail";    // on ouvre le modal de détails
      this.editableData = payload;                     // on passe le contexte au modal
      this.isModalOpen = true;
    }

  },
};
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>