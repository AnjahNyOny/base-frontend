<template>
  <div
    v-if="visible"
    class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
  >
    <div
      class="bg-white w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8 relative"
    >
      <!-- Bouton pour fermer le modal -->
      <button
        @click="closeModal"
        class="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
      >
        ✕
      </button>

      <!-- Titre du modal -->
      <h2 class="text-2xl font-bold text-gray-800 mb-6">
        {{ title }}
      </h2>

      <!-- Contenu dynamique du modal -->
      <slot name="content"></slot>

      <!-- Actions dynamiques -->
      <div class="flex justify-end space-x-4 mt-8">
        <slot name="actions">
          <button
            @click="closeModal"
            class="px-5 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            Annuler
          </button>
          <button
            @click="saveChanges"
            class="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
          >
            Sauvegarder
          </button>
        </slot>
      </div>
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";

export default {
  name: "GeneralEditModal",
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
    title: {
      type: String,
      default: "Modifier les informations",
    },
    initialData: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      formData: { ...this.initialData },
    };
  },
  methods: {
    closeModal() {
      this.$emit("close");
    },
    saveChanges() {
      const toast = useToast();
      this.$emit("save", this.formData);
      toast.success("Données mises à jour avec succès !");
    },
  },
};
</script>

<style scoped>
button {
  transition: all 0.3s ease-in-out;
}
button:hover {
  transform: scale(1.02);
}
</style>
