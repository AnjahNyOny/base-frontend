<!-- components/Visitor_Component/Shared/SectionShell.vue -->
<template>
  <section :class="outerClass">
    <div class="container">
      <div :class="card ? 'bg-white rounded-2xl shadow-card p-6 md:p-10' : ''">
        <slot />
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'SectionShell',
  props: {
    card: { type: Boolean, default: false },
    outerClass: { type: String, default: 'py-14 md:py-20 bg-ink-50' },
  }
}
</script>