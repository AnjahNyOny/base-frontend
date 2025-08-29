<template>
  <HighHeader />

  <main id="main-content" class="min-h-screen">
    <!-- Contact -->
<section
  id="contact"
  aria-labelledby="contact-title"
  class="relative isolate py-2 sm:py-2 scroll-mt-28 overflow-visible overflow-x-clip"
>
      <!-- FOND PLEINE LARGEUR -->
      <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[100dvw] bg-gray-50 -z-10" aria-hidden="true"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Suspense>
          <template #default>
            <!-- <div>
              <h1 id="contact-title" class="sr-only">Nous contacter</h1>
              <ContactSection
                :isEditMode="$store.getters.isEditMode"
                :showGrid="false"
                :showTiledPattern="false"   
                :showPaperField="false"     
                :randomIcons="true"         
                :randomDensity="2"      
                :sizeMin="40"
                :sizeMax="80"
                :opacityMin="0.4"
                :opacityMax="0.6"
                :seed="2020"                
              />
            </div> -->
            <ContactSection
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
import { defineAsyncComponent } from "vue";
import HighHeader from "@/components/Visitor_Component/Shared/HighHeader.vue";
import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue";
import BackToTop from "@/components/Visitor_Component/Shared/UI/BackToTop.vue";

const ContactSection = defineAsyncComponent(() =>
  import("@/components/Visitor_Component/Contact_Component/ContactSection.vue")
);

export default {
  name: "ContactView",
  components: { HighHeader, FooterComponent, ContactSection, BackToTop },
  methods: {
    openEditModal(payload) {
      // À raccorder à ton flux modal global si besoin
      console.log("Open Contact Edit Modal with:", payload);
    },
  },
};
</script>

<style scoped></style>