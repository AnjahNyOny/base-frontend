<template>
  <section class="relative py-16 sm:py-20 overflow-hidden">
    <!-- halos doux -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
      <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-100/70 blur-3xl"></div>
      <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-100/60 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button
          @click="editLogo"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow-sm transition"
        >
          <i class="fas fa-pen-to-square text-sm"></i> {{ getLangue === 'en' ? 'Edit' : 'Éditer' }}
        </button>
        <!-- <button
          @click="addLogo"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-full hover:bg-brand-700 shadow-sm transition"
        >
          <i class="fas fa-plus text-sm"></i> {{ getLangue === 'en' ? 'Add' : 'Ajouter' }}
        </button> -->
      </div>

      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12">
        <!-- <span
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-brand-50 text-brand-700 ring-1 ring-brand-200/70"
        >
          <i class="fa-solid fa-handshake-simple"></i>
          {{ getLangue === 'en' ? 'Partners' : 'Partenaires' }}
        </span> -->

        <h2
          class="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight
                 bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent"
        >
          {{ partnerTitle?.titre || (getLangue === 'en' ? 'Trusted by leading companies' : 'Ils nous font confiance') }}
        </h2>

        <p v-if="partnerTitle?.description" class="mt-3 text-ink-600 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          {{ partnerTitle.description }}
        </p>

        <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-brand-300 to-transparent"></div>
      </header>

      <!-- Skeletons -->
      <div v-if="loading" class="space-y-10">
        <!-- skeleton marquee -->
        <div class="rounded-2xl border border-slate-200 bg-white/70 p-4 overflow-hidden">
          <div class="flex gap-10 animate-pulse">
            <div v-for="i in 8" :key="'m-skel-'+i" class="h-12 w-28 bg-slate-200 rounded"></div>
          </div>
        </div>
        <!-- skeleton grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          <div v-for="i in 10" :key="'g-skel-'+i" class="rounded-xl border border-slate-200 bg-white p-5">
            <div class="h-12 bg-slate-200 rounded animate-pulse"></div>
            <div class="h-3 w-20 bg-slate-200 rounded mt-3 animate-pulse"></div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <template v-else>
        <!-- Marquee (si assez de logos) -->
        <div v-if="logoList.length > 8" class="group rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-sm shadow-soft overflow-hidden p-4">
          <div
            class="flex gap-10 items-center marquee"
            :style="{'--marquee-duration': marqueeDuration}"
          >
            <div
              v-for="(logo, idx) in marqueeLogos"
              :key="'mq-'+(logo.id || idx)+'-'+idx"
              class="shrink-0"
            >
              <div class="px-6 py-4 rounded-xl ring-1 ring-slate-100 bg-white shadow-sm hover:shadow-md transition">
                <img
                  :src="logo.image_url || placeholder"
                  :alt="logo.alt || logo.titre || ('Logo ' + (idx+1))"
                  loading="lazy"
                  class="h-12 sm:h-14 object-contain opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Mur de logos -->
        <div class="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          <article
            v-for="(logo, index) in logoList"
            :key="logo.id || index"
            class="group relative rounded-xl bg-white ring-1 ring-slate-100 shadow-sm hover:shadow-card transition overflow-hidden"
          >
            <div class="px-6 py-8 grid place-items-center bg-ink-50/50">
              <img
                :src="logo.image_url || placeholder"
                :alt="logo.alt || logo.titre || ('Logo ' + (index+1))"
                loading="lazy"
                class="max-h-12 sm:max-h-14 object-contain opacity-80 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-[1.02] transition duration-300"
              />
            </div>
            <div class="px-4 py-3 text-center">
              <p class="text-[12px] font-medium text-ink-600 truncate">
                {{ logo.titre || logo.alt || ('Partenaire ' + (index+1)) }}
              </p>
            </div>
            <!-- bordure d’accent au hover -->
            <span
              class="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-brand-500 to-brand-400 transform scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"
            />
          </article>
        </div>

        <!-- Empty -->
        <p v-if="!logoList.length" class="text-center text-ink-500 mt-10">
          {{ getLangue === 'en' ? 'No items to display.' : 'Aucun élément à afficher.' }}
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
  name: "ClientLogoComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "portfolio" },
    marqueeSpeed: { type: Number, default: 24 }, // px/s – vitesse du défilement
  },
  data() {
    return {
      loading: false,
      partnerTitle: null, // { id, titre, description }
      logoList: [],       // [{ id, titre, description, image_url, alt }]
      placeholder: "https://via.placeholder.com/320x120?text=Logo",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    // On duplique pour un défilement sans couture
    marqueeLogos() {
      if (!this.logoList?.length) return [];
      return [...this.logoList, ...this.logoList];
    },
    marqueeDuration() {
      // durée basée sur le nombre d’éléments pour garder une vitesse visuelle constante
      // largeur moyenne (~180px zone + gaps). vitesse = marqueeSpeed px/s
      const avgWidth = 180;
      const totalPx = this.logoList.length * avgWidth * 2; // *2 car dupliqué
      const seconds = Math.max(10, totalPx / Math.max(8, this.marqueeSpeed));
      return `${seconds}s`;
    },
  },
  watch: {
    getLangue(newLang) {
      this.loadData(newLang);
    },
  },
  methods: {
    async resolvePageId(lang) {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;

      const resolved = await fetchPageIdByLangAndTitle(this.pageCode || "portfolio", lang || "fr");
      const n = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(n) && n > 0 ? n : null;
    },

    async loadData(lang) {
      try {
        this.loading = true;
        const pageId = await this.resolvePageId(lang);
        if (!pageId) {
          this.partnerTitle = { id: null, titre: "", description: "" };
          this.logoList = [];
          return;
        }

        const { data } = await axios.get(`${API_BASE}/api/client-logo`, {
          params: { page_id: pageId },
        });

        const title = data?.title || {};
        const list = Array.isArray(data?.list) ? data.list : [];

        this.partnerTitle = {
          id: title?.id ?? null,
          titre: title?.titre ?? "",
          description: title?.description ?? "",
        };

        this.logoList = list.map(item => ({
          id: item.id,
          titre: item.titre ?? "",
          description: item.description ?? "",
          image_url: item.image_url ?? null,
          alt: item.alt ?? (item.titre ?? "Logo"),
        }));
      } catch (error) {
        console.error("[ClientLogoComponent] loadData error:", error);
        this.partnerTitle = { id: null, titre: "", description: "" };
        this.logoList = [];
      } finally {
        this.loading = false;
      }
    },

    // Admin actions
    editLogo() {
      this.$emit("edit", {
        partnerTitle: this.partnerTitle,
        logoList: this.logoList,
      });
    },
    addLogo() {
      this.$emit("add");
    },
  },
  mounted() {
    this.loadData(this.getLangue);
  },
};
</script>

<style scoped>
/* Marquee infinit : pause au survol, réduit si prefers-reduced-motion */
.marquee {
  animation: marquee var(--marquee-duration, 30s) linear infinite;
}
.group:hover .marquee {
  animation-play-state: paused;
}
@keyframes marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); } /* car on a dupliqué la liste */
}
/* Accessibilité mouvement */
@media (prefers-reduced-motion: reduce) {
  .marquee { animation-duration: 0.001s; }
  .group:hover .marquee { animation-play-state: running; }
}

/* Ombres douces cohérentes au design */
.shadow-soft { box-shadow: 0 8px 24px rgba(16, 24, 40, 0.08); }
.shadow-card { box-shadow: 0 20px 60px -30px rgba(30, 64, 175, .22); }
</style>