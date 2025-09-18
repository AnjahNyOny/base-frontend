<!-- src/components/Admin_Component/Modals/ServiceDetailEditModal.vue -->
<template>
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        @keydown.esc="$emit('close')" tabindex="-1">
        <div
            class="relative w-11/12 md:w-3/4 lg:w-[980px] max-h-[92vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl">
            <!-- Header -->
            <div class="px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100 flex items-start gap-3">
                <span
                    class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                    <i class="fas fa-pen-ruler"></i>
                </span>
                <div class="min-w-0">
                    <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight truncate">
                        {{ detailTitre || 'Détails du service' }}
                    </h2>
                    <p class="text-ink-500 text-sm truncate">
                        {{ publicUrl }}
                    </p>
                </div>
                <div class="ml-auto flex items-center gap-2">
                    <a :href="publicUrl" target="_blank" rel="noopener"
                        class="inline-flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
                        <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        Voir en ligne
                    </a>
                    <button @click="$emit('close')"
                        class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50">
                        <i class="fas fa-xmark"></i>
                    </button>
                </div>
            </div>

            <!-- Body -->
            <div class="overflow-y-auto max-h-[calc(92vh-64px-64px)] px-6 sm:px-8 py-6">
                <div v-if="loading">
                    <div class="h-6 w-1/2 bg-ink-100 rounded mb-3 animate-pulse"></div>
                    <div class="h-4 w-2/3 bg-ink-100 rounded mb-6 animate-pulse"></div>
                    <div class="aspect-[16/8] w-full bg-ink-100 rounded-xl mb-8 animate-pulse"></div>
                    <div class="h-4 w-4/5 bg-ink-100 rounded mb-2 animate-pulse"></div>
                    <div class="h-4 w-3/5 bg-ink-100 rounded mb-2 animate-pulse"></div>
                    <div class="h-4 w-2/5 bg-ink-100 rounded animate-pulse"></div>
                </div>

                <template v-else>
                    <!-- Résumé -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6 mb-6">
                        <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-align-left text-indigo-600"></i> Résumé
                        </h3>
                        <textarea v-model.trim="form.excerpt" rows="2" maxlength="220"
                            class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 resize-y"
                            placeholder="Court résumé (≤ 220 caractères)"></textarea>
                        <div class="text-right text-[11px] text-ink-400">{{ (form.excerpt || '').length }}/220</div>
                    </section>

                    <!-- Contenu -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6 mb-6">
                        <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-file-lines text-indigo-600"></i> Contenu (Markdown)
                        </h3>
                        <textarea v-model="form.body_md" rows="10"
                            class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 resize-y"
                            placeholder="# Titre\n\nParagraphe..."></textarea>
                    </section>

                    <!-- Media -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6 mb-6">
                        <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-image text-indigo-600"></i> Image de couverture (détail)
                        </h3>
                        <div class="grid sm:grid-cols-[1fr_auto] gap-3">
                            <input v-model.trim="form.hero_image_url" type="text"
                                class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300"
                                placeholder="URL http(s):// ou chemin /uploads/…" />
                            <div class="flex gap-2">
                                <button type="button" @click="useCardImage"
                                    class="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-ink-100 text-ink-700 hover:bg-ink-200">
                                    <i class="fa-solid fa-copy"></i> Reprendre l’image de la carte
                                </button>
                                <button type="button" @click="openLibrary"
                                    class="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-white border border-gray-300 hover:bg-gray-50">
                                    <i class="fa-solid fa-photo-film"></i> Bibliothèque
                                </button>
                            </div>
                        </div>
                        <p class="text-[12px] text-ink-500 mt-2">Si vide, l’image de la carte s’affichera (fallback).
                        </p>

                        <div v-if="previewHero" class="mt-4">
                            <div class="aspect-[16/9] w-full overflow-hidden rounded-xl ring-1 ring-ink-200">
                                <img :src="previewHero" alt="" class="h-full w-full object-cover" />
                            </div>
                        </div>
                    </section>

                    <!-- Bénéfices -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6 mb-6">
                        <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-list-check text-indigo-600"></i> Bénéfices (un par ligne)
                        </h3>
                        <textarea v-model="featuresText" rows="4"
                            class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 resize-y"
                            placeholder="• Bénéfice 1\n• Bénéfice 2"></textarea>
                    </section>

                    <!-- FAQ -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6 mb-6">
                        <div class="flex items-center justify-between mb-3">
                            <h3 class="text-ink-900 font-semibold flex items-center gap-2">
                                <i class="fa-solid fa-circle-question text-indigo-600"></i> FAQ
                            </h3>
                            <button type="button" @click="addFaq"
                                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">
                                <i class="fa-solid fa-plus"></i> Ajouter
                            </button>
                        </div>
                        <div v-if="form.faq_json.length === 0" class="text-ink-500 text-sm">Aucune question.</div>
                        <div v-for="(qa, i) in form.faq_json" :key="i"
                            class="rounded-lg border border-ink-200 p-3 mb-3">
                            <label class="block text-xs font-medium text-ink-500 mb-1">Question</label>
                            <input v-model.trim="qa.q" type="text"
                                class="w-full rounded-lg border border-gray-300 px-3 py-2 mb-2" />
                            <label class="block text-xs font-medium text-ink-500 mb-1">Réponse</label>
                            <textarea v-model="qa.a" rows="2"
                                class="w-full rounded-lg border border-gray-300 px-3 py-2"></textarea>
                            <div class="mt-2 flex justify-end">
                                <button @click="removeFaq(i)"
                                    class="inline-flex items-center gap-2 px-2.5 py-1.5 text-sm rounded-md text-red-600 hover:bg-red-50">
                                    <i class="fa-solid fa-trash-can"></i> Supprimer
                                </button>
                            </div>
                        </div>
                    </section>

                    <!-- Tags & Statut -->
                    <section class="rounded-xl border border-gray-100 bg-white shadow-sm p-5 sm:p-6">
                        <div class="grid sm:grid-cols-2 gap-4">
                            <div>
                                <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                                    <i class="fa-solid fa-tags text-indigo-600"></i> Tags (séparés par des virgules)
                                </h3>
                                <input v-model.trim="tagsText" type="text"
                                    class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300"
                                    placeholder="sap, integration, cloud" />
                            </div>
                            <div>
                                <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
                                    <i class="fa-solid fa-toggle-on text-indigo-600"></i> Statut
                                </h3>
                                <select v-model="form.status"
                                    class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm">
                                    <option value="published">Publié</option>
                                    <option value="draft">Brouillon</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </template>
            </div>

            <!-- Footer -->
            <div
                class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
                <button @click="$emit('close')"
                    class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
                    Annuler
                </button>
                <button @click="save" :disabled="saving"
                    class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60">
                    <i class="fa-solid fa-floppy-disk"></i>
                    {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
                </button>
            </div>
        </div>

        <!-- Bibliothèque (facultatif, si tu veux la réutiliser ici plus tard)
         Tu peux brancher ton FileLibraryModal comme dans ServicesEditModal -->
    </div>
</template>

<script>
import { useToast } from "vue-toastification";
import http from "@/api/http";

const API_BASE = String(process.env.VUE_APP_API_BASE || '').replace(/\/+$/, '');
const UPLOADS_ORIGIN = String(process.env.VUE_APP_UPLOADS_ORIGIN || API_BASE).replace(/\/+$/, '');

// Helpers robustes pour parser
function toArray(v, fallback = []) {
  try {
    if (Array.isArray(v)) return v;
    if (v == null || v === "") return fallback;
    if (typeof v === "string") {
      const p = JSON.parse(v);
      return Array.isArray(p) ? p : fallback;
    }
    return fallback;
  } catch {
    return fallback;
  }
}
function normalizeFaq(arr) {
  return toArray(arr).map(item => {
    if (item && typeof item === "object") {
      return { q: String(item.q || "").trim(), a: String(item.a || "").trim() };
    }
    const s = String(item || "").trim();
    return { q: s, a: "" };
  });
}

export default {
  name: "ServiceDetailEditModal",
  emits: ["close", "saved"],
  props: {
    // { contenu_id, slug, titre, hero_fallback?, page_id, langue }
    data: { type: Object, required: true },
  },
  data() {
    return {
      toast: null,
      loading: true,
      saving: false,
      detailTitre: this.data?.titre || "Détails du service",
      form: {
        excerpt: "",
        body_md: "",
        features_json: [],   // <-- utilisé par computed + template
        faq_json: [],        // <-- utilisé par template
        hero_image_url: "",
        tags_json: [],       // <-- utilisé par computed + template
        status: "published",
      },
      cardFallback: this.data?.hero_fallback || { image_url: "", alt: "" },
    };
  },
  computed: {
    publicUrl() {
      const langBase = (this.data?.langue || "fr") === "en" ? "/en" : "/fr";
      return `${langBase}/services/${this.data?.slug || ""}`;
    },
    previewHero() {
      const raw = this.form.hero_image_url || this.cardFallback?.image_url || "";
      if (!raw) return "";
      if (/^\/uploads\//i.test(raw)) return `${UPLOADS_ORIGIN}${raw}`;
      if (/^https?:\/\//i.test(raw)) return raw;
      return `${API_BASE}/${raw.replace(/^\/+/, "")}`;
    },
    // champs “texte” -> json[]
    featuresText: {
      get() { return (this.form.features_json || []).join("\n"); },
      set(v) {
        const arr = String(v || "")
          .split(/\n+/)
          .map(s => s.trim())
          .filter(Boolean);
        this.form.features_json = arr.slice(0, 12);
      },
    },
    tagsText: {
      get() { return (this.form.tags_json || []).join(", "); },
      set(v) {
        const arr = String(v || "")
          .split(",")
          .map(s => s.trim())
          .filter(Boolean);
        this.form.tags_json = Array.from(new Set(arr)).slice(0, 15);
      },
    },
  },
  methods: {
    useCardImage() {
      if (this.cardFallback?.image_url) {
        this.form.hero_image_url = this.cardFallback.image_url;
      } else {
        this.toast?.info("Aucune image de carte disponible.");
      }
    },
    openLibrary() {
      this.toast?.info("Intègre ici ta FileLibrary si tu veux (même principe que ServicesEditModal).");
    },
    addFaq() { this.form.faq_json.push({ q: "", a: "" }); },
    removeFaq(i) { this.form.faq_json.splice(i, 1); },

    async load() {
      try {
        const slug = this.data?.slug;
        const page_id = this.data?.page_id;
        if (!slug || !page_id) throw new Error("slug/page_id manquants pour charger le détail.");

        const { data } = await http.get("service-detail/by-slug", { params: { slug, page_id } });
        const src = data || {};

        // Champs de base
        this.form.excerpt        = src.excerpt ?? "";
        this.form.body_md        = src.body_md ?? "";
        this.form.hero_image_url = (src.hero_image_url || "").trim();
        this.form.status         = src.status || "published";

        // IMPORTANT : on alimente bien les *json que le template/computed lisent
        this.form.features_json  = toArray(src.features ?? src.features_json, []);
        this.form.faq_json       = normalizeFaq(src.faq ?? src.faq_json);
        this.form.tags_json      = toArray(src.tags ?? src.tags_json, []);

        // Fallback visuel depuis la carte si pas d'image de détail
        if (!this.form.hero_image_url && (src.image_url || src.alt)) {
          this.cardFallback = { image_url: src.image_url || "", alt: src.alt || "" };
        }
      } catch (e) {
        // on laisse le formulaire vide (création)
      } finally {
        this.loading = false;
      }
    },

    async save() {
      try {
        this.saving = true;
        const cid = Number(this.data?.contenu_id);
        if (!Number.isFinite(cid)) throw new Error("contenu_id invalide.");

        const payload = {
          excerpt: this.form.excerpt || null,
          body_md: this.form.body_md || null,
          features_json: this.form.features_json || null,
          faq_json: this.form.faq_json || null,
          hero_image_url: (this.form.hero_image_url || "").trim() || null,
          tags_json: this.form.tags_json || null,
          status: this.form.status || "published",
        };

        await http.put(`service-detail/${cid}`, payload);
        this.toast?.success("Détails sauvegardés.");
        this.$emit("saved");
        this.$emit("close");
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || "Erreur lors de la sauvegarde.");
      } finally {
        this.saving = false;
      }
    },
  },
  async mounted() {
    this.toast = useToast();
    await this.load();
  },
};
</script>

