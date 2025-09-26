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
            Section Services + Détails (markdown, SEO, tags, assets, i18n, statut & duplication)
          </p>
        </div>

        <!-- Langue / Page / Prévisualisation brouillons -->
        <div class="ml-auto flex items-center gap-2">
          <div class="hidden md:flex items-center gap-2 mr-2">
            <select v-model="state.lang" class="rounded-full border px-3 py-1.5 text-sm">
              <option value="fr">FR</option>
              <option value="en">EN</option>
            </select>
            <label class="ml-2 inline-flex items-center gap-2 text-[12px] text-slate-700">
              <input type="checkbox" v-model="ui.includeDraft" class="rounded" />
              {{ isEN ? 'Preview drafts' : 'Prévisualiser les brouillons' }}
            </label>
          </div>

          <!-- Actions globales -->
          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-white border hover:bg-slate-50">
            <i class="fa-regular fa-eye"></i> {{ isEN ? 'Preview' : 'Prévisualiser' }}
          </button>
          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700">
            <i class="fa-solid fa-cloud-arrow-up"></i> {{ isEN ? 'Publish' : 'Publier' }}
          </button>
          <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700">
            <i class="fa-solid fa-floppy-disk"></i> {{ isEN ? 'Save' : 'Enregistrer' }}
          </button>
        </div>
      </div>
    </header>

    <!-- Main grid -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-12 gap-6">
      <!-- Sidebar: Liste services + bulk tools -->
      <aside class="col-span-12 lg:col-span-3">
        <div class="rounded-2xl border bg-white shadow-sm">
          <div class="p-4 border-b">
            <div class="flex items-center gap-2">
              <div class="relative flex-1">
                <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input v-model="ui.search" :placeholder="isEN ? 'Search…' : 'Rechercher…'"
                       class="w-full rounded-full border pl-9 pr-3 py-2 text-sm" />
              </div>
              <button class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-ink-100 hover:bg-ink-200">
                <i class="fa-solid fa-plus"></i>
                {{ isEN ? 'New' : 'Nouveau' }}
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
              <span class="ml-auto text-slate-400">{{ isEN ? 'Drag to reorder' : 'Glisser pour ordonner' }}</span>
            </div>

            <!-- Bulk duplication -->
            <div class="mt-3 flex flex-wrap items-center gap-2">
              <button @click="openConfirm('dupAll')"
                      class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium bg-white border hover:bg-slate-50">
                <i class="fa-solid fa-language"></i>
                {{ isEN ? 'Duplicate all → ' + otherLang.toUpperCase() : 'Tout → ' + otherLang.toUpperCase() }}
              </button>
              <label class="inline-flex items-center gap-2 text-[11px] text-ink-600 select-none">
                <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300" />
                {{ isEN ? 'Don’t ask again' : 'Ne plus demander' }}
              </label>
            </div>
          </div>

<!-- Liste -->
<nav class="p-2 max-h-[calc(100vh-300px)] overflow-auto">
  <div
    v-for="s in filteredServices"
    :key="s.id"
    class="group rounded-xl border mb-2 transition"
    :class="selected?.id===s.id
      ? 'border-brand-200 ring-2 ring-brand-100 bg-brand-50/40'
      : 'border-slate-200 bg-white hover:bg-slate-50'">

    <div class="flex items-start gap-2 px-3 py-3">
      <span class="mt-1 text-slate-300 cursor-grab">
        <i class="fa-solid fa-grip-vertical"></i>
      </span>

      <button @click="selectService(s)" class="text-left min-w-0 flex-1">
        <!-- Titre seul -->
        <div class="font-medium text-slate-900 truncate">
          {{ s.titre }}
        </div>

        <!-- Badges sous le titre -->
        <div class="mt-1 flex flex-wrap items-center gap-1.5">
          <!-- Statut -->
          <span
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
            :class="s.status==='draft'
              ? 'bg-amber-50 text-amber-700 ring-amber-200'
              : 'bg-emerald-50 text-emerald-700 ring-emerald-200'">
            <i :class="s.status==='draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
            {{ s.status }}
          </span>

          <!-- Badge i18n (liés / non liés / manquant) -->
          <span
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
            :class="s.i18n==='linked'
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : s.i18n==='unlinked'
                ? 'bg-amber-50 text-amber-700 ring-amber-200'
                : 'bg-ink-100 text-ink-700 ring-ink-200'">
            <i :class="s.i18n==='linked'
                ? 'fa-solid fa-link'
                : s.i18n==='unlinked'
                  ? 'fa-solid fa-unlink'
                  : 'fa-regular fa-circle-question'"></i>
            {{ s.i18n }}
          </span>
        </div>

        <!-- Slug (toujours en dessous) -->
        <p class="mt-1 text-[12px] text-slate-500 truncate">
          {{ s.slug }}
        </p>
      </button>
    </div>
  </div>
