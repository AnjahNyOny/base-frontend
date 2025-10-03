<!-- src/views/Visitor/AboutView.vue -->
<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Company Overview -->
    <section id="company-overview" aria-labelledby="company-overview-title" class="scroll-mt-28" ref="coEl">
      <Suspense>
        <template #default>
          <CompanyOverview v-if="enabled.company_overview && coVis" tone="soft" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement de la présentation…</div>
        </template>
      </Suspense>
    </section>

    <!-- Team -->
    <section id="team" aria-labelledby="team-title" class="scroll-mt-28" ref="teamEl">
      <Suspense>
        <template #default>
          <TeamSection v-if="enabled.team && teamVis" tone="default" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement de l’équipe…</div>
        </template>
      </Suspense>
    </section>

    <!-- Why Choose Us -->
    <section id="why-choose-us" aria-labelledby="why-choose-us-title" class="scroll-mt-28" ref="whyEl">
      <Suspense>
        <template #default>
          <WhyChooseUs v-if="enabled.why_choose_us && whyVis" tone="muted" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement des avantages…</div>
        </template>
      </Suspense>
    </section>

    <!-- Quality Commitment -->
    <section id="quality" aria-labelledby="quality-title" class="scroll-mt-28" ref="qcEl">
      <Suspense>
        <template #default>
          <QualityCommitment v-if="enabled.quality && qcVis" tone="soft" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement des engagements qualité…</div>
        </template>
      </Suspense>
    </section>
  </main>

  <FooterComponent />
  <BackToTop :offset="420" :smooth="true" :respect-safe-area="true" aria-label="Remonter en haut" />
</template>

<script>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, defineAsyncComponent } from "vue";
import { useStore } from "vuex";
import http from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";

import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

// Imports dynamiques (chunkés)
const CompanyOverview    = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/CompanyOverview.vue"));
const TeamSection        = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/TeamSection.vue"));
const WhyChooseUs        = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/WhyChooseUs.vue"));
const QualityCommitment  = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/QualityCommitment.vue"));

export default {
  name: "AboutView",
  components: { HighHeader, FooterComponent, BackToTop, CompanyOverview, TeamSection, WhyChooseUs, QualityCommitment },
  setup() {
    const store = useStore();
    const currentLang = computed(() => store.getters.getLangue || "fr");

    // Refs des sections observées
    const coEl   = ref(null);
    const teamEl = ref(null);
    const whyEl  = ref(null);
    const qcEl   = ref(null);

    // Visibilité (IntersectionObserver)
    const coVis   = ref(false);
    const teamVis = ref(false);
    const whyVis  = ref(false);
    const qcVis   = ref(false);

    // Activation par BDD (par défaut ON → rétro-compat). Codes: company_overview, team, why_choose_us, quality
    const enabled = reactive({
      company_overview: true,
      team: true,
      why_choose_us: true,
      quality: true,
    });

    const observers = [];

    function makeObserver(flag) {
      if (!("IntersectionObserver" in window)) {
        // fallback vieux navigateurs
        flag.value = true;
        return { observe() {}, unobserve() {}, disconnect() {} };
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

    async function refreshEnabledMap() {
      try {
        const out = await fetchPageIdByCode("about", currentLang.value);
        const pageId = typeof out === "number" ? out : (out?.page_id ?? out?.id ?? null);
        if (!pageId) return;

        const { data } = await http.get("page-components", { params: { page_id: pageId } });
        const items = Array.isArray(data?.items) ? data.items : [];

        // On éteint tout, puis on alimente selon la BDD
        enabled.company_overview = enabled.team = enabled.why_choose_us = enabled.quality = false;

        for (const it of items) {
          const code = String(it.code || "").trim();
          const on = Number(it.is_enabled) === 1 || it.is_enabled === true;
          if (code in enabled) enabled[code] = !!on;
        }
      } catch (e) {
        // Si l’API échoue → rien ne casse, on garde ON
        console.warn("[AboutView] refreshEnabledMap:", e?.message || e);
      }
    }

    function ensureFirstRevealFallback() {
      // Si l’observer n’a pas encore déclenché, on force un 1er rendu après un court délai
      setTimeout(() => {
        if (!coVis.value   && enabled.company_overview) coVis.value   = true;
        if (!teamVis.value && enabled.team)             teamVis.value = true;
        if (!whyVis.value  && enabled.why_choose_us)    whyVis.value  = true;
        if (!qcVis.value   && enabled.quality)          qcVis.value   = true;
      }, 300);
    }

    onMounted(async () => {
      // Observers
      if (coEl.value)   makeObserver(coVis).observe(coEl.value);
      if (teamEl.value) makeObserver(teamVis).observe(teamEl.value);
      if (whyEl.value)  makeObserver(whyVis).observe(whyEl.value);
      if (qcEl.value)   makeObserver(qcVis).observe(qcEl.value);

      await refreshEnabledMap();
      ensureFirstRevealFallback();
    });

    watch(currentLang, async () => {
      await refreshEnabledMap();
      ensureFirstRevealFallback();
    });

    onBeforeUnmount(() => observers.forEach(o => o.disconnect()));

    return { coEl, teamEl, whyEl, qcEl, coVis, teamVis, whyVis, qcVis, enabled };
  },
};
</script>

<style scoped>
/* utilitaires Tailwind dans le template */
</style>
