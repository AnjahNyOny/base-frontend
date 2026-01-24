<template>
  <section class="relative py-16 sm:py-24 bg-white overflow-hidden border-t border-slate-100">
    
    <div class="absolute inset-0 pointer-events-none opacity-[0.02]" 
         style="background-image: radial-gradient(#000 1px, transparent 1px); background-size: 24px 24px;">
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      
      <div v-if="isEditMode" class="absolute top-4 right-4 z-20">
        <button @click="editLogo"
          class="flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 rounded-lg hover:text-brand-600 transition-colors shadow-sm">
          <i class="fas fa-pen-to-square"></i> {{ getLangue === 'en' ? 'Edit' : 'Éditer' }}
        </button>
      </div>

      <header class="mb-12 sm:mb-16 max-w-2xl mx-auto">
        <h2 class="text-lg font-bold text-slate-500 uppercase tracking-widest mb-4">
          {{ partnerTitle?.titre || (getLangue === 'en' ? 'Trusted by industry leaders' : 'Ils nous font confiance') }}
        </h2>
        
        <p v-if="partnerTitle?.description" class="text-slate-400 text-sm sm:text-base">
          {{ partnerTitle.description }}
        </p>
      </header>

      <div v-if="loading" class="flex justify-center gap-8 opacity-50 grayscale animate-pulse py-8">
        <div v-for="i in 5" :key="i" class="h-10 w-32 bg-slate-200 rounded"></div>
      </div>

      <template v-else>
        <div v-if="logoList.length" class="relative w-full mask-gradient">
          
          <div class="flex overflow-hidden group">
            <div class="flex gap-12 sm:gap-16 items-center animate-scroll whitespace-nowrap py-4 px-4"
                 :style="{ animationDuration: marqueeDuration }">
              
              <div v-for="(logo, idx) in logoList" :key="'orig-' + idx" 
                   class="relative shrink-0 flex items-center justify-center grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-pointer">
                <img :src="logo.image_url || placeholder" 
                     :alt="logo.alt || logo.titre || 'Logo Partenaire'"
                     class="h-8 sm:h-10 w-auto object-contain max-w-[140px]" 
                     loading="lazy" />
              </div>

              <div v-for="(logo, idx) in logoList" :key="'dup-' + idx" 
                   class="relative shrink-0 flex items-center justify-center grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-pointer">
                <img :src="logo.image_url || placeholder" 
                     :alt="logo.alt || logo.titre || 'Logo Partenaire'"
                     class="h-8 sm:h-10 w-auto object-contain max-w-[140px]" 
                     loading="lazy" />
              </div>
              
              <div v-if="logoList.length < 10" v-for="(logo, idx) in logoList" :key="'trip-' + idx" 
                   class="relative shrink-0 flex items-center justify-center grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-pointer">
                <img :src="logo.image_url || placeholder" 
                     :alt="logo.alt || logo.titre || 'Logo Partenaire'"
                     class="h-8 sm:h-10 w-auto object-contain max-w-[140px]" 
                     loading="lazy" />
              </div>

            </div>
          </div>

          <div class="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-white to-transparent pointer-events-none z-10"></div>
          <div class="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-white to-transparent pointer-events-none z-10"></div>
        
        </div>

        <div v-if="!logoList.length" class="py-10 border border-dashed border-slate-200 rounded-xl bg-slate-50">
           <p class="text-slate-400 text-sm">{{ getLangue === 'en' ? 'No partners yet.' : 'Aucun partenaire pour le moment.' }}</p>
        </div>
      </template>

    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE
import axios from "axios";
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";

export default {
  name: "ClientLogoComponent",
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "portfolio" },
    marqueeSpeed: { type: Number, default: 40 }, // Un peu plus rapide par défaut
  },
  data() {
    return {
      loading: false,
      partnerTitle: null,
      logoList: [],
      placeholder: "https://placehold.co/320x120?text=Logo",
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    marqueeDuration() {
      // Calculer la durée pour que la vitesse soit constante peu importe le nombre de logos
      // Plus il y a de logos, plus le cycle doit être long pour garder la même vitesse en px/s
      const logoCount = this.logoList.length;
      if (!logoCount) return '0s';
      
      // Estimation de la largeur moyenne d'un item (logo + gap)
      const itemWidth = 200; 
      const totalWidth = logoCount * itemWidth;
      
      // Durée = Distance / Vitesse
      const duration = totalWidth / this.marqueeSpeed;
      
      return `${Math.max(10, duration)}s`;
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

      const resolved = await fetchPageIdByCode(this.pageCode || "portfolio", lang || "fr");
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

        const { data } = await http.get("client-logo", {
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
/* Animation infinie fluide */
@keyframes scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-100%); } /* Va jusqu'à -100% du premier groupe */
}

.animate-scroll {
  /* Pour que l'animation boucle parfaitement, il faut que 'to' corresponde exactement au début du duplicata */
  /* Ici, on simplifie : on anime le conteneur flex qui contient Origine + Duplicata */
  /* Mais attention : translateX(-50%) suppose que Origine et Duplicata font exactement la même taille */
  animation: scroll linear infinite;
}

/* Pause au survol pour pouvoir cliquer/voir un logo */
.group:hover .animate-scroll {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .animate-scroll {
    animation: none;
    overflow-x: auto; /* Fallback scroll manuel */
  }
}
</style>