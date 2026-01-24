<template>
  <section ref="sectionRef" :class="[
    'relative py-24 sm:py-32 overflow-hidden transition-all duration-1000 ease-out',
    tone === 'soft' ? 'bg-slate-50' :
    tone === 'muted' ? 'bg-gray-100' :
    'bg-white',
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
  ]">
    
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div class="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-brand-400 opacity-20 blur-[100px]"></div>
    </div>

    <div class="relative max-w-4xl mx-auto px-6 sm:px-8 text-center">
      
      <div v-if="isEditMode" class="absolute top-0 right-0 p-4">
        <button @click="editQualityCommitment"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full hover:bg-white hover:text-brand-600 hover:shadow-md transition-all">
          <i class="fas fa-pen-to-square"></i>
          <span>Éditer</span>
        </button>
      </div>

      <div class="relative inline-block mb-10 group">
        <div class="absolute inset-0 bg-brand-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
        
        <div class="relative h-24 w-24 sm:h-28 sm:w-28 mx-auto rounded-full bg-gradient-to-br from-white to-slate-50 border border-white/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center ring-1 ring-slate-100/50">
           <i :class="iconClassFromAlt(qualityCommitmentTitle?.icon_alt) || 'fa-solid fa-shield-halved'" 
              class="text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-br from-brand-600 to-brand-400 drop-shadow-sm transform group-hover:scale-110 transition-transform duration-300"></i>
        </div>

        <div class="absolute bottom-0 right-0 translate-x-1 translate-y-1 bg-green-500 text-white h-8 w-8 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
          <i class="fa-solid fa-check text-xs"></i>
        </div>
      </div>

      <h2 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-8">
        {{ titleText }}
      </h2>

      <div class="relative bg-white rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200/40 border border-slate-100">
        <i class="fa-solid fa-quote-left absolute top-6 left-6 text-4xl text-brand-100 opacity-50"></i>
        
        <p class="relative z-10 text-lg sm:text-xl text-slate-600 leading-relaxed font-medium">
          {{ descriptionText }}
        </p>

        <div class="mt-8 flex justify-center items-center gap-2 opacity-60 grayscale hover:grayscale-0 transition-all">
           <div class="h-1 w-12 bg-slate-300 rounded-full"></div>
           <span class="text-xs uppercase tracking-widest text-slate-400 font-bold">Approved Standard</span>
           <div class="h-1 w-12 bg-slate-300 rounded-full"></div>
        </div>
      </div>

    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

const ICON_TOKEN_RE = /^icon:\s*fa-(solid|regular|brands)\s+fa-[\w-]+$/i;

export default {
  name: "QualityCommitment",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" },
  },
  data() {
    return {
      qualityCommitmentTitle: {},
      visible: false,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    titleText() {
      return this.qualityCommitmentTitle?.titre ||
        (this.getLangue === "en" ? "Quality & Security Commitment" : "Engagement qualité et sécurité");
    },
    descriptionText() {
      return this.qualityCommitmentTitle?.description ||
        (this.getLangue === "en"
          ? "We are committed to delivering reliable, secure solutions aligned with best practices. Our priority is to ensure data security and outstanding delivery quality."
          : "Nous nous engageons à fournir des solutions fiables, sécurisées et conformes aux meilleures pratiques. Notre priorité est de garantir la sécurité de vos données et la qualité de nos prestations.");
    },
  },
  watch: { getLangue(newLang) { this.loadData(newLang); } },
  methods: {
    iconClassFromAlt(alt) {
      if (!alt || typeof alt !== "string") return "";
      const raw = alt.startsWith("icon:") ? alt.slice(5).trim() : alt.trim();
      if (!ICON_TOKEN_RE.test("icon:" + raw)) return "";
      const parts = raw.split(/\s+/);
      if (parts.length >= 2) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1) return `fa-solid ${parts[0]}`;
      return "";
    },
    async resolvePageId(lang) {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;
      const resolved = await fetchPageIdByCode(this.pageCode || "home", lang || "fr");
      const n = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(n) && n > 0 ? n : null;
    },
    async loadData(lang) {
      try {
        const pageId = await this.resolvePageId(lang);
        if (!pageId) { this.qualityCommitmentTitle = {}; return; }
        const { data } = await http.get("quality-commitment", { params: { page_id: pageId } });
        this.qualityCommitmentTitle = data?.title || {};
      } catch (e) {
        console.error("[QualityCommitment] loadData error:", e);
        this.qualityCommitmentTitle = {};
      }
    },
    editQualityCommitment() {
      this.$emit("edit", { qualityCommitmentTitle: this.qualityCommitmentTitle });
    },
    observeVisibility() {
      const el = this.$refs.sectionRef;
      if (!el) return;
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { this.visible = true; io.disconnect(); }
      }, { threshold: 0.1 });
      io.observe(el);
    },
  },
  mounted() { this.loadData(this.getLangue); this.observeVisibility(); },
};
</script>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .transition-all, .transition-opacity, .duration-1000 {
    transition: none !important;
    animation: none !important;
  }
}
</style>