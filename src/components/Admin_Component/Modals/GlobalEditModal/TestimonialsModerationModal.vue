<template>
    <div class="fixed inset-0 z-[999] flex items-center justify-center">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-[rgba(15,23,42,.55)] backdrop-blur-sm" @click="$emit('close')" />

        <!-- Shell -->
        <div
            class="relative w-[min(1200px,96vw)] max-h-[92vh] bg-white/95 backdrop-blur-xl rounded-3xl border border-white/70 shadow-[0_20px_80px_rgba(17,24,39,.28)] overflow-hidden">
            <!-- Topbar -->
            <div class="px-6 sm:px-8 pt-6 pb-4 border-b bg-gradient-to-b from-white/70 to-white/40">
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <span
                            class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white ring-1 ring-brand-400/40">
                            <i class="fas fa-comments"></i>
                        </span>
                        <div>
                            <h2 class="text-xl sm:text-2xl font-semibold text-slate-900">Modération des témoignages</h2>
                            <p class="text-xs text-slate-500">Langue : <strong>{{ langue.toUpperCase() }}</strong></p>
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        <div class="relative">
                            <i
                                class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                            <input ref="searchInput" v-model.trim="q" @keyup.enter="onSearch" type="text"
                                placeholder="Rechercher (nom, email, texte)…"
                                class="w-[240px] pl-9 pr-3 py-2.5 rounded-full border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300" />
                        </div>
                        <button @click="onSearch"
                            class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50">
                            <i class="fas fa-rotate-right"></i>
                            Rafraîchir
                        </button>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="mt-4 flex flex-wrap gap-2">
                    <button v-for="t in tabs" :key="t.key" @click="switchTab(t.key)"
                        class="h-9 px-4 rounded-full text-sm font-medium transition-all border"
                        :class="tab === t.key ? 'bg-white text-slate-900 border-slate-200 shadow-sm' : 'bg-slate-50/70 text-slate-600 hover:bg-slate-100 border-slate-200'">
                        <i :class="t.icon" class="mr-2 text-[12px]"></i>
                        {{ t.label }}
                        <span v-if="count[t.key] !== undefined"
                            class="ml-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full text-[11px] px-1"
                            :class="tab === t.key ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-700'">
                            {{ count[t.key] }}
                        </span>
                    </button>
                </div>

                <!-- Error banner -->
                <div v-if="errorMsg"
                    class="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-rose-700 text-sm flex items-center justify-between">
                    <span>{{ errorMsg }}</span>
                    <button @click="fetchList"
                        class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold bg-white border border-rose-200 hover:bg-rose-100">
                        <i class="fas fa-rotate-right"></i> Réessayer
                    </button>
                </div>
            </div>

            <!-- Body -->
            <div class="px-6 sm:px-8 py-6 overflow-y-auto max-h-[calc(92vh-160px)]">
                <!-- Bulk bar -->
                <div class="mb-4 flex items-center justify-between">
                    <div class="text-sm text-slate-600">
                        <span class="font-medium">{{ selectedIds.length }}</span> sélection(s)
                        <span class="ml-2 text-slate-400">•</span>
                        <button class="ml-2 underline text-slate-600 hover:text-slate-800" @click="clearSelection"
                            :disabled="!selectedIds.length">Effacer la sélection</button>
                    </div>
                    <div class="flex items-center gap-2">
                        <button @click="bulkApprove" :disabled="!selectedIds.length || loading"
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50">
                            <i class="fas fa-check"></i> Approuver
                        </button>
                        <button @click="bulkUnapprove" :disabled="!selectedIds.length || loading"
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50">
                            <i class="fas fa-ban"></i> Retirer
                        </button>
                        <button @click="bulkDelete" :disabled="!selectedIds.length || loading"
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>

                <!-- Controls row -->
                <div class="mb-3 flex items-center justify-between text-sm">
                    <div class="text-slate-600">
                        Tri :
                        <button
                            class="ml-2 inline-flex items-center gap-1 rounded-full px-3 py-1 border border-slate-200 hover:bg-slate-50"
                            @click="toggleSort"
                            :title="sortDesc ? 'Plus récent → plus ancien' : 'Plus ancien → plus récent'">
                            <i class="fas" :class="sortDesc ? 'fa-sort-amount-down' : 'fa-sort-amount-up'"></i>
                            {{ sortDesc ? 'Récent → Ancien' : 'Ancien → Récent' }}
                        </button>
                    </div>
                    <div class="text-slate-500">
                        Page {{ page }} — {{ rows.length }} affiché(s)
                    </div>
                </div>

                <!-- Table -->
                <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <table class="min-w-full text-sm">
                        <thead class="bg-slate-50/70 text-slate-600">
                            <tr>
                                <th class="w-10 p-3">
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

                        <tbody v-if="!loading">
                            <tr v-for="t in sortedRows" :key="t.id" class="border-t">
                                <td class="p-3 align-top">
                                    <input type="checkbox" :value="t.id" v-model="selectedIds">
                                </td>
                                <td class="p-3 align-top">
                                    <input v-model="t.nom" @change="markDirty(t)" type="text"
                                        class="w-full rounded border border-slate-200 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-300"
                                        placeholder="Nom">
                                </td>
                                <td class="p-3 align-top hidden md:table-cell">
                                    <input v-model="t.email" @change="markDirty(t)" type="email"
                                        class="w-full rounded border border-slate-200 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-300"
                                        placeholder="email@exemple.com">
                                </td>
                                <td class="p-3 align-top">
                                    <textarea v-model="t.message" @change="markDirty(t)" rows="2"
                                        class="w-full rounded border border-slate-200 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-300"
                                        placeholder="Message"></textarea>
                                </td>
                                <td class="p-3 align-top hidden md:table-cell text-slate-500">
                                    {{ formatDate(t.created_at) }}
                                </td>
                                <td class="p-3 align-top">
                                    <span v-if="t.est_approuve"
                                        class="inline-flex items-center rounded-full bg-emerald-100 text-emerald-700 px-2 py-[2px] text-[11px]">approuvé</span>
                                    <span v-else
                                        class="inline-flex items-center rounded-full bg-amber-100 text-amber-700 px-2 py-[2px] text-[11px]">à
                                        valider</span>
                                    <span v-if="t._dirty"
                                        class="ml-2 inline-flex items-center rounded-full bg-amber-50 text-amber-700 px-2 py-[2px] text-[11px] ring-1 ring-amber-200">modifié</span>
                                </td>
                                <td class="p-3 align-top text-right whitespace-nowrap">
                                    <button v-if="!t.est_approuve" @click="approve(t)"
                                        class="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs hover:bg-emerald-700"
                                        title="Approuver">
                                        <i class="fas fa-check"></i>
                                    </button>
                                    <button v-else @click="unapprove(t)"
                                        class="px-2.5 py-1 rounded-full bg-amber-600 text-white text-xs hover:bg-amber-700"
                                        title="Retirer">
                                        <i class="fas fa-ban"></i>
                                    </button>

                                    <button @click="saveRow(t)" :disabled="!t._dirty"
                                        class="ml-1 px-2.5 py-1 rounded-full bg-brand-600 text-white text-xs hover:bg-brand-700 disabled:opacity-50"
                                        title="Sauvegarder la ligne">
                                        <i class="fas fa-floppy-disk"></i>
                                    </button>

                                    <button @click="remove(t)"
                                        class="ml-1 px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs hover:bg-rose-700"
                                        title="Supprimer">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>

                            <tr v-if="!sortedRows.length">
                                <td colspan="7" class="px-5 py-10 text-center text-slate-500">Aucun témoignage.</td>
                            </tr>
                        </tbody>

                        <!-- Skeleton loading -->
                        <tbody v-else>
                            <tr v-for="n in 5" :key="'sk_' + n" class="border-t animate-pulse">
                                <td class="p-3">
                                    <div class="h-4 w-4 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3">
                                    <div class="h-5 w-40 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3 hidden md:table-cell">
                                    <div class="h-5 w-52 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3">
                                    <div class="h-12 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3 hidden md:table-cell">
                                    <div class="h-5 w-28 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3">
                                    <div class="h-5 w-20 rounded bg-slate-200"></div>
                                </td>
                                <td class="p-3 text-right">
                                    <div class="h-6 w-28 ml-auto rounded bg-slate-200"></div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Pagination -->
                <div class="mt-4 flex items-center justify-between text-sm text-slate-600">
                    <div>Page {{ page }} — {{ rows.length }} élément(s) affichés</div>
                    <div class="flex items-center gap-2">
                        <button @click="prev" :disabled="page <= 1 || loading"
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50">
                            <i class="fas fa-arrow-left"></i> Précédent
                        </button>
                        <button @click="next" :disabled="loading"
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50">
                            Suivant <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <div
                class="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 bg-gradient-to-t from-white/70 to-white/30 border-t">
                <p class="text-[13px] text-slate-500">
                    Astuce : modifie une ligne et clique <strong>la disquette</strong> pour sauver uniquement cette
                    ligne.
                </p>
                <button
                    class="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
                    @click="$emit('close')">
                    Fermer
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

