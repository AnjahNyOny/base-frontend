<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Company Overview -->
    <section id="company-overview" aria-labelledby="company-overview-title" class="scroll-mt-28">
      <Suspense>
        <template #default>
          <CompanyOverview tone="soft" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement de la présentation…</div>
        </template>
      </Suspense>
    </section>

    <!-- Team -->
    <section id="team" aria-labelledby="team-title" class="scroll-mt-28">
      <Suspense>
        <template #default>
          <TeamSection tone="default" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement de l’équipe…</div>
        </template>
      </Suspense>
    </section>

    <!-- Why Choose Us -->
    <section id="why-choose-us" aria-labelledby="why-choose-us-title" class="scroll-mt-28">
      <Suspense>
        <template #default>
          <WhyChooseUs tone="muted" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement des avantages…</div>
        </template>
      </Suspense>
    </section>

    <!-- Quality Commitment -->
    <section id="quality" aria-labelledby="quality-title" class="scroll-mt-28">
      <Suspense>
        <template #default>
          <QualityCommitment tone="soft" />
        </template>
        <template #fallback>
          <div class="text-center text-gray-500 py-16">Chargement des engagements qualité…</div>
        </template>
      </Suspense>
    </section>


    <!-- Exemple : même data que ton TeamSection (teamMembers) -->
    <!-- <TeamSectionShowcase variant="spotlight" /> -->
    <!-- Essaie : classic | media | glass | spotlight | tiles -->

  </main>

  <FooterComponent />
  <BackToTop :offset="420" :smooth="true" :respect-safe-area="true" aria-label="Remonter en haut" />
</template>

<script>
import { defineAsyncComponent } from "vue";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

// ⚠️ wrap avec defineAsyncComponent — PAS de fonction qui retourne directement import()
const CompanyOverview = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/About_Component/CompanyOverview.vue")
);
const TeamSection = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/About_Component/TeamSection.vue")
);
const WhyChooseUs = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/About_Component/WhyChooseUs.vue")
);
const QualityCommitment = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/About_Component/QualityCommitment.vue")
);
const TeamSectionShowcase = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/About_Component/TeamSectionShowcase.vue")
);

export default {
  name: "AboutView",
  components: {
    HighHeader,
    FooterComponent,
    CompanyOverview,
    TeamSection,
    WhyChooseUs,
    QualityCommitment,
    TeamSectionShowcase,
    BackToTop
  },
};
</script>