<template>
  <!-- FULL-BLEED WRAPPER : on “mange” les padding du parent -->
  <section class="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-20 overflow-hidden">
    <!-- Fond full-bleed (dégradé très léger) -->
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(59,130,246,0.06),transparent_60%)]"
      aria-hidden="true"></div>

    <div class="relative max-w-7xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-12">
        <!-- <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
          <i class="fa-solid fa-comment-dots"></i>
          {{ badgeText }}
        </span> -->

        <h2 class="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight
                 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent">
          {{ headerTitle }}
        </h2>

        <p class="mt-3 text-slate-600 text-base sm:text-lg">
          {{ headerDescription }}
        </p>
      </div>

      <!-- Actions admin -->
      <div v-if="isEditMode" class="flex items-center justify-center gap-3 mb-8">
<button
  @click="$emit('edit', { temoignageTitle: temoignage_title })"
  class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
         text-slate-800 bg-white border border-slate-200 rounded-full hover:bg-slate-50 shadow-sm transition">
  <i class="fas fa-pen-to-square text-sm"></i>
  Éditer
</button>

        <button @click="fetchTemoignages(getLangue)" :disabled="loading" class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-white bg-blue-600 rounded-full hover:bg-blue-700 transition
                 disabled:opacity-60 disabled:cursor-not-allowed">
          <i v-if="!loading" class="fas fa-rotate-right text-sm"></i>
          <i v-else class="fas fa-spinner animate-spin text-sm"></i>
          Rafraîchir
        </button>
      </div>

      <!-- Grid -->
      <div v-if="temoignages.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <article v-for="t in temoignages" :key="t.id" class="group relative h-full rounded-2xl border border-slate-100/80 bg-white/80 backdrop-blur-sm
                 shadow-[0_10px_30px_-18px_rgba(0,0,0,.25)] hover:shadow-[0_16px_46px_-18px_rgba(47,111,255,.35)]
                 transition-all overflow-hidden">
          <!-- Top gradient stripe -->
          <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500"></div>

          <!-- Quote bg big icon -->
          <i class="fa-solid fa-quote-right absolute -right-3 -top-2 text-[80px]
                   text-blue-600/10 group-hover:text-blue-600/15 transition" aria-hidden="true"></i>

          <div class="p-6 flex flex-col h-full">
            <!-- Header (avatar + nom + email) -->
            <div class="flex items-start gap-4 mb-4">
              <div class="relative h-12 w-12 rounded-full grid place-items-center text-white font-bold
                       bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm select-none"
                :aria-label="'Avatar ' + (t.nom || 'Client')">
                <span class="absolute inset-0 rounded-full ring-2 ring-white/70"></span>
                <span class="relative">{{ initials(t.nom) }}</span>
              </div>

              <div class="min-w-0 flex-1">
                <h3 class="text-base sm:text-lg font-semibold text-slate-900 truncate">
                  {{ t.nom || "Client anonyme" }}
                </h3>
                <p v-if="t.email" class="text-xs text-slate-500 truncate">
                  {{ t.email }}
                </p>
              </div>
            </div>

            <!-- Message : lisible (pas d’italique), clamp + Voir plus -->
            <!-- Message -->
            <div class="relative flex-1 text-slate-800 leading-relaxed">
              <p :class="[
                'transition-all italic',
                isExpanded(t.id) || !shouldShowToggle(t.message)
                  ? 'line-clamp-none'
                  : 'line-clamp-5'
              ]">
                “{{ t.message }}”
              </p>

              <!-- Dégradé uniquement quand clamp actif -->
              <div v-if="!isExpanded(t.id) && shouldShowToggle(t.message)" class="pointer-events-none absolute bottom-0 left-0 right-0 h-10
           bg-gradient-to-t from-white to-transparent"></div>
            </div>

            <!-- Bouton Voir plus / Voir moins -->
            <!-- <button v-if="shouldShowToggle(t.message)" @click="toggleExpand(t.id)"
              class="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700">
              {{ isExpanded(t.id)
                ? (getLangue === 'en' ? 'Show less' : 'Voir moins')
                : (getLangue === 'en' ? 'Show more' : 'Voir plus') }}
            </button> -->

            <!-- Footer carte : on retire le libellé “TÉMOIGNAGE”, on garde juste l’action -->
            <div class="mt-5 flex items-center justify-end">
              <button v-if="shouldShowToggle(t.message)" @click="toggleExpand(t.id)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold
                       text-blue-700 bg-blue-50 hover:bg-blue-100 transition" :aria-expanded="isExpanded(t.id)">
                <span>{{ isExpanded(t.id) ? 'Voir moins' : 'Voir plus' }}</span>
                <i :class="['fa-solid', isExpanded(t.id) ? 'fa-chevron-up' : 'fa-chevron-down']"
                  class="text-[10px]"></i>
              </button>
            </div>
          </div>
        </article>
      </div>

      <!-- Vide -->
      <p v-else class="text-center text-slate-500 mt-12">
        Aucun témoignage disponible pour le moment.
      </p>

      <!-- CTA -->
      <div class="flex justify-center mt-12">
        <button @click="openChildModal" :aria-pressed="isModalOpen" class="relative inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full font-semibold
                 text-white bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300
                 transition-all duration-200">
          <i class="fas fa-comment-dots"></i>
          <span>{{ ctaText }}</span>
        </button>
      </div>

      <!-- Modal d’ajout -->
      <AddTemoignage ref="addModal" :langue="getLangue" @submitted="onSubmitted" />
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";
import { useToast } from "vue-toastification";
import AddTemoignage from "@/components/Visitor_Component/Shared/AddTemoignage.vue";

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
      return this.ui?.badge || "Témoignages";
    },
    headerTitle() {
      return (
        this.temoignage_title?.titre ||
        this.ui?.title ||
        "Ce que disent nos clients"
      );
    },
    headerDescription() {
      return (
        this.temoignage_title?.description ||
        this.ui?.subtitle ||
        "Ils nous ont fait confiance, voici leur retour."
      );
    },
    ctaText() {
      return this.ui?.cta_label || (this.getLangue === "en" ? "Leave a testimonial" : "Laisser un témoignage");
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
      return String(msg || "").length > 260;
    },
    isExpanded(id) {
      return this.expandedIds.has(id);
    },
    toggleExpand(id) {
      if (this.expandedIds.has(id)) this.expandedIds.delete(id);
      else this.expandedIds.add(id);
      this.expandedIds = new Set(this.expandedIds); // trigger reactivity
    },
    async fetchTemoignages(lang) {
      this.loading = true;
      this.errorMsg = "";
      try {
        // UI (badge/title/subtitle/cta) — keep this
        try {
          const { data: uiData } = await axios.get(
            `${process.env.VUE_APP_API_BASE}/api/temoignage-ui`,
            { params: { langue: lang } } // keep langue param
          );
          this.ui = uiData?.ui || {};
        } catch {
          this.ui = {};
        }

        try {
          const { data: titleData } = await axios.get(
            `${process.env.VUE_APP_API_BASE}/api/temoignage-title`,
            { params: { langue: lang } }
          );
          this.temoignage_title = titleData?.singleContenu || null;
        } catch (_) {
          this.temoignage_title = null;
        }

        // Approved list
        const { data } = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/temoignages/approuves`
        );
        this.temoignages = Array.isArray(data?.temoignages) ? data.temoignages : [];
      } catch (e) {
        console.error(e);
        this.errorMsg = "Impossible de charger les témoignages pour le moment.";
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
    isExpanded(id) {
      return !!this.expanded[id];
    },
    toggleExpand(id) {
      this.expanded = { ...this.expanded, [id]: !this.expanded[id] };
    },
    shouldShowToggle(message) {
      const txt = (message || "").trim();
      // Heuristique simple : montrer le bouton si le texte est “long”
      return txt.length > 80;
    },
  },
  mounted() {
    this.fetchTemoignages(this.getLangue);
  },
};
</script>

<style scoped>
/* Fallback si le plugin line-clamp n’est pas activé */
.line-clamp-5 {
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>