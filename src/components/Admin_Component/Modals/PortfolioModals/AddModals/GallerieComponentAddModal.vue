<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8"
    >
      <h2 class="text-2xl font-bold mb-6 text-center">
        Ajouter un projet à la galerie
      </h2>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Titre</label>
        <input
          v-model="newProject.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Titre du projet"
        />
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Description</label>
        <textarea
          v-model="newProject.description"
          rows="3"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description du projet"
        ></textarea>
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Image (URL)</label>
        <input
          v-model="newProject.image_url"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="URL de l’image"
        />
      </div>

      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Texte alternatif (alt)</label>
        <input
          v-model="newProject.alt"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Texte alternatif de l’image"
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
          @click="addGalleryItem"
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
  name: "GallerieComponentAddModal",
  data() {
    return {
      newProject: {
        titre: "",
        description: "",
        image_url: "",
        alt: "",
      },
    };
  },
  props: {
    langue: String,
    pageId: Number,
  },
  methods: {
    addGalleryItem() {
      this.$emit("add", {
        ...this.newProject,
        langue: this.langue,
        page_id: this.pageId,
      });
    },
  },
};
</script>

<style scoped>
/* Aucun style spécifique pour l’instant */
</style>