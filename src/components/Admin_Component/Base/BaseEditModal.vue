<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Card -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden
             rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <slot name="icon"><i class="fas fa-pen-to-square"></i></slot>
          </span>
          <div class="min-w-0">
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              <slot name="title">Modifier</slot>
            </h2>
            <p class="text-ink-500 text-sm">
              <slot name="subtitle"></slot>
            </p>
          </div>

          <button
            @click="$emit('close')"
            class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg
                   text-ink-400 hover:text-ink-700 hover:bg-ink-50
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            aria-label="Fermer"
          >
            <i class="fas fa-xmark"></i>
          </button>
        </div>

        <!-- Toolbar sous le header (optionnelle) -->
        <div class="mt-3">
          <slot name="toolbar"></slot>
        </div>
      </div>

      <!-- Body scrollable -->
      <div class="overflow-y-auto max-h-[calc(90vh-64px-72px)] px-6 sm:px-8 py-6">
        <slot name="body"></slot>
      </div>

      <!-- Footer -->
      <div class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4">
        <div class="flex items-center justify-end gap-3">
          <slot name="footer">
            <!-- Par défaut: simple annuler/enregistrer qui relaient des events -->
            <button
              @click="$emit('close')"
              type="button"
              class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium
                     text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Annuler
            </button>
            <button
              @click="$emit('save')"
              type="button"
              class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                     bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              <i class="fas fa-floppy-disk"></i>
              Enregistrer
            </button>
          </slot>
        </div>
      </div>
    </div>
  </div>
</template>