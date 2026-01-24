<template>
  <section class="relative py-20 sm:py-24 overflow-hidden border-t border-slate-100">
    
    <div :class="[
      'absolute inset-0 pointer-events-none opacity-[0.4]',
      tone === 'soft' ? 'bg-slate-50' : tone === 'muted' ? 'bg-gray-100' : 'bg-white'
    ]">
      <div class="absolute inset-0" style="background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 24px 24px;"></div>
    </div>
    
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-50/50 rounded-full blur-3xl pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div v-if="isEditMode" class="flex justify-center mb-10">
        <button 
          @click="editFocus" 
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-900 hover:text-white transition-all shadow-sm"
        >
          <i class="fas fa-pen-to-square"></i>
          <span>{{ getLangue === 'en' ? 'Edit Tech Stack' : 'Éditer les technologies' }}</span>
        </button>
      </div>

      <header class="text-center max-w-3xl mx-auto mb-16">
       

        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
          {{ focusTitle?.titre || (getLangue === 'en' ? 'Core Technologies' : 'Nos Technologies') }}
        </h2>
        
        <p v-if="focusTitle?.description" class="text-lg text-slate-600 leading-relaxed">
          {{ focusTitle.description }}
        </p>
      </header>

      <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div v-for="i in 8" :key="'skel-' + i" class="h-48 rounded-xl bg-slate-100 border border-slate-200 animate-pulse"></div>
      </div>

      <ul v-else role="list" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <li 
          v-for="(tech, i) in focusList" 
          :key="tech.id || i"
          class="group relative bg-white rounded-2xl p-6 border border-slate-200 transition-all duration-300 hover:border-brand-500 hover:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] hover:-translate-y-1"
        >
          <div class="flex flex-col items-center text-center h-full">
            
            <div class="mb-5 h-16 w-16 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-500 group-hover:bg-brand-600 group-hover:text-white transition-colors duration-300 shadow-inner group-hover:shadow-lg">
               <i :class="(iconClassFor(tech) || defaultIcon) + ' text-2xl'" />
            </div>

            <h3 class="text-lg font-bold text-slate-900 mb-2 group-hover:text-brand-700 transition-colors">
              {{ displayTitle(tech.titre) || (getLangue === 'en' ? 'Tech' : 'Technologie') }}
            </h3>

            <p v-if="tech.description" class="text-sm text-slate-500 leading-relaxed line-clamp-3">
              {{ tech.description }}
            </p>

            </div>
        </li>
      </ul>

      <div v-if="!loading && focusList.length === 0" class="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
         <i class="fas fa-microchip text-3xl text-slate-300 mb-3"></i>
         <p class="text-slate-500 font-medium">
            {{ getLangue === 'en' ? 'No technologies listed.' : 'Aucune technologie listée.' }}
         </p>
      </div>
      
      <p v-if="errorMsg" class="text-center text-red-500 mt-6 text-sm bg-red-50 py-2 rounded">{{ errorMsg }}</p>

    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

export default {
  name: "FocusComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" }, 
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
          this.errorMsg = this.getLangue === "en" ? "Section not found." : "Section introuvable.";
          this.focusTitle = null;
          this.focusList = [];
          return;
        }

        const { data } = await http.get("focus", { params: { page_id: this._pageId } });
        this.focusTitle = data?.focusTitle || {};
        this.focusList = Array.isArray(data?.focusList) ? data.focusList : [];
      } catch (e) {
        console.error("[FocusComponent] fetch error:", e);
        this.errorMsg = "Impossible de charger la section.";
        this.focusTitle = null;
        this.focusList = [];
      } finally {
        this.loading = false;
      }
    },

    displayTitle(raw = "") {
      return String(raw || "").replace(/\s*\(copie\)\s*$/i, "").trim();
    },

    classFromToken(token) {
      if (!token || typeof token !== "string") return null;
      const raw = token.startsWith("icon:") ? token.slice(5).trim() : token.trim();
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && /^fa-/.test(parts[0]) && /^fa-/.test(parts[1])) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1 && /^fa-/.test(parts[0])) return `fa-solid ${parts[0]}`;
      return null;
    },

    iconClassFor(tech = {}) {
      const fromIconAlt = this.classFromToken(tech.icon_alt);
      if (fromIconAlt) return fromIconAlt;
      const fromAlt = this.classFromToken(tech.alt);
      if (fromAlt) return fromAlt;
      return null;
    },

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
/* Clamp pour la description */
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .transition-all, .transition-colors, .duration-300 {
    transition: none !important;
    animation: none !important;
  }
}
</style>