<template>
  <!-- Bande de fond pleine largeur (bleed) -->
  <section class="relative">
    <div class="bleed bg-gradient-to-b from-slate-50 to-white">
      <!-- Admin actions -->
      <div v-if="isEditMode" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div class="flex justify-center gap-3 sm:gap-4">
          <button
            @click="emitEdit"
            class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                   text-slate-800 bg-white border border-slate-200 rounded-full
                   hover:bg-slate-50 shadow-sm transition"
          >
            <i class="fas fa-pen-to-square text-sm"></i>
            {{ getLangue === 'en' ? 'Edit' : 'Éditer' }}
          </button>
          <!-- <button
            @click="$emit('add')"
            class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                   text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow transition"
          >
            <i class="fas fa-plus text-sm"></i>
            {{ getLangue === 'en' ? 'Add' : 'Ajouter' }}
          </button> -->
        </div>
      </div>

      <!-- En-tête -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
        <div class="text-center max-w-3xl mx-auto">
          <!-- <span
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                   bg-blue-50 text-blue-700 ring-1 ring-blue-200/70"
          >
            <i class="fa-solid fa-diagram-project"></i>
            {{ realisationTitle?.badge || (getLangue === 'en' ? 'Case Studies' : 'Réalisations') }}
          </span> -->

          <h2
            class="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight
                   bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent"
          >
            {{ realisationTitle?.titre || (getLangue === 'en' ? 'Impact through SAP Expertise' : 'Impact par l’expertise SAP') }}
          </h2>

          <p class="mt-4 text-base sm:text-lg text-slate-600">
            {{ realisationTitle?.description || defaultSubtitle }}
          </p>
        </div>
      </div>

      <!-- Timeline -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <!-- Vide -->
        <p v-if="!loading && realisationStats.length === 0" class="text-center text-slate-500">
          {{ getLangue === 'en' ? 'No items to display.' : 'Aucun élément à afficher.' }}
        </p>

        <!-- Skeletons -->
        <div v-if="loading" class="space-y-10">
          <div v-for="i in 3" :key="'sk-'+i" class="grid lg:grid-cols-2 gap-6">
            <div class="h-64 sm:h-80 rounded-2xl bg-slate-100 animate-pulse"></div>
            <div class="space-y-3">
              <div class="h-4 bg-slate-100 rounded w-3/4 animate-pulse"></div>
              <div class="h-3 bg-slate-100 rounded w-full animate-pulse"></div>
              <div class="h-3 bg-slate-100 rounded w-11/12 animate-pulse"></div>
              <div class="h-3 bg-slate-100 rounded w-10/12 animate-pulse"></div>
              <div class="h-10 bg-slate-100 rounded w-40 animate-pulse mt-4"></div>
            </div>
          </div>
        </div>

        <!-- Ligne verticale (desktop) -->
        <div class="relative" v-else>
          <div class="hidden lg:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-slate-300 to-transparent"></div>

          <div class="space-y-14 sm:space-y-16">
            <article
              v-for="(stat, idx) in realisationStats"
              :key="stat.id || idx"
              class="grid lg:grid-cols-2 gap-6 lg:gap-10 items-stretch"
              :class="idx % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''"
            >
              <!-- Col image -->
              <div class="relative">
                <!-- Connecteur + point (desktop) -->
                <div class="hidden lg:block absolute top-10"
                     :class="idx % 2 === 0 ? 'right-[-30px]' : 'left-[-30px]'">
                  <div class="h-0.5 w-6 bg-slate-300"></div>
                  <div class="relative">
                    <span class="absolute -top-2 left-5 h-3 w-3 rounded-full bg-white ring-2 ring-blue-500 shadow"></span>
                  </div>
                </div>

                <div class="relative rounded-2xl overflow-hidden ring-1 ring-slate-200 shadow-lg">
                  <img
                    :src="stat.image_url || placeholder"
                    :alt="stat.alt || stat.titre || 'Réalisation'"
                    class="w-full h-full object-cover min-h-[260px] sm:min-h-[320px]"
                    loading="lazy"
                  />
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                </div>
              </div>

              <!-- Col texte -->
              <div class="relative flex flex-col justify-center">
                <!-- Connecteur + point (mobile) -->
                <div class="lg:hidden mb-3 flex items-center gap-2">
                  <span class="inline-block h-2.5 w-2.5 rounded-full bg-blue-600 shadow"></span>
                  <span class="h-px flex-1 bg-slate-300"></span>
                </div>

                <h3 class="text-2xl sm:text-3xl font-bold text-slate-900">
                  {{ stat.titre || defaultItemTitle }}
                </h3>

                <p class="mt-3 text-[15px] sm:text-base leading-relaxed text-slate-600">
                  {{ stat.description || defaultItemDesc }}
                </p>

                <!-- CTA (optionnel, si tu veux un lien projet plus tard)
                <div class="mt-6">
                  <router-link
                    :to="stat.action || ctaHref"
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold
                           text-white bg-blue-600 hover:bg-blue-700 active:scale-[.98] shadow transition"
                  >
                    <span>{{ getLangue === 'en' ? 'Explore project' : 'Voir le projet' }}</span>
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                  </router-link>
                </div>
                -->
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";

const API = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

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
      placeholder: "https://via.placeholder.com/1200x800?text=Project",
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
        const r1 = await axios.get(`${API}/api/contenu?type=realisation_title&langue=${encodeURIComponent(lang)}`);
        const pid1 = Number(r1?.data?.singleContenu?.page_id);
        if (Number.isFinite(pid1) && pid1 > 0) return pid1;
      } catch {}
      try {
        const r2 = await axios.get(`${API}/api/contenu?type=realisation_stats&langue=${encodeURIComponent(lang)}`);
        const arr = Array.isArray(r2?.data?.contenu) ? r2.data.contenu : [r2.data.contenu].filter(Boolean);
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
        const { data } = await axios.get(`${API}/api/realisation?page_id=${encodeURIComponent(pageId)}`);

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
/* Pleine largeur malgré le container parent */
.bleed{
  width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-right: calc(50% - 50vw);
}
</style>