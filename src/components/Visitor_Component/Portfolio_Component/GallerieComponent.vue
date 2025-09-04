<template>
  <section class="py-20">
    <!-- Admin -->
    <div v-if="isEditMode" class="flex justify-center gap-4 mb-8">
      <button
        @click="editGallerie"
        class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow transition"
      >
        <i class="fas fa-pen-to-square text-sm"></i>
        Éditer
      </button>
    </div>

    <!-- Header -->
    <div class="text-center max-w-3xl mx-auto mb-12">
      <h2
        class="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent"
      >
        {{ galerieTitle?.titre || "Études de cas" }}
      </h2>
      <p
        v-if="galerieTitle?.description"
        class="mt-4 text-ink-600 text-lg sm:text-xl leading-relaxed"
      >
        {{ galerieTitle.description }}
      </p>
    </div>

    <!-- Grille des projets — Masonry -->
    <div class="masonry">
      <figure
        v-for="(project, index) in galerieProjects"
        :key="project.id || index"
        class="masonry-item group relative overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-all duration-500 reveal"
        :style="{ animationDelay: `${index * 80}ms` }"
      >
        <div
          :class="[
            'w-full overflow-hidden',
            index % 3 === 0 ? 'aspect-[4/3]' : index % 3 === 1 ? 'aspect-[16/9]' : 'aspect-[3/4]'
          ]"
        >
          <img
            :src="project.image_url || placeholder"
            :alt="project.alt || `Image du projet ${index + 1}`"
            class="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
            loading="lazy"
          />
        </div>

        <div
          class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-75 group-hover:opacity-90 transition-opacity duration-500"
          aria-hidden="true"
        ></div>

        <figcaption class="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
          <div
            class="inline-flex max-w-[92%] flex-col gap-1 rounded-xl bg-white/10 backdrop-blur-md ring-1 ring-white/15 px-4 py-3
           translate-y-2 group-hover:translate-y-0 transition-transform duration-500"
          >
            <h3 class="text-lg sm:text-xl font-semibold leading-tight drop-shadow-sm">
              {{ project.titre || `Projet ${index + 1}` }}
            </h3>
            <p
              class="text-xs sm:text-sm text-white/90 leading-relaxed overflow-hidden max-h-0 group-hover:max-h-20 group-hover:mt-1 transition-all duration-500 ease-in-out"
            >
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
import { mapGetters } from "vuex";
import http from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";

export default {
  name: "GallerieComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    /** Si fourni, on l'utilise tel quel. Sinon on résout via pageCode → pageId */
    pageId: { type: [Number, String], default: null },
    /** Nouveau flux : code fonctionnel pointant un slug (ex: "portfolio") */
    pageCode: { type: String, default: "portfolio" },
  },
  data() {
    return {
      loading: false,
      errorMsg: "",
      galerieTitle: null,
      galerieProjects: [],
      resolvedPageId: null,
      placeholder:
        "https://images.unsplash.com/photo-1506765515384-028b60a970df?q=80&w=1200&auto=format&fit=crop",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    langue() {
      return this.getLangue || "fr";
    },
    effectivePageId() {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;
      return this.resolvedPageId;
    },
  },
  watch: {
    // Si le parent fournit un pageId plus tard
    pageId: {
      immediate: false,
      async handler() {
        await this.bootstrap();
      },
    },
    // Quand la langue change, on re-résout via le code (ou on refetch si ID fixe)
    langue: {
      immediate: false,
      async handler() {
        await this.bootstrap();
      },
    },
    // Si on change le code, on re-résout
    pageCode: {
      immediate: false,
      async handler() {
        await this.bootstrap();
      },
    },
  },
  methods: {
    async resolvePageIdByCode(lang) {
      try {
        const res = await fetchPageIdByCode(this.pageCode || "portfolio", lang || "fr");
        const n = Number(res?.page_id ?? res?.id ?? res);
        return Number.isFinite(n) && n > 0 ? n : null;
      } catch (e) {
        console.warn("[Gallerie] résolution pageId par code échouée:", e?.message || e);
        return null;
      }
    },

    async fetchByPageId(pid) {
      this.loading = true;
      this.errorMsg = "";
      try {
        const { data } = await http.get("gallerie", { params: { page_id: pid } });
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

    // Fallback (héritage) — uniquement si tout le flux pageId échoue
    async fetchLegacyByLang(lang) {
      this.loading = true;
      this.errorMsg = "";
      try {
        const titleRes = await http.get("contenu", { params: { type: "gallerie_title", langue: lang } });
        this.galerieTitle = titleRes.data?.singleContenu || {};

        const listRes = await http.get("contenu", { params: { type: "gallerie_list", langue: lang } });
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

    async bootstrap() {
      // 1) si prop pageId présent → on s'en sert
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) {
        await this.fetchByPageId(direct);
        return;
      }

      // 2) sinon, on résout via pageCode → pageId
      const pid = await this.resolvePageIdByCode(this.langue);
      this.resolvedPageId = pid;

      if (pid) {
        await this.fetchByPageId(pid);
        return;
      }

      // 3) dernier recours : fallback legacy par langue
      console.warn(
        "[Gallerie] aucun pageId résolu (pageCode=%s, lang=%s) — fallback legacy.",
        this.pageCode,
        this.langue
      );
      await this.fetchLegacyByLang(this.langue);
    },

    // Admin actions
    editGallerie() {
      this.$emit("edit", {
        galerieTitle: this.galerieTitle,
        galerieProjects: this.galerieProjects,
      });
    },
  },
  async mounted() {
    await this.bootstrap();
  },
};
</script>

<style scoped>
.masonry {
  column-count: 1;
  column-gap: 1.5rem;
}
@media (min-width: 640px) { .masonry { column-count: 2; } }
@media (min-width: 1024px) { .masonry { column-count: 3; } }

.masonry-item { break-inside: avoid; margin-bottom: 1.5rem; }

.reveal {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeSlideUp .5s ease forwards;
}
@keyframes fadeSlideUp { to { opacity: 1; transform: translateY(0); } }
</style>
