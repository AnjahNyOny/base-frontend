<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8">
      <h2 class="text-2xl font-bold mb-6 text-center">Ajouter un service</h2>

      <!-- Titre -->
      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Titre du service</label>
        <input
          v-model="newService.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Titre"
        />
      </div>

      <!-- Description -->
      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Description</label>
        <textarea
          v-model="newService.description"
          rows="3"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description"
        ></textarea>
      </div>

      <!-- Image URL -->
      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Image (URL)</label>
        <input
          v-model="newService.image_url"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Lien vers l'image"
        />
      </div>

      <!-- Texte alternatif -->
      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Texte alternatif</label>
        <input
          v-model="newService.alt"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description de l'image (accessibilité)"
        />
      </div>

      <!-- Boutons -->
      <div class="flex justify-end space-x-4">
        <button
          @click="$emit('close')"
          class="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
        >
          Annuler
        </button>
        <button
          @click="addService"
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
  name: "ServicesComponentAddModal",
  data() {
    return {
      newService: {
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
    addService() {
      this.$emit("add", {
        ...this.newService,
        langue: this.langue,
        page_id: this.pageId,
      });
    },
  },
};
</script>