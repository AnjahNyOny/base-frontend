<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8"
    >
      <h2 class="text-2xl font-bold mb-6 text-center">
        Ajouter une section de présentation
      </h2>

      <div class="mb-4">
        <label class="block text-gray-700 font-medium mb-2">Titre</label>
        <input
          v-model="newSection.titre"
          type="text"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Titre de la section"
        />
      </div>

      <div class="mb-6">
        <label class="block text-gray-700 font-medium mb-2">Description</label>
        <textarea
          v-model="newSection.description"
          rows="4"
          class="w-full border border-gray-300 rounded p-2"
          placeholder="Description de la section"
        ></textarea>
      </div>

      <div class="flex justify-end space-x-4">
        <button
          @click="$emit('close')"
          class="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
        >
          Annuler
        </button>
        <button
          @click="addSection"
          class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Ajouter
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { useToast } from "vue-toastification";

export default {
  name: "CompanyOverviewAddModal",
  data() {
    return {
      newSection: {
        titre: "",
        description: "",
      },
    };
  },
  props: {
    langue: String,
    pageId: Number,
  },
  methods: {
    addSection() {
      this.$emit("add", {
        ...this.newSection,
        langue: this.langue,
        page_id: this.pageId,
      });
    },
  },
  //   methods: {
  //     addSection() {
  //       const toast = useToast();

  //       if (!this.newSection.titre || !this.newSection.description) {
  //         toast.error("Veuillez remplir tous les champs.");
  //         return;
  //       }

  //       this.$emit("add", this.newSection);
  //       toast.success("Section ajoutée avec succès !");
  //     },
  //   },
};
</script>
<style scoped>
/* Pas de styles supplémentaires pour l'instant */
</style>