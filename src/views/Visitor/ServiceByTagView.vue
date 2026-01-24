<template>
  <HighHeader />

  <main class="min-h-screen bg-slate-50/50">
    
    <div class="fixed inset-0 pointer-events-none opacity-[0.4] z-0 mix-blend-multiply"
         style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%220.08%22/%3E%3C/svg%3E');">
    </div>

    <div class="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        <aside class="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-32 space-y-8">
          
          <RouterLink :to="servicesHref" class="group inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">
            <div class="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center group-hover:border-slate-400 transition-colors">
              <i class="fa-solid fa-arrow-left text-xs"></i>
            </div>
            <span>{{ isEn ? 'All Services' : 'Tous les services' }}</span>
          </RouterLink>

          <div>
            <div class="inline-block px-3 py-1 mb-4 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-widest border border-brand-100">
              Topic
            </div>
            <h1 class="text-5xl lg:text-6xl font-black tracking-tighter text-slate-900 mb-4 break-words">
              <span class="text-slate-300">#</span>{{ decodedTag }}
            </h1>
            <p class="text-slate-500 font-medium leading-relaxed">
              {{ subtitleText }}
            </p>
          </div>

          <hr class="border-slate-200" />

          <div class="space-y-6">
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                {{ isEn ? 'Sort by' : 'Trier par' }}
              </label>
              <div class="flex gap-2">
                <button
                  @click="setSort('recent')"
                  :class="['flex-1 py-2.5 px-4 rounded-xl text-sm font-bold border transition-all', 
                    sort === 'recent' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300']"
                >
                  {{ i18n('recent') }}
                </button>
                <button
                  @click="setSort('alpha')"
                  :class="['flex-1 py-2.5 px-4 rounded-xl text-sm font-bold border transition-all', 
                    sort === 'alpha' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300']"
                >
                  A–Z
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <span class="text-sm font-bold text-slate-700 flex items-center gap-2">
                <i class="fa-solid fa-star text-amber-400"></i> {{ i18n('popular') }}
              </span>
              <button 
                @click="setPopular(!popularOnly)"
                :class="['relative w-12 h-7 rounded-full transition-colors duration-300 focus:outline-none', popularOnly ? 'bg-brand-600' : 'bg-slate-200']"
              >
                <span 
                  :class="['absolute top-1 left-1 bg-white w-5 h-5 rounded-full shadow-sm transition-transform duration-300', popularOnly ? 'translate-x-5' : 'translate-x-0']"
                ></span>
              </button>
            </div>
          </div>

          <div class="hidden lg:block pt-4">
            <p class="text-sm font-medium text-slate-400">
              <span v-if="!loading">
                <strong class="text-slate-900">{{ paging.total }}</strong> {{ isEn ? 'results found' : 'résultats trouvés' }}
              </span>
              <span v-else>...</span>
            </p>
          </div>

        </aside>

        <div class="lg:col-span-8 xl:col-span-9">
          
          <div v-if="error" class="rounded-2xl bg-red-50 border border-red-100 p-6 text-center text-red-600 mb-8">
            <i class="fa-solid fa-triangle-exclamation mb-2"></i>
            <p>{{ error }}</p>
          </div>

          <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="col-span-1 md:col-span-2 h-96 bg-white rounded-3xl border border-slate-200 animate-pulse"></div>
            <div v-for="n in 4" :key="n" class="h-64 bg-white rounded-3xl border border-slate-200 animate-pulse"></div>
          </div>

          <div v-else-if="!items.length" class="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center">
            <div class="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-3xl">
              <i class="fa-solid fa-magnifying-glass"></i>
            </div>
            <h3 class="text-xl font-bold text-slate-900">{{ i18n('emptyTitle') }}</h3>
            <p class="text-slate-500 mt-2">{{ i18n('emptyDesc') }}</p>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <article
              v-for="(svc, index) in items"
              :key="svc.id"
              :class="[
                'group relative bg-white border border-slate-200 rounded-[2rem] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/50 hover:border-slate-300',
                index === 0 ? 'md:col-span-2 flex flex-col md:flex-row' : 'flex flex-col' // Hero layout pour le 1er
              ]"
            >
              <div :class="[
                'relative overflow-hidden bg-slate-100',
                index === 0 ? 'w-full md:w-3/5 min-h-[300px]' : 'w-full h-56'
              ]">
                <img
                  v-if="svc.image_url"
                  :src="resolveMedia(svc.image_url)"
                  :alt="svc.alt || svc.titre"
                  class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy" />
                
                <div v-else class="absolute inset-0 flex items-center justify-center text-slate-300">
                  <i :class="(svc.icon_alt || 'fa-solid fa-layer-group').replace(/^icon:/, '') + ' text-4xl opacity-50'"></i>
                </div>

                <div class="absolute top-4 left-4">
                  <span class="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm border border-slate-100/50">
                    {{ formatDate(svc.date_publication) || 'Service' }}
                  </span>
                </div>
              </div>

              <div :class="['p-6 flex flex-col justify-between', index === 0 ? 'w-full md:w-2/5 p-8' : '']">
                <div>
                  <div class="flex gap-2 mb-4">
                    <span class="text-[10px] font-bold uppercase tracking-widest text-brand-600">
                      #{{ decodedTag }}
                    </span>
                    <span v-if="includeDraft && String(svc.status).toLowerCase() === 'draft'" class="text-[10px] font-bold uppercase tracking-widest text-amber-600">
                      Draft
                    </span>
                  </div>

                  <h3 :class="['font-bold text-slate-900 mb-3 group-hover:text-brand-700 transition-colors', index === 0 ? 'text-2xl md:text-3xl' : 'text-xl']">
                    {{ svc.titre }}
                  </h3>

                  <p class="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-6">
                    {{ svc.excerpt || svc.description }}
                  </p>
                </div>

                <div class="flex items-center justify-between pt-6 border-t border-slate-50 mt-auto">
                  <RouterLink :to="detailHref(svc.slug)" class="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                    {{ i18n('learnMore') }}
                    <span class="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-brand-50 transition-colors">
                      <i class="fa-solid fa-arrow-right text-[10px] -rotate-45 group-hover:rotate-0 transition-transform"></i>
                    </span>
                  </RouterLink>
                </div>
              </div>
            </article>

          </div>

          <div v-if="paging.total > limit" class="mt-16 flex justify-center pb-12">
            <div class="inline-flex p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <button
                @click="prevPage"
                :disabled="offset === 0 || loading"
                class="px-6 py-3 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:bg-transparent transition-colors"
              >
                {{ i18n('prev') }}
              </button>
              <div class="px-6 py-3 text-sm font-mono font-bold text-slate-300 flex items-center">
                |
              </div>
              <button
                @click="nextPage"
                :disabled="offset + limit >= paging.total || loading"
                class="px-6 py-3 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-brand-600 disabled:opacity-50 disabled:bg-slate-900 transition-colors shadow-md"
              >
                {{ i18n('next') }}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE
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
      paging: { total: 0, limit: 9, offset: 0 }, // Limit reduite pour la grille asymétrique
      limit: 9,
      offset: 0,
      sort: "recent",
      popularOnly: String(this.$route?.query?.popular || '') === '1',

      loading: false,
      error: null,
    };
  },
  computed: {
    isEn() { return this.lang === "en"; },
    decodedTag() { try { return decodeURIComponent(this.tag || ""); } catch { return this.tag || ""; } },
    subtitleText() { return this.isEn ? "Explore a curated selection of services related to this topic." : "Explorez une sélection de services liés à ce sujet."; },
    homeHref() { return { name: "home", params: { langue: this.lang } }; },
    servicesHref() { return { name: "home", params: { langue: this.lang }, hash: "#services" }; },
    includeDraft() { return String(this.$route?.query?.preview || '') === '1' || this.$store?.getters?.isEditMode === true; },
  },
  watch: {
    "$route.params.tag"(val) { this.tag = val; this.offset = 0; this.fetchData(); },
    "$route.params.langue"(val) { this.lang = (val || "fr").toLowerCase(); this.resolvePageId().then(this.fetchData); },
    "$route.query.popular"(v) { this.popularOnly = String(v) === '1'; },
    sort() { this.offset = 0; this.fetchData(); },
    includeDraft() { this.offset = 0; this.fetchData(); },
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
    setPopular(bool) { if (this.popularOnly !== !!bool) this.popularOnly = !!bool; },
    resolveMedia(url) {
      if (!url) return "";
      if (/^\/uploads\//i.test(url)) return `${UPLOADS_ORIGIN}${url}`;
      if (/^https?:\/\//i.test(url)) return url;
      return `${API_BASE}/${String(url).replace(/^\/+/, "")}`;
    },
    async resolvePageId() {
      const qPid = Number(this.$route.query.pid);
      if (Number.isFinite(qPid) && qPid > 0) { this.pageId = qPid; return qPid; }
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
            popularOnly: this.popularOnly ? 1 : undefined,
          },
        });

        let rawItems = Array.isArray(data?.items) ? data.items : [];
        let usedFallback = false;

        if (this.popularOnly && rawItems.length && rawItems.some(x => 'is_popular' in x)) {
          rawItems = rawItems.filter(x => Number(x.is_popular) === 1).sort((a, b) => Number(a.popular_rank || 1e9) - Number(b.popular_rank || 1e9));
          usedFallback = true;
        }

        this.items = rawItems.map(it => ({ ...it, image_url: it.image_url ? this.resolveMedia(it.image_url) : "" }));

        if (usedFallback) {
          this.paging = { total: rawItems.length, limit: this.limit, offset: this.offset };
        } else {
          this.paging = data?.paging || { total: rawItems.length, limit: this.limit, offset: this.offset };
        }
        document.title = `${this.decodedTag} • H&S Consulting`;
      } catch (e) {
        this.error = e?.response?.data?.message || e?.message || "Erreur";
        this.items = [];
      } finally {
        this.loading = false;
      }
    },
    setSort(mode) { if (this.sort !== mode) this.sort = mode; },
    nextPage() { if (this.offset + this.limit >= this.paging.total) return; this.offset += this.limit; this.fetchData(); },
    prevPage() { if (this.offset === 0) return; this.offset = Math.max(0, this.offset - this.limit); this.fetchData(); },
    detailHref(slug) { return `/${this.lang}/services/${slug}`; },
    formatDate(iso) { try { return new Intl.DateTimeFormat(this.isEn ? "en-US" : "fr-FR", { year: "numeric", month: "short", day: "2-digit" }).format(new Date(iso)); } catch { return ""; } },
    i18n(key) {
      const fr = { recent: "Récents", all: "Tous", popular: "Populaires", emptyTitle: "Aucun résultat", emptyDesc: "Aucun service trouvé pour ce tag.", backToServices: "Retour", learnMore: "Voir le service", showing: "Affichage", of: "sur", prev: "Précédent", next: "Suivant" };
      const en = { recent: "Recent", all: "All", popular: "Popular", emptyTitle: "No results", emptyDesc: "No services found for this tag.", backToServices: "Go back", learnMore: "View service", showing: "Showing", of: "of", prev: "Previous", next: "Next" };
      return (this.isEn ? en : fr)[key] || key;
    },
  },
};
</script>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .transition-all, .transition-transform, .duration-500 {
    transition: none !important;
    animation: none !important;
  }
}
</style>