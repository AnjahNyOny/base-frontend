<template>
  <section class="relative py-20 sm:py-24 bg-white overflow-hidden">
    <!-- halos discrets -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
      <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-100/80 blur-3xl"></div>
      <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-100/70 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-10">
        <button
          @click="editCase"
          class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow"
        >
          <i class="fas fa-pen-to-square"></i> Éditer
        </button>
        <!-- <button
          @click="addCase"
          class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-full hover:bg-brand-700 shadow"
        >
          <i class="fas fa-plus"></i> Ajouter
        </button> -->
      </div>

      <!-- Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <h2
          class="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent"
        >
          {{ caseStudiesTitle?.titre || "Études de cas" }}
        </h2>
        <p v-if="caseStudiesTitle?.description" class="mt-4 text-ink-600 text-lg sm:text-xl leading-relaxed">
          {{ caseStudiesTitle.description }}
        </p>
      </div>

      <!-- Skeletons -->
      <div v-if="loading">
        <!-- hero skeleton -->
        <div class="relative rounded-3xl overflow-hidden border border-slate-200 bg-slate-50">
          <div class="h-[22rem] sm:h-[26rem] lg:h-[30rem] w-full animate-pulse bg-slate-200"></div>
        </div>
        <!-- grid skeleton -->
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <div v-for="i in 6" :key="'skel-'+i" class="animate-pulse rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
            <div class="h-48 bg-slate-200"></div>
            <div class="p-6">
              <div class="h-5 w-3/4 bg-slate-200 rounded mb-3"></div>
              <div class="h-4 w-full bg-slate-200 rounded mb-2"></div>
              <div class="h-4 w-10/12 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <template v-else>
        <!-- HERO CAROUSEL (Top N) -->
        <div v-if="topSlides.length" class="relative group">
          <!-- slider container -->
          <div
            ref="sliderRef"
            class="snap-x snap-mandatory overflow-x-auto scroll-smooth no-scrollbar rounded-3xl border border-slate-200 shadow-xl focus:outline-none"
            tabindex="0"
            @scroll="onScroll"
            @wheel.passive="onWheel"
            @keydown.left.prevent="prevSlide"
            @keydown.right.prevent="nextSlide"
            @mouseenter="stopAutoplay"
            @mouseleave="startAutoplay"
          >
            <div class="flex w-full">
              <article
                v-for="(cs, i) in topSlides"
                :key="cs.id || 'top-' + i"
                class="relative snap-start shrink-0 w-full h-[22rem] sm:h-[26rem] lg:h-[30rem] overflow-hidden"
                @mousemove="onParallax($event, i)"
                @mouseleave="resetParallax(i)"
              >
                <!-- background -->
                <img
                  :src="cs.image_url || placeholder"
                  :alt="cs.alt || cs.titre || ('Case ' + (i+1))"
                  class="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-700"
                  :style="parallaxStyle(i)"
                  loading="lazy"
                />

                <!-- overlay -->
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent"></div>

                <!-- content -->
                <div class="relative z-10 h-full flex items-end">
                  <div class="p-8 sm:p-12 w-full">
                    <div class="flex items-center justify-between gap-4">
                      <!-- Badge uniquement si fourni -->
                      <span
                        v-if="cs.badge"
                        class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold text-white bg-white/15 ring-1 ring-white/30 backdrop-blur"
                      >
                        {{ cs.badge }}
                      </span>
                      <div class="text-white/80 text-xs ml-auto">
                        {{ (slideIndex + 1).toString().padStart(2, '0') }}/{{ topSlides.length.toString().padStart(2, '0') }}
                      </div>
                    </div>

                    <h3 class="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug">
                      {{ cs.titre }}
                    </h3>
                    <p class="mt-3 text-white/90 text-sm sm:text-base max-w-3xl leading-relaxed line-clamp-3">
                      {{ cs.description }}
                    </p>

                    <div class="mt-5">
                      <router-link
                        v-if="cs.action"
                        :to="safeAction(cs.action)"
                        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-ink-900 bg-white hover:bg-slate-100 shadow"
                      >
                        {{ ctaLabel(cs) }} <i class="fas fa-arrow-right text-xs"></i>
                      </router-link>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <!-- arrows -->
          <button
            v-if="topSlides.length > 1"
            @click="prevSlide"
            type="button"
            class="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white shadow ring-1 ring-slate-200 z-50 pointer-events-auto"
            aria-label="Slide précédent"
          >
            <i class="fas fa-arrow-left text-ink-700"></i>
          </button>
          <button
            v-if="topSlides.length > 1"
            @click="nextSlide"
            type="button"
            class="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white shadow ring-1 ring-slate-200 z-50 pointer-events-auto"
            aria-label="Slide suivant"
          >
            <i class="fas fa-arrow-right text-ink-700"></i>
          </button>

          <!-- dots -->
          <div v-if="topSlides.length > 1" class="mt-4 flex items-center justify-center gap-2">
            <button
              v-for="(s, i) in topSlides"
              :key="'dot-'+(s.id || i)"
              @click="goToSlide(i)"
              type="button"
              class="h-2.5 w-2.5 rounded-full transition"
              :class="i === slideIndex ? 'bg-brand-600 w-6' : 'bg-slate-300 hover:bg-slate-400'"
              :aria-label="'Aller au slide ' + (i+1)"
            ></button>
          </div>
        </div>

        <!-- GRID (reste des cas) -->
        <div v-if="restSlides.length" class="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          <article
            v-for="(cs, i) in restSlides"
            :key="cs.id || 'rest-' + i"
            class="break-inside-avoid group relative overflow-hidden rounded-2xl bg-white border border-slate-200 shadow hover:shadow-lg transition"
          >
            <div class="relative h-48">
              <img
                :src="cs.image_url || placeholder"
                :alt="cs.alt || cs.titre || ('Case ' + (i+1))"
                class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent"></div>
              <div v-if="cs.badge" class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white bg-black/40 backdrop-blur">
                {{ cs.badge }}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-lg font-semibold text-ink-900 group-hover:text-brand-600 transition">
                {{ cs.titre }}
              </h3>
              <p class="mt-2 text-sm text-ink-600 line-clamp-3">
                {{ cs.description }}
              </p>
              <div class="mt-3">
                <router-link
                  v-if="cs.action"
                  :to="safeAction(cs.action)"
                  class="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline"
                >
                  {{ ctaLabel(cs) }} <i class="fas fa-arrow-right text-xs"></i>
                </router-link>
              </div>
            </div>
          </article>
        </div>

        <!-- Empty / Error -->
        <p v-if="!loading && !topSlides.length && !restSlides.length" class="text-center text-ink-500 mt-10">
          Aucune étude de cas pour le moment.
        </p>
        <p v-if="errorMsg" class="text-center text-red-600 mt-4 text-sm">
          {{ errorMsg }}
        </p>
      </template>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "CaseComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "portfolio" },
    heroCount: { type: Number, default: 5 }, // nb de cas en hero (max)
    autoMs: { type: Number, default: 7000 }, // auto-slide interval (ms)
  },
  data() {
    return {
      loading: false,
      errorMsg: "",
      caseStudiesTitle: null,
      bouton: null,
      all: [],

      // slider
      slideIndex: 0,
      parallax: {}, // { [i]: {x, y} }
      _timer: null, // autoplay timer id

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
    pageId(newVal) {
      if (newVal) this.fetchByPageId(Number(newVal));
    },
    getLangue(newLang) {
      if (this.pageId) this.fetchByPageId(Number(this.pageId));
      else this.resolvePageIdAndFetch(newLang);
    },
    all() {
      // reset slider & autoplay quand les données changent
      this.slideIndex = 0;
      this.$nextTick(() => this.snapTo(0, false));
      this.stopAutoplay();
      this.startAutoplay();
    },
  },
  methods: {
    ctaLabel(cs) {
      // utilise un label API si présent, sinon fallback localisé
      return this.bouton?.label || (this.getLangue === 'en' ? 'View project' : 'Voir le projet');
    },
    safeAction(path = "") {
      if (/^\/(fr|en)\//i.test(path)) return path;
      return `/${this.getLangue || "fr"}${path.startsWith("/") ? "" : "/"}${path}`;
    },

    async resolvePageIdAndFetch(lang) {
      try {
        this.loading = true;
        this.errorMsg = "";
        const lg = (lang || this.getLangue || "fr").trim() || "fr";
        const idOrObj = await fetchPageIdByLangAndTitle(this.pageCode, lg);
        const pid = typeof idOrObj === "number" ? idOrObj : (idOrObj?.page_id ?? idOrObj?.id ?? null);
        if (!pid) {
          this.errorMsg = "Page introuvable pour cette langue.";
          this.all = [];
          this.caseStudiesTitle = null;
          this.bouton = null;
          return;
        }
        await this.fetchByPageId(Number(pid));
      } catch (err) {
        console.error("[CaseComponent] resolve error:", err);
        this.errorMsg = "Impossible de résoudre la page.";
        this.all = [];
        this.caseStudiesTitle = null;
        this.bouton = null;
      } finally {
        this.loading = false;
      }
    },

    async fetchByPageId(pid) {
      if (!pid) return;
      try {
        this.loading = true;
        this.errorMsg = "";
        const { data } = await axios.get(`${API_BASE}/api/case-component`, {
          params: { page_id: pid },
        });
        this.caseStudiesTitle = data?.caseTitle || {};
        this.all = Array.isArray(data?.cases) ? data.cases : [];
        this.bouton = Array.isArray(data?.boutons) && data.boutons.length ? data.boutons[0] : null;

        this.slideIndex = 0;
        this.$nextTick(() => this.snapTo(0, false));
      } catch (e) {
        console.error("[CaseComponent] fetch error:", e);
        this.errorMsg = "Impossible de charger les études de cas.";
        this.all = [];
        this.caseStudiesTitle = null;
        this.bouton = null;
      } finally {
        this.loading = false;
      }
    },

    // --- SLIDER ---
    onScroll(e) {
      const el = e.target;
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== this.slideIndex) this.slideIndex = i;
    },
    onWheel(e) {
      const el = e.currentTarget;
      if (!el) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
      }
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
      else el.scrollLeft = left; // fallback
    },

    // --- AUTOPLAY ---
    startAutoplay() {
      if (this._timer || this.topSlides.length <= 1) return;
      this._timer = setInterval(() => {
        if (document.hidden) return;
        this.nextSlide();
      }, this.autoMs);
    },
    stopAutoplay() {
      if (this._timer) {
        clearInterval(this._timer);
        this._timer = null;
      }
    },

    // --- PARALLAX ---
    onParallax(ev, i) {
      const rect = ev.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (ev.clientX - cx) / rect.width;   // -0.5..0.5
      const dy = (ev.clientY - cy) / rect.height;  // -0.5..0.5
      const max = 10; // px
      this.parallax[i] = { x: dx * max, y: dy * max };
    },
    resetParallax(i) {
      this.parallax[i] = { x: 0, y: 0 };
    },
    parallaxStyle(i) {
      const p = this.parallax[i] || { x: 0, y: 0 };
      return { transform: `scale(1.05) translate(${p.x || 0}px, ${p.y || 0}px)` };
    },

    // Admin
    editCase() {
      this.$emit("edit", {
        caseStudiesTitle: this.caseStudiesTitle,
        caseStudies: this.all,
        bouton: this.bouton,
      });
    },
    addCase() {
      this.$emit("add");
    },
  },
  mounted() {
    if (this.pageId) this.fetchByPageId(Number(this.pageId));
    else this.resolvePageIdAndFetch(this.getLangue);

    // autoplay + pause à la visibilité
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
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>