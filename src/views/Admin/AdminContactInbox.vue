<template>
  <section class="min-h-[100dvh] lg:h-[calc(100dvh-120px)] px-3 sm:px-6 py-4">
    <div class="h-full min-h-0 rounded-3xl overflow-visible grid grid-cols-1 lg:grid-cols-[360px,1fr] xl:grid-cols-[420px,1fr] gap-4 lg:gap-5
             bg-gradient-to-br from-white via-white to-brand-50/40 border border-slate-200/70
             shadow-[0_10px_30px_-10px_rgba(0,0,0,.15)]
             dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 dark:border-slate-700 dark:shadow-none"
      aria-label="Boîte de réception des messages">
      <!-- SIDEBAR (Left) -->
      <aside class="relative flex flex-col min-h-0 border-r border-transparent" aria-label="Panneau de navigation">

        <!-- Top bar (sticky) -->
        <div class="sticky top-0 z-20 p-3 sm:p-4 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/60
                 dark:bg-slate-900/80" role="region" aria-label="Actions et recherche">
          <div class="flex items-center gap-2">
            <!-- Toggle (mobile) -->
            <button class="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-2xl border border-slate-200/70 bg-white text-slate-600 hover:shadow-sm active:scale-[.98] transition
                     dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200" @click="sidebarOpen = !sidebarOpen"
              :aria-expanded="sidebarOpen" aria-label="Ouvrir/fermer la sidebar" type="button">
              <i :class="sidebarOpen ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
            </button>

            <!-- Search -->
            <div class="relative flex-1">
              <i
                class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"></i>
              <input ref="searchInput" v-model.trim="q" @input="onSearchInput" @keyup.enter="onSearch" type="text"
                placeholder="Rechercher (nom, email, sujet, message)…" aria-label="Rechercher dans les conversations"
                class="w-full pl-9 pr-10 py-2.5 rounded-2xl border border-slate-200/70 bg-white
                       focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300
                       shadow-[0_1px_0_rgba(0,0,0,.03)] transition
                       dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-400" />
              <button v-if="q" @click="clearSearch" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition
                       dark:text-slate-300 dark:hover:bg-slate-700" title="Effacer la recherche"
                aria-label="Effacer la recherche" type="button">
                <i class="fas fa-xmark"></i>
              </button>
            </div>

            <button @click="refreshList" class="hidden sm:inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              :disabled="loadingList" title="Rafraîchir" type="button">
              <i :class="loadingList ? 'fas fa-spinner animate-spin' : 'fas fa-rotate-right'"></i>
            </button>
          </div>

          <!-- Quick filters + Saved searches -->
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <!-- Avec PJ -->
            <!-- <button class="h-7 px-3 rounded-full text-[11px] font-medium border transition-all
         dark:text-slate-300 dark:border-slate-700 flex items-center gap-1" :class="hasToken('has:attachment')
          ? 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100 dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30'
          : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'"
              :aria-pressed="hasToken('has:attachment')" @click="toggleToken('has:attachment')" type="button">
              <i class="fas fa-paperclip"></i>
              Avec PJ
              <i v-if="hasToken('has:attachment')" class="fas fa-check ml-1 text-brand-600"></i>
            </button> -->

            <!-- <div
              class="mx-2 h-5 w-px bg-gradient-to-b from-transparent via-slate-300 to-transparent dark:via-slate-700">
            </div> -->

            <!-- Saved searches -->
            <button class="h-7 px-3 rounded-full text-[11px] font-medium border transition-all
                     bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100
                     dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30" @click="saveCurrentSearch"
              :disabled="!q" type="button">
              <i class="fas fa-bookmark mr-1"></i> Enregistrer
            </button>
            <template v-for="(s, i) in savedSearches" :key="'sv-'+i">
              <span
                class="inline-flex items-center h-7 px-2.5 rounded-full text-[11px] bg-white border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                <button class="mr-1 underline" @click="applySaved(s)" type="button">{{ s }}</button>
                <button class="ml-1 opacity-70 hover:opacity-100" @click="removeSaved(i)" title="Supprimer"
                  type="button">
                  <i class="fas fa-times"></i>
                </button>
              </span>
            </template>
          </div>

          <!-- Fancy divider -->
          <div
            class="mt-3 h-px bg-gradient-to-r from-transparent via-brand-300/50 to-transparent rounded-full dark:via-brand-400/40">
          </div>

          <!-- Status chips -->
          <div class="pt-3 flex flex-wrap gap-2" role="tablist" aria-label="Filtres de statut">
            <button v-for="t in tabs" :key="t.key" @click="switchStatus(t.key)" class="h-8 px-3 rounded-full text-xs font-medium border transition-all focus:outline-none focus:ring-4 ring-brand-300/45
                     dark:text-slate-200 dark:border-slate-700"
              :class="status === t.key
                ? 'bg-brand-50 text-brand-700 border-brand-200 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_1px_2px_rgba(16,24,40,.06)] dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30'
                : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'" role="tab"
              :aria-selected="status === t.key ? 'true' : 'false'" type="button">
              <i :class="t.icon" class="mr-2"></i>{{ t.label }}
            </button>
          </div>
        </div>

        <!-- Bulk bar -->
        <div class="px-3 sm:px-4 py-2 text-sm text-slate-600 flex items-center justify-between bg-gradient-to-r from-white/0 via-white to-white/0 lg:sticky lg:top-[140px] z-10
                 dark:text-slate-300 dark:via-slate-900 dark:to-slate-900" role="region" aria-label="Actions groupées">
          <div>
            <span class="font-semibold text-slate-800 dark:text-slate-100">{{ selectedIds.length }}</span>
            sélection(s)
            <button class="ml-2 text-brand-700 hover:text-brand-800 underline underline-offset-2 disabled:opacity-40
                     dark:text-brand-300 dark:hover:text-brand-200" @click="selectedIds = []"
              :disabled="!selectedIds.length" type="button">
              Effacer
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              @click="bulkSetStatus(selectedIds, 'read')" :disabled="!selectedIds.length || loadingList" type="button">
              <i class="fas fa-envelope-open-text"></i> Marquer lu
            </button>

            <button class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              @click="bulkSetStatus(selectedIds, 'archived')" :disabled="!selectedIds.length || loadingList"
              type="button">
              <i class="fas fa-box-archive"></i> Archiver
            </button>

            <!-- NEW: bulk delete -->
            <button
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 active:scale-[.98] transition"
              @click.stop="askBulkDelete" :disabled="!selectedIds.length || loadingList" type="button">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>

        <!-- List -->
        <div ref="listScroll" class="relative flex-1 min-h-0 overflow-y-auto px-2 pb-2"
          :class="sidebarOpen ? 'block' : 'hidden lg:block'" role="region" aria-label="Liste des conversations">
          <!-- Scroll shadows -->
          <div
            class="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-slate-900/5 to-transparent dark:from-black/25">
          </div>
          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-slate-900/5 to-transparent dark:from-black/25">
          </div>

          <!-- Skeleton -->
          <ul v-if="loadingList" class="space-y-2 pt-2 animate-pulse" aria-live="polite" aria-busy="true">
            <li v-for="n in 6" :key="'sk' + n"
              class="rounded-2xl border border-slate-200/70 bg-white p-4 dark:bg-slate-800 dark:border-slate-700">
              <div class="h-4 w-1/2 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div class="h-3 w-3/4 bg-slate-200 dark:bg-slate-700 rounded mb-1"></div>
              <div class="h-3 w-2/3 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </li>
          </ul>

          <!-- Grouped list -->
          <div v-else class="pt-2 space-y-4">
            <template v-for="grp in groupedItems" :key="grp.key">
              <div v-if="grp.items.length" class="px-3 sm:px-4">
                <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {{ grp.label }}
                </div>
                <ul class="space-y-2">
                  <li v-for="it in grp.items" :key="it.id" class="group rounded-2xl border border-slate-200/70 bg-white hover:border-brand-200 hover:shadow-[0_8px_28px_-12px_rgba(16,24,40,.18)] transition cursor-pointer
                           dark:bg-slate-800 dark:border-slate-700 dark:hover:border-brand-400/30"
                    :class="current?.id === it.id ? 'ring-2 ring-brand-300/60 border-brand-200 bg-brand-50/40 dark:ring-brand-500/35 dark:bg-brand-400/10 dark:border-brand-400/30' : ''"
                    @click="openThread(it.id)" role="button" :aria-pressed="current?.id === it.id ? 'true' : 'false'"
                    :title="`Ouvrir le thread #${it.id}`">
                    <div class="px-3 sm:px-4 py-3">
                      <div class="flex items-start gap-3">
                        <input type="checkbox" class="mt-1 accent-brand-600 cursor-pointer" :value="it.id" @click.stop
                          v-model="selectedIds" :aria-label="`Sélectionner le thread ${it.sujet}`" />

                        <div class="min-w-0 flex-1">
                          <div class="flex items-center justify-between gap-2">
                            <div class="truncate font-semibold text-slate-900 dark:text-slate-100">
                              <span class="relative inline-flex items-center">
                                <span v-if="it.status === 'new'" class="w-2 h-2 rounded-full bg-brand-500 mr-2"></span>
                                {{ it.nom || 'Inconnu' }}
                              </span>
                              <span class="ml-1 text-slate-400">•</span>
                              <span class="text-slate-600 dark:text-slate-300">{{ it.email }}</span>
                            </div>
                            <div class="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                              {{ fmtDate(it.last_incoming_at || it.last_outgoing_at || it.created_at) }}
                            </div>
                          </div>

                          <div class="mt-0.5 truncate text-sm text-slate-800 dark:text-slate-200"
                            v-html="hl(it.sujet || '(sans sujet)')"></div>

                          <!-- preview + attachments badge -->
                          <div class="mt-1 flex items-center gap-2">
                            <div class="truncate text-xs text-slate-500 dark:text-slate-400 flex-1"
                              v-html="hl(it.message)"></div>
                            <span v-if="it.attachments_count && Number(it.attachments_count) > 0" class="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-2 py-[2px] text-[11px]
                                     dark:bg-slate-700 dark:text-slate-200" title="Pièces jointes dans le fil">
                              <i class="fas fa-paperclip"></i> {{ it.attachments_count }}
                            </span>
                          </div>

                          <div class="mt-2 flex items-center gap-1 flex-wrap">
                            <span class="inline-flex items-center rounded-full px-2 py-[2px] text-[11px]"
                              :class="badgeClass(it.status)">{{ it.status }}</span>
                            <span v-for="lab in it.labels || []" :key="lab" class="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2 py-[2px] text-[11px]
                                     dark:bg-slate-700 dark:text-slate-200">
                              <i class="fas fa-tag mr-1"></i>{{ lab }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="h-px bg-gradient-to-r from-transparent via-slate-200/70 to-transparent dark:via-slate-700/70">
                    </div>
                    <div
                      class="px-4 py-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span class="flex items-center gap-1"><i class="fas fa-message"></i> {{ it.message_count || 1 }}
                        msg</span>
                      <span class="flex items-center gap-1"><i class="fas fa-language"></i> {{ it.langue || 'fr'
                        }}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </template>

            <div v-if="!loadingList && !items.length" class="p-6 text-center text-slate-500 dark:text-slate-400"
              role="status">
              Aucun message.
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="px-3 sm:px-4 py-3 border-t border-transparent bg-white/70 dark:bg-slate-900/80" role="navigation"
          aria-label="Pagination">
          <div class="rounded-2xl bg-white/80 border border-slate-200/70 px-3 py-2 flex items-center justify-between text-sm text-slate-600 shadow-sm
                      dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
            <div>Page {{ page }} — {{ items.length }} affiché(s)</div>
            <div class="flex items-center gap-2">
              <button @click="prev" :disabled="page <= 1 || loadingList" class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                       dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                type="button">
                <i class="fas fa-arrow-left"></i> Précédent
              </button>
              <button @click="next" :disabled="loadingList" class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                       dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                type="button">
                Suivant <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- CONTENT (Right) -->
      <main class="flex flex-col min-h-0 min-w-0" aria-label="Détails du fil">
        <!-- Header thread -->
        <div
          class="sticky top-0 z-10 px-4 pr-6 py-4 border-b border-transparent bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/80"
          role="region" aria-label="En-tête du fil">
          <div class="flex items-center justify-between">
            <div class="min-w-0">
              <div class="inline-flex items-center gap-2 rounded-2xl px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200
                          dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30">
                <i class="fas fa-inbox"></i>
                <span class="truncate">{{ current?.sujet || 'Sélectionne un message' }}</span>
              </div>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 truncate">
                <span class="inline-flex items-center gap-2 font-medium dark:text-slate-100">
                  <span v-if="current"
                    class="inline-grid place-items-center w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-[11px] dark:bg-slate-700 dark:text-slate-100">
                    {{ initials(current?.nom || current?.email) }}
                  </span>
                  {{ current?.nom }}
                </span>
                <span class="text-slate-400"> — </span>
                <span>{{ current?.email }}</span>
              </p>
            </div>
            <div class="flex items-center gap-2">
              <!-- Shortcuts help -->
              <button
                class="inline-flex items-center justify-center w-10 h-10 rounded-xl border bg-white text-slate-700 hover:bg-slate-50 transition
                       border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-700"
                @click="showShortcuts = true" title="Raccourcis (?)." type="button">
                <i class="fas fa-keyboard"></i>
              </button>

              <!-- Dark mode toggle -->
              <button
                class="inline-flex items-center justify-center w-10 h-10 rounded-xl border bg-white text-slate-700 hover:bg-slate-50 transition
                       border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-700"
                @click="toggleDark" :title="isDark ? 'Mode clair' : 'Mode sombre'" type="button">
                <i :class="isDark ? 'fas fa-sun' : 'fas fa-moon'"></i>
              </button>

              <button class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 disabled:opacity-50 active:scale-[.98] transition
                       dark:text-brand-200 dark:bg-brand-400/15 dark:border-brand-400/30 dark:hover:bg-brand-400/25"
                :disabled="!current" @click="markStatus('handled')" title="Marquer traité" type="button">
                <i class="fas fa-clipboard-check"></i> Traité
              </button>
              <button
                class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 active:scale-[.98] transition"
                :disabled="!current" @click.stop="askDeleteThread" title="Supprimer le thread" type="button">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div
            class="mt-4 h-px bg-gradient-to-r from-transparent via-brand-300/50 to-transparent rounded-full dark:via-brand-400/40">
          </div>
        </div>

        <!-- Messages -->
        <div ref="threadScroll"
          class="relative flex-1 min-h-0 overflow-y-auto px-4 pr-6 py-4 space-y-4 overscroll-contain" role="region"
          aria-label="Messages de la conversation">
          <div
            class="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-slate-900/5 to-transparent dark:from-black/25">
          </div>
          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-slate-900/5 to-transparent dark:from-black/25">
          </div>

          <!-- Skeleton thread -->
          <div v-if="loadingThread" class="space-y-3" aria-live="polite" aria-busy="true">
            <div
              class="rounded-3xl border border-slate-200/70 bg-white p-4 dark:bg-slate-800 dark:border-slate-700 animate-pulse">
              <div class="h-4 w-1/3 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div class="h-3 w-2/3 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
            <div
              class="rounded-3xl border border-slate-200/70 bg-white p-4 dark:bg-slate-800 dark:border-slate-700 animate-pulse">
              <div class="h-3 w-1/2 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div class="h-3 w-3/4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          </div>

          <template v-else-if="thread">
            <div class="text-[11px] text-slate-500 dark:text-slate-400 text-center my-2" v-if="thread.replies?.length">
              — Timeline —
            </div>

            <!-- Inbox -->
            <article v-if="thread && thread.inbox"
              class="rounded-3xl border border-slate-200/70 bg-white shadow-sm p-4 dark:bg-slate-800 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <div class="text-sm text-slate-600 dark:text-slate-300">
                  <span class="font-medium dark:text-slate-100">{{ thread.inbox?.nom }}</span>
                  <span class="text-slate-400"> — </span>
                  <span>{{ thread.inbox?.email }}</span>
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ fmtDate(thread.inbox.created_at) }}</div>
              </div>
              <h4 class="mt-2 text-slate-900 dark:text-slate-100 font-semibold">
                {{ thread.inbox?.sujet || '(sans sujet)' }}
              </h4>
              <div class="mt-2 prose prose-sm max-w-none dark:prose-invert" v-html="renderEmail(thread.inbox)"></div>

              <!-- PJ du message d’origine -->
              <div v-if="thread?.inbox?.attachments?.length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip v-for="(a, i) in thread.inbox.attachments" :key="'inbox-a-' + i" :file="a"
                  :clickable="true" />
              </div>
            </article>

            <!-- Replies -->
            <article v-for="r in thread.replies" :key="r.id" :class="[
              'rounded-3xl p-4 shadow-sm',
              r.status === 'received'
                ? 'border border-slate-200/70 bg-white dark:bg-slate-800 dark:border-slate-700'
                : 'border border-brand-100 bg-brand-50/40 dark:border-brand-400/30 dark:bg-brand-400/10'
            ]">
              <div class="flex items-center justify-between text-sm">
                <div
                  :class="r.status === 'received' ? 'text-slate-700 dark:text-slate-200' : 'text-brand-800 dark:text-brand-200'">
                  <i
                    :class="r.status === 'received' ? 'fas fa-inbox mr-2 text-slate-500' : 'fas fa-paper-plane mr-2 text-brand-600'"></i>
                  {{ r.status === 'received' ? 'Message reçu' : 'Réponse envoyée' }}
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ fmtDate(r.created_at) }}</div>
              </div>

              <h5 class="mt-1 font-semibold text-slate-900 dark:text-slate-100">{{ r.subject }}</h5>
              <div class="mt-1 prose prose-sm max-w-none dark:prose-invert" v-html="renderEmail(r)"></div>

              <!-- PJ des réponses (out) et des messages reçus (in) -->
              <div v-if="r?.attachments?.length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip v-for="(a, i) in r.attachments" :key="'rep-a-' + r.id + '-' + i" :file="a"
                  :clickable="true" />
              </div>

              <div class="mt-3 flex items-center gap-2 text-[11px]">
                <span class="inline-flex items-center rounded-full px-2 py-[2px]" :class="r.status === 'sent'
                  ? 'bg-emerald-100 text-emerald-700'
                  : r.status === 'failed'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'">{{ r.status }}</span>
                <span v-if="r.last_error" class="text-rose-600">Erreur: {{ r.last_error }}</span>
              </div>
            </article>
          </template>

          <p v-else class="text-slate-500 dark:text-slate-400 text-sm">Choisis un message dans la liste pour afficher le
            fil.
          </p>
        </div>

        <!-- Composer -->
        <div class="relative border-t border-transparent px-4 pr-6 py-4 bg-white/80 dark:bg-slate-900/80" v-if="current"
          role="region" aria-label="Rédaction d’une réponse">
          <!-- Fine progress bar -->
          <div v-if="sending" class="absolute left-0 right-0 top-0 h-0.5" aria-hidden="true">
            <div class="h-full bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400"
              :style="{ width: progress + '%' }">
            </div>
          </div>

          <form @submit.prevent="sendReply" class="space-y-3">
            <div class="grid md:grid-cols-[1fr,240px] gap-3">
              <input v-model.trim="reply.subject" type="text" placeholder="Objet de la réponse"
                aria-label="Objet de la réponse" class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300 transition
                       dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" />

              <!-- Templates popover -->
              <div class="relative">
                <button type="button" class="w-full inline-flex items-center justify-between rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 transition
                         dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                  @click="templatesOpen = !templatesOpen" aria-haspopup="listbox"
                  :aria-expanded="templatesOpen ? 'true' : 'false'">
                  <span class="text-left text-sm">— Modèles —</span>
                  <i :class="templatesOpen ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
                </button>

                <div v-if="templatesOpen" class="absolute z-20 mt-2 w-[min(92vw,360px)] right-0 rounded-xl border border-slate-200 bg-white shadow-lg p-2
                         dark:bg-slate-800 dark:border-slate-700" role="listbox" aria-label="Modèles de réponse">
                  <button type="button"
                    class="w-full text-left rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-700"
                    @click="applyTemplate('ack')" role="option">
                    <div class="text-sm font-medium">Accusé de réception</div>
                    <div class="text-xs text-slate-500 line-clamp-2">Merci pour votre message. Nous revenons vers vous…
                    </div>
                  </button>
                  <button type="button"
                    class="w-full text-left rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-700"
                    @click="applyTemplate('meeting')" role="option">
                    <div class="text-sm font-medium">Proposer un call</div>
                    <div class="text-xs text-slate-500 line-clamp-2">Seriez-vous disponible pour un bref appel ?</div>
                  </button>
                </div>
              </div>
            </div>

            <textarea v-model.trim="reply.message" rows="5" placeholder="Ton message…" aria-label="Message" class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300 transition
                     dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"></textarea>

            <!-- Dropzone -->
            <div class="dropzone rounded-2xl border-2 border-dashed transition p-5 bg-white
                     dark:bg-slate-800 dark:border-slate-700" :class="dragActive ? 'dz-active' : 'dz-idle'"
              @dragenter.prevent="onDragEnter" @dragover.prevent="onDragOver" @dragleave.prevent="onDragLeave"
              @drop.prevent="onDrop" @click="openFileDialog" role="button" tabindex="0"
              @keydown.enter.prevent="openFileDialog" @keydown.space.prevent="openFileDialog"
              aria-label="Zone de dépôt des pièces jointes (cliquer pour sélectionner)"
              title="Glisser-déposer ou cliquer pour sélectionner des fichiers">
              <div class="flex items-start sm:items-center gap-3 text-slate-600 dark:text-slate-300">
                <i class="fas fa-paperclip text-slate-500 dark:text-slate-400 pt-0.5 sm:pt-0"></i>
                <div class="text-sm">
                  <div class="font-medium">
                    Glisse-dépose des fichiers ici, ou
                    <span class="text-brand-700 underline dark:text-brand-300">clique pour sélectionner</span>
                  </div>
                  <div class="text-xs text-slate-500 dark:text-slate-400">
                    Max {{ MAX_FILES }} fichiers • {{ prettyBytes(MAX_SIZE) }} chacun • Images/PDF/Office/ZIP
                  </div>
                </div>
              </div>
              <input ref="fileInput" type="file" class="hidden" multiple :accept="acceptMimes" @change="onFilePick" />
            </div>

            <!-- Attachments -->
            <div v-if="attachments.length" class="space-y-2">
              <div class="text-xs text-slate-500 dark:text-slate-400">
                Pièces jointes ({{ attachments.length }}/{{ MAX_FILES }})
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                <div v-for="(a, idx) in attachments" :key="a.uid" class="flex items-center gap-3 rounded-2xl border p-2 bg-white shadow-sm border-slate-200/80
                         dark:bg-slate-800 dark:border-slate-700">
                  <div
                    class="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                    <img v-if="a.previewUrl && isImage(a.mime || a.name)" :src="a.previewUrl"
                      class="w-full h-full object-cover" loading="lazy" />
                    <i v-else class="fas fa-file text-slate-500 dark:text-slate-300"></i>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{{ a.name }}</div>
                    <div class="text-xs text-slate-500 dark:text-slate-400">{{ prettyBytes(a.size) }}</div>

                    <div v-if="a.uploading" class="mt-1" aria-live="polite">
                      <div class="h-1.5 bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
                        <div class="h-1.5 bg-brand-600 rounded transition-all duration-200"
                          :style="{ width: (a.progress || 1) + '%' }"></div>
                      </div>
                      <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{{ Math.round(a.progress || 1)
                        }}%
                      </div>
                    </div>

                    <div v-if="a.error" class="mt-1 text-[11px] text-rose-600">Erreur: {{ a.error }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button v-if="a.uploading" type="button" class="text-amber-600 hover:text-amber-700"
                      @click="cancelUpload(idx)" title="Annuler l’upload">
                      <i class="fas fa-circle-xmark"></i>
                    </button>
                    <button type="button"
                      class="text-slate-500 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400"
                      @click="removeAttachment(idx)" title="Retirer la pièce jointe">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between">
              <div class="text-xs text-slate-500 dark:text-slate-400">
                Envoyé à <strong class="dark:text-slate-200">{{ current.email }}</strong>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:scale-[.98] transition
                         dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                  @click="resetComposer">
                  Annuler
                </button>
                <button type="submit"
                  class="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 active:scale-[.98] transition"
                  :disabled="sending || !canSend || hasUploading">
                  <i :class="sending ? 'fas fa-spinner animate-spin' : 'fas fa-paper-plane'"></i>
                  Envoyer
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>

    <!-- Shortcuts modal -->
    <div v-if="showShortcuts" class="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true"
      aria-label="Aide raccourcis clavier">
      <div class="absolute inset-0 bg-black/40" @click="showShortcuts = false"></div>
      <div
        class="relative w-full max-w-md rounded-2xl bg-white p-4 shadow-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
        <h3 class="text-lg font-semibold mb-2">Raccourcis clavier</h3>
        <ul class="text-sm space-y-1 text-slate-600 dark:text-slate-300">
          <li><kbd class="kbd">F</kbd> Focus recherche</li>
          <li><kbd class="kbd">J</kbd>/<kbd class="kbd">K</kbd> Suivant / Précédent</li>
          <li><kbd class="kbd">E</kbd> Archiver</li>
          <li><kbd class="kbd">U</kbd> Marquer lu</li>
          <li><kbd class="kbd">G</kbd> Répondre</li>
          <li><kbd class="kbd">?</kbd> Ouvrir cette aide</li>
        </ul>
        <div class="mt-3 text-right">
          <button class="px-3 py-1.5 rounded-lg border text-sm dark:border-slate-700" @click="showShortcuts = false"
            type="button">Fermer</button>
        </div>
      </div>
    </div>
    <!-- Confirm Delete Modal -->
    <div v-if="confirmDeleteOpen" class="fixed inset-0 z-50 grid place-items-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="cancelDelete"></div>

      <div role="dialog" aria-modal="true" aria-labelledby="confirm-delete-title"
        class="relative w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
        <h3 id="confirm-delete-title" class="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
          Confirmer la suppression
        </h3>

        <div class="text-sm text-slate-600 dark:text-slate-300 space-y-1">
          <p>Tu es sur le point de supprimer définitivement ce fil.</p>

          <div class="mt-2 rounded-xl border bg-white/70 p-3 dark:bg-slate-800 dark:border-slate-700">
            <div class="text-[13px] text-slate-500 dark:text-slate-400">Objet</div>
            <div class="font-medium text-slate-900 dark:text-slate-100 truncate">
              {{ confirmThread.sujet }}
            </div>

            <div class="mt-2 text-[13px] text-slate-500 dark:text-slate-400">Client</div>
            <div class="text-slate-800 dark:text-slate-200 truncate">
              {{ confirmThread.nom || "Inconnu" }} <span class="text-slate-400">—</span> {{ confirmThread.email }}
            </div>
          </div>

          <p class="mt-2 text-rose-600 dark:text-rose-400">
            Cette action est irréversible.
          </p>
        </div>

        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" class="px-3 py-1.5 rounded-lg border text-sm dark:border-slate-700"
            @click="cancelDelete" :disabled="deleting">
            Annuler
          </button>
          <button type="button"
            class="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            @click="confirmDeleteThread" :disabled="deleting">
            <i :class="deleting ? 'fas fa-spinner animate-spin' : 'fas fa-trash'"></i>
            Supprimer
          </button>
        </div>
      </div>
    </div>
    <!-- Bulk Delete Modal -->
    <div v-if="bulkDeleteOpen" class="fixed inset-0 z-50 grid place-items-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="cancelBulkDelete"></div>

      <div role="dialog" aria-modal="true" aria-labelledby="bulk-delete-title"
        class="relative w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
        <h3 id="bulk-delete-title" class="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
          Supprimer {{ selectedThreads.length }} fil(s) ?
        </h3>

        <p class="text-sm text-slate-600 dark:text-slate-300">
          Cette action est <span class="text-rose-600 dark:text-rose-400 font-medium">irréversible</span>.
        </p>

        <div
          class="mt-3 max-h-64 overflow-auto rounded-xl border bg-white/70 p-3 dark:bg-slate-800 dark:border-slate-700">
          <ul class="space-y-2">
            <li v-for="t in selectedThreads" :key="t.id" class="text-sm">
              <div class="font-medium text-slate-900 dark:text-slate-100 truncate">
                {{ t.sujet || "(sans sujet)" }}
              </div>
              <div class="text-[13px] text-slate-500 dark:text-slate-400 truncate">
                {{ t.nom || "Inconnu" }} <span class="text-slate-400">—</span> {{ t.email || "—" }}
              </div>
            </li>
          </ul>
        </div>

        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" class="px-3 py-1.5 rounded-lg border text-sm dark:border-slate-700"
            @click="cancelBulkDelete" :disabled="bulkDeleting">
            Annuler
          </button>
          <button type="button"
            class="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            @click="confirmBulkDelete" :disabled="bulkDeleting">
            <i :class="bulkDeleting ? 'fas fa-spinner animate-spin' : 'fas fa-trash'"></i>
            Supprimer
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  * {
    transition-duration: .01ms !important;
    animation-duration: .01ms !important;
  }
}

