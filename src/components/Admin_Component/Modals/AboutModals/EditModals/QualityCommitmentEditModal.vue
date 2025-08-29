<template>
  <!-- Backdrop + halos -->
  <div class="fixed inset-0 z-[999]">
    <div
      class="absolute inset-0 bg-gradient-to-br from-black/50 via-black/40 to-black/50 backdrop-blur-[2px]"
      @click="$emit('close')"
      aria-hidden="true"
    ></div>
    <div class="pointer-events-none absolute -top-24 -left-16 h-[420px] w-[420px] rounded-full bg-brand-500/25 blur-3xl"></div>
    <div class="pointer-events-none absolute -bottom-20 -right-12 h-[520px] w-[520px] rounded-full bg-indigo-500/20 blur-3xl"></div>

    <!-- Panel -->
    <div class="relative h-full w-full grid place-items-center p-4">
      <div
        class="relative w-[min(720px,92vw)] max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-[0_20px_70px_-25px_rgba(2,6,23,.35)] ring-1 ring-ink-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qc-modal-title"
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
              <i class="fa-solid fa-shield-heart text-lg"></i>
            </div>
            <div class="min-w-0">
              <h2 id="qc-modal-title" class="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-900">
                Modifier l’engagement qualité
              </h2>
              <p class="mt-1 text-sm text-ink-500">
                Mettez à jour le titre et la brève description de la section.
              </p>
            </div>
          </div>
          <div class="mt-5 h-px w-full bg-gradient-to-r from-transparent via-ink-200 to-transparent"></div>
        </div>

        <!-- Body -->
        <div class="px-6 sm:px-8 pb-8">
          <!-- Titre -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-ink-700 mb-2">
              <span class="inline-flex items-center gap-2">
                <i class="fa-solid fa-heading text-brand-600"></i>
                Titre de la section
              </span>
            </label>

            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 grid place-items-center text-brand-600">
                <i class="fa-solid fa-pen-nib"></i>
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
                placeholder="Ex: Engagement qualité et sécurité"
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
                Description de la section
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
                placeholder="Décrivez en une ou deux phrases votre engagement qualité."
              ></textarea>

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
              Annuler
            </button>

            <button
              @click="save"
              type="button"
              :disabled="hasErrors || isSaving"
              :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''"
              class="group relative inline-flex items-center gap-2 px-5 py-2 rounded-full font-semibold
                     text-white bg-gradient-to-r from-brand-600 to-indigo-600
                     hover:brightness-[1.05] active:scale-[0.98]
                     shadow-[0_10px_30px_-10px_rgba(30,64,175,.45)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                     disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              <span v-if="!isSaving" class="inline-flex items-center gap-2">
                <i class="fa-solid fa-floppy-disk"></i>
                Enregistrer
              </span>
              <span v-else class="inline-flex items-center gap-2">
                <i class="fa-solid fa-spinner animate-spin"></i>
                Enregistrement…
              </span>
              <span class="pointer-events-none absolute inset-0 rounded-full opacity-0 group-hover:opacity-100
                           bg-gradient-to-r from-white/10 to-transparent transition"></span>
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
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";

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

function normalizeTitlePayload(data) {
  const src = data?.qualityCommitmentTitle ?? data?.title ?? data ?? {};
  const clean = defrost(src);
  return {
    id: clean?.id ?? null,
    titre: clean?.titre ?? "",
    description: clean?.description ?? "",
  };
}

export default {
  name: "QualityCommitmentEditModal",
  emits: ["close", "saved"],
  props: {
    data: { type: Object, required: true }, // { qualityCommitmentTitle: { id, titre, description } }
    langue: { type: String, default: "fr" },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "about" },
  },
  data() {
    const editable = normalizeTitlePayload(this.data);
    return {
      toast: null,
      editable,
      touched: { titre: false, description: false },
      isSaving: false,
      _hydrated: false,
    };
  },
  created() {
    this.toast = useToast();
    this.hydrateIfMissing();
  },
  computed: {
    errors() {
      const desc = this.editable?.description || "";
      return {
        titre: !(this.editable?.titre || "").trim() ? "Le titre est obligatoire." : null,
        description: desc.length > 600 ? `Max 600 caractères (${desc.length}/600).` : null,
      };
    },
    hasErrors() {
      return !!(this.errors.titre || this.errors.description);
    },
  },
  methods: {
    async resolvePageId() {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;

      const resolved = await fetchPageIdByLangAndTitle(this.pageCode || "about", this.langue || "fr");
      const n = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(n) && n > 0 ? n : null;
    },

    async hydrateIfMissing() {
      try {
        if (this.editable?.id) return;
        const pageId = await this.resolvePageId();
        if (!pageId) return;

        const { data } = await axios.get(`${API_BASE}/api/quality-commitment`, {
          params: { page_id: pageId },
        });
        const title = data?.title || {};
        this.editable = normalizeTitlePayload(title);
        this._hydrated = true;
      } catch (e) {
        console.warn("[QualityCommitmentEditModal] hydrateIfMissing:", e?.message || e);
      }
    },

    async save() {
      try {
        if (this.isSaving) return;
        this.touched.titre = true;
        this.touched.description = true;

        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          return;
        }

        const titleId = this.editable?.id;
        if (!titleId) {
          this.toast.error("ID du titre introuvable. Rechargez la page puis réessayez.");
          return;
        }

        this.isSaving = true;

        await axios.put(`${API_BASE}/api/quality-commitment`, {
          qualityCommitmentTitle: {
            id: titleId,
            titre: (this.editable.titre || "").trim(),
            description: (this.editable.description || "").trim(),
          },
          qualityCommitmentList: [],
        });

        this.toast.success("Engagement qualité enregistré.");
        this.$emit("saved");
      } catch (e) {
        const msg = e?.response?.data?.message || e?.message || "Erreur lors de la sauvegarde";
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
        const next = normalizeTitlePayload(n);
        if (
          (this.editable?.id ?? null) !== (next?.id ?? null) ||
          (this.editable?.titre ?? "") !== (next?.titre ?? "") ||
          (this.editable?.description ?? "") !== (next?.description ?? "")
        ) {
          this.editable = next;
        }
        if (!this.editable?.id && !this._hydrated) {
          this.hydrateIfMissing();
        }
      },
    },
  },
};
</script>

<style scoped>
/* tout est en utilitaires Tailwind */
</style>