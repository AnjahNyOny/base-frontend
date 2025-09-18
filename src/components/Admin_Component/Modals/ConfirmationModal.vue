<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6 bg-black/45 backdrop-blur-sm transition-opacity duration-150"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="ids.label"
    :aria-describedby="ids.desc"
    @keydown.esc.prevent="handleCancel"
    @click.self="closeOnBackdrop ? handleCancel() : null"
    tabindex="-1"
  >
    <!-- Card -->
    <div
      ref="card"
      class="relative w-full max-w-md rounded-2xl bg-white/95 backdrop-blur ring-1 ring-ink-200/70 shadow-[0_30px_60px_-15px_rgba(0,0,0,.35)] animate-[modalIn_.16s_ease] focus:outline-none"
      @keydown="onDialogKeydown"
    >
      <!-- Accent top border -->
      <div
        class="absolute left-0 right-0 top-0 h-1.5 rounded-t-2xl"
        :class="accentClass"
      />

      <!-- Close button -->
      <button
        v-if="showClose"
        @click="handleCancel"
        class="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        aria-label="Fermer"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>

      <!-- Header -->
      <div class="px-6 sm:px-7 py-5 flex items-center gap-3">
        <span
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 text-base"
          :class="iconWrapClass"
        >
          <i :class="iconClass"></i>
        </span>
        <div class="min-w-0">
          <h2 :id="ids.label" class="text-xl font-bold leading-tight tracking-tight text-ink-900">
            {{ title }}
          </h2>
          <p v-if="subtitle" class="text-[13px] text-ink-400 mt-1">
            {{ subtitle }}
          </p>
        </div>
      </div>

      <!-- Body -->
      <div class="px-6 sm:px-7 pb-5">
        <p :id="ids.desc" class="text-ink-700 text-[15px] leading-relaxed">
          {{ message }}
        </p>

        <!-- Slot optionnel (ex. cases à cocher, détails…) -->
        <div v-if="$slots.default" class="mt-4">
          <slot />
        </div>
      </div>

      <!-- Footer actions -->
      <div class="px-6 sm:px-7 pb-6 flex flex-col sm:flex-row gap-2 sm:justify-end">
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium
                 bg-ink-100 text-ink-800 hover:bg-ink-200
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          @click="handleCancel"
          ref="cancelBtn"
        >
          {{ cancelLabel }}
        </button>

        <button
          type="button"
          class="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)]
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
          :class="confirmClass"
          :disabled="loading || disableConfirm"
          @click="handleConfirm"
          ref="confirmBtn"
        >
          <i v-if="loading" class="fa-solid fa-spinner fa-spin mr-2"></i>
          <i v-else-if="confirmIcon" :class="confirmIcon + ' mr-2'"></i>
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
let uid = 0;