</nav>

        </div>
      </aside>


<!-- Éditeur -->
<section class="col-span-12 lg:col-span-6">
  <div class="rounded-2xl border bg-white shadow-sm">
    <!-- Tabs -->
    <div class="px-4 sm:px-5 py-4 border-b">
      <div class="flex flex-wrap items-center gap-2">
        <!-- on cache l’onglet SEO s’il est encore dans tabs -->
        <button
          v-for="t in tabs.filter(tt => tt.key !== 'seo')"
          :key="t.key"
          @click="ui.tab = t.key"
          class="px-3 py-2 text-sm rounded-full transition"
          :class="ui.tab===t.key
            ? 'bg-slate-900 text-white shadow-sm'
            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'">
          <i :class="t.icon" class="mr-1"></i>{{ t.label }}
        </button>
      </div>
    </div>

    <!-- Panels -->
    <div class="p-4 sm:p-5 space-y-6">
      <!-- Carte -->
      <div v-if="ui.tab==='card'" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <!-- Titre -->
        <div class="sm:col-span-2">
          <label class="block text-xs font-medium text-slate-500 mb-1">{{ isEN ? 'Title' : 'Titre' }}</label>
          <input
            class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
            :value="selected?.titre"
            placeholder="Integrations & APIs"
          />
        </div>

        <!-- Description -->
        <div class="sm:col-span-2">
          <div class="flex items-center justify-between mb-1">
            <label class="text-xs font-medium text-slate-500">Description (≤ 300)</label>
            <span class="text-[11px] text-slate-400">
              {{ (selected?.description || '').length }}/300
            </span>
          </div>
          <textarea
            rows="4"
            class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
            :value="selected?.description"
            placeholder="Bref descriptif…"
          ></textarea>
        </div>

        <!-- Image + Alt -->
        <div>
          <label class="block text-xs font-medium text-slate-500 mb-1">Image URL</label>
          <div class="flex gap-2">
            <input
              class="flex-1 rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
              :value="selected?.image_url"
              placeholder="/uploads/…"
            />
            <button
              class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50"
              title="Ouvrir la bibliothèque"
            >
              <i class="fa-regular fa-images"></i>
            </button>
          </div>
          <p class="mt-1 text-[11px] text-slate-400">
            {{ isEN ? 'Alt is required if an image is set' : 'Alt requis si une image est fournie' }}
          </p>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-500 mb-1">Alt</label>
          <input
            class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
            :value="selected?.alt"
            placeholder="Texte alternatif"
          />
        </div>

        <!-- Icône -->
        <div class="sm:col-span-2">
          <label class="block text-xs font-medium text-slate-500 mb-1">Icône (token)</label>
          <div class="flex gap-2">
            <input
              class="flex-1 rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
              :value="selected?.icon_alt"
              placeholder="icon:fa-solid fa-cloud"
            />
            <button
              class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50"
              title="Parcourir les icônes"
            >
              <i class="fa-solid fa-wand-magic-sparkles"></i>
            </button>
          </div>
          <p class="mt-1 text-[11px] text-slate-400">
            {{ isEN ? 'Displays a small icon badge on the card' : 'Affiche une puce d’icône sur la carte' }}
          </p>
        </div>
      </div>

      <!-- Détails -->
      <div v-else-if="ui.tab==='details'" class="space-y-4">
        <!-- Excerpt -->
        <div>
          <label class="block text-xs font-medium text-slate-500 mb-1">Excerpt</label>
          <input
            class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
            placeholder="Résumé court…"
            :value="detail.excerpt"
          />
        </div>

        <!-- Markdown -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-medium text-slate-500">Body (Markdown)</label>
            <div class="inline-flex rounded-full bg-slate-100 p-1">
              <button
                @click="ui.md='edit'"
                class="px-3 py-1.5 text-sm rounded-full"
                :class="ui.md==='edit' ? 'bg-white shadow' : ''"
              >{{ isEN ? 'Edit' : 'Édition' }}</button>
              <button
                @click="ui.md='preview'"
                class="px-3 py-1.5 text-sm rounded-full"
                :class="ui.md==='preview' ? 'bg-white shadow' : ''"
              >{{ isEN ? 'Preview' : 'Aperçu' }}</button>
              <button
                @click="ui.md='split'"
                class="px-3 py-1.5 text-sm rounded-full"
                :class="ui.md==='split' ? 'bg-white shadow' : ''"
              >Split</button>
            </div>
          </div>

          <!-- Édition -->
          <div v-if="ui.md==='edit'">
            <textarea
              rows="12"
              class="w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
              placeholder="# Titre\n\nDu contenu en **Markdown**…"
            ></textarea>
          </div>

          <!-- Aperçu -->
          <div v-else-if="ui.md==='preview'" class="prose prose-slate max-w-none border rounded-lg p-4">
            <h2>Titre</h2>
            <p>Prévisualisation *statique* pour la maquette.</p>
          </div>

          <!-- Split -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows="14"
              class="w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
            ></textarea>
            <div class="prose prose-slate max-w-none border rounded-lg p-4">
              <h2>Titre</h2>
              <p>Aperçu statique de démonstration.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Assets -->
      <div v-else-if="ui.tab==='assets'" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <!-- Hero -->
        <div class="sm:col-span-2">
          <label class="block text-xs font-medium text-slate-500 mb-1">Hero image URL</label>
          <div class="flex gap-2">
            <input
              class="flex-1 rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
              placeholder="/uploads/…"
              :value="detail.hero_image_url"
            />
            <button class="rounded-lg px-3 py-2 border bg-white hover:bg-slate-50" title="Ouvrir la bibliothèque">
              <i class="fa-regular fa-images"></i>
            </button>
          </div>
          <p class="mt-1 text-[11px] text-slate-400">
            {{ isEN ? 'If empty, the card image will be used' : "Si vide, l’image de carte sera utilisée" }}
          </p>
        </div>

        <!-- Galerie -->
        <div class="sm:col-span-2">
          <label class="block text-xs font-medium text-slate-500 mb-2">Galerie</label>
          <div class="grid grid-cols-3 gap-3">
            <div
              v-for="n in 4"
              :key="'gal-'+n"
              class="aspect-[16/10] rounded-xl bg-slate-100 grid place-items-center text-slate-400"
            >
              <i class="fa-regular fa-image"></i>
            </div>
          </div>
          <div class="mt-3">
            <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
              <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add' : 'Ajouter' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Structuré -->
      <div v-else-if="ui.tab==='structured'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Benefits -->
        <div>
          <h4 class="font-semibold text-slate-900 mb-2">{{ isEN ? 'Key benefits' : 'Bénéfices clés' }}</h4>
          <div class="space-y-2">
            <div v-for="i in 3" :key="'f-'+i" class="flex items-center gap-2">
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100"
              >
                <i class="fa-solid fa-check"></i>
              </span>
              <input
                class="flex-1 rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                :placeholder="isEN ? 'e.g., Faster time-to-market' : 'Ex : Réduction du time-to-market'"
              />
              <button class="h-9 w-9 grid place-items-center rounded-lg border hover:bg-slate-50" title="Retirer">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
              <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add benefit' : 'Ajouter un bénéfice' }}
            </button>
          </div>
        </div>

        <!-- FAQ -->
        <div>
          <h4 class="font-semibold text-slate-900 mb-2">FAQ</h4>
          <div class="space-y-2">
            <div v-for="i in 2" :key="'q-'+i" class="rounded-lg border p-3">
              <input
                class="w-full rounded-lg border px-3 py-2 mb-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                :placeholder="isEN ? 'Question…' : 'Question…'"
              />
              <textarea
                rows="2"
                class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                :placeholder="isEN ? 'Answer…' : 'Réponse…'"
              ></textarea>
            </div>
            <button class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
              <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add QA' : 'Ajouter une QA' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Tags & Relations -->
      <div v-else-if="ui.tab==='tags'" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-slate-500 mb-1">Tags</label>
          <div class="flex flex-wrap gap-2 mt-2">
            <span
              v-for="t in ['sap','abap','integration']"
              :key="t"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] bg-slate-100"
            >
              #{{ t }}
              <i class="fa-solid fa-xmark cursor-pointer opacity-60"></i>
            </span>
            <button class="rounded-full px-3 py-1.5 text-sm bg-ink-100 hover:bg-ink-200">
              <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add tag' : 'Ajouter un tag' }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-500">{{ isEN ? 'Similar services' : 'Services similaires' }}</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <div v-for="n in 3" :key="'rel-'+n" class="rounded-xl border p-3 hover:bg-slate-50">
              <div class="font-medium text-slate-900 truncate">Service {{ n }}</div>
              <div class="text-[12px] text-slate-500">Match: 2 tags</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Audit -->
      <div v-else-if="ui.tab==='audit'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div class="rounded-xl border p-3">
          <div class="text-slate-500">{{ isEN ? 'Created' : 'Créé le' }}</div>
          <div class="font-medium">2025-09-18 23:44</div>
        </div>
        <div class="rounded-xl border p-3">
          <div class="text-slate-500">{{ isEN ? 'Updated' : 'Mis à jour' }}</div>
          <div class="font-medium">2025-09-19 10:12</div>
        </div>
        <div class="rounded-xl border p-3 sm:col-span-2">
          <div class="text-slate-500">{{ isEN ? 'History' : 'Historique' }}</div>
          <ul class="mt-1 list-disc pl-5">
            <li>{{ isEN ? 'Status changed → published' : 'Changement de statut → published' }}</li>
            <li>Meta description</li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- Command bar -->
  <div class="sticky bottom-4 mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
    <div class="text-[12px] text-slate-500">
      <span class="mr-2">slug:</span>
      <code class="bg-slate-100 px-2 py-0.5 rounded">{{ selected?.slug || '—' }}</code>
      <span class="mx-2">•</span>
      <span class="mr-1">URL:</span>
      <code class="bg-slate-100 px-2 py-0.5 rounded">/{{ state.lang }}/services/{{ selected?.slug || '' }}</code>
    </div>

    <div class="rounded-full bg-white/90 backdrop-blur border shadow-lg px-2 py-2 flex gap-2">
      <button class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-white border hover:bg-slate-50">
        <i class="fa-regular fa-rectangle-list"></i> {{ isEN ? 'Validate' : 'Valider' }}
      </button>
      <button class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700">
        <i class="fa-solid fa-floppy-disk"></i> {{ isEN ? 'Save' : 'Sauvegarder' }}
      </button>
    </div>
  </div>
