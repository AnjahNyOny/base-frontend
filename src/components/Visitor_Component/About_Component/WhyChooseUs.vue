<template>
  <section
    :class="[
      'relative overflow-hidden',
      tone === 'soft' ? 'bg-gray-50'
        : tone === 'muted' ? 'bg-ink-50'
        : 'bg-white'
    ]"
  >
    <!-- halos doux -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0">
      <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-brand-100/70 blur-3xl"></div>
      <div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand-50/60 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button
          @click="editWhyChooseUs"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow-sm transition"
        >
          <i class="fas fa-pen-to-square text-sm"></i>
          {{ t('edit') }}
        </button>
      </div>

      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12">
        <h2
          class="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight
                 bg-gradient-to-r from-brand-700 via-brand-700 to-brand-600 bg-clip-text text-transparent"
        >
          {{ whyChooseUsTitle?.titre || t('title') }}
        </h2>

        <p v-if="whyChooseUsTitle?.description" class="mt-3 text-ink-600 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          {{ whyChooseUsTitle.description }}
        </p>

        <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-brand-300 to-transparent"></div>
      </header>

      <!-- States -->
      <div v-if="loading" class="text-center py-8 text-ink-500">
        <i class="fas fa-spinner animate-spin mr-2"></i>
        {{ t('loading') }}
      </div>
      <p v-else-if="errorMsg" class="text-center text-red-600 py-6">
        {{ errorMsg }}
      </p>
      <p v-else-if="!whyChooseUsList.length" class="text-center text-ink-500 py-6">
        {{ t('empty') }}
      </p>

      <!-- Grid -->
      <ul
        v-else
        role="list"
        class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(reason, index) in whyChooseUsList"
          :key="reason.id || index"
          class="why-card group relative rounded-3xl bg-white ring-1 ring-slate-200 focus-within:ring-brand-300
                 shadow-[0_20px_60px_-30px_rgba(30,64,175,.18)]
                 hover:shadow-[0_28px_80px_-30px_rgba(30,64,175,.28)]
                 transition-all duration-300 outline-none overflow-hidden"
          tabindex="0"
        >
          <!-- barre dégradée -->
          <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-500 via-brand-500 to-brand-600"></div>

          <article class="p-6 sm:p-7 text-center" :aria-labelledby="'wcu-ttl-'+(reason.id || index)">
            <!-- Icône uniquement -->
            <div class="relative mx-auto">
              <div
                class="mx-auto mb-4 grid place-items-center h-14 w-14 rounded-2xl
                       bg-gradient-to-br from-brand-50 to-indigo-50 text-brand-700 ring-1 ring-brand-100"
                aria-hidden="true"
              >
                <i :class="iconClassFromAlt(reason.alt)" class="text-[18px]"></i>
              </div>
              <span
                class="pointer-events-none absolute inset-0 -z-10 blur-2xl opacity-25 bg-gradient-to-br from-brand-500/30 to-brand-600/30 translate-y-2"
                aria-hidden="true"
              ></span>
            </div>

            <h3 :id="'wcu-ttl-'+(reason.id || index)" class="text-lg md:text-xl font-semibold text-ink-900">
              {{ reason.titre }}
            </h3>
            <p class="mt-2 text-ink-700 text-sm md:text-base leading-relaxed">
              {{ reason.description }}
            </p>
          </article>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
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

    // alt -> classes Font Awesome
    iconClassFromAlt(alt) {
      const def = "fa-solid fa-star";
      if (!alt || typeof alt !== "string") return def;
      const raw = alt.startsWith("icon:") ? alt.slice(5).trim() : alt.trim();
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && /^fa-/.test(parts[0]) && /^fa-/.test(parts[1])) return `${parts[0]} ${parts[1]}`;
      if (parts.length === 1 && /^fa-/.test(parts[0])) return `fa-solid ${parts[0]}`;
      return def;
    },

    async fetchWhyChooseUs(lang) {
      if (this._aborter) { try { this._aborter.abort(); } catch {} }
      this._aborter = new AbortController();

      this.loading = true;
      this.errorMsg = "";
      try {
        // IMPORTANT: on passe la langue pour récupérer le bon page_id
        const { data } = await http.get("why-choose-us", {
          params: { langue: lang || this.getLangue || "fr" },
          signal: this._aborter.signal
        });

        const title  = data?.title  || {};
        const list   = Array.isArray(data?.list) ? data.list : [];
        const images = Array.isArray(data?.images) ? data.images : [];

        // On lit UNIQUEMENT alt depuis ContenuImage (où on a stocké le token icon:…)
        const altByContenuId = images.reduce((acc, img) => {
          if (img?.contenu_id != null && img?.alt) acc[img.contenu_id] = img.alt;
          return acc;
        }, {});

        const mergedList = list.map(item => ({
          ...item,
          alt: altByContenuId[item.id] || null, // pas de fallback vers le titre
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
.why-card:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce){ .why-card:hover { transform: none; } }
.why-card { animation: fadeUp .35s ease both; }
.why-card:nth-child(1) { animation-delay: .02s; }
.why-card:nth-child(2) { animation-delay: .06s; }
.why-card:nth-child(3) { animation-delay: .10s; }
.why-card:nth-child(4) { animation-delay: .14s; }
.why-card:nth-child(5) { animation-delay: .18s; }
.why-card:nth-child(6) { animation-delay: .22s; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
</style>