/* Citation pliable */
.quoted>summary {
  cursor: pointer;
  font-size: 12px;
  color: #64748b;
}

.quoted blockquote {
  margin: .25rem 0;
  padding: .25rem .75rem;
  border-left: 3px solid #cbd5e1;
  color: #475569;
}

.dark .quoted blockquote {
  border-left-color: #475569;
  color: #cbd5e1;
}

/* Dropzone states */
.dropzone {
  cursor: pointer;
  min-height: 110px;
  border-radius: 16px;
}

.dropzone.dz-idle {
  border-color: rgba(203, 213, 225, .9);
}

.dropzone.dz-active {
  border-color: #60a5fa;
  background: rgba(59, 130, 246, .06);
  outline: none;
  box-shadow: 0 0 0 6px rgba(59, 130, 246, .15);
}

/* KBD - aide */
.kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.4rem;
  height: 1.5rem;
  padding: 0 .35rem;
  font-size: 11px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
}

.dark .kbd {
  border-color: #475569;
  background: #0f172a;
  color: #cbd5e1;
}
</style>
<!-- <script setup lang="ts">



/* =========================
   Imports
   ========================= */
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick, defineComponent, h, PropType } from "vue";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import { useInbox } from "@/store/inbox";
import http from "@/api/http";

/* =========================
   Types
   ========================= */
