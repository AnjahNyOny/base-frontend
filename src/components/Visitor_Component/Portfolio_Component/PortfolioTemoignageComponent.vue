<template>
  <section class="py-16 px-8 bg-white">
    <!-- Titre -->
    <h1 class="text-4xl font-extrabold text-blue-800 mb-4 text-center">
      {{ temoignage_title?.titre || "Témoignages" }}
    </h1>

    <!-- Liste des témoignages -->
    <div
      v-if="temoignages.length > 0"
      class="grid gap-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
    >
      <div
        v-for="temoignage in temoignages"
        :key="temoignage.id"
        class="bg-blue-50 border border-blue-200 shadow-lg rounded-xl p-6 flex flex-col items-center hover:shadow-xl transition-shadow duration-300"
      >
        <div
          class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center shadow-md mb-4"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="w-8 h-8 text-blue-600"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
          </svg>
        </div>
        <h3 class="text-xl font-bold text-blue-800 mb-2">
          {{ temoignage.nom }}
        </h3>
        <p class="text-sm text-gray-600 italic mb-4 text-center">
          "{{ temoignage.message }}"
        </p>
        <div class="text-sm text-gray-700">
          <span class="font-medium">{{ temoignage.email }}</span>
        </div>
      </div>
    </div>

    <!-- Message quand aucun témoignage -->
    <p v-else class="text-center text-gray-600">
      Aucun témoignage approuvé pour le moment.
    </p>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";

export default {
  name: "TemoignageApprouveComponent",
  data() {
    return {
      temoignages: [],
      temoignage_title: null,
      bouton: []
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
  },
  watch: {
    getLangue(newLang) {
      this.fetchTemoignages(newLang);
    },
  },
  methods: {
    async fetchTemoignages(lang) {
      try {
        // Récupérer le titre
        const titleResponse = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/contenu?type=testimony_title&langue=${lang}`
        );
        this.temoignage_title = titleResponse.data.singleContenu || {};
        console.log("Testimony : ", this.temoignage_title);


        // Récupérer les témoignages approuvés
        const response = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/temoignages/approuves`
        );

        if (response.data.temoignages) {
          this.temoignages = response.data.temoignages[0] || [];
        } else {
          console.error("Données inattendues :", response.data);
        }
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des témoignages :",
          error
        );
        this.temoignages = [];
      }
    },
  },
  mounted() {
    this.fetchTemoignages(this.getLangue);
  },
};
</script>

<style scoped>
.text-primary {
  color: #00509e;
}
.bg-secondary {
  background-color: #f3f4f6;
}
.bg-accent {
  background-color: #00509e;
}
</style>