</section>


      <!-- Inspector (droite) -->
      <aside class="col-span-12 lg:col-span-3">
        <div class="space-y-6">
          <!-- Visibilité / statut -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">{{ isEN ? 'Visibility' : 'Visibilité' }}</h3>
              <span
                class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
                :class="detail.status==='draft' ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'">
                <i :class="detail.status==='draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
                {{ detail.status }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">{{ isEN ? 'Draft' : 'Brouillon' }}</button>
              <button class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">{{ isEN ? 'Published' : 'Publié' }}</button>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">Slug</label>
              <input class="w-full rounded-lg border px-3 py-2" :value="selected?.slug" />
              <p class="mt-1 text-[11px] text-slate-500">{{ isEN ? 'Auto from title (editable).' : 'Auto depuis le titre (modifiable).' }}</p>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">{{ isEN ? 'Public URL' : 'URL publique' }}</label>
              <div class="flex gap-2">
                <input class="flex-1 rounded-lg border px-3 py-2" :value="`/${state.lang}/services/${selected?.slug || ''}`" readonly />
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-regular fa-copy"></i></button>
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50"><i class="fa-regular fa-arrow-up-right-from-square"></i></button>
              </div>
            </div>
          </div>

          <!-- Liaison i18n & duplication -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">i18n</h3>
              <span class="text-[11px] text-slate-500">service_key: <code>{{ selected?.service_key || '—' }}</code></span>
            </div>

            <div class="space-y-3 text-sm">
              <div class="flex items-center justify-between">
                <span>{{ isEN ? 'FR version' : 'Version FR' }}</span>
                <span class="text-emerald-600"><i class="fa-solid fa-link mr-1"></i> {{ isEN ? 'Linked' : 'Lié' }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>{{ isEN ? 'EN version' : 'Version EN' }}</span>
                <button @click="openConfirm('dupOne')"
                        class="text-brand-700 hover:text-brand-800">
                  <i class="fa-solid fa-language mr-1"></i> {{ isEN ? ('Duplicate to ' + otherLang.toUpperCase()) : ('Dupliquer vers ' + otherLang.toUpperCase()) }}
                </button>
              </div>

              <div class="pt-2 border-t">
                <button @click="openConfirm('dupAll')" class="w-full rounded-lg border px-3 py-2 hover:bg-slate-50">
                  <i class="fa-solid fa-language mr-1"></i>
                  {{ isEN ? ('Duplicate ALL to ' + otherLang.toUpperCase()) : ('Tout dupliquer vers ' + otherLang.toUpperCase()) }}
                </button>
                <label class="mt-2 inline-flex items-center gap-2 text-[11px] text-ink-600 select-none">
                  <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300" />
                  {{ isEN ? 'Don’t ask again' : 'Ne plus demander' }}
                </label>
              </div>
            </div>
          </div>

<!-- Actions rapides (UI améliorée) -->
<div class="rounded-2xl border bg-white shadow-sm p-4">
  <div class="flex items-center justify-between mb-3">
    <h3 class="text-sm font-semibold text-slate-900">
      {{ isEN ? 'Quick actions' : 'Actions' }}
    </h3>
  </div>

  <div class="grid grid-cols-2 gap-3">
    <!-- Refresh -->
    <button
      type="button"
      class="group relative flex items-center gap-3 rounded-xl border p-3 text-left
             transition hover:-translate-y-[1px] hover:shadow-md
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
             border-slate-200 bg-white"
      title="Refresh"
    >
      <span class="grid h-6 w-6 place-items-center rounded-lg bg-slate-50 text-slate-700 ring-1 ring-slate-200">
        <i class="fa-solid fa-arrows-rotate"></i>
      </span>
      <span class="min-w-0">
        <span class="block font-medium text-slate-900 ">
          {{ isEN ? 'Refresh' : 'Actualiser' }}
        </span>
      </span>
    </button>

    <!-- Duplicate (same lang) -->
    <button
      type="button"
      @click="duplicateLocal(selected)"
      class="group relative flex items-center gap-3 rounded-xl border p-3 pr-5 text-left
             transition hover:-translate-y-[1px] hover:shadow-md
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
             border-brand-100 bg-white"
      :title="isEN ? 'Duplicate (same language)' : 'Dupliquer (même langue)'"
    >
      <span class="grid h-6 w-6 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-200">
        <i class="fa-regular fa-clone"></i>
      </span>
      <span class="min-w-0">
        <span class="block font-medium text-slate-900 ">
          {{ isEN ? 'Duplicate' : 'Dupliquer' }}
        </span>
      </span>
    </button>

    <!-- Delete -->
    <button
      type="button"
      @click="openConfirm('delete')"
      class="group relative flex items-center gap-3 rounded-xl border p-3 text-left
             transition hover:-translate-y-[1px] hover:shadow-md
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300
             border-red-100 bg-white"
      :title="isEN ? 'Delete' : 'Supprimer'"
    >
      <span class="grid h-6 w-6 place-items-center rounded-lg bg-red-50 text-red-700 ring-1 ring-red-200">
        <i class="fa-regular fa-trash-can"></i>
      </span>
      <span class="min-w-0">
        <span class="block font-medium text-slate-900 ">
          {{ isEN ? 'Delete' : 'Supprimer' }}
        </span>
      </span>

    </button>

    <!-- Share -->
    <button
      type="button"
      class="group relative flex items-center gap-3 rounded-xl border p-3 text-center
             transition hover:-translate-y-[1px] hover:shadow-md
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300
             border-indigo-100 bg-white"
      title="Share"
    >
      <span class="grid h-6 w-6 place-items-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">
        <i class="fa-solid fa-share-nodes"></i>
      </span>
      <span class="min-w-0">
        <span class="block font-medium text-slate-900 ">
          {{ isEN ? 'Share' : 'Partager' }}
        </span>
      </span>
    </button>
  </div>
</div>


          <!-- Aide -->
          <div class="rounded-2xl border bg-white shadow-sm p-4 text-[13px] text-slate-600">
            <h3 class="font-semibold text-slate-900 mb-2">{{ isEN ? 'Help & conventions' : 'Aide & conventions' }}</h3>
            <ul class="list-disc pl-5 space-y-1">
              <li>{{ isEN ? '“draft” is hidden from public.' : 'Le statut “draft” n’apparaît pas côté public.' }}</li>
              <li>Markdown pour le body.</li>
              <li>Tags → services similaires.</li>
              <li>Images acceptent /uploads/…</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>

    <!-- Modaux de confirmation (mock) -->
    <div v-if="confirm.kind" class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4">
      <div class="w-full max-w-md rounded-2xl bg-white shadow-2xl border">
        <div class="px-5 pt-5 pb-3 border-b">
          <h3 class="text-lg font-semibold text-slate-900">
            {{ confirmTitle }}
          </h3>
          <p v-if="confirm.subtitle" class="text-sm text-slate-500 mt-1">{{ confirm.subtitle }}</p>
        </div>
        <div class="p-5 text-sm text-slate-700">
          <p>{{ confirmMessage }}</p>

          <!-- Case: dupAll → checkbox "ne plus demander" -->
          <label v-if="confirm.kind==='dupAll'" class="mt-3 inline-flex items-center gap-2 text-[12px] text-ink-600 select-none">
            <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300" />
            {{ isEN ? 'Don’t ask again for duplication' : 'Ne plus demander pour la duplication' }}
          </label>
        </div>
        <div class="px-5 pb-5 flex items-center justify-end gap-2">
          <button @click="closeConfirm" class="rounded-full px-4 py-2 text-sm bg-ink-100 hover:bg-ink-200">{{ isEN ? 'Cancel' : 'Annuler' }}</button>
          <button @click="confirmProceed" class="rounded-full px-4 py-2 text-sm text-white"
                  :class="confirm.kind==='delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'">
            <i :class="confirm.kind==='delete' ? 'fa-solid fa-trash-can mr-1' : 'fa-solid fa-language mr-1'"></i>
            {{ confirmActionLabel }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * Maquette purement UI : aucun appel API. Tous les boutons sont "inertes" sauf l'ouverture/fermeture de confirmations,
 * la sélection de service et quelques bascules d'état local (langue, includeDraft…).
 */
export default {
  name: 'ServiceStudioView',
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
        includeDraft: true, // équivalent admin preview ?includeDraft=1
        tab: 'card',        // 'card' | 'details' | 'assets' | 'structured' | 'seo' | 'tags' | 'audit'
        md: 'split',        // 'edit' | 'preview' | 'split'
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
        { id: 330, titre: 'Integrations & APIs', slug: 'integrations-apis', status: 'published', description: 'OData/Gateway, RFC/IDoc…', image_url: '/uploads/img1.webp', alt: 'Integrations', icon_alt: 'icon:fa-solid fa-right-left', service_key: 'a1', i18n: 'linked' },
        { id: 329, titre: 'SAP BTP Extensions', slug: 'sap-btp-extensions', status: 'draft',     description: 'CAP, events, workflows…', image_url: '/uploads/img2.webp', alt: 'BTP',          icon_alt: 'icon:fa-solid fa-cloud',       service_key: 'b1', i18n: 'unlinked' },
        { id: 328, titre: 'ABAP Development',   slug: 'abap-development',   status: 'published', description: 'Optimisations ECC & S/4…', image_url: '/uploads/img3.webp', alt: 'ABAP',        icon_alt: 'icon:fa-solid fa-code',        service_key: 'c1', i18n: 'missing' },
      ],
      selected: null,
      detail: { status: 'published', hero_image_url: '', excerpt: '' },

      prefs: {
        skipConfirmDup: false,
      },

      // confirmations: 'delete' | 'dupOne' | 'dupAll' | null
      confirm: { kind: null, payload: null },
    }
  },
  computed: {
    isEN() { return this.state.lang === 'en' },
    otherLang() { return this.state.lang === 'fr' ? 'en' : 'fr' },
    filteredServices() {
      const q = this.ui.search.trim().toLowerCase()
      return this.services
        .filter(s => (this.ui.onlyDraft ? s.status === 'draft' : true))
        .filter(s => (this.ui.onlyPublished ? s.status === 'published' : true))
        .filter(s => !q || s.titre.toLowerCase().includes(q) || s.slug.includes(q))
    },
    confirmTitle() {
      if (this.confirm.kind === 'delete') return this.isEN ? 'Delete this service?' : 'Supprimer ce service ?'
      if (this.confirm.kind === 'dupOne') return this.isEN ? ('Duplicate to ' + this.otherLang.toUpperCase() + '?') : ('Dupliquer vers ' + this.otherLang.toUpperCase() + ' ?')
      if (this.confirm.kind === 'dupAll') return this.isEN ? ('Duplicate ALL to ' + this.otherLang.toUpperCase() + '?') : ('Tout dupliquer vers ' + this.otherLang.toUpperCase() + ' ?')
      return ''
    },
    confirmMessage() {
      if (this.confirm.kind === 'delete')  return this.isEN ? 'This action cannot be undone.' : 'Cette action est irréversible.'
      if (this.confirm.kind === 'dupOne')  return this.isEN ? 'The service will be copied to the target language page.' : 'Le service sera copié vers la page de la langue cible.'
      if (this.confirm.kind === 'dupAll')  return this.isEN ? 'Existing pairs on target will be skipped.' : 'Les services déjà présents côté cible seront ignorés.'
      return ''
    },
    confirmActionLabel() {
      if (this.confirm.kind === 'delete') return this.isEN ? 'Delete' : 'Supprimer'
      return this.isEN ? 'Duplicate' : 'Dupliquer'
    }
  },
  mounted() {
    this.selected = this.services[0]
    this.detail.status = this.selected.status
    this.detail.hero_image_url = this.selected.image_url
  },
  methods: {
    selectService(s) {
      this.selected = s
      this.detail.status = s.status
      this.detail.hero_image_url = s.image_url
    },
    duplicateLocal(svc) {
      if (!svc) return
      // maquette: insertion visuelle d'une "copie"
      const copy = { ...svc, id: Date.now(), titre: `${svc.titre} (copie)`, slug: `${svc.slug}-copy`, status: 'draft', i18n: 'missing' }
      this.services.splice(this.services.indexOf(svc) + 1, 0, copy)
    },
    openConfirm(kind, payload = null) {
      if ((kind === 'dupAll' || kind === 'dupOne') && this.prefs.skipConfirmDup) {
        // Dans la vraie vue, on lancerait direct la duplication
        return
      }
      this.confirm = { kind, payload }
    },
    closeConfirm() {
      this.confirm = { kind: null, payload: null }
    },
    confirmProceed() {
      // Ici, on déclencherait l’action réelle (delete / duplicate one / duplicate all).
      this.closeConfirm()
    },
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
