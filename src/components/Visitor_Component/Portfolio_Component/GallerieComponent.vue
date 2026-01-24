<template>
  <section class="relative py-24 sm:py-32 bg-slate-50 overflow-hidden">
    
    <div class="absolute inset-0 opacity-[0.15]" 
         style="background-image: radial-gradient(#94a3b8 1px, transparent 1px); background-size: 24px 24px;">
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-10 mb-16 sm:mb-20">
        <div class="max-w-3xl relative">
          <div class="h-1.5 w-16 bg-slate-900 mb-6 rounded-full"></div>
          
          <h2 class="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter text-slate-900 leading-[0.9]">
            {{ galerieTitle?.titre || "Selected Works" }}<span class="text-brand-600">.</span>
          </h2>
        </div>

        <div class="flex flex-col items-start lg:items-end gap-6">
          <p v-if="galerieTitle?.description" class="text-lg text-slate-600 max-w-md leading-relaxed lg:text-right">
            {{ galerieTitle.description }}
          </p>

          <button v-if="isEditMode" @click="editGallerie"
            class="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-900 border-2 border-slate-900 rounded-full hover:bg-slate-900 hover:text-white transition-all">
            <i class="fas fa-pen-to-square"></i> Éditer
          </button>
        </div>
      </div>

      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[300px]">
         <div class="md:col-span-2 md:row-span-2 rounded-[2rem] bg-slate-200 animate-pulse"></div>
         <div class="rounded-[2rem] bg-slate-200 animate-pulse"></div>
         <div class="rounded-[2rem] bg-slate-200 animate-pulse"></div>
         <div class="md:col-span-2 rounded-[2rem] bg-slate-200 animate-pulse"></div>
      </div>

      <div v-else-if="galerieProjects.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 auto-rows-[300px] lg:auto-rows-[340px]">
        
        <figure
          v-for="(project, index) in galerieProjects"
          :key="project.id || index"
          class="group relative rounded-[2rem] overflow-hidden bg-slate-900 cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-slate-900/20 transition-all duration-500 hover:-translate-y-1"
          :class="getBentoClass(index)"
        >
          <img
            :src="project.image_url || placeholder"
            :alt="project.alt || `Projet ${index + 1}`"
            class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-60"
            loading="lazy"
          />

          <div class="absolute top-4 right-4 sm:top-6 sm:right-6 h-12 w-12 rounded-full bg-white text-slate-900 flex items-center justify-center opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-20 shadow-lg">
            <i class="fa-solid fa-arrow-up-right-from-square transform group-hover:rotate-45 transition-transform duration-300"></i>
          </div>

          <div class="absolute inset-x-0 bottom-0 p-4 sm:p-6 z-20">
            <div class="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
              <h3 class="text-xl sm:text-2xl font-bold text-white mb-2 leading-tight">
                {{ project.titre || `Projet ${index + 1}` }}
              </h3>
              <p class="text-sm text-slate-200 line-clamp-2">
                {{ project.description || "Description courte du projet." }}
              </p>
            </div>
            
            <div class="absolute bottom-6 left-6 transition-opacity duration-300 group-hover:opacity-0">
               <h3 class="text-2xl font-bold text-white drop-shadow-md">
                {{ project.titre || `Projet ${index + 1}` }}
              </h3>
            </div>
          </div>
          
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-0"></div>

        </figure>
      </div>

      <div v-if="!loading && galerieProjects.length === 0" class="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-300 rounded-[2rem]">
        <i class="fa-regular fa-folder-open text-4xl text-slate-300 mb-4"></i>
        <p class="text-slate-500 font-medium">La galerie est vide.</p>
      </div>
      
      <p v-if="errorMsg" class="text-center text-red-600 mt-8">{{ errorMsg }}</p>

    </div>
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
    pageId: { type: [Number, String], default: null },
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
    langue() { return this.getLangue || "fr"; },
  },
  watch: {
    pageId: { immediate: false, async handler() { await this.bootstrap(); } },
    langue: { immediate: false, async handler() { await this.bootstrap(); } },
    pageCode: { immediate: false, async handler() { await this.bootstrap(); } },
  },
  methods: {
    // --- BENTO GRID LOGIC ---
    // C'est ici que la magie opère pour varier les tailles
    getBentoClass(index) {
      // Pattern qui se répète tous les 6 items
      const i = index % 6;
      
      // 0: Le "Hero" (Gros carré 2x2)
      if (i === 0) return 'md:col-span-2 md:row-span-2';
      
      // 1 & 2: Carrés standards (1x1)
      if (i === 1 || i === 2) return 'md:col-span-1 md:row-span-1';
      
      // 3: Large (2 colonnes de large)
      if (i === 3) return 'md:col-span-2 md:row-span-1';
      
      // 4 & 5: Carrés standards (1x1)
      return 'md:col-span-1 md:row-span-1';
    },

    async resolvePageIdByCode(lang) {
      try {
        const res = await fetchPageIdByCode(this.pageCode || "portfolio", lang || "fr");
        const n = Number(res?.page_id ?? res?.id ?? res);
        return Number.isFinite(n) && n > 0 ? n : null;
      } catch (e) {
        return null;
      }
    },

    async fetchByPageId(pid) {
      this.loading = true; this.errorMsg = "";
      try {
        const { data } = await http.get("gallerie", { params: { page_id: pid } });
        const { galleryTitle, gallery } = data || {};
        this.galerieTitle = galleryTitle || {};
        this.galerieProjects = Array.isArray(gallery) ? gallery : [];
      } catch (e) {
        this.errorMsg = "Impossible de charger la galerie.";
        this.galerieTitle = {};
        this.galerieProjects = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchLegacyByLang(lang) {
      this.loading = true; this.errorMsg = "";
      try {
        const titleRes = await http.get("contenu", { params: { type: "gallerie_title", langue: lang } });
        this.galerieTitle = titleRes.data?.singleContenu || {};
        const listRes = await http.get("contenu", { params: { type: "gallerie_list", langue: lang } });
        const { contenu, images } = listRes.data || {};
        const list = Array.isArray(contenu) ? contenu : [contenu].filter(Boolean);
        this.galerieProjects = list.map((p) => {
          const img = (images || []).find((i) => i.contenu_id === p.id);
          return { ...p, image_url: img?.image_url || null, alt: img?.alt || "Projet" };
        });
      } catch (e) {
        this.errorMsg = "Impossible de charger la galerie.";
      } finally {
        this.loading = false;
      }
    },

    async bootstrap() {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) {
        await this.fetchByPageId(direct);
        return;
      }
      const pid = await this.resolvePageIdByCode(this.langue);
      this.resolvedPageId = pid;
      if (pid) {
        await this.fetchByPageId(pid);
        return;
      }
      await this.fetchLegacyByLang(this.langue);
    },

    editGallerie() {
      this.$emit("edit", { galerieTitle: this.galerieTitle, galerieProjects: this.galerieProjects });
    },
  },
  async mounted() {
    await this.bootstrap();
  },
};
</script>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .transition-all, .transition-transform, .duration-700, .animate-pulse {
    transition: none !important;
    animation: none !important;
  }
}
</style>