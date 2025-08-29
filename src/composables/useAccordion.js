// src/composables/useAccordion.js
import { ref, computed, watch } from "vue";

/**
 * Simple gestion d'accordéon synchronisée avec un tableau source.
 * @param {{ value: any[] }} source - ex: { value: editableServices }
 * @param {(idx:number)=>void} onOpen - callback quand une ligne s'ouvre (optionnel)
 */
export function useAccordion(source, onOpen) {
  const expanded = ref([]);

  // garder expanded aligné avec la longueur du tableau
  const syncLength = () => {
    const len = Array.isArray(source.value) ? source.value.length : 0;
    if (expanded.value.length !== len) {
      expanded.value = Array(len).fill(false);
    }
  };

  watch(
    () => source.value,
    () => syncLength(),
    { deep: true, immediate: true }
  );

  const allExpanded = computed(() => {
    const arr = expanded.value;
    return arr.length > 0 && arr.every(Boolean);
  });

  const toggle = (idx) => {
    const arr = expanded.value.slice();
    arr[idx] = !arr[idx];
    expanded.value = arr;
    if (arr[idx] && typeof onOpen === "function") onOpen(idx);
  };

  const toggleAllSmart = () => {
    const arr = expanded.value;
    const shouldOpen = arr.some(v => !v);
    expanded.value = Array(arr.length).fill(!!shouldOpen);
  };

  const initCollapsed = () => {
    expanded.value = Array(expanded.value.length).fill(false);
  };

  const openLast = () => {
    if (expanded.value.length === 0) return;
    expanded.value = expanded.value.map((_, i, a) => i === a.length - 1);
    if (typeof onOpen === "function") onOpen(expanded.value.length - 1);
  };

  return { expanded, allExpanded, toggle, toggleAllSmart, initCollapsed, openLast };
}