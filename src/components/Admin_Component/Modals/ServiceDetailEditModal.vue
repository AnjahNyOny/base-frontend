<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Modal card -->
    <div
      class="relative w-11/12 md:w-4/5 lg:w-[1000px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl animate-[modalIn_.2s_ease-out]"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fa-solid fa-pen-ruler"></i>
          </span>
          <div class="min-w-0">
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight flex items-center gap-2">
              {{ headerTitle }}
              <span
                v-if="form.status === 'draft'"
                class="inline-flex items-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 px-2 py-0.5 text-[11px] font-semibold"
              >
                <i class="fa-solid fa-triangle-exclamation mr-1"></i>
                {{ isEn ? 'Draft' : 'Brouillon' }}
              </span>
            </h2>
            <p class="text-ink-500 text-sm truncate">
              <span class="font-mono text-[12px]">/{{ lang }}/services/{{ context.slug }}</span>
            </p>
          </div>

          <div class="ml-auto flex items-center gap-2">
            <a
              v-if="publicHref"
              :href="publicHref"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 h-9 px-3 rounded-full text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
              :title="isEn ? 'Open public page' : 'Ouvrir la page publique'"
            >
              <i class="fa-regular fa-eye"></i>
              {{ isEn ? 'Preview' : 'Aperçu' }}
            </a>
            <button
              @click="$emit('close')"
              class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              aria-label="Fermer"
            >
              <i class="fas fa-xmark"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Scrollable content -->
      <div class="overflow-y-auto max-h-[calc(90vh-64px-72px)] px-6 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Col 1–2: contenu -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Visibilité -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
              <i class="fa-solid fa-eye"></i>
              {{ isEn ? 'Visibility' : 'Visibilité' }}
            </h3>
            <div class="flex items-center gap-4">
              <label class="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="radio"
                  class="rounded border-ink-300 text-emerald-600 focus:ring-emerald-400"
                  value="published"
                  v-model="form.status"
                />
                {{ isEn ? 'Published' : 'Publié' }}
              </label>
              <label class="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="radio"
                  class="rounded border-ink-300 text-amber-600 focus:ring-amber-400"
                  value="draft"
                  v-model="form.status"
                />
                {{ isEn ? 'Draft' : 'Brouillon' }}
              </label>
            </div>
            <p class="mt-2 text-xs text-ink-500">
              {{ isEn
                ? 'Drafts are hidden on the public site (visible in admin or with ?preview=1).'
                : 'Les brouillons sont invisibles sur le site public (visibles en admin ou avec ?preview=1).' }}
            </p>
          </section>

          <!-- Excerpt -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
              <i class="fa-solid fa-align-left"></i>
              {{ isEn ? 'Excerpt' : 'Accroche (excerpt)' }}
            </h3>
            <textarea
              v-model="form.excerpt"
              rows="3"
              maxlength="300"
              class="w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
              :placeholder="isEn ? 'Short intro displayed near the title…' : 'Courte intro affichée près du titre…'"
            ></textarea>
            <div class="mt-1 text-[11px] text-ink-400 text-right">
              {{ (form.excerpt || '').length }}/300
            </div>
          </section>

<!-- Corps Markdown (édition/aperçu/split) -->
<section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
  <div class="flex items-center justify-between mb-3">
    <h3 class="text-ink-900 font-semibold flex items-center gap-2">
      <i class="fa-solid fa-paragraph"></i>
      {{ isEn ? 'Body (Markdown)' : 'Corps (Markdown)' }}
    </h3>

    <!-- Toggle vue -->
    <div class="inline-flex items-center rounded-full bg-ink-100 p-1">
      <button
        type="button"
        @click="setMdView('edit')"
        :class="[
          'px-3 py-1.5 text-sm rounded-full font-medium',
          mdViewMode==='edit' ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-200'
        ]"
      >{{ isEn ? 'Edit' : 'Édition' }}</button>

      <button
        type="button"
        @click="setMdView('preview')"
        :class="[
          'px-3 py-1.5 text-sm rounded-full font-medium',
          mdViewMode==='preview' ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-200'
        ]"
      >{{ isEn ? 'Preview' : 'Aperçu' }}</button>

      <button
        type="button"
        @click="setMdView('split')"
        :class="[
          'px-3 py-1.5 text-sm rounded-full font-medium',
          mdViewMode==='split' ? 'bg-white shadow text-ink-900' : 'text-ink-700 hover:bg-ink-200'
        ]"
      >Split</button>
    </div>
  </div>

  <!-- ÉDITION seule -->
  <div v-if="mdViewMode==='edit'">
    <textarea
      v-model="form.body_md"
      rows="12"
      class="w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 font-mono text-[13px]"
      :placeholder="isEn ? '# Title\n\nWrite content in Markdown…' : '# Titre\n\nRédigez en Markdown…'"
    ></textarea>
  </div>

  <!-- APERÇU seul -->
  <div v-else-if="mdViewMode==='preview'" class="prose prose-slate max-w-none">
    <div v-html="previewHtml"></div>
  </div>

  <!-- SPLIT (côte-à-côte) -->
  <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <textarea
      v-model="form.body_md"
      rows="16"
      class="w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 font-mono text-[13px]"
    ></textarea>

    <div class="prose prose-slate max-w-none border border-ink-200 rounded-lg p-4 overflow-auto">
      <div v-html="previewHtml"></div>
    </div>
  </div>
