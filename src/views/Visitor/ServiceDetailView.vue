<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <section class="relative bg-white">
      <!-- Squelette -->
      <div v-if="loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div class="h-8 w-1/2 bg-ink-100 rounded mb-4"></div>
        <div class="h-4 w-2/3 bg-ink-100 rounded mb-8"></div>
        <div class="aspect-[16/8] w-full bg-ink-100 rounded-3xl mb-10"></div>
        <div class="h-4 w-4/5 bg-ink-100 rounded mb-2"></div>
        <div class="h-4 w-3/5 bg-ink-100 rounded mb-2"></div>
        <div class="h-4 w-2/5 bg-ink-100 rounded"></div>
      </div>

      <template v-else-if="detail">
        <!-- Hero media (avec fallback & détection 404) -->
        <div v-if="activeHero" class="relative">
          <div
            class="relative w-full aspect-[16/8] md:aspect-[16/6] bg-ink-50 overflow-hidden rounded-none md:rounded-b-[32px]"
          >
            <img
              :src="activeHero"
              :alt="heroAlt"
              class="h-full w-full object-cover"
              loading="eager"
              decoding="async"
              @error="onHeroError"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent"></div>
          </div>
        </div>

        <!-- Header -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav class="text-sm text-ink-500 pt-6">
            <router-link :to="langBase" class="hover:text-ink-700">Accueil</router-link>
            <span class="mx-1.5">/</span>
            <router-link :to="`${langBase}/#services`" class="hover:text-ink-700">
              {{ effectiveLang === 'en' ? 'Services' : 'Services' }}
            </router-link>
            <span class="mx-1.5">/</span>
            <span class="text-ink-700">{{ detail.titre }}</span>
          </nav>

          <header class="py-6 md:py-10">
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-900">
              {{ detail.titre }}
            </h1>
            <p v-if="detail.excerpt" class="mt-3 text-ink-600 max-w-3xl">
              {{ detail.excerpt }}
            </p>
          </header>
        </div>

        <!-- Body -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <article class="prose prose-slate max-w-none lg:col-span-2">
            <!-- Markdown rendu -->
            <div v-if="bodyHtml" v-html="bodyHtml"></div>
            <div v-else class="text-ink-700 whitespace-pre-line">{{ detail.body_md }}</div>

            <!-- Features -->
            <div v-if="features && features.length" class="mt-10">
              <h2 class="text-xl font-bold text-ink-900 mb-4">
                {{ effectiveLang === 'en' ? 'Key benefits' : 'Bénéfices clés' }}
              </h2>
              <ul class="grid sm:grid-cols-2 gap-3">
                <li v-for="(f, i) in features" :key="i" class="flex items-start gap-3">
                  <span class="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <i class="fa-solid fa-check"></i>
                  </span>
                  <span class="text-ink-700">{{ f }}</span>
                </li>
              </ul>
            </div>

            <!-- FAQ -->
            <div v-if="faq && faq.length" class="mt-10">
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
          </article>

          <!-- Aside -->
          <aside class="lg:col-span-1">
            <div class="rounded-2xl border border-ink-200 p-5 sticky top-6">
              <h3 class="font-semibold text-ink-900">{{ effectiveLang === 'en' ? 'Need this service?' : 'Intéressé par ce service ?' }}</h3>
              <p class="text-ink-600 mt-1">
                {{ effectiveLang === 'en' ? 'Let’s discuss your use case.' : 'Discutons de votre besoin.' }}
              </p>
              <router-link
                :to="`${langBase}/contact`
                "
                class="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700"
              >
                <i class="fa-solid fa-paper-plane text-xs"></i>
                <span>{{ effectiveLang === 'en' ? 'Contact us' : 'Nous contacter' }}</span>
              </router-link>

              <!-- Métadonnées -->
              <dl class="mt-6 space-y-1 text-sm text-ink-500">
                <div class="flex gap-2"><dt class="w-28">{{ effectiveLang === 'en' ? 'Updated' : 'Mise à jour' }}</dt><dd>{{ updatedAt }}</dd></div>
                <div class="flex gap-2"><dt class="w-28">Slug</dt><dd><code class="text-ink-700">{{ slug }}</code></dd></div>
              </dl>
            </div>
          </aside>
        </div>
      </template>

      <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p class="text-ink-700">Service introuvable.</p>
      </div>
    </section>
  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
import { mapGetters } from 'vuex'
import http from '@/api/http'
import { fetchPageIdByCode } from '@/utils/pageUtils'
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

// Optionnel : markdown -> HTML (si "marked" dispo)
// import { marked } from 'marked'

