<template>
  <!-- Backdrop -->
  <div class="fixed inset-0 z-[999]">
    <!-- voile + halo -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-black/50 via-black/40 to-black/50 backdrop-blur-[2px]"
      @click="$emit('close')"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -top-24 -left-16 h-[420px] w-[420px] rounded-full bg-brand-500/25 blur-3xl"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -bottom-20 -right-12 h-[520px] w-[520px] rounded-full bg-indigo-500/20 blur-3xl"
      aria-hidden="true"
    ></div>

    <!-- Panel -->
    <div class="relative h-full w-full grid place-items-center p-4">
      <div
        class="relative w-[min(720px,92vw)] max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-[0_20px_70px_-25px_rgba(2,6,23,.35)] ring-1 ring-ink-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <!-- Top accent -->
        <div class="absolute top-0 inset-x-0 h-[5px] bg-gradient-to-r from-brand-500 via-indigo-500 to-brand-400"></div>

        <!-- Close -->
        <button
          @click="$emit('close')"
          class="absolute top-3 right-3 inline-flex items-center justify-center h-9 w-9 rounded-full
                 bg-white text-ink-500 ring-1 ring-ink-200/70 hover:text-brand-600 hover:ring-brand-300
                 shadow-sm transition"
          aria-label="Fermer"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>

        <!-- Header -->
        <div class="px-6 sm:px-8 pt-7 pb-5">
          <div class="flex items-start gap-4">
            <div
              class="grid place-items-center h-12 w-12 rounded-2xl text-white
                     bg-gradient-to-br from-brand-500 to-indigo-600 shadow-md ring-1 ring-white/50 shrink-0"
              aria-hidden="true"
            >
              <i class="fa-solid fa-comments text-lg"></i>
            </div>
            <div class="min-w-0">
              <h2 id="modal-title" class="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-900">
                {{ getLangue === 'en' ? 'Edit testimonials header' : 'Modifier l’en-tête des témoignages' }}
              </h2>
              <p class="mt-1 text-sm text-ink-500">
                {{ getLangue === 'en'
                    ? 'Update the title and the short description shown above the testimonials.'
                    : 'Mettez à jour le titre et la courte description affichés au-dessus des témoignages.' }}
              </p>
            </div>
          </div>

          <!-- Divider -->
          <div class="mt-5 h-px w-full bg-gradient-to-r from-transparent via-ink-200 to-transparent"></div>
        </div>

        <!-- Body -->
        <div class="px-6 sm:px-8 pb-8">
          <!-- Titre -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-ink-700 mb-2">
              <span class="inline-flex items-center gap-2">
                <i class="fa-solid fa-heading text-brand-600"></i>
                {{ getLangue === 'en' ? 'Section title' : 'Titre de la section' }}
              </span>
            </label>

            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 grid place-items-center text-brand-600">
                <i class="fa-solid fa-quote-left"></i>
              </span>
              <input
                type="text"
                v-model.trim="editable.titre"
                @blur="touched.titre = true"
                :class="[
                  'block w-full pl-10 pr-3 py-3 rounded-xl text-ink-900 placeholder-ink-400',
                  'bg-gradient-to-br from-white to-ink-50/40 border ring-1',
                  touched.titre && errors.titre
                    ? 'border-red-300 ring-red-200 focus:ring-2 focus:ring-red-300'
                    : 'border-ink-200 ring-ink-100 focus:ring-2 focus:ring-brand-300 focus:border-brand-400',
                  'shadow-[inset_0_1px_0_rgba(255,255,255,.6),_0_1px_1px_rgba(2,6,23,.04)] transition'
                ]"
                :placeholder="getLangue === 'en' ? 'What clients say' : 'Ce que disent nos clients'"
              />
            </div>
            <p v-if="touched.titre && errors.titre" class="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-exclamation"></i>{{ errors.titre }}
            </p>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-2">
              <span class="inline-flex items-center gap-2">
                <i class="fa-solid fa-align-left text-brand-600"></i>
                {{ getLangue === 'en' ? 'Section description' : 'Description de la section' }}
              </span>
            </label>

            <div class="relative">
              <span class="absolute top-3 left-3 text-brand-600">
                <i class="fa-regular fa-message"></i>
              </span>
              <textarea
                v-model="editable.description"
                rows="4"
                maxlength="600"
                @blur="touched.description = true"
                :class="[
                  'block w-full pl-10 pr-3 py-3 rounded-xl resize-y text-ink-900 placeholder-ink-400',
                  'bg-gradient-to-br from-white to-ink-50/40 border ring-1',
                  touched.description && errors.description
                    ? 'border-red-300 ring-red-200 focus:ring-2 focus:ring-red-300'
                    : 'border-ink-200 ring-ink-100 focus:ring-2 focus:ring-brand-300 focus:border-brand-400',
                  'shadow-[inset_0_1px_0_rgba(255,255,255,.6),_0_1px_1px_rgba(2,6,23,.04)] transition'
                ]"
                :placeholder="getLangue === 'en'
                  ? 'They trusted us — here is their feedback.'
                  : 'Ils nous ont fait confiance, voici leur retour.'"
              ></textarea>

              <!-- Compteur -->
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ring-1 ring-ink-200/70">
                  <i class="fa-regular fa-circle-check"></i>
                  {{ (editable.description || '').length }}/600
                </span>
              </div>
            </div>
            <p v-if="touched.description && errors.description" class="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-exclamation"></i>{{ errors.description }}
            </p>
          </div>

          <!-- Actions -->
          <div class="mt-8 flex items-center justify-end gap-3">
            <button
              @click="$emit('close')"
              type="button"
              class="inline-flex items-center gap-2 px-5 py-2 rounded-full font-medium
                     text-ink-700 bg-white border border-ink-200 ring-1 ring-ink-100
                     hover:bg-ink-50 hover:text-brand-700 transition"
            >
              <i class="fa-regular fa-circle-xmark"></i>
              {{ getLangue === 'en' ? 'Cancel' : 'Annuler' }}
            </button>

            <button
              @click="save"
              type="button"
              :disabled="hasErrors || isSaving"
              :title="hasErrors ? (getLangue === 'en' ? 'Fix errors before saving' : 'Veuillez corriger les erreurs avant d’enregistrer') : ''"
              class="group relative inline-flex items-center gap-2 px-5 py-2 rounded-full font-semibold
                     text-white bg-gradient-to-r from-brand-600 to-indigo-600
                     hover:brightness-[1.05] active:scale-[0.98]
                     shadow-[0_10px_30px_-10px_rgba(30,64,175,.45)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                     disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              <span v-if="!isSaving" class="inline-flex items-center gap-2">
                <i class="fa-solid fa-floppy-disk"></i>
                {{ getLangue === 'en' ? 'Save' : 'Enregistrer' }}
              </span>
              <span v-else class="inline-flex items-center gap-2">
                <i class="fa-solid fa-spinner animate-spin"></i>
                {{ getLangue === 'en' ? 'Saving…' : 'Enregistrement…' }}
              </span>

              <!-- Shine -->
              <span
                class="pointer-events-none absolute inset-0 rounded-full opacity-0 group-hover:opacity-100
                       bg-gradient-to-r from-white/10 to-transparent transition"
                aria-hidden="true"
              ></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import { toRaw, isProxy } from "vue";
import { mapGetters } from "vuex";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

// retire Proxy/vue reactivity et clone en objet simple
function defrost(obj) {
  try {
    const raw = isProxy(obj) ? toRaw(obj) : obj;
    return JSON.parse(JSON.stringify(raw));
  } catch {
    return obj ?? {};
  }
}

function normalizeTemoignageTitlePayload(data) {
  // attendu: { temoignageTitle: { id, titre, description } } ou objet direct
  const src = data?.temoignageTitle ?? data ?? {};
  const clean = defrost(src);
  return {
    id: clean?.id ?? null,
    titre: clean?.titre ?? "",
    description: clean?.description ?? "",
  };
}

export default {
  name: "TemoignageEditModal",
  emits: ["close", "saved"],
  props: {
    data: { type: Object, default: () => ({}) }, // { temoignageTitle? }
    langue: { type: String, default: "fr" },
  },
  data() {
    const editable = normalizeTemoignageTitlePayload(this.data);
    return {
      editable,
      touched: { titre: false, description: false },
      isSaving: false,
      toast: null,
      _hydrated: false,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    errors() {
      const desc = this.editable?.description || "";
      return {
        titre: !(this.editable?.titre || "").trim()
          ? (this.getLangue === 'en' ? 'Title is required.' : 'Le titre est obligatoire.')
          : null,
        description:
          desc.length > 600
            ? (this.getLangue === 'en'
                ? `Max 600 characters (${desc.length}/600).`
                : `Max 600 caractères (${desc.length}/600).`)
            : null,
      };
    },
    hasErrors() {
      return !!(this.errors.titre || this.errors.description);
    },
  },
  created() {
    this.toast = useToast();
    this.hydrateIfMissing();
  },
  methods: {
    async hydrateIfMissing() {
      try {
        if (this.editable?.id) return;
        const lang = this.langue || this.getLangue || "fr";
        const { data } = await axios.get(`${API_BASE}/api/temoignage-title`, { params: { langue: lang } });
        const single = data?.singleContenu || null;
        if (single) {
          this.editable = normalizeTemoignageTitlePayload(single);
        }
        this._hydrated = true;
      } catch (e) {
        console.warn("[TemoignageEditModal] hydrateIfMissing:", e?.message || e);
      }
    },

    async save() {
      try {
        if (this.isSaving) return;
        this.touched.titre = true;
        this.touched.description = true;

        if (this.hasErrors) {
          this.toast.error(
            this.getLangue === 'en' ? "Please fix errors before saving." : "Veuillez corriger les erreurs avant d’enregistrer."
          );
          return;
        }

        this.isSaving = true;
        const lang = this.langue || this.getLangue || "fr";

        await axios.put(`${API_BASE}/api/temoignage-title`, {
          langue: lang,
          titre: (this.editable.titre || "").trim(),
          description: (this.editable.description || "").trim(),
        });

        this.toast.success(this.getLangue === 'en' ? "Saved." : "Enregistré.");
        this.$emit("saved");
      } catch (e) {
        const msg = e?.response?.data?.error || e?.message || "Erreur lors de la sauvegarde";
        this.toast.error(msg);
      } finally {
        this.isSaving = false;
      }
    },
  },
  watch: {
    data: {
      deep: true,
      immediate: true,
      handler(n) {
        const next = normalizeTemoignageTitlePayload(n);
        if (
          (this.editable?.id ?? null) !== (next?.id ?? null) ||
          (this.editable?.titre ?? "") !== (next?.titre ?? "") ||
          (this.editable?.description ?? "") !== (next?.description ?? "")
        ) {
          this.editable = next;
        }
        if (!this.editable?.id && !this._hydrated) this.hydrateIfMissing();
      },
    },
    langue(n, o) {
      if (n !== o && !this.isSaving) {
        this._hydrated = false;
        this.hydrateIfMissing();
      }
    },
    getLangue(n, o) {
      if (n !== o && !this.isSaving) {
        this._hydrated = false;
        this.hydrateIfMissing();
      }
    },
  },
};
</script>

<style scoped>
/* nothing fancy here; tout est en utilitaires Tailwind */
</style>