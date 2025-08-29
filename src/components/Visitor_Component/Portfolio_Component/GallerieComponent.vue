<template>
  <section class="py-20">
    <!-- Admin -->
    <div v-if="isEditMode" class="flex justify-center gap-4 mb-8">
      <button @click="editGallerie"
        class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow transition">
        <i class="fas fa-pen-to-square text-sm"></i>
        Éditer
      </button>

      <!-- <button @click="addGallerie"
        class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-full hover:bg-brand-600 transition">
        <i class="fas fa-plus text-sm"></i>
        Ajouter
      </button> -->
    </div>


    <!-- Header -->
    <div class="text-center max-w-3xl mx-auto mb-12">
      <h2
        class="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent">
        {{ galerieTitle?.titre || "Études de cas" }}
      </h2>
      <p v-if="galerieTitle?.description" class="mt-4 text-ink-600 text-lg sm:text-xl leading-relaxed">
        {{ galerieTitle.description }}
      </p>
    </div>

    <!-- Grille des projets — Masonry -->
    <div class="masonry">
      <figure v-for="(project, index) in galerieProjects" :key="project.id || index"
        class="masonry-item group relative overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-all duration-500 reveal"
        :style="{ animationDelay: `${index * 80}ms` }">
        <!-- Image avec ratios alternés -->
        <div :class="[
          'w-full overflow-hidden',
          index % 3 === 0 ? 'aspect-[4/3]' : index % 3 === 1 ? 'aspect-[16/9]' : 'aspect-[3/4]'
        ]">
          <img :src="project.image_url || placeholder" :alt="project.alt || `Image du projet ${index + 1}`"
            class="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
            loading="lazy" />
        </div>

        <!-- Overlay -->
        <div
          class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-75 group-hover:opacity-90 transition-opacity duration-500"
          aria-hidden="true"></div>

        <!-- Légende -->
        <figcaption class="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
          <div class="inline-flex max-w-[92%] flex-col gap-1 rounded-xl bg-white/10 backdrop-blur-md ring-1 ring-white/15 px-4 py-3
           translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
            <h3 class="text-lg sm:text-xl font-semibold leading-tight drop-shadow-sm">
              {{ project.titre || `Projet ${index + 1}` }}
            </h3>
            <p
              class="text-xs sm:text-sm text-white/90 leading-relaxed overflow-hidden max-h-0 group-hover:max-h-20 group-hover:mt-1 transition-all duration-500 ease-in-out">
              {{ project.description || "Description non disponible." }}
            </p>
          </div>
        </figcaption>
      </figure>
    </div>

    <!-- Vide / Erreur -->
    <p v-if="!loading && galerieProjects.length === 0" class="text-center text-ink-500 mt-10">
      Aucune image de galerie pour le moment.
    </p>
    <p v-if="errorMsg" class="text-center text-red-600 mt-4 text-sm">{{ errorMsg }}</p>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "GallerieComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    /** 🧩 IMPORTANT : fourni par ManageContentView (comme Services/Case) */
    pageId: { type: [Number, String], default: null },
  },
  data() {
    return {
      loading: false,
      errorMsg: "",
      galerieTitle: null,
      galerieProjects: [],
      placeholder:
        "https://images.unsplash.com/photo-1506765515384-028b60a970df?q=80&w=1200&auto=format&fit=crop",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
  },
  watch: {
    /** Recharge quand pageId change */
    pageId(newVal) {
      if (newVal) this.fetchByPageId(newVal);
    },
    /**
     * Fallback legacy : si pas de pageId (ancien fonctionnement par langue),
     * on recharge à chaque changement de langue.
     */
    getLangue(newLang) {
      if (!this.pageId) this.fetchLegacyByLang(newLang);
    },
  },
  methods: {
    /** ✳️ Nouveau flux : API agrégée /api/gallerie?page_id=... */
    async fetchByPageId(pid) {
      this.loading = true;
      this.errorMsg = "";
      try {
        const { data } = await axios.get(`${API_BASE}/api/gallerie`, {
          params: { page_id: pid },
        });
        // Backend renvoie : { galleryTitle, gallery, boutons: [] }
        const { galleryTitle, gallery } = data || {};
        this.galerieTitle = galleryTitle || {};
        this.galerieProjects = Array.isArray(gallery) ? gallery : [];
      } catch (e) {
        console.error("[Gallerie] fetchByPageId error:", e);
        this.errorMsg = "Impossible de charger la galerie.";
        this.galerieTitle = {};
        this.galerieProjects = [];
      } finally {
        this.loading = false;
      }
    },

    /**
     * 🧰 Fallback (legacy) : anciens endpoints par type/langue
     * — utilisé seulement si pageId n’est pas fourni.
     */
    async fetchLegacyByLang(lang) {
      this.loading = true;
      this.errorMsg = "";
      try {
        // Titre
        const titleRes = await axios.get(
          `${API_BASE}/api/contenu`,
          { params: { type: "gallerie_title", langue: lang } }
        );
        this.galerieTitle = titleRes.data?.singleContenu || {};

        // Liste + images
        const listRes = await axios.get(
          `${API_BASE}/api/contenu`,
          { params: { type: "gallerie_list", langue: lang } }
        );
        const { contenu, images } = listRes.data || {};
        const list = Array.isArray(contenu) ? contenu : [contenu].filter(Boolean);

        this.galerieProjects = list.map((p) => {
          const img = (images || []).find((i) => i.contenu_id === p.id);
          return {
            ...p,
            image_url: img?.image_url || null,
            alt: img?.alt || "Image non disponible",
          };
        });
      } catch (e) {
        console.error("[Gallerie] legacy fetch error:", e);
        this.errorMsg = "Impossible de charger la galerie.";
        this.galerieTitle = {};
        this.galerieProjects = [];
      } finally {
        this.loading = false;
      }
    },

    // Admin actions
    editGallerie() {
      this.$emit("edit", {
        galerieTitle: this.galerieTitle,
        galerieProjects: this.galerieProjects,
      });
    },
    addGallerie() {
      this.$emit("add");
    },
  },
  mounted() {
    if (this.pageId) {
      console.log("[Gallerie] Mounted with pageId:", this.pageId);
      this.fetchByPageId(this.pageId);
    } else {
      console.warn("[Gallerie] ⚠ Aucun pageId fourni — fallback legacy par langue.");
      this.fetchLegacyByLang(this.getLangue);
    }
  },
};
</script>

<style scoped>
/* Masonry columns (utilise column-gap + break-inside) */
.masonry {
  column-count: 1;
  column-gap: 1.5rem;
}

@media (min-width: 640px) {
  .masonry {
    column-count: 2;
  }
}

/* sm */
@media (min-width: 1024px) {
  .masonry {
    column-count: 3;
  }
}

/* lg */

.masonry-item {
  break-inside: avoid;
  margin-bottom: 1.5rem;
}

/* Apparition douce en cascade */
.reveal {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeSlideUp .5s ease forwards;
}

@keyframes fadeSlideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>