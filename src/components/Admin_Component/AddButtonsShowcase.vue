<template>
  <section class="min-h-[100dvh] lg:h-[calc(100dvh-120px)] px-3 sm:px-6 py-4">
    <div
      class="h-full min-h-0 rounded-3xl overflow-visible grid grid-cols-1 lg:grid-cols-[360px,1fr] xl:grid-cols-[420px,1fr] gap-4 lg:gap-5
             bg-gradient-to-br from-white via-white to-brand-50/40 border border-slate-200/70
             shadow-[0_10px_30px_-10px_rgba(0,0,0,.15)]
             dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 dark:border-slate-700 dark:shadow-none">

      <!-- SIDEBAR (Left) -->
      <aside class="relative flex flex-col min-h-0 border-r border-transparent">

        <!-- Top bar (sticky) -->
        <div
          class="sticky top-0 z-20 p-3 sm:p-4 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/60
                 dark:bg-slate-900/80">
          <div class="flex items-center gap-2">
            <!-- Toggle (mobile) -->
            <button
              class="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-2xl border border-slate-200/70 bg-white text-slate-600 hover:shadow-sm active:scale-[.98] transition
                     dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
              @click="sidebarOpen = !sidebarOpen"
              :aria-expanded="sidebarOpen"
              aria-label="Ouvrir/fermer la sidebar">
              <i :class="sidebarOpen ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
            </button>

            <!-- Search -->
            <div class="relative flex-1">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"></i>
              <input
                ref="searchInput"
                v-model.trim="q"
                @input="onSearchInput"
                @keyup.enter="onSearch"
                type="text"
                placeholder="Rechercher (nom, email, objet, message)…"
                aria-label="Rechercher"
                class="w-full pl-9 pr-10 py-2.5 rounded-2xl border border-slate-200/70 bg-white
                       focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300
                       shadow-[0_1px_0_rgba(0,0,0,.03)] transition
                       dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-400" />
              <button
                v-if="q"
                @click="clearSearch"
                class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition
                       dark:text-slate-300 dark:hover:bg-slate-700"
                title="Effacer la recherche"
                aria-label="Effacer la recherche">
                <i class="fas fa-xmark"></i>
              </button>
            </div>

            <button
              @click="refresh"
              class="hidden sm:inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              :disabled="loadingList"
              title="Rafraîchir">
              <i :class="loadingList ? 'fas fa-spinner animate-spin' : 'fas fa-rotate-right'"></i>
            </button>
          </div>

          <!-- Quick filters + Saved searches -->
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <button
              class="h-7 px-3 rounded-full text-[11px] font-medium border transition-all
                     bg-white text-slate-600 hover:bg-slate-50 border-slate-200
                     dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700"
              @click="toggleToken('has:attachment')"
              :aria-pressed="hasToken('has:attachment')"
              aria-label="Filtrer avec pièces jointes">
              <i class="fas fa-paperclip mr-1"></i> Avec PJ
              <i v-if="hasToken('has:attachment')" class="fas fa-check ml-1 text-brand-600"></i>
            </button>

            <div class="mx-2 h-5 w-px bg-gradient-to-b from-transparent via-slate-300 to-transparent dark:via-slate-700"></div>

            <!-- Saved searches -->
            <button
              class="h-7 px-3 rounded-full text-[11px] font-medium border transition-all
                     bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100
                     dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30"
              @click="saveCurrentSearch"
              :disabled="!q">
              <i class="fas fa-bookmark mr-1"></i> Enregistrer
            </button>
            <template v-for="(s, i) in savedSearches" :key="'sv-'+i">
              <span
                class="inline-flex items-center h-7 px-2.5 rounded-full text-[11px] bg-white border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                <button class="mr-1 underline" @click="applySaved(s)">{{ s }}</button>
                <button class="ml-1 opacity-70 hover:opacity-100" @click="removeSaved(i)" title="Supprimer"><i class="fas fa-times"></i></button>
              </span>
            </template>
          </div>

          <!-- Fancy divider -->
          <div class="mt-3 h-px bg-gradient-to-r from-transparent via-brand-300/50 to-transparent rounded-full dark:via-brand-400/40"></div>

          <!-- Status chips -->
          <div class="pt-3 flex flex-wrap gap-2">
            <button
              v-for="t in tabs"
              :key="t.key"
              @click="switchStatus(t.key)"
              class="h-8 px-3 rounded-full text-xs font-medium border transition-all focus:outline-none focus:ring-4 ring-brand-300/45
                     dark:text-slate-200 dark:border-slate-700"
              :class="status === t.key
                ? 'bg-brand-50 text-brand-700 border-brand-200 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_1px_2px_rgba(16,24,40,.06)] dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30'
                : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'">
              <i :class="t.icon" class="mr-2"></i>{{ t.label }}
            </button>
          </div>
        </div>

        <!-- Bulk bar -->
        <div
          class="px-3 sm:px-4 py-2 text-sm text-slate-600 flex items-center justify-between bg-gradient-to-r from-white/0 via-white to-white/0 lg:sticky lg:top-[140px] z-10
                 dark:text-slate-300 dark:via-slate-900 dark:to-slate-900">
          <div>
            <span class="font-semibold text-slate-800 dark:text-slate-100">{{ selectedIds.length }}</span>
            sélection(s)
            <button
              class="ml-2 text-brand-700 hover:text-brand-800 underline underline-offset-2 disabled:opacity-40
                     dark:text-brand-300 dark:hover:text-brand-200"
              @click="selectedIds = []"
              :disabled="!selectedIds.length">
              Effacer la sélection
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              @click="bulkSetStatus(selectedIds, 'read')"
              :disabled="!selectedIds.length || loadingList">
              <i class="fas fa-envelope-open-text"></i> Marquer lu
            </button>
            <button
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              @click="bulkSetStatus(selectedIds, 'archived')"
              :disabled="!selectedIds.length || loadingList">
              <i class="fas fa-box-archive"></i> Archiver
            </button>
            <button
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 disabled:opacity-50 active:scale-[.98] transition
                     dark:text-rose-300 dark:bg-slate-800 dark:border-rose-800/60 dark:hover:bg-slate-700"
              @click="confirmBulkDelete"
              :disabled="!selectedIds.length || loadingList">
              <i class="fas fa-trash"></i> Supprimer
            </button>
          </div>
        </div>

        <!-- List -->
        <div
          ref="listScroll"
          class="relative flex-1 min-h-0 overflow-y-auto px-2 pb-2"
          :class="sidebarOpen ? 'block' : 'hidden lg:block'">
          <!-- Scroll shadows -->
          <div class="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-slate-900/5 to-transparent dark:from-black/25"></div>
          <div class="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-slate-900/5 to-transparent dark:from-black/25"></div>

          <!-- Skeleton -->
          <ul v-if="loadingList" class="space-y-2 pt-2 animate-pulse">
            <li
              v-for="n in 6"
              :key="'sk' + n"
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
                  <li
                    v-for="it in grp.items"
                    :key="it.id"
                    class="group rounded-2xl border border-slate-200/70 bg-white hover:border-brand-200 hover:shadow-[0_8px_28px_-12px_rgba(16,24,40,.18)] transition cursor-pointer
                           dark:bg-slate-800 dark:border-slate-700 dark:hover:border-brand-400/30"
                    :class="current?.id === it.id ? 'ring-2 ring-brand-300/60 border-brand-200 bg-brand-50/40 dark:ring-brand-500/35 dark:bg-brand-400/10 dark:border-brand-400/30' : ''"
                    @click="openThread(it.id)"
                    :aria-selected="current?.id === it.id"
                    role="button">
                    <div class="px-3 sm:px-4 py-3">
                      <div class="flex items-start gap-3">
                        <input
                          type="checkbox"
                          class="mt-1 accent-brand-600 cursor-pointer"
                          :value="it.id"
                          @click.stop
                          v-model="selectedIds" />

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
                              {{ fmtDate(it.created_at) }}
                            </div>
                          </div>

                          <div class="mt-0.5 truncate text-sm text-slate-800 dark:text-slate-200" v-html="hl(it.sujet || '(sans objet)')"></div>
                          <div class="truncate text-xs text-slate-500 dark:text-slate-400" v-html="hl(it.message)"></div>

                          <div class="mt-2 flex items-center gap-1 flex-wrap">
                            <span
                              class="inline-flex items-center rounded-full px-2 py-[2px] text-[11px]"
                              :class="badgeClass(it.status)">
                              {{ it.status }}
                            </span>

                            <!-- Attachments badge (list) -->
                            <span
                              v-if="Number(it.attachments_count) > 0"
                              class="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2 py-[2px] text-[11px]
                                     dark:bg-slate-700 dark:text-slate-200">
                              <i class="fas fa-paperclip mr-1"></i>{{ it.attachments_count }}
                            </span>

                            <span
                              v-for="lab in it.labels || []"
                              :key="lab"
                              class="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2 py-[2px] text-[11px]
                                     dark:bg-slate-700 dark:text-slate-200">
                              <i class="fas fa-tag mr-1"></i>{{ lab }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="h-px bg-gradient-to-r from-transparent via-slate-200/70 to-transparent dark:via-slate-700/70"></div>
                    <div class="px-4 py-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span class="flex items-center gap-1"><i class="fas fa-message"></i> {{ it.message_count || 1 }} msg</span>
                      <span class="flex items-center gap-1"><i class="fas fa-language"></i> {{ it.langue || 'fr' }}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </template>

            <div v-if="!loadingList && !items.length" class="p-6 text-center text-slate-500 dark:text-slate-400">
              Aucun message.
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="px-3 sm:px-4 py-3 border-t border-transparent bg-white/70 dark:bg-slate-900/80">
          <div
            class="rounded-2xl bg-white/80 border border-slate-200/70 px-3 py-2 flex items-center justify-between text-sm text-slate-600 shadow-sm
                   dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
            <div>Page {{ page }} — {{ items.length }} affiché(s)</div>
            <div class="flex items-center gap-2">
              <button
                @click="prev"
                :disabled="page <= 1 || loadingList"
                class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                       dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700">
                <i class="fas fa-arrow-left"></i> Précédent
              </button>
              <button
                @click="next"
                :disabled="loadingList"
                class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 active:scale-[.98] transition
                       dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700">
                Suivant <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- CONTENT (Right) -->
      <main class="flex flex-col min-h-0 min-w-0">
        <!-- Header thread -->
        <div
          class="sticky top-0 z-10 px-4 pr-6 py-4 border-b border-transparent bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/80">
          <div class="flex items-center justify-between">
            <div class="min-w-0">
              <div
                class="inline-flex items-center gap-2 rounded-2xl px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200
                       dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30">
                <i class="fas fa-inbox"></i>
                <span class="truncate">{{ current?.sujet || 'Sélectionne un message' }}</span>
              </div>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 truncate">
                <span class="inline-flex items-center gap-2 font-medium dark:text-slate-100">
                  <span
                    v-if="current"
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
                @click="showShortcuts = true"
                title="Raccourcis (?).">
                <i class="fas fa-keyboard"></i>
              </button>

              <!-- Dark mode toggle -->
              <button
                class="inline-flex items-center justify-center w-10 h-10 rounded-xl border bg-white text-slate-700 hover:bg-slate-50 transition
                       border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-700"
                @click="toggleDark"
                :title="isDark ? 'Mode clair' : 'Mode sombre'">
                <i :class="isDark ? 'fas fa-sun' : 'fas fa-moon'"></i>
              </button>

              <button
                class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 disabled:opacity-50 active:scale-[.98] transition
                       dark:text-brand-200 dark:bg-brand-400/15 dark:border-brand-400/30 dark:hover:bg-brand-400/25"
                :disabled="!current"
                @click="markStatus('handled')"
                title="Marquer traité">
                <i class="fas fa-clipboard-check"></i> Traité
              </button>
            </div>
          </div>
          <div class="mt-4 h-px bg-gradient-to-r from-transparent via-brand-300/50 to-transparent rounded-full dark:via-brand-400/40"></div>
        </div>

        <!-- Messages -->
        <div
          ref="threadScroll"
          class="relative flex-1 min-h-0 overflow-y-auto px-4 pr-6 py-4 space-y-4 overscroll-contain"
          @paste="onPasteInComposer">
          <div class="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-slate-900/5 to-transparent dark:from-black/25"></div>
          <div class="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-slate-900/5 to-transparent dark:from-black/25"></div>

          <!-- Skeleton thread -->
          <div v-if="loadingThread" class="space-y-3">
            <div class="rounded-3xl border border-slate-200/70 bg-white p-4 dark:bg-slate-800 dark:border-slate-700 animate-pulse">
              <div class="h-4 w-1/3 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div class="h-3 w-2/3 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
            <div class="rounded-3xl border border-slate-200/70 bg-white p-4 dark:bg-slate-800 dark:border-slate-700 animate-pulse">
              <div class="h-3 w-1/2 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div class="h-3 w-3/4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          </div>

          <template v-else-if="thread">
            <div class="text-[11px] text-slate-500 dark:text-slate-400 text-center my-2" v-if="thread.replies?.length">
              — Timeline —
            </div>

            <!-- Inbox -->
            <article class="rounded-3xl border border-slate-200/70 bg-white shadow-sm p-4 dark:bg-slate-800 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <div class="text-sm text-slate-600 dark:text-slate-300">
                  <span class="font-medium dark:text-slate-100">{{ thread.inbox?.nom }}</span>
                  <span class="text-slate-400"> — </span>
                  <span>{{ thread.inbox?.email }}</span>
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ fmtDate(thread.inbox.created_at) }}</div>
              </div>
              <h4 class="mt-2 text-slate-900 dark:text-slate-100 font-semibold">{{ thread.inbox?.sujet || '(sans objet)' }}</h4>
              <div class="mt-2 prose prose-sm max-w-none dark:prose-invert" v-html="renderEmail(thread.inbox)"></div>

              <div v-if="(thread.inbox.attachments || []).length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip
                  v-for="(a, i) in thread.inbox.attachments"
                  :key="'inbox-a-' + i"
                  :file="a"
                  :clickable="true" />
              </div>
            </article>

            <!-- Replies -->
            <article
              v-for="r in thread.replies"
              :key="r.id"
              :class="[
                'rounded-3xl p-4 shadow-sm',
                r.status === 'received'
                  ? 'border border-slate-200/70 bg-white dark:bg-slate-800 dark:border-slate-700'
                  : 'border border-brand-100 bg-brand-50/40 dark:border-brand-400/30 dark:bg-brand-400/10'
              ]">
              <div class="flex items-center justify-between text-sm">
                <div :class="r.status === 'received' ? 'text-slate-700 dark:text-slate-200' : 'text-brand-800 dark:text-brand-200'">
                  <i :class="r.status === 'received' ? 'fas fa-inbox mr-2 text-slate-500' : 'fas fa-paper-plane mr-2 text-brand-600'"></i>
                  {{ r.status === 'received' ? 'Message reçu' : 'Réponse envoyée' }}
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ fmtDate(r.created_at) }}</div>
              </div>

              <h5 class="mt-1 font-semibold text-slate-900 dark:text-slate-100">{{ r.subject }}</h5>
              <div class="mt-1 prose prose-sm max-w-none dark:prose-invert" v-html="renderEmail(r)"></div>

              <div v-if="(r.attachments || []).length" class="mt-3 flex flex-wrap gap-2">
                <AttachmentChip
                  v-for="(a, i) in r.attachments"
                  :key="'rep-a-' + r.id + '-' + i"
                  :file="a"
                  :clickable="true" />
              </div>

              <div class="mt-3 flex items-center gap-2 text-[11px]">
                <span
                  class="inline-flex items-center rounded-full px-2 py-[2px]"
                  :class="r.status === 'sent'
                    ? 'bg-emerald-100 text-emerald-700'
                    : r.status === 'failed'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'">
                  {{ r.status }}
                </span>
                <span v-if="r.last_error" class="text-rose-600">Erreur: {{ r.last_error }}</span>
              </div>
            </article>

            <!-- Auto-scroll sentinel -->
            <div ref="bottomSentinel" aria-hidden="true"></div>
          </template>

          <p v-else class="text-slate-500 dark:text-slate-400 text-sm">Choisis un message dans la liste pour afficher le fil.</p>
        </div>

        <!-- Composer -->
        <div
          class="relative border-t border-transparent px-4 pr-6 py-4 bg-white/80 dark:bg-slate-900/80"
          v-if="current">
          <!-- Fine progress bar -->
          <div v-if="sending" class="absolute left-0 right-0 top-0 h-0.5" aria-live="polite">
            <div class="h-full bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" :style="{ width: progress + '%' }"></div>
          </div>

          <form @submit.prevent="sendReply" class="space-y-3">
            <div class="grid md:grid-cols-[1fr,240px] gap-3">
              <input
                v-model.trim="reply.subject"
                type="text"
                placeholder="Objet de la réponse"
                aria-label="Objet de la réponse"
                class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300 transition
                       dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" />

              <!-- Templates popover -->
              <div class="relative">
                <button
          type="button"
          class="w-full inline-flex items-center justify-between rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 transition
                 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
          @click="templatesOpen = !templatesOpen">
                  <span class="text-left text-sm">— Modèles —</span>
                  <i :class="templatesOpen ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
                </button>

                <div
                  v-if="templatesOpen"
                  class="absolute z-20 mt-2 w-[min(92vw,360px)] right-0 rounded-xl border border-slate-200 bg-white shadow-lg p-2
                         dark:bg-slate-800 dark:border-slate-700">
                  <button
                    type="button"
                    class="w-full text-left rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-700"
                    @click="applyTemplate('ack')">
                    <div class="text-sm font-medium">Accusé de réception</div>
                    <div class="text-xs text-slate-500 line-clamp-2">Merci pour votre message. Nous revenons vers vous…</div>
                  </button>
                  <button
                    type="button"
                    class="w-full text-left rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-700"
                    @click="applyTemplate('meeting')">
                    <div class="text-sm font-medium">Proposer un call</div>
                    <div class="text-xs text-slate-500 line-clamp-2">Seriez-vous disponible pour un bref appel ?</div>
                  </button>
                </div>
              </div>
            </div>

            <textarea
              v-model.trim="reply.message"
              rows="5"
              placeholder="Ton message…"
              aria-label="Message"
              class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-4 ring-brand-300/45 focus:border-brand-300 transition
                     dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
              @paste="onPasteInComposer"></textarea>

            <!-- Dropzone -->
            <div
              class="rounded-2xl border-2 border-dashed transition p-4 bg-white
                     dark:bg-slate-800 dark:border-slate-700
                     min-h-[140px] sm:min-h-[160px] cursor-pointer grid content-center"
              :class="dragActive ? 'border-brand-400 bg-brand-50/50 dark:bg-brand-400/10' : 'border-slate-300 hover:border-slate-400 dark:hover:border-slate-600'"
              @dragenter.prevent="onDragEnter"
              @dragover.prevent="onDragOver"
              @dragleave.prevent="onDragLeave"
              @drop.prevent="onDrop"
              @click="openFileDialog"
              @keydown.enter.prevent="openFileDialog"
              @keydown.space.prevent="openFileDialog"
              role="button"
              tabindex="0"
              aria-label="Zone d’ajout de pièces jointes">
              <div class="flex items-center gap-3 text-slate-600 dark:text-slate-300 justify-center">
                <i class="fas fa-paperclip text-slate-500 dark:text-slate-400"></i>
                <div class="text-sm">
                  <div class="font-medium">
                    Glisse-dépose / Clique / <kbd class="kbd">Ctrl</kbd>+<kbd class="kbd">V</kbd> pour coller une image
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
                <div
                  v-for="(a, idx) in attachments"
                  :key="a.uid"
                  class="flex items-center gap-3 rounded-2xl border p-2 bg-white shadow-sm border-slate-200/80
                         dark:bg-slate-800 dark:border-slate-700">
                  <div class="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                    <img
                      v-if="a.previewUrl && isImage(a.mime || a.name)"
                      :src="a.previewUrl"
                      class="w-full h-full object-cover"
                      loading="lazy" />
                    <i v-else class="fas fa-file text-slate-500 dark:text-slate-300"></i>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{{ a.name }}</div>
                    <div class="text-xs text-slate-500 dark:text-slate-400">{{ prettyBytes(a.size) }}</div>

                    <div v-if="a.uploading" class="mt-1">
                      <div class="h-1.5 bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
                        <div class="h-1.5 bg-brand-600 rounded transition-all duration-200" :style="{ width: (a.progress || 1) + '%' }"></div>
                      </div>
                      <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {{ Math.round(a.progress || 1) }}%
                      </div>
                    </div>

                    <div v-if="a.error" class="mt-1 text-[11px] text-rose-600">Erreur: {{ a.error }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      v-if="a.uploading"
                      type="button"
                      class="text-amber-600 hover:text-amber-700"
                      @click="cancelUpload(idx)"
                      title="Annuler l’upload">
                      <i class="fas fa-circle-xmark"></i>
                    </button>
                    <button
                      type="button"
                      class="text-slate-500 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400"
                      @click="removeAttachment(idx)"
                      title="Retirer la pièce jointe">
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
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:scale-[.98] transition
                         dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                  @click="resetComposer">
                  Annuler
                </button>
                <button
                  type="submit"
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
    <div v-if="showShortcuts" class="fixed inset-0 z-50 grid place-items-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="showShortcuts = false"></div>
      <div class="relative w-full max-w-md rounded-2xl bg-white p-4 shadow-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
        <h3 class="text-lg font-semibold mb-2">Raccourcis clavier</h3>
        <ul class="text-sm space-y-1 text-slate-600 dark:text-slate-300">
          <li><kbd class="kbd">F</kbd> Focus recherche</li>
          <li><kbd class="kbd">J</kbd> / <kbd class="kbd">K</kbd> Suivant / Précédent</li>
          <li><kbd class="kbd">G</kbd> Répondre</li>
          <li><kbd class="kbd">U</kbd> Marquer lu</li>
          <li><kbd class="kbd">⌘/Ctrl + Backspace</kbd> Supprimer</li>
          <li><kbd class="kbd">⌘/Ctrl + ⇧ + A</kbd> Archiver</li>
          <li><kbd class="kbd">?</kbd> Ouvrir cette aide</li>
        </ul>
        <div class="mt-3 text-right">
          <button class="px-3 py-1.5 rounded-lg border text-sm dark:border-slate-700" @click="showShortcuts = false">
            Fermer
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { useToast } from "vue-toastification";
import { mapState, mapActions, mapWritableState } from "pinia";
import { useInbox } from "@/store/inbox";

/* ---------- AttachmentChip ---------- */
import { defineComponent, h, computed, PropType, nextTick, watch } from "vue";

interface FileLike {
  name?: string;
  mime?: string;
  url?: string;
  path?: string;
}

/* ✅ PJ chip */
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
    const href = computed(() => props.file?.url || props.file?.path || "#");
    const label = computed(() => props.file?.name || "fichier");

    return () => {
      const imgOrIcon =
        isImg.value && href.value
          ? h("img", { src: href.value, class: "w-full h-full object-cover" })
          : h("i", { class: "fas fa-paperclip text-slate-500 dark:text-slate-300 text-xs" });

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
          { class: "text-xs text-slate-700 dark:text-slate-200 truncate max-w-[180px]" },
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

/* debounce util */
function makeDebounced(ctx: any, fn: Function, wait = 350) {
  let t: any;
  return (...args: any[]) => {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(ctx, args), wait);
  };
}

/* small util: escape HTML for highlight */
function escapeHtml(s: string = ""): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return String(s).replace(/[&<>"']/g, (ch) => map[ch]);
}

/* date grouping helpers */
function startOfDay(d: any) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function isToday(d: any) { const x = new Date(d); return startOfDay(x).getTime() === startOfDay(Date.now()).getTime(); }
function isThisWeek(d: any) {
  const x = new Date(d);
  const now = new Date();
  const diff = (Number(now) - Number(x)) / (1000 * 60 * 60 * 24);
  return diff < 7 && !isToday(x);
}

export default defineComponent({
  name: "AdminContactInbox",
  components: { AttachmentChip },
  data() {
    return {
      isDark: false,
      sidebarOpen: true,
      progress: 0,
      toast: useToast(),
      templatesOpen: false,
      showShortcuts: false,

      // sélection/bulk côté UI
      selectedIds: [] as number[],
      // recherches sauvegardées (affichées dans la barre)
      savedSearches: [] as string[],

      // composer & uploads (local UI)
      reply: { subject: "", message: "", template: "" },
      attachments: [] as any[],
      dragActive: false, sending: false,

      MAX_FILES: 8, MAX_SIZE: 10 * 1024 * 1024,
      acceptMimes: "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar",

      uploadControllers: {} as Record<string, AbortController>,
      _debouncedFetch: null as any,
    };
  },

  /* ====== Pinia bindings ====== */
  computed: {
    // writable: v-model sur q/status/page/pageSize
    ...mapWritableState(useInbox, ["q", "status", "page", "pageSize"]),
    // lecture simple
    ...mapState(useInbox, ["loadingList", "items", "total", "current", "thread", "loadingThread"]),

    /* --- group items by date (local) --- */
    groupedItems(): any[] {
      const key = (it: any) =>
        (it?.last_incoming_at ||
          it?.last_outgoing_at ||
          it?.updated_at ||
          it?.created_at);

      const sorted = [...this.items].sort((a: any, b: any) => {
        const ka = new Date(key(a) || 0).getTime();
        const kb = new Date(key(b) || 0).getTime();
        return kb - ka;
      });

      const today: any[] = [];
      const week: any[] = [];
      const older: any[] = [];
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
    },

    canSend(): boolean { return !!(this.reply.subject && this.reply.message && this.current?.id); },
    hasUploading(): boolean { return this.attachments.some((a: any) => a.uploading); },
  },

  watch: {
    status() { this.page = 1; this.fetchList(); },
    "reply.template"(k: string) {
      if (k === "ack") {
        this.reply.subject ||= "Accusé de réception";
        this.reply.message ||= "Bonjour,\n\nMerci pour votre message. Nous revenons vers vous très vite.\n\nCordialement,\nH&S Conseil";
      } else if (k === "meeting") {
        this.reply.subject ||= "Proposition d’échange";
        this.reply.message ||= "Bonjour,\n\nMerci pour votre prise de contact. Seriez-vous disponible pour un bref appel ?\n\nCordialement,\nH&S Conseil";
      }
    },
    // 🔽 auto-scroll quand le thread (et ses replies) changent
    thread: {
      deep: true,
      handler() {
        nextTick(() => this.scrollThreadToEnd());
      },
    },
    // 🔽 autosave draft par thread
    current: {
      immediate: true,
      handler() {
        this.loadDraft();
        nextTick(() => this.scrollThreadToEnd());
      },
    },
    reply: {
      deep: true,
      handler() { this.saveDraft(); },
    },
  },

  mounted() {
    // thème
    const saved = localStorage.getItem("ui:dark");
    if (saved === "1" || (saved === null && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      this.isDark = true;
      document.documentElement.classList.add("dark");
    }

    // hydrate recherches sauvegardées
    try { this.savedSearches = JSON.parse(localStorage.getItem("inbox:savedSearches") || "[]"); } catch {}

    // recherche debounced → utilise le store
    this._debouncedFetch = makeDebounced(this, () => { this.page = 1; this.fetchList(); }, 350);

    // première charge
    this.fetchList();

    window.addEventListener("keydown", this.onKey);
  },

  beforeUnmount() {
    window.removeEventListener("keydown", this.onKey);
    this.attachments.forEach((a: any) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
  },

  methods: {
    // ---- actions du store
    ...mapActions(useInbox, ["fetchList", "openThread", "markStatus", "bulkSetStatus"]),

    /* ---------- Render email safely ---------- */
    renderEmail(m: { body_html?: string | null; body_text?: string | null; message?: string | null }) {
      if (m?.body_html && m.body_html.trim()) return m.body_html;

      const raw = (m?.body_text ?? m?.message ?? "") as string;
      if (!raw) return "<em>(vide)</em>";

      const esc = (s: string) =>
        s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

      let html = esc(raw)
        .replace(/\bhttps?:\/\/[^\s<]+/gi, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`)
        .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, e => `<a href="mailto:${e}" rel="noopener noreferrer">${e}</a>`);

      const lines = html.split(/\r?\n/);
      const out: string[] = [];
      let quote: string[] = [];

      const flushQuote = () => {
        if (!quote.length) return;
        out.push(
          `<details class="quoted"><summary>Texte cité</summary><blockquote>${quote.join("\n")}</blockquote></details>`
        );
        quote = [];
      };

      for (const line of lines) {
        if (/^(&gt;\s?)/.test(line)) quote.push(line);
        else { flushQuote(); out.push(line); }
      }
      flushQuote();

      return out.join("\n").replace(/\n/g, "<br>");
    },

    /* ----- THEME ----- */
    toggleDark() {
      this.isDark = !this.isDark;
      document.documentElement.classList.toggle("dark", this.isDark);
      localStorage.setItem("ui:dark", this.isDark ? "1" : "0");
    },

    /* ----- STYLE HELPERS ----- */
    badgeClass(s: string) {
      if (s === "new") return "bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300";
      if (s === "read") return "bg-sky-100 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300";
      if (s === "handled") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300";
      if (s === "archived") return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
      return "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
    },
    fmtDate(d?: string) { try { return new Date(d as any).toLocaleString(); } catch { return d || "—"; } },
    prettyBytes(n = 0) {
      const units = ["B", "KB", "MB", "GB"]; let i = 0, v = Number(n) || 0;
      while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
      return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
    },
    isImage(m?: string) { return /(^image\/)|(\.(png|jpe?g|gif|webp|avif|svg)$)/i.test(m || ""); },
    initials(s = "") {
      const parts = (s || "").trim().split(/\s+/).filter(Boolean);
      const a = (parts[0] || "").charAt(0);
      const b = (parts[1] || "").charAt(0);
      return (a + b || (s || "?").charAt(0)).toUpperCase();
    },

    /* ----- SEARCH / FILTER ----- */
    switchStatus(k: any) { this.status = k; }, // déclenche watcher → fetch
    onSearchInput() { this._debouncedFetch?.(); },
    onSearch()