</section>


          <!-- Features -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-ink-900 font-semibold flex items-center gap-2">
                <i class="fa-solid fa-list-check"></i>
                {{ isEn ? 'Key benefits' : 'Bénéfices clés' }}
              </h3>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700"
                @click="addFeature"
              >
                <i class="fa-solid fa-plus"></i>
                {{ isEn ? 'Add' : 'Ajouter' }}
              </button>
            </div>
            <div v-if="!form.features.length" class="text-sm text-ink-500">
              {{ isEn ? 'No benefit yet.' : 'Aucun bénéfice pour l’instant.' }}
            </div>
            <div v-for="(f, i) in form.features" :key="'f-' + i" class="flex items-center gap-2 mb-2">
              <input
                type="text"
                v-model="form.features[i]"
                class="flex-1 rounded-lg border px-3 py-2 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                :placeholder="isEn ? 'Benefit…' : 'Bénéfice…'"
              />
              <button
                type="button"
                class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-500 hover:bg-ink-50"
                @click="removeFeature(i)"
                :title="isEn ? 'Remove' : 'Supprimer'"
              >
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </section>

          <!-- FAQ -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-ink-900 font-semibold flex items-center gap-2">
                <i class="fa-regular fa-circle-question"></i>
                FAQ
              </h3>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700"
                @click="addFaq"
              >
                <i class="fa-solid fa-plus"></i>
                {{ isEn ? 'Add' : 'Ajouter' }}
              </button>
            </div>
            <div v-if="!form.faq.length" class="text-sm text-ink-500">
              {{ isEn ? 'No Q&A yet.' : 'Aucune question/réponse pour l’instant.' }}
            </div>
            <div
              v-for="(qa, i) in form.faq"
              :key="'qa-' + i"
              class="rounded-lg border border-ink-200 p-3 mb-2"
            >
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                {{ isEn ? 'Question' : 'Question' }}
              </label>
              <input
                type="text"
                v-model="qa.q"
                class="w-full rounded-lg border px-3 py-2 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 mb-2"
                :placeholder="isEn ? 'Your question…' : 'Votre question…'"
              />
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                {{ isEn ? 'Answer' : 'Réponse' }}
              </label>
              <textarea
                v-model="qa.a"
                rows="3"
                class="w-full rounded-lg border px-3 py-2 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                :placeholder="isEn ? 'Your answer…' : 'Votre réponse…'"
              ></textarea>

              <div class="mt-2 flex justify-end">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
                  @click="removeFaq(i)"
                >
                  <i class="fa-solid fa-trash-can"></i>
                  {{ isEn ? 'Remove' : 'Supprimer' }}
                </button>
              </div>
            </div>
          </section>

          <!-- Tags -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-ink-900 font-semibold flex items-center gap-2">
                <i class="fa-solid fa-tags"></i>
                {{ isEn ? 'Tags' : 'Étiquettes' }}
              </h3>
              <div class="flex items-center gap-2">
                <input
                  v-model="newTag"
                  type="text"
                  @keydown.enter.prevent="addTag"
                  class="rounded-full border px-3 py-1.5 text-sm shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                  :placeholder="isEn ? 'Add a tag and press Enter' : 'Ajoutez un tag puis Entrée'"
                />
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700"
                  @click="addTag"
                >
                  <i class="fa-solid fa-plus"></i>
                  {{ isEn ? 'Add' : 'Ajouter' }}
                </button>
              </div>
            </div>
            <div v-if="!form.tags.length" class="text-sm text-ink-500">
              {{ isEn ? 'No tag yet.' : 'Aucun tag pour l’instant.' }}
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="(t, i) in form.tags"
                :key="'tag-' + i"
                class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium bg-ink-100 text-ink-700"
              >
                <i class="fa-solid fa-tag text-ink-500 text-xs"></i>
                {{ t }}
                <button
                  type="button"
                  class="ml-1 inline-flex items-center justify-center h-6 w-6 rounded-full hover:bg-ink-200"
                  @click="removeTag(i)"
                  :title="isEn ? 'Remove' : 'Supprimer'"
                >
                  <i class="fa-solid fa-xmark text-[11px]"></i>
                </button>
              </span>
            </div>
          </section>
        </div>

        <!-- Col 3: média + SEO -->
        <div class="space-y-6">
          <!-- Hero -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
              <i class="fa-regular fa-image"></i>
              {{ isEn ? 'Hero image' : 'Image héro' }}
            </h3>

            <div class="aspect-[16/9] w-full bg-ink-100 rounded-xl overflow-hidden mb-3 relative">
              <img
                v-if="previewHero"
                :src="previewHero"
                :alt="form.hero_image_alt || context.hero_fallback?.alt || context.titre || 'Hero'"
                class="absolute inset-0 h-full w-full object-cover"
              />
              <div v-else class="absolute inset-0 grid place-items-center text-ink-400">
                <i class="fa-regular fa-image text-3xl"></i>
              </div>
            </div>

            <ImagePicker v-model="form.hero_image_url" :use-library="true" />

            <p class="mt-2 text-xs text-ink-500">
              {{ isEn
                ? 'If empty, the card image will be used as a fallback.'
                : "Si vide, on utilisera l’image de la carte comme secours." }}
            </p>
          </section>

          <!-- SEO -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5">
            <h3 class="text-ink-900 font-semibold mb-3 flex items-center gap-2">
              <i class="fa-solid fa-chart-simple"></i>
              SEO
            </h3>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                  {{ isEn ? 'Meta title' : 'Meta titre' }}
                </label>
                <input
                  type="text"
                  v-model="form.meta_title"
                  class="w-full rounded-lg border px-3 py-2 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                  :placeholder="isEn ? 'Custom page title' : 'Titre personnalisé de la page'"
                />
              </div>
              <div>
                <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                  {{ isEn ? 'Meta description' : 'Meta description' }}
                </label>
                <textarea
                  v-model="form.meta_description"
                  rows="3"
                  maxlength="300"
                  class="w-full rounded-lg border px-3 py-2 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                  :placeholder="isEn ? 'Description shown in search results…' : 'Description affichée dans les résultats…'"
                ></textarea>
                <div class="mt-1 text-[11px] text-ink-400 text-right">
                  {{ (form.meta_description || '').length }}/300
                </div>
              </div>
            </div>
          </section>

          <!-- Meta infos -->
          <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-4 sm:p-5 text-sm text-ink-500">
            <div class="flex items-center gap-2">
              <span class="w-28">{{ isEn ? 'Created' : 'Créé' }}</span>
              <span>{{ dt(form.created_at) || '—' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-28">{{ isEn ? 'Updated' : 'MAJ' }}</span>
              <span>{{ dt(form.updated_at) || '—' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-28">Slug</span>
              <code class="text-ink-700 break-all">{{ context.slug }}</code>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-28">ID</span>
              <code class="text-ink-700">{{ context.contenu_id }}</code>
            </div>
          </section>
        </div>
      </div>

      <!-- Sticky footer actions -->
      <div class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
        <button
          @click="$emit('close')"
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          {{ isEn ? 'Cancel' : 'Annuler' }}
        </button>
        <button
          @click="save"
          type="button"
          :disabled="saving"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'"></i>
          {{ saving ? (isEn ? 'Saving…' : 'Enregistrement…') : (isEn ? 'Save' : 'Enregistrer') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import http from "@/api/http";
import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";

let markedRef = null;


export default {
  name: "ServiceDetailModal",
  components: { ImagePicker },
  emits: ["close", "saved"],
  props: {
    // payload venant de ServicesEditModal.openDetail()
    data: { type: Object, required: true }, // { contenu_id, slug, titre?, hero_fallback?, page_id, langue }
    langue: { type: String, default: null }, // doublon possible, on privilégie data.langue
  },
  data() {
    return {
      toast: null,
      loading: true,
      saving: false,
      error: null,
      form: {
        // API fields
        excerpt: "",
        body_md: "",
        features: [],
        faq: [],
        tags: [],
        hero_image_url: "",
        meta_title: "",
        meta_description: "",
        status: "published",
        created_at: null,
        updated_at: null,
      },
      newTag: "",
      mdViewMode: 'split',   // 'edit' | 'preview' | 'split'
previewHtml: '',

    };
  },
  computed: {
    context() {
      return this.data || {};
    },
    lang() {
      return (this.context.langue || this.langue || "fr").toLowerCase();
    },
    isEn() {
      return this.lang === "en";
    },
    headerTitle() {
      return this.context?.titre || (this.isEn ? "Service details" : "Détails du service");
    },
    previewHero() {
      return this.form.hero_image_url?.trim()
        || this.context?.hero_fallback?.image_url
        || "";
    },
    publicHref() {
      if (!this.context?.slug) return "";
      return `/${this.lang}/services/${this.context.slug}${this.form.status === 'draft' ? '?preview=1' : ''}`;
    },
  },
  watch: {
  'form.body_md': {
    handler() { this.renderPreview() },
  },
},

  methods: {
    dt(iso) {
      if (!iso) return "";
      try {
        const d = new Date(iso);
        return new Intl.DateTimeFormat(this.isEn ? "en-CA" : "fr-CA", {
          year: "numeric",
          month: "short",
          day: "2-digit",
        }).format(d);
      } catch {
        return "";
      }
    },
    normArray(v) { return Array.isArray(v) ? v : []; },
    normFaq(v) {
      if (!Array.isArray(v)) return [];
      return v.map(x => ({ q: String(x?.q || ""), a: String(x?.a || "") }));
    },

    async load() {
      try {
        this.loading = true;
        this.error = null;

        const slug = String(this.context.slug || "").trim();
        const page_id = Number(this.context.page_id);

        if (!slug || !Number.isFinite(page_id)) {
          this.error = this.isEn ? "Invalid context (slug/page_id)." : "Contexte invalide (slug/page_id).";
          return;
        }

        // 🔥 preview: includeDraft=1
        const { data } = await http.get("service-detail/by-slug", {
          params: { slug, page_id, includeDraft: 1 },
        });

        // Hydrate form
        this.form.excerpt = data?.excerpt || "";
        this.form.body_md = data?.body_md || "";
        this.form.features = this.normArray(data?.features_json);
        this.form.faq = this.normFaq(data?.faq_json);
        this.form.tags = this.normArray(data?.tags_json);
        this.form.hero_image_url = (data?.hero_image_url || "").trim();
        this.form.meta_title = data?.meta_title || "";
        this.form.meta_description = data?.meta_description || "";
        this.form.status = (data?.status === "draft" ? "draft" : "published");

        this.form.created_at = data?.created_at || null;
        this.form.updated_at = data?.updated_at || null;
      } catch (e) {
        console.error("[ServiceDetailModal] load error:", e);
        this.error = e?.response?.data?.message || e?.message || (this.isEn ? "Load error" : "Erreur de chargement");
      } finally {
        this.loading = false;
      }
    },

    addFeature() {
      this.form.features = [...this.form.features, ""];
    },
    removeFeature(i) {
      this.form.features.splice(i, 1);
      this.form.features = [...this.form.features];
    },

    addFaq() {
      this.form.faq = [...this.form.faq, { q: "", a: "" }];
    },
    removeFaq(i) {
      this.form.faq.splice(i, 1);
      this.form.faq = [...this.form.faq];
    },

    addTag() {
      const t = (this.newTag || "").trim();
      if (!t) return;
      if (!this.form.tags.includes(t)) this.form.tags = [...this.form.tags, t];
      this.newTag = "";
    },
    removeTag(i) {
      this.form.tags.splice(i, 1);
      this.form.tags = [...this.form.tags];
    },

    async save() {
      try {
        if (this.saving) return;
        this.saving = true;

        const contenu_id = Number(this.context.contenu_id);
        if (!Number.isFinite(contenu_id)) {
          this.toast?.error(this.isEn ? "Missing service ID." : "ID de service manquant.");
          return;
        }

        const payload = {
          excerpt: (this.form.excerpt || "").trim() || null,
          body_md: this.form.body_md || null,
          features_json: this.form.features,         // ← arrays JS : le back fera stringify
          faq_json: this.form.faq,
          gallery_json: [],                          // pas d’UI ici ; garde vide si non utilisé
          tags_json: this.form.tags,
          hero_image_url: (this.form.hero_image_url || "").trim() || null,
          meta_title: (this.form.meta_title || "").trim() || null,
          meta_description: (this.form.meta_description || "").trim() || null,
          status: (this.form.status === "draft" ? "draft" : "published"), // 🔥
        };

        await http.put(`service-detail/${contenu_id}`, payload);

        this.toast?.success(this.isEn ? "Saved!" : "Enregistré !");
        this.$emit("saved");
      } catch (e) {
        console.error("[ServiceDetailModal] save error:", e);
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEn ? "Save error" : "Erreur à l’enregistrement"));
      } finally {
        this.saving = false;
      }
    },
    async ensureMarked() {
  if (!markedRef) {
    const mod = await import('marked')
    markedRef = mod.marked || mod.default || mod
    markedRef.setOptions({ headerIds: true, mangle: false })
  }
},
async renderPreview() {
  await this.ensureMarked()
  this.previewHtml = markedRef.parse(this.form.body_md || '')
},
setMdView(mode) {
  this.mdViewMode = mode
  // on force un rendu immédiatement
  this.$nextTick(() => this.renderPreview())
},

  },
  async mounted() {
    this.toast = useToast?.();
    await this.load();
    await this.ensureMarked()
await this.renderPreview()

  },
};
</script>

<style scoped>
@keyframes modalIn {
  from { opacity: 0; transform: translateY(6px) scale(.98); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}
</style>
