<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <section class="relative bg-white">
      <!-- Skeleton -->
      <div v-if="loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div class="h-8 w-1/2 bg-ink-100 rounded mb-4"></div>
        <div class="h-4 w-2/3 bg-ink-100 rounded mb-8"></div>
        <div class="aspect-[16/8] w-full bg-ink-100 rounded-3xl mb-10"></div>
        <div class="h-4 w-4/5 bg-ink-100 rounded mb-2"></div>
        <div class="h-4 w-3/5 bg-ink-100 rounded mb-2"></div>
        <div class="h-4 w-2/5 bg-ink-100 rounded"></div>
      </div>

      <template v-else-if="detail">
        <!-- Hero -->
        <div v-if="resolvedHeroUrl" class="relative">
          <div
            class="relative w-full aspect-[16/10] sm:aspect-[16/8] md:aspect-[16/6] bg-ink-50 overflow-hidden rounded-none md:rounded-b-[32px]">
            <img
              :src="resolvedHeroUrl"
              :alt="detail.hero_image_alt || detail.alt || detail.titre || 'Service'"
              class="h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent"></div>
          </div>
        </div>

        <!-- Header -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <!-- Breadcrumb (scrollable on mobile) -->
          <nav class="text-sm text-ink-500 pt-6" aria-label="Breadcrumb">
            <div class="-mx-4 px-4 overflow-x-auto whitespace-nowrap sm:mx-0 sm:px-0">
              <router-link :to="`/${$route.params.langue || 'fr'}`" class="hover:text-ink-700">
                {{ isEn ? 'Home' : 'Accueil' }}
              </router-link>
              <span class="mx-1.5">/</span>
              <router-link :to="`/${$route.params.langue || 'fr'}/#services`" class="hover:text-ink-700">
                {{ isEn ? 'Services' : 'Services' }}
              </router-link>
              <span class="mx-1.5">/</span>
              <span class="text-ink-700">{{ detail.titre }}</span>
            </div>
          </nav>

          <header class="py-6 md:py-10">
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-900">
              {{ detail.titre }}
            </h1>
            <p v-if="detail.excerpt" class="mt-3 text-ink-600 max-w-3xl">
              {{ detail.excerpt }}
            </p>
            <div class="mt-3 text-sm text-ink-500 flex flex-wrap items-center gap-3">
              <span class="inline-flex items-center gap-1">
                <i class="fa-regular fa-clock"></i>
                ~{{ readingTime }} {{ isEn ? 'read' : 'de lecture' }}
              </span>
              <span class="hidden xs:inline">•</span>
              <span>{{ isEn ? 'Updated' : 'Mise à jour' }} : {{ updatedAt }}</span>
            </div>
          </header>
        </div>

        <!-- Body + Aside -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <!-- Mobile TOC (accordion) -->
          <div v-if="toc.length" class="lg:hidden mb-2">
            <details class="rounded-xl border border-ink-200 bg-white/70 backdrop-blur p-4">
              <summary class="cursor-pointer font-semibold text-ink-900 flex items-center gap-2">
                <i class="fa-regular fa-list-alt"></i>
                {{ isEn ? 'Summary' : 'Sommaire' }}
              </summary>
              <nav class="text-sm mt-3">
                <ul class="space-y-1">
                  <li v-for="(h, i) in toc" :key="i">
                    <a
                      :href="`#${h.id}`"
                      class="block hover:underline"
                      :class="h.level === 3 ? 'pl-4 text-ink-600' : ''"
                    >
                      {{ h.text }}
                    </a>
                  </li>
                </ul>
              </nav>
            </details>
          </div>

          <article class="prose prose-slate prose-sm sm:prose-base max-w-none lg:col-span-2">
            <!-- Markdown -->
            <div v-if="bodyHtml" v-html="bodyHtml"></div>
            <div v-else class="text-ink-700 whitespace-pre-line">{{ detail.body_md }}</div>

            <!-- Features -->
            <div v-if="features.length" class="mt-10">
              <h2 class="text-xl font-bold text-ink-900 mb-4">
                {{ isEn ? 'Key benefits' : 'Bénéfices clés' }}
              </h2>
              <ul class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <li v-for="(f, i) in features" :key="i" class="flex items-start gap-3">
                  <span
                    class="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <i class="fa-solid fa-check"></i>
                  </span>
                  <span class="text-ink-700">{{ f }}</span>
                </li>
              </ul>
            </div>

            <!-- FAQ -->
            <div v-if="faq.length" class="mt-10">
              <h2 class="text-xl font-bold text-ink-900 mb-4">FAQ</h2>
              <div class="space-y-3">
                <details v-for="(qa, i) in faq" :key="i" class="group border border-ink-200 rounded-xl px-4 py-3">
                  <summary class="cursor-pointer font-semibold text-ink-900 flex items-center gap-2">
                    <i class="fa-solid fa-circle-question text-brand-600"></i>
                    <span>{{ qa.q }}</span>
                  </summary>
                  <div class="mt-2 text-ink-700">
                    <p v-if="qa.a && qa.a.trim()">{{ qa.a }}</p>
                  </div>
                </details>
              </div>
            </div>

            <!-- Tags -->
            <div v-if="tags.length" class="mt-10">
              <h2 class="text-xl font-bold text-ink-900 mb-3">
                {{ isEn ? 'Tags' : 'Étiquettes' }}
              </h2>
              <div class="-mx-2 px-2 flex flex-wrap sm:flex-nowrap gap-2 overflow-x-auto">
                <router-link
                  v-for="(t, i) in tags"
                  :key="i"
                  :to="{ name: 'services-by-tag', params: { langue: $route.params.langue, tag: t } }"
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium bg-ink-100 text-ink-700 hover:bg-ink-200 whitespace-nowrap"
                >
                  <i class="fa-solid fa-tag text-ink-500 text-xs"></i>
                  {{ t }}
                </router-link>
              </div>
            </div>

            <!-- Services similaires -->
            <div v-if="related.all.length" class="mt-12">
              <div class="flex items-center justify-between mb-3">
                <h2 class="text-xl font-bold text-ink-900">
                  {{ isEn ? 'Similar services' : 'Services similaires' }}
                </h2>
              </div>

              <div v-if="related.loading" class="text-ink-500 text-sm flex items-center gap-2">
                <i class="fa-solid fa-spinner fa-spin"></i>
                {{ isEn ? 'Loading similar services…' : 'Chargement des similaires…' }}
              </div>

              <!-- Mobile: horizontal snap; Desktop: grid -->
              <div
                v-else-if="related.items.length"
                class="grid grid-flow-col auto-cols-[80%] sm:auto-cols-[50%] gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 sm:grid-flow-row sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:mx-0 sm:px-0"
              >
                <router-link
                  v-for="it in related.items"
                  :key="it.id"
                  :to="`/${$route.params.langue || 'fr'}/services/${it.slug}`"
                  class="group rounded-2xl border border-ink-200 overflow-hidden hover:shadow-card bg-white snap-start"
                >
                  <div class="aspect-[16/9] bg-ink-50 overflow-hidden">
                    <img
                      v-if="it.image_url"
                      :src="resolveMedia(it.image_url)"
                      :alt="it.alt || it.titre"
                      class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div class="p-4">
                    <h3 class="font-semibold text-ink-900 truncate">{{ it.titre }}</h3>
                    <p class="text-sm text-ink-600 line-clamp-2 mt-1">
                      {{ it.excerpt || it.description }}
                    </p>
                    <div class="mt-2 text-[11px] text-ink-500">
                      {{ isEn ? 'Match' : 'Correspondance' }}: {{ it._score }} {{ it._score > 1 ? 'tags' : 'tag' }}
                    </div>
                  </div>
                </router-link>
              </div>

              <p v-else class="text-ink-600 text-sm">
                {{ isEn ? 'No similar services found.' : 'Aucun service similaire trouvé.' }}
              </p>
            </div>
          </article>

          <!-- Aside (sticky only on lg+) -->
          <aside class="lg:col-span-1">
            <div v-if="toc.length" class="hidden lg:block rounded-2xl border border-ink-200 p-5 sticky top-6 mb-6">
              <h3 class="font-semibold text-ink-900 mb-2">{{ isEn ? 'Summary' : 'Sommaire' }}</h3>
              <nav class="text-sm">
                <ul class="space-y-1">
                  <li v-for="(h, i) in toc" :key="i">
                    <a
                      :href="`#${h.id}`"
                      class="block hover:underline"
                      :class="h.level === 3 ? 'pl-4 text-ink-600' : ''"
                    >
                      {{ h.text }}
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            <div class="rounded-2xl border border-ink-200 p-5 sticky top-6">
              <h3 class="font-semibold text-ink-900">
                {{ isEn ? 'Interested in this service?' : 'Intéressé par ce service ?' }}
              </h3>
              <p class="text-ink-600 mt-1">
                {{ isEn ? 'Let’s discuss your use case.' : 'Discutons de votre besoin.' }}
              </p>
              <router-link
                :to="`/${$route.params.langue || 'fr'}/contact`"
                class="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700"
              >
                <i class="fa-solid fa-paper-plane text-xs"></i>
                <span>{{ isEn ? 'Contact us' : 'Nous contacter' }}</span>
              </router-link>

              <!-- Meta -->
              <dl class="mt-6 space-y-1 text-sm text-ink-500">
                <div class="flex gap-2">
                  <dt class="w-28">{{ isEn ? 'Updated' : 'Mise à jour' }}</dt>
                  <dd>{{ updatedAt }}</dd>
                </div>
              </dl>

              <!-- Share -->
              <div class="mt-4 pt-4 border-t border-ink-200">
                <div class="text-sm font-medium text-ink-700 mb-2">{{ isEn ? 'Share' : 'Partager' }}</div>
                <div class="flex flex-wrap items-center gap-2">
                  <button
                    @click="copyLink"
                    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink-100 hover:bg-ink-200 text-sm">
                    <i class="fa-regular fa-copy"></i> {{ isEn ? 'Copy link' : 'Copier le lien' }}
                  </button>
                  <a
                    :href="shareUrl('linkedin')"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex items-center justify-center h-9 w-9 rounded-full bg-ink-100 hover:bg-ink-200"
                    title="LinkedIn">
                    <i class="fa-brands fa-linkedin-in"></i>
                  </a>
                  <a
                    :href="shareUrl('twitter')"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex items-center justify-center h-9 w-9 rounded-full bg-ink-100 hover:bg-ink-200"
                    title="X">
                    <i class="fa-brands fa-x-twitter"></i>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </template>

      <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p class="text-ink-700">
          {{ isEn ? 'Service not found.' : 'Service introuvable.' }}
        </p>
      </div>
    </section>
  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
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
      // Similaires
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

    /* ---------- Normalisation JSON ---------- */
    tags() {
      return this.normalizeArray(this.detail?.tags_json)
    },
    features() {
      return this.normalizeArray(this.detail?.features_json)
    },
    faq() {
      const arr = this.normalizeArray(this.detail?.faq_json)
      return Array.isArray(arr) ? arr : []
    },

    updatedAt() {
      const d = this.detail?.updated_at || this.detail?.date_publication
      if (!d) return '—'
      try {
        const dt = new Date(d)
        const locale = this.isEn ? 'en-CA' : 'fr-CA'
        return dt.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: '2-digit' })
      } catch { return '—' }
    },
    readingTime() {
      const text = this.detail?.body_md || this.detail?.excerpt || ''
      const words = (text.match(/\b\w+\b/g) || []).length
      const min = Math.max(1, Math.ceil(words / 180))
      return `${min} ${this.isEn ? 'min' : 'min'}`
    },
  },

  watch: {
    '$route.params.langue': { async handler() { await this.load() } },
    '$route.params.slug': { async handler() { await this.load() } },
  },

  methods: {
    normalizeArray(value) {
      if (Array.isArray(value)) return value
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value)
          return Array.isArray(parsed) ? parsed : []
        } catch { return [] }
      }
      return []
    },
    resolveMedia(url) {
      if (!url) return ''
      if (/^\/uploads\//i.test(url)) return `${UPLOADS_ORIGIN}${url}`
      if (/^https?:\/\//i.test(url)) return url
      return `${API_BASE}/${String(url).replace(/^\/+/, '')}`
    },

    async resolvePageId() {
      const code = 'home'
      const lang = this.$route.params.langue || 'fr'
      const out = await fetchPageIdByCode(code, lang)
      const pid = typeof out === 'number' ? out : out?.page_id ?? out?.id ?? null
      this.pageId = Number(pid) || null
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
      const toc = headers.map(h => {
        if (!h.id) {
          h.id = h.textContent.trim().toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
        }
        return { id: h.id, text: h.textContent.trim(), level: h.tagName === 'H3' ? 3 : 2 }
      })
      this.toc = toc
      this.bodyHtml = doc.body.innerHTML
    },

    applyRelatedFilter(tag) {
      this.related.filter = tag
      if (tag === 'ALL') {
        this.related.items = [...this.related.all]
      } else {
        this.related.items = this.related.all.filter(it => (it._tagHits || []).includes(tag))
      }
    },

    async fetchSimilarByTags() {
      const tags = this.tags
      if (!tags.length || !this.pageId) {
        this.related = { ...this.related, all: [], items: [], counts: { ALL: 0 } }
        return
      }

      this.related.loading = true
      try {
        const bag = new Map()
        const calls = tags.map(t =>
          http.get('services/by-tag', { params: { page_id: this.pageId, tag: t, limit: 24, offset: 0, sort: 'recent' } })
            .then(res => ({ tag: t, items: Array.isArray(res?.data?.items) ? res.data.items : [] }))
            .catch(() => ({ tag: t, items: [] }))
        )
        const results = await Promise.all(calls)

        for (const { tag, items } of results) {
          for (const it of items) {
            if (it.slug === this.routeSlug) continue
            const prev = bag.get(it.id)
            const when = it.date_publication ? new Date(it.date_publication).getTime() : 0
            if (!prev) {
              bag.set(it.id, { ...it, _score: 1, _tagHits: [tag], _when: when })
            } else {
              prev._score += 1
              if (!prev._tagHits.includes(tag)) prev._tagHits.push(tag)
              prev._when = Math.max(prev._when, when)
            }
          }
        }

        let arr = Array.from(bag.values())
        arr.sort((a, b) => (b._score - a._score) || ((b._when || 0) - (a._when || 0)))
        arr = arr.slice(0, 6)

        const counts = { ALL: arr.length }
        for (const t of tags) counts[t] = arr.filter(it => (it._tagHits || []).includes(t)).length

        this.related.all = arr
        this.related.counts = counts
        this.applyRelatedFilter(this.related.filter === 'ALL' ? 'ALL' : this.related.filter)
      } finally {
        this.related.loading = false
      }
    },

    copyLink() {
      const url = window.location.href
      navigator.clipboard?.writeText(url).then(() => {
        try { this.$toast?.success?.(this.isEn ? 'Link copied' : 'Lien copié') } catch {}
      })
    },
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

        const { data } = await http.get('service-detail/by-slug', {
          params: { slug: this.routeSlug, page_id: this.pageId }
        })
        this.detail = data || null

        // SEO basique
        const title = this.detail?.meta_title || this.detail?.titre || 'Service'
        document.title = `${title} • H&S Consulting inc.`
        if (this.detail?.meta_description) {
          const meta = document.querySelector('meta[name="description"]')
          if (meta) meta.setAttribute('content', this.detail.meta_description)
        }

        await this.buildBodyHtmlAndToc()
        await this.fetchSimilarByTags()
      } catch (e) {
        console.error('[ServiceDetail] load error:', e)
        this.detail = null
        this.related = { loading: false, all: [], items: [], filter: 'ALL', counts: { ALL: 0 } }
      } finally {
        this.loading = false
      }
    }
  },

  async mounted() {
    await this.load()
  }
}
</script>

<style scoped>
.prose :where(img) { border-radius: 1rem; }
.prose :where(h2, h3) { scroll-margin-top: 6rem; }
/* Améliore la glisse horizontale sur mobile */
:deep(.snap-x) { -webkit-overflow-scrolling: touch; }
</style>
