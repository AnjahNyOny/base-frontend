<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Company Overview -->
    <section id="company-overview" aria-labelledby="company-overview-title" class="scroll-mt-28" ref="coEl">
      <Suspense>
        <template #default>
          <CompanyOverview v-if="coVis" tone="soft" />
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
          <TeamSection v-if="teamVis" tone="default" />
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
          <WhyChooseUs v-if="whyVis" tone="muted" />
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
          <QualityCommitment v-if="qcVis" tone="soft" />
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
import { ref, onMounted, onBeforeUnmount, defineAsyncComponent } from "vue";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

// Imports dynamiques (chunkés)
const CompanyOverview = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/CompanyOverview.vue"));
const TeamSection = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/TeamSection.vue"));
const WhyChooseUs = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/WhyChooseUs.vue"));
const QualityCommitment = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/QualityCommitment.vue"));

export default {
  name: "AboutView",
  components: { HighHeader, FooterComponent, BackToTop, CompanyOverview, TeamSection, WhyChooseUs, QualityCommitment },
  setup() {
    const coEl = ref(null), teamEl = ref(null), whyEl = ref(null), qcEl = ref(null);
    const coVis = ref(false), teamVis = ref(false), whyVis = ref(false), qcVis = ref(false);

    const observers = [];

    function makeObserver(flag) {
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

    onMounted(() => {
      if (coEl.value) makeObserver(coVis).observe(coEl.value);
      if (teamEl.value) makeObserver(teamVis).observe(teamEl.value);
      if (whyEl.value) makeObserver(whyVis).observe(whyEl.value);
      if (qcEl.value) makeObserver(qcVis).observe(qcEl.value);
    });

    onBeforeUnmount(() => observers.forEach(o => o.disconnect()));

    return { coEl, teamEl, whyEl, qcEl, coVis, teamVis, whyVis, qcVis };
  },
};
</script>

<style scoped>
/* utilitaires Tailwind dans le template */
</style>

