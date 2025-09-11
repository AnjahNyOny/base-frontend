<template>
  <!-- Backdrop + halos -->
  <div class="fixed inset-0 z-[999]">
    <div
      class="absolute inset-0 bg-gradient-to-br from-black/50 via-black/40 to-black/50 backdrop-blur-[2px]"
      @click="$emit('close')"
      aria-hidden="true"
    ></div>

    <!-- Panel -->
    <div class="relative h-full w-full grid place-items-center p-4">
      <div
        class="relative w-[min(720px,92vw)] max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-[0_20px_70px_-25px_rgba(2,6,23,.35)] ring-1 ring-ink-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qc-modal-title"
      >
        <div class="absolute top-0 inset-x-0 h-[5px] bg-gradient-to-r from-brand-500 via-indigo-500 to-brand-400"></div>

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
            <div class="grid place-items-center h-12 w-12 rounded-2xl text-white bg-gradient-to-br from-brand-500 to-indigo-600 shadow-md ring-1 ring-white/50 shrink-0">
              <i class="fa-solid fa-shield-heart text-lg"></i>
            </div>
            <div class="min-w-0">
              <h2 id="qc-modal-title" class="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-900">
                Modifier l’engagement qualité
              </h2>
              <p class="mt-1 text-sm text-ink-500">
                Titre, brève description et icône Font Awesome.
              </p>
            </div>
          </div>
          <div class="mt-5 h-px w-full bg-gradient-to-r from-transparent via-ink-200 to-transparent"></div>
        </div>

        <!-- Body -->
        <div class="px-6 sm:px-8 pb-8 space-y-6">
          <!-- Titre -->
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-2">
              <span class="inline-flex items-center gap-2">
                <i class="fa-solid fa-heading text-brand-600"></i>
                Titre de la section
              </span>
            </label>
            <input
              type="text"
              v-model.trim="editable.titre"
              @blur="touched.titre = true"
              :class="[
                'block w-full px-3 py-3 rounded-xl text-ink-900 placeholder-ink-400',
                'bg-gradient-to-br from-white to-ink-50/40 border ring-1',
                touched.titre && errors.titre
                  ? 'border-red-300 ring-red-200 focus:ring-2 focus:ring-red-300'
                  : 'border-ink-200 ring-ink-100 focus:ring-2 focus:ring-brand-300 focus:border-brand-400',
                'shadow-[inset_0_1px_0_rgba(255,255,255,.6),_0_1px_1px_rgba(2,6,23,.04)] transition'
              ]"
              placeholder="Ex: Engagement qualité et sécurité"
            />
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
            <textarea
              v-model="editable.description"
              rows="4"
              maxlength="600"
              @blur="touched.description = true"
              :class="[
                'block w-full px-3 py-3 rounded-xl resize-y text-ink-900 placeholder-ink-400',
                'bg-gradient-to-br from-white to-ink-50/40 border ring-1',
                touched.description && errors.description
                  ? 'border-red-300 ring-red-200 focus:ring-2 focus:ring-red-300'
                  : 'border-ink-200 ring-ink-100 focus:ring-2 focus:ring-brand-300 focus:border-brand-400',
                'shadow-[inset_0_1px_0_rgba(255,255,255,.6),_0_1px_1px_rgba(2,6,23,.04)] transition'
              ]"
              placeholder="Décrivez en une ou deux phrases votre engagement qualité."
            ></textarea>
            <div class="mt-1 text-[11px] text-ink-400 text-right">
              {{ (editable.description || '').length }}/600
            </div>
            <p v-if="touched.description && errors.description" class="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-exclamation"></i>{{ errors.description }}
            </p>
          </div>

          <!-- Icône unique -->
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-2">
              <span class="inline-flex items-center gap-2">
                <i class="fa-solid fa-icons text-brand-600"></i>
                Icône (Font Awesome)
              </span>
            </label>
            <IconPicker
              v-model="editable.icon_alt"
              :error="touched.icon_alt && errors.icon_alt"
              help="Choisissez / saisissez un token « icon:fa-solid fa-shield-heart »"
            />
            <p v-if="touched.icon_alt && errors.icon_alt" class="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-exclamation"></i>{{ errors.icon_alt }}
            </p>
          </div>

          <!-- Actions -->
          <div class="mt-6 flex items-center justify-end gap-3">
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
              class="inline-flex items-center gap-2 px-5 py-2 rounded-full font-semibold
                     text-white bg-gradient-to-r from-brand-600 to-indigo-600
                     hover:brightness-[1.05] active:scale-[0.98]
                     shadow-[0_10px_30px_-10px_rgba(30,64,175,.45)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                     disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              <span v-if="!isSaving"><i class="fa-solid fa-floppy-disk"></i> Enregistrer</span>
              <span v-else><i class="fa-solid fa-spinner animate-spin"></i> Enregistrement…</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import http from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import IconPicker from "@/components/Admin_Component/Shared/ui/IconPicker.vue";

const ICON_TOKEN_RE = /^icon:\s*fa-(solid|regular|brands)\s+fa-[\w-]+$/i;

export default {
  name: "QualityCommitmentEditModal",
  components: { IconPicker },
  emits: ["close", "saved"],
  props: {
    // accepte { qualityCommitmentTitle: {...} } OU { id, titre, ... }
    data: { type: Object, required: true },
    // pour hydrater si props incomplètes
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" },
    langue: { type: String, default: "fr" },
  },
  data() {
    return {
      toast: null,
      editable: this.normalize(this.data),
      touched: { titre: false, description: false, icon_alt: false },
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
      const icon = (this.editable?.icon_alt || "").trim();
      return {
        titre: !(this.editable?.titre || "").trim() ? "Le titre est obligatoire." : null,
        description: desc.length > 600 ? `Max 600 caractères (${desc.length}/600).` : null,
        icon_alt: icon && !ICON_TOKEN_RE.test(icon)
          ? "Icône invalide. Utilisez « icon:fa-solid fa-shield-heart »."
          : null,
      };
    },
    hasErrors() {
      return !!(this.errors.titre || this.errors.description || this.errors.icon_alt);
    },
  },
  methods: {
    normalize(payload) {
      const src = payload?.qualityCommitmentTitle ?? payload ?? {};
      return {
        id: src?.id ?? null,
        titre: src?.titre ?? "",
        description: src?.description ?? "",
        icon_alt: src?.icon_alt ?? "",  // token ici
      };
    },
    async resolvePageId() {
      const direct = Number(this.pageId);
      if (Number.isFinite(direct) && direct > 0) return direct;
      const resolved = await fetchPageIdByCode(this.pageCode || "home", this.langue || "fr");
      const n = Number(resolved?.page_id ?? resolved?.id ?? resolved);
      return Number.isFinite(n) && n > 0 ? n : null;
    },
    async hydrateIfMissing() {
      try {
        // si on a déjà id + au moins un champ non vide → rien à faire
        if (this.editable?.id && (this.editable.titre || this.editable.description || this.editable.icon_alt)) {
          this._hydrated = true;
          return;
        }
        const pageId = await this.resolvePageId();
        if (!pageId) return;

        const { data } = await http.get("quality-commitment", { params: { page_id: pageId } });
        const title = data?.title || {};
        // fallback: si icon_alt absent, tenter via /images
        let icon_alt = title?.icon_alt || "";
        if (title?.id && !icon_alt) {
          try {
            const { data: imgs = [] } = await http.get("images", { params: { contenu_id: title.id } });
            const first = Array.isArray(imgs) && imgs.length ? imgs[0] : null;
            icon_alt = first?.icon_alt || "";
          } catch {}
        }
        this.editable = {
          id: title?.id ?? null,
          titre: title?.titre ?? "",
          description: title?.description ?? "",
          icon_alt: icon_alt ?? "",
        };
        this._hydrated = true;
      } catch (e) {
        console.warn("[QualityCommitmentEditModal] hydrateIfMissing:", e?.message || e);
      }
    },

    async upsertIconForContenu(contenuId, iconToken) {
      if (!Number.isFinite(contenuId) || contenuId <= 0) return;
      const token = (iconToken || "").trim();
      try {
        if (!token) {
          const { data: imgs = [] } = await http.get("images", { params: { contenu_id: contenuId } });
          const first = Array.isArray(imgs) ? imgs[0] : null;
          if (first?.id) await http.delete(`images/${first.id}`);
          return;
        }
        await http.put(`images/by-contenu/${contenuId}`, {
          icon_alt: token,
          image_url: "",
          alt: "",
        });
      } catch (e1) {
        try {
          const { data: list = [] } = await http.get("images", { params: { contenu_id: contenuId } });
          const first = Array.isArray(list) && list.length ? list[0] : null;
          if (first?.id) {
            await http.put(`images/${first.id}`, { icon_alt: token, image_url: "", alt: "" });
          } else {
            await http.post("images", { contenu_id: Number(contenuId), icon_alt: token, image_url: "", alt: "" });
          }
        } catch (e2) {
          console.warn("[QualityCommitmentEditModal] upsertIconForContenu failed:", e2?.response?.data || e2);
        }
      }
    },

    async save() {
      try {
        if (this.isSaving) return;
        this.touched.titre = true;
        this.touched.description = true;
        this.touched.icon_alt = true;

        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          return;
        }

        const id = this.editable?.id;
        if (!id) {
          this.toast.error("ID du titre introuvable. Rechargez la page et réessayez.");
          return;
        }

        this.isSaving = true;

        // 1) Update texte (+ transporte icon_alt jusqu’au service)
        await http.put("quality-commitment", {
          qualityCommitmentTitle: {
            id,
            titre: (this.editable.titre || "").trim(),
            description: (this.editable.description || "").trim(),
            icon_alt: (this.editable.icon_alt || "").trim(),
          },
          qualityCommitmentList: [],
        });

        // 2) Sécurité: upsert direct de l’icône
        await this.upsertIconForContenu(id, this.editable.icon_alt);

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
    // si le parent ouvre ensuite avec des données, on répercute
    data: {
      deep: true,
      handler(n) {
        const next = this.normalize(n);
        // ne remplace pas une icône déjà saisie localement par du vide
        if (this.editable?.icon_alt && !next.icon_alt) next.icon_alt = this.editable.icon_alt;
        this.editable = next;
        if (!this._hydrated && (!next.id || (!next.titre && !next.description && !next.icon_alt))) {
          this.hydrateIfMissing();
        }
      },
    },
  },
};
</script>
