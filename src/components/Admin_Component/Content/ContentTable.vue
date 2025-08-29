<template>
    <table class="table-auto w-full border-collapse border border-gray-300">
      <thead>
        <tr class="bg-gray-200">
          <th class="border border-gray-300 px-4 py-2">Title</th>
          <th class="border border-gray-300 px-4 py-2">Language</th>
          <th class="border border-gray-300 px-4 py-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="content in contents" :key="content.id">
          <td class="border border-gray-300 px-4 py-2">{{ content.title }}</td>
          <td class="border border-gray-300 px-4 py-2">{{ content.language }}</td>
          <td class="border border-gray-300 px-4 py-2">
            <button
              @click="$emit('edit', content)"
              class="bg-yellow-500 text-white px-2 py-1 rounded"
            >
              Edit
            </button>
            <button
              @click="$emit('delete', content.id)"
              class="bg-red-500 text-white px-2 py-1 rounded"
            >
              Delete
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </template>
  
  <script>
  export default {
    name: "ContentTable",
    props: {
      contents: {
        type: Array,
        required: true,
      },
    },
  };
  </script>
  
  <style scoped>
  .table-auto {
    margin-top: 1rem;
    background: white;
  }
  </style>