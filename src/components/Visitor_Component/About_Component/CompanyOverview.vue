<template>
  <section class="relative py-20 sm:py-24 bg-white overflow-hidden">
    
    <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
      <svg class="absolute h-full w-full text-slate-100" fill="none">
        <defs>
          <pattern id="dot-pattern" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" class="text-slate-200" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dot-pattern)" />
      </svg>
      <div class="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
      
      <header class="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <span class="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 text-xs font-bold tracking-wider uppercase mb-4">
          {{ getLangue === 'en' ? 'Overview' : 'Présentation' }}
        </span>

        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
          {{ overviewTitle?.titre || (getLangue === 'en' ? "Company overview" : "Présentation de l'entreprise") }}
        </h2>

        <p v-if="overviewTitle?.description" class="text-lg text-slate-600 leading-relaxed">
          {{ overviewTitle.description }}
        </p>
      </header>

      <div v-if="isEditMode" class="flex justify-center mb-10">
        <button 
          @click="editOverview" 
          class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-full hover:bg-slate-50 hover:text-blue-600 transition-all shadow-sm active:scale-95"
        >
          <i class="fas fa-pen-to-square"></i>
          <span>{{ getLangue === 'en' ? 'Edit Content' : 'Éditer le contenu' }}</span>
        </button>
      </div>

      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div v-for="i in 6" :key="'sk-' + i" class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
          <div class="h-14 w-14 rounded-full bg-slate-100 animate-pulse mb-6"></div>
          <div class="h-6 w-1/2 bg-slate-100 rounded animate-pulse mb-4"></div>
          <div class="space-y-2">
            <div class="h-3 w-full bg-slate-100 rounded animate-pulse"></div>
            <div class="h-3 w-5/6 bg-slate-100 rounded animate-pulse"></div>
          </div>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" role="list">
        <article
          v-for="(section, index) in companyOverviewSections"
          :key="section.id || index"
          class="group relative flex flex-col p-8 bg-white rounded-[2rem] border border-slate-200 transition-all duration-300 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5 hover:-translate-y-1"
        >
          <div class="mb-6 h-14 w-14 rounded-full flex items-center justify-center text-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-sm ring-4 ring-white">
            <i :class="iconClassFromSection(section)"></i>
          </div>

          <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
            {{ section.titre || (getLangue === 'en' ? 'Section' : 'Section') }}
          </h3>

          <p class="text-slate-600 leading-relaxed text-base flex-grow">
            {{ section.description || (getLangue === 'en' ? 'Description' : 'Description') }}
          </p>

          <div v-if="section.action || section.url" class="mt-8 pt-6 border-t border-slate-100">
            <router-link
              v-if="isInternal(section.action || section.url)"
              :to="normalizePath(section.action || section.url)"
              class="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors"
            >
              <span>{{ getLangue === 'en' ? 'Learn more' : 'En savoir plus' }}</span>
              <i class="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1"></i>
            </router-link>
            
            <a
              v-else
              :href="section.action || section.url"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors"
            >
              <span>{{ getLangue === 'en' ? 'Learn more' : 'En savoir plus' }}</span>
              <i class="fa-solid fa-up-right-from-square text-xs transition-transform group-hover:translate-x-1"></i>
            </a>
          </div>
        </article>
      </div>

      <div v-if="!loading && companyOverviewSections.length === 0" class="mt-16 text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
        <div class="mx-auto h-16 w-16 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 mb-4 text-2xl">
          <i class="fa-regular fa-folder-open"></i>
        </div>
        <p class="text-slate-500 font-medium">
          {{ getLangue === 'en' ? 'No information available yet.' : 'Aucune information disponible pour le moment.' }}
        </p>
      </div>

      <p v-if="errorMsg" class="text-center text-red-500 mt-6 bg-red-50 py-2 px-4 rounded-lg inline-block mx-auto">
        <i class="fas fa-exclamation-circle mr-2"></i>{{ errorMsg }}
      </p>

    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE INCHANGÉ (Copie exacte de ta version)
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