// petit util debounce
function debounce(fn, wait = 400) {
  let t = null;
  return function (...args) {
    const ctx = this;               // <-- capture le "this" du composant
    clearTimeout(t);
    t = setTimeout(() => fn.apply(ctx, args), wait); // <-- applique le bon this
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
                { key: "pending", label: "À valider", icon: "fas fa-inbox" },
                { key: "approved", label: "Approuvés", icon: "fas fa-check" },
                { key: "all", label: "Tous", icon: "fas fa-layer-group" },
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
        tab() { this.page = 1; this.fetchList(); },
        langue() { this.page = 1; this.fetchList(); },
        // debounce recherche
        q: {
            handler: debounce(function () {
                this.page = 1;
                this.fetchList();
            }, 400),
            immediate: false,
        },
    },
    mounted() {
        this.fetchList();
        // Raccourcis UX
        window.addEventListener("keydown", this.onKey);
    },
    beforeUnmount() {
        window.removeEventListener("keydown", this.onKey);
    },
    methods: {
        onKey(e) {
            const isMac = navigator.platform?.toUpperCase().includes("MAC");
            const meta = isMac ? e.metaKey : e.ctrlKey;
            if (meta && e.key.toLowerCase() === "f") {
                e.preventDefault();
                this.$refs.searchInput?.focus();
            }
            if (meta && e.key.toLowerCase() === "r") {
                e.preventDefault();
                this.fetchList();
            }
        },
        switchTab(k) { this.tab = k; },
        toggleSort() { this.sortDesc = !this.sortDesc; },
        formatDate(d) {
            if (!d) return "—";
            try { return new Date(d).toLocaleString(); } catch { return d; }
        },
        clearSelection() { this.selectedIds = []; },

        onSearch() {
            // 🔒 reset propre sans toucher à un objet intermédiaire
            this.page = 1;
            this.fetchList();
        },

        async fetchList() {
            // garde-fou + log utile
            if (typeof this.page === 'undefined') {
                console.warn('[TestimonialsModeration] page était undefined — reset à 1');
                this.page = 1;
            }
            const page = Number(this.page) || 1;
            const pageSize = Number(this.pageSize) || 20;

            this.loading = true;
            try {
                const params = {
                    status: this.tab,
                    langue: this.langue,
                    q: this.q || undefined,
                    page,
                    pageSize,
                };
                console.debug('[TestimonialsModeration] fetchList params:', params);
                const { data } = await axios.get(`${API_BASE}/api/temoignages`, { params });
                const list = Array.isArray(data?.temoignages)
                    ? data.temoignages
                    : (Array.isArray(data) ? data : []);
                this.rows = list.map(x => ({ ...x, _dirty: false }));

                if (data?.counts) {
                    this.count = { ...this.count, ...data.counts };
                } else {
                    // compteurs fallback
                    this.count = {
                        pending: this.tab === "pending" ? list.length : this.count.pending,
                        approved: this.tab === "approved" ? list.length : this.count.approved,
                        all: this.tab === "all" ? list.length : this.count.all,
                    };
                }
                this.selectedIds = [];
            } catch (e) {
                console.error(e);
                this.toast.error("Erreur lors du chargement des témoignages.");
                this.rows = [];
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
                // mettre à jour les compteurs localement
                this.bumpCount({ approved: +1, pending: this.tab === 'pending' ? -1 : 0 });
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
                this.bumpCount({ approved: -1, pending: this.tab === 'approved' ? +1 : 0 });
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

        // Bulk (reste compatible sans endpoints bulk)
        toggleAll(e) {
            if (e.target.checked) this.selectedIds = this.rows.map(r => r.id);
            else this.selectedIds = [];
        },
        async bulkApprove() {
            for (const id of this.selectedIds) {
                const r = this.rows.find(x => x.id === id);
                if (r) await this.approve(r);
            }
            this.selectedIds = [];
            this.fetchList();
        },
        async bulkUnapprove() {
            for (const id of this.selectedIds) {
                const r = this.rows.find(x => x.id === id);
                if (r) await this.unapprove(r);
            }
            this.selectedIds = [];
            this.fetchList();
        },
        async bulkDelete() {
            if (!confirm(`Supprimer ${this.selectedIds.length} élément(s) ?`)) return;
            for (const id of this.selectedIds) {
                try { await axios.delete(`${API_BASE}/api/temoignages/${id}`); }
                catch (e) { console.error(e); }
            }
            this.toast.success("Suppression effectuée.");
            this.selectedIds = [];
            this.fetchList();
        },

        // Ajuste les compteurs localement (au cas où l’API ne renvoie pas counts)
        bumpCount({ approved = 0, pending = 0, all = 0 }) {
            this.count = {
                approved: Math.max(0, (this.count.approved || 0) + approved),
                pending: Math.max(0, (this.count.pending || 0) + pending),
                all: Math.max(0, (this.count.all || 0) + all),
            };
        },
    },
};
</script>

<style scoped>
/* tout en utilitaires tailwind inline dans le template */
</style>