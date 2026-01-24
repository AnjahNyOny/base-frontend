<template>
  <section class="relative bg-slate-50 border-t border-slate-200">
    
    <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-24">
      
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        
        <div class="lg:col-span-5 lg:sticky lg:top-32 self-start">
          
          <div v-if="isEditMode" class="mb-6">
            <button
              @click="emitEdit"
              class="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm"
            >
              <i class="fas fa-pen-to-square"></i>
              <span>{{ getLangue === 'en' ? 'Edit content' : 'Éditer le contenu' }}</span>
            </button>
          </div>

          <h2 class="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
            {{ realisationTitle?.titre || (getLangue === 'en' ? 'Selected Work' : 'Sélection de Projets') }}
          </h2>

          <div class="w-16 h-1.5 bg-slate-900 mt-6 mb-6"></div>

          <p class="text-lg sm:text-xl text-slate-600 leading-relaxed text-justify">
            {{ realisationTitle?.description || defaultSubtitle }}
          </p>
          
          <div class="hidden lg:block mt-12 opacity-30">
             <i class="fa-solid fa-arrow-down-long text-6xl animate-bounce text-slate-400"></i>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col gap-10 sm:gap-16">
          
          <template v-if="loading">
            <div v-for="i in 3" :key="'sk-'+i" class="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
              <div class="h-64 sm:h-80 bg-slate-200 rounded-2xl animate-pulse mb-6"></div>
              <div class="h-8 w-2/3 bg-slate-200 rounded animate-pulse mb-3"></div>
              <div class="h-4 w-full bg-slate-200 rounded animate-pulse mb-2"></div>
              <div class="h-4 w-5/6 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </template>

          <div v-else-if="realisationStats.length === 0" class="py-20 text-center border-2 border-dashed border-slate-300 rounded-3xl">
            <p class="text-slate-500 font-medium">
              {{ getLangue === 'en' ? 'No projects yet.' : 'Aucun projet pour le moment.' }}
            </p>
          </div>

          <article
            v-else
            v-for="(stat, idx) in realisationStats"
            :key="stat.id || idx"
            class="group bg-white rounded-[2rem] p-3 sm:p-4 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.12)] transition-all duration-500 border border-slate-100/50"
          >
            <div class="relative overflow-hidden rounded-[1.5rem] aspect-[16/10] sm:aspect-[3/2]">
              <img
                :src="stat.image_url || placeholder"
                :alt="stat.alt || stat.titre || 'Project image'"
                class="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                loading="lazy"
              />
              
              <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold font-mono tracking-widest text-slate-900 border border-white/20">
                {{ (idx + 1).toString().padStart(2, '0') }}
              </div>
            </div>

            <div class="px-2 sm:px-4 py-6 sm:py-8">
              <h3 class="text-2xl sm:text-3xl font-bold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors">
                {{ stat.titre || defaultItemTitle }}
              </h3>
              
              <p class="text-slate-600 leading-relaxed line-clamp-3 text-base sm:text-lg">
                {{ stat.description || defaultItemDesc }}
              </p>

              <div class="mt-6 flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider opacity-60 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300">
                <span>{{ getLangue === 'en' ? 'View details' : 'Voir les détails' }}</span>
                <i class="fa-solid fa-arrow-right"></i>
              </div>
            </div>
          </article>

        </div>
      </div>
    </div>
  </section>
</template>

<script>
// Le script reste STRICTEMENT identique
import { mapGetters } from "vuex";
import http from "@/api/http";

export default {
  name: "RealisationComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
  },
  data() {
    return {
      loading: true,
      realisationTitle: null,
      realisationStats: [],
      _resolvedPageId: null,
      placeholder: "https://placehold.co/1200x800?text=Project",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    defaultSubtitle() {
      return this.getLangue === "en"
        ? "A selection of SAP rollouts, integrations and support engagements that drove measurable outcomes."
        : "Une sélection de déploiements, intégrations et supports SAP ayant généré des résultats mesurables.";
    },
    defaultItemTitle() {
      return this.getLangue === "en" ? "SAP Project" : "Projet SAP";
    },
    defaultItemDesc() {
      return this.getLangue === "en"
        ? "End-to-end engagement with clear milestones and business impact."
        : "Accompagnement bout-en-bout avec jalons clairs et impact métier.";
    },
    ctaHref() {
      return this.getLangue === "en" ? "/en/contact" : "/fr/contact";
    },
  },
  watch: {
    getLangue(newLang) {
      this.loadData(newLang);
    },
    pageId() {
      this.loadData(this.getLangue);
    },
  },
  methods: {
    async resolvePageId(lang) {
      try {
        const r1 = await http.get("contenu", {
          params: { type: "realisation_title", langue: lang },
        });
        const pid1 = Number(r1?.data?.singleContenu?.page_id);
        if (Number.isFinite(pid1) && pid1 > 0) return pid1;
      } catch {}

      try {
        const r2 = await http.get("contenu", {
          params: { type: "realisation_stats", langue: lang },
        });
        const arr = Array.isArray(r2?.data?.contenu)
          ? r2.data.contenu
          : [r2.data.contenu].filter(Boolean);
        const pid2 = Number(arr?.[0]?.page_id);
        if (Number.isFinite(pid2) && pid2 > 0) return pid2;
      } catch {}

      const fromProp = Number(this.pageId);
      if (Number.isFinite(fromProp) && fromProp > 0) return fromProp;

      throw new Error(`Impossible de résoudre page_id (lang='${lang}')`);
    },

    async fetchRealisationByPageId(pageId) {
      this.loading = true;
      try {
        const { data } = await http.get("realisation", {
          params: { page_id: pageId },
        });

        const title = data?.title || {};
        const list = Array.isArray(data?.list) ? data.list : [];
        const images = Array.isArray(data?.images) ? data.images : [];

        const imgById = images.reduce((acc, it) => {
          if (it?.contenu_id != null) acc[it.contenu_id] = it;
          return acc;
        }, {});

        const mergedList = list.map((item) => ({
          ...item,
          image_url: imgById[item.id]?.image_url || null,
          alt: imgById[item.id]?.alt || item.titre || "Image de réalisation",
        }));

        this.realisationTitle = {
          id: title?.id ?? null,
          titre: title?.titre ?? "",
          description: title?.description ?? "",
          badge: title?.badge ?? null,
        };
        this.realisationStats = mergedList;
      } catch {
        this.realisationTitle = { titre: "", description: "" };
        this.realisationStats = [];
      } finally {
        this.loading = false;
      }
    },

    async loadData(lang) {
      try {
        const pid = await this.resolvePageId(lang);
        this._resolvedPageId = pid;
        await this.fetchRealisationByPageId(pid);
      } catch {
        this.realisationTitle = { titre: "", description: "" };
        this.realisationStats = [];
        this.loading = false;
      }
    },

    emitEdit() {
      this.$emit("edit", {
        realisationTitle: this.realisationTitle,
        realisationStats: this.realisationStats,
      });
    },
  },

  mounted() {
    this.loadData(this.getLangue);
  },
};
</script>

<style scoped>
/* Optionnel : pour lisser le scroll */
html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transition-transform,
  .animate-pulse {
    transition: none !important;
    animation: none !important;
  }
}
</style>