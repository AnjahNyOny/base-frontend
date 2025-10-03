<template>
  <!-- Overlay -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-6"
    aria-modal="true"
    role="dialog"
    @keydown.esc="$emit('close')"
  >
    <!-- Backdrop (click outside to close) -->
    <div
      class="absolute inset-0 bg-black/50 backdrop-blur-sm"
      @click.self="$emit('close')"
    ></div>

    <!-- Card -->
    <!-- <div
      class="relative w-full max-w-xl rounded-2xl overflow-hidden animate-[pop_.18s_ease-out] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_10px_40px_rgba(17,24,39,0.18)] ring-1 ring-black/5"
    > -->
    <div
  class="relative w-full max-w-xl rounded-2xl overflow-hidden animate-[pop_.18s_ease-out] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_10px_40px_rgba(17,24,39,0.18)] ring-1 ring-black/5
         max-h-[90vh] flex flex-col"
>

      <!-- Subtle corner accents -->
      <span class="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl"></span>
      <span class="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-brand-400/10 blur-3xl"></span>
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-500 via-brand-600 to-brand-500"></div>

      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-brand-50/70 via-white/60 to-brand-50/70 backdrop-blur-md">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow ring-1 ring-brand-400/50">
            <i class="fas fa-wand-magic-sparkles text-sm"></i>
          </span>
          <div>
            <h2 class="text-lg sm:text-xl font-semibold text-brand-800">
              Modifier le contenu du héros
            </h2>
            <p class="text-xs sm:text-sm text-ink-600">
              Mettez à jour le titre, la description, les boutons et l’image.
            </p>
          </div>
        </div>
        <button
          @click="$emit('close')"
          class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition"
          aria-label="Fermer le modal"
        >
          <i class="fas fa-xmark"></i>
        </button>
      </div>

      <!-- Body -->
      <!-- <div class="px-6 py-5 space-y-6 bg-gradient-to-b from-white/90 via-white/80 to-brand-50/40">
         -->
        <!-- Body (scrollable) -->
