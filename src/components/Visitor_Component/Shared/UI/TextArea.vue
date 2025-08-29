<!-- components/Visitor_Component/Shared/UI/TextArea.vue -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-ink-700">
      {{ label }}
    </label>
    <div class="mt-1.5">
      <textarea
        :id="id"
        rows="rows"
        v-bind="$attrs"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        class="w-full rounded-lg border border-ink-200 bg-white px-4 py-3 text-ink-900 placeholder-ink-400 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: 'TextArea',
  props: { id: String, label: String, rows: {type:[String,Number],default:4}, modelValue: String }
}
</script>