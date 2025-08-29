<template>
  <div class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
    <div class="w-[min(520px,92vw)] rounded-2xl bg-white/95 border border-gray-100 shadow-2xl p-6">
      <div class="flex items-start gap-3">
        <span
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl"
          :class="danger ? 'bg-red-50 text-red-600 ring-1 ring-red-100' : 'bg-brand-50 text-brand-600 ring-1 ring-brand-100'"
        >
          <i :class="icon"></i>
        </span>
        <div class="min-w-0">
          <h3 class="text-lg font-semibold text-ink-900">
            {{ title }}
          </h3>
          <p class="mt-1 text-ink-600">
            <slot>{{ message }}</slot>
          </p>
        </div>
        <button
          @click="$emit('cancel')"
          class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50"
          aria-label="Fermer"
        >
          <i class="fas fa-xmark"></i>
        </button>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button
          @click="$emit('cancel')"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
        >
          {{ cancelLabel }}
        </button>
        <button
          @click="$emit('confirm')"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white"
          :class="danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'"
        >
          <i :class="danger ? 'fas fa-trash-can' : 'fas fa-check'"></i>
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ConfirmDialog",
  props: {
    title: { type: String, default: "Confirmer l’action" },
    message: { type: String, default: "" },
    confirmLabel: { type: String, default: "Confirmer" },
    cancelLabel: { type: String, default: "Annuler" },
    danger: { type: Boolean, default: false },
    icon: { type: String, default: "fas fa-circle-question" },
  },
};
</script>