<div class="flex-1 overflow-y-auto px-6 py-5 space-y-6 bg-gradient-to-b from-white/90 via-white/80 to-brand-50/40">

        <!-- Titre -->
        <div>
          <label class="block text-sm font-medium text-brand-700 mb-1">Titre</label>
          <div class="relative">
            <i class="fas fa-heading absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
            <input
              v-model="editableHeroContent.titre"
              type="text"
              class="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-200 bg-white/90 shadow-inner focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
              placeholder="Titre"
            />
          </div>
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-brand-700 mb-1">Description</label>
          <div class="relative">
            <i class="fas fa-align-left absolute left-3 top-3 text-brand-500/80"></i>
            <textarea
              v-model="editableHeroContent.description"
              rows="3"
              class="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-200 bg-white/90 shadow-inner focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition resize-y"
              placeholder="Description"
            ></textarea>
          </div>
        </div>

        <!-- Boutons (liste) -->
        <div class="space-y-5">
          <h3 class="text-sm font-semibold text-brand-700 inline-flex items-center gap-2">
            <span class="inline-block h-2 w-2 rounded-full bg-brand-500"></span>
            Boutons
          </h3>

          <div
            v-for="(button, index) in editableHeroButtons"
            :key="button.id || index"
            class="rounded-xl border border-brand-100/70 bg-white/70 backdrop-blur-sm p-4 shadow-sm"
          >
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-brand-700 mb-1">Label du bouton</label>
                <div class="relative">
                  <i class="fas fa-tag absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                  <input
                    v-model="button.label"
                    type="text"
                    class="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
                    placeholder="Ex: Découvrir"
                  />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-brand-700 mb-1">Action (lien)</label>
                <div class="relative">
                  <i class="fas fa-link absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                  <input
                    v-model="button.action"
                    type="text"
                    class="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
                    placeholder="/fr/services"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Image (ImagePicker + bibliothèque) -->
        <div class="space-y-3">
          <label class="block text-sm font-medium text-brand-700">Image du héros</label>

          <ImagePicker
            v-model="editableHeroImage.image_url"
            :use-library="true"
            @open-library="() => { library.show = true; }"
          />

          <div>
            <label class="block text-xs font-medium text-ink-500 mb-1">Texte alternatif (alt)</label>
            <input
              v-model="editableHeroImage.alt"
              type="text"
              class="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-white/90 shadow-inner focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
              placeholder="Description de l’image"
            />
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-end gap-3 px-6 py-4 border-t bg-gradient-to-r from-white/90 via-white/70 to-brand-50/40 backdrop-blur">
        <button
          @click="$emit('close')"
          class="px-4 py-2 rounded-lg text-ink-700 bg-white/70 border border-gray-200 hover:bg-white shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
        >
          Annuler
        </button>
        <button
          @click="saveChanges"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-lg font-medium text-white bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 shadow-[0_6px_18px_rgba(46,111,255,0.35)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          <i class="fas fa-floppy-disk"></i>
          Sauvegarder
        </button>
      </div>
    </div>

    <!-- 📚 File Library -->
    <FileLibraryModal
      :show="library.show"
      :multiple="false"
      :returnPathOnly="false"
      @close="library.show = false"
      @picked="onPickFromLibrary"
    />
  </div>
</template>

<style scoped>
@keyframes pop {
  0% { transform: translateY(6px) scale(.98); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
.shadow-inner { box-shadow: inset 0 1px 2px rgba(16,24,40,.06); }
</style>

<script>
import http from '@/api/http';
import { useToast } from 'vue-toastification';

import ImagePicker from '@/components/Admin_Component/Shared/ui/ImagePicker.vue';
import FileLibraryModal from '@/components/Admin_Component/Shared/ui/FileLibraryModal.vue';

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "HeroEditModal",
  components: { ImagePicker, FileLibraryModal },
  props: {
    data: { type: Object, required: true }, // { heroContent|heroTitle, heroButtons, heroImage }
  },
  data() {
    return {
      editableHeroContent: { ...(this.data.heroContent || this.data.heroTitle || {}) },
      editableHeroButtons: Array.isArray(this.data.heroButtons)
        ? this.data.heroButtons.map(b => ({ ...b, label: b.label ?? "" }))
        : [],
      editableHeroImage: { ...(this.data.heroImage || {}) },
      isSaving: false,
      toast: null,
      library: { show: false },
    };
  },
  created() {
    this.toast = useToast();
  },
  methods: {
    onPickFromLibrary(valueOrArray) {
      const value = Array.isArray(valueOrArray) ? valueOrArray[0] : valueOrArray;
      if (value) this.editableHeroImage.image_url = value;
      this.library.show = false;
    },

    async upsertImageForContenu(contenuId, imageUrl, altText) {
      try {
        const { data: existing = [] } = await http.get("images", { params: { contenu_id: contenuId } });
        const current = Array.isArray(existing) ? existing[0] : null;

        const url = (imageUrl || "").trim();
        const alt = (altText || "").trim();

        if (!url) {
          if (current?.id) await http.delete(`images/${current.id}`);
          return;
        }
        if (current?.id) {
          await http.put(`images/${current.id}`, { image_url: url, alt: alt || null });
        } else {
          await http.post("images", { contenu_id: contenuId, image_url: url, alt: alt || null });
        }
      } catch (e) {
        console.warn("[HeroEditModal] upsertImageForContenu:", e?.response?.data || e.message);
      }
    },

    async saveChanges() {
  try {
    if (this.isSaving) return;

    const titleId = this.editableHeroContent?.id;
    if (!titleId) {
      this.toast.error("ID du héros introuvable. Rechargez la page et réessayez.");
      return;
    }

    this.isSaving = true;

    // 1) PUT agrégé (titre + boutons)
    const heroTitlePayload = {
      id: titleId,
      titre: (this.editableHeroContent?.titre || "").trim(),
      description: (this.editableHeroContent?.description || "").trim(),
    };

    // ⬅️ ENVOIE TOUT (pas de filter par id)
    const heroButtonsPayload = (this.editableHeroButtons || []).map(b => ({
      id: Number(b?.id) || null,
      label: (b?.label ?? "").trim(),
      action: (b?.action ?? "").trim(),
    }));

    const { data: resp } = await http.put("hero", {
      heroTitle: heroTitlePayload,
      heroButtons: heroButtonsPayload,
    });

    // 2) Upsert image liée au contenu titre
    await this.upsertImageForContenu(
      titleId,
      this.editableHeroImage?.image_url || "",
      this.editableHeroImage?.alt || ""
    );

    this.toast.success("Hero mis à jour avec succès !");
    // Si le back renvoie les boutons mis à jour (avec ids des insert), on les réconcilie
    if (resp?.buttons && Array.isArray(resp.buttons)) {
      this.editableHeroButtons = resp.buttons.map(b => ({ ...b, label: b.label ?? "" }));
    }

    this.$emit("save", {
      heroContent: { ...heroTitlePayload },
      heroButtons: this.editableHeroButtons,
      heroImage: this.editableHeroImage,
    });
    this.$emit("close");
    this.$emit("saved");
  } catch (e) {
    console.error("[HeroEditModal] saveChanges error:", e);
    const msg = e?.response?.data?.message || e?.message || "Erreur lors de la sauvegarde.";
    this.toast.error(msg);
  } finally {
    this.isSaving = false;
  }
},

  },
  watch: {
    data: {
      deep: true,
      handler(n) {
        this.editableHeroContent = { ...(n?.heroContent || n?.heroTitle || {}) };
        this.editableHeroButtons = Array.isArray(n?.heroButtons)
          ? n.heroButtons.map(b => ({ ...b, label: b.label ?? "" }))
          : [];
        this.editableHeroImage = { ...(n?.heroImage || {}) };
      }
    }
  }
};
</script>
