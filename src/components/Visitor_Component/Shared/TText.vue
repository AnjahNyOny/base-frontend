// components/TranslatedText.vue
<template>
  <span>{{ $t(key) }}</span>
</template>

<script>
export default {
  props: {
    key: {
      type: String,
      required: true
    }
  }
}
</script>
