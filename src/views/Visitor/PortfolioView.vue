<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Études de cas -->
    <section id="cases" aria-labelledby="cases-title" class="relative py-16 sm:py-20 scroll-mt-28">
      <div class="full-bleed-bg bg-white"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="cases-title" class="sr-only">Études de cas</h2>
              <CaseComponent />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des cas…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Logos clients -->
    <section id="clients" aria-labelledby="clients-title" class="relative py-16 sm:py-20 scroll-mt-28">
      <div class="full-bleed-bg bg-gray-50"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="clients-title" class="sr-only">Nos clients</h2>
              <ClientLogoComponent />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des logos…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Gallerie -->
    <section id="gallery" aria-labelledby="gallery-title" class="relative py-16 sm:py-20 scroll-mt-28">
      <div class="full-bleed-bg bg-gray-50"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="gallery-title" class="sr-only">Galerie</h2>
              <GallerieComponent />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement de la galerie…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Témoignages -->
    <section id="testimonials" aria-labelledby="testimonials-title" class="relative py-16 sm:py-20 scroll-mt-28">
      <div class="full-bleed-bg bg-white"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="testimonials-title" class="sr-only">Témoignages</h2>
              <TemoignageComponent />
            </div>
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement des témoignages…</p>
          </template>
        </Suspense>
      </div>
    </section>

    <!-- Focus / CTA -->
    <section id="focus" aria-labelledby="focus-title" class="relative py-16 sm:py-20 scroll-mt-28">

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <div>
              <h2 id="focus-title" class="sr-only">Mise en avant</h2>
              <FocusComponent tone="default" />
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
import { defineAsyncComponent } from "vue";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";


const CaseComponent = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Portfolio_Component/CaseComponent.vue")
);
const ClientLogoComponent = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Portfolio_Component/ClientLogoComponent.vue")
);
const GallerieComponent = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Portfolio_Component/GallerieComponent.vue")
);
const TemoignageComponent = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Home_Component/TemoignageComponent.vue")
);
const FocusComponent = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Portfolio_Component/FocusComponent.vue")
);

export default {
  name: "PortfolioView",
  components: {
    HighHeader,
    FooterComponent,
    CaseComponent,
    ClientLogoComponent,
    GallerieComponent,
    FocusComponent,
    TemoignageComponent,
    BackToTop
  },
};
</script>

<style scoped>
/* Fond “pleine largeur” (dépasse le conteneur pour toucher les bords) */
.full-bleed-bg {
  position: absolute;
  inset: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100vw;
  z-index: -1;
}
</style>