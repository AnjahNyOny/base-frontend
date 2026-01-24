<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    
    <div
      id="contact"
      class="relative w-full scroll-mt-20"
      ref="contactEl"
    >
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
          <div class="py-32 flex justify-center items-center bg-slate-50">
             <i class="fas fa-circle-notch animate-spin text-slate-400 text-2xl"></i>
          </div>
        </template>
      </Suspense>
    </div>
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
      // Fallback immédiat si l'API IntersectionObserver n'existe pas
      if (!("IntersectionObserver" in window)) {
        contactVis.value = true;
        return;
      }

      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        
      io = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            contactVis.value = true;
            obs.unobserve(e.target);
          }
        });
      }, { root: null, rootMargin: prefersReduced ? "0px" : "200px", threshold: 0.05 });

      if (contactEl.value) io.observe(contactEl.value);
    });

    onBeforeUnmount(() => io && io.disconnect());

    return { contactEl, contactVis };
  },
};
</script>

<style scoped>
/* Plus de style nécessaire ici */
</style>