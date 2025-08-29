<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div
      class="bg-white w-11/12 md:w-1/2 lg:w-1/3 rounded-lg shadow-xl p-6 text-center"
    >
      <!-- Message -->
      <h2 class="text-xl font-semibold text-gray-800 mb-4">
        {{ title }}
      </h2>
      <p class="text-gray-600 mb-6">
        {{ message }}
      </p>

      <!-- Actions -->
      <div class="flex justify-center space-x-4">
        <button
          @click="$emit('cancel')"
          class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
        >
          Annuler
        </button>
        <button
          @click="$emit('confirm')"
          class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
        >
          Confirmer
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ConfirmationModal",
  props: {
    title: {
      type: String,
      default: "Confirmer la suppression",
    },
    message: {
      type: String,
      default: "Voulez-vous vraiment effectuer cette action ?",
    },
  },
};
</script>