<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Topbar -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
        <span
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <i class="fa-solid fa-layer-group"></i>
        </span>
        <div class="min-w-0">
          <h1 class="text-lg sm:text-xl font-semibold text-slate-900 truncate">Service Studio</h1>
          <p class="text-[12px] text-slate-500">
            Section Services + Détails (markdown, tags, i18n, statut & duplication)
          </p>
        </div>

        <!-- Langue / Prévisualisation -->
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
          <button @click="previewSelected"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-white border hover:bg-slate-50">
            <i class="fa-regular fa-eye"></i> {{ isEN ? 'Preview' : 'Prévisualiser' }}
          </button>
          <button @click="publishSelected" :disabled="!selected"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50">
            <i class="fa-solid fa-cloud-arrow-up"></i> {{ isEN ? 'Publish' : 'Publier' }}
          </button>
          <button @click="onSave" :disabled="saving"
            class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50">
            <i class="fa-solid fa-floppy-disk"></i> {{ isEN ? 'Save' : 'Enregistrer' }}
          </button>
        </div>
      </div>
    </header>

    <!-- Main grid -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-12 gap-6">
      <!-- Sidebar -->
      <aside class="col-span-12 lg:col-span-3">
        <div class="rounded-2xl border bg-white shadow-sm">
          <div class="p-4 border-b">
            <div class="flex items-center gap-2">
              <div class="relative flex-1">
                <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input v-model="ui.search" :placeholder="isEN ? 'Search…' : 'Rechercher…'"
                  class="w-full rounded-full border pl-9 pr-3 py-2 text-sm" />
              </div>
              <button @click="createNewService"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium bg-ink-100 hover:bg-ink-200">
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
              <!-- <span class="ml-auto text-slate-400">{{ isEN ? 'Drag to reorder' : 'Glisser pour ordonner' }}</span> -->
            </div>

            <!-- Bulk duplication -->
            <div class="mt-3 flex flex-wrap items-center gap-2">
              <button @click="openConfirm('dupAll')"
                class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium bg-white border hover:bg-slate-50">
                <i class="fa-solid fa-language"></i>
                {{ isEN ? 'Duplicate all → ' + otherLang.toUpperCase() : 'Tout → ' + otherLang.toUpperCase() }}
              </button>
              <!-- <label class="inline-flex items-center gap-2 text-[11px] text-ink-600 select-none">
                <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300" @change="persistDupAsk" />
                {{ isEN ? 'Don’t ask again' : 'Ne plus demander' }}
              </label> -->
            </div>
          </div>

          <!-- Liste -->
          <nav class="p-2 max-h-[calc(100vh-300px)] overflow-auto">
            <div v-for="s in filteredServices" :key="s.id" class="group rounded-xl border mb-2 transition" :class="selected && selected.id === s.id
              ? 'border-brand-200 ring-2 ring-brand-100 bg-brand-50/40'
              : 'border-slate-200 bg-white hover:bg-slate-50'">

              <div class="flex items-start gap-2 px-3 py-3">
                <span class="mt-1 text-slate-300 cursor-grab"><i class="fa-solid fa-grip-vertical"></i></span>

                <button @click="selectService(s)" class="text-left min-w-0 flex-1">
                  <div class="font-medium text-slate-900 truncate">
                    {{ s.titre }}
                  </div>

                  <div class="mt-1 flex flex-wrap items-center gap-1.5">
                    <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1" :class="s.status === 'draft'
                      ? 'bg-amber-50 text-amber-700 ring-amber-200'
                      : 'bg-emerald-50 text-emerald-700 ring-emerald-200'">
                      <i :class="s.status === 'draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
                      {{ s.status }}
                    </span>

                    <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1" :class="serviceKeyStatus(s) === 'linked'
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                      : serviceKeyStatus(s) === 'unlinked'
                        ? 'bg-amber-50 text-amber-700 ring-amber-200'
                        : 'bg-ink-100 text-ink-700 ring-ink-200'">
                      <i :class="serviceKeyStatus(s) === 'linked'
                        ? 'fa-solid fa-link'
                        : serviceKeyStatus(s) === 'unlinked'
                          ? 'fa-solid fa-unlink'
                          : 'fa-regular fa-circle-question'"></i>
                      {{ serviceKeyStatus(s) }}
                    </span>

                    <!-- ⭐ nouveau chip -->
                    <span v-if="Number(s.is_popular) === 1" class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1
               bg-amber-50 text-amber-700 ring-amber-200">
                      <i class="fa-solid fa-star"></i>
                      {{ isEN ? 'Popular' : 'Populaire' }}
                      <span v-if="s.popular_rank != null" class="opacity-70">#{{ s.popular_rank }}</span>
                    </span>
                  </div>


                  <!-- <p class="mt-1 text-[12px] text-slate-500 truncate">
                    {{ s.slug }}
                  </p> -->
                </button>
              </div>
            </div>
          </nav>
        </div>
      </aside>

      <!-- Éditeur -->
      <section class="col-span-12 lg:col-span-6" v-if="selected">
        <div class="rounded-2xl border bg-white shadow-sm">
          <!-- Tabs -->
          <div class="px-4 sm:px-5 py-4 border-b">
            <div class="flex flex-wrap items-center gap-2">
              <button v-for="t in tabs" :key="t.key" @click="ui.tab = t.key"
                class="px-3 py-2 text-sm rounded-full transition" :class="ui.tab === t.key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'">
                <i :class="t.icon" class="mr-1"></i>{{ t.label }}
              </button>
            </div>
          </div>

          <!-- Panels -->
          <div class="p-4 sm:p-5 space-y-6">
            <!-- Carte -->
            <div v-if="ui.tab === 'card'" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <!-- Titre -->
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-slate-500 mb-1">{{ isEN ? 'Title' : 'Titre' }}</label>
                <input v-model="selected.titre"
                  class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                  placeholder="Integrations & APIs" />
              </div>

              <!-- Description -->
              <div class="sm:col-span-2">
                <div class="flex items-center justify-between mb-1">
                  <label class="text-xs font-medium text-slate-500">Description (≤ 300)</label>
                  <span class="text-[11px] text-slate-400">
                    {{ (selected.description || '').length }}/300
                  </span>
                </div>
                <textarea v-model="selected.description" rows="4"
                  class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                  placeholder="Bref descriptif…"></textarea>
              </div>

              <!-- Image + Alt -->
              <div>
                <!-- <label class="block text-xs font-medium text-slate-500 mb-1">Image URL</label> -->
                <ImagePicker v-model="selected.image_url" :use-library="true"
                  @open-library="() => { library.target = 'card'; library.show = true; }" />

                <p class="mt-1 text-[11px] text-slate-400">
                  {{ isEN ? 'Alt is required if an image is set' : 'Alt requis si une image est fournie' }}
                </p>
              </div>

              <div>
                <label class="block text-xs font-medium text-slate-500 mb-1">Alt</label>
                <input v-model="selected.alt"
                  class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                  placeholder="Texte alternatif" />
              </div>

              <!-- Icône -->
              <div class="sm:col-span-2">
                <!-- <label class="block text-xs font-medium text-slate-500 mb-1">Icône (token)</label> -->
                <!-- <IconPicker v-model="selected.icon_alt" :help="isEN
                  ? 'e.g., icon:fa-solid fa-cloud — shows a small badge on the card'
                  : 'Ex : icon:fa-solid fa-cloud — affiche une puce sur la carte'" /> -->
                <IconPicker v-model="selected.icon_alt" />

                <p class="mt-1 text-[11px] text-slate-400">
                  {{ isEN ? 'Displays a small icon badge on the card' : 'Affiche une puce d’icône sur la carte' }}
                </p>
              </div>
            </div>

            <!-- Détails -->
            <div v-else-if="ui.tab === 'details'" class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-slate-500 mb-1">Excerpt</label>
                <input v-model="detailForm.excerpt"
                  class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                  placeholder="Résumé court…" />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-medium text-slate-500">Body (Markdown)</label>
                  <div class="inline-flex rounded-full bg-slate-100 p-1">
                    <button @click="setMd('edit')" class="px-3 py-1.5 text-sm rounded-full"
                      :class="detailForm.md === 'edit' ? 'bg-white shadow' : ''">{{ isEN ? 'Edit' : 'Édition'
                      }}</button>
                    <button @click="setMd('preview')" class="px-3 py-1.5 text-sm rounded-full"
                      :class="detailForm.md === 'preview' ? 'bg-white shadow' : ''">{{ isEN ? 'Preview' : 'Aperçu'
                      }}</button>
                    <button @click="setMd('split')" class="px-3 py-1.5 text-sm rounded-full"
                      :class="detailForm.md === 'split' ? 'bg-white shadow' : ''">Split</button>
                  </div>
                </div>

                <div v-if="detailForm.md === 'edit'">
                  <textarea v-model="detailForm.body_md" rows="12"
                    class="w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                    placeholder="# Titre\n\nDu contenu en **Markdown**…"></textarea>
                </div>
                <div v-else-if="detailForm.md === 'preview'" class="prose prose-slate max-w-none border rounded-lg p-4"
                  v-html="detailForm.previewHtml"></div>
                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <textarea v-model="detailForm.body_md" rows="14"
                    class="w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:ring-2 focus:ring-brand-300 focus:border-brand-400"></textarea>
                  <div class="prose prose-slate max-w-none border rounded-lg p-4" v-html="detailForm.previewHtml"></div>
                </div>
              </div>
            </div>

            <!-- Assets -->
            <div v-else-if="ui.tab === 'assets'" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-slate-500 mb-1">Hero image URL</label>
                <ImagePicker v-model="(detailForm || detail).hero_image_url" :use-library="true"
                  @open-library="() => { library.target = 'hero'; library.show = true; }" />
                <p class="mt-1 text-[11px] text-slate-400">
                  {{ isEN ? 'If empty, the card image will be used' : "Si vide, l’image de carte sera utilisée" }}
                </p>
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-slate-500 mb-2">Galerie</label>
                <div class="grid grid-cols-3 gap-3">
                  <div v-for="n in 4" :key="'gal-' + n"
                    class="aspect-[16/10] rounded-xl bg-slate-100 grid place-items-center text-slate-400">
                    <i class="fa-regular fa-image"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Structuré -->
            <div v-else-if="ui.tab === 'structured'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 class="font-semibold text-slate-900 mb-2">{{ isEN ? 'Key benefits' : 'Bénéfices clés' }}</h4>
                <div class="space-y-2">
                  <div v-for="(b, i) in detailForm.features" :key="'f-' + i" class="flex items-center gap-2">
                    <span
                      class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                      <i class="fa-solid fa-check"></i>
                    </span>
                    <input v-model="detailForm.features[i]"
                      class="flex-1 rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                      :placeholder="isEN ? 'e.g., Faster time-to-market' : 'Ex : Réduction du time-to-market'" />
                    <button @click="removeFeature(i)"
                      class="h-9 w-9 grid place-items-center rounded-lg border hover:bg-slate-50" title="Retirer">
                      <i class="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                  <button @click="addFeature" class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add benefit' : 'Ajouter un bénéfice' }}
                  </button>
                </div>
              </div>

              <div>
                <h4 class="font-semibold text-slate-900 mb-2">FAQ</h4>
                <div class="space-y-2">
                  <div v-for="(qa, i) in detailForm.faq" :key="'q-' + i" class="rounded-lg border p-3">
                    <input v-model="detailForm.faq[i].q"
                      class="w-full rounded-lg border px-3 py-2 mb-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                      :placeholder="isEN ? 'Question…' : 'Question…'" />
                    <textarea v-model="detailForm.faq[i].a" rows="2"
                      class="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
                      :placeholder="isEN ? 'Answer…' : 'Réponse…'"></textarea>
                  </div>
                  <button @click="addFaq" class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add QA' : 'Ajouter une QA' }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Tags & Relations -->
            <div v-else-if="ui.tab === 'tags'" class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-slate-500 mb-1">Tags</label>
                <div class="flex gap-2 mt-2">
                  <input v-model="detailForm.newTag" class="rounded-lg border px-3 py-2 text-sm"
                    :placeholder="isEN ? 'Add a tag…' : 'Ajouter un tag…'">
                  <button @click="addTag" class="rounded-full px-3 py-2 text-sm bg-ink-100 hover:bg-ink-200">
                    <i class="fa-solid fa-plus"></i> {{ isEN ? 'Add tag' : 'Ajouter un tag' }}
                  </button>
                </div>
                <div class="flex flex-wrap gap-2 mt-3">
                  <span v-for="(t, i) in detailForm.tags" :key="'tag-' + t + i"
                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] bg-slate-100">
                    #{{ t }}
                    <i class="fa-solid fa-xmark cursor-pointer opacity-60" @click="removeTag(i)"></i>
                  </span>
                </div>
              </div>
            </div>

            <!-- Audit (read-only d’après back) -->
            <div v-else-if="ui.tab === 'audit'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div class="rounded-xl border p-3">
                <div class="text-slate-500">{{ isEN ? 'Created' : 'Créé le' }}</div>
                <div class="font-medium">{{ formatDate(detailMeta.created_at) }}</div>
              </div>
              <div class="rounded-xl border p-3">
                <div class="text-slate-500">{{ isEN ? 'Updated' : 'Mis à jour' }}</div>
                <div class="font-medium">{{ formatDate(detailMeta.updated_at) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Command bar -->
        <div class="sticky bottom-4 mt-6 pr-4 flex flex-col sm:flex-row gap-3 items-end sm:items-center sm:justify-end">

          <!-- <div class="text-[12px] text-slate-500">
            <span class="mr-2">slug:</span>
            <code class="bg-slate-100 px-2 py-0.5 rounded">{{ selected.slug || '—' }}</code>
            <span class="mx-2">•</span>
            <span class="mr-1">URL:</span>
            <code class="bg-slate-100 px-2 py-0.5 rounded">/{{ state.lang }}/services/{{ selected.slug || '' }}</code>
          </div> -->

          <div class="rounded-full bg-white/90 backdrop-blur border shadow-lg px-2 py-2 flex gap-2">
            <button @click="validateSelected"
              class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-white border hover:bg-slate-50">
              <i class="fa-regular fa-rectangle-list"></i> {{ isEN ? 'Validate' : 'Valider' }}
            </button>
            <button @click="onSave" :disabled="saving"
              class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50">
              <i class="fa-solid fa-floppy-disk"></i> {{ isEN ? 'Save' : 'Sauvegarder' }}
            </button>
          </div>
        </div>
      </section>

      <!-- Inspector -->
      <aside class="col-span-12 lg:col-span-3" v-if="selected">
        <div class="space-y-6">
          <!-- Visibilité / statut -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">{{ isEN ? 'Visibility' : 'Visibilité' }}</h3>
              <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1"
                :class="selected.status === 'draft' ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'">
                <i :class="selected.status === 'draft' ? 'fa-regular fa-file-lines' : 'fa-solid fa-check'"></i>
                {{ selected.status }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button @click="setStatus('draft')" class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">{{ isEN ?
                'Draft' : 'Brouillon' }}</button>
              <button @click="setStatus('published')" class="flex-1 rounded-lg border px-3 py-2 hover:bg-slate-50">{{
                isEN ? 'Published' : 'Publié' }}</button>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">Slug</label>
              <input v-model="selected.slug" class="w-full rounded-lg border px-3 py-2" />
              <p class="mt-1 text-[11px] text-slate-500">{{ isEN ? 'Auto from title (editable).' : 'Auto depuis le titre (modifiable).' }}</p>
            </div>

            <div class="mt-3">
              <label class="text-xs font-medium text-slate-500">{{ isEN ? 'Public URL' : 'URL publique' }}</label>
              <div class="flex gap-2">
                <input class="flex-1 rounded-lg border px-3 py-2"
                  :value="`/${state.lang}/services/${selected.slug || ''}`" readonly />
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50" @click="copyPublicUrl"><i
                    class="fa-regular fa-copy"></i></button>
                <button class="rounded-lg border px-3 py-2 hover:bg-slate-50" @click="openPublicUrl"><i
                    class="fa-regular fa-arrow-up-right-from-square"></i></button>
              </div>
            </div>
          </div>

          <!-- Popularité -->

<section class="rounded-2xl border bg-white shadow-sm p-4 mt-6">
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-3">
      <span class="inline-grid h-8 w-12 place-items-center rounded-xl  bg-amber-50 text-amber-700 ring-1 ring-amber-100">
        <i class="fa-solid fa-star"></i>
      </span>
      <div class="min-w-0">
        <h3 class="text-base font-semibold text-slate-900">
          {{ isEN ? 'Popularity' : 'Popularité' }}
        </h3>
        <p class="text-[12px] text-slate-500">
          {{ isEN ? 'Highlight and rank featured services.' : 'Mettre en avant et ordonner les services.' }}
        </p>
      </div>
    </div>

    <!-- Toggle pill -->
    <button
      type="button"
      @click="togglePopular"
      class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium border transition
             hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      :class="Number(selected?.is_popular) === 1
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-slate-200 bg-white text-slate-700'"
      :aria-pressed="Number(selected?.is_popular) === 1"
    >
      <i :class="Number(selected?.is_popular) === 1 ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
      {{ Number(selected?.is_popular) === 1 ? (isEN ? 'Popular' : 'Populaire') : (isEN ? 'Mark as popular' : 'Marquer populaire') }}
    </button>
  </div>

  <div class="mt-4 grid grid-cols-1 gap-3">
    <!-- Rang + stepper -->
    <div class="flex items-center gap-3">
      <label class="block text-xs font-medium text-slate-500">
        {{ isEN ? 'Rank' : 'Rang' }}
      </label>

      <div class="inline-flex items-center rounded-xl border bg-white overflow-hidden">
        <button
          type="button"
          class="h-9 w-9 grid place-items-center text-slate-500 hover:bg-slate-50 disabled:opacity-40"
          @click="adjustPopularRank(-1)"
          :disabled="!selected?.popular_rank || selected.popular_rank <= 1"
          aria-label="Decrease rank"
        >
          <i class="fa-solid fa-minus"></i>
        </button>

        <input
          type="number"
          min="1"
          step="1"
          :placeholder="isEN ? '— (none)' : '— (aucun)'"
          v-model.number="selected.popular_rank"
          @change="commitPopularRank"
          class="w-20 text-center border-x px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
        />

        <button
          type="button"
          class="h-9 w-9 grid place-items-center text-slate-500 hover:bg-slate-50"
          @click="adjustPopularRank(1)"
          aria-label="Increase rank"
        >
          <i class="fa-solid fa-plus"></i>
        </button>
      </div>

      <!-- État -->
      <!-- <div class="ml-auto">
        <span v-if="Number(selected?.is_popular) === 1"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] bg-amber-50 text-amber-700 ring-1 ring-amber-200">
          <i class="fa-solid fa-star"></i>
          {{ isEN ? 'Shown as popular' : 'Affiché comme populaire' }}
        </span>
        <span v-else
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] bg-slate-100 text-slate-700 ring-1 ring-slate-200">
          <i class="fa-regular fa-star"></i>
          {{ isEN ? 'Not popular' : 'Non populaire' }}
        </span>
      </div> -->
    </div>

    <!-- Presets / Clear -->
    <div class="flex items-center gap-2">
      <button type="button" class="rounded-full px-3 py-1.5 text-[12px] border hover:bg-slate-50"
              @click="setPopularPreset(1)">#1</button>
      <button type="button" class="rounded-full px-3 py-1.5 text-[12px] border hover:bg-slate-50"
              @click="setPopularPreset(2)">#2</button>
      <button type="button" class="rounded-full px-3 py-1.5 text-[12px] border hover:bg-slate-50"
              @click="setPopularPreset(3)">#3</button>

      <button type="button" @click="clearPopularRank"
              class="ml-1 rounded-full px-3 py-1.5 text-[12px] border hover:bg-slate-50">
        {{ isEN ? 'Clear' : 'Retirer' }}
      </button>

      
    </div>
  </div>
