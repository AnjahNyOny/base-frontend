<template>
  <section ref="sectionRef" :class="[
    'relative py-20 transition-opacity duration-1000 ease-out transform',
    tone === 'soft' ? 'bg-gray-50' :
      tone === 'muted' ? 'bg-ink-50' :
        'bg-white',
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
  ]">
    <div class="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[100vw] -z-10">
      <div class="absolute inset-0 bg-white"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-white via-gray-50 to-white"></div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Actions admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button @click="editQualityCommitment"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow transition">
          <i class="fas fa-pen-to-square text-sm"></i>
          Éditer
        </button>
      </div>

      <!-- Bloc principal -->
      <header class="text-center mb-8 sm:mb-10">
        <div class="relative mx-auto mb-6 h-16 w-16">
          <span class="absolute inset-0 rounded-full bg-blue-600/10 blur-xl" aria-hidden="true"></span>
          <span
            class="relative z-10 flex h-full w-full items-center justify-center rounded-full bg-blue-600 text-white shadow ring-2 ring-white"
            aria-hidden="true">
            <i class="fas fa-shield-alt text-xl"></i>
          </span>
        </div>

        <h2 class="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-gray-900">
          {{ titleText }}
        </h2>

        <div class="mt-4 flex justify-center">
          <span class="h-1 w-24 rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700"></span>
        </div>
      </header>

      <article
        class="mx-auto max-w-3xl rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-100 shadow-soft p-6 sm:p-8 text-center">
        <p class="text-base sm:text-lg lg:text-xl leading-relaxed text-gray-700">
          {{ descriptionText }}
        </p>
        <span
          class="pointer-events-none mt-6 block h-[3px] w-0 rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 mx-auto transition-[width] duration-500 group-hover:w-24"></span>
      </article>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "QualityCommitment",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" },
    // Option B (comme les autres composants)
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" }, // override si nécessaire
  },
  data() {
    return {
      qualityCommitmentTitle: {}, // { id, titre, description }
      visible: false,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    titleText() {
      return (
        this.qualityCommitmentTitle?.titre ||
        (this.getLangue === "en"
          ? "Quality & Security Commitment"
          : "Engagement qualité et sécurité")
      );
    },
    descriptionText() {
      return (
        this.qualityCommitmentTitle?.description ||
        (this.getLangue === "en"
          ? "We are committed to delivering reliable, secure solutions aligned with best practices. Our priority is to ensure data security and outstanding delivery quality."
          : "Nous nous engageons à fournir des solutions fiables, sécurisées et conformes aux meilleures pratiques. Notre priorité est de garantir la sécurité de vos données et la qualité de nos prestations.")
      );
    },
  },
  watch: {
    getLangue(newLang) {
      this.loadData(newLang);
    },
  },
  methods: {
    async resolvePageId(lang) {
      // 1) priorité prop
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;
      // 2) fallback util (pageCode + langue)
      const resolved = await fetchPageIdByLangAndTitle(this.pageCode || "home", lang || "fr");
      const n = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(n) && n > 0 ? n : null;
    },

    async loadData(lang) {
      try {
        const pageId = await this.resolvePageId(lang);
        if (!pageId) {
          this.qualityCommitmentTitle = {};
          return;
        }

        // Endpoint agrégé (option B)
        const { data } = await axios.get(`${API_BASE}/api/quality-commitment`, {
          params: { page_id: pageId },
        });

        // API renvoie { title, list, images }, ici on n’utilise que le title
        const title = data?.title || null;
        this.qualityCommitmentTitle = title
          ? {
              id: title.id,
              titre: title.titre || "",
              description: title.description || "",
            }
          : {};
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
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.visible = true;
            io.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      io.observe(el);
    },
  },
  mounted() {
    this.loadData(this.getLangue);
    this.observeVisibility();
  },
};
</script>

<style scoped>
.shadow-soft { box-shadow: 0 8px 24px rgba(16, 24, 40, 0.08); }
</style>