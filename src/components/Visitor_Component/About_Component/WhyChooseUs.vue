<template>
  <section
    :class="[
      'relative py-20 sm:py-24 overflow-hidden',
      tone === 'soft' ? 'bg-slate-50'
        : tone === 'muted' ? 'bg-gray-100'
        : 'bg-white'
    ]"
  >
    <div class="absolute inset-0 pointer-events-none opacity-[0.03]" 
         style="background-image: radial-gradient(#000 1px, transparent 1px); background-size: 32px 32px;">
    </div>
    
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
      <div class="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-100/40 rounded-full blur-3xl mix-blend-multiply"></div>
      <div class="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-50/40 rounded-full blur-3xl mix-blend-multiply"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
      
      <div v-if="isEditMode" class="flex justify-end mb-8">
        <button
          @click="editWhyChooseUs"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-brand-600 transition-all shadow-sm"
        >
          <i class="fas fa-pen-to-square"></i>
          {{ t('edit') }}
        </button>
      </div>

      <header class="max-w-3xl mx-auto text-center mb-16 sm:mb-20">
        <!-- <div class="inline-flex items-center justify-center p-2 mb-6 bg-brand-50 rounded-xl">
           <span class="w-2 h-2 rounded-full bg-brand-600 mr-2 animate-pulse"></span>
           <span class="text-xs font-bold tracking-widest text-brand-700 uppercase">Avantages</span>
        </div> -->

        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
          {{ whyChooseUsTitle?.titre || t('title') }}
        </h2>

        <p v-if="whyChooseUsTitle?.description" class="text-lg text-slate-600 leading-relaxed">
          {{ whyChooseUsTitle.description }}
        </p>
      </header>

      <div v-if="loading" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="n in 6" :key="n" class="p-8 rounded-[2rem] bg-white border border-slate-100 shadow-sm">
           <div class="h-14 w-14 rounded-2xl bg-slate-100 animate-pulse mb-6"></div>
           <div class="h-6 w-2/3 bg-slate-100 rounded animate-pulse mb-4"></div>
           <div class="h-4 w-full bg-slate-100 rounded animate-pulse mb-2"></div>
           <div class="h-4 w-5/6 bg-slate-100 rounded animate-pulse"></div>
        </div>
      </div>
      
      <p v-else-if="errorMsg" class="text-center text-red-500 bg-red-50 py-3 rounded-lg">{{ errorMsg }}</p>
      
      <div v-else-if="!whyChooseUsList.length" class="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
        <p class="text-slate-500">{{ t('empty') }}</p>
      </div>

      <ul
        v-else
        role="list"
        class="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(reason, index) in whyChooseUsList"
          :key="reason.id || index"
          class="group relative h-full bg-white rounded-[2rem] p-8 border border-slate-200 
                 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] 
                 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] 
                 hover:border-brand-200 transition-all duration-300 hover:-translate-y-1"
          tabindex="0"
          style="animation: fadeUp 0.5s ease-out backwards;"
          :style="{ animationDelay: `${index * 100}ms` }"
        >
          <article :aria-labelledby="'wcu-ttl-'+(reason.id || index)" class="flex flex-col h-full">
            
            <div class="mb-6 inline-flex items-center justify-center h-14 w-14 rounded-2xl 
                        bg-slate-50 text-brand-600 ring-1 ring-slate-100
                        group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600
                        transition-all duration-300 ease-out shadow-sm group-hover:scale-110">
              <i :class="iconClassFromReason(reason)" class="text-xl"></i>
            </div>

            <h3 :id="'wcu-ttl-'+(reason.id || index)" class="text-xl font-bold text-slate-900 mb-3 group-hover:text-brand-700 transition-colors">
              {{ reason.titre }}
            </h3>
            
            <p class="text-slate-600 text-base leading-relaxed flex-grow">
              {{ reason.description }}
            </p>
            
            </article>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE
import { mapGetters } from "vuex";
import http from "@/api/http";

export default {
  name: "WhyChooseUs",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" },
  },
  data() {
    return {
      loading: false,
      errorMsg: "",
      whyChooseUsTitle: null,
      whyChooseUsList: [],
      _aborter: null,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    i18n() {
      return this.getLangue === "en"
        ? { title: "Why choose us?", loading: "Loading…", empty: "No items to display.", edit: "Edit" }
        : { title: "Pourquoi nous choisir ?", loading: "Chargement…", empty: "Aucun élément à afficher.", edit: "Éditer" };
    },
  },
  watch: { getLangue(newLang) { this.fetchWhyChooseUs(newLang); } },
  methods: {
    t(k) { return this.i18n[k] ?? k; },

    // token -> classes Font Awesome
    iconClassFromToken(token) {
      const fallback = "fa-solid fa-star";
      if (!token || typeof token !== "string") return fallback;
      const raw = token.startsWith("icon:") ? token.slice(5).trim() : token.trim();
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && /^fa-/.test(parts[0]) && /^fa-/.test(parts[1])) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1 && /^fa-/.test(parts[0])) return `fa-solid ${parts[0]}`;
      return fallback;
    },
    iconClassFromReason(reason = {}) {
      // Priorité icon_alt ; fallback legacy alt si c'est déjà un token
      const token = reason.icon_alt || (typeof reason.alt === "string" && reason.alt.startsWith("icon:") ? reason.alt : "");
      return this.iconClassFromToken(token);
    },

    async fetchWhyChooseUs(lang) {
      if (this._aborter) { try { this._aborter.abort(); } catch {} }
      this._aborter = new AbortController();

      this.loading = true;
      this.errorMsg = "";
      try {
        const { data } = await http.get("why-choose-us", {
          params: { langue: lang || this.getLangue || "fr" },
          signal: this._aborter.signal
        });

        const title  = data?.title  || {};
        const list   = Array.isArray(data?.list) ? data.list : [];
        const images = Array.isArray(data?.images) ? data.images : [];

        // Associer icon_alt (prioritaire) / alt-token legacy aux items
        const iconByContenuId = images.reduce((acc, img) => {
          if (img?.contenu_id == null) return acc;
          if (img.icon_alt) acc[img.contenu_id] = img.icon_alt;
          else if (typeof img.alt === "string" && img.alt.startsWith("icon:")) acc[img.contenu_id] = img.alt;
          return acc;
        }, {});

        const mergedList = list.map(item => ({
          ...item,
          icon_alt: item.icon_alt || iconByContenuId[item.id] || null,
        }));

        this.whyChooseUsTitle = {
          id: title?.id ?? null,
          titre: title?.titre ?? "",
          description: title?.description ?? "",
        };
        this.whyChooseUsList = mergedList;
      } catch (err) {
        if (err?.name === "CanceledError" || err?.message === "canceled") return;
        console.error("[WhyChooseUs] fetch error:", err);
        this.errorMsg = this.getLangue === "en" ? "Unable to load this section." : "Impossible de charger cette section.";
        this.whyChooseUsTitle = { titre: "", description: "" };
        this.whyChooseUsList = [];
      } finally {
        this.loading = false;
      }
    },

    editWhyChooseUs() {
      this.$emit("edit", {
        whyChooseUsTitle: this.whyChooseUsTitle,
        whyChooseUsList: this.whyChooseUsList,
      });
    },
  },
  mounted() { this.fetchWhyChooseUs(this.getLangue || "fr"); },
  beforeUnmount() { if (this._aborter) { try { this._aborter.abort(); } catch {} } },
};
</script>

<style scoped>
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .transition-all, .animate-pulse {
    transition: none !important;
    animation: none !important;
  }
}
</style>