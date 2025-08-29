<template>
  <div class="fixed inset-0 z-[999] flex items-center justify-center">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-gradient-to-br from-black/50 via-black/40 to-black/60 backdrop-blur-sm" @click="tryClose"></div>

    <!-- Modal -->
    <div
      class="relative w-full max-w-6xl mx-4 overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl border border-white/60
             shadow-[0_30px_100px_rgba(0,0,0,0.35)] ring-1 ring-black/5"
      role="dialog" aria-modal="true"
    >
      <!-- Accents -->
      <span class="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl"></span>
      <span class="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-indigo-400/10 blur-3xl"></span>
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500"></div>

      <!-- Sticky Header -->
      <div class="sticky top-0 z-10 bg-gradient-to-r from-white/90 via-white/80 to-white/90 backdrop-blur-md border-b">
        <div class="flex items-center justify-between px-6 py-4">
          <div class="flex items-center gap-4">
            <span
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow ring-1 ring-blue-400/50">
              <i class="fas fa-envelope-open-text"></i>
            </span>
            <div>
              <h3 class="text-lg sm:text-xl font-semibold leading-tight text-slate-800">
                Éditer la page Contact
              </h3>
              <p class="text-xs sm:text-sm text-slate-500">
                Langue :
                <strong class="font-semibold text-slate-700">{{ langue.toUpperCase() }}</strong>
              </p>
            </div>
          </div>

          <!-- Actions header -->
          <div class="flex items-center gap-2">
            <div
              v-if="hasUnsaved"
              class="hidden sm:flex items-center gap-2 rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 text-xs"
              title="Modifications non sauvegardées"
            >
              <i class="fas fa-circle-exclamation"></i>
              <span>
                {{ unsavedMain ? 'Titre modifié' : '' }}
                <span v-if="unsavedMain && dirty.size">•</span>
                <span v-if="dirty.size">{{ dirty.size }} label(s) modifié(s)</span>
              </span>
            </div>

            <button
              @click="saveAll"
              :disabled="savingAll || !hasUnsaved"
              class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white
                     bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700
                     shadow-[0_10px_24px_rgba(46,111,255,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300
                     disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <i v-if="!savingAll" class="fas fa-floppy-disk"></i>
              <i v-else class="fas fa-spinner animate-spin"></i>
              <span>{{ savingAll ? 'Enregistrement…' : 'Enregistrer tout' }}</span>
            </button>

            <button
              @click="tryClose"
              class="inline-flex items-center justify-center h-10 w-10 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition"
              aria-label="Fermer"
            >
              <i class="fas fa-xmark"></i>
            </button>
          </div>
        </div>

        <!-- Tabs -->
        <div class="px-6 pb-3">
          <div class="inline-flex rounded-full bg-slate-100 p-1 shadow-inner">
            <button
              class="px-4 py-2 text-sm rounded-full transition relative"
              :class="tab === 'main' ? 'bg-white shadow text-blue-700' : 'text-slate-700 hover:text-slate-900'"
              @click="tab = 'main'"
            >
              Titre & description
              <span
                v-if="unsavedMain"
                class="ml-2 inline-flex items-center rounded-full bg-amber-100 text-amber-700 px-2 py-[2px] text-[10px]"
              >modifié</span>
            </button>
            <button
              class="px-4 py-2 text-sm rounded-full transition relative"
              :class="tab === 'labels' ? 'bg-white shadow text-blue-700' : 'text-slate-700 hover:text-slate-900'"
              @click="tab = 'labels'"
            >
              Labels du formulaire
              <span
                v-if="dirty.size"
                class="ml-2 inline-flex items-center rounded-full bg-amber-100 text-amber-700 px-2 py-[2px] text-[10px]"
              >{{ dirty.size }} modifié(s)</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Body -->
      <div class="px-6 py-5 max-h-[70vh] overflow-y-auto bg-gradient-to-b from-white/90 via-white/80 to-blue-50/30">
        <!-- MAIN CONTENT TAB -->
        <div v-if="tab==='main'" class="grid gap-5">
          <div class="rounded-2xl border border-slate-200/70 bg-white/70 backdrop-blur-sm p-5 shadow-sm">
            <label class="block text-sm font-semibold text-slate-700 mb-1">Titre</label>
            <div class="relative">
              <i class="fas fa-heading absolute left-3 top-1/2 -translate-y-1/2 text-blue-500/80"></i>
              <input
                v-model="mainForm.titre"
                @input="touchMain"
                type="text"
                class="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/90 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition"
                placeholder="Ex: Contactez-nous"
              />
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200/70 bg-white/70 backdrop-blur-sm p-5 shadow-sm">
            <label class="block text-sm font-semibold text-slate-700 mb-1">Description</label>
            <div class="relative">
              <i class="fas fa-align-left absolute left-3 top-3 text-blue-500/80"></i>
              <textarea
                v-model="mainForm.description"
                @input="touchMain"
                rows="4"
                class="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/90 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition resize-y"
                placeholder="Ex: Prenez contact avec notre équipe !"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- LABELS TAB -->
        <div v-else class="space-y-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <h4 class="text-base sm:text-lg font-semibold text-slate-800">Labels du formulaire</h4>
              <span class="text-xs text-slate-500">Modifiez les textes directement ci-dessous.</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="fetchLabels"
                class="text-sm px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 hover:bg-white shadow-sm"
                title="Rafraîchir"
              >
                <i class="fas fa-rotate-right mr-1"></i> Rafraîchir
              </button>
              <button
                @click="resetLabelChanges"
                :disabled="!dirty.size"
                class="text-sm px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 hover:bg-white shadow-sm disabled:opacity-50"
                title="Réinitialiser les changements"
              >
                <i class="fas fa-eraser mr-1"></i> Réinitialiser
              </button>
            </div>
          </div>

          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-sm shadow-sm">
            <div class="grid grid-cols-1 md:grid-cols-[220px,1fr,auto] gap-px bg-slate-100/60">
              <div class="p-3 text-xs font-semibold text-slate-600 uppercase tracking-wide bg-slate-50">Clé</div>
              <div class="p-3 text-xs font-semibold text-slate-600 uppercase tracking-wide bg-slate-50">Texte</div>
              <div class="p-3 text-xs font-semibold text-slate-600 uppercase tracking-wide bg-slate-50 text-right">Actions</div>

              <template v-for="l in labels" :key="l.id">
                <div class="p-3 bg-white/80 text-sm font-medium text-slate-800 flex items-center">
                  <span class="truncate">{{ l.titre }}</span>
                </div>

                <div class="p-3 bg-white/80">
                  <input
                    v-model="l.description"
                    type="text"
                    maxlength="200"
                    @input="markDirty(l.id)"
                    class="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition"
                    :placeholder="`Texte pour ${l.titre}`"
                  />
                  <div class="mt-1 text-[11px] text-slate-400 text-right">
                    {{ (l.description || '').length }}/200
                  </div>
                </div>

                <div class="p-3 bg-white/80 flex items-center justify-end gap-2">
                  <span
                    v-if="isDirty(l.id)"
                    class="inline-flex items-center gap-1 text-amber-700 text-xs"
                    title="Non sauvegardé"
                  >
                    <i class="fas fa-circle-exclamation"></i> modifié
                  </span>
                  <button
                    @click="removeLabel(l)"
                    class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-red-600 hover:bg-red-50"
                    aria-label="Supprimer" title="Supprimer"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </template>
            </div>
          </div>

          <p class="text-xs text-slate-500">
            Clés possibles : <code>name</code>, <code>email</code>, <code>phone</code>, <code>object</code>, <code>message</code>, <code>submit</code>, <code>reply_hint</code>, <code>privacy_hint</code>.
          </p>
        </div>
      </div>

      <!-- Footer -->
      <div class="sticky bottom-0 bg-gradient-to-r from-white/90 via-white/75 to-white/90 backdrop-blur-md border-t px-6 py-4 flex items-center justify-between">
        <div class="text-xs text-slate-500">
          <span v-if="!hasUnsaved">Aucun changement en cours.</span>
          <span v-else>
            <span v-if="unsavedMain">Titre modifié</span>
            <span v-if="unsavedMain && dirty.size">•</span>
            <span v-if="dirty.size">{{ dirty.size }} label(s) modifié(s)</span>
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="tryClose"
            class="px-4 py-2 rounded-xl text-slate-700 bg-white/80 border border-slate-200 hover:bg-white shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Fermer
          </button>

          <button
            @click="saveAll"
            :disabled="savingAll || !hasUnsaved"
            class="inline-flex items-center gap-2 rounded-xl px-5 py-2 font-medium text-white
                   bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700
                   shadow-[0_10px_24px_rgba(46,111,255,0.35)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300
                   disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <i v-if="!savingAll" class="fas fa-floppy-disk"></i>
            <i v-else class="fas fa-spinner animate-spin"></i>
            <span>{{ savingAll ? 'Enregistrement…' : 'Enregistrer tout' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "ContactEditModal",
  props: {
    // émis par ContactSection (@edit="..."):
    // { mainId, titre, description, langue }
    data: { type: Object, required: true },
  },
  data() {
    return {
      tab: "main",
      langue: this.data?.langue || "fr",

      // Main content
      mainId: this.data?.mainId || null,
      mainForm: {
        titre: this.data?.titre || "",
        description: this.data?.description || "",
      },
      mainSnapshot: {
        titre: this.data?.titre || "",
        description: this.data?.description || "",
      },

      // Labels
      labels: [],            // [{id,titre,description}]
      originalLabels: [],    // snapshot pour reset
      dirty: new Set(),      // ids des labels modifiés

      // states
      savingAll: false,
      toast: useToast(),
    };
  },
  computed: {
    unsavedMain() {
      return (
        (this.mainForm.titre || "") !== (this.mainSnapshot.titre || "") ||
        (this.mainForm.description || "") !== (this.mainSnapshot.description || "")
      );
    },
    hasUnsaved() {
      return this.unsavedMain || this.dirty.size > 0;
    },
  },
  mounted() {
    this.fetchLabels();
  },
  methods: {
    // ---------- Guards ----------
    tryClose() {
      if (!this.hasUnsaved) {
        this.$emit("close");
        return;
      }
      if (confirm("Vous avez des modifications non sauvegardées. Fermer quand même ?")) {
        this.$emit("close");
      }
    },

    touchMain() {
      // déclenche le computed unsavedMain
    },

    // ---------- Labels ----------
    async fetchLabels() {
      try {
        const { data } = await axios.get(`${API_BASE}/api/contactClient-labels`, {
          params: { langue: this.langue },
        });
        this.labels = Array.isArray(data) ? data.map(l => ({ ...l })) : [];
        this.originalLabels = JSON.parse(JSON.stringify(this.labels));
        this.dirty.clear();
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors du chargement des labels.");
      }
    },
    markDirty(id) {
      this.dirty.add(id);
    },
    isDirty(id) {
      return this.dirty.has(id);
    },
    resetLabelChanges() {
      this.labels = JSON.parse(JSON.stringify(this.originalLabels));
      this.dirty.clear();
    },

    // ---------- Sauvegarde combinée ----------
    async saveMainIfDirty() {
      if (!this.unsavedMain) return;
      if (!this.mainForm.titre?.trim()) {
        this.toast.error("Le titre est requis.");
        this.tab = "main";
        throw new Error("Titre requis");
      }

      if (this.mainId) {
        // update
        await axios.put(`${API_BASE}/api/contactClient-main/${this.mainId}`, {
          titre: this.mainForm.titre,
          description: this.mainForm.description,
        });
      } else {
        // create
        const { data } = await axios.post(`${API_BASE}/api/contactClient-main`, {
          langue: this.langue,
          titre: this.mainForm.titre,
          description: this.mainForm.description,
        });
        this.mainId = data?.id || this.mainId;
      }

      // snapshot après succès
      this.mainSnapshot = {
        titre: this.mainForm.titre,
        description: this.mainForm.description,
      };
    },

    async saveDirtyLabels() {
      if (!this.dirty.size) return;
      const updates = [];
      for (const l of this.labels) {
        if (this.dirty.has(l.id)) {
          updates.push(
            axios.put(`${API_BASE}/api/contactClient-labels/${l.id}`, {
              titre: l.titre, // clé immuable
              description: (l.description || "").trim(),
            })
          );
        }
      }
      await Promise.all(updates);
      // resnap labels
      this.originalLabels = JSON.parse(JSON.stringify(this.labels));
      this.dirty.clear();
    },

    async saveAll() {
      if (!this.hasUnsaved) {
        this.toast.info("Aucun changement à enregistrer.");
        return;
      }
      this.savingAll = true;
      try {
        // 1) enregistrer le main si besoin
        await this.saveMainIfDirty();
        // 2) enregistrer tous les labels modifiés
        await this.saveDirtyLabels();

        this.toast.success("Modifications enregistrées.");
        // informer le parent pour rafraîchir la section
        this.$emit("saved");
      } catch (e) {
        console.error(e);
        const msg = e?.response?.data?.message || e?.message || "Erreur lors de l’enregistrement.";
        this.toast.error(msg);
      } finally {
        this.savingAll = false;
      }
    },

    async removeLabel(l) {
      if (!confirm("Supprimer ce label ?")) return;
      try {
        await axios.delete(`${API_BASE}/api/contact-labels/${l.id}`);
        this.toast.success("Label supprimé.");
        await this.fetchLabels();
        this.$emit("saved");
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de la suppression du label.");
      }
    },
  },
};
</script>

<style scoped>
/* Ombres et verre */
.shadow-inner { box-shadow: inset 0 1px 2px rgba(16,24,40,.06); }
</style>