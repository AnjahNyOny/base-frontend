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
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-users"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier la section Équipe
            </h2>
            <p class="text-ink-500 text-sm">
              Mettez à jour le titre de la section et les informations des membres (avec image/alt).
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
              <label for="section-title" class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Titre
              </label>
              <input
                id="section-title"
                type="text"
                v-model="editableTeamTitle.titre"
                @blur="markSectionTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.titre && sectionErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: Notre Équipe"
              />
              <p v-if="sectionTouched.titre && sectionErrors.titre" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.titre }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Description
              </label>
              <textarea
                v-model="editableTeamTitle.description"
                rows="3"
                maxlength="300"
                @blur="markSectionTouched('description')"
                :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.description && sectionErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Bref texte d’introduction…"
              ></textarea>
              <p v-if="sectionTouched.description && sectionErrors.description" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.description }}
              </p>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editableTeamTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- Members list (accordion + tools) -->
        <section>
          <h3 class="sr-only">Liste des membres</h3>

          <!-- Toolbar -->
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un membre…"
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
                @click="addMember"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
              >
                <i class="fas fa-plus"></i>
                Ajouter un membre
              </button>
            </div>
          </div>

          <!-- Items -->
          <div
            v-for="(member, idx) in filteredMembers"
            :key="(member && (member.id || member.__key)) || idx"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Row header -->
            <button
              type="button"
              class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(idx)"
            >
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-user"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ member.titre || `Membre ${idx + 1}` }}
              </span>
              <span
                v-if="!member.id"
                class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium"
              >
                Nouveau
              </span>
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateMember(idx)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer"
                  title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button
                  type="button"
                  @click.stop="confirmDeletion(idx, member.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer"
                  title="Supprimer"
                >
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
              <i
                class="fas fa-chevron-down text-ink-400 transition-transform duration-200"
                :class="{ 'rotate-180': isExpanded(idx) }"
              ></i>
            </button>

            <!-- Details -->
            <div v-show="isExpanded(idx)" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="member.titre"
                    @blur="markMemberTouched(idx, 'titre')"
                    :ref="el => setTitleRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      membersTouched[idx]?.titre && membersErrors[idx]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Jane Doe — Consultante SAP"
                  />
                  <p v-if="membersTouched[idx]?.titre && membersErrors[idx]?.titre" class="mt-1 text-xs text-red-600">
                    {{ membersErrors[idx].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="member.description"
                    rows="3"
                    maxlength="300"
                    @blur="markMemberTouched(idx, 'description')"
                    :ref="el => setDescRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      membersTouched[idx]?.description && membersErrors[idx]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Bio courte du membre… (max 300 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="membersTouched[idx]?.description && membersErrors[idx]?.description" class="text-xs text-red-600">
                      {{ membersErrors[idx].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(member) }}/300</span>
                  </div>
                </div>

                <!-- Image + Alt -->
                <div>
                  <ImagePicker
                    v-model="member.image_url"
                    :use-library="true"
                    @open-library="() => { activeIdx = idx; showLibrary = true; }"
                  />
                  <p v-if="membersTouched[idx]?.image_url && membersErrors[idx]?.image_url" class="mt-1 text-xs text-red-600">
                    {{ membersErrors[idx].image_url }}
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                    Texte alternatif (alt)
                  </label>
                  <input
                    type="text"
                    v-model="member.alt"
                    @blur="markMemberTouched(idx, 'alt')"
                    :ref="el => setAltRef(idx, el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      membersTouched[idx]?.alt && membersErrors[idx]?.alt ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Description de l’image"
                  />
                  <p v-if="membersTouched[idx]?.alt && membersErrors[idx]?.alt" class="mt-1 text-xs text-red-600">
                    {{ membersErrors[idx].alt }}
                  </p>
                </div>
              </div>

              <!-- Row footer (mobile) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button
                  type="button"
                  @click.stop="confirmDeletion(idx, member.id)"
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
      <div
        class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3"
      >
        <button
          @click="onCancel"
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
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i class="fas fa-floppy-disk"></i>
          <span v-if="!isSaving">Enregistrer</span>
          <span v-else>Enregistrement…</span>
        </button>
      </div>

      <!-- Confirm delete -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${memberToDeleteTitle || 'ce membre'} » ?`"
        @confirm="deleteMember"
        @cancel="showConfirm = false"
      />
    </div>

    <!-- Bibliothèque d’images -->
<FileLibraryModal
  :show="showLibrary"
  :allow-multiple="true"  
  :return-path-only="false"
  @close="showLibrary=false"
  @pick="onPickFromLibrary"
/>

  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";
import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";
import FileLibraryModal from "@/components/Admin_Component/Shared/ui/FileLibraryModal.vue";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "TeamSectionEditModal",
  components: { ConfirmationModal, ImagePicker, FileLibraryModal },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true },          // { teamTitle, teamMembers }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "about" },
  },
  data() {
    return {
      toast: null,
      editableTeamTitle: this.normalizeSectionTitle(this.data?.teamTitle),
      editableTeamMembers: this.withLocalKeys(this.data?.teamMembers),

      showConfirm: false,
      memberToDeleteIndex: null,
      memberToDeleteId: null,
      memberToDeleteTitle: null,

      searchQuery: "",
      expanded: [],
      sectionTouched: { titre: false, description: false },
      membersTouched: [],

      // Refs
      titleRefs: {},
      descRefs: {},
      urlRefs: {},
      altRefs: {},

      // Saving / diff
      isSaving: false,
      _snapshot: null,
      _initialHash: null,

      _localIds: 0,
      _onKeydown: null,

      // library
      showLibrary: false,
      activeIdx: null,
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    sectionErrors() {
      const desc = this.editableTeamTitle?.description || "";
      return {
        titre: !(this.editableTeamTitle?.titre || "").trim()
          ? "Le titre de la section est obligatoire."
          : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      };
    },
    membersErrors() {
      return (this.editableTeamMembers || []).map((m) => {
        const errors = { titre: null, image_url: null, description: null, alt: null };
        const title = (m?.titre || "").replace(/\s+/g, " ").trim();
        const desc = m?.description || "";
        const url = (m?.image_url || "").trim();
        const alt = (m?.alt || "").replace(/\s+/g, " ").trim();

        if (!title) errors.titre = "Le titre est obligatoire.";
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`;

        // ✅ accepte http(s) OU /uploads/...
        if (url && !/^https?:\/\/.+/i.test(url) && !url.startsWith("/uploads/")) {
          errors.image_url = "URL/chemin invalide (http/https ou /uploads/…).";
        }
        if (url && !alt) errors.alt = "Requis si une image est fournie.";
        return errors;
      });
    },
    hasErrors() {
      if (this.sectionErrors.titre) return true;
      return this.membersErrors.some((e) => e.titre || e.image_url || e.description || e.alt);
    },
    allExpanded() {
      const total = this.editableTeamMembers.length;
      if (total === 0) return false;
      return this.expanded.length === total && this.expanded.every(Boolean);
    },
    hasUnsavedChanges() {
      try {
        const cur = JSON.stringify({ t: this.editableTeamTitle, s: this.editableTeamMembers });
        return this._initialHash !== cur;
      } catch { return false; }
    },
    filteredMembers() {
      const q = String(this.searchQuery || "").toLowerCase();
      const list = Array.isArray(this.editableTeamMembers) ? this.editableTeamMembers : [];
      if (!q) return list;
      return list.filter((m) => {
        if (!m) return false;
        const titre = String(m.titre ?? m.title ?? "").toLowerCase();
        const desc = String(m.description ?? "").toLowerCase();
        const alt = String(m.alt ?? "").toLowerCase();
        return titre.includes(q) || desc.includes(q) || alt.includes(q);
      });
    },
  },
  watch: {
    data: {
      deep: false,
      immediate: false,
      handler(val, oldVal) {
        if (!val || val === oldVal) return;
        this.editableTeamTitle = this.normalizeSectionTitle(val.teamTitle);
        this.editableTeamMembers = this.withLocalKeys(val.teamMembers);
        this.expanded = this.editableTeamMembers.map(() => false);
        this.membersTouched = this.editableTeamMembers.map(() => ({
          titre: false, description: false, image_url: false, alt: false,
        }));
        this.$nextTick(() => {
          try { this._initialHash = JSON.stringify({ t: this.editableTeamTitle, s: this.editableTeamMembers }); } catch {}
        });
      },
    },
  },
  methods: {
    // bibliothèque → retour
    onLibraryPicked(payload) {
      const value = Array.isArray(payload) ? (payload[0] || "") : payload;
      if (this.activeIdx != null) {
        this.$set ? this.$set(this.editableTeamMembers[this.activeIdx], "image_url", value)
                  : (this.editableTeamMembers[this.activeIdx].image_url = value);
      }
      this.showLibrary = false;
    },

    // --- utils ---
    deepClone(o) { return JSON.parse(JSON.stringify(o ?? null)); },
    _nextLocalKey() { this._localIds += 1; return `local_${this._localIds}`; },
    normalizeSectionTitle(src = {}) {
      const s = this.deepClone(src) || {};
      return { id: s.id ?? null, titre: s.titre ?? "", description: s.description ?? "" };
    },
    normalizeMember(m = {}) {
      const s = this.deepClone(m) || {};
      return {
        id: s.id ?? null,
        __key: s.__key ?? this._nextLocalKey(),
        titre: (s.titre ?? s.title ?? "").trim(),
        description: s.description ?? "",
        image_url: s.image_url ?? "",
        alt: s.alt ?? "",
      };
    },
    withLocalKeys(arr) {
      return (Array.isArray(arr) ? arr : []).filter(Boolean).map((s) => this.normalizeMember(s));
    },

    // --- refs / focus ---
    setTitleRef(i, el) { if (el) this.titleRefs[i] = el; },
    setDescRef(i, el)  { if (el) this.descRefs[i]  = el; },
    setUrlRef(i, el)   { if (el) this.urlRefs[i]   = el; },
    setAltRef(i, el)   { if (el) this.altRefs[i]   = el; },
    focusFirstField(i) {
      const el = this.titleRefs[i] || this.descRefs[i] || this.urlRefs[i] || this.altRefs[i];
      if (el && typeof el.focus === "function") el.focus();
    },
    focusFirstErrorField() {
      if (this.sectionErrors.titre) {
        const headerInput = this.$el.querySelector("#section-title");
        if (headerInput) { headerInput.focus(); return; }
      }
      for (let i = 0; i < this.membersErrors.length; i++) {
        const e = this.membersErrors[i] || {};
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return; }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return; }
        if (e.image_url && this.urlRefs[i]) { this.urlRefs[i].focus(); return; }
        if (e.alt && this.altRefs[i]) { this.altRefs[i].focus(); return; }
      }
    },

    // --- ids / normalize ---
    resolveMemberId(m) {
      const raw = m && m.id;
      if (raw === undefined || raw === null || raw === "") return null;
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
      if (/^\d+$/.test(String(raw))) return Number(raw);
      return null;
    },

    // --- touched ---
    markSectionTouched(field) { this.sectionTouched[field] = true; },
    markMemberTouched(i, field) {
      if (!this.membersTouched[i]) {
        this.membersTouched[i] = { titre: false, description: false, image_url: false, alt: false };
      }
      this.membersTouched[i][field] = true;
    },
    descCount(m) { return (m?.description || "").length; },

    // --- accordion ---
    isExpanded(i) { return !!this.expanded[i]; },
    toggle(i) {
      const next = [...this.expanded];
      next[i] = !next[i];
      this.expanded = next;
      if (this.expanded[i]) this.$nextTick(() => this.focusFirstField(i));
    },
    toggleAllSmart() {
      const total = this.editableTeamMembers.length;
      const openCount = this.expanded.filter(Boolean).length;
      const shouldOpen = openCount < total;
      this.expanded = this.editableTeamMembers.map(() => shouldOpen);
    },

    // --- rows ---
    addMember() {
      const blank = { __key: this._nextLocalKey(), titre: "", description: "", image_url: "", alt: "" };
      this.editableTeamMembers.push(blank);
      this.membersTouched.push({ titre: false, description: false, image_url: false, alt: false });
      this.expanded = this.editableTeamMembers.map((_, i) => i === this.editableTeamMembers.length - 1);
      this.$nextTick(() => this.focusFirstField(this.editableTeamMembers.length - 1));
    },
    duplicateMember(i) {
      const src = this.normalizeMember(this.editableTeamMembers[i] || {});
      const copy = { ...src, id: null, __key: this._nextLocalKey(), titre: `${src.titre || "Membre"} (copie)` };
      this.editableTeamMembers.splice(i + 1, 0, copy);
      this.membersTouched.splice(i + 1, 0, {
        titre: true, description: !!copy.description, image_url: !!copy.image_url, alt: !!copy.alt,
      });
      this.expanded = this.editableTeamMembers.map((_, idx) => (idx === i + 1 ? true : this.expanded[idx] || false));
      this.$nextTick(() => this.focusFirstField(i + 1));
    },
    confirmDeletion(index, id) {
      this.memberToDeleteIndex = index;
      this.memberToDeleteId = id ?? null;
      const m = this.editableTeamMembers?.[index] ? this.normalizeMember(this.editableTeamMembers[index]) : null;
      this.memberToDeleteTitle = m?.titre || `Membre ${index + 1}`;
      this.showConfirm = true;
    },
    async deleteMember() {
      const toast = this.toast;
      try {
        if (!this.memberToDeleteId) {
          this.editableTeamMembers.splice(this.memberToDeleteIndex, 1);
          this.membersTouched.splice(this.memberToDeleteIndex, 1);
          this.$emit("content-deleted");
          this.showConfirm = false;
          toast.success("Membre retiré.");
          return;
        }
        const idx = this.memberToDeleteIndex;
        const removed = this.editableTeamMembers.splice(idx, 1)[0];
        const removedTouched = this.membersTouched.splice(idx, 1)[0];
        this.$emit("content-deleted");
        this.showConfirm = false;
        await http.delete(`team-section/${this.memberToDeleteId}`);
        toast.success("Membre supprimé avec succès !");
      } catch (error) {
        const idx = this.memberToDeleteIndex;
        if (idx != null) {
          this.editableTeamMembers.splice(idx, 0, removed);
          this.membersTouched.splice(idx, 0, removedTouched || { titre: false, description: false, image_url: false, alt: false });
        }
        this.showConfirm = false;
        this.toast.error(error?.message || "Erreur lors de la suppression.");
        console.error("[TeamSectionEditModal] deleteMember error:", error);
      }
    },

    // --- images upsert ---
    async upsertImageForContenu(contenuId, image_url, alt) {
      const payload = { image_url: image_url || "", alt: alt || "" };
      try {
        const { data } = await http.put(`images/by-contenu/${contenuId}`, payload);
        return data;
      } catch (e1) {
        try {
          const { data: list } = await http.get("images", { params: { contenu_id: contenuId } });
          const first = Array.isArray(list) && list.length ? list[0] : null;
          if (first?.id) {
            const { data: upd } = await http.put(`images/${first.id}`, payload);
            return upd;
          }
          const { data: created } = await http.post("images", { contenu_id: contenuId, ...payload });
          return created;
        } catch (e2) {
          console.warn("[upsertImageForContenu] fallback failed:", e2?.message || e2);
          throw e2;
        }
      }
    },

    // --- SAVE flow ---
    async saveChanges() {
      const toast = this.toast;
      try {
        if (this.isSaving) return;
        this.isSaving = true;

        // snapshot
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableTeamTitle)),
          members: JSON.parse(JSON.stringify(this.editableTeamMembers)),
        };

        // validation
        if (this.hasErrors) {
          toast.error("Veuillez corriger les erreurs avant d’enregistrer.");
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
            pageIdNum = Number(typeof resolved === "number" ? resolved : resolved?.page_id ?? resolved?.id ?? NaN);
          } catch (e) {
            console.warn("[TeamSectionEditModal] Échec de résolution page_id:", e?.message || e);
          }
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          toast.error("Identifiant de page introuvable pour l’ajout (page_id).");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }

        // 1) CREATE members sans id (+ image optionnelle)
        const createdIds = [];
        for (const m of this.editableTeamMembers) {
          const mid = this.resolveMemberId(m);
          if (!mid) {
            const payload = {
              titre: (m.titre || "").trim(),
              description: (m.description || "").trim(),
              page_id: pageIdNum,
            };
            const { data } = await http.post("team-section", payload);
            const newId = data?.id ?? data?.insertId ?? null;
            if (newId) {
              m.id = newId;
              createdIds.push(newId);
              if ((m.image_url && m.image_url.trim()) || (m.alt && m.alt.trim())) {
                try {
                  await http.post("images", {
                    contenu_id: newId,
                    image_url: m.image_url?.trim() || "",
                    alt: m.alt?.trim() || "",
                  });
                } catch (e) {
                  console.warn("[TeamSectionEditModal] Image non créée (optionnelle):", e?.message || e);
                }
              }
            }
          }
        }

        // 2) BULK UPDATE (title + members sans images)
        const teamTitlePayload = {
          id: this.editableTeamTitle?.id,
          titre: (this.editableTeamTitle?.titre || "").trim(),
          description: (this.editableTeamTitle?.description || "").trim(),
        };
        if (!teamTitlePayload.id) {
          toast.error("ID du titre introuvable (teamTitle.id). Rechargez la page et réessayez.");
          this.isSaving = false;
          this._snapshot = null;
          return;
        }
        const teamMembersPayload = this.editableTeamMembers
          .filter((m) => this.resolveMemberId(m))
          .map((m) => ({
            id: Number(this.resolveMemberId(m)),
            titre: (m.titre || "").trim(),
            description: (m.description || "").trim(),
          }));

        await http.put("team-section", {
          teamTitle: teamTitlePayload,
          teamMembers: teamMembersPayload,
        });

        // 3) Sync images (upsert)
        try {
          const syncs = this.editableTeamMembers
            .filter((m) => this.resolveMemberId(m))
            .filter((m) => (m.image_url && m.image_url.trim()) || (m.alt && m.alt.trim()))
            .map((m) =>
              this.upsertImageForContenu(this.resolveMemberId(m), m.image_url?.trim() || "", (m.alt || "").trim())
            );
          await Promise.all(syncs);
        } catch (e) {
          console.warn("[TeamSectionEditModal] Sync images warning:", e?.message || e);
        }

        const createdMsg = createdIds.length ? `${createdIds.length} créé(s)` : "";
        toast.success(`Section Équipe sauvegardée. ${createdMsg}`.trim());

        this.isSaving = false;
        this._snapshot = null;
        this.$emit("saved");

        this.$nextTick(() => {
          try { this._initialHash = JSON.stringify({ t: this.editableTeamTitle, s: this.editableTeamMembers }); } catch {}
        });
      } catch (error) {
        if (this._snapshot) {
          this.editableTeamTitle = JSON.parse(JSON.stringify(this._snapshot.title));
          this.editableTeamMembers = JSON.parse(JSON.stringify(this._snapshot.members));
          this._snapshot = null;
        }
        this.isSaving = false;
        this.$nextTick(() => this.focusFirstErrorField());
        console.error("[TeamSectionEditModal] saveChanges error:", error);
        const msg = error?.response?.data?.message || error?.message || "Erreur lors de la sauvegarde";
        this.toast.error(msg);
      }
    },

    onCancel() {
      if (this.hasUnsavedChanges) {
        if (!confirm("Vous avez des modifications non enregistrées. Quitter quand même ?")) return;
      }
      this.$emit("close");
    },
  },

  mounted() {
    // init expanded/touched
    this.expanded = (this.editableTeamMembers || []).map(() => false);
    this.membersTouched = (this.editableTeamMembers || []).map(() => ({
      titre: false, description: false, image_url: false, alt: false,
    }));
    if (this.membersTouched.length !== this.editableTeamMembers.length) {
      this.membersTouched = this.editableTeamMembers.map((_, i) =>
        this.membersTouched[i] || { titre: false, description: false, image_url: false, alt: false }
      );
    }
    try { this._initialHash = JSON.stringify({ t: this.editableTeamTitle, s: this.editableTeamMembers }); } catch {}

    // Ctrl/Cmd + S
    this._onKeydown = (e) => {
      const isMac =
        typeof navigator !== "undefined" &&
        navigator.platform &&
        navigator.platform.toUpperCase().includes("MAC");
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
