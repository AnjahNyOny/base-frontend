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
        <!--
        <button
          @click="addWhyChooseUs"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-white bg-brand-600 rounded-full hover:bg-brand-700 transition"
        >
          <i class="fas fa-plus text-sm"></i>
          {{ t('add') }}
        </button>
        -->
      </div>

      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12">
        <!-- <span
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-brand-50 text-brand-700 ring-1 ring-brand-200/70"
        >
          <i class="fa-solid fa-thumbs-up"></i>
          {{ t('kicker') }}
        </span> -->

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

          <article class="p-6 sm:p-7 text-center" aria-labelledby="wcu-ttl-{{reason.id || index}}">
            <!-- Icon / image -->
            <div class="relative mx-auto">
              <div
                class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 ring-1 ring-brand-100 shadow-sm"
                aria-hidden="true"
              >
                <img
                  v-if="reason.image_url"
                  :src="reason.image_url"
                  :alt="reason.alt || reason.titre || 'Icône'"
                  class="h-7 w-7 object-contain"
                  loading="lazy"
                  width="28" height="28"
                  decoding="async"
                />
                <i v-else class="fas fa-star text-brand-600 text-xl"></i>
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

          <!-- Accent bottom -->
          <!-- <span
            class="pointer-events-none absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-500 to-brand-400 transform scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-out"
          ></span> -->
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";
import http from "@/api/http";

const API = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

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
      _aborter: null, // annulation si on change de langue vite
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    i18n() {
      const en = {
        kicker: "Why choose us",
        title: "Why choose us?",
        loading: "Loading…",
        empty: "No items to display.",
        edit: "Edit",
        add: "Add",
      };
      const fr = {
        kicker: "Pourquoi nous",
        title: "Pourquoi nous choisir ?",
        loading: "Chargement…",
        empty: "Aucun élément à afficher.",
        edit: "Éditer",
        add: "Ajouter",
      };
      return this.getLangue === "en" ? en : fr;
    },
  },
  watch: {
    getLangue(newLang) {
      this.fetchWhyChooseUs(newLang);
    },
  },
  methods: {
    t(k) { return this.i18n[k] ?? k; },

    async fetchWhyChooseUs(lang) {
      // annule la requête précédente si existante
      if (this._aborter) { try { this._aborter.abort(); } catch {} }
      this._aborter = new AbortController();

      this.loading = true;
      this.errorMsg = "";
      try {
        const url = `${API}/api/why-choose-us?langue=${encodeURIComponent(lang)}`;
        const { data } = await http.get("why-choose-us", { signal: this._aborter.signal });

        // API: { title, list, images }
        const title = data?.title || {};
        const list = Array.isArray(data?.list) ? data.list : [];
        const images = Array.isArray(data?.images) ? data.images : [];

        // index images by contenu_id
        const imgByContenuId = images.reduce((acc, img) => {
          if (img?.contenu_id != null) acc[img.contenu_id] = img;
          return acc;
        }, {});

        // merge image_url/alt
        const mergedList = list.map((item) => {
          const img = imgByContenuId[item.id];
          return {
            ...item,
            image_url: img?.image_url || item.image_url || null,
            alt: img?.alt || item.alt || (item.titre ?? "Icône"),
          };
        });

        this.whyChooseUsTitle = {
          id: title?.id ?? null,
          titre: title?.titre ?? "",
          description: title?.description ?? "",
        };
        this.whyChooseUsList = mergedList;
      } catch (err) {
        if (err?.name === "CanceledError" || err?.message === "canceled") return;
        console.error("[WhyChooseUs] fetch error:", err);
        this.errorMsg =
          this.getLangue === "en"
            ? "Unable to load this section."
            : "Impossible de charger cette section.";
        this.whyChooseUsTitle = { titre: "", description: "" };
        this.whyChooseUsList = [];
      } finally {
        this.loading = false;
      }
    },

    // Admin
    editWhyChooseUs() {
      this.$emit("edit", {
        whyChooseUsTitle: this.whyChooseUsTitle,
        whyChooseUsList: this.whyChooseUsList,
      });
    },
    addWhyChooseUs() {
      this.$emit("add");
    },
  },
  mounted() {
    this.fetchWhyChooseUs(this.getLangue || "fr");
  },
  beforeUnmount() {
    if (this._aborter) { try { this._aborter.abort(); } catch {} }
  },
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

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>