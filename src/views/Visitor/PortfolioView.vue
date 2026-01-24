<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    
    <div id="cases" class="relative w-full scroll-mt-20" ref="casesEl">
      <Suspense>
        <template #default>
          <CaseComponent v-if="casesShow" />
        </template>
        <template #fallback>
          <div class="py-32 text-center text-ink-400">
             <i class="fas fa-circle-notch animate-spin text-2xl"></i>
          </div>
        </template>
      </Suspense>
    </div>

    <div id="clients" class="relative w-full scroll-mt-20" ref="clientsEl">
      <Suspense>
        <template #default>
          <ClientLogoComponent v-if="clientsShow" />
        </template>
        <template #fallback>
           <div class="py-20"></div>
        </template>
      </Suspense>
    </div>

    <div id="gallery" class="relative w-full scroll-mt-20" ref="galleryEl">
      <Suspense>
        <template #default>
          <GallerieComponent v-if="galleryShow" />
        </template>
        <template #fallback>
           <div class="py-32"></div>
        </template>
      </Suspense>
    </div>

    <div id="testimonials" class="relative w-full scroll-mt-20" ref="testimonialsEl">
      <Suspense>
        <template #default>
          <TemoignageComponent v-if="testimonialsShow" />
        </template>
        <template #fallback>
           <div class="py-20"></div>
        </template>
      </Suspense>
    </div>

    <div id="focus" class="relative w-full scroll-mt-20" ref="focusEl">
      <Suspense>
        <template #default>
          <FocusComponent v-if="focusShow" tone="soft" />
        </template>
        <template #fallback>
           <div class="py-32"></div>
        </template>
      </Suspense>
    </div>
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

    // Refs DOM
    const casesEl = ref(null), clientsEl = ref(null), galleryEl = ref(null), testimonialsEl = ref(null), focusEl = ref(null);

    // Visibilité viewport
    const casesVis = ref(false), clientsVis = ref(false), galleryVis = ref(false), testimonialsVis = ref(false), focusVis = ref(false);

    // États activés depuis la BDD
    const enabled = reactive({ cases: true, clients: true, gallery: true, testimonials: true, focus: true });

    // v-if finaux
    const casesShow        = computed(() => enabled.cases        && casesVis.value);
    const clientsShow      = computed(() => enabled.clients      && clientsVis.value);
    const galleryShow      = computed(() => enabled.gallery      && galleryVis.value);
    const testimonialsShow = computed(() => enabled.testimonials && testimonialsVis.value);
    const focusShow        = computed(() => enabled.focus        && focusVis.value);

    const currentLang = computed(() => store.getters.getLangue || "fr");
    const observers = [];

    function makeObserver(flag) {
      if (!("IntersectionObserver" in window)) {
        flag.value = true; 
        return { observe() {}, disconnect() {} };
      }
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // On déclenche un peu plus tôt (10% visible) pour éviter les trous blancs
      const options = { root: null, rootMargin: prefersReduced ? "0px" : "200px", threshold: 0.05 };
      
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

        enabled.cases = enabled.clients = enabled.gallery = enabled.testimonials = enabled.focus = false;
        for (const it of items) {
          const code = String(it.code || "").trim();
          const on = Number(it.is_enabled) === 1 || it.is_enabled === true;
          if (code in enabled) enabled[code] = !!on;
        }
      } catch (e) {
        console.warn("[PortfolioView] fetchEnabledMap:", e?.message || e);
      }
    }

    function ensureFirstRevealFallback() {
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
      casesEl, clientsEl, galleryEl, testimonialsEl, focusEl,
      casesShow, clientsShow, galleryShow, testimonialsShow, focusShow,
    };
  },
};
</script>

<style scoped>
/* Plus besoin de style global ici, chaque composant est autonome */
</style>