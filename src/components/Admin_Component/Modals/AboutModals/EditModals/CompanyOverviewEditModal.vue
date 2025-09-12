<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Modal card -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl animate-[modalIn_.2s_ease-out]"
      role="dialog" aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-building"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier — Présentation de l’entreprise
            </h2>
            <p class="text-ink-500 text-sm">
              Mettez à jour le titre de la section et chacune des sous-sections.
            </p>
          </div>
          <button
            @click="$emit('close')"
            class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            aria-label="Fermer"
          >
            <i class="fas fa-xmark"></i>
          </button>
        </div>
      </div>

      <!-- Scrollable content -->
      <div class="overflow-y-auto max-h-[calc(90vh-64px-72px)] px-6 sm:px-8 py-6 space-y-8">
        <!-- Section Title -->
        <section class="rounded-xl border border-gray-100 bg-white shadow-soft p-5 sm:p-6">
          <h3 class="text-ink-900 font-semibold mb-4 flex items-center gap-2">
            <i class="fas fa-heading text-brand-600"></i>
            Titre de la section
          </h3>

          <div class="grid grid-cols-1 gap-4">
            <div>
              <label for="ov-title" class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Titre
              </label>
              <input
                id="ov-title"
                type="text"
                v-model="editableOverviewTitle.titre"
                @blur="markHeaderTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  headerTouched.titre && headerErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: À propos de H&S Conseil"
              />
              <p v-if="headerTouched.titre && headerErrors.titre" class="mt-1 text-xs text-red-600">
                {{ headerErrors.titre }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Description (intro)
              </label>
              <textarea
                v-model="editableOverviewTitle.description"
                rows="3" maxlength="300"
                @blur="markHeaderTouched('description')"
                :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  headerTouched.description && headerErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Bref texte d’introduction…"
              ></textarea>
              <p v-if="headerTouched.description && headerErrors.description" class="mt-1 text-xs text-red-600">
                {{ headerErrors.description }}
              </p>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editableOverviewTitle.description || '').length }}/300
              </div>
            </div>

            <!-- Icône du titre (optionnelle) : token icon_alt -->
            <!-- <div>
              <IconPicker
                v-model="editableOverviewTitle.icon_alt"
                label="Icône (titre)"
                help="Token de type icon:fa-solid fa-microchip"
                :preview-class="'bg-ink-50 ring-1 ring-ink-100 text-brand-600'"
              />
            </div> -->
          </div>
        </section>

        <!-- Toolbar: search + actions -->
        <section>
          <h3 class="sr-only">Sous-sections</h3>
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher une sous-section…"
              />
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="toggleAllSmart"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200"
              >
                <i :class="allExpanded ? 'fas fa-minus-square' : 'fas fa-plus-square'"></i>
                {{ allExpanded ? 'Tout fermer' : 'Tout ouvrir' }}
              </button>

              <button
                type="button"
                @click="addSection"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
              >
                <i class="fas fa-plus"></i>
                Ajouter une sous-section
              </button>
            </div>
          </div>

          <!-- Items -->
          <div
            v-for="(item, _i) in filteredItems"
            :key="item.id || getIndex(item)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Row header -->
            <button
              type="button"
              class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(getIndex(item))"
            >
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-file-alt"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ item.titre || `Sous-section ${getIndex(item) + 1}` }}
              </span>
              <span v-if="!item.id" class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>

              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateItem(getIndex(item))"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer" title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(item), item.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer"
                >
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>

              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200" :class="{ 'rotate-180': isExpanded(getIndex(item)) }"></i>
            </button>

            <!-- Details -->
            <div v-show="isExpanded(getIndex(item))" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="item.titre"
                    @blur="markItemTouched(getIndex(item), 'titre')"
                    :ref="el => setTitleRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      itemsTouched[getIndex(item)]?.titre && itemsErrors[getIndex(item)]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Notre histoire"
                  />
                  <p v-if="itemsTouched[getIndex(item)]?.titre && itemsErrors[getIndex(item)]?.titre" class="mt-1 text-xs text-red-600">
                    {{ itemsErrors[getIndex(item)].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="item.description"
                    rows="3"
                    @blur="markItemTouched(getIndex(item), 'description')"
                    :ref="el => setDescRef(getIndex(item), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      itemsTouched[getIndex(item)]?.description && itemsErrors[getIndex(item)]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Contenu de la sous-section… (max 600 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="itemsTouched[getIndex(item)]?.description && itemsErrors[getIndex(item)]?.description" class="text-xs text-red-600">
                      {{ itemsErrors[getIndex(item)].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(item) }}/600</span>
                  </div>
                </div>

                <!-- Icône de l’item (token icon_alt) -->
                <div class="sm:col-span-2">
                  <IconPicker
                    v-model="item.icon_alt"
                    label="Icône"
                    help="Token de type icon:fa-solid fa-microchip"
                    :preview-class="'bg-ink-50 ring-1 ring-ink-100 text-brand-600'"
                  />
                </div>
              </div>

              <!-- Row footer actions (mobile-visible) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(item), item.id)"
                  class="inline-flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  <i class="fas fa-trash-can"></i>
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Sticky footer actions -->
      <div class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
        <button
          @click="$emit('close')"
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          Annuler
        </button>
        <button
          @click="saveChanges"
          type="button"
          :disabled="hasErrors || isSaving"
          :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i class="fas fa-floppy-disk"></i>
          Enregistrer
        </button>
      </div>

      <!-- Confirmation -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Supprimer « ${itemToDeleteTitle || 'cette sous-section'} » ?`"
        @confirm="deleteItem"
        @cancel="showConfirm = false"
      />
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";
import IconPicker from "@/components/Admin_Component/Shared/ui/IconPicker.vue";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "CompanyOverviewEditModal",
  components: { ConfirmationModal, IconPicker },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true }, // { overviewTitle, companyOverviewSections }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "about" },
  },
  data() {
    return {
      toast: null,
      editableOverviewTitle: { ...(this.data.overviewTitle || {}) },   // utilise icon_alt
      editableItems: [...(this.data.companyOverviewSections || [])],   // chaque item: icon_alt
      searchQuery: "",
      headerTouched: { titre: false, description: false },
      itemsTouched: [],
      expanded: [],
      showConfirm: false,
      itemToDeleteIndex: null,
      itemToDeleteId: null,
      itemToDeleteTitle: null,
      titleRefs: {},
      descRefs: {},
      isSaving: false,
      _snapshot: null,
      _initialHash: null,
      _onKeydown: null,
    };
  },
  created() {
    this.toast = useToast();
    // 🔁 Normalisation rétro-compatible: si alt commence par 'icon:', basculer vers icon_alt
    if (this.editableOverviewTitle?.alt?.startsWith?.("icon:") && !this.editableOverviewTitle.icon_alt) {
      this.editableOverviewTitle.icon_alt = this.editableOverviewTitle.alt;
      delete this.editableOverviewTitle.alt;
    }
    this.editableItems = this.editableItems.map(it => {
      if (it?.alt?.startsWith?.("icon:") && !it.icon_alt) {
        const { alt, ...rest } = it;
        return { ...rest, icon_alt: alt };
      }
      return it;
    });
  },
  computed: {
    filteredItems() {
      const q = (this.searchQuery || "").toLowerCase();
      if (!q) return this.editableItems;
      return this.editableItems.filter((s) => {
        const t = (s.titre || "").toLowerCase();
        const d = (s.description || "").toLowerCase();
        return t.includes(q) || d.includes(q);
      });
    },
    headerErrors() {
      const desc = this.editableOverviewTitle?.description || "";
      return {
        titre: !(this.editableOverviewTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    itemsErrors() {
      return this.editableItems.map((s) => {
        const errors = { titre: null, description: null };
        const title = (s.titre || "").trim();
        const desc = (s.description || "");
        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 600) errors.description = `Max 600 caractères (${desc.length}/600).`;
        return errors;
      });
    },
    hasErrors() {
      if (this.headerErrors.titre) return true;
      return this.itemsErrors.some((e) => e.titre || e.description);
    },
    allExpanded() {
      const total = this.editableItems.length;
      if (total === 0) return false;
      const openCount = this.expanded.filter(Boolean).length;
      return openCount === total;
    },
    hasUnsavedChanges() {
      try {
        const cur = JSON.stringify({ t: this.editableOverviewTitle, s: this.editableItems });
        return this._initialHash !== cur;
      } catch { return false; }
    },
  },
  methods: {
    // refs
    setTitleRef(idx, el) { if (el) this.titleRefs[idx] = el; },
    setDescRef(idx, el) { if (el) this.descRefs[idx] = el; },
    focusFirstField(idx) {
      const el = this.titleRefs[idx] || this.descRefs[idx];
      if (el && typeof el.focus === "function") el.focus();
    },
    focusFirstErrorField() {
      if (this.headerErrors.titre) {
        const headerInput = this.$el.querySelector("#ov-title");
        if (headerInput) { headerInput.focus(); return; }
      }
      for (let i = 0; i < this.itemsErrors.length; i++) {
        const e = this.itemsErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
      }
    },

    // helpers
    getIndex(item) { return this.editableItems.indexOf(item); },
    descCount(s) { return (s?.description || "").length; },
    resolveId(s) {
      const raw = s && s.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
      if (/^\d+$/.test(String(raw))) return Number(raw);
      return null;
    },

    // touch
    markHeaderTouched(field) { this.headerTouched[field] = true; },
    markItemTouched(idx, field) {
      if (!this.itemsTouched[idx]) this.itemsTouched[idx] = { titre: false, description: false };
      this.itemsTouched[idx][field] = true;
    },

    // accordion
    isExpanded(idx) { return !!this.expanded[idx]; },
    toggle(idx) {
      const next = [...this.expanded];
      next[idx] = !next[idx];
      this.expanded = next;
      if (this.expanded[idx]) this.$nextTick(() => this.focusFirstField(idx));
    },
    toggleAllSmart() {
      const total = this.editableItems.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableItems.map(() => shouldOpen);
    },

    // CRUD (UI)
    addSection() {
      const blank = { titre: "", description: "", icon_alt: "" }; // no id
      this.editableItems.push(blank);
      this.itemsTouched.push({ titre: false, description: false });
      this.expanded = this.editableItems.map((_, i) => i === this.editableItems.length - 1);
      this.$nextTick(() => this.focusFirstField(this.editableItems.length - 1));
    },
    duplicateItem(idx) {
      const src = this.editableItems[idx];
      const copy = { ...src, id: null, titre: `${src.titre || "Sous-section"} (copie)` };
      this.editableItems.splice(idx + 1, 0, copy);
      this.itemsTouched.splice(idx + 1, 0, { titre: true, description: !!copy.description });
      this.expanded = this.editableItems.map((_, i) => (i === idx + 1 ? true : this.expanded[i] || false));
      this.$nextTick(() => this.focusFirstField(idx + 1));
    },
    confirmDeletion(index, id) {
      this.itemToDeleteIndex = index;
      this.itemToDeleteId = id;
      const s = this.editableItems?.[index];
      this.itemToDeleteTitle = s?.titre || `Sous-section ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteItem() {
      try {
        if (!this.itemToDeleteId) {
          this.editableItems.splice(this.itemToDeleteIndex, 1);
          this.itemsTouched.splice(this.itemToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          this.toast.success("Sous-section retirée.");
          return;
        }

        const idx = this.itemToDeleteIndex;
        const removed = this.editableItems.splice(idx, 1)[0];
        const removedTouched = this.itemsTouched.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;

        const resp = await fetch(`${API_BASE}/api/company-overview/${this.itemToDeleteId}`, { method: "DELETE" });
        if (!resp.ok) {
          // rollback
          this.editableItems.splice(idx, 0, removed);
          this.itemsTouched.splice(idx, 0, removedTouched || { titre: false, description: false });
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.message || "Erreur lors de la suppression");
        }
        this.toast.success("Sous-section supprimée avec succès !");
      } catch (error) {
        this.showConfirm = false;
        this.toast.error(error?.message || "Erreur lors de la suppression.");
        console.error("[CompanyOverviewEditModal] delete error:", error);
      }
    },

    /* ----------- Upsert icon_alt côté ContenuImage ----------- */
    async upsertIconAlt(contenuId, token) {
      if (!Number.isFinite(contenuId) || contenuId <= 0) return;
      const icon_alt = (typeof token === "string" && token.startsWith("icon:")) ? token : (token || "");
      // On autorise icon_alt vide (ça nettoie la ligne si tout est vide côté upsert)
      try {
        await http.put(`images/by-contenu/${contenuId}`, { image_url: "", alt: "", icon_alt });
      } catch (e) {
        console.warn("[CompanyOverviewEditModal] upsertIconAlt failed:", e?.response?.data || e?.message || e);
      }
    },

    // SAVE (POST new, PUT bulk) + upsert icon_alt
    async saveChanges() {
      try {
        if (this.isSaving) return;
        this.isSaving = true;

        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableOverviewTitle)),
          items: JSON.parse(JSON.stringify(this.editableItems)),
        };

        if (this.hasErrors) {
          this.toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
          this.$nextTick(() => this.focusFirstErrorField());
          this.isSaving = false;
          return;
        }

        // page_id
        let pageIdNum = Number(this.pageId);
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          try {
            const lang = (this.langue || "fr").trim() || "fr";
            const resolved = await fetchPageIdByCode(this.pageCode || "about", lang);
            pageIdNum = Number(
              typeof resolved === "number" ? resolved : (resolved?.page_id ?? resolved?.id ?? NaN)
            );
          } catch {}
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          this.toast.error("Identifiant de page introuvable (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        // 1) POST pour chaque sous-section sans id
        const created = [];
        for (const s of this.editableItems) {
          const sid = this.resolveId(s);
          if (!sid) {
            const payload = {
              titre: (s.titre || "").trim(),
              description: (s.description || "").trim(),
              page_id: pageIdNum,
            };
            const { data } = await http.post("company-overview", payload);
            const newId = data?.id ?? data?.insertId ?? null;
            if (newId) {
              s.id = newId;
              created.push({ id: newId, icon_alt: s.icon_alt });
            }
          }
        }

        // 2) PUT bulk (title + items)
        const overviewTitlePayload = {
          id: this.editableOverviewTitle?.id,
          titre: (this.editableOverviewTitle?.titre || "").trim(),
          description: (this.editableOverviewTitle?.description || "").trim(),
        };
        if (!overviewTitlePayload.id) {
          this.toast.error("ID du titre introuvable. Recharge la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        const itemsPayload = this.editableItems
          .filter((s) => this.resolveId(s))
          .map((s) => ({
            id: Number(this.resolveId(s)),
            titre: (s.titre || "").trim(),
            description: (s.description || "").trim(),
          }));

        await http.put("company-overview", {
          overviewTitle: overviewTitlePayload,
          companyOverviewSections: itemsPayload,
        });

        // 3) Upsert icon_alt (pour créés + existants + titre)
        for (const c of created) {
          await this.upsertIconAlt(Number(c.id), c.icon_alt);
        }
        for (const s of this.editableItems) {
          const sid = this.resolveId(s);
          if (sid != null) await this.upsertIconAlt(sid, s.icon_alt);
        }
        if (Number.isFinite(overviewTitlePayload.id)) {
          await this.upsertIconAlt(Number(overviewTitlePayload.id), this.editableOverviewTitle.icon_alt);
        }

        const createdMsg = created.length ? `${created.length} créé(s)` : "";
        this.toast.success(`Présentation sauvegardée. ${createdMsg}`.trim());

        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");
        this.$nextTick(() => {
          try { this._initialHash = JSON.stringify({ t: this.editableOverviewTitle, s: this.editableItems }); } catch {}
        });
      } catch (error) {
        // rollback UI
        if (this._snapshot) {
          this.editableOverviewTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableItems = JSON.parse(JSON.stringify(this._snapshot.items));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        console.error("[CompanyOverviewEditModal] save error:", error);
        this.toast.error(error?.response?.data?.message || error?.message || "Erreur lors de la sauvegarde");
      }
    },
  },
  mounted() {
    this.expanded = this.editableItems.map(() => false);
    this.itemsTouched = this.editableItems.map(() => ({ titre: false, description: false }));
    if (this.itemsTouched.length !== this.editableItems.length) {
      this.itemsTouched = this.editableItems.map((_, i) => this.itemsTouched[i] || { titre: false, description: false });
    }

    try {
      this._initialHash = JSON.stringify({ t: this.editableOverviewTitle, s: this.editableItems });
    } catch {}

    // Ctrl/Cmd + S
    this._onKeydown = (e) => {
      const isMac = typeof navigator !== "undefined" && navigator.platform && navigator.platform.toUpperCase().includes("MAC");
      if ((isMac && e.metaKey && e.key === "s") || (!isMac && e.ctrlKey && e.key === "s")) {
        e.preventDefault();
        this.saveChanges();
      }
    };
    window.addEventListener("keydown", this._onKeydown);
  },
  beforeUnmount() {
    if (this._onKeydown) window.removeEventListener("keydown", this._onKeydown);
  },
};
</script>

<style scoped>
@keyframes modalIn {
  from { opacity: 0; transform: translateY(6px) scale(.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.rotate-180 { transform: rotate(180deg); }
</style>