export default {
  name: "ConfirmationModal",
  emits: ["confirm", "cancel"],
  props: {
    title: {
      type: String,
      default: "Confirmer l’action",
    },
    subtitle: {
      type: String,
      default: "",
    },
    message: {
      type: String,
      default: "Voulez-vous vraiment effectuer cette action ?",
    },
    variant: {
      type: String,
      default: "danger", // "danger" | "brand" | "info" | "warning" | "success"
    },
    confirmLabel: {
      type: String,
      default: "Confirmer",
    },
    cancelLabel: {
      type: String,
      default: "Annuler",
    },
    confirmIcon: {
      type: String,
      default: "", // ex: "fa-solid fa-check"
    },
    loading: {
      type: Boolean,
      default: false,
    },
    disableConfirm: {
      type: Boolean,
      default: false,
    },
    autofocus: {
      type: String,
      default: "confirm", // "confirm" | "cancel"
    },
    showClose: {
      type: Boolean,
      default: true,
    },
    closeOnBackdrop: {
      type: Boolean,
      default: true,
    },
    trapFocus: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      ids: {
        label: `cm-label-${++uid}`,
        desc: `cm-desc-${uid}`,
      },
      _focusables: [],
      _firstEl: null,
      _lastEl: null,
    };
  },
  computed: {
    accentClass() {
      switch (this.variant) {
        case "brand":   return "bg-gradient-to-r from-brand-300 to-brand-600";
        case "info":    return "bg-gradient-to-r from-sky-300 to-sky-600";
        case "warning": return "bg-gradient-to-r from-amber-300 to-amber-600";
        case "success": return "bg-gradient-to-r from-emerald-300 to-emerald-600";
        default:        return "bg-gradient-to-r from-rose-300 to-rose-600"; // danger
      }
    },
    iconWrapClass() {
      switch (this.variant) {
        case "brand":   return "bg-brand-50 text-brand-600 ring-brand-100";
        case "info":    return "bg-sky-50 text-sky-600 ring-sky-100";
        case "warning": return "bg-amber-50 text-amber-700 ring-amber-100";
        case "success": return "bg-emerald-50 text-emerald-700 ring-emerald-100";
        default:        return "bg-rose-50 text-rose-700 ring-rose-100";
      }
    },
    iconClass() {
      switch (this.variant) {
        case "brand":   return "fa-solid fa-sparkles";
        case "info":    return "fa-solid fa-circle-info";
        case "warning": return "fa-solid fa-triangle-exclamation";
        case "success": return "fa-solid fa-circle-check";
        default:        return "fa-solid fa-circle-exclamation"; // danger
      }
    },
    confirmClass() {
      switch (this.variant) {
        case "brand":   return "bg-brand-600 hover:bg-brand-700";
        case "info":    return "bg-sky-600 hover:bg-sky-700";
        case "warning": return "bg-amber-600 hover:bg-amber-700";
        case "success": return "bg-emerald-600 hover:bg-emerald-700";
        default:        return "bg-rose-600 hover:bg-rose-700"; // danger
      }
    },
  },
  mounted() {
    // Focus initial + recensement des focusables
    this.$nextTick(() => {
      this.refreshFocusables();
      const el = this.autofocus === "cancel" ? this.$refs.cancelBtn : this.$refs.confirmBtn;
      if (el && typeof el.focus === "function") el.focus();
    });
  },
  updated() {
    // Recalcule quand le slot / état change
    this.$nextTick(this.refreshFocusables);
  },
  methods: {
    refreshFocusables() {
      if (!this.trapFocus) return;
      const root = this.$refs.card;
      if (!root) return;
      const selectors = [
        "a[href]",
        "button:not([disabled])",
        "textarea:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        '[tabindex]:not([tabindex="-1"])',
      ].join(",");
      const list = Array.from(root.querySelectorAll(selectors))
        .filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1 && el.offsetParent !== null);
      this._focusables = list;
      this._firstEl = list[0] || null;
      this._lastEl = list[list.length - 1] || null;
    },
    onDialogKeydown(e) {
      // Enter => confirmer (évite les submits fantômes)
      if (e.key === "Enter") {
        e.preventDefault();
        this.handleConfirm();
        return;
      }
      // Trap Tab dans le modal
      if (!this.trapFocus || e.key !== "Tab" || this._focusables.length === 0) return;
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === this._firstEl || !this.$refs.card.contains(active)) {
          e.preventDefault();
          this._lastEl?.focus?.();
        }
      } else {
        if (active === this._lastEl) {
          e.preventDefault();
          this._firstEl?.focus?.();
        }
      }
    },
    handleConfirm() {
      if (this.loading || this.disableConfirm) return;
      this.$emit("confirm");
    },
    handleCancel() {
      this.$emit("cancel");
    },
  },
};
</script>

<style scoped>
@keyframes modalIn {
  from { opacity: 0; transform: translateY(6px) scale(.985); }
  to   { opacity: 1; transform: translateY(0)  scale(1); }
}
</style>
