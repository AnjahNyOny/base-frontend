<!-- src/components/Shared/BackToTop.vue -->
<template>
  <button
    v-show="visible"
    @click="scrollTop"
    :aria-label="ariaLabel"
    class="fixed z-[100] grid place-items-center rounded-xl shadow-lg transition
           bottom-6 right-6 h-10 w-10 text-white
           bg-gradient-to-br from-brand-500 to-indigo-600
           hover:brightness-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
    :style="safeAreaStyle"
  >
    <!-- Icône par défaut (slot possible) -->
    <slot>
      <i class="fa-solid fa-arrow-up"></i>
    </slot>
  </button>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from "vue";

export default {
  name: "BackToTop",
  props: {
    /** Pixel à partir duquel le bouton s’affiche */
    offset: { type: Number, default: 420 },
    /** Libellé accessibilité */
    ariaLabel: { type: String, default: "Remonter en haut" },
    /** Active/désactive le scroll fluide (respecte reduced motion) */
    smooth: { type: Boolean, default: true },
    /** Ajoute un padding pour l’encoche iOS (safe-area) */
    respectSafeArea: { type: Boolean, default: true },
    /** Déclencheur de throttling (ms) pour l’écoute scroll */
    throttleMs: { type: Number, default: 100 },
  },
  setup(props) {
    const visible = ref(false);
    let t = null;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onScroll = () => {
      // throttle simple
      if (t) return;
      t = setTimeout(() => {
        visible.value = window.scrollY > props.offset;
        clearTimeout(t);
        t = null;
      }, props.throttleMs);
    };

    const scrollTop = () => {
      const behavior = props.smooth && !prefersReduced ? "smooth" : "auto";
      window.scrollTo({ top: 0, behavior });
    };

    onMounted(() => {
      window.addEventListener("scroll", onScroll, { passive: true });
      // init state
      visible.value = window.scrollY > props.offset;
    });

    onBeforeUnmount(() => {
      window.removeEventListener("scroll", onScroll);
      if (t) { clearTimeout(t); t = null; }
    });

    const safeAreaStyle = props.respectSafeArea
      ? { paddingRight: "env(safe-area-inset-right)", paddingBottom: "env(safe-area-inset-bottom)" }
      : {};

    return { visible, scrollTop, safeAreaStyle };
  },
};
</script>