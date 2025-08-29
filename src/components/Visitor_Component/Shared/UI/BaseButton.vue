<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="[
      'inline-flex items-center justify-center rounded-lg font-semibold transition active:scale-[0.98] disabled:opacity-60',
      sizeClass,
      variantClass
    ]"
    v-bind="$attrs"
  >
    <slot />
  </button>
</template>

<script>
export default {
  name: 'BaseButton',
  props: {
    type: { type: String, default: 'button' },      // 'button' | 'submit'
    size: { type: String, default: 'md' },          // 'sm' | 'md' | 'lg'
    variant: { type: String, default: 'primary' },  // 'primary' | 'ghost' | 'soft'
    disabled: { type: Boolean, default: false }
  },
  computed: {
    sizeClass() {
      const map = {
        sm: 'px-3 py-2 text-sm',
        md: 'px-4 py-3 text-base',
        lg: 'px-5 py-3.5 text-base'
      };
      return map[this.size] || map.md;
    },
    variantClass() {
      const map = {
        primary: 'bg-brand-600 hover:bg-brand-700 text-white shadow-soft',
        ghost: 'bg-transparent text-brand-700 hover:bg-brand-50',
        soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100'
      };
      return map[this.variant] || map.primary;
    }
  }
};
</script>