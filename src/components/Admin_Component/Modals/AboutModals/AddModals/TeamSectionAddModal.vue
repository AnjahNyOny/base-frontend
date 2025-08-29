<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8"
    >
      <h2 class="text-2xl font-bold mb-6 text-center">
        Ajouter un membre de l'équipe
      </h2>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Nom</label>
        <input
          v-model="newMember.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Nom du membre"
        />
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Poste</label>
        <input
          v-model="newMember.description"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Poste occupé"
        />
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Image (URL)</label>
        <input
          v-model="newMember.image_url"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Lien vers l'image"
        />
      </div>

      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Texte alternatif</label>
        <input
          v-model="newMember.alt"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description de l'image (accessibilité)"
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
          @click="addMember"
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
  name: "TeamSectionAddModal",
  data() {
    return {
      newMember: {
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
    addMember() {
      this.$emit("add", {
        ...this.newMember,
        langue: this.langue,
        page_id: this.pageId,
      });
    },
  },
};
</script>

<style scoped>
/* Pas de styles supplémentaires pour l’instant */
</style>