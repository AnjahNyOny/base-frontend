<template>
  <section :class="[
    'relative overflow-hidden',
    tone === 'soft' ? 'bg-gray-50' :
      tone === 'muted' ? 'bg-ink-50' : 'bg-white'
  ]">
    <!-- halos doux -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0">
      <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-50/60 blur-3xl"></div>
      <div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-50/50 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12">
        <h2 class="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight
                   bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent">
          {{ overviewTitle?.titre || (getLangue === 'en' ? "Company overview" : "Présentation de l'entreprise") }}
        </h2>

        <p v-if="overviewTitle?.description" class="mt-3 text-ink-600 text-base sm:text-lg max-w-2xl mx-auto">
          {{ overviewTitle.description }}
        </p>

        <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
      </header>

      <!-- Admin toolbar -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button @click="editOverview" class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow-sm transition">
          <i class="fas fa-pen-to-square text-sm"></i>
          {{ getLangue === 'en' ? 'Edit' : 'Éditer' }}
        </button>
      </div>

      <!-- Skeletons -->
      <div v-if="loading" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="'sk-' + i" class="rounded-3xl bg-white/80 ring-1 ring-slate-200 p-6">
          <div class="h-4 w-24 bg-slate-100 rounded mb-4 animate-pulse"></div>
          <div class="h-5 w-3/4 bg-slate-100 rounded mb-3 animate-pulse"></div>
          <div class="h-3 w-full bg-slate-100 rounded mb-2 animate-pulse"></div>
          <div class="h-3 w-11/12 bg-slate-100 rounded animate-pulse"></div>
        </div>
      </div>

      <!-- Grid -->
      <div v-else class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" role="list"
        aria-label="Company overview">
        <article
          v-for="(section, index) in companyOverviewSections"
          :key="section.id || index"
          class="group relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200
                 shadow-[0_20px_60px_-30px_rgba(30,64,175,.18)]
                 hover:shadow-[0_28px_80px_-30px_rgba(30,64,175,.28)]
                 transition-all duration-300 focus-within:ring-2 focus-within:ring-blue-300"
          tabindex="0"
        >
          <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600"></div>

          <div class="p-6 sm:p-7">
            <!-- Icône (priorité icon_alt; fallback alt token; sinon mapping sémantique) -->
            <div
              class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl
                     text-white bg-gradient-to-br from-blue-500 to-indigo-600 shadow ring-2 ring-white"
              :title="section.titre || 'Section'"
              aria-hidden="true"
            >
              <i :class="iconClassFromSection(section)" class="text-sm"></i>
            </div>

            <h3 class="text-lg md:text-xl font-semibold text-ink-900">
              {{ section.titre || (getLangue === 'en' ? 'Section' : 'Section') }}
            </h3>

            <p class="mt-2 text-ink-700 leading-relaxed text-sm md:text-base">
              {{ section.description || (getLangue === 'en' ? 'Description' : 'Description') }}
            </p>

            <div v-if="section.action || section.url" class="mt-4">
              <router-link
                v-if="isInternal(section.action || section.url)"
                :to="normalizePath(section.action || section.url)"
                class="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700"
              >
                {{ getLangue === 'en' ? 'Learn more' : 'En savoir plus' }}
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </router-link>
              <a
                v-else
                :href="section.action || section.url"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700"
              >
                {{ getLangue === 'en' ? 'Learn more' : 'En savoir plus' }}
                <i class="fa-solid fa-up-right-from-square text-xs"></i>
              </a>
            </div>
          </div>
        </article>
      </div>

      <div v-if="!loading && companyOverviewSections.length === 0" class="mt-10 text-center">
        <div class="mx-auto h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center text-slate-400">
          <i class="fa-regular fa-file-lines"></i>
        </div>
        <p class="mt-3 text-ink-500">
          {{ getLangue === 'en' ? 'Nothing to show yet.' : 'Aucune section pour le moment.' }}
        </p>
      </div>

      <p v-if="errorMsg" class="text-center text-red-600 mt-4 text-sm">{{ errorMsg }}</p>
    </div>
  </section>
</template>

<script>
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

        // ⚠️ Back moderne: retourne déjà icon_alt par section
        // Back legacy: peut renvoyer images[] avec alt/icon_alt — on merge si besoin.
        const { data } = await http.get("company-overview", { params: { page_id: this.pageId } });

        const title   = data?.overviewTitle || {};
        const list    = Array.isArray(data?.companyOverviewSections) ? data.companyOverviewSections : [];

        // Merge legacy images[] si icon_alt manquant
        let iconById = {};
        if (Array.isArray(data?.images)) {
          iconById = data.images.reduce((acc, img) => {
            const cid = img?.contenu_id;
            if (cid == null) return acc;
            // priorité icon_alt, sinon alt si c'est un token
            if (img.icon_alt) acc[cid] = img.icon_alt;
            else if (typeof img.alt === "string" && img.alt.startsWith("icon:")) acc[cid] = img.alt;
            return acc;
          }, {});
        }

        this.overviewTitle = {
          ...title,
          // si un jour tu veux afficher une icône de titre côté public:
          // icon_alt: title.icon_alt || title.alt (si c'était un token)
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
.group:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) { .group:hover { transform: none; } }
</style>
