<template>
  <section class="relative py-20 sm:py-28 bg-slate-50 overflow-hidden">
    
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.8)_0%,rgba(248,250,252,1)_100%)] pointer-events-none"></div>
    <div class="absolute top-0 left-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-0 right-1/4 w-80 h-80 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
      
      <div class="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <!-- <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600 shadow-sm mb-6">
          <i class="fa-solid fa-heart text-red-500"></i>
          <span>{{ badgeText }}</span>
        </div> -->

        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
          {{ headerTitle }}
        </h2>

        <p class="text-lg sm:text-xl text-slate-600 leading-relaxed">
          {{ headerDescription }}
        </p>
      </div>

      <div v-if="isEditMode" class="flex items-center justify-center gap-4 mb-12">
        <button
          @click="$emit('edit', { temoignageTitle: temoignage_title })"
          class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-full hover:bg-slate-50 hover:text-blue-600 transition-all shadow-sm"
        >
          <i class="fas fa-pen-to-square"></i>
          <span>Éditer le titre</span>
        </button>

        <button 
          @click="fetchTemoignages(getLangue)" 
          :disabled="loading" 
          class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-slate-900 rounded-full hover:bg-slate-800 transition-all shadow-md disabled:opacity-50"
        >
          <i v-if="!loading" class="fas fa-rotate-right"></i>
          <i v-else class="fas fa-spinner animate-spin"></i>
          <span>Rafraîchir</span>
        </button>
      </div>

      <div v-if="temoignages.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        <article 
          v-for="t in temoignages" 
          :key="t.id" 
          class="group relative flex flex-col bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)] border border-slate-100 transition-all duration-300 hover:-translate-y-1"
        >
          <i class="fa-solid fa-quote-left absolute top-6 left-6 text-6xl text-blue-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></i>

          <!-- <div class="flex text-amber-400 text-sm mb-6 relative z-10">
            <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
          </div> -->

          <div class="relative flex-1 mb-8 z-10">
            <p 
              class="text-lg text-slate-700 font-medium leading-relaxed italic"
              :class="[
                isExpanded(t.id) || !shouldShowToggle(t.message) ? '' : 'line-clamp-4'
              ]"
            >
              "{{ t.message }}"
            </p>
            
            <button 
              v-if="shouldShowToggle(t.message)" 
              @click="toggleExpand(t.id)" 
              class="mt-2 text-sm font-bold text-blue-600 hover:text-blue-700 focus:outline-none flex items-center gap-1"
            >
              <span>{{ isExpanded(t.id) ? (getLangue === 'en' ? 'Show less' : 'Réduire') : (getLangue === 'en' ? 'Read more' : 'Lire la suite') }}</span>
              <i :class="isExpanded(t.id) ? 'fa-chevron-up' : 'fa-chevron-down'" class="fa-solid text-[10px]"></i>
            </button>
          </div>

          <div class="mt-auto flex items-center gap-4 pt-6 border-t border-slate-50 relative z-10">
            <div 
              class="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-sm bg-gradient-to-br from-blue-600 to-indigo-600 shadow-md ring-4 ring-white"
              :aria-label="'Avatar ' + (t.nom || 'Client')"
            >
              {{ initials(t.nom) }}
            </div>

            <div class="flex-1 min-w-0">
              <h3 class="text-base font-bold text-slate-900 truncate">
                {{ t.nom || "Client Partenaire" }}
              </h3>
              <p v-if="t.email" class="text-xs text-slate-500 truncate font-medium">
                {{ t.email }}
              </p>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="text-center py-24 bg-white rounded-[2rem] border border-dashed border-slate-200">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 text-slate-400 mb-4">
          <i class="fa-regular fa-comments text-2xl"></i>
        </div>
        <p class="text-slate-500 text-lg">
          {{ getLangue === 'en' ? 'No testimonials yet.' : 'Aucun témoignage disponible pour le moment.' }}
        </p>
      </div>

      <div class="mt-16 sm:mt-24 text-center">
        <button 
          @click="openChildModal" 
          :aria-pressed="isModalOpen" 
          class="relative group inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-white bg-slate-900 hover:bg-blue-600 shadow-xl hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-blue-200"
        >
          <span>{{ ctaText }}</span>
          <i class="fas fa-paper-plane group-hover:translate-x-1 transition-transform"></i>
        </button>
        <p class="mt-4 text-sm text-slate-500">
          {{ getLangue === 'en' ? 'Your feedback matters to us.' : 'Votre avis compte beaucoup pour nous.' }}
        </p>
      </div>

      <AddTemoignage ref="addModal" :langue="getLangue" @submitted="onSubmitted" />
    </div>
  </section>