const API_BASE = String(process.env.VUE_APP_API_BASE || '').replace(/\/+$/, '')
const UPLOADS_ORIGIN = String(process.env.VUE_APP_UPLOADS_ORIGIN || API_BASE).replace(/\/+$/, '')

export default {
  name: 'ServiceDetailView',
  components: { HighHeader, FooterComponent, BackToTop },
  props: {
    lang: { type: String, default: 'fr' },
    slug: { type: String, required: true },
  },
  data() {
    return {
      loading: true,
      detail: null,
      pageId: null,
      activeHero: "", // <- source effectivement utilisée par <img>
    }
  },
  computed: {
    ...mapGetters(['getLangue']),
    effectiveLang() {
      return this.lang || this.getLangue || 'fr'
    },
    langBase() {
      return this.effectiveLang === 'en' ? '/en' : '/fr'
    },

    // Fallback chain: hero dédié → image de la carte (du composant Services)
    heroCandidateRaw() {
      return (this.detail?.hero_image_url || this.detail?.image_url || '').trim();
    },
    cardImageResolved() {
      return this.resolveFileUrl(this.detail?.image_url || '');
    },
    heroAlt() {
      return this.detail?.hero_image_alt || this.detail?.alt || this.detail?.titre || 'Service';
    },

    features() {
      const v = this.detail?.features_json
      return Array.isArray(v) ? v : []
    },
    faq() {
      const v = this.detail?.faq_json
      return Array.isArray(v) ? v : []
    },
    updatedAt() {
      const d = this.detail?.updated_at || this.detail?.date_publication
      if (!d) return '—'
      try {
        const dt = new Date(d)
        return dt.toLocaleDateString(this.effectiveLang === 'en' ? 'en-CA' : 'fr-CA', { year:'numeric', month:'short', day:'2-digit' })
      } catch { return '—' }
    },
    bodyHtml() {
      const md = this.detail?.body_md || ''
      if (!md) return ''
      // Si tu as "marked" installé, décommente :
      // return marked.parse(md)
      return '' // fallback → on montre body_md brut (voir template)
    },
  },
  watch: {
    slug: {
      immediate: false,
      async handler() { await this.load() }
    },
    lang: {
      immediate: false,
      async handler() { await this.load() }
    },
    // recalcul du hero quand detail change
    detail: {
      immediate: false,
      handler() { this.initHero(); }
    }
  },
  methods: {
    resolveFileUrl(raw) {
      const s = String(raw || "").trim();
      if (!s) return "";
      if (/^https?:\/\//i.test(s)) return s;
      if (s.startsWith("/uploads/")) return `${UPLOADS_ORIGIN}${s}`;
      return `${API_BASE}/${s.replace(/^\/+/, "")}`;
    },

    async resolvePageId() {
      // adapte si ta section “services” est sur une autre page_code que 'home'
      const code = 'home'
      const out = await fetchPageIdByCode(code, this.effectiveLang)
      const pid = typeof out === 'number' ? out : out?.page_id ?? out?.id ?? null
      this.pageId = Number(pid) || null
    },

    initHero() {
      // 1) essaie le hero dédié ; 2) fallback image carte ; 3) cache le bloc si aucun
      const primary = this.resolveFileUrl(this.heroCandidateRaw);
      if (primary) {
        this.activeHero = primary;
      } else if (this.cardImageResolved) {
        this.activeHero = this.cardImageResolved;
      } else {
        this.activeHero = "";
      }
    },

    onHeroError() {
      // si le hero échoue, tente l’image de la carte ; sinon retire le bloc
      if (this.activeHero !== this.cardImageResolved && this.cardImageResolved) {
        this.activeHero = this.cardImageResolved;
      } else {
        this.activeHero = "";
      }
    },

    async load() {
      this.loading = true
      try {
        if (!this.pageId) await this.resolvePageId()
        if (!this.pageId) { this.detail = null; return }

        const { data } = await http.get('service-detail/by-slug', {
          params: { slug: this.slug, page_id: this.pageId }
        })

        // data: { contenu_id, titre, slug, excerpt, body_md, features_json, faq_json, hero_image_url, image_url, alt, ... }
        this.detail = data || null

        // SEO basique
        if (this.detail?.meta_title) document.title = this.detail.meta_title
        else document.title = `${this.detail?.titre || 'Service'} • H&S Conseil`
        if (this.detail?.meta_description) {
          const meta = document.querySelector('meta[name="description"]')
          if (meta) meta.setAttribute('content', this.detail.meta_description)
        }
      } catch (e) {
        console.error('[ServiceDetail] load error:', e)
        this.detail = null
      } finally {
        // (re)init hero après mise à jour de detail
        this.initHero();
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
/* évite @apply ; prose minimaliste via classes utilitaires */
.prose :where(img) { border-radius: 1rem; }
</style>
