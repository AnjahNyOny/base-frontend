<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Études de cas -->
    <section id="cases" aria-labelledby="cases-title" class="relative py-16 sm:py-20 scroll-mt-28" ref="casesEl">
      <div class="full-bleed-bg bg-white"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="cases-title" class="sr-only">Études de cas</h2>
              <CaseComponent v-if="casesShow" />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des cas…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Logos clients -->
    <section id="clients" aria-labelledby="clients-title" class="relative py-16 sm:py-20 scroll-mt-28" ref="clientsEl">
      <div class="full-bleed-bg bg-gray-50"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="clients-title" class="sr-only">Nos clients</h2>
              <ClientLogoComponent v-if="clientsShow" />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des logos…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Galerie -->
    <section id="gallery" aria-labelledby="gallery-title" class="relative py-16 sm:py-20 scroll-mt-28" ref="galleryEl">
      <div class="full-bleed-bg bg-gray-50"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="gallery-title" class="sr-only">Galerie</h2>
              <GallerieComponent v-if="galleryShow" />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement de la galerie…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Témoignages -->
    <section id="testimonials" aria-labelledby="testimonials-title" class="relative py-16 sm:py-20 scroll-mt-28" ref="testimonialsEl">
      <div class="full-bleed-bg bg-white"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="testimonials-title" class="sr-only">Témoignages</h2>
              <TemoignageComponent v-if="testimonialsShow" />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des témoignages…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Focus / CTA -->
    <section id="focus" aria-labelledby="focus-title" class="relative py-16 sm:py-20 scroll-mt-28" ref="focusEl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="focus-title" class="sr-only">Mise en avant</h2>
              <FocusComponent v-if="focusShow" tone="default" />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement…</p>
          </template>
        </Suspense>
      </div>
    </section>
  </main>

  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
  <FooterComponent />
</template>

<script>
import { ref, onMounted, onBeforeUnmount, defineAsyncComponent, watch, computed, reactive } from "vue";
import { useStore } from "vuex";
import http from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";

import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

const CaseComponent       = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/CaseComponent.vue"));
const ClientLogoComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/ClientLogoComponent.vue"));
const GallerieComponent   = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/GallerieComponent.vue"));
const TemoignageComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Home_Component/TemoignageComponent.vue"));
const FocusComponent      = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/FocusComponent.vue"));

export default {
  name: "PortfolioView",
  components: {
    HighHeader,
    FooterComponent,
    BackToTop,
    CaseComponent,
    ClientLogoComponent,
    GallerieComponent,
    TemoignageComponent,
    FocusComponent,
  },
  setup() {
    const store = useStore();

    // Refs DOM (observées)
    const casesEl = ref(null), clientsEl = ref(null), galleryEl = ref(null), testimonialsEl = ref(null), focusEl = ref(null);

    // Visibilité viewport
    const casesVis = ref(false), clientsVis = ref(false), galleryVis = ref(false), testimonialsVis = ref(false), focusVis = ref(false);

    // États activés depuis la BDD
    const enabled = reactive({ cases: true, clients: true, gallery: true, testimonials: true, focus: true });

    // v-if finaux = enabled && visible
    const casesShow        = computed(() => enabled.cases        && casesVis.value);
    const clientsShow      = computed(() => enabled.clients      && clientsVis.value);
    const galleryShow      = computed(() => enabled.gallery      && galleryVis.value);
    const testimonialsShow = computed(() => enabled.testimonials && testimonialsVis.value);
    const focusShow        = computed(() => enabled.focus        && focusVis.value);

    const currentLang = computed(() => store.getters.getLangue || "fr");
    const observers = [];

    function makeObserver(flag) {
      if (!("IntersectionObserver" in window)) {
        flag.value = true; // vieux navigateurs : on affiche
        return { observe() {}, disconnect() {} };
      }
      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const options = { root: null, rootMargin: prefersReduced ? "0px" : "120px", threshold: 0.15 };
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            flag.value = true;
            obs.unobserve(e.target);
          }
        });
      }, options);
      observers.push(io);
      return io;
    }

    async function fetchEnabledMap() {
      try {
        const out = await fetchPageIdByCode("portfolio", currentLang.value);
        const pageId = typeof out === "number" ? out : (out?.page_id ?? out?.id ?? null);
        if (!pageId) return;

        const { data } = await http.get("page-components", { params: { page_id: pageId } });
        const items = Array.isArray(data?.items) ? data.items : [];

        // Tout OFF puis active ce que l’API renvoie
        enabled.cases = enabled.clients = enabled.gallery = enabled.testimonials = enabled.focus = false;
        for (const it of items) {
          const code = String(it.code || "").trim();
          const on = Number(it.is_enabled) === 1 || it.is_enabled === true;
          if (code in enabled) enabled[code] = !!on;
        }
      } catch (e) {
        // Si l’API tombe, on garde les defaults (true) pour ne pas vider la page
        console.warn("[PortfolioView] fetchEnabledMap:", e?.message || e);
      }
    }

    function ensureFirstRevealFallback() {
      // Si aucune section ne s’est révélée après 300ms → on force l’apparition de la première
      setTimeout(() => {
        if (![casesVis.value, clientsVis.value, galleryVis.value, testimonialsVis.value, focusVis.value].some(Boolean)) {
          casesVis.value = true;
        }
      }, 300);
    }

    onMounted(async () => {
      if (casesEl.value)        makeObserver(casesVis).observe(casesEl.value);
      if (clientsEl.value)      makeObserver(clientsVis).observe(clientsEl.value);
      if (galleryEl.value)      makeObserver(galleryVis).observe(galleryEl.value);
      if (testimonialsEl.value) makeObserver(testimonialsVis).observe(testimonialsEl.value);
      if (focusEl.value)        makeObserver(focusVis).observe(focusEl.value);

      await fetchEnabledMap();
      ensureFirstRevealFallback();
    });

    watch(currentLang, async () => { await fetchEnabledMap(); });

    onBeforeUnmount(() => observers.forEach(o => o.disconnect?.()));

    return {
      // DOM refs
      casesEl, clientsEl, galleryEl, testimonialsEl, focusEl,
      // v-if finaux
      casesShow, clientsShow, galleryShow, testimonialsShow, focusShow,
    };
  },
};
</script>

<style scoped>
.full-bleed-bg {
  position: absolute;
  inset: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100vw;
  z-index: -1;
}
</style>
