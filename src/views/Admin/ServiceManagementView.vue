<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Topbar -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
        <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <i class="fa-solid fa-layer-group"></i>
        </span>
        <div class="min-w-0">
          <h1 class="text-lg sm:text-xl font-semibold text-slate-900 truncate">Service Studio</h1>
          <p class="text-[12px] text-slate-500">
            Gérer la section Services + les Détails (markdown, SEO, tags, assets)
          </p>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <div class="hidden md:flex items-center gap-2 mr-2">
            <select v-model="state.lang" class="rounded-full border px-3 py-1.5 text-sm">
              <option value="fr">FR</option>
              <option value="en">EN</option>
            </select>
            <select v-model="state.pageCode" class="rounded-full border px-3 py-1.5 text-sm">
              <option value="home">home</option>
              <option value="about">about</option>
              <option value="portfolio">portfolio</option>
              <option value="contact">contact</option>
              <option value="footer">footer</option>
            </select>
          </div>

          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-white border hover:bg-slate-50">
            <i class="fa-regular fa-eye"></i> Prévisualiser
          </button>
          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700">
            <i class="fa-solid fa-cloud-arrow-up"></i> Publier
          </button>
          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700">
            <i class="fa-solid fa-floppy-disk"></i> Enregistrer
          </button>
        </div>
      </div>
    </header>

    <!-- Main grid -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-12 gap-6">
      <!-- Sidebar: Liste des services -->
      <aside class="col-span-12 lg:col-span-3">
        <div class="rounded-2xl border bg-white shadow-sm">
          <div class="p-4 border-b">
            <div class="flex items-center gap-2">
              <div class="relative flex-1">
                <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input v-model="ui.search" placeholder="Rechercher…" class="w-full rounded-full border pl-9 pr-3 py-2 text-sm" />
              </div>
              <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-ink-100 hover:bg-ink-200">
                <i class="fa-solid fa-plus"></i>
                Nouveau
              </button>
            </div>

            <div class="mt-3 flex items-center gap-2 text-[12px] text-slate-600">
              <label class="inline-flex items-center gap-1">
                <input type="checkbox" v-model="ui.onlyDraft" class="rounded" />
                Drafts
              </label>
              <label class="inline-flex items-center gap-1">
                <input type="checkbox" v-model="ui.onlyPublished" class="rounded" />
                Published
              </label>
              <span class="ml-auto text-slate-400">Drag pour réordonner</span>
            </div>
          </div>

          <nav class="p-2 max-h-[calc(100vh-240px)] overflow-auto">
            <button
              v-for="s in filteredServices"
              :key="s.id"
              @click="selectService(s)"
              class="w-full text-left rounded-xl border hover:bg-slate-50 px-3 py-3 mb-2 transition flex gap-2"
              :class="selected?.id===s.id ? 'border-brand-200 ring-2 ring-brand-100 bg-brand-50/50' : 'border-slate-200'"
            >
              <span class="mt-1 text-slate-300 cursor-grab"><i class="fa-solid fa-grip-vertical"></i></span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="font-medium text-slate-900 truncate">{{ s.titre }}</span>
                  <span
                    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
                    :class="s.status==='draft' ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'"
                  >
                    <i :class="s.status==='draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
                    {{ s.status }}
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 truncate">{{ s.slug }}</p>
              </div>
              <i class="fa-solid fa-chevron-right text-slate-300"></i>
            </button>
          </nav>
        </div>
      </aside>

      <!-- Éditeur central -->
      <section class="col-span-12 lg:col-span-6">
        <!-- Tabs -->
        <div class="rounded-2xl border bg-white shadow-sm">
          <div class="px-4 sm:px-5 pt-4 border-b">
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-for="t in tabs"
                :key="t.key"
                @click="ui.tab = t.key"
                class="px-3 py-2 text-sm rounded-full"
                :class="ui.tab===t.key ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
              >
                <i :class="t.icon" class="mr-1"></i>{{ t.label }}
              </button>
            </div>
          </div>

          <!-- Tab panels -->
          <div class="p-4 sm:p-5 space-y-5">
            <!-- SERVICE CARD (Titre, Desc, Image, Icône) -->
            <div v-if="ui.tab==='card'" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2">
                <label class="text-xs font-medium text-slate-500">Titre</label>
                <input class="w-full rounded-lg border px-3 py-2" :value="selected?.titre" placeholder="Ex: Integrations & APIs" />
              </div>

              <div class="sm:col-span-2">
                <label class="text-xs font-medium text-slate-500">Description (≤ 300)</label>
                <textarea rows="3" class="w-full rounded-lg border px-3 py-2" :value="selected?.description" placeholder="Bref descriptif…"></textarea>
              </div>

              <div>
                <label class="text-xs font-medium text-slate-500">Image URL</label>
                <div class="flex gap-2">
                  <input class="flex-1 rounded-lg border px-3 py-2" :value="selected?.image_url" placeholder="/uploads/…" />
                  <button class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50"><i class="fa-regular fa-images"></i></button>
                </div>
                <p class="mt-1 text-[11px] text-slate-400">Alt requis si image fournie</p>
              </div>

              <div>
                <label class="text-xs font-medium text-slate-500">Alt image</label>
                <input class="w-full rounded-lg border px-3 py-2" :value="selected?.alt" placeholder="Texte alternatif" />
              </div>

              <div class="sm:col-span-2">
                <label class="text-xs font-medium text-slate-500">Icône (token)</label>
                <div class="flex gap-2">
                  <input class="flex-1 rounded-lg border px-3 py-2" :value="selected?.icon_alt" placeholder="icon:fa-solid fa-cloud" />
                  <button class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50"><i class="fa-solid fa-wand-magic-sparkles"></i></button>
                </div>
                <p class="mt-1 text-[11px] text-slate-400">Affiche une puce d’icône par-dessus la carte.</p>
              </div>
            </div>

            <!-- DETAILS (Excerpt, Body Markdown + split preview minimal) -->
            <div v-else-if="ui.tab==='details'" class="space-y-4">
              <div>
                <label class="text-xs font-medium text-slate-500">Excerpt</label>
                <input class="w-full rounded-lg border px-3 py-2" placeholder="Résumé court…" :value="selectedDetail.excerpt" />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-medium text-slate-500">Body (Markdown)</label>
                  <div class="inline-flex rounded-full bg-slate-100 p-1">
                    <button @click="ui.md='edit'" class="px-3 py-1.5 text-sm rounded-full" :class="ui.md==='edit' ? 'bg-white shadow' : ''">Édition</button>
                    <button @click="ui.md='preview'" class="px-3 py-1.5 text-sm rounded-full" :class="ui.md==='preview' ? 'bg-white shadow' : ''">Aperçu</button>
                    <button @click="ui.md='split'" class="px-3 py-1.5 text-sm rounded-full" :class="ui.md==='split' ? 'bg-white shadow' : ''">Split</button>
                  </div>
                </div>

                <div v-if="ui.md==='edit'">
                  <textarea rows="12" class="w-full rounded-lg border px-3 py-2 font-mono text-[13px]"
                            placeholder="# Titre\n\nDu contenu en **Markdown**…"></textarea>
                </div>
                <div v-else-if="ui.md==='preview'" class="prose prose-slate max-w-none border rounded-lg p-4">
                  <h2>Titre</h2><p>Prévisualisation *statique* pour la maquette.</p>
                </div>
                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <textarea rows="14" class="w-full rounded-lg border px-3 py-2 font-mono text-[13px]"></textarea>
                  <div class="prose prose-slate max-w-none border rounded-lg p-4">
                    <h2>Titre</h2><p>Aperçu statique de démonstration.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- ASSETS (Hero, Gallery) -->
            <div v-else-if="ui.tab==='assets'" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2">
                <label class="text-xs font-medium text-slate-500">Hero image URL</label>
                <div class="flex gap-2">
                  <input class="flex-1 rounded-lg border px-3 py-2" placeholder="/uploads/…" :value="selectedDetail.hero_image_url" />
                  <button class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50"><i class="fa-regular fa-images"></i></button>
                </div>
                <p class="mt-1 text-[11px] text-slate-400">Si vide, fallback sur l’image de carte.</p>
              </div>

              <div class="sm:col-span-2">
                <label class="text-xs font-medium text-slate-500">Galerie</label>
                <div class="grid grid-cols-3 gap-3">
                  <div v-for="n in 3" :key="'gal-'+n" class="aspect-[16/10] rounded-xl bg-slate-100 grid place-items-center text-slate-400">
                    <i class="fa-regular fa-image"></i>
                  </div>
                </div>
                <div class="mt-3">
                  <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> Ajouter
                  </button>
                </div>
              </div>
            </div>

            <!-- STRUCTURED (features, faq) -->
            <div v-else-if="ui.tab==='structured'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 class="font-semibold text-slate-900 mb-2">Bénéfices clés</h4>
                <div class="space-y-2">
                  <div v-for="i in 3" :key="'f-'+i" class="flex items-center gap-2">
                    <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                      <i class="fa-solid fa-check"></i>
                    </span>
                    <input class="flex-1 rounded-lg border px-3 py-2" placeholder="Ex: Réduction du time-to-market" />
                    <button class="h-9 w-9 grid place-items-center rounded-lg border hover:bg-slate-50"><i class="fa-solid fa-xmark"></i></button>
                  </div>
                  <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> Ajouter un bénéfice
                  </button>
                </div>
              </div>

              <div>
                <h4 class="font-semibold text-slate-900 mb-2">FAQ</h4>
                <div class="space-y-2">
                  <div v-for="i in 2" :key="'q-'+i" class="rounded-lg border p-3">
                    <input class="w-full rounded-lg border px-3 py-2 mb-2" placeholder="Question…" />
                    <textarea rows="2" class="w-full rounded-lg border px-3 py-2" placeholder="Réponse…"></textarea>
                  </div>
                  <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> Ajouter une QA
                  </button>
                </div>
              </div>
            </div>

            <!-- SEO -->
            <div v-else-if="ui.tab==='seo'" class="grid grid-cols-1 gap-4">
              <div>
                <label class="text-xs font-medium text-slate-500">Meta title</label>
                <input class="w-full rounded-lg border px-3 py-2" placeholder="Meta title…" />
              </div>
              <div>
                <label class="text-xs font-medium text-slate-500">Meta description</label>
                <textarea rows="3" class="w-full rounded-lg border px-3 py-2" placeholder="Meta description…"></textarea>
              </div>
              <div class="text-[12px] text-slate-500">
                ~60–70 caractères pour le title, ~155–160 pour la description.
              </div>
            </div>

            <!-- TAGS & RELATIONS -->
            <div v-else-if="ui.tab==='tags'" class="space-y-4">
              <div>
                <label class="text-xs font-medium text-slate-500">Tags</label>
                <div class="flex flex-wrap gap-2 mt-2">
                  <span v-for="t in ['sap','abap','integration']" :key="t"
                        class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] bg-slate-100">
                    #{{ t }} <i class="fa-solid fa-xmark cursor-pointer opacity-60"></i>
                  </span>
                  <button class="rounded-full px-3 py-1.5 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> Ajouter un tag
                  </button>
                </div>
              </div>

              <div>
                <label class="text-xs font-medium text-slate-500">Services similaires</label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  <div v-for="n in 3" :key="'rel-'+n" class="rounded-xl border p-3 hover:bg-slate-50">
                    <div class="font-medium text-slate-900 truncate">Service {{ n }}</div>
                    <div class="text-[12px] text-slate-500">Match: 2 tags</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- AUDIT -->
            <div v-else-if="ui.tab==='audit'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div class="rounded-xl border p-3">
                <div class="text-slate-500">Créé le</div>
                <div class="font-medium">2025-09-18 23:44</div>
              </div>
              <div class="rounded-xl border p-3">
                <div class="text-slate-500">Mis à jour</div>
                <div class="font-medium">2025-09-19 10:12</div>
              </div>
              <div class="rounded-xl border p-3 sm:col-span-2">
                <div class="text-slate-500">Historique</div>
                <ul class="mt-1 list-disc pl-5">
                  <li>Changement de statut → published</li>
                  <li>Modif. meta description</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer actions (sticky local) -->
        <div class="sticky bottom-4 mt-6 flex justify-end">
          <div class="rounded-full bg-white/90 backdrop-blur border shadow-lg px-2 py-2 flex gap-2">
            <button class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-white border hover:bg-slate-50">
              <i class="fa-regular fa-rectangle-list"></i> Valider
            </button>
            <button class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700">
              <i class="fa-solid fa-floppy-disk"></i> Sauvegarder
            </button>
          </div>
        </div>
      </section>

      <!-- Inspector (droite) -->
      <aside class="col-span-12 lg:col-span-3">
        <div class="space-y-6">
          <!-- Bloc statut / visibilité -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">Visibilité</h3>
              <span
                class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
                :class="selectedDetail.status==='draft' ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'"
              >
                <i :class="selectedDetail.status==='draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
                {{ selectedDetail.status }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">Brouillon</button>
              <button class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">Publié</button>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">Langue</label>
              <div class="grid grid-cols-2 gap-2 mt-1">
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50" :class="state.lang==='fr' && 'ring-2 ring-brand-200'">FR</button>
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50" :class="state.lang==='en' && 'ring-2 ring-brand-200'">EN</button>
              </div>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">Slug</label>
              <input class="w-full rounded-lg border px-3 py-2" :value="selected?.slug" />
              <p class="mt-1 text-[11px] text-slate-500">Auto depuis le titre (modifiable).</p>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">URL publique</label>
              <div class="flex gap-2">
                <input class="flex-1 rounded-lg border px-3 py-2" :value="`/${state.lang}/services/${selected?.slug || ''}`" readonly />
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-regular fa-copy"></i></button>
              </div>
            </div>
          </div>

          <!-- Liaison i18n -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">Liaison i18n</h3>
              <span class="text-[11px] text-slate-500">service_key: <code>abcd1234</code></span>
            </div>
            <div class="space-y-2 text-sm">
              <div class="flex items-center justify-between">
                <span>Version FR</span>
                <span class="text-emerald-600"><i class="fa-solid fa-link mr-1"></i> Lié</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Version EN</span>
                <button class="text-brand-700 hover:text-brand-800">
                  <i class="fa-solid fa-language mr-1"></i> Dupliquer vers EN
                </button>
              </div>
            </div>
          </div>

          <!-- Actions rapides -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <h3 class="font-semibold text-slate-900 mb-2">Actions</h3>
            <div class="grid grid-cols-2 gap-2">
              <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-solid fa-arrows-rotate mr-1"></i> Actualiser</button>
              <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-regular fa-rectangle-list mr-1"></i> Valider</button>
              <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-regular fa-trash-can mr-1"></i> Supprimer</button>
              <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-solid fa-share-nodes mr-1"></i> Partager</button>
            </div>
          </div>

          <!-- Aide -->
          <div class="rounded-2xl border bg-white shadow-sm p-4 text-[13px] text-slate-600">
            <h3 class="font-semibold text-slate-900 mb-2">Aide & conventions</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li>Le status “draft” n’apparaît pas côté public.</li>
              <li>Le body est en <strong>Markdown</strong>.</li>
              <li>Les tags servent aux “services similaires”.</li>
              <li>Les images peuvent venir de /uploads/…</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ServiceManagementView',
  data() {
    return {
      state: {
        lang: 'fr',
        pageCode: 'home',
      },
      ui: {
        search: '',
        onlyDraft: false,
        onlyPublished: false,
        tab: 'card', // 'card' | 'details' | 'assets' | 'structured' | 'seo' | 'tags' | 'audit'
        md: 'split', // 'edit' | 'preview' | 'split'
      },
      tabs: [
        { key: 'card', label: 'Carte', icon: 'fa-regular fa-id-card' },
        { key: 'details', label: 'Détails', icon: 'fa-solid fa-paragraph' },
        { key: 'assets', label: 'Assets', icon: 'fa-regular fa-image' },
        { key: 'structured', label: 'Structuré', icon: 'fa-solid fa-table-list' },
        { key: 'seo', label: 'SEO', icon: 'fa-solid fa-bullhorn' },
        { key: 'tags', label: 'Tags & Relations', icon: 'fa-solid fa-tags' },
        { key: 'audit', label: 'Audit', icon: 'fa-regular fa-clock' },
      ],
      services: [
        { id: 330, titre: 'Integrations & APIs', slug: 'integrations-apis', status: 'published', description: 'OData/Gateway, RFC/IDoc…', image_url: '/uploads/img1.webp', alt: 'Integrations', icon_alt: 'icon:fa-solid fa-right-left' },
        { id: 329, titre: 'SAP BTP Extensions', slug: 'sap-btp-extensions', status: 'draft', description: 'CAP, events, workflows…', image_url: '/uploads/img2.webp', alt: 'BTP', icon_alt: 'icon:fa-solid fa-cloud' },
        { id: 328, titre: 'ABAP Development', slug: 'abap-development', status: 'published', description: 'Optimisations ECC & S/4…', image_url: '/uploads/img3.webp', alt: 'ABAP', icon_alt: 'icon:fa-solid fa-code' },
      ],
      selected: null,
    }
  },
  computed: {
    filteredServices() {
      const q = this.ui.search.trim().toLowerCase()
      return this.services
        .filter(s => (this.ui.onlyDraft ? s.status === 'draft' : true))
        .filter(s => (this.ui.onlyPublished ? s.status === 'published' : true))
        .filter(s => !q || s.titre.toLowerCase().includes(q) || s.slug.includes(q))
    },
    selectedDetail() {
      // Mock d’un bloc détail attaché au service sélectionné
      return this.selected
        ? { status: this.selected.status, hero_image_url: this.selected.image_url, excerpt: '' }
        : { status: 'draft', hero_image_url: '', excerpt: '' }
    }
  },
  mounted() {
    this.selected = this.services[0]
  },
  methods: {
    selectService(s) { this.selected = s }
  }
}
</script>

<style scoped>
/* petites touches */
.bg-brand-50 { background-color: #eef2ff; } /* indigo-50 */
.text-brand-600 { color: #4f46e5; }         /* indigo-600 */
.ring-brand-100 { --tw-ring-color: #e0e7ff; }
.bg-ink-100 { background: #f1f5f9; }        /* slate-100 */
.bg-ink-200 { background: #e2e8f0; }        /* slate-200 */
</style>
