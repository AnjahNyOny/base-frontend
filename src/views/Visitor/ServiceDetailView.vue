<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen bg-white selection:bg-brand-100 selection:text-brand-900">
    
    <div class="fixed inset-0 pointer-events-none opacity-[0.03] z-0 mix-blend-multiply"
         style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%221%22/%3E%3C/svg%3E');">
    </div>

    <div v-if="loading" class="max-w-[1400px] mx-auto px-6 py-24 animate-pulse">
      <div class="h-8 w-32 bg-slate-100 rounded mb-8"></div>
      <div class="h-16 w-3/4 bg-slate-100 rounded mb-6"></div>
      <div class="h-6 w-1/2 bg-slate-100 rounded mb-12"></div>
      <div class="w-full h-[500px] bg-slate-100 rounded-[2rem] mb-12"></div>
      <div class="grid grid-cols-12 gap-12">
        <div class="col-span-3 hidden lg:block space-y-4">
           <div class="h-4 w-full bg-slate-100 rounded"></div>
           <div class="h-4 w-2/3 bg-slate-100 rounded"></div>
        </div>
        <div class="col-span-12 lg:col-span-8 space-y-6">
           <div class="h-4 w-full bg-slate-100 rounded"></div>
           <div class="h-4 w-full bg-slate-100 rounded"></div>
           <div class="h-4 w-5/6 bg-slate-100 rounded"></div>
        </div>
      </div>
    </div>

    <template v-else-if="detail">
      
      <header class="relative z-10 pt-32 pb-12 px-6 sm:px-8 max-w-[1400px] mx-auto">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10 border-b border-slate-100 pb-6">
          <nav class="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-widest text-slate-400">
            <router-link :to="`/${$route.params.langue || 'fr'}`" class="hover:text-brand-600 transition-colors">
              {{ isEn ? 'Home' : 'Index' }}
            </router-link>
            <span>/</span>
            <router-link :to="`/${$route.params.langue || 'fr'}/#services`" class="hover:text-brand-600 transition-colors">
              Services
            </router-link>
            <span>/</span>
            <span class="text-slate-900">{{ detail.titre }}</span>
          </nav>

          <div class="flex flex-wrap gap-2">
             <router-link
                v-for="(t, i) in tags"
                :key="i"
                :to="{ name: 'services-by-tag', params: { langue: $route.params.langue, tag: t } }"
                class="px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wide rounded-full border border-slate-200 hover:border-brand-300 hover:text-brand-600 transition-all"
              >
                #{{ t }}
              </router-link>
          </div>
        </div>

        <div class="max-w-5xl">
          <h1 class="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-slate-900 mb-8 leading-[1.1]">
            {{ detail.titre }}
          </h1>
          <p v-if="detail.excerpt" class="text-xl md:text-2xl text-slate-500 font-medium leading-relaxed max-w-3xl border-l-4 border-brand-500 pl-6">
            {{ detail.excerpt }}
          </p>
        </div>

        <div class="mt-12 flex flex-wrap items-center gap-8 text-sm font-medium text-slate-400 font-mono">
          <div class="flex items-center gap-2">
            <i class="fa-regular fa-clock"></i>
            <span>{{ readingTime }} {{ isEn ? 'read' : 'de lecture' }}</span>
          </div>
          <div class="flex items-center gap-2">
            <i class="fa-regular fa-calendar"></i>
            <span>{{ updatedAt }}</span>
          </div>
        </div>

      </header>

      <div v-if="resolvedHeroUrl" class="relative w-full max-w-[1600px] mx-auto px-4 sm:px-6 mb-20">
        <div class="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-[2rem] sm:rounded-[3rem] shadow-2xl shadow-slate-200">
          <img
            :src="resolvedHeroUrl"
            :alt="detail.hero_image_alt || detail.alt || detail.titre"
            class="h-full w-full object-cover transition-transform duration-[1.5s] hover:scale-105"
            loading="eager"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/30 to-transparent pointer-events-none"></div>
        </div>
      </div>

      <div class="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-8 pb-32">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
          
          <aside class="hidden lg:block lg:col-span-3">
            <div class="sticky top-32 space-y-10">
              
              <div v-if="toc.length">
                <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">
                  {{ isEn ? 'On this page' : 'Sommaire' }}
                </h3>
                <nav>
                  <ul class="space-y-4 border-l border-slate-200">
                    <li v-for="(h, i) in toc" :key="i">
                      <a
                        :href="`#${h.id}`"
                        class="block pl-4 text-sm font-medium transition-colors hover:text-brand-600 border-l-2 -ml-[2px]"
                        :class="h.level === 3 ? 'text-slate-400 border-transparent pl-8' : 'text-slate-600 border-transparent hover:border-brand-600'"
                      >
                        {{ h.text }}
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>

              <div class="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-900/20">
                <i class="fa-solid fa-bolt text-brand-400 text-2xl mb-4"></i>
                <h3 class="font-bold text-lg mb-2">
                  {{ isEn ? 'Ready to start?' : 'Prêt à démarrer ?' }}
                </h3>
                <p class="text-slate-400 text-sm mb-6 leading-relaxed">
                  {{ isEn ? 'Let’s discuss how we can help you achieve your goals.' : 'Discutons de la manière dont nous pouvons vous aider.' }}
                </p>
                <router-link
                  :to="`/${$route.params.langue || 'fr'}/contact`"
                  class="block w-full py-3 px-4 bg-white text-slate-900 text-center text-sm font-bold uppercase tracking-wide rounded-xl hover:bg-brand-50 transition-colors"
                >
                  {{ isEn ? 'Get in touch' : 'Nous contacter' }}
                </router-link>
              </div>

              <div>
                <h3 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                  {{ isEn ? 'Share' : 'Partager' }}
                </h3>
                <div class="flex gap-2">
                  <button @click="copyLink" class="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                    <i class="fa-regular fa-copy"></i>
                  </button>
                  <a :href="shareUrl('linkedin')" target="_blank" class="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5] transition-colors">
                    <i class="fa-brands fa-linkedin-in"></i>
                  </a>
                  <a :href="shareUrl('twitter')" target="_blank" class="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-black hover:text-white hover:border-black transition-colors">
                    <i class="fa-brands fa-x-twitter"></i>
                  </a>
                </div>
              </div>

            </div>
          </aside>

          <article class="lg:col-span-8 lg:col-start-5 prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-brand-600 prose-img:rounded-3xl prose-img:shadow-lg">
            
            <div v-if="toc.length" class="lg:hidden mb-12 not-prose p-6 bg-slate-50 rounded-2xl border border-slate-200">
              <details>
                <summary class="font-bold text-slate-900 cursor-pointer flex items-center gap-2">
                  <i class="fa-solid fa-list-ul text-brand-600"></i>
                  {{ isEn ? 'Table of Contents' : 'Sommaire' }}
                </summary>
                <ul class="mt-4 space-y-3">
                  <li v-for="(h, i) in toc" :key="i">
                    <a :href="`#${h.id}`" class="text-sm font-medium text-slate-600 hover:text-brand-600 block" :class="h.level === 3 ? 'pl-4' : ''">
                      {{ h.text }}
                    </a>
                  </li>
                </ul>
              </details>
            </div>

            <div v-if="bodyHtml" v-html="bodyHtml"></div>
            <div v-else class="whitespace-pre-line">{{ detail.body_md }}</div>

            <div v-if="features.length" class="not-prose mt-20 mb-16">
              <div class="flex items-center gap-4 mb-8">
                <span class="h-px flex-1 bg-slate-200"></span>
                <h2 class="text-xl font-bold uppercase tracking-widest text-slate-900">
                  {{ isEn ? 'Key Benefits' : 'Avantages Clés' }}
                </h2>
                <span class="h-px flex-1 bg-slate-200"></span>
              </div>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div v-for="(f, i) in features" :key="i" class="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex gap-4 items-start hover:border-brand-200 hover:bg-white hover:shadow-lg transition-all duration-300">
                  <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 shrink-0 mt-0.5">
                    <i class="fa-solid fa-check text-xs"></i>
                  </div>
                  <p class="text-slate-700 font-medium leading-relaxed">{{ f }}</p>
                </div>
              </div>
            </div>

            <div v-if="faq.length" class="not-prose mt-16">
              <h2 class="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <i class="fa-solid fa-circle-question text-slate-300"></i> FAQ
              </h2>
              <div class="space-y-4">
                <details v-for="(qa, i) in faq" :key="i" class="group bg-white border border-slate-200 rounded-2xl open:border-brand-200 open:ring-1 open:ring-brand-200 transition-all">
                  <summary class="cursor-pointer p-6 font-bold text-slate-900 flex justify-between items-center select-none">
                    <span>{{ qa.q }}</span>
                    <i class="fa-solid fa-chevron-down text-slate-400 group-open:rotate-180 transition-transform"></i>
                  </summary>
                  <div class="px-6 pb-6 text-slate-600 leading-relaxed">
                    {{ qa.a }}
                  </div>
                </details>
              </div>
            </div>

          </article>

        </div>
      </div>

      <section v-if="related.all.length" class="border-t border-slate-200 bg-slate-50 py-24">
        <div class="max-w-[1400px] mx-auto px-6 sm:px-8">
          <div class="flex items-end justify-between mb-12">
            <div>
              <h2 class="text-3xl font-bold text-slate-900 mb-2">
                {{ isEn ? 'Explore More' : 'Découvrir aussi' }}
              </h2>
              <p class="text-slate-500">{{ isEn ? 'Related expertise you might need.' : 'D\'autres expertises complémentaires.' }}</p>
            </div>
            <router-link :to="`/${$route.params.langue || 'fr'}/#services`" class="hidden sm:inline-flex items-center gap-2 font-bold text-brand-600 hover:text-brand-700">
              {{ isEn ? 'View all services' : 'Voir tous les services' }} <i class="fa-solid fa-arrow-right"></i>
            </router-link>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <router-link
              v-for="it in related.items"
              :key="it.id"
              :to="`/${$route.params.langue || 'fr'}/services/${it.slug}`"
              class="group bg-white rounded-[2rem] p-3 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div class="relative h-52 rounded-[1.5rem] overflow-hidden bg-slate-100">
                <img
                  v-if="it.image_url"
                  :src="resolveMedia(it.image_url)"
                  :alt="it.alt || it.titre"
                  class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div class="p-5">
                <h3 class="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors mb-2">
                  {{ it.titre }}
                </h3>
                <p class="text-sm text-slate-500 line-clamp-2">
                  {{ it.excerpt || it.description }}
                </p>
              </div>
            </router-link>
          </div>
        </div>
      </section>

    </template>

    <div v-else class="min-h-[50vh] flex items-center justify-center">
      <p class="text-slate-400 font-medium">{{ isEn ? 'Service not found.' : 'Service introuvable.' }}</p>
    </div>

  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE (Logique intacte)
