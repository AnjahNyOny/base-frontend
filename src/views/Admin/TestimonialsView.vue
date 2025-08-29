<!-- src/views/TestimonialsModerationModal.vue -->
<template>
  <section class="h-full min-h-0 flex flex-col p-4 sm:p-6">
    <div
      class="h-full min-h-0 flex flex-col rounded-3xl overflow-hidden
             bg-white/85 backdrop-blur-xl border border-slate-200/70
             shadow-[0_18px_56px_-18px_rgba(0,0,0,.28)]
             dark:bg-slate-900/65 dark:border-slate-700 dark:shadow-none"
    >
      <!-- ===== Header sticky ===== -->
      <header
        class="sticky top-0 z-10 px-4 sm:px-6 pt-4 pb-3
               bg-gradient-to-b from-white/90 to-white/60
               border-b border-slate-200/70
               dark:from-slate-900/85 dark:to-slate-900/60 dark:border-slate-700"
      >
        <!-- Ligne 1 : breadcrumb + actions -->
        <div class="flex items-center justify-between gap-3">
          <!-- Breadcrumb -->
          <nav class="hidden md:flex items-center text-[13px] text-ink-500 dark:text-slate-400">
            <span class="hover:text-ink-700 dark:hover:text-slate-200 cursor-default">Admin</span>
            <i class="fa-solid fa-chevron-right mx-2 text-slate-300"></i>
            <span class="text-ink-700 dark:text-slate-100 font-medium">Témoignages</span>
          </nav>

          <div class="ml-auto flex items-center gap-2">
            <button
              class="h-10 px-3 rounded-2xl border bg-white text-ink-700 hover:bg-slate-50
                     border-slate-200 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              :title="isDark ? 'Mode clair' : 'Mode sombre'"
              @click="toggleDark"
            >
              <i :class="isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
            </button>
          </div>
        </div>

        <!-- Ligne 2 : titre + search premium -->
        <div class="mt-2 flex flex-col lg:flex-row lg:items-center gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span
              class="inline-flex h-12 w-12 items-center justify-center rounded-2xl
                     text-white bg-brand-600 ring-1 ring-brand-400/40 shrink-0"
            >
              <i class="fas fa-comments"></i>
            </span>
            <div class="min-w-0">
              <h1 class="text-xl sm:text-2xl font-semibold text-ink-800 dark:text-slate-100 truncate">
                Modération des témoignages
              </h1>
              <p class="text-[12px] text-ink-500 dark:text-slate-400">
                Langue : <strong class="text-ink-700 dark:text-slate-200">{{ langue.toUpperCase() }}</strong>
              </p>
            </div>
          </div>

          <!-- Recherche “field/control” premium -->
          <div class="lg:ml-auto flex items-center gap-2 w-full lg:w-auto">
            <div class="field w-[min(480px,96vw)]">
              <div class="control control--pill" :class="{ 'has-ok': q.length>0 }">
                <i class="fas fa-magnifying-glass control-ico"></i>
                <input
                  ref="searchInput"
                  v-model.trim="q"
                  @keyup.enter="onSearch"
                  type="text"
                  id="f-q"
                  placeholder=" "
                  autocomplete="off"
                  class="control-input"
                />
                <label class="control-label" for="f-q">Rechercher (nom, email, texte)…</label>

                <!-- Clear -->
                <button
                  v-if="q"
                  type="button"
                  class="control-clear"
                  title="Effacer"
                  @click="q=''; onSearch()"
                >
                  <i class="fa-solid fa-xmark"></i>
                </button>

                <div class="control-hint">
                  <span class="hint-count">{{ q.length }}/200</span>
                </div>
              </div>
            </div>

            <button
              @click="onSearch"
              :disabled="loading"
              class="inline-flex items-center gap-2 h-10 px-4 rounded-2xl
                     text-ink-700 bg-white border border-slate-200
                     hover:bg-slate-50 disabled:opacity-60 active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              title="Rafraîchir"
            >
              <i :class="loading ? 'fas fa-spinner animate-spin' : 'fas fa-rotate-right'"></i>
              <span class="hidden sm:inline">Rafraîchir</span>
            </button>
          </div>
        </div>

        <!-- Ligne 3 : Tabs + chips stats homogènes -->
        <div class="mt-3 flex flex-col gap-3">
          <!-- Tabs -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-for="t in tabs"
              :key="t.key"
              @click="switchTab(t.key)"
              class="h-9 px-4 rounded-full text-sm font-medium border transition-all
                     focus:outline-none focus:ring-4 ring-brand-300/35
                     dark:text-slate-200 dark:border-slate-700"
              :class="tab === t.key
                ? 'bg-white text-ink-900 border-slate-200 shadow-sm dark:bg-slate-800 dark:border-slate-600'
                : 'bg-slate-50/70 text-ink-600 hover:bg-slate-100 border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-700'"
            >
              <i :class="t.icon" class="mr-2 text-[12px]"></i>
              {{ t.label }}
              <span
                v-if="count[t.key] !== undefined"
                class="ml-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[11px]"
                :class="tab === t.key ? 'bg-brand-600 text-white' : 'bg-slate-200 text-ink-700 dark:bg-slate-700 dark:text-slate-100'"
              >
                {{ count[t.key] }}
              </span>
            </button>
          </div>

          <!-- Chips stats -->
          <div class="flex flex-wrap gap-2">
            <div
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[13px]
                     bg-brand-50 text-brand-800 border border-brand-200
                     dark:bg-brand-400/15 dark:text-brand-200 dark:border-brand-400/30"
            >
              <i class="fa-solid fa-inbox"></i>
              <span class="font-medium">À valider</span>
              <span class="ml-1 font-semibold">{{ count.pending ?? 0 }}</span>
            </div>
            <div
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[13px]
                     bg-emerald-50 text-emerald-800 border border-emerald-200
                     dark:bg-emerald-400/15 dark:text-emerald-200 dark:border-emerald-400/30"
            >
              <i class="fa-solid fa-check"></i>
              <span class="font-medium">Approuvés</span>
              <span class="ml-1 font-semibold">{{ count.approved ?? 0 }}</span>
            </div>
            <div
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[13px]
                     bg-slate-50 text-ink-700 border border-slate-200
                     dark:bg-slate-800/60 dark:text-slate-200 dark:border-slate-700"
            >
              <i class="fa-solid fa-layer-group"></i>
              <span class="font-medium">Total</span>
              <span class="ml-1 font-semibold">{{ count.all ?? 0 }}</span>
            </div>
          </div>

          <!-- Alerte d’erreur -->
          <div
            v-if="errorMsg"
            class="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-2 text-rose-700 text-sm flex items-center justify-between"
          >
            <span>{{ errorMsg }}</span>
            <button
              @click="fetchList"
              class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold bg-white border border-rose-200 hover:bg-rose-100"
            >
              <i class="fas fa-rotate-right"></i> Réessayer
            </button>
          </div>
        </div>
      </header>

      <!-- ===== Toolbar ===== -->
      <div
        class="px-4 sm:px-6 py-3 flex flex-wrap gap-2 items-center justify-between text-sm
               bg-white/75 border-b border-slate-200/70
               dark:bg-slate-900/65 dark:border-slate-700"
      >
        <div class="text-ink-600 dark:text-slate-300">
          <span class="font-semibold text-ink-800 dark:text-slate-100">{{ selectedIds.length }}</span> sélection(s)
          <span class="mx-2 text-slate-300">•</span>
          <button
            class="underline underline-offset-2 text-ink-600 hover:text-ink-800 disabled:opacity-40
                   dark:text-slate-300 dark:hover:text-slate-100"
            @click="clearSelection"
            :disabled="!selectedIds.length"
          >
            Effacer la sélection
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="bulkApprove"
            :disabled="!selectedIds.length || loading"
            class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                   text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
          >
            <i class="fas fa-check"></i> Approuver
          </button>
          <button
            @click="bulkUnapprove"
            :disabled="!selectedIds.length || loading"
            class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                   text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50"
          >
            <i class="fas fa-ban"></i> Retirer
          </button>
          <button
            @click="bulkDelete"
            :disabled="!selectedIds.length || loading"
            class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                   text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
          >
            <i class="fas fa-trash"></i> Supprimer
          </button>
        </div>
      </div>

      <!-- ===== Body scrollable ===== -->
      <div class="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4">
        <!-- Ligne d’infos -->
        <div class="mb-3 flex items-center justify-between text-sm">
          <div class="text-ink-600 dark:text-slate-300">
            Tri :
            <button
              class="ml-2 inline-flex items-center gap-1 rounded-full px-3 py-1
                     border border-slate-200 hover:bg-slate-50
                     dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-100"
              @click="toggleSort"
              :title="sortDesc ? 'Plus récent → plus ancien' : 'Plus ancien → plus récent'"
            >
              <i class="fas" :class="sortDesc ? 'fa-sort-amount-down' : 'fa-sort-amount-up'"></i>
              {{ sortDesc ? 'Récent → Ancien' : 'Ancien → Récent' }}
            </button>
          </div>
          <div class="text-ink-500 dark:text-slate-400">
            Page {{ page }} — {{ rows.length }} affiché(s)
          </div>
        </div>

        <!-- Table -->
        <div
          class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm
                 dark:bg-slate-800 dark:border-slate-700"
        >
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50/80 text-ink-600 dark:bg-slate-800/70 dark:text-slate-300">
              <tr>
                <th class="w-10 p-3 text-left">
                  <input type="checkbox" :checked="allChecked" @change="toggleAll($event)">
                </th>
                <th class="p-3 text-left">Nom</th>
                <th class="p-3 text-left hidden md:table-cell">Email</th>
                <th class="p-3 text-left">Message</th>
                <th class="p-3 text-left hidden md:table-cell">Date</th>
                <th class="p-3 text-left">Statut</th>
                <th class="p-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody v-if="!loading" class="[&>tr:nth-child(even)]:bg-slate-50/40 dark:[&>tr:nth-child(even)]:bg-slate-900/40">
              <tr
                v-for="t in sortedRows"
                :key="t.id"
                class="border-t border-slate-100 dark:border-slate-700/70 hover:bg-brand-50/40 dark:hover:bg-brand-400/10 transition-colors"
              >
                <td class="p-3 align-top">
                  <input type="checkbox" :value="t.id" v-model="selectedIds">
                </td>

                <!-- Inputs de ligne : style harmonisé -->
                <td class="p-3 align-top">
                  <input
                    v-model="t.nom"
                    @change="markDirty(t)"
                    type="text"
                    placeholder="Nom"
                    maxlength="80"
                    class="w-full rounded-xl border border-slate-200 px-3 py-2
                           focus:outline-none focus:ring-4 focus:ring-brand-300/30 focus:border-brand-300
                           dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                </td>
                <td class="p-3 align-top hidden md:table-cell">
                  <input
                    v-model="t.email"
                    @change="markDirty(t)"
                    type="email"
                    placeholder="email@exemple.com"
                    maxlength="120"
                    class="w-full rounded-xl border border-slate-200 px-3 py-2
                           focus:outline-none focus:ring-4 focus:ring-brand-300/30 focus:border-brand-300
                           dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                </td>
                <td class="p-3 align-top">
                  <textarea
                    v-model="t.message"
                    @change="markDirty(t)"
                    rows="2"
                    :maxlength="MESSAGE_MAX"
                    placeholder="Message"
                    class="w-full rounded-xl border border-slate-200 px-3 py-2
                           focus:outline-none focus:ring-4 focus:ring-brand-300/30 focus:border-brand-300
                           dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  ></textarea>
                </td>

                <td class="p-3 align-top hidden md:table-cell text-ink-500 dark:text-slate-400">
                  {{ formatDate(t.created_at) }}
                </td>
                <td class="p-3 align-top">
                  <span
                    v-if="t.est_approuve"
                    class="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2 py-[2px] text-[11px]"
                  ><i class="fa-solid fa-circle-check"></i> approuvé</span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-700 px-2 py-[2px] text-[11px]"
                  ><i class="fa-solid fa-hourglass-half"></i> à valider</span>
                  <span
                    v-if="t._dirty"
                    class="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 px-2 py-[2px] text-[11px] ring-1 ring-amber-200"
                  ><i class="fa-solid fa-pen"></i> modifié</span>
                </td>
                <td class="p-3 align-top text-right whitespace-nowrap">
                  <button
                    v-if="!t.est_approuve"
                    @click="approve(t)"
                    class="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs hover:bg-emerald-700"
                    title="Approuver"
                  >
                    <i class="fas fa-check"></i>
                  </button>
                  <button
                    v-else
                    @click="unapprove(t)"
                    class="px-2.5 py-1 rounded-full bg-amber-600 text-white text-xs hover:bg-amber-700"
                    title="Retirer"
                  >
                    <i class="fas fa-ban"></i>
                  </button>

                  <button
                    @click="saveRow(t)"
                    :disabled="!t._dirty"
                    class="ml-1 px-2.5 py-1 rounded-full bg-brand-600 text-white text-xs hover:bg-brand-700 disabled:opacity-50"
                    title="Sauvegarder la ligne"
                  >
                    <i class="fas fa-floppy-disk"></i>
                  </button>

                  <button
                    @click="remove(t)"
                    class="ml-1 px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs hover:bg-rose-700"
                    title="Supprimer"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>

              <tr v-if="!sortedRows.length">
                <td colspan="7" class="px-5 py-16 text-center">
                  <div class="inline-flex flex-col items-center gap-2">
                    <span
                      class="h-12 w-12 grid place-items-center rounded-2xl
                             bg-slate-100 text-slate-500
                             dark:bg-slate-800 dark:text-slate-300"
                    >
                      <i class="fa-regular fa-message"></i>
                    </span>
                    <div class="text-ink-600 dark:text-slate-300">Aucun témoignage.</div>
                    <button
                      class="mt-1 h-8 px-3 rounded-xl border text-sm
                             bg-white text-ink-700 border-slate-200 hover:bg-slate-50
                             dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                      @click="fetchList"
                    >
                      Recharger
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>

            <!-- Skeleton -->
            <tbody v-else>
              <tr v-for="n in 5" :key="'sk_' + n" class="border-t border-slate-100 dark:border-slate-700/70">
                <td class="p-3"><div class="skel h-4 w-4 rounded-md"></div></td>
                <td class="p-3"><div class="skel h-5 w-40 rounded-md"></div></td>
                <td class="p-3 hidden md:table-cell"><div class="skel h-5 w-52 rounded-md"></div></td>
                <td class="p-3"><div class="skel h-12 w-full rounded-md"></div></td>
                <td class="p-3 hidden md:table-cell"><div class="skel h-5 w-28 rounded-md"></div></td>
                <td class="p-3"><div class="skel h-5 w-24 rounded-md"></div></td>
                <td class="p-3 text-right"><div class="skel h-6 w-28 ml-auto rounded-md"></div></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="mt-4 flex items-center justify-between text-sm text-ink-600 dark:text-slate-300">
          <div>Page {{ page }} — {{ rows.length }} élément(s) affichés</div>
          <div class="flex items-center gap-2">
            <button
              @click="prev"
              :disabled="page <= 1 || loading"
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                     text-ink-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50
                     active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
            >
              <i class="fas fa-arrow-left"></i> Précédent
            </button>
            <button
              @click="next"
              :disabled="loading"
              class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                     text-ink-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50
                     active:scale-[.98] transition
                     dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
            >
              Suivant <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- ===== Footer conseil ===== -->
      <footer
        class="px-4 sm:px-6 py-3 border-t border-slate-200/70 bg-white/75
               dark:bg-slate-900/65 dark:border-slate-700 text-[13px] text-ink-500 dark:text-slate-400"
      >
        Astuce : modifie une ligne puis clique
        <span class="font-semibold text-ink-700 dark:text-slate-200">la disquette</span>
        pour sauvegarder uniquement cette ligne.
      </footer>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

