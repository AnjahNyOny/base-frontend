<template>
  <HighHeader />

  <main class="min-h-[70vh] bg-gradient-to-b from-white to-ink-50/40">
    <!-- Header / breadcrumb -->
    <section class="border-b border-gray-100 bg-white/80 backdrop-blur">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <!-- Breadcrumb (scrollable on mobile) -->
        <nav class="text-sm text-ink-500" aria-label="Breadcrumb">
          <ol class="flex items-center gap-2 overflow-x-auto whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
            <li>
              <RouterLink :to="homeHref" class="hover:text-ink-700">
                {{ isEn ? 'Home' : 'Accueil' }}
              </RouterLink>
            </li>
            <li aria-hidden="true" class="text-ink-300">/</li>
            <li>
              <RouterLink :to="servicesHref" class="hover:text-ink-700">
                {{ isEn ? 'Services' : 'Services' }}
              </RouterLink>
            </li>
            <li aria-hidden="true" class="text-ink-300">/</li>
            <li class="text-ink-700 font-medium">
              #{{ decodedTag }}
            </li>
          </ol>
        </nav>

        <!-- Header row -->
        <div class="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
          <!-- Icon -->
          <span
            class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fa-solid fa-hashtag"></i>
          </span>

          <!-- Title -->
          <div class="min-w-0">
            <h1 class="text-2xl sm:text-3xl font-bold text-ink-900">
              {{ titleText }}
            </h1>
            <p class="text-ink-500 mt-1">
              {{ subtitleText }}
            </p>
          </div>

          <!-- Controls (desktop) -->
          <div class="sm:ml-auto">
            <div class="hidden md:flex items-center gap-2">
              <!-- TRI -->
              <button
                @click="setSort('recent')"
                :class="[
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium',
                  sort === 'recent'
                    ? 'bg-ink-900 text-white'
                    : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                ]">
                <i class="fa-solid fa-clock"></i>
                {{ i18n('recent') }}
              </button>
              <button
                @click="setSort('alpha')"
                :class="[
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium',
                  sort === 'alpha'
                    ? 'bg-ink-900 text-white'
                    : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                ]">
                <i class="fa-solid fa-arrow-down-a-z"></i>
                A–Z
              </button>

              <!-- separateur -->
              <span class="hidden sm:inline-block h-6 w-px bg-ink-200 mx-1"></span>

              <!-- Popular filter (glassy) -->
              <div class="inline-flex rounded-full bg-white/70 backdrop-blur px-1 py-1 ring-1 ring-ink-200 shadow-sm">
                <button
                  @click="setPopular(false)"
                  :class="[
                    'px-3 py-1.5 text-sm rounded-full transition',
                    !popularOnly ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-100'
                  ]">
                  {{ i18n('all') }}
                </button>
                <button
                  @click="setPopular(true)"
                  :class="[
                    'px-3 py-1.5 text-sm rounded-full transition inline-flex items-center gap-1.5',
                    popularOnly ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-100'
                  ]">
                  <i class="fa-solid fa-star"></i>
                  {{ i18n('popular') }}
                </button>
              </div>
            </div>

            <!-- Controls (mobile: horizontal pills) -->
            <div class="md:hidden -mx-4 mt-3">
              <div class="flex items-center gap-2 overflow-x-auto whitespace-nowrap px-4 pb-1">
                <button
                  @click="setSort('recent')"
                  :class="[
                    'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium',
                    sort === 'recent'
                      ? 'bg-ink-900 text-white'
                      : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                  ]">
                  <i class="fa-solid fa-clock"></i>
                  {{ i18n('recent') }}
                </button>
                <button
                  @click="setSort('alpha')"
                  :class="[
                    'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium',
                    sort === 'alpha'
                      ? 'bg-ink-900 text-white'
                      : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                  ]">
                  <i class="fa-solid fa-arrow-down-a-z"></i>
                  A–Z
                </button>

                <span aria-hidden="true" class="h-5 w-px bg-ink-200"></span>

                <div class="inline-flex rounded-full bg-white/70 backdrop-blur px-1 py-1 ring-1 ring-ink-200 shadow-sm">
                  <button
                    @click="setPopular(false)"
                    :class="[
                      'px-3 py-1.5 text-xs rounded-full transition',
                      !popularOnly ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-100'
                    ]">
                    {{ i18n('all') }}
                  </button>
                  <button
                    @click="setPopular(true)"
                    :class="[
                      'px-3 py-1.5 text-xs rounded-full transition inline-flex items-center gap-1.5',
                      popularOnly ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-100'
                    ]">
                    <i class="fa-solid fa-star text-[10px]"></i>
                    {{ i18n('popular') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Résumé résultats + chip filtre actif -->
        <div v-if="!loading" class="mt-3 flex flex-wrap items-center gap-3">
          <div class="text-sm text-ink-500">
            <template v-if="paging.total > 0">
              {{ i18n('showing') }}
              <strong>{{ offset + 1 }}</strong>–<strong>{{ Math.min(offset + items.length, paging.total) }}</strong>
              {{ i18n('of') }} <strong>{{ paging.total }}</strong>
            </template>
          </div>
          <span
            v-if="popularOnly"
            class="inline-flex items-center gap-1.5 rounded-full bg-white/70 backdrop-blur px-2.5 py-1 text-[12px] text-ink-700 ring-1 ring-ink-200 shadow-sm">
            <i class="fa-solid fa-star"></i>
            {{ isEn ? 'Popular only' : 'Populaires uniquement' }}
          </span>
        </div>
      </div>
    </section>

    <!-- Content -->
    <section class="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <!-- Erreur -->
      <div v-if="error" class="rounded-xl border border-red-200 bg-red-50 text-red-700 p-4 mb-6">
        <i class="fa-solid fa-triangle-exclamation mr-2"></i>
        {{ error }}
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div class="h-40 rounded-xl bg-ink-100 animate-pulse"></div>
          <div class="mt-4 h-4 w-2/3 bg-ink-100 rounded animate-pulse"></div>
          <div class="mt-2 h-3 w-4/5 bg-ink-100 rounded animate-pulse"></div>
        </div>
      </div>

      <!-- Empty -->
      <div v-else-if="!items.length" class="text-center py-16">
        <div class="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-500">
          <i class="fa-regular fa-face-rolling-eyes text-xl"></i>
        </div>
        <h3 class="mt-4 text-lg font-semibold text-ink-800">
          {{ i18n('emptyTitle') }}
        </h3>
        <p class="text-ink-500 mt-1">
          {{ i18n('emptyDesc') }}
        </p>
        <RouterLink
          :to="servicesHref"
          class="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">
          <i class="fa-solid fa-arrow-left"></i>
          {{ i18n('backToServices') }}
        </RouterLink>
      </div>

      <!-- Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        <article
          v-for="svc in items"
          :key="svc.id"
          class="group rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
          <div class="relative h-44 bg-ink-100">
            <img
              v-if="svc.image_url"
              :src="resolveMedia(svc.image_url)"
              :alt="svc.alt || svc.titre"
              class="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
              loading="lazy" />
            <div v-else-if="svc.icon_alt" class="absolute inset-0 flex items-center justify-center text-brand-600">
              <span class="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 ring-1 ring-brand-100">
                <i :class="svc.icon_alt.replace(/^icon:/, '')"></i>
              </span>
            </div>
            <div class="absolute left-3 top-3">
              <span
                class="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1 text-[11px] font-medium text-ink-700 ring-1 ring-ink-200 shadow-sm">
                <i class="fa-solid fa-tag text-ink-500"></i> #{{ decodedTag }}
              </span>
            </div>
          </div>

          <div class="p-4">
            <div class="flex items-start flex-wrap gap-2">
              <h3 class="text-ink-900 font-semibold leading-snug line-clamp-2">
                {{ svc.titre }}
              </h3>
              <span
                v-if="includeDraft && String(svc.status).toLowerCase() === 'draft'"
                class="ml-auto inline-flex items-center rounded-full bg-white/70 backdrop-blur px-2 py-0.5 text-[11px] font-medium text-ink-700 ring-1 ring-ink-200">
                <i class="fa-regular fa-file-lines mr-1"></i> {{ isEn ? 'Draft' : 'Brouillon' }}
              </span>
            </div>

            <p class="mt-2 text-ink-600 text-sm leading-relaxed line-clamp-3">
              {{ svc.excerpt || svc.description }}
            </p>

            <div class="mt-4 flex items-center justify-between">
              <RouterLink :to="detailHref(svc.slug)" class="inline-flex items-center gap-2 text-brand-700 hover:text-brand-800 font-medium">
                {{ i18n('learnMore') }}
                <i class="fa-solid fa-arrow-right-long"></i>
              </RouterLink>

              <time v-if="svc.date_publication" class="text-[11px] text-ink-400">
                {{ formatDate(svc.date_publication) }}
              </time>
            </div>
          </div>
        </article>
      </div>

      <!-- Pagination -->
      <div v-if="paging.total > limit" class="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-6 sm:items-center sm:justify-between">
        <p class="text-sm text-ink-600">
          {{ i18n('showing') }}
          <strong>{{ offset + 1 }}</strong>–<strong>{{ Math.min(offset + items.length, paging.total) }}</strong>
          {{ i18n('of') }} <strong>{{ paging.total }}</strong>
        </p>

        <div class="flex items-center gap-2">
          <button
            @click="prevPage"
            :disabled="offset === 0 || loading"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-ink-100 text-ink-700 hover:bg-ink-200 disabled:opacity-50">
            <i class="fa-solid fa-chevron-left"></i>
            {{ i18n('prev') }}
          </button>
          <button
            @click="nextPage"
            :disabled="offset + limit >= paging.total || loading"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-ink-900 text-white disabled:opacity-50">
            {{ i18n('next') }}
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>
  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
import http from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

const API_BASE = String(process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");
const UPLOADS_ORIGIN = String(process.env.VUE_APP_UPLOADS_ORIGIN || API_BASE).replace(/\/+$/, "");

export default {
  name: "ServiceByTagView",
  components: { HighHeader, FooterComponent, BackToTop },
  data() {
    return {
      pageId: null,
      pageCode: "home",
      lang: (this.$route.params.langue || "fr").toLowerCase(),
      tag: this.$route.params.tag,

      items: [],
      paging: { total: 0, limit: 12, offset: 0 },
      limit: 12,
      offset: 0,
      sort: "recent", // "recent" | "alpha"
      popularOnly: String(this.$route?.query?.popular || '') === '1',

      loading: false,
      error: null,
    };
  },
  computed: {
    isEn() {
      return this.lang === "en";
    },
    decodedTag() {
      try { return decodeURIComponent(this.tag || ""); } catch { return this.tag || ""; }
    },
    titleText() {
      return this.isEn
        ? `Services tagged #${this.decodedTag}`
        : `Services avec le tag #${this.decodedTag}`;
    },
    subtitleText() {
      return this.isEn
        ? "Explore services related to this topic."
        : "Explorez les services liés à ce sujet.";
    },
    homeHref() {
      return { name: "home", params: { langue: this.lang } };
    },
    servicesHref() {
      return { name: "home", params: { langue: this.lang }, hash: "#services" };
    },
    includeDraft() {
      const byQuery = String(this.$route?.query?.preview || '') === '1';
      const byEditMode = this.$store?.getters?.isEditMode === true;
      return byQuery || byEditMode;
    },
  },
  watch: {
    "$route.params.tag"(val) {
      this.tag = val;
      this.offset = 0;
      this.fetchData();
    },
    "$route.params.langue"(val) {
      this.lang = (val || "fr").toLowerCase();
      this.resolvePageId().then(this.fetchData);
    },
    "$route.query.popular"(v) {
      this.popularOnly = String(v) === '1';
    },
    sort() {
      this.offset = 0;
      this.fetchData();
    },
    includeDraft() {
      this.offset = 0;
      this.fetchData();
    },
    popularOnly() {
      this.offset = 0;
      const q = { ...this.$route.query };
      if (this.popularOnly) q.popular = '1'; else delete q.popular;
      this.$router.replace({ query: q }).catch(() => {});
      this.fetchData();
    },
  },
  async mounted() {
    await this.resolvePageId();
    await this.fetchData();
  },
  methods: {
    setPopular(bool) {
      if (this.popularOnly !== !!bool) this.popularOnly = !!bool;
    },
    resolveMedia(url) {
      if (!url) return "";
      if (/^\/uploads\//i.test(url)) return `${UPLOADS_ORIGIN}${url}`;
      if (/^https?:\/\//i.test(url)) return url;
      return `${API_BASE}/${String(url).replace(/^\/+/, "")}`;
    },
    async resolvePageId() {
      const qPid = Number(this.$route.query.pid);
      if (Number.isFinite(qPid) && qPid > 0) {
        this.pageId = qPid;
        return qPid;
      }
      const out = await fetchPageIdByCode(this.pageCode, this.lang);
      this.pageId = Number(typeof out === "number" ? out : (out?.page_id ?? out?.id ?? NaN));
      return this.pageId;
    },
    async fetchData() {
      if (!Number.isFinite(this.pageId) || !this.tag) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get("services/by-tag", {
          params: {
            page_id: this.pageId,
            tag: this.tag,
            limit: this.limit,
            offset: this.offset,
            sort: this.sort,
            includeDraft: this.includeDraft ? 1 : undefined,
            popularOnly: this.popularOnly ? 1 : undefined, // support back si dispo
          },
        });

        let rawItems = Array.isArray(data?.items) ? data.items : [];
        let usedFallback = false;

        // Fallback client si le back ne filtre pas encore
        if (this.popularOnly && rawItems.length && rawItems.some(x => 'is_popular' in x)) {
          rawItems = rawItems
            .filter(x => Number(x.is_popular) === 1)
            .sort((a, b) => {
              const ra = Number(a.popular_rank || 1e9);
              const rb = Number(b.popular_rank || 1e9);
              return ra - rb;
            });
          usedFallback = true;
        }

        this.items = rawItems.map(it => ({
          ...it,
          image_url: it.image_url ? this.resolveMedia(it.image_url) : "",
        }));

        // Ajuster le paging si fallback appliqué
        if (usedFallback) {
          this.paging = { total: rawItems.length, limit: this.limit, offset: this.offset };
        } else {
          this.paging = data?.paging || { total: rawItems.length, limit: this.limit, offset: this.offset };
        }

        const pageTitle = this.isEn
          ? `Services tagged #${this.decodedTag} • H&S Consulting inc.`
          : `Services avec le tag #${this.decodedTag} • H&S Consulting inc.`;
        document.title = pageTitle;
      } catch (e) {
        this.error = e?.response?.data?.message || e?.message || "Erreur";
        this.items = [];
        this.paging = { total: 0, limit: this.limit, offset: this.offset };
      } finally {
        this.loading = false;
      }
    },
    setSort(mode) {
      if (this.sort !== mode) this.sort = mode;
    },
    nextPage() {
      if (this.offset + this.limit >= this.paging.total) return;
      this.offset += this.limit;
      this.fetchData();
    },
    prevPage() {
      if (this.offset === 0) return;
      this.offset = Math.max(0, this.offset - this.limit);
      this.fetchData();
    },
    detailHref(slug) {
      return `/${this.lang}/services/${slug}`;
    },
    formatDate(iso) {
      try {
        const d = new Date(iso);
        return new Intl.DateTimeFormat(this.isEn ? "en-US" : "fr-FR", {
          year: "numeric",
          month: "short",
          day: "2-digit",
        }).format(d);
      } catch {
        return "";
      }
    },
    i18n(key) {
      const fr = {
        recent: "Plus récents",
        all: "Tous",
        popular: "Populaires",
        emptyTitle: "Aucun service pour ce tag",
        emptyDesc: "Essayez un autre tag ou parcourez nos services.",
        backToServices: "Retour aux services",
        learnMore: "En savoir plus",
        showing: "Affichage",
        of: "sur",
        prev: "Précédent",
        next: "Suivant",
      };
      const en = {
        recent: "Most recent",
        all: "All",
        popular: "Popular",
        emptyTitle: "No services for this tag",
        emptyDesc: "Try another tag or browse services.",
        backToServices: "Back to services",
        learnMore: "Learn more",
        showing: "Showing",
        of: "of",
        prev: "Previous",
        next: "Next",
      };
      return (this.isEn ? en : fr)[key] || key;
    },
  },
};
</script>