interface FileLike {
  name?: string;
  mime?: string;
  url?: string;
  path?: string;
  diskPath?: string;
  size?: number;
}

/* =========================
   Small utils
   ========================= */
function makeDebounced<T extends (...args: any[]) => any>(fn: T, wait = 350) {
  let t: any;
  return (...args: Parameters<T>) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}
function escapeHtml(s: string = ""): string {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(s).replace(/[&<>"']/g, ch => map[ch]);
}
function startOfDay(d: any) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function isToday(d: any) { const x = new Date(d); return startOfDay(x).getTime() === startOfDay(Date.now()).getTime(); }
function isThisWeek(d: any) { const x = new Date(d); const diff = (Date.now() - +new Date(x)) / 86400000; return diff < 7 && !isToday(x); }
function prettyBytes(n = 0) { const u = ["B", "KB", "MB", "GB"]; let i = 0, v = +n || 0; while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; } return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${u[i]}`; }
function isImage(m?: string) { return /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(m || ""); }
function initials(s = "") { const p = (s || "").trim().split(/\s+/).filter(Boolean); const a = (p[0] || "").charAt(0), b = (p[1] || "").charAt(0); return (a + b || (s || "?").charAt(0)).toUpperCase(); }
function badgeClass(s: string) {
  if (s === "new") return "bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300";
  if (s === "read") return "bg-sky-100 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300";
  if (s === "handled") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300";
  if (s === "archived") return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
  return "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
}
function fmtDate(d?: string) { try { return new Date(d as any).toLocaleString(); } catch { return d || "—"; } }

/* =========================
   Helpers pour URL d’attachements
   ========================= */
const API_BASE =
  (window as any).__API_BASE__ ||
  (import.meta as any).env?.VITE_API_BASE ||
  (window as any).VUE_APP_API_BASE ||
  "";

const UPLOADS_ORIGIN =
  (window as any).__UPLOADS_ORIGIN__ ||
  (import.meta as any).env?.VITE_UPLOADS_ORIGIN ||
  API_BASE || ""; // fallback sur API_BASE

function resolveHref(u?: string | null) {
  if (!u) return "#";
  if (/^https?:\/\//i.test(u)) return u; // déjà absolu

  // Cas spécial: fichiers statiques du backend
  if (u.startsWith("/uploads/")) {
    const base = String(UPLOADS_ORIGIN || "").replace(/\/+$/, "");
    if (base) return `${base}${u}`;
  }

  // Sinon: relative -> même origine que la page
  const base = String(API_BASE || window.location.origin).replace(/\/+$/, "");
  return u.startsWith("/") ? `${base}${u}` : `${base}/${u}`;
}

/* =========================
   AttachmentChip
   ========================= */
const AttachmentChip = defineComponent({
  name: "AttachmentChip",
  props: {
    file: { type: Object as PropType<FileLike>, required: true },
    clickable: { type: Boolean, default: true },
  },
  setup(props) {
    const isImg = computed(() =>
      /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(
        props.file?.mime || props.file?.name || ""
      )
    );
    const href = computed(() => resolveHref(props.file?.url || props.file?.path || "#"));
    const label = computed(() => props.file?.name || "fichier");

    return () => {
      const imgOrIcon =
        isImg.value && href.value
          ? h("img", { src: href.value, class: "w-full h-full object-cover" })
          : h("i", {
            class:
              "fas fa-paperclip text-slate-500 dark:text-slate-300 text-xs",
          });

      const inner = [
        h(
          "span",
          {
            class:
              "w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 overflow-hidden flex items-center justify-center",
          },
          [imgOrIcon]
        ),
        h(
          "span",
          {
            class:
              "text-xs text-slate-700 dark:text-slate-200 truncate max-w-[180px]",
          },
          label.value
        ),
      ];

      if (props.clickable) {
        inner.push(
          h("i", {
            class:
              "fas fa-arrow-up-right-from-square text-[10px] text-slate-400 dark:text-slate-400 group-hover:text-slate-500",
          })
        );
        return h(
          "a",
          {
            href: href.value,
            target: "_blank",
            rel: "noopener",
            class:
              "group inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700",
          },
          inner
        );
      }

      return h(
        "span",
        {
          class:
            "inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white dark:bg-slate-800 dark:border-slate-700",
        },
        inner
      );
    };
  },
});

/* =========================
   Store (Pinia)
   ========================= */
const inbox = useInbox();
const { fetchList, openThread, markStatus, bulkSetStatus } = inbox;
const { q, status, page, pageSize, loadingList, items, total, current, thread, loadingThread } = storeToRefs(inbox);

/* =========================
   UI state / refs
   ========================= */
const toast = useToast();

const isDark = ref(false);
const sidebarOpen = ref(true);
const progress = ref(0);
const templatesOpen = ref(false);
const showShortcuts = ref(false);

const selectedIds = ref<number[]>([]);
const savedSearches = ref<string[]>([]);

const reply = reactive({ subject: "", message: "", template: "" });
type UploadItem = {
  uid: string;
  name: string;
  size: number;
  mime: string;
  previewUrl: string | null;
  uploading: boolean;
  progress: number;
  error: string | null;
  url: string | null;
  path: string | null;
  diskPath: string | null;
};
const attachments = ref<UploadItem[]>([]);
const dragActive = ref(false);
const sending = ref(false);

const MAX_FILES = 8;
const MAX_SIZE = 10 * 1024 * 1024;
const acceptMimes = "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar";
const uploadControllers: Record<string, AbortController> = {};

const searchInput = ref<HTMLInputElement | null>(null);
const listScroll = ref<HTMLElement | null>(null);
const threadScroll = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

/* =========================
API base (fix removeThread) axios.post
   ========================= */
const API_ENV = (import.meta as any).env?.VITE_API_BASE || (window as any).VUE_APP_API_BASE || "";
const API = String(API_ENV || "").replace(/\/+$/, "");

/* =========================
   Derived
   ========================= */
const groupedItems = computed(() => {
  const key = (it: any) => (it?.last_incoming_at || it?.last_outgoing_at || it?.updated_at || it?.created_at);
  const sorted = [...items.value].sort((a: any, b: any) => +new Date(key(b) || 0) - +new Date(key(a) || 0));
  const today: any[] = [], week: any[] = [], older: any[] = [];
  for (const it of sorted) {
    const d: any = key(it);
    if (d && isToday(d)) today.push(it);
    else if (d && isThisWeek(d)) week.push(it);
    else older.push(it);
  }
  return [
    { key: "g_today", label: "Aujourd’hui", items: today },
    { key: "g_week", label: "Cette semaine", items: week },
    { key: "g_older", label: "Plus ancien", items: older },
  ];
});

const canSend = computed(() => !!(reply.subject && reply.message && current.value?.id));
const hasUploading = computed(() => attachments.value.some(a => a.uploading));

/* =========================
   Helpers (template)
   ========================= */
function hl(text = "") {
  if (!text) return "";
  if (!q.value) return escapeHtml(String(text));
  const escQ = q.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escapeHtml(String(text)).replace(new RegExp(escQ, "ig"), m => `<mark class="bg-yellow-50 dark:bg-yellow-500/20 rounded px-0.5">${escapeHtml(m)}</mark>`);
}
const refreshList = () => inbox.fetchList();
// alias pour le template qui appelait `refresh`
const refresh = refreshList;

/* =========================
   Delete (single & bulk)
   ========================= */
const removeThread = async () => {
  const cur = inbox.current;
  if (!cur?.id) return;
  const yes = window.confirm(`Supprimer définitivement le fil #${cur.id} ?\nCette action est irréversible.`);
  if (!yes) return;

  try {
    const resp = await fetch(`${API}/api/contact/threads/${cur.id}`, { method: "DELETE", credentials: "include" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    toast.success("Fil supprimé.");
    selectedIds.value = selectedIds.value.filter((i) => i !== cur.id);
    await inbox.fetchList();
  } catch (e: any) {
    console.error("[removeThread] error", e);
    toast.error(e?.message || "Échec de la suppression.");
  }
};

// appelé par le template si tu as un bouton de suppression groupée
const onBulkDelete = async () => {
  if (!selectedIds.value.length) {
    toast.info("Aucune sélection.");
    return;
  }
  const yes = window.confirm(`Supprimer définitivement ${selectedIds.value.length} fil(s) ?`);
  if (!yes) return;

  try {
    // pas d’endpoint bulk delete → on boucle
    for (const id of selectedIds.value) {
      const resp = await fetch(`${API}/api/contact/threads/${id}`, { method: "DELETE", credentials: "include" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    }
    toast.success("Fils supprimés.");
    selectedIds.value = [];
    await inbox.fetchList();
  } catch (e: any) {
    console.error("[onBulkDelete] error", e);
    toast.error(e?.message || "Échec de la suppression.");
  }
};

// === Confirmation suppression ===
const confirmDeleteOpen = ref(false);
const deleting = ref(false);

const confirmThread = computed(() => {
  const t = current.value;
  return {
    id: t?.id,
    sujet: t?.sujet || "(sans sujet)",
    nom: t?.nom || "",
    email: t?.email || "",
  };
});

function askDeleteThread() {
  if (!current.value?.id) return;
  bulkDeleteOpen.value = false;
  confirmDeleteOpen.value = true;
}

async function confirmDeleteThread() {
  const id = confirmThread.value.id;
  if (!id) return;

  deleting.value = true;
  try {
    const API_BASE =
      (import.meta as any).env?.VITE_API_BASE ||
      (window as any).VUE_APP_API_BASE ||
      "";
    const API = String(API_BASE || "").replace(/\/+$/, "");

    const resp = await fetch(`${API}/api/contact/threads/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    toast.success("Fil supprimé.");
    // nettoie la sélection si besoin
    selectedIds.value = selectedIds.value.filter((x) => x !== id);
    confirmDeleteOpen.value = false;

    // force un refresh de la liste
    await fetchList();
  } catch (e: any) {
    console.error("[confirmDeleteThread] error", e);
    toast.error(e?.message || "Échec de la suppression.");
  } finally {
    deleting.value = false;
  }
}

function cancelDelete() {
  confirmDeleteOpen.value = false;
}

// ==== Modal suppression groupée ====
const bulkDeleteOpen = ref(false);
const bulkDeleting = ref(false);

// Récupérer les threads sélectionnés (depuis la liste courante)
const selectedThreads = computed(() => {
  const byId = new Map(items.value.map(it => [it.id, it]));
  return selectedIds.value.map(id => byId.get(id)).filter(Boolean) as Array<{
    id: number; sujet?: string | null; nom?: string | null; email?: string | null;
  }>;
});

function askBulkDelete() {
  if (!selectedIds.value.length) {
    toast.info("Aucune sélection.");
    return;
  }
  confirmDeleteOpen.value = false;
  bulkDeleteOpen.value = true;
}

async function confirmBulkDelete() {
  if (!selectedIds.value.length) return;
  bulkDeleting.value = true;

  try {
    const API_BASE =
      (import.meta as any).env?.VITE_API_BASE ||
      (window as any).VUE_APP_API_BASE || "";
    const API = String(API_BASE || "").replace(/\/+$/, "");

    // Pas d'endpoint bulk delete → on boucle
    for (const id of selectedIds.value) {
      const resp = await fetch(`${API}/api/contact/threads/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    }

    toast.success("Fils supprimés.");
    selectedIds.value = [];
    bulkDeleteOpen.value = false;
    await fetchList();
  } catch (e: any) {
    console.error("[bulk delete] error", e);
    toast.error(e?.message || "Échec de la suppression.");
  } finally {
    bulkDeleting.value = false;
  }
}

function cancelBulkDelete() {
  bulkDeleteOpen.value = false;
}

/* =========================
   Search / filters
   ========================= */
const _debouncedFetch = makeDebounced(() => { page.value = 1; fetchList(); }, 350);
function onSearchInput() { _debouncedFetch(); }
function onSearch() { page.value = 1; fetchList(); }
function clearSearch() { q.value = ""; page.value = 1; fetchList(); }
function hasToken(tok: string) { return (q.value || "").split(/\s+/).includes(tok); }
function toggleToken(tok: string) {
  const parts = (q.value || "").split(/\s+/).filter(Boolean);
  const i = parts.indexOf(tok);
  if (i >= 0) parts.splice(i, 1); else parts.push(tok);
  q.value = parts.join(" ");
  onSearch();
}
function switchStatus(k: any) { status.value = k; } // watcher → debounced fetch

/* =========================
   Selection / bulk helpers
   ========================= */
function clearSelection() { selectedIds.value = []; }

/* =========================
   Theme
   ========================= */
function toggleDark() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark", isDark.value);
  localStorage.setItem("ui:dark", isDark.value ? "1" : "0");
}

/* =========================
   Render email (text → html)
   ========================= */
function renderEmail(m: { body_html?: string | null; body_text?: string | null; message?: string | null }) {
  if (m?.body_html && m.body_html.trim()) return m.body_html;
  const raw = (m?.body_text ?? m?.message ?? "") as string;
  if (!raw) return "<em>(vide)</em>";

  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let html = esc(raw)
    .replace(/\bhttps?:\/\/[^\s<]+/gi, u => `<a href="${u}" target="_blank">${u}</a>`)
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, e => `<a href="mailto:${e}">${e}</a>`);

  const lines = html.split(/\r?\n/);
  const out: string[] = [];
  let quote: string[] = [];
  const flushQuote = () => {
    if (!quote.length) return;
    out.push(`<details class="quoted"><summary>Texte cité</summary><blockquote>${quote.join("\n")}</blockquote></details>`);
    quote = [];
  };
  for (const line of lines) {
    if (/^(&gt;\s?)/.test(line)) quote.push(line);
    else { flushQuote(); out.push(line); }
  }
  flushQuote();
  return out.join("\n").replace(/\n/g, "<br>");
}

/* =========================
   Uploads
   ========================= */
function onDragEnter() { dragActive.value = true; }
function onDragOver() { dragActive.value = true; }
function onDragLeave() { dragActive.value = false; }
function onDrop(e: DragEvent) {
  dragActive.value = false;
  const files = Array.from((e.dataTransfer as DataTransfer)?.files || []);
  if (files.length) handleFiles(files as any);
}
function openFileDialog() { fileInput.value?.click(); }
function onFilePick(e: any) {
  const files = Array.from(e.target.files || []);
  e.target.value = "";
  if (files.length) handleFiles(files as any);
}

function handleFiles(files: File[]) {
  const room = MAX_FILES - attachments.value.length;
  const batch = files.slice(0, Math.max(0, room));
  if (batch.length < files.length) {
    toast.info(`Limite: ${MAX_FILES} fichier(s). Les fichiers excédentaires ont été ignorés.`);
  }
  batch.forEach((file) => {
    if (file.size > MAX_SIZE) {
      toast.error(`${file.name}: dépasse ${prettyBytes(MAX_SIZE)}.`);
      return;
    }
    const uid = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const item: UploadItem = {
      uid,
      name: file.name,
      size: file.size,
      mime: (file as any).type || "",
      previewUrl: isImage((file as any).type) ? URL.createObjectURL(file) : null,
      uploading: true,
      progress: 1,
      error: null,
      url: null, path: null, diskPath: null,
    };
    attachments.value = [...attachments.value, item];
    uploadFile(file, item);
  });
}

function patchAttachment(uid: string, patch: Partial<UploadItem>) {
  const i = attachments.value.findIndex(a => a.uid === uid);
  if (i === -1) return;
  attachments.value = [
    ...attachments.value.slice(0, i),
    { ...attachments.value[i], ...patch },
    ...attachments.value.slice(i + 1),
  ];
}

function cancelUpload(idx: number) {
  const a = attachments.value[idx];
  if (!a) return;
  const c = uploadControllers[a.uid];
  (c as any)?.abort?.();
}

function removeAttachment(idx: number) {
  const a = attachments.value[idx];
  if (a?.uploading) {
    const c = uploadControllers[a.uid];
    (c as any)?.abort?.();
  }
  if (a?.previewUrl) URL.revokeObjectURL(a.previewUrl);
  attachments.value = [...attachments.value.slice(0, idx), ...attachments.value.slice(idx + 1)];
}

function uploadFile(file: File, item: UploadItem) {
  const controller = new AbortController();
  uploadControllers[item.uid] = controller;

  let ticker: any = setInterval(() => {
    const a = attachments.value.find(x => x.uid === item.uid);
    if (!a || !a.uploading) return;
    const next = Math.min(95, (a.progress || 1) + 2);
    patchAttachment(item.uid, { progress: next });
  }, 400);

  const form = new FormData();
  form.append("file", file);

  const xhr = new XMLHttpRequest();
  xhr.open("POST", `${API}/api/upload`, true);
  xhr.withCredentials = true;

  xhr.upload.onprogress = (e) => {
    const total = (e as any)?.total ?? 0;
    const loaded = (e as any)?.loaded ?? 0;
    if (total > 0) {
      const pct = Math.max(1, Math.min(99, Math.round((loaded / total) * 100)));
      patchAttachment(item.uid, { progress: pct });
    }
  };

  const stopTicker = () => { if (ticker) { clearInterval(ticker); ticker = null; } };

  xhr.onload = () => {
    stopTicker();
    try {
      const data = JSON.parse(xhr.responseText || "{}");
      const payload = Array.isArray(data?.files) ? data.files[0] : (data?.file || data);
      patchAttachment(item.uid, {
        url: payload?.url || null,
        path: payload?.path || null,
        diskPath: payload?.diskPath || null,
        name: payload?.name || item.name,
        size: payload?.size || item.size,
        mime: payload?.mime || payload?.contentType || item.mime,
        progress: 100,
        uploading: false,
        error: null,
      });
      toast.success("Fichier uploadé.");
    } catch (e) {
      console.error("[upload] parse error", e, xhr.responseText);
      patchAttachment(item.uid, { error: "Réponse invalide du serveur", uploading: false, progress: 0 });
      toast.error("Réponse invalide du serveur");
    }
  };
  xhr.onerror = () => {
    stopTicker();
    patchAttachment(item.uid, { error: "Erreur réseau", uploading: false, progress: 0 });
    toast.error("Erreur réseau");
  };
  xhr.onabort = () => {
    stopTicker();
    patchAttachment(item.uid, { error: "Upload annulé", uploading: false, progress: 0 });
  };

  (controller as any).signal?.addEventListener("abort", () => { try { xhr.abort(); } catch { } }, { once: true });
  xhr.send(form);
}

/* =========================
   Send reply
   ========================= */
async function sendReply() {
  if (!current.value?.id) return;

  const readyAttachments = attachments.value
    .filter(a => !a.uploading && !a.error)
    .map(a => ({ name: a.name, size: a.size, mime: a.mime, path: a.path || null, url: a.url || null, diskPath: a.diskPath || null }));

  sending.value = true;
  progress.value = 1;

  try {
    const payload = { subject: reply.subject, body: reply.message, attachments: readyAttachments };

    const resp = await fetch(`${API}/api/contact/threads/${current.value.id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    progress.value = 100;
    toast.success("Réponse envoyée.");
    setTimeout(async () => {
      progress.value = 0;
      sending.value = false;
      resetComposer();
      await openThread(current.value!.id);
    }, 300);
  } catch (err: any) {
    console.error("[sendReply] error", err);
    toast.error(err?.message || "Échec de l’envoi.");
    progress.value = 0; sending.value = false;
  }
}

function resetComposer() {
  reply.subject = "";
  reply.message = "";
  reply.template = "";
  templatesOpen.value = false;
  attachments.value.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl!));
  attachments.value = [];
  progress.value = 0;
  sending.value = false;
}

function applyTemplate(kind: string) {
  if (kind === "ack") {
    reply.subject ||= "Accusé de réception";
    reply.message ||= "Bonjour,\n\nMerci pour votre message. Nous revenons vers vous très vite.\n\nCordialement,\nH&S Conseil";
  } else if (kind === "meeting") {
    reply.subject ||= "Proposition d’échange";
    reply.message ||= "Bonjour,\n\nMerci pour votre prise de contact. Seriez-vous disponible pour un bref appel ?\n\nCordialement,\nH&S Conseil";
  }
  templatesOpen.value = false;
}

/* =========================
   Scroll to bottom
   ========================= */
function scrollToBottom(smooth = true) {
  const el = threadScroll.value;
  if (!el) return;
  el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
}

/* =========================
   Keyboard shortcuts
   ========================= */
function safeFocus(selector: string) {
  const root: any = document;
  const el: any = root.querySelector(selector);
  if (el) {
    el.focus();
    try { el.setSelectionRange?.(el.value?.length ?? 0, el.value?.length ?? 0); } catch { }
    return true;
  }
  return false;
}
function nextMessage() {
  const idx = items.value.findIndex((it: any) => it.id === current.value?.id);
  if (idx >= 0 && idx < items.value.length - 1) openThread(items.value[idx + 1].id);
}
function prevMessage() {
  const idx = items.value.findIndex((it: any) => it.id === current.value?.id);
  if (idx > 0) openThread(items.value[idx - 1].id);
}
function replyToMessage() {
  if (!safeFocus('input[placeholder="Objet de la réponse"]')) {
    safeFocus('textarea[aria-label="Message"]');
  }
}
function onKey(e: KeyboardEvent) {
  const meta = (e.metaKey || e.ctrlKey);
  if (!meta) return;
  const key = (e.key || "").toLowerCase();
  const skip = ['c', 'v', 'x', 'z', 'y', 'a', 's', 'p', 'o', 'l', 't', 'w', 'n', 'q'];
  if (skip.includes(key)) return;

  switch (key) {
    case 'f': e.preventDefault(); searchInput.value?.focus(); break;
    case 'j':
    case 'arrowdown':
    case 'n': e.preventDefault(); nextMessage(); break;
    case 'k':
    case 'arrowup':
    case 'p': e.preventDefault(); prevMessage(); break;
    case 'g': e.preventDefault(); replyToMessage(); break;
    case 'e':
      if (current.value) {
        e.preventDefault();
        const batch = selectedIds.value.length ? selectedIds.value : [current.value.id];
        bulkSetStatus(batch as any, 'archived' as any);
      }
      break;
    case 'u':
      if (current.value) { e.preventDefault(); markStatus('read' as any); }
      break;
    case 'enter':
      if (canSend.value && !hasUploading.value) { e.preventDefault(); sendReply(); }
      break;
    default: break;
  }
}

/* =========================
   Watches / lifecycle
   ========================= */
watch(status, () => { page.value = 1; _debouncedFetch(); });
watch(thread, async () => { await nextTick(); scrollToBottom(true); });

onMounted(() => {
  const saved = localStorage.getItem("ui:dark");
  if (saved === "1" || (saved === null && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    isDark.value = true;
    document.documentElement.classList.add("dark");
  }
  try { savedSearches.value = JSON.parse(localStorage.getItem("inbox:savedSearches") || "[]"); } catch { }

  // initial fetch
  fetchList();

  window.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  attachments.value.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
});

/* =========================
   Exposed (used by template)
   ========================= */
const tabs = [
  { key: "new", label: "Nouveaux", icon: "fas fa-inbox" },
  { key: "read", label: "Lus", icon: "fas fa-envelope-open-text" },
  { key: "handled", label: "Traités", icon: "fas fa-clipboard-check" },
  { key: "archived", label: "Archivés", icon: "fas fa-box-archive" },
  { key: "all", label: "Tous", icon: "fas fa-layer-group" },
];

// save search
function saveCurrentSearch() {
  if (!q.value) return;
  const arr = [...new Set([q.value, ...savedSearches.value])].slice(0, 8);
  savedSearches.value = arr;
  localStorage.setItem("inbox:savedSearches", JSON.stringify(arr));
  toast.success("Recherche enregistrée.");
}
function applySaved(s: string) { q.value = s; onSearch(); }
function removeSaved(i: number) {
  const arr = [...savedSearches.value.slice(0, i), ...savedSearches.value.slice(i + 1)];
  savedSearches.value = arr;
  localStorage.setItem("inbox:savedSearches", JSON.stringify(arr));
}

/* Pagination */
function prev() { if (page.value > 1) { page.value = page.value - 1; fetchList(); } }
function next() { page.value = page.value + 1; fetchList(); }
</script> -->

<script setup lang="ts">
/* =========================
   Imports
   ========================= */
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick, defineComponent, h, PropType } from "vue";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import { useInbox } from "@/store/inbox";
import http from "@/api/http";

/* =========================
   Types
   ========================= */
interface FileLike {
  name?: string;
  mime?: string;
  url?: string;
  path?: string;
  diskPath?: string;
  size?: number;
}

/* =========================
   Small utils
   ========================= */
function makeDebounced<T extends (...args: any[]) => any>(fn: T, wait = 350) {
  let t: any;
  return (...args: Parameters<T>) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}
function escapeHtml(s: string = ""): string {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(s).replace(/[&<>"']/g, ch => map[ch]);
}
function startOfDay(d: any) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function isToday(d: any) { const x = new Date(d); return startOfDay(x).getTime() === startOfDay(Date.now()).getTime(); }
function isThisWeek(d: any) { const x = new Date(d); const diff = (Date.now() - +new Date(x)) / 86400000; return diff < 7 && !isToday(x); }
function prettyBytes(n = 0) { const u = ["B", "KB", "MB", "GB"]; let i = 0, v = +n || 0; while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; } return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${u[i]}`; }
function isImage(m?: string) { return /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(m || ""); }
function initials(s = "") { const p = (s || "").trim().split(/\s+/).filter(Boolean); const a = (p[0] || "").charAt(0), b = (p[1] || "").charAt(0); return (a + b || (s || "?").charAt(0)).toUpperCase(); }
function badgeClass(s: string) {
  if (s === "new") return "bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300";
  if (s === "read") return "bg-sky-100 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300";
  if (s === "handled") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300";
  if (s === "archived") return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
  return "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
}
function fmtDate(d?: string) { try { return new Date(d as any).toLocaleString(); } catch { return d || "—"; } }

/* =========================
   Helpers pour URL d’attachements
   ========================= */
const API_BASE =
  (window as any).__API_BASE__ ||
  (import.meta as any).env?.VITE_API_BASE ||
  (window as any).VUE_APP_API_BASE ||
  "";

const UPLOADS_ORIGIN =
  (window as any).__UPLOADS_ORIGIN__ ||
  (import.meta as any).env?.VITE_UPLOADS_ORIGIN ||
  API_BASE || ""; // fallback sur API_BASE

function resolveHref(u?: string | null) {
  if (!u) return "#";
  if (/^https?:\/\//i.test(u)) return u; // déjà absolu
  if (u.startsWith("/uploads/")) {
    const base = String(UPLOADS_ORIGIN || "").replace(/\/+$/, "");
    if (base) return `${base}${u}`;
  }
  const base = String(API_BASE || window.location.origin).replace(/\/+$/, "");
  return u.startsWith("/") ? `${base}${u}` : `${base}/${u}`;
}

/* =========================
   AttachmentChip
   ========================= */
const AttachmentChip = defineComponent({
  name: "AttachmentChip",
  props: {
    file: { type: Object as PropType<FileLike>, required: true },
    clickable: { type: Boolean, default: true },
  },
  setup(props) {
    const isImg = computed(() =>
      /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(
        props.file?.mime || props.file?.name || ""
      )
    );
    const href = computed(() => resolveHref(props.file?.url || props.file?.path || "#"));
    const label = computed(() => props.file?.name || "fichier");

    return () => {
      const imgOrIcon =
        isImg.value && href.value
          ? h("img", { src: href.value, class: "w-full h-full object-cover" })
          : h("i", {
            class:
              "fas fa-paperclip text-slate-500 dark:text-slate-300 text-xs",
          });

      const inner = [
        h(
          "span",
          {
            class:
              "w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 overflow-hidden flex items-center justify-center",
          },
          [imgOrIcon]
        ),
        h(
          "span",
          {
            class:
              "text-xs text-slate-700 dark:text-slate-200 truncate max-w-[180px]",
          },
          label.value
        ),
      ];

      if (props.clickable) {
        inner.push(
          h("i", {
            class:
              "fas fa-arrow-up-right-from-square text-[10px] text-slate-400 dark:text-slate-400 group-hover:text-slate-500",
          })
        );
        return h(
          "a",
          {
            href: href.value,
            target: "_blank",
            rel: "noopener",
            class:
              "group inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700",
          },
          inner
        );
      }

      return h(
        "span",
        {
          class:
            "inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border bg-white dark:bg-slate-800 dark:border-slate-700",
        },
        inner
      );
    };
  },
});

/* =========================
   Store (Pinia)
   ========================= */
const inbox = useInbox();
const { fetchList, openThread, markStatus, bulkSetStatus } = inbox;
const { q, status, page, pageSize, loadingList, items, total, current, thread, loadingThread } = storeToRefs(inbox);

/* =========================
   UI state / refs
   ========================= */
const toast = useToast();

const isDark = ref(false);
const sidebarOpen = ref(true);
const progress = ref(0);
const templatesOpen = ref(false);
const showShortcuts = ref(false);

const selectedIds = ref<number[]>([]);
const savedSearches = ref<string[]>([]);

const reply = reactive({ subject: "", message: "", template: "" });
type UploadItem = {
  uid: string;
  name: string;
  size: number;
  mime: string;
  previewUrl: string | null;
  uploading: boolean;
  progress: number;
  error: string | null;
  url: string | null;
  path: string | null;
  diskPath: string | null;
};
const attachments = ref<UploadItem[]>([]);
const dragActive = ref(false);
const sending = ref(false);

const MAX_FILES = 8;
const MAX_SIZE = 10 * 1024 * 1024;
const acceptMimes = "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar";
const uploadControllers: Record<string, AbortController> = {};

const searchInput = ref<HTMLInputElement | null>(null);
const listScroll = ref<HTMLElement | null>(null);
const threadScroll = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

/* =========================
   API base (pour upload XHR)
   ========================= */
const API_ENV = (import.meta as any).env?.VITE_API_BASE || (window as any).VUE_APP_API_BASE || "";
const API = String(API_ENV || "").replace(/\/+$/, "");

/* =========================
   Derived
   ========================= */
const groupedItems = computed(() => {
  const key = (it: any) => (it?.last_incoming_at || it?.last_outgoing_at || it?.updated_at || it?.created_at);
  const sorted = [...items.value].sort((a: any, b: any) => +new Date(key(b) || 0) - +new Date(key(a) || 0));
  const today: any[] = [], week: any[] = [], older: any[] = [];
  for (const it of sorted) {
    const d: any = key(it);
    if (d && isToday(d)) today.push(it);
    else if (d && isThisWeek(d)) week.push(it);
    else older.push(it);
  }
  return [
    { key: "g_today", label: "Aujourd’hui", items: today },
    { key: "g_week", label: "Cette semaine", items: week },
    { key: "g_older", label: "Plus ancien", items: older },
  ];
});

const canSend = computed(() => !!(reply.subject && reply.message && current.value?.id));
const hasUploading = computed(() => attachments.value.some(a => a.uploading));

/* =========================
   Helpers (template)
   ========================= */
function hl(text = "") {
  if (!text) return "";
  if (!q.value) return escapeHtml(String(text));
  const escQ = q.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escapeHtml(String(text)).replace(new RegExp(escQ, "ig"), m => `<mark class="bg-yellow-50 dark:bg-yellow-500/20 rounded px-0.5">${escapeHtml(m)}</mark>`);
}
const refreshList = () => inbox.fetchList();
const refresh = refreshList;

/* =========================
   Delete (single & bulk)
   ========================= */
const removeThread = async () => {
  const cur = inbox.current;
  if (!cur?.id) return;
  const yes = window.confirm(`Supprimer définitivement le fil #${cur.id} ?\nCette action est irréversible.`);
  if (!yes) return;

  try {
    await http.delete(`/api/contact/threads/${cur.id}`);
    toast.success("Fil supprimé.");
    selectedIds.value = selectedIds.value.filter((i) => i !== cur.id);
    await inbox.fetchList();
  } catch (e: any) {
    console.error("[removeThread] error", e);
    const msg = e?.response?.status === 401 || e?.response?.status === 403 ? "Non autorisé. Reconnectez-vous." : (e?.message || "Échec de la suppression.");
    toast.error(msg);
  }
};

const onBulkDelete = async () => {
  if (!selectedIds.value.length) {
    toast.info("Aucune sélection.");
    return;
  }
  const yes = window.confirm(`Supprimer définitivement ${selectedIds.value.length} fil(s) ?`);
  if (!yes) return;

  try {
    // ✅ utilise l’endpoint bulk du back
    await http.delete(`/api/contact/threads`, { data: { ids: selectedIds.value } });
    toast.success("Fils supprimés.");
    selectedIds.value = [];
    await inbox.fetchList();
  } catch (e: any) {
    console.error("[onBulkDelete] error", e);
    const msg = e?.response?.status === 401 || e?.response?.status === 403 ? "Non autorisé. Reconnectez-vous." : (e?.message || "Échec de la suppression.");
    toast.error(msg);
  }
};

// === Confirmation suppression ===
const confirmDeleteOpen = ref(false);
const deleting = ref(false);

const confirmThread = computed(() => {
  const t = current.value;
  return {
    id: t?.id,
    sujet: t?.sujet || "(sans sujet)",
    nom: t?.nom || "",
    email: t?.email || "",
  };
});

function askDeleteThread() {
  if (!current.value?.id) return;
  bulkDeleteOpen.value = false;
  confirmDeleteOpen.value = true;
}

async function confirmDeleteThread() {
  const id = confirmThread.value.id;
  if (!id) return;

  deleting.value = true;
  try {
    await http.delete(`/api/contact/threads/${id}`);
    toast.success("Fil supprimé.");
    selectedIds.value = selectedIds.value.filter((x) => x !== id);
    confirmDeleteOpen.value = false;
    await fetchList();
  } catch (e: any) {
    console.error("[confirmDeleteThread] error", e);
    const msg = e?.response?.status === 401 || e?.response?.status === 403 ? "Non autorisé. Reconnectez-vous." : (e?.message || "Échec de la suppression.");
    toast.error(msg);
  } finally {
    deleting.value = false;
  }
}

function cancelDelete() {
  confirmDeleteOpen.value = false;
}

// ==== Modal suppression groupée ====
const bulkDeleteOpen = ref(false);
const bulkDeleting = ref(false);

const selectedThreads = computed(() => {
  const byId = new Map(items.value.map(it => [it.id, it]));
  return selectedIds.value.map(id => byId.get(id)).filter(Boolean) as Array<{
    id: number; sujet?: string | null; nom?: string | null; email?: string | null;
  }>;
});

function askBulkDelete() {
  if (!selectedIds.value.length) {
    toast.info("Aucune sélection.");
    return;
  }
  confirmDeleteOpen.value = false;
  bulkDeleteOpen.value = true;
}

async function confirmBulkDelete() {
  if (!selectedIds.value.length) return;
  bulkDeleting.value = true;

  try {
    await http.delete(`/api/contact/threads`, { data: { ids: selectedIds.value } });
    toast.success("Fils supprimés.");
    selectedIds.value = [];
    bulkDeleteOpen.value = false;
    await fetchList();
  } catch (e: any) {
    console.error("[bulk delete] error", e);
    const msg = e?.response?.status === 401 || e?.response?.status === 403 ? "Non autorisé. Reconnectez-vous." : (e?.message || "Échec de la suppression.");
    toast.error(msg);
  } finally {
    bulkDeleting.value = false;
  }
}

function cancelBulkDelete() {
  bulkDeleteOpen.value = false;
}

/* =========================
   Search / filters
   ========================= */
const _debouncedFetch = makeDebounced(() => { page.value = 1; fetchList(); }, 350);
function onSearchInput() { _debouncedFetch(); }
function onSearch() { page.value = 1; fetchList(); }
function clearSearch() { q.value = ""; page.value = 1; fetchList(); }
function hasToken(tok: string) { return (q.value || "").split(/\s+/).includes(tok); }
function toggleToken(tok: string) {
  const parts = (q.value || "").split(/\s+/).filter(Boolean);
  const i = parts.indexOf(tok);
  if (i >= 0) parts.splice(i, 1); else parts.push(tok);
  q.value = parts.join(" ");
  onSearch();
}
function switchStatus(k: any) { status.value = k; }

/* =========================
   Selection / bulk helpers
   ========================= */
function clearSelection() { selectedIds.value = []; }

/* =========================
   Theme
   ========================= */
function toggleDark() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark", isDark.value);
  localStorage.setItem("ui:dark", isDark.value ? "1" : "0");
}

/* =========================
   Render email (text → html)
   ========================= */
function renderEmail(m: { body_html?: string | null; body_text?: string | null; message?: string | null }) {
  if (m?.body_html && m.body_html.trim()) return m.body_html;
  const raw = (m?.body_text ?? m?.message ?? "") as string;
  if (!raw) return "<em>(vide)</em>";

  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let html = esc(raw)
    .replace(/\bhttps?:\/\/[^\s<]+/gi, u => `<a href="${u}" target="_blank">${u}</a>`)
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, e => `<a href="mailto:${e}">${e}</a>`);

  const lines = html.split(/\r?\n/);
  const out: string[] = [];
  let quote: string[] = [];
  const flushQuote = () => {
    if (!quote.length) return;
    out.push(`<details class="quoted"><summary>Texte cité</summary><blockquote>${quote.join("\n")}</blockquote></details>`);
    quote = [];
  };
  for (const line of lines) {
    if (/^(&gt;\s?)/.test(line)) quote.push(line);
    else { flushQuote(); out.push(line); }
  }
  flushQuote();
  return out.join("\n").replace(/\n/g, "<br>");
}

/* =========================
   Uploads
   ========================= */
function onDragEnter() { dragActive.value = true; }
function onDragOver() { dragActive.value = true; }
function onDragLeave() { dragActive.value = false; }
function onDrop(e: DragEvent) {
  dragActive.value = false;
  const files = Array.from((e.dataTransfer as DataTransfer)?.files || []);
  if (files.length) handleFiles(files as any);
}
function openFileDialog() { fileInput.value?.click(); }
function onFilePick(e: any) {
  const files = Array.from(e.target.files || []);
  e.target.value = "";
  if (files.length) handleFiles(files as any);
}

function handleFiles(files: File[]) {
  const room = MAX_FILES - attachments.value.length;
  const batch = files.slice(0, Math.max(0, room));
  if (batch.length < files.length) {
    toast.info(`Limite: ${MAX_FILES} fichier(s). Les fichiers excédentaires ont été ignorés.`);
  }
  batch.forEach((file) => {
    if (file.size > MAX_SIZE) {
      toast.error(`${file.name}: dépasse ${prettyBytes(MAX_SIZE)}.`);
      return;
    }
    const uid = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const item: UploadItem = {
      uid,
      name: file.name,
      size: file.size,
      mime: (file as any).type || "",
      previewUrl: isImage((file as any).type) ? URL.createObjectURL(file) : null,
      uploading: true,
      progress: 1,
      error: null,
      url: null, path: null, diskPath: null,
    };
    attachments.value = [...attachments.value, item];
    uploadFile(file, item);
  });
}

function patchAttachment(uid: string, patch: Partial<UploadItem>) {
  const i = attachments.value.findIndex(a => a.uid === uid);
  if (i === -1) return;
  attachments.value = [
    ...attachments.value.slice(0, i),
    { ...attachments.value[i], ...patch },
    ...attachments.value.slice(i + 1),
  ];
}

function cancelUpload(idx: number) {
  const a = attachments.value[idx];
  if (!a) return;
  const c = uploadControllers[a.uid];
  (c as any)?.abort?.();
}

function removeAttachment(idx: number) {
  const a = attachments.value[idx];
  if (a?.uploading) {
    const c = uploadControllers[a.uid];
    (c as any)?.abort?.();
  }
  if (a?.previewUrl) URL.revokeObjectURL(a.previewUrl);
  attachments.value = [...attachments.value.slice(0, idx), ...attachments.value.slice(idx + 1)];
}

function uploadFile(file: File, item: UploadItem) {
  const controller = new AbortController();
  uploadControllers[item.uid] = controller;

  let ticker: any = setInterval(() => {
    const a = attachments.value.find(x => x.uid === item.uid);
    if (!a || !a.uploading) return;
    const next = Math.min(95, (a.progress || 1) + 2);
    patchAttachment(item.uid, { progress: next });
  }, 400);

  const form = new FormData();
  form.append("file", file);

  const xhr = new XMLHttpRequest();
  xhr.open("POST", `${API}/api/upload`, true);
  xhr.withCredentials = true;

  // 🔒 Ajoute le Bearer token si présent (route upload protégée côté back)
  try {
    const tk = localStorage.getItem("auth_token");
    if (tk) xhr.setRequestHeader("Authorization", `Bearer ${tk}`);
  } catch { }

  xhr.upload.onprogress = (e) => {
    const total = (e as any)?.total ?? 0;
    const loaded = (e as any)?.loaded ?? 0;
    if (total > 0) {
      const pct = Math.max(1, Math.min(99, Math.round((loaded / total) * 100)));
      patchAttachment(item.uid, { progress: pct });
    }
  };

  const stopTicker = () => { if (ticker) { clearInterval(ticker); ticker = null; } };

  xhr.onload = () => {
    stopTicker();
    try {
      const data = JSON.parse(xhr.responseText || "{}");
      const payload = Array.isArray(data?.files) ? data.files[0] : (data?.file || data);
      patchAttachment(item.uid, {
        url: payload?.url || null,
        path: payload?.path || null,
        diskPath: payload?.diskPath || null,
        name: payload?.name || item.name,
        size: payload?.size || item.size,
        mime: payload?.mime || payload?.contentType || item.mime,
        progress: 100,
        uploading: false,
        error: null,
      });
      toast.success("Fichier uploadé.");
    } catch (e) {
      console.error("[upload] parse error", e, xhr.responseText);
      patchAttachment(item.uid, { error: "Réponse invalide du serveur", uploading: false, progress: 0 });
      toast.error("Réponse invalide du serveur");
    }
  };
  xhr.onerror = () => {
    stopTicker();
    patchAttachment(item.uid, { error: "Erreur réseau", uploading: false, progress: 0 });
    toast.error("Erreur réseau");
  };
  xhr.onabort = () => {
    stopTicker();
    patchAttachment(item.uid, { error: "Upload annulé", uploading: false, progress: 0 });
  };

  (controller as any).signal?.addEventListener("abort", () => { try { xhr.abort(); } catch { } }, { once: true });
  xhr.send(form);
}

/* =========================
   Send reply
   ========================= */
async function sendReply() {
  if (!current.value?.id) return;

  const readyAttachments = attachments.value
    .filter(a => !a.uploading && !a.error)
    .map(a => ({ name: a.name, size: a.size, mime: a.mime, path: a.path || null, url: a.url || null, diskPath: a.diskPath || null }));

  sending.value = true;
  progress.value = 1;

  try {
    const payload = { subject: reply.subject, body: reply.message, attachments: readyAttachments };

    // 🔒 via axios instance -> Authorization auto
    // await http.post(`/api/contact/threads/${current.value.id}/reply`, payload);
    // ✅ Utilise axios via ton client `http` (qui peut déjà poser Authorization)
    // En plus, on passe le header explicitement depuis localStorage (ceinture + bretelles)
    const token = localStorage.getItem('auth_token');
    const resp = await fetch(`${API}/api/contact/threads/${current.value.id}/reply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    progress.value = 100;
    toast.success("Réponse envoyée.");
    setTimeout(async () => {
      progress.value = 0;
      sending.value = false;
      resetComposer();
      await openThread(current.value!.id);
    }, 300);
  } catch (err: any) {
    console.error("[sendReply] error", err);
    const msg = err?.response?.status === 401 || err?.response?.status === 403
      ? "Non autorisé. Veuillez vous reconnecter."
      : (err?.message || "Échec de l’envoi.");
    toast.error(msg);
    progress.value = 0; sending.value = false;
  }
}

function resetComposer() {
  reply.subject = "";
  reply.message = "";
  reply.template = "";
  templatesOpen.value = false;
  attachments.value.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl!));
  attachments.value = [];
  progress.value = 0;
  sending.value = false;
}

function applyTemplate(kind: string) {
  if (kind === "ack") {
    reply.subject ||= "Accusé de réception";
    reply.message ||= "Bonjour,\n\nMerci pour votre message. Nous revenons vers vous très vite.\n\nCordialement,\nH&S Conseil";
  } else if (kind === "meeting") {
    reply.subject ||= "Proposition d’échange";
    reply.message ||= "Bonjour,\n\nMerci pour votre prise de contact. Seriez-vous disponible pour un bref appel ?\n\nCordialement,\nH&S Conseil";
  }
  templatesOpen.value = false;
}

/* =========================
   Scroll to bottom
   ========================= */
function scrollToBottom(smooth = true) {
  const el = threadScroll.value;
  if (!el) return;
  el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
}

/* =========================
   Keyboard shortcuts
   ========================= */
function safeFocus(selector: string) {
  const root: any = document;
  const el: any = root.querySelector(selector);
  if (el) {
    el.focus();
    try { el.setSelectionRange?.(el.value?.length ?? 0, el.value?.length ?? 0); } catch { }
    return true;
  }
  return false;
}
function nextMessage() {
  const idx = items.value.findIndex((it: any) => it.id === current.value?.id);
  if (idx >= 0 && idx < items.value.length - 1) openThread(items.value[idx + 1].id);
}
function prevMessage() {
  const idx = items.value.findIndex((it: any) => it.id === current.value?.id);
  if (idx > 0) openThread(items.value[idx - 1].id);
}
function replyToMessage() {
  if (!safeFocus('input[placeholder="Objet de la réponse"]')) {
    safeFocus('textarea[aria-label="Message"]');
  }
}
function onKey(e: KeyboardEvent) {
  const meta = (e.metaKey || e.ctrlKey);
  if (!meta) return;
  const key = (e.key || "").toLowerCase();
  const skip = ['c', 'v', 'x', 'z', 'y', 'a', 's', 'p', 'o', 'l', 't', 'w', 'n', 'q'];
  if (skip.includes(key)) return;

  switch (key) {
    case 'f': e.preventDefault(); searchInput.value?.focus(); break;
    case 'j':
    case 'arrowdown':
    case 'n': e.preventDefault(); nextMessage(); break;
    case 'k':
    case 'arrowup':
    case 'p': e.preventDefault(); prevMessage(); break;
    case 'g': e.preventDefault(); replyToMessage(); break;
    case 'e':
      if (current.value) {
        e.preventDefault();
        const batch = selectedIds.value.length ? selectedIds.value : [current.value.id];
        bulkSetStatus(batch as any, 'archived' as any);
      }
      break;
    case 'u':
      if (current.value) { e.preventDefault(); markStatus('read' as any); }
      break;
    case 'enter':
      if (canSend.value && !hasUploading.value) { e.preventDefault(); sendReply(); }
      break;
    default: break;
  }
}

/* =========================
   Watches / lifecycle
   ========================= */
watch(status, () => { page.value = 1; _debouncedFetch(); });
watch(thread, async () => { await nextTick(); scrollToBottom(true); });

onMounted(() => {
  const saved = localStorage.getItem("ui:dark");
  if (saved === "1" || (saved === null && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    isDark.value = true;
    document.documentElement.classList.add("dark");
  }
  try { savedSearches.value = JSON.parse(localStorage.getItem("inbox:savedSearches") || "[]"); } catch { }

  // initial fetch
  fetchList();

  window.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  attachments.value.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
});

/* =========================
   Exposed (used by template)
   ========================= */
const tabs = [
  { key: "new", label: "Nouveaux", icon: "fas fa-inbox" },
  { key: "read", label: "Lus", icon: "fas fa-envelope-open-text" },
  { key: "handled", label: "Traités", icon: "fas fa-clipboard-check" },
  { key: "archived", label: "Archivés", icon: "fas fa-box-archive" },
  { key: "all", label: "Tous", icon: "fas fa-layer-group" },
];

// save search
function saveCurrentSearch() {
  if (!q.value) return;
  const arr = [...new Set([q.value, ...savedSearches.value])].slice(0, 8);
  savedSearches.value = arr;
  localStorage.setItem("inbox:savedSearches", JSON.stringify(arr));
  toast.success("Recherche enregistrée.");
}
function applySaved(s: string) { q.value = s; onSearch(); }
function removeSaved(i: number) {
  const arr = [...savedSearches.value.slice(0, i), ...savedSearches.value.slice(i + 1)];
  savedSearches.value = arr;
  localStorage.setItem("inbox:savedSearches", JSON.stringify(arr));
}

/* Pagination */
function prev() { if (page.value > 1) { page.value = page.value - 1; fetchList(); } }
function next() { page.value = page.value + 1; fetchList(); }
</script>