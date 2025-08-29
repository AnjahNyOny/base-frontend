<!-- src/views/Visitor/HomeView.vue -->
<template>
  <!-- Header -->
  <HeaderC />

  <!-- Contenu principal -->
  <main id="main" class="relative">
    <!-- Hero -->
    <section id="hero" aria-label="Hero" class="py-12 sm:py-16 lg:py-24">
      <HeroComponent />
    </section>


    <!-- Services -->
    <section id="services" aria-label="Nos services" class="py-12 sm:py-16 lg:py-24">
      <!-- FULL-BLEED WRAPPER -->
      <div class="relative w-screen left-1/2 -translate-x-1/2" style="max-width:100vw">
        <!-- Garde un container interne pour l’alignement du contenu -->
        <div class="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8">
          <ServicesComponent />
        </div>
      </div>
    </section>

    <!-- Réalisations (lazy) -->
    <section id="projects" aria-label="Nos réalisations" class="py-12 sm:py-16 lg:py-24" ref="projectsEl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <component v-if="projectsVisible" :is="RealisationAsync" />
          </template>
          <template #fallback>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" role="status" aria-live="polite">
              <div v-for="i in 6" :key="'skp-' + i"
                class="h-44 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse dark:from-slate-800 dark:to-slate-700" />
            </div>
          </template>
        </Suspense>
      </div>
    </section>



    <!-- Témoignages (lazy) -->
    <section id="testimonials" aria-label="Témoignages" class="py-12 sm:py-16 lg:py-24" ref="testimonialsEl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense>
          <template #default>
            <component v-if="testimonialsVisible" :is="TemoignageAsync" />
          </template>
          <template #fallback>
            <div class="space-y-3 py-2" role="status" aria-live="polite">
              <div
                class="h-3 rounded bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse dark:from-slate-800 dark:to-slate-700 w-11/12">
              </div>
              <div
                class="h-3 rounded bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse dark:from-slate-800 dark:to-slate-700 w-10/12">
              </div>
              <div
                class="h-3 rounded bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse dark:from-slate-800 dark:to-slate-700 w-9/12">
              </div>
            </div>
          </template>
        </Suspense>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <FooterC />

  <!-- Back to top -->
  <button v-show="showTop" @click="scrollTop" class="fixed bottom-6 right-6 z-40 grid place-items-center h-10 w-10 rounded-xl
           text-white bg-gradient-to-br from-brand-500 to-indigo-600 shadow-lg
           hover:brightness-110 active:scale-95 transition" aria-label="Remonter en haut">
    <i class="fa-solid fa-arrow-up"></i>
  </button>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount, defineAsyncComponent } from "vue";

/* Above-the-fold */
import HeaderC from "../../components/Visitor_Component/Shared/HighHeader.vue";
import FooterC from "../../components/Visitor_Component/Shared/FooterComponent.vue";
import HeroComponent from "../../components/Visitor_Component/Home_Component/HeroComponent.vue";
import ServicesComponent from "../../components/Visitor_Component/Home_Component/ServicesComponent.vue";


/* Lazy loaded */
const RealisationAsync = defineAsyncComponent(() =>
  import(/* webpackChunkName: "home-realisation" */ "../../components/Visitor_Component/Home_Component/RealisationComponent.vue")
);
const TemoignageAsync = defineAsyncComponent(() =>
  import(/* webpackChunkName: "home-temoignage" */ "../../components/Visitor_Component/Home_Component/TemoignageComponent.vue")
);

export default defineComponent({
  name: "HomeView",
  components: {
    HeaderC,
    FooterC,
    HeroComponent,
    ServicesComponent,

  },
  setup() {
    const projectsEl = ref(null);
    const testimonialsEl = ref(null);

    const projectsVisible = ref(false);
    const testimonialsVisible = ref(false);
    const showTop = ref(false);

    let ioProjects = null;
    let ioTestimonials = null;

    function makeObserver(cb) {
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      return new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) cb();
          });
        },
        { root: null, rootMargin: prefersReduced ? "0px" : "120px", threshold: 0.15 }
      );
    }

    const onScroll = () => {
      showTop.value = window.scrollY > 420;
    };

    function scrollTop() {
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    }

    onMounted(() => {
      // IO Réalisations
      if (projectsEl.value && !projectsVisible.value) {
        ioProjects = makeObserver(() => {
          projectsVisible.value = true;
          if (ioProjects) ioProjects.disconnect();
        });
        ioProjects.observe(projectsEl.value);
      }
      // IO Témoignages
      if (testimonialsEl.value && !testimonialsVisible.value) {
        ioTestimonials = makeObserver(() => {
          testimonialsVisible.value = true;
          if (ioTestimonials) ioTestimonials.disconnect();
        });
        ioTestimonials.observe(testimonialsEl.value);
      }

      // Scroll watcher pour Back-to-top
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    });

    onBeforeUnmount(() => {
      if (ioProjects) ioProjects.disconnect();
      if (ioTestimonials) ioTestimonials.disconnect();
      window.removeEventListener("scroll", onScroll);
    });

    return {
      RealisationAsync,
      TemoignageAsync,
      projectsEl,
      testimonialsEl,
      projectsVisible,
      testimonialsVisible,
      showTop,
      scrollTop,
    };
  },
});
</script>

<style scoped>
/* Pas d'@apply ici. Les utilitaires Tailwind sont dans le template. */
</style>