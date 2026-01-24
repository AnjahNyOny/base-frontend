<template>
  <section :class="[
    'relative py-20 sm:py-28 overflow-hidden transition-colors duration-500',
    tone === 'soft' ? 'bg-slate-50' :
    tone === 'muted' ? 'bg-gray-100' :
    'bg-white'
  ]">
    
    <div class="absolute inset-0 pointer-events-none opacity-[0.03]" 
         style="background-image: linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px); background-size: 80px 80px;">
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-16">
        <div class="max-w-2xl">
          <div class="inline-flex items-center gap-2 mb-4">
             <span class="h-px w-8 bg-brand-600"></span>
             <span class="text-xs font-bold tracking-widest text-brand-600 uppercase">Portfolio</span>
          </div>
          
          <h2 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
            {{ caseStudiesTitle?.titre || "Études de cas" }}
          </h2>
        </div>

        <div class="lg:text-right max-w-md ml-auto lg:mb-2">
          <p v-if="caseStudiesTitle?.description" class="text-slate-600 text-lg leading-relaxed">
            {{ caseStudiesTitle.description }}
          </p>
        </div>
      </div>

      <div v-if="isEditMode" class="flex justify-end mb-6">
        <button @click="editCase"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-200 rounded-full hover:bg-slate-900 hover:text-white transition-all shadow-sm">
          <i class="fas fa-pen-to-square"></i>
          <span>Éditer</span>
        </button>
      </div>

      <div v-if="loading" class="animate-pulse space-y-8">
        <div class="h-[500px] w-full bg-slate-200 rounded-[2.5rem]"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="h-64 bg-slate-200 rounded-2xl"></div>
          <div class="h-64 bg-slate-200 rounded-2xl"></div>
          <div class="h-64 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>

      <template v-else>
        
        <div v-if="topSlides.length" class="relative group mb-20">
          
          <div class="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl shadow-slate-200 bg-slate-900">
            
            <div ref="sliderRef"
              class="flex snap-x snap-mandatory overflow-x-auto scroll-smooth no-scrollbar h-[500px] sm:h-[600px]"
              tabindex="0" @scroll="onScroll" @wheel.passive="onWheel" @keydown.left.prevent="prevSlide"
              @keydown.right.prevent="nextSlide" @mouseenter="stopAutoplay" @mouseleave="startAutoplay">
              
              <article v-for="(cs, i) in topSlides" :key="cs.id || 'top-' + i"
                class="relative snap-start shrink-0 w-full h-full flex-none"
                @mousemove="onParallax($event, i)" @mouseleave="resetParallax(i)">
                
                <div class="absolute inset-0 overflow-hidden">
                   <img :src="cs.image_url || placeholder" :alt="cs.alt || cs.titre || ('Case ' + (i + 1))"
                    class="w-full h-full object-cover transition-transform duration-100 ease-out scale-105"
                    :style="parallaxStyle(i)" loading="lazy" />
                </div>

                <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent opacity-90"></div>

                <div class="absolute inset-0 flex flex-col justify-end p-8 sm:p-12 lg:p-16">
                  <div class="max-w-4xl relative z-10 transition-transform duration-500 hover:translate-x-2">
                    
                    <div class="flex flex-wrap gap-3 mb-4">
                      <span v-if="cs.badge"
                        class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-brand-600 shadow-lg shadow-brand-900/20">
                        {{ cs.badge }}
                      </span>
                      <span class="px-3 py-1 rounded-full text-xs font-bold text-white/60 bg-white/10 backdrop-blur-md border border-white/10">
                        PROJECT {{ (i + 1).toString().padStart(2, '0') }}
                      </span>
                    </div>

                    <h3 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                      {{ cs.titre }}
                    </h3>
                    
                    <p class="text-lg text-slate-300 max-w-2xl line-clamp-2 sm:line-clamp-3 mb-8 leading-relaxed">
                      {{ cs.description }}
                    </p>

                    <div class="flex items-center gap-4">
                      <router-link v-if="cs.action" :to="safeAction(cs.action)"
                        class="inline-flex items-center gap-3 px-8 py-3.5 rounded-full font-bold text-slate-900 bg-white hover:bg-brand-50 transition-colors shadow-lg shadow-white/10 group/btn">
                        <span>{{ ctaLabel(cs) }}</span>
                        <i class="fas fa-arrow-right transform group-hover/btn:translate-x-1 transition-transform"></i>
                      </router-link>
                    </div>
                  </div>
                </div>
              </article>
            </div>
            
            <div class="absolute bottom-8 right-8 z-20 hidden md:flex items-center gap-4 bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/10">
              <button @click="prevSlide" class="h-10 w-10 rounded-full bg-white/10 hover:bg-white text-white hover:text-slate-900 flex items-center justify-center transition-all">
                <i class="fas fa-arrow-left"></i>
              </button>
              
              <div class="flex gap-2 px-2">
                 <button v-for="(s, i) in topSlides" :key="'dot-' + i" 
                    @click="goToSlide(i)"
                    class="h-1.5 rounded-full transition-all duration-300"
                    :class="i === slideIndex ? 'w-8 bg-white' : 'w-2 bg-white/30 hover:bg-white/60'">
                 </button>
              </div>

              <button @click="nextSlide" class="h-10 w-10 rounded-full bg-white/10 hover:bg-white text-white hover:text-slate-900 flex items-center justify-center transition-all">
                <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
          
          <div class="md:hidden mt-6 flex justify-center gap-2">
             <button v-for="(s, i) in topSlides" :key="'mob-dot-' + i" 
                @click="goToSlide(i)"
                class="h-2 rounded-full transition-all duration-300"
                :class="i === slideIndex ? 'w-8 bg-slate-900' : 'w-2 bg-slate-300'">
             </button>
          </div>

        </div>

        <div v-if="restSlides.length" class="mt-24">
          <div class="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
             <h3 class="text-xl font-bold text-slate-900">
               {{ getLangue === 'en' ? 'More projects' : 'Autres projets' }}
             </h3>
             <span class="text-sm font-semibold text-slate-500">{{ restSlides.length }} projects</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <article v-for="(cs, i) in restSlides" :key="cs.id || 'rest-' + i"
              class="group cursor-pointer">
              
              <div class="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 mb-5">
                <img :src="cs.image_url || placeholder" :alt="cs.alt || cs.titre"
                  class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy" />
                
                <div class="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors duration-300"></div>
                
                <div v-if="cs.badge" class="absolute top-4 left-4">
                  <span class="px-2 py-1 bg-white/90 backdrop-blur text-[10px] font-bold uppercase tracking-wide text-slate-900 rounded-md shadow-sm">
                    {{ cs.badge }}
                  </span>
                </div>

                <div class="absolute bottom-4 right-4 h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <i class="fas fa-arrow-up-right-from-square text-slate-900 text-sm"></i>
                </div>
              </div>

              <h3 class="text-xl font-bold text-slate-900 group-hover:text-brand-600 transition-colors mb-2">
                {{ cs.titre }}
              </h3>
              <p class="text-slate-500 text-sm line-clamp-2">
                {{ cs.description }}
              </p>
              
              <router-link v-if="cs.action" :to="safeAction(cs.action)" class="absolute inset-0 z-10" aria-label="Voir le projet"></router-link>
            </article>
          </div>
        </div>

        <div v-if="!loading && !topSlides.length && !restSlides.length" class="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-[2rem]">
          <i class="fa-regular fa-image text-4xl text-slate-300 mb-4"></i>
          <p class="text-slate-500 font-medium">
            {{ getLangue === 'en' ? 'No projects yet.' : 'Aucun projet pour le moment.' }}
          </p>
        </div>

        <p v-if="errorMsg" class="text-center text-red-600 mt-4 bg-red-50 py-2 rounded">{{ errorMsg }}</p>
      
      </template>
    </div>
  </section>
