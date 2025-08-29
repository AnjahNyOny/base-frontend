<template>
    <div class="stat-card bg-blue-500 text-white p-4 rounded">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <p class="text-3xl font-bold">{{ value }}</p>
    </div>
  </template>
  
  <script>
  export default {
    name: "StatsCard",
    props: {
      title: {
        type: String,
        required: true,
      },
      value: {
        type: [Number, String],
        required: true,
      },
    },
  };
  </script>
  
  <style scoped>
  .stat-card {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  </style>