export default {
  name: "CompanyOverview",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" },
    pageCode: { type: String, default: "about" },
  },
  emits: ["edit", "add"],
  data() {
    return {
      loading: false,
      errorMsg: "",
      pageId: null,
      overviewTitle: null,
      companyOverviewSections: [],
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
  },
  watch: { getLangue(newLang) { this.loadData(newLang); } },
  methods: {
    // --- Tokens -> classes Font Awesome
    iconClassFromToken(token) {
      const fallback = "fa-solid fa-building";
      if (!token || typeof token !== "string") return fallback;
      const raw = token.startsWith("icon:") ? token.slice(5).trim() : token.trim();
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && /^fa-/.test(parts[0]) && /^fa-/.test(parts[1])) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1 && /^fa-/.test(parts[0])) return `fa-solid ${parts[0]}`;
      return fallback;
    },
    iconClassFromSection(section = {}) {
      // priorité icon_alt ; fallback ancien alt si c'était un token icon:
      const tok = section.icon_alt || (typeof section.alt === "string" && section.alt.startsWith("icon:") ? section.alt : "");
      if (tok) return this.iconClassFromToken(tok);
      // dernier recours : mapping sémantique
      return this.iconFor(section);
    },

    // --- Mapping sémantique (fallback)
    iconFor(section = {}) {
      const t = `${section.titre || ""} ${section.description || ""}`.toLowerCase();
      if (/\b(histoire|history|timeline|parcours)\b/.test(t)) return "fa-solid fa-timeline";
      if (/\b(valeur|values|culture)\b/.test(t)) return "fa-solid fa-star";
      if (/\b(mission|vision|objectif)\b/.test(t)) return "fa-solid fa-bullseye";
      if (/\b(equipe|team|people|experts)\b/.test(t)) return "fa-solid fa-user-group";
      if (/\b(client|partner|référence)\b/.test(t)) return "fa-solid fa-handshake";
      if (/\b(certif|quality|iso)\b/.test(t)) return "fa-solid fa-medal";
      if (/\b(sap|erp|integration|project)\b/.test(t)) return "fa-solid fa-diagram-project";
      return "fa-solid fa-building";
    },

    isInternal(url = "") { return !/^https?:\/\//i.test(url); },
    normalizePath(raw = "") {
      const lang = this.$store?.state?.langue || this.$route?.params?.langue || "fr";
      let p = raw.startsWith("/") ? raw : `/${raw}`;
      if (/^\/(fr|en)\//i.test(p)) return p.replace(/^\/(fr|en)/i, `/${lang}`);
      return `/${lang}${p}`;
    },

    async loadData(lang) {
      this.loading = true; this.errorMsg = "";
      try {
        const code = (this.pageCode || "about").trim();
        const locale = (lang || "fr").trim();
        const resolved = await fetchPageIdByCode(code, locale);
        const pageId = typeof resolved === "number" ? resolved : (resolved?.page_id ?? resolved?.id ?? null);
        this.pageId = Number(pageId) || null;

        if (!this.pageId) {
          this.errorMsg = "page_id introuvable pour cette page.";
          this.overviewTitle = null;
          this.companyOverviewSections = [];
          this.loading = false; return;
        }

        const { data } = await http.get("company-overview", { params: { page_id: this.pageId } });

        const title   = data?.overviewTitle || {};
        const list    = Array.isArray(data?.companyOverviewSections) ? data.companyOverviewSections : [];

        let iconById = {};
        if (Array.isArray(data?.images)) {
          iconById = data.images.reduce((acc, img) => {
            const cid = img?.contenu_id;
            if (cid == null) return acc;
            if (img.icon_alt) acc[cid] = img.icon_alt;
            else if (typeof img.alt === "string" && img.alt.startsWith("icon:")) acc[cid] = img.alt;
            return acc;
          }, {});
        }

        this.overviewTitle = {
          ...title,
        };

        this.companyOverviewSections = list.map(it => ({
          ...it,
          icon_alt: it.icon_alt || iconById[it.id] || (typeof it.alt === "string" && it.alt.startsWith("icon:") ? it.alt : null),
        }));
      } catch (e) {
        console.error("[CompanyOverview] load error:", e?.message || e);
        this.errorMsg = "Impossible de charger la section.";
        this.overviewTitle = null;
        this.companyOverviewSections = [];
      } finally {
        this.loading = false;
      }
    },

    editOverview() {
      this.$emit("edit", {
        overviewTitle: this.overviewTitle,
        companyOverviewSections: this.companyOverviewSections,
        page_id: this.pageId,
      });
    },
    addOverview() {
      this.$emit("add", { page_id: this.pageId });
    },
  },
  mounted() { this.loadData(this.getLangue); },
};
</script>

<style scoped>
/* Petite animation si on ne veut pas utiliser l'accélération matérielle de Tailwind partout */
.group {
  will-change: transform, border-color, box-shadow;
}

@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transition-colors,
  .transition-transform,
  .animate-pulse {
    transition: none !important;
    animation: none !important;
  }
}
</style>