</section>



          <!-- i18n & duplication -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-slate-900">i18n</h3>
              <!-- <span class="text-[11px] text-slate-500">service_key:
                <code>{{ selected.service_key || '—' }}</code></span> -->
            </div>

            <div class="space-y-3 text-sm">
              <div class="flex items-center justify-between">
                <span>{{ isEN ? 'FR version' : 'Version FR' }}</span>

                <!-- Adjacent if/else chain -->
                <span v-if="linkStatusLoading" class="text-slate-400">
                  {{ isEN ? 'Checking…' : 'Vérification…' }}
                </span>
                <span v-else-if="serviceKeyStatus(selected) === 'linked'" class="text-emerald-600">
                  <i class="fa-solid fa-link mr-1"></i> {{ isEN ? 'Linked' : 'Lié' }}
                </span>
                <span v-else class="text-amber-600">
                  <i class="fa-solid fa-unlink mr-1"></i> {{ isEN ? 'Unlinked' : 'Non lié' }}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span>{{ isEN ? 'EN version' : 'Version EN' }}</span>
                <button @click="openConfirm('dupOne')" class="text-brand-700 hover:text-brand-800">
                  <i class="fa-solid fa-language mr-1"></i> {{ isEN ? ('Duplicate to ' + otherLang.toUpperCase()) :
                    ('Dupliquer vers ' + otherLang.toUpperCase()) }}
                </button>
              </div>

              <div class="pt-2 border-t">
                <button @click="openConfirm('dupAll')" class="w-full rounded-lg border px-3 py-2 hover:bg-slate-50">
                  <i class="fa-solid fa-language mr-1"></i>
                  {{ isEN ? ('Duplicate ALL to ' + otherLang.toUpperCase()) : ('Tout dupliquer vers ' +
                    otherLang.toUpperCase()) }}
                </button>
                <label class="mt-2 inline-flex items-center gap-2 text-[11px] text-ink-600 select-none">
                  <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300"
                    @change="persistDupAsk" />
                  {{ isEN ? 'Don’t ask again' : 'Ne plus demander' }}
                </label>
              </div>
            </div>
          </div>

          <!-- Actions rapides -->
          <div class="rounded-2xl border bg-white shadow-sm p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold text-slate-900">
                {{ isEN ? 'Quick actions' : 'Actions' }}
              </h3>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <button type="button" @click="reload"
                class="group relative flex items-center gap-3 rounded-xl border p-3 text-left transition hover:-translate-y-[1px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 border-slate-200 bg-white">
                <span
                  class="grid h-6 w-6 place-items-center rounded-lg bg-slate-50 text-slate-700 ring-1 ring-slate-200">
                  <i class="fa-solid fa-arrows-rotate"></i>
                </span>
                <span class="block font-medium text-slate-900">{{ isEN ? 'Refresh' : 'Actualiser' }}</span>
              </button>

              <button type="button" @click="duplicateLocal"
                class="group relative flex items-center gap-3 rounded-xl border p-3 pr-5 text-left transition hover:-translate-y-[1px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 border-brand-100 bg-white">
                <span
                  class="grid h-6 w-6 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-200">
                  <i class="fa-regular fa-clone"></i>
                </span>
                <span class="block font-medium text-slate-900">{{ isEN ? 'Duplicate' : 'Dupliquer' }}</span>
              </button>

              <button type="button" @click="openConfirm('delete')"
                class="group relative flex items-center gap-3 rounded-xl border p-3 text-left transition hover:-translate-y-[1px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 border-red-100 bg-white">
                <span class="grid h-6 w-6 place-items-center rounded-lg bg-red-50 text-red-700 ring-1 ring-red-200">
                  <i class="fa-regular fa-trash-can"></i>
                </span>
                <span class="block font-medium text-slate-900">{{ isEN ? 'Delete' : 'Supprimer' }}</span>
              </button>

              <button type="button" @click="share"
                class="group relative flex items-center gap-3 rounded-xl border p-3 text-center transition hover:-translate-y-[1px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 border-indigo-100 bg-white">
                <span
                  class="grid h-6 w-6 place-items-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">
                  <i class="fa-solid fa-share-nodes"></i>
                </span>
                <span class="block font-medium text-slate-900">{{ isEN ? 'Share' : 'Partager' }}</span>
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
              <li>Images carte via ContenuImage (si API dispo).</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>

    <!-- Modaux de confirmation -->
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
          <label v-if="confirm.kind === 'dupAll'"
            class="mt-3 inline-flex items-center gap-2 text-[12px] text-ink-600 select-none">
            <input type="checkbox" v-model="prefs.skipConfirmDup" class="rounded border-ink-300" />
            {{ isEN ? 'Don’t ask again for duplication' : 'Ne plus demander pour la duplication' }}
          </label>
        </div>
        <div class="px-5 pb-5 flex items-center justify-end gap-2">
          <button @click="closeConfirm" class="rounded-full px-4 py-2 text-sm bg-ink-100 hover:bg-ink-200">{{ isEN ?
            'Cancel' : 'Annuler' }}</button>
          <button @click="confirmProceed" class="rounded-full px-4 py-2 text-sm text-white"
            :class="confirm.kind === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'">
            <i :class="confirm.kind === 'delete' ? 'fa-solid fa-trash-can mr-1' : 'fa-solid fa-language mr-1'"></i>
            {{ confirmActionLabel }}
          </button>
        </div>
      </div>
    </div>
  </div>
  <FileLibraryModal :show="library.show" :multiple="false" :returnPathOnly="false" @close="library.show = false"
    @picked="onPickFromLibrary" />