// debounce util
function debounce(fn, wait = 400) {
  let t = null;
  return function (...args) {
    const ctx = this;
    clearTimeout(t);
    t = setTimeout(() => fn.apply(ctx, args), wait);
  };
}

export default {
  name: "TestimonialsModerationModal",
  props: {
    langue: { type: String, default: () => localStorage.getItem("locale") || "fr" },
  },
  data() {
    return {
      toast: useToast(),
      tabs: [
        { key: "pending",  label: "À valider",  icon: "fas fa-inbox" },
        { key: "approved", label: "Approuvés",  icon: "fas fa-check" },
        { key: "all",      label: "Tous",       icon: "fas fa-layer-group" },
      ],
      tab: "pending",
      q: "",
      page: 1,
      pageSize: 20,
      loading: false,
      rows: [],
      selectedIds: [],
      count: { pending: 0, approved: 0, all: 0 },
      sortDesc: true,
      errorMsg: "",
      isDark: document.documentElement.classList.contains("dark"),
      MESSAGE_MAX: 1200,
    };
  },
  computed: {
    allChecked() {
      return this.rows.length > 0 && this.selectedIds.length === this.rows.length;
    },
    sortedRows() {
      const arr = [...this.rows];
      arr.sort((a, b) => {
        const da = new Date(a.created_at || 0).getTime();
        const db = new Date(b.created_at || 0).getTime();
        return this.sortDesc ? db - da : da - db;
      });
      return arr;
    },
  },
  watch: {
    tab()    { this.page = 1; this.fetchList(); },
    langue() { this.page = 1; this.fetchList(); },
    q: {
      handler: debounce(function () { this.page = 1; this.fetchList(); }, 400),
      immediate: false,
    },
  },
  mounted() {
    this.fetchList();
    window.addEventListener("keydown", this.onKey);
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this.onKey);
  },
  methods: {
    toggleDark() {
      const root = document.documentElement;
      root.classList.toggle("dark");
      this.isDark = root.classList.contains("dark");
      try { localStorage.setItem("prefers-dark", this.isDark ? "1" : "0"); } catch {}
    },
    onKey(e) {
      const isMac = navigator.platform?.toUpperCase().includes("MAC");
      const meta  = isMac ? e.metaKey : e.ctrlKey;
      if (meta && e.key.toLowerCase() === "f") { e.preventDefault(); this.$refs.searchInput?.focus(); }
      if (meta && e.key.toLowerCase() === "r") { e.preventDefault(); this.fetchList(); }
    },
    switchTab(k) { this.tab = k; },
    toggleSort() { this.sortDesc = !this.sortDesc; },
    formatDate(d) { if (!d) return "—"; try { return new Date(d).toLocaleString(); } catch { return d; } },
    clearSelection() { this.selectedIds = []; },
    onSearch() { this.page = 1; this.fetchList(); },

    async fetchList() {
      if (typeof this.page === "undefined") this.page = 1;
      const page = Number(this.page) || 1;
      const pageSize = Number(this.pageSize) || 20;

      this.loading = true;
      this.errorMsg = "";
      try {
        const params = { status: this.tab, langue: this.langue, q: this.q || undefined, page, pageSize };
        const { data } = await axios.get(`${API_BASE}/api/temoignages`, { params });
        const list = Array.isArray(data?.temoignages) ? data.temoignages : (Array.isArray(data) ? data : []);
        this.rows = list.map(x => ({ ...x, _dirty: false }));

        if (data?.counts) {
          this.count = { ...this.count, ...data.counts };
        } else {
          this.count = {
            pending:  this.tab === "pending"  ? list.length : this.count.pending,
            approved: this.tab === "approved" ? list.length : this.count.approved,
            all:      this.tab === "all"      ? list.length : this.count.all,
          };
        }
        this.selectedIds = [];
      } catch (e) {
        console.error(e);
        this.errorMsg = "Erreur lors du chargement des témoignages.";
        this.rows = [];
        this.toast.error("Erreur lors du chargement des témoignages.");
      } finally {
        this.loading = false;
      }
    },

    prev() { if (this.page > 1) { this.page -= 1; this.fetchList(); } },
    next() { this.page += 1; this.fetchList(); },

    markDirty(row) { row._dirty = true; },

    async saveRow(row) {
      try {
        const payload = {
          nom: (row.nom || "").trim(),
          email: (row.email || "").trim(),
          message: (row.message || "").trim(),
        };
        if (!payload.nom || !payload.email || !payload.message) {
          this.toast.error("Nom, email et message sont requis.");
          return;
        }
        await axios.put(`${API_BASE}/api/temoignages/${row.id}`, payload);
        row._dirty = false;
        this.toast.success("Ligne sauvegardée.");
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de la sauvegarde.");
      }
    },

    async approve(row) {
      try {
        await axios.patch(`${API_BASE}/api/temoignages/${row.id}/approve`);
        row.est_approuve = 1;
        this.toast.success("Approuvé.");
        if (this.tab === "pending") this.rows = this.rows.filter(r => r.id !== row.id);
        this.bumpCount({ approved: +1, pending: this.tab === "pending" ? -1 : 0 });
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de l’approbation.");
      }
    },
    async unapprove(row) {
      try {
        await axios.patch(`${API_BASE}/api/temoignages/${row.id}/unapprove`);
        row.est_approuve = 0;
        this.toast.success("Retiré.");
        if (this.tab === "approved") this.rows = this.rows.filter(r => r.id !== row.id);
        this.bumpCount({ approved: -1, pending: this.tab === "approved" ? +1 : 0 });
      } catch (e) {
        console.error(e);
        this.toast.error("Échec du retrait.");
      }
    },
    async remove(row) {
      if (!confirm("Supprimer ce témoignage ?")) return;
      try {
        await axios.delete(`${API_BASE}/api/temoignages/${row.id}`);
        const wasApproved = !!row.est_approuve;
        this.rows = this.rows.filter(r => r.id !== row.id);
        this.toast.success("Supprimé.");
        this.bumpCount({
          approved: wasApproved ? -1 : 0,
          pending: !wasApproved ? -1 : 0,
          all: -1,
        });
        this.selectedIds = this.selectedIds.filter(id => id !== row.id);
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de la suppression.");
      }
    },

    toggleAll(e) {
      if (e.target.checked) this.selectedIds = this.rows.map(r => r.id);
      else this.selectedIds = [];
    },
    async bulkApprove()   { for (const id of this.selectedIds) { const r = this.rows.find(x => x.id === id); if (r) await this.approve(r); } this.selectedIds = []; this.fetchList(); },
    async bulkUnapprove() { for (const id of this.selectedIds) { const r = this.rows.find(x => x.id === id); if (r) await this.unapprove(r); } this.selectedIds = []; this.fetchList(); },
    async bulkDelete() {
      if (!confirm(`Supprimer ${this.selectedIds.length} élément(s) ?`)) return;
      for (const id of this.selectedIds) {
        try { await axios.delete(`${API_BASE}/api/temoignages/${id}`); } catch (e) { console.error(e); }
      }
      this.toast.success("Suppression effectuée.");
      this.selectedIds = [];
      this.fetchList();
    },

    bumpCount({ approved = 0, pending = 0, all = 0 }) {
      this.count = {
        approved: Math.max(0, (this.count.approved || 0) + approved),
        pending:  Math.max(0, (this.count.pending  || 0) + pending),
        all:      Math.max(0, (this.count.all      || 0) + all),
      };
    },
  },
};
</script>

