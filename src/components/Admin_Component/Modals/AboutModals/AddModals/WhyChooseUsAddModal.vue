<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8"
    >
      <h2 class="text-2xl font-bold mb-6 text-center">
        Ajouter une raison de nous choisir
      </h2>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Titre</label>
        <input
          v-model="newReason.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Titre de l'avantage"
        />
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Description</label>
        <textarea
          v-model="newReason.description"
          rows="3"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description de l'avantage"
        ></textarea>
      </div>

      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Icône (nom FontAwesome)</label>
        <input
          v-model="newReason.image_url"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Ex: fa-solid fa-star"
        />
      </div>

      <div class="flex justify-end space-x-4">
        <button
          @click="$emit('close')"
          class="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
        >
          Annuler
        </button>
        <button
          @click="addReason"
          class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Ajouter
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "WhyChooseUsAddModal",
  data() {
    return {
      newReason: {
        titre: "",
        description: "",
        image_url: "", // utilisé comme nom de l'icône FontAwesome
      },
    };
  },
  props: {
    langue: String,
    pageId: Number,
  },
  methods: {
    addReason() {
      this.$emit("add", {
        ...this.newReason,
        langue: this.langue,
        page_id: this.pageId,
      });
    },
  },
};
</script>

<style scoped>
/* Pas de styles supplémentaires */
</style>