</template>

<script>
import http from "@/api/http";
import { useToast } from "vue-toastification";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";
import FileLibraryModal from "@/components/Admin_Component/Shared/ui/FileLibraryModal.vue";
import IconPicker from "@/components/Admin_Component/Shared/ui/IconPicker.vue";

let markedRef = null;

export default {
  name: "ServiceManagementView",
  components: { ImagePicker, FileLibraryModal, IconPicker },
  data() {
    return {
      toast: null,
      saving: false,

      state: { lang: 'fr', pageCode: 'home', pageId: null },
      ui: { search: '', onlyDraft: false, onlyPublished: false, includeDraft: true, tab: 'card' },

      tabs: [
        { key: 'card', label: 'Carte', icon: 'fa-regular fa-id-card' },
        { key: 'details', label: 'Détails', icon: 'fa-solid fa-paragraph' },
        { key: 'assets', label: 'Assets', icon: 'fa-regular fa-image' },
        { key: 'structured', label: 'Structuré', icon: 'fa-solid fa-table-list' },
        { key: 'tags', label: 'Tags & Relations', icon: 'fa-solid fa-tags' },
        { key: 'audit', label: 'Audit', icon: 'fa-regular fa-clock' },
      ],

      sectionTitle: null,        // { id, titre, description }
      services: [],              // liste
      selected: null,            // élément courant (référence dans services)

      // Détail (service_detail)
      detailForm: {
        excerpt: '',
        body_md: '',
        hero_image_url: '',
        features: [],
        faq: [],
        tags: [],
        newTag: '',
        md: 'split',
        previewHtml: '',
      },
      detailMeta: { created_at: null, updated_at: null },

      // i18n link map
      linkedKeys: new Set(),
      linkStatusLoading: false,

      prefs: { skipConfirmDup: JSON.parse(localStorage.getItem("svc_dup_skip") || "false") },

      confirm: { kind: null, payload: null },

      library: { show: false, target: null },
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
        .filter(s => !q || s.titre?.toLowerCase().includes(q) || s.slug?.includes(q))
    },
    confirmTitle() {
      if (this.confirm.kind === 'delete') return this.isEN ? 'Delete this service?' : 'Supprimer ce service ?'
      if (this.confirm.kind === 'dupOne') return this.isEN ? ('Duplicate to ' + this.otherLang.toUpperCase() + '?') : ('Dupliquer vers ' + this.otherLang.toUpperCase() + ' ?')
      if (this.confirm.kind === 'dupAll') return this.isEN ? ('Duplicate ALL to ' + this.otherLang.toUpperCase() + '?') : ('Tout dupliquer vers ' + this.otherLang.toUpperCase() + ' ?')
      return ''
    },
    confirmMessage() {
      if (this.confirm.kind === 'delete') return this.isEN ? 'This action cannot be undone.' : 'Cette action est irréversible.'
      if (this.confirm.kind === 'dupOne') return this.isEN ? 'The service will be copied to the target language page.' : 'Le service sera copié vers la page de la langue cible.'
      if (this.confirm.kind === 'dupAll') return this.isEN ? 'Existing pairs on target will be skipped.' : 'Les services déjà présents côté cible seront ignorés.'
      return ''
    },
    confirmActionLabel() {
      if (this.confirm.kind === 'delete') return this.isEN ? 'Delete' : 'Supprimer'
      return this.isEN ? 'Duplicate' : 'Dupliquer'
    }
  },
  watch: {
    'state.lang': {
      immediate: true,
      async handler() {
        await this.resolvePageId();
        await this.reload();
      }
    },
    'ui.includeDraft': {
      async handler() { await this.reload(); }
    },
    selected: {
      immediate: false,
      handler(val) {
        if (val) this.loadDetail(val).catch(() => { });
      }
    },
    'detailForm.body_md': {
      handler() { this.renderPreview() },
    },
  },
  async mounted() {
    this.toast = useToast?.();
    await this.ensureMarked();
  },
  methods: {
    /* ---------------- core load ---------------- */
    async resolvePageId() {
      const out = await fetchPageIdByCode(this.state.pageCode || 'home', this.state.lang || 'fr');
      this.state.pageId = Number(typeof out === 'number' ? out : (out?.page_id ?? out?.id ?? NaN));
    },
    async reload() {
      if (!Number.isFinite(this.state.pageId)) return;

      const { data } = await http.get('services', {
        params: { page_id: this.state.pageId, includeDraft: this.ui.includeDraft ? 1 : 0 }
      });

      this.sectionTitle = data?.serviceTitle || null;
      this.services = Array.isArray(data?.services) ? data.services.map(s => ({
        ...s,
        image_url: s.image_url || '',
        alt: s.alt || '',
        icon_alt: s.icon_alt || '',
        // ⬇️ nouveaux champs renvoyés par l’API
        is_popular: Number(s.is_popular || 0),
        popular_rank: s.popular_rank ?? null,
      })) : [];


      // sélectionner le premier si rien
      if (!this.selected && this.services.length) {
        this.selected = this.services[0];
      } else if (this.selected) {
        // re-synchroniser la référence sélectionnée
        const match = this.services.find(x => x.id === this.selected.id);
        this.selected = match || this.services[0] || null;
      }

      // i18n link map
      this.refreshLinkMap().catch(() => { });
    },

    /* ---------------- save (carte + slug) ---------------- */
    async onSave() {
      try {
        if (this.saving || !this.selected) return;

        // --- validations rapides côté front
        const title = (this.selected.titre || '').trim();
        if (!title) {
          this.toast?.error(this.isEN ? 'Title is required.' : 'Le titre est requis.');
          return;
        }
        const descr = this.selected.description || '';
        if (descr.length > 300) {
          this.toast?.error(this.isEN ? 'Description ≤ 300 chars.' : 'Description ≤ 300 caractères.');
          return;
        }
        if (!this.sectionTitle?.id) {
          this.toast?.error(this.isEN
            ? "Section title missing in DB (services_title)."
            : "Le titre de section est manquant en base (services_title).");
          return;
        }

        this.saving = true;

        // --- 1) Carte (titre/description/slug) : PUT /api/services
        const servicesListPayload = this.services.map(s => ({
          id: Number(s.id),
          titre: (s.titre || '').trim(),
          description: (s.description || '').trim(),
          slug: (s.slug || '').trim() || null,
          date_publication: s.date_publication || new Date().toISOString(),
        }));

        await http.put('services', {
          servicesTitle: {
            id: this.sectionTitle.id,
            titre: (this.sectionTitle.titre || '').trim(),
            description: (this.sectionTitle.description || '').trim(),
          },
          servicesList: servicesListPayload,
          page_id: this.state.pageId,
        });

        // --- 1bis) Image carte (best-effort)
        await this.upsertCardImage(this.selected).catch(() => { });

        // --- 2) DÉTAILS (excerpt, body_md, features, faq, tags, hero, status) : PUT /api/service-detail/:id
        await this.saveDetail(); // ⬅️ ⬅️ ⬅️  C’est ça qui manquait

        this.toast?.success(this.isEN ? 'Saved!' : 'Enregistré !');

        // --- 3) Recharger pour refléter slugs normalisés, etc.
        await this.reload();
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Save error' : 'Erreur à l’enregistrement'));
      } finally {
        this.saving = false;
      }
    }
    ,

    async upsertCardImage(s) {
      // tente PUT images/by-contenu/:id sinon POST images
      const payload = {
        contenu_id: s.id,
        image_url: (s.image_url || '').trim() || '',
        alt: (s.alt || '').trim() || null,
        icon_alt: (s.icon_alt || '').trim() || null,
      };
      try {
        await http.put(`images/by-contenu/${s.id}`, payload);
      } catch (e) {
        if (e?.response?.status === 404 || e?.response?.status === 501) {
          await http.post('images', payload);
        } else {
          throw e;
        }
      }
    },

    /* ---------------- detail (service_detail) ---------------- */
    async loadDetail(s) {
      try {
        if (!s?.slug || !this.state.pageId) return;

        const { data } = await http.get('service-detail/by-slug', {
          params: { slug: s.slug, page_id: this.state.pageId, includeDraft: 1 }
        });

        this.detailForm.excerpt = data?.excerpt || '';
        this.detailForm.body_md = data?.body_md || '';
        this.detailForm.hero_image_url = data?.hero_image_url || '';
        this.detailForm.features = Array.isArray(data?.features_json) ? data.features_json : [];
        this.detailForm.faq = Array.isArray(data?.faq_json) ? data.faq_json : [];
        this.detailForm.tags = Array.isArray(data?.tags_json) ? data.tags_json : [];
        this.detailForm.newTag = '';
        this.detailMeta.created_at = data?.created_at || null;
        this.detailMeta.updated_at = data?.updated_at || null;

        await this.renderPreview();
      } catch (e) {
        // si 404, on initialise un détail vierge
        this.detailForm = { ...this.detailForm, excerpt: '', body_md: '', hero_image_url: '', features: [], faq: [], tags: [], newTag: '' };
        this.detailMeta = { created_at: null, updated_at: null };
      }
    },

    async saveDetail(extra = {}) {
      if (!this.selected?.id) return;
      const payload = {
        excerpt: this.detailForm.excerpt || null,
        body_md: this.detailForm.body_md || null,
        features_json: this.detailForm.features,
        faq_json: this.detailForm.faq,
        tags_json: this.detailForm.tags,
        hero_image_url: (this.detailForm.hero_image_url || '').trim() || null,
        status: this.selected.status === 'draft' ? 'draft' : 'published',
        ...extra,
      };
      await http.put(`service-detail/${this.selected.id}`, payload);
    }
    ,

    /* ---------------- status ---------------- */
    async setStatus(next) {
      if (!this.selected) return;
      try {
        this.selected.status = next; // feedback immédiat
        await this.saveDetail({ status: next });
        this.toast?.success(this.isEN ? 'Status updated' : 'Statut mis à jour');
        // recharger la liste pour refléter le filtrage draft/published
        await this.reload();
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Status update failed' : 'Échec mise à jour statut'));
      }
    },

    publishSelected() { this.setStatus('published'); },
    previewSelected() {
      if (!this.selected?.slug) return;
      const url = `/${this.state.lang}/services/${this.selected.slug}?preview=1`;
      window.open(url, '_blank');
    },

    /* ---------------- UI helpers ---------------- */
    setMd(mode) { this.detailForm.md = mode; this.$nextTick(() => this.renderPreview()); },
    addFeature() { this.detailForm.features = [...this.detailForm.features, ""]; },
    removeFeature(i) { this.detailForm.features.splice(i, 1); this.detailForm.features = [...this.detailForm.features]; },
    addFaq() { this.detailForm.faq = [...this.detailForm.faq, { q: "", a: "" }]; },
    removeFaq(i) { this.detailForm.faq.splice(i, 1); this.detailForm.faq = [...this.detailForm.faq]; },
    addTag() {
      const t = (this.detailForm.newTag || '').trim();
      if (!t) return;
      if (!this.detailForm.tags.includes(t)) this.detailForm.tags = [...this.detailForm.tags, t];
      this.detailForm.newTag = '';
    },
    removeTag(i) { this.detailForm.tags.splice(i, 1); this.detailForm.tags = [...this.detailForm.tags]; },

    formatDate(iso) {
      if (!iso) return '—';
      try {
        const d = new Date(iso);
        return new Intl.DateTimeFormat(this.isEN ? "en-CA" : "fr-CA", { year: "numeric", month: "short", day: "2-digit" }).format(d);
      } catch { return '—'; }
    },

    /* ---------------- selection & actions ---------------- */
    selectService(s) { this.selected = s; }, // le watcher charge le détail

    async createNewService() {
      try {
        if (!this.state.pageId) return;
        const titre = this.isEN ? 'New service' : 'Nouveau service';
        const { data } = await http.post('services', {
          titre, description: '', page_id: this.state.pageId
        });
        // injecter et sélectionner
        const row = {
          ...data,
          status: 'draft',
          image_url: '', alt: '', icon_alt: '',
          is_popular: 0, popular_rank: null, // ⬅️
        };

        this.services = [row, ...this.services];
        this.selected = row;
        this.toast?.success(this.isEN ? 'Created' : 'Créé');
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Create failed' : 'Échec création'));
      }
    },

    async duplicateLocal() {
      try {
        if (!this.selected?.id || !this.state.pageId) return;
        const { data } = await http.post('services', {
          titre: `${this.selected.titre || 'Service'} (copy)`,
          description: this.selected.description || '',
          page_id: this.state.pageId,
          slug: `${(this.selected.slug || 'service')}-copy`,
          service_key: this.selected.service_key || null, // facultatif
        });
        const row = { ...data, status: 'draft', image_url: '', alt: '', icon_alt: '' };
        this.services.splice(this.services.findIndex(x => x.id === this.selected.id) + 1, 0, row);
        this.selected = row;
        this.toast?.success(this.isEN ? 'Duplicated' : 'Dupliqué');
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Duplication failed' : 'Échec duplication'));
      }
    },

    openConfirm(kind, payload = null) {
      if ((kind === 'dupAll' || kind === 'dupOne') && this.prefs.skipConfirmDup) {
        // exécuter direct
        if (kind === 'dupOne') this.duplicateToOtherLang().catch(() => { });
        if (kind === 'dupAll') this.duplicateAllToOtherLang().catch(() => { });
        return;
      }
      this.confirm = { kind, payload };
    },
    closeConfirm() { this.confirm = { kind: null, payload: null }; },
    async confirmProceed() {
      const k = this.confirm.kind;
      this.closeConfirm();
      if (k === 'delete') return this.deleteSelected();
      if (k === 'dupOne') return this.duplicateToOtherLang();
      if (k === 'dupAll') return this.duplicateAllToOtherLang();
    },

    async deleteSelected() {
      try {
        if (!this.selected?.id) return;
        await http.delete(`services/${this.selected.id}`, { params: { page_id: this.state.pageId } });
        const idx = this.services.findIndex(x => x.id === this.selected.id);
        if (idx >= 0) this.services.splice(idx, 1);
        this.selected = this.services[0] || null;
        this.toast?.success(this.isEN ? 'Deleted' : 'Supprimé');
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Delete failed' : 'Échec suppression'));
      }
    },

    async duplicateToOtherLang() {
      try {
        if (!this.selected?.id) return;
        const targetPid = await this.ensurePageIdForLang(this.otherLang);
        await http.post(`services/${this.selected.id}/duplicate`, { target_page_id: targetPid });
        this.toast?.success(this.isEN ? 'Duplicated to other language' : 'Dupliqué vers l’autre langue');
        await this.refreshLinkMap();
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Cross-language duplication failed' : 'Échec duplication inter-langue'));
      }
    },

    async duplicateAllToOtherLang() {
      try {
        const fromPid = this.state.pageId;
        const toPid = await this.ensurePageIdForLang(this.otherLang);
        let created = 0, skipped = 0, failed = 0;

        for (const s of this.services) {
          if (!s?.id || !s?.slug) { skipped++; continue; }

          // vérifier si paire existe déjà
          try {
            const { data: res } = await http.get('service-detail/resolve-slug', {
              params: { source_page_id: fromPid, target_page_id: toPid, slug: s.slug }
            });
            if (res?.found) { skipped++; continue; }
          } catch { /* ignore */ }

          try {
            await http.post(`services/${s.id}/duplicate`, { target_page_id: toPid });
            created++;
          } catch { failed++; }
        }

        const msg = this.isEN
          ? `Done: ${created} created, ${skipped} skipped, ${failed} failed.`
          : `Terminé : ${created} créé(s), ${skipped} ignoré(s), ${failed} échec(s).`;
        if (failed) this.toast?.error(msg); else this.toast?.success(msg);

        await this.refreshLinkMap();
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Duplication error' : 'Erreur duplication'));
      }
    },

    persistDupAsk() { localStorage.setItem("svc_dup_skip", JSON.stringify(this.prefs.skipConfirmDup)); },

    copyPublicUrl() {
      if (!this.selected?.slug) return;
      const url = `/${this.state.lang}/services/${this.selected.slug}`;
      navigator.clipboard?.writeText?.(url);
      this.toast?.success(this.isEN ? 'Copied!' : 'Copié !');
    },
    openPublicUrl() {
      if (!this.selected?.slug) return;
      const url = `/${this.state.lang}/services/${this.selected.slug}`;
      window.open(url, '_blank');
    },

    validateSelected() {
      // simple validation locale (ex: titres requis)
      const errors = [];
      if (!(this.selected?.titre || '').trim()) errors.push(this.isEN ? 'Title is required' : 'Titre requis');
      if ((this.selected?.description || '').length > 300) errors.push(this.isEN ? 'Description ≤ 300 chars' : 'Description ≤ 300 caractères');
      if (errors.length) this.toast?.error(errors.join(' · ')); else this.toast?.success(this.isEN ? 'Looks good' : 'Ça a l’air bon');
    },

    /* ---------------- i18n link map ---------------- */
    async ensurePageIdForLang(lang) {
      const out = await fetchPageIdByCode(this.state.pageCode || 'home', lang);
      const pid = Number(typeof out === 'number' ? out : (out?.page_id ?? out?.id ?? NaN));
      if (!Number.isFinite(pid)) throw new Error('page_id introuvable pour ' + lang);
      return pid;
    },
    async refreshLinkMap() {
      try {
        this.linkStatusLoading = true;
        const targetPid = await this.ensurePageIdForLang(this.otherLang);
        const { data } = await http.get('services', { params: { page_id: targetPid, includeDraft: 1 } });
        const set = new Set();
        for (const s of (data?.services || [])) if (s?.service_key) set.add(s.service_key);
        this.linkedKeys = set;
      } finally {
        this.linkStatusLoading = false;
      }
    },
    serviceKeyStatus(s) {
      const key = s?.service_key;
      if (!key) return 'missing';
      return this.linkedKeys.has(key) ? 'linked' : 'unlinked';
    },

    /* ---------------- markdown preview ---------------- */
    async ensureMarked() {
      if (!markedRef) {
        const mod = await import('marked');
        markedRef = mod.marked || mod.default || mod;
        markedRef.setOptions({ headerIds: true, mangle: false });
      }
    },
    async renderPreview() {
      await this.ensureMarked();
      this.detailForm.previewHtml = markedRef.parse(this.detailForm.body_md || '');
    },

    onPickFromLibrary(valueOrArray) {
      const value = Array.isArray(valueOrArray) ? valueOrArray[0] : valueOrArray;
      const url = typeof value === 'string' ? value : (value?.url || value?.path || '');
      if (!url) { this.library.show = false; this.library.target = null; return; }
      if (this.library.target === 'card' && this.selected) {
        this.selected.image_url = url;
      } else if (this.library.target === 'hero') {
        // 👇 si ton état de détails s'appelle encore "detail", remplace "detailForm" par "detail"
        (this.detailForm || this.detail).hero_image_url = url;
      }
      this.library.show = false;
      this.library.target = null;
    },


    /* ---------------- share (placeholder) ---------------- */
    share() {
      if (!this.selected?.slug) return;
      const url = `${location.origin}/${this.state.lang}/services/${this.selected.slug}`;
      if (navigator.share) {
        navigator.share({ title: this.selected.titre || 'Service', url }).catch(() => { });
      } else {
        navigator.clipboard?.writeText?.(url);
        this.toast?.success(this.isEN ? 'Link copied' : 'Lien copié');
      }
    },

    /* -------- Popularité (PUT /services/:id/popularity) -------- */
    async setPopularity(payload = {}) {
      if (!this.selected?.id) return;
      const body = { page_id: this.state.pageId, ...payload };
      await http.put(`services/${this.selected.id}/popularity`, body);
    },

    async togglePopular() {
      if (!this.selected) return;
      const next = Number(this.selected.is_popular) === 1 ? 0 : 1;
      // feedback immédiat
      this.selected.is_popular = next;
      try {
        await this.setPopularity({ is_popular: next });
        this.toast?.success(this.isEN ? 'Updated' : 'Mis à jour');
      } catch (e) {
        // revert
        this.selected.is_popular = next ? 0 : 1;
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Update failed' : 'Échec mise à jour'));
      }
    },

    async commitPopularRank() {
      if (!this.selected) return;
      let val = this.selected.popular_rank;
      if (!Number.isFinite(val) || val <= 0) {
        // interpréter comme NULL (pas de rang)
        this.selected.popular_rank = null;
        try {
          await this.setPopularity({ popular_rank: null });
          this.toast?.success(this.isEN ? 'Rank cleared' : 'Rang retiré');
        } catch (e) {
          this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Update failed' : 'Échec mise à jour'));
        }
        return;
      }
      // clamp de sécurité côté front
      val = Math.max(1, Math.min(32767, Math.round(val)));
      this.selected.popular_rank = val;
      try {
        await this.setPopularity({ popular_rank: val });
        this.toast?.success(this.isEN ? 'Rank updated' : 'Rang mis à jour');
      } catch (e) {
        this.toast?.error(e?.response?.data?.message || e?.message || (this.isEN ? 'Update failed' : 'Échec mise à jour'));
      }
    },

    clearPopularRank() {
      this.selected.popular_rank = null;
      this.commitPopularRank();
    },
    adjustPopularRank(delta) {
  if (!this.selected) return;
  const cur = Number(this.selected.popular_rank) || 1;
  let next = cur + Number(delta || 0);
  if (next < 1) next = 1;
  this.selected.popular_rank = next;
  this.$nextTick(() => this.commitPopularRank());
},
setPopularPreset(n) {
  if (!this.selected) return;
  this.selected.popular_rank = Number(n);
  this.$nextTick(() => this.commitPopularRank());
},


  }
}
</script>

<style scoped>
.bg-brand-50 {
  background-color: #eef2ff;
}

/* indigo-50 */
.text-brand-600 {
  color: #4f46e5;
}

/* indigo-600 */
.ring-brand-100 {
  --tw-ring-color: #e0e7ff;
}

.bg-ink-100 {
  background: #f1f5f9;
}

/* slate-100 */
.bg-ink-200 {
  background: #e2e8f0;
}

/* slate-200 */
</style>
