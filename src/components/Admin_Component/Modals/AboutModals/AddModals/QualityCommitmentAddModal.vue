<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8"
    >
      <h2 class="text-2xl font-bold mb-6 text-center">
        Ajouter un engagement qualité
      </h2>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Titre</label>
        <input
          v-model="newItem.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Titre de l'engagement"
        />
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Description</label>
        <textarea
          v-model="newItem.description"
          rows="3"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description de l'engagement"
        ></textarea>
      </div>

      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Icône (nom FontAwesome)</label>
        <input
          v-model="newItem.image_url"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Ex: fa-solid fa-check-circle"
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
          @click="addItem"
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
  name: "QualityCommitmentAddModal",
  data() {
    return {
      newItem: {
        titre: "",
        description: "",
        image_url: "", // utilisé comme nom de l'icône
      },
    };
  },
  props: {
    langue: String,
    pageId: Number,
  },
  methods: {
    addItem() {
      this.$emit("add", {
        ...this.newItem,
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