<style scoped>
/* ====== Champs premium (search pill homogène) ====== */
.field { width: 100%; }
.control{
  position: relative;
  background: #fff;
  border: 1px solid #e6e9ee;      /* ink-200 */
  border-radius: 16px;
  padding: 12px 14px 8px 44px;
  transition: box-shadow .2s ease, border-color .2s ease, background .2s ease;
}
.control--pill{ border-radius: 999px; padding-left: 44px; }
.control:hover{ background: #f7f8fa; border-color: #cfd6e0; }   /* ink-50/300 */
.control:focus-within{
  border-color: #2f6fff;                                       /* brand-500 */
  box-shadow: 0 0 0 4px rgba(47,111,255,.12);
  background: #fff;
}
.control-ico{
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
  color: #9aa7b7; font-size: 14px; pointer-events: none;       /* ink-400 */
}
.control-input{
  width: 100%; border: none; background: transparent; color: #222c3e; /* ink-800 */
  font-size: 14px; line-height: 1.35; padding: 0; outline: none;
}
.control-label{
  position: absolute; left: 44px; top: 50%; transform: translateY(-50%);
  color: #667385; font-size: 13px; pointer-events: none; transition: all .18s ease;
}
.control-input:focus + .control-label,
.control-input:not(:placeholder-shown) + .control-label{
  top: 0; transform: translateY(-50%) scale(.90); background: #fff; color: #1b46ab; /* brand-700 */
  padding: 0 4px; border-radius: 6px;
}
.control-clear{
  position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
  height: 28px; width: 28px; border-radius: 10px; border: none; cursor: pointer;
  background: transparent; color: #9aa7b7;
}
.control-clear:hover{ background: #f1f3f5; color: #354055; }   /* ink-100/700 */
.control-hint{ display: flex; align-items: center; margin-top: 4px; font-size: 11px; }
.hint-count{ margin-left: auto; color: #9aa7b7; }

/* ====== Dark mode ====== */
:global(.dark) .control{
  background: #111827; border-color: #495567;                  /* ink-900/600 */
}
:global(.dark) .control:hover{ background: #0b1220; border-color:#667385; }
:global(.dark) .control:focus-within{
  border-color: #2f6fff; box-shadow: 0 0 0 4px rgba(47,111,255,.18); background: #0b1220;
}
:global(.dark) .control-ico{ color: #9aa7b7; }
:global(.dark) .control-input{ color: #e6e9ee; }
:global(.dark) .control-label{ color:#9aa7b7; background: transparent; }
:global(.dark) .control-input:focus + .control-label,
:global(.dark) .control-input:not(:placeholder-shown) + .control-label{
  background: #0b1220; color: #8eb6ff;                         /* brand-300 */
}
:global(.dark) .hint-count{ color:#9aa7b7; }

/* ====== Skeleton shimmer léger ====== */
.skel {
  background: linear-gradient(90deg, rgba(148,163,184,.25), rgba(148,163,184,.15), rgba(148,163,184,.25));
  background-size: 200% 100%;
  animation: shimmer 1.2s linear infinite;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>