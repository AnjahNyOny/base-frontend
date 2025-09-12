<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Contact -->
    <section
      id="contact"
      aria-labelledby="contact-title"
      class="relative isolate py-2 sm:py-2 scroll-mt-28 overflow-visible overflow-x-clip"
      ref="contactEl"
    >
      <!-- FOND PLEINE LARGEUR -->
      <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[100dvw] bg-gray-50 -z-10" aria-hidden="true"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Suspense>
          <template #default>
            <ContactSection
              v-if="contactVis"
              :isEditMode="$store.getters.isEditMode"
              :show-grid="false"
              :show-tiled-pattern="false"
              :show-paper-field="false"
              :random-icons="true"
              :random-density="1.8"
              :size-min="25"
              :size-max="35"
              :opacity-min="0.2"
              :opacity-max="0.3"
              :seed="2025"
            />
          </template>
          <template #fallback>
            <p class="text-center text-ink-500">Chargement du contact…</p>
          </template>
        </Suspense>
      </div>
    </section>
  </main>

  <FooterComponent />
  <BackToTop :offset="300">
    <i class="fa-solid fa-chevron-up text-lg"></i>
  </BackToTop>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, defineAsyncComponent } from "vue";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

const ContactSection = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Contact_Component/ContactSection.vue")
);

export default {
  name: "ContactView",
  components: { HighHeader, FooterComponent, BackToTop, ContactSection },
  setup() {
    const contactEl = ref(null);
    const contactVis = ref(false);
    let io;

    onMounted(() => {
      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      io = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            contactVis.value = true;
            obs.unobserve(e.target);
          }
        });
      }, { root: null, rootMargin: prefersReduced ? "0px" : "120px", threshold: 0.15 });

      if (contactEl.value) io.observe(contactEl.value);
    });

    onBeforeUnmount(() => io && io.disconnect());

    return { contactEl, contactVis };
  },
  methods: {
    openEditModal(payload) {
      console.log("Open Contact Edit Modal with:", payload);
    },
  },
};
</script>

<style scoped></style>