</template>

<script>
// Le script reste STRICTEMENT identique
import axios from "axios";
import { mapGetters } from "vuex";
import { useToast } from "vue-toastification";
import AddTemoignage from "@/components/Visitor_Component/Shared/AddTemoignage.vue";
import http from "@/api/http";

export default {
  name: "TemoignageComponent",
  components: { AddTemoignage },
  props: { isEditMode: { type: Boolean, default: false } },
  data() {
    return {
      temoignages: [],
      temoignage_title: null,
      ui: {},
      loading: false,
      errorMsg: "",
      toast: useToast(),
      isModalOpen: false,
      expandedIds: new Set(),
      expanded: {}, // { [id]: true|false }
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    badgeText() {
      return this.ui?.badge || (this.getLangue === "en" ? "Testimonials" : "Témoignages");
    },
    headerTitle() {
      return (
        this.temoignage_title?.titre ||
        this.ui?.title ||
        (this.getLangue === "en" ? "What our clients say" : "Ce que disent nos clients")
      );
    },
    headerDescription() {
      return (
        this.temoignage_title?.description ||
        this.ui?.subtitle ||
        (this.getLangue === "en" ? "Trusted by professionals worldwide." : "Ils nous ont fait confiance, voici leur retour.")
      );
    },
    ctaText() {
      return this.ui?.cta_label || (this.getLangue === "en" ? "Leave a review" : "Laisser un avis");
    },
  },
  watch: {
    getLangue(lang) {
      this.fetchTemoignages(lang);
    },
    isEditMode: {
      immediate: true,
      handler() {
        this.fetchTemoignages(this.getLangue);
      },
    },
  },
  methods: {
    initials(name = "") {
      const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
      const a = parts[0]?.[0] || "";
      const b = parts[1]?.[0] || "";
      return (a + b || "?").toUpperCase();
    },
    shouldShowToggle(msg) {
      return String(msg || "").length > 180; // Un peu plus court pour déclencher le "Lire la suite"
    },
    // Gestion hybride (compatibilité ancien/nouveau code)
    isExpanded(id) {
      return !!this.expanded[id];
    },
    toggleExpand(id) {
      this.expanded = { ...this.expanded, [id]: !this.expanded[id] };
    },
    async fetchTemoignages(lang) {
      this.loading = true;
      this.errorMsg = "";
      try {
        try {
          const { data: uiData } = await http.get(
            "temoignage-ui",
            { params: { langue: lang } } 
          );
          this.ui = uiData?.ui || {};
        } catch {
          this.ui = {};
        }

        try {
          const { data: titleData } = await http.get(
            "temoignage-title",
            { params: { langue: lang } }
          );
          this.temoignage_title = titleData?.singleContenu || null;
        } catch (_) {
          this.temoignage_title = null;
        }

        const { data } = await http.get(
          "temoignages/approuves"
        );
        this.temoignages = Array.isArray(data?.temoignages) ? data.temoignages : [];
      } catch (e) {
        console.error(e);
        this.errorMsg = "Impossible de charger les témoignages.";
        this.temoignages = [];
      } finally {
        this.loading = false;
      }
    },
    openChildModal() {
      this.isModalOpen = true;
      this.$refs.addModal?.open && this.$refs.addModal.open(() => {
        this.isModalOpen = false;
      });
    },
    onSubmitted() {
      this.toast.success("Merci pour votre témoignage !");
      this.fetchTemoignages(this.getLangue);
    },
  },
  mounted() {
    this.fetchTemoignages(this.getLangue);
  },
};
</script>

<style scoped>
/* Fallback classique pour line-clamp si Tailwind plugin n'est pas actif */
.line-clamp-4 {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transition-transform,
  .animate-spin {
    transition: none !important;
    animation: none !important;
  }
}
</style>