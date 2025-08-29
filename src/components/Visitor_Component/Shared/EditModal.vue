<template>
  <div class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center overflow-y-auto">
    <div
      class="bg-white w-11/12 max-w-2xl rounded shadow-lg p-6 relative overflow-hidden"
    >
      <h2 class="text-xl font-bold mb-4">Éditer le contenu</h2>

      <!-- Conteneur défilable -->
      <div class="max-h-[70vh] overflow-y-auto">
        <!-- Formulaire d'édition -->
        <form @submit.prevent="saveChanges">
          <div v-if="data?.title">
            <label class="block mb-2 font-semibold">Titre :</label>
            <input
              v-model="localData.title.titre"
              type="text"
              class="w-full border px-3 py-2 rounded mb-4"
            />
          </div>

          <div v-if="data?.services?.length">
            <h3 class="font-semibold mb-2">Services :</h3>
            <div
              v-for="(service, index) in localData.services"
              :key="index"
              class="mb-4"
            >
              <label class="block mb-1">Titre du service :</label>
              <input
                v-model="service.titre"
                type="text"
                class="w-full border px-3 py-2 rounded mb-2"
              />

              <label class="block mb-1">Description :</label>
              <textarea
                v-model="service.description"
                class="w-full border px-3 py-2 rounded mb-2"
              ></textarea>

              <label class="block mb-1">URL de l'image :</label>
              <input
                v-model="service.image_url"
                type="text"
                class="w-full border px-3 py-2 rounded"
              />
            </div>
          </div>
        </form>
      </div>

      <!-- Boutons d'action -->
      <div class="flex justify-end mt-6">
        <button
          type="button"
          class="bg-gray-300 text-gray-900 px-4 py-2 rounded mr-2"
          @click="$emit('close')"
        >
          Annuler
        </button>
        <button
          type="submit"
          class="bg-blue-500 text-white px-4 py-2 rounded"
          @click="saveChanges"
        >
          Sauvegarder
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    data: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      localData: JSON.parse(JSON.stringify(this.data)), // Clone des données pour édition locale
    };
  },
  methods: {
    saveChanges() {
      this.$emit("save", this.localData); // Émet les nouvelles données
    },
  },
};
</script>

<style>
/* Ajout de styles pour s'assurer que le contenu est bien géré */
.fixed {
  z-index: 1000; /* Pour s'assurer que le modal est au-dessus des autres éléments */
}

.overflow-hidden {
  box-shadow: rgba(0, 0, 0, 0.15) 0px 4px 12px;
}
</style>
