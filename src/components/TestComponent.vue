<template>
  <div class="card">
    <h1>Test @apply</h1>
    <p>Si ceci est stylé, Volar et Tailwind fonctionnent !</p>
  </div>
</template>

<style scoped>
.card {
  @apply bg-white text-black p-4 rounded-lg shadow-md;
}
</style>