</template>

<script>
// LE SCRIPT EST 100% IDENTIQUE AU TIEN
import axios from "axios";
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

export default {
  name: "CaseComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "portfolio" },
    heroCount: { type: Number, default: 5 },
    autoMs: { type: Number, default: 7000 },
    tone: { type: String, default: "default" }, // Gardé pour compatibilité template
  },
  data() {
    return {
      loading: false,
      errorMsg: "",
      caseStudiesTitle: null,
      bouton: null,
      all: [],
      slideIndex: 0,
      parallax: {},
      _timer: null,
      placeholder:
        "https://images.unsplash.com/photo-1506765515384-028b60a970df?q=80&w=1200&auto=format&fit=crop",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    topSlides() {
      return this.all.slice(0, Math.min(this.heroCount, this.all.length));
    },
    restSlides() {
      return this.all.slice(Math.min(this.heroCount, this.all.length));
    },
  },
  watch: {
    pageId(newVal) { if (newVal) this.fetchByPageId(Number(newVal)); },
    getLangue(newLang) {
      if (this.pageId) this.fetchByPageId(Number(this.pageId));
      else this.resolvePageIdAndFetch(newLang);
    },
    all() {
      this.slideIndex = 0;
      this.$nextTick(() => this.snapTo(0, false));
      this.stopAutoplay();
      this.startAutoplay();
    },
  },
  methods: {
    ctaLabel(cs) {
      return this.bouton?.label || (this.getLangue === 'en' ? 'View project' : 'Voir le projet');
    },
    safeAction(path = "") {
      if (/^\/(fr|en)\//i.test(path)) return path;
      return `/${this.getLangue || "fr"}${path.startsWith("/") ? "" : "/"}${path}`;
    },
    async resolvePageIdAndFetch(lang) {
      try {
        this.loading = true; this.errorMsg = "";
        const lg = (lang || this.getLangue || "fr").trim() || "fr";
        const idOrObj = await fetchPageIdByCode(this.pageCode, lg);
        const pid = typeof idOrObj === "number" ? idOrObj : (idOrObj?.page_id ?? idOrObj?.id ?? null);
        if (!pid) { this.errorMsg = "Page introuvable."; this.all = []; return; }
        await this.fetchByPageId(Number(pid));
      } catch (err) {
        this.errorMsg = "Impossible de résoudre la page.";
      } finally { this.loading = false; }
    },
    async fetchByPageId(pid) {
      if (!pid) return;
      try {
        this.loading = true; this.errorMsg = "";
        const { data } = await http.get("case-component", { params: { page_id: pid } });
        this.caseStudiesTitle = data?.caseTitle || {};
        this.all = Array.isArray(data?.cases) ? data.cases : [];
        this.bouton = Array.isArray(data?.boutons) && data.boutons.length ? data.boutons[0] : null;
      } catch (e) {
        this.errorMsg = "Erreur chargement.";
      } finally { this.loading = false; }
    },
    onScroll(e) {
      const el = e.target;
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== this.slideIndex) this.slideIndex = i;
    },
    onWheel(e) {
      const el = e.currentTarget;
      if (!el) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) el.scrollLeft += e.deltaY;
    },
    goToSlide(i) {
      if (!this.topSlides.length) return;
      const target = Math.max(0, Math.min(i, this.topSlides.length - 1));
      this.slideIndex = target;
      this.snapTo(target);
    },
    prevSlide() {
      if (!this.topSlides.length) return;
      const i = (this.slideIndex - 1 + this.topSlides.length) % this.topSlides.length;
      this.goToSlide(i);
    },
    nextSlide() {
      if (!this.topSlides.length) return;
      const i = (this.slideIndex + 1) % this.topSlides.length;
      this.goToSlide(i);
    },
    snapTo(i, smooth = true) {
      const el = this.$refs.sliderRef;
      if (!el) return;
      const left = i * el.clientWidth;
      if (el.scrollTo) el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
      else el.scrollLeft = left;
    },
    startAutoplay() {
      if (this._timer || this.topSlides.length <= 1) return;
      this._timer = setInterval(() => { if (document.hidden) return; this.nextSlide(); }, this.autoMs);
    },
    stopAutoplay() {
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
    },
    onParallax(ev, i) {
      const rect = ev.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (ev.clientX - cx) / rect.width;
      const dy = (ev.clientY - cy) / rect.height;
      const max = 15; // Un peu plus de mouvement
      this.parallax[i] = { x: dx * max, y: dy * max };
    },
    resetParallax(i) { this.parallax[i] = { x: 0, y: 0 }; },
    parallaxStyle(i) {
      const p = this.parallax[i] || { x: 0, y: 0 };
      return { transform: `scale(1.05) translate(${p.x}px, ${p.y}px)` };
    },
    editCase() {
      this.$emit("edit", { caseStudiesTitle: this.caseStudiesTitle, caseStudies: this.all, bouton: this.bouton });
    },
    addCase() { this.$emit("add"); },
  },
  mounted() {
    if (this.pageId) this.fetchByPageId(Number(this.pageId));
    else this.resolvePageIdAndFetch(this.getLangue);
    this.startAutoplay();
    this._visHandler = () => (document.hidden ? this.stopAutoplay() : this.startAutoplay());
    document.addEventListener("visibilitychange", this._visHandler);
  },
  beforeUnmount() {
    this.stopAutoplay();
    document.removeEventListener("visibilitychange", this._visHandler);
  },
};
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@media (prefers-reduced-motion: reduce) {
  .transition-all, .transition-transform, .scroll-smooth {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
}
</style>