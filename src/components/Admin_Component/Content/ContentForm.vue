<template>
    <form @submit.prevent="submitForm">
      <div class="mb-4">
        <label for="title" class="block text-sm font-medium">Title</label>
        <input
          v-model="form.title"
          id="title"
          type="text"
          class="border border-gray-300 rounded px-4 py-2 w-full"
        />
      </div>
      <div class="mb-4">
        <label for="language" class="block text-sm font-medium">Language</label>
        <select
          v-model="form.language"
          id="language"
          class="border border-gray-300 rounded px-4 py-2 w-full"
        >
          <option value="en">English</option>
          <option value="fr">French</option>
        </select>
      </div>
      <button
        type="submit"
        class="bg-green-500 text-white px-4 py-2 rounded"
      >
        {{ isEditing ? "Update" : "Save" }}
      </button>
      <button
        type="button"
        @click="$emit('cancel')"
        class="bg-gray-500 text-white px-4 py-2 rounded"
      >
        Cancel
      </button>
    </form>
  </template>
  
  <script>
  export default {
    name: "ContentForm",
    props: {
      isEditing: {
        type: Boolean,
        default: false,
      },
      initialForm: {
        type: Object,
        default: () => ({ title: "", language: "en" }),
      },
    },
    data() {
      return {
        form: { ...this.initialForm },
      };
    },
    methods: {
      submitForm() {
        this.$emit("submit", { ...this.form });
      },
    },
  };
  </script>
  
  <style scoped></style>