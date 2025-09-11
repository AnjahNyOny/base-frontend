<template>
  <section class="relative">
    <!-- Full-bleed background tied to this component’s height -->
    <div class="absolute inset-0 mx-[calc(50%-50vw)] -z-10"
      :class="tone === 'soft' ? 'bg-gray-50' : tone === 'muted' ? 'bg-ink-50' : 'bg-white'">
      <div class="absolute inset-0 opacity-[0.045] [mask-image:radial-gradient(black,transparent_70%)]">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.7)_1px,transparent_1px)] [background-size:24px_24px]"></div>
      </div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button @click="editFocus" class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow transition">
          <i class="fas fa-pen-to-square text-sm"></i>
          {{ getLangue === 'en' ? 'Edit' : 'Éditer' }}
        </button>
      </div>

      <!-- Header -->
      <header class="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <h2 class="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent">
          {{ focusTitle?.titre || (getLangue === 'en' ? 'Focus on SAP Technologies' : 'Technologies SAP au cœur') }}
        </h2>
        <p v-if="focusTitle?.description" class="mt-4 text-ink-600 text-lg sm:text-xl leading-relaxed">
          {{ focusTitle.description }}
        </p>
      </header>

      <!-- Skeletons -->
      <div v-if="loading" class="grid gap-5 sm:gap-6 md:gap-7 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="'skel-' + i"
          class="rounded-2xl overflow-hidden border border-slate-200/70 bg-white/60 backdrop-blur-sm p-5">
          <div class="h-12 w-12 rounded-xl bg-slate-200 animate-pulse mb-4"></div>
          <div class="h-5 w-3/5 bg-slate-200 rounded mb-3 animate-pulse"></div>
          <div class="h-4 w-full bg-slate-200 rounded mb-2 animate-pulse"></div>
          <div class="h-4 w-10/12 bg-slate-200 rounded animate-pulse"></div>
        </div>
      </div>

      <!-- Cards -->
      <ul v-else role="list" class="grid gap-5 sm:gap-6 md:gap-7 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="(tech, i) in focusList" :key="tech.id || i"
          class="group relative rounded-2xl p-[1px] transition-all duration-300 will-change-transform">
          <!-- gradient ring -->
          <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500/25 via-transparent to-indigo-500/25 opacity-60 group-hover:opacity-100 blur-[2px] transition"></div>

          <!-- card -->
          <div class="relative rounded-2xl bg-white/85 backdrop-blur-md border border-slate-200/70 shadow-[0_12px_40px_-20px_rgba(30,64,175,.25)]
                   group-hover:shadow-[0_18px_60px_-20px_rgba(30,64,175,.35)] transition-all duration-300
                   focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:border-brand-200">
            <div class="p-5 sm:p-6 flex items-start gap-4">
              <!-- Icône: priorité à icon_alt ; rétro-compat alt token ; sinon défaut -->
              <span class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl
                           bg-gradient-to-br from-brand-50 to-indigo-50 text-brand-700 ring-1 ring-brand-100
                           transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
                <i :class="(iconClassFor(tech) || defaultIcon) + ' text-[18px]'" />
              </span>

              <!-- content -->
              <div class="min-w-0">
                <h3 class="text-ink-900 font-semibold text-base sm:text-[17px] truncate">
                  {{ displayTitle(tech.titre) || (getLangue === 'en' ? 'SAP Technology' : 'Technologie SAP') }}
                </h3>
                <p v-if="tech.description" class="mt-1 text-sm text-ink-600 leading-relaxed line-clamp-2">
                  {{ tech.description }}
                </p>
              </div>
            </div>

            <div class="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-brand-500/0 via-brand-500/0 to-brand-500/0 group-hover:from-brand-500/10 group-hover:to-brand-500/10 transition"></div>
          </div>
        </li>
      </ul>

      <!-- Empty / Error -->
      <p v-if="!loading && focusList.length === 0" class="text-center text-ink-500 mt-10">
        {{ getLangue === 'en' ? 'No items yet.' : 'Aucune entrée pour le moment.' }}
      </p>
      <p v-if="errorMsg" class="text-center text-red-600 mt-4 text-sm">{{ errorMsg }}</p>
    </div>
  </section>
</template>

<script>
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

export default {
  name: "FocusComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" }, // 'default' | 'soft' | 'muted'
    pageCode: { type: String, default: "portfolio" },
  },
  emits: ["edit", "add"],
  data() {
    return {
      loading: false,
      errorMsg: "",
      focusTitle: null,
      focusList: [],
      _pageId: null,
      // Icône générique si aucun token
      defaultIcon: "fa-solid fa-cogs",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
  },
  watch: {
    getLangue(lang) { this.initAndFetch(lang); },
  },
  methods: {
    async initAndFetch(lang) {
      this.loading = true;
      this.errorMsg = "";
      try {
        const code = (this.pageCode || "portfolio").trim();
        const langue = (lang || "fr").trim();
        const resolved = await fetchPageIdByCode(code, langue);
        const pageId = typeof resolved === "number" ? resolved : (resolved?.page_id ?? resolved?.id ?? null);

        this._pageId = Number(pageId);
        if (!Number.isFinite(this._pageId) || this._pageId <= 0) {
          this.errorMsg = this.getLangue === "en" ? "Section not found for this page." : "Section introuvable pour cette page.";
          this.focusTitle = null;
          this.focusList = [];
          return;
        }

        const { data } = await http.get("focus", { params: { page_id: this._pageId } });
        this.focusTitle = data?.focusTitle || {};
        // focusList doit inclure icon_alt grâce au service patché
        this.focusList = Array.isArray(data?.focusList) ? data.focusList : [];
      } catch (e) {
        console.error("[FocusComponent] fetch error:", e?.message || e);
        this.errorMsg = this.getLangue === "en" ? "Unable to load the section." : "Impossible de charger la section Focus.";
        this.focusTitle = null;
        this.focusList = [];
      } finally {
        this.loading = false;
      }
    },

    /** Affichage: masque “(copie)” éventuel sans modifier les données */
    displayTitle(raw = "") {
      return String(raw || "").replace(/\s*\(copie\)\s*$/i, "").trim();
    },

    /** Retourne une classe Font Awesome à partir d’un token icon:… */
    classFromToken(token) {
      if (!token || typeof token !== "string") return null;
      const raw = token.startsWith("icon:") ? token.slice(5).trim() : token.trim();
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && /^fa-/.test(parts[0]) && /^fa-/.test(parts[1])) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1 && /^fa-/.test(parts[0])) return `fa-solid ${parts[0]}`;
      return null;
    },

    /** Priorité: icon_alt → (rétro) alt si c’est un token → sinon null */
    iconClassFor(tech = {}) {
      const fromIconAlt = this.classFromToken(tech.icon_alt);
      if (fromIconAlt) return fromIconAlt;
      // rétro-compat si autrefois alt stockait le token
      const fromAlt = this.classFromToken(tech.alt);
      if (fromAlt) return fromAlt;
      return null;
    },

    // Admin
    editFocus() {
      this.$emit("edit", { focusTitle: this.focusTitle, focusList: this.focusList, pageId: this._pageId });
    },
    addFocus() {
      this.$emit("add", { pageId: this._pageId });
    },
  },
  mounted() {
    this.initAndFetch(this.getLangue);
  },
};
</script>

<style scoped>
:focus-visible { outline: none; }
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
