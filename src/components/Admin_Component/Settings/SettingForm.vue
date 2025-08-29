<template>
    <form @submit.prevent="submitSettings">
      <div class="mb-4">
        <label for="siteName" class="block text-sm font-medium">Site Name</label>
        <input
          v-model="settings.siteName"
          id="siteName"
          type="text"
          class="border border-gray-300 rounded px-4 py-2 w-full"
        />
      </div>
      <div class="mb-4">
        <label for="defaultLanguage" class="block text-sm font-medium">Default Language</label>
        <select
          v-model="settings.defaultLanguage"
          id="defaultLanguage"
          class="border border-gray-300 rounded px-4 py-2 w-full"
        >
          <option value="en">English</option>
          <option value="fr">French</option>
        </select>
      </div>
      <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Save Settings</button>
    </form>
  </template>
  
  <script>
  export default {
    name: "SettingsForm",
    data() {
      return {
        settings: {
          siteName: "My Website",
          defaultLanguage: "en",
        },
      };
    },
    methods: {
      submitSettings() {
        this.$emit("save-settings", this.settings);
      },
    },
  };
  </script>