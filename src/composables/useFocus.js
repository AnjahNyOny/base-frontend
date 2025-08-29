// src/composables/useFocus.js
import { ref } from "vue";

/**
 * Gestion simple de refs et focus pour 4 champs (titre/desc/url/alt) par ligne.
 */
export function useFocusRefs() {
  const titleRefs = ref({});
  const descRefs  = ref({});
  const urlRefs   = ref({});
  const altRefs   = ref({});

  const setTitleRef = (idx, el) => { if (el) titleRefs.value[idx] = el; };
  const setDescRef  = (idx, el) => { if (el)  descRefs.value[idx] = el; };
  const setUrlRef   = (idx, el) => { if (el)   urlRefs.value[idx] = el; };
  const setAltRef   = (idx, el) => { if (el)   altRefs.value[idx] = el; };

  const focusFirstField = (idx) => {
    const t = titleRefs.value[idx];
    const d = descRefs.value[idx];
    const u = urlRefs.value[idx];
    const a = altRefs.value[idx];
    const el = t || d || u || a;
    if (el && typeof el.focus === "function") el.focus();
  };

  const focusFirstErrorField = (errors, idx) => {
    const e = errors?.[idx] || {};
    if (e.titre && titleRefs.value[idx]) return titleRefs.value[idx].focus?.();
    if (e.description && descRefs.value[idx]) return descRefs.value[idx].focus?.();
    if (e.image_url && urlRefs.value[idx]) return urlRefs.value[idx].focus?.();
    if (e.alt && altRefs.value[idx]) return altRefs.value[idx].focus?.();
  };

  return {
    titleRefs, descRefs, urlRefs, altRefs,
    setTitleRef, setDescRef, setUrlRef, setAltRef,
    focusFirstField, focusFirstErrorField
  };
}