import http from '@/api/http'
import { fetchPageIdByCode } from '@/utils/pageUtils'
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

let markedRef = null;

const API_BASE = String(process.env.VUE_APP_API_BASE || '').replace(/\/+$/, '')
const UPLOADS_ORIGIN = String(process.env.VUE_APP_UPLOADS_ORIGIN || API_BASE).replace(/\/+$/, '')

export default {
  name: 'ServiceDetailView',
  components: { HighHeader, FooterComponent, BackToTop },

  data() {
    return {
      loading: true,
      detail: null,
      pageId: null,
      bodyHtml: '',
      toc: [],
      related: {
        loading: false,
        all: [],
        items: [],
        filter: 'ALL',
        counts: { ALL: 0 },
      },
    }
  },

  computed: {
    isEn() {
      return String(this.$route.params.langue || 'fr') === 'en'
    },
    routeSlug() {
      return this.$route.params.slug || null
    },
    resolvedHeroUrl() {
      const raw = this.detail?.hero_image_url || this.detail?.image_url || ''
      if (!raw) return ''
      if (/^\/uploads\//i.test(raw)) return `${UPLOADS_ORIGIN}${raw}`
      if (/^https?:\/\//i.test(raw)) return raw
      return `${API_BASE}/${raw.replace(/^\/+/, '')}`
    },
    tags() { return this.normalizeArray(this.detail?.tags_json) },
    features() { return this.normalizeArray(this.detail?.features_json) },
    faq() { return this.normalizeArray(this.detail?.faq_json) },
    updatedAt() {
      const d = this.detail?.updated_at || this.detail?.date_publication
      if (!d) return '—'
      try { return new Date(d).toLocaleDateString(this.isEn ? 'en-CA' : 'fr-CA', { year: 'numeric', month: 'short', day: '2-digit' }) } catch { return '—' }
    },
    readingTime() {
      const text = this.detail?.body_md || this.detail?.excerpt || ''
      const words = (text.match(/\b\w+\b/g) || []).length
      return `${Math.max(1, Math.ceil(words / 180))} ${this.isEn ? 'min' : 'min'}`
    },
  },

  watch: {
    '$route.params.langue': { async handler() { await this.load() } },
    '$route.params.slug': { async handler() { await this.load() } },
  },

  methods: {
    normalizeArray(value) {
      if (Array.isArray(value)) return value
      if (typeof value === 'string') { try { return Array.isArray(JSON.parse(value)) ? JSON.parse(value) : [] } catch { return [] } }
      return []
    },
    resolveMedia(url) {
      if (!url) return ''
      if (/^\/uploads\//i.test(url)) return `${UPLOADS_ORIGIN}${url}`
      if (/^https?:\/\//i.test(url)) return url
      return `${API_BASE}/${String(url).replace(/^\/+/, '')}`
    },
    async resolvePageId() {
      const out = await fetchPageIdByCode('home', this.$route.params.langue || 'fr')
      this.pageId = Number(typeof out === 'number' ? out : out?.page_id ?? out?.id ?? null) || null
    },
    async buildBodyHtmlAndToc() {
      const md = this.detail?.body_md || ''
      if (!md) { this.bodyHtml = ''; this.toc = []; return }
      if (!markedRef) {
        const mod = await import('marked')
        markedRef = mod.marked || mod.default || mod
        markedRef.setOptions({ headerIds: true, mangle: false })
      }
      const html = markedRef.parse(md)
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const headers = Array.from(doc.querySelectorAll('h2, h3'))
      this.toc = headers.map(h => {
        if (!h.id) h.id = h.textContent.trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')
        return { id: h.id, text: h.textContent.trim(), level: h.tagName === 'H3' ? 3 : 2 }
      })
      this.bodyHtml = doc.body.innerHTML
    },
    async fetchSimilarByTags() {
      const tags = this.tags
      if (!tags.length || !this.pageId) { this.related = { ...this.related, all: [], items: [], counts: { ALL: 0 } }; return }
      this.related.loading = true
      try {
        const bag = new Map()
        const calls = tags.map(t => http.get('services/by-tag', { params: { page_id: this.pageId, tag: t, limit: 24, offset: 0, sort: 'recent' } }).then(res => ({ tag: t, items: Array.isArray(res?.data?.items) ? res.data.items : [] })).catch(() => ({ tag: t, items: [] })))
        const results = await Promise.all(calls)
        for (const { tag, items } of results) {
          for (const it of items) {
            if (it.slug === this.routeSlug) continue
            const prev = bag.get(it.id)
            const when = it.date_publication ? new Date(it.date_publication).getTime() : 0
            if (!prev) bag.set(it.id, { ...it, _score: 1, _tagHits: [tag], _when: when })
            else { prev._score += 1; if (!prev._tagHits.includes(tag)) prev._tagHits.push(tag); prev._when = Math.max(prev._when, when) }
          }
        }
        let arr = Array.from(bag.values()).sort((a, b) => (b._score - a._score) || ((b._when || 0) - (a._when || 0))).slice(0, 3)
        this.related.items = arr
        this.related.all = arr
      } finally { this.related.loading = false }
    },
    copyLink() { navigator.clipboard?.writeText(window.location.href).then(() => { try { this.$toast?.success?.(this.isEn ? 'Link copied' : 'Lien copié') } catch {} }) },
    shareUrl(net) {
      const url = encodeURIComponent(window.location.href)
      const text = encodeURIComponent(this.detail?.titre || 'Service')
      if (net === 'linkedin') return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
      if (net === 'twitter')  return `https://twitter.com/intent/tweet?url=${url}&text=${text}`
      return '#'
    },
    async load() {
      this.loading = true
      try {
        if (!this.routeSlug) { this.detail = null; return }
        await this.resolvePageId()
        if (!this.pageId) { this.detail = null; return }
        const { data } = await http.get('service-detail/by-slug', { params: { slug: this.routeSlug, page_id: this.pageId } })
        this.detail = data || null
        const title = this.detail?.meta_title || this.detail?.titre || 'Service'
        document.title = `${title} • H&S Consulting`
        if (this.detail?.meta_description) { const meta = document.querySelector('meta[name="description"]'); if (meta) meta.setAttribute('content', this.detail.meta_description) }
        await this.buildBodyHtmlAndToc()
        await this.fetchSimilarByTags()
      } catch (e) {
        this.detail = null
        this.related = { loading: false, all: [], items: [], filter: 'ALL', counts: { ALL: 0 } }
      } finally { this.loading = false }
    }
  },
  async mounted() { await this.load() }
}
</script>

<style scoped>
/* Ajustements typographiques pour le contenu Markdown */
.prose :where(h2):not(:where([class~="not-prose"] *)) {
  margin-top: 3em;
  margin-bottom: 1em;
  font-size: 1.75em;
  line-height: 1.1;
}
.prose :where(ul > li):not(:where([class~="not-prose"] *)) {
  padding-left: 0.375em;
}
.prose :where(ul > li):not(:where([class~="not-prose"] *))::marker {
  color: #d1d5db; /* slate-300 */
}
</style>