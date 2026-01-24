<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')" tabindex="-1">
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl animate-[modalIn_.2s_ease-out]"
      role="dialog" aria-modal="true">
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span
            class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-users"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier la section Équipe
            </h2>
            <p class="text-ink-500 text-sm">
              Gérez les membres, leurs rôles, photos et réseaux sociaux.
            </p>
          </div>
          <button @click="$emit('close')"
            class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            aria-label="Fermer">
            <i class="fas fa-xmark"></i>
          </button>
        </div>
      </div>

      <div class="overflow-y-auto max-h-[calc(90vh-64px-72px)] px-6 sm:px-8 py-6 space-y-8">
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
              <input id="section-title" type="text" v-model="editableTeamTitle.titre"
                @blur="markSectionTouched('titre')" :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.titre && sectionErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]" placeholder="Ex: Notre Équipe" />
              <p v-if="sectionTouched.titre && sectionErrors.titre" class="mt-1 text-xs text-red-600">
                {{ sectionErrors.titre }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">
                Description
              </label>
              <textarea v-model="editableTeamTitle.description" rows="3" maxlength="300"
                @blur="markSectionTouched('description')" :class="[
                  'w-full rounded-lg border bg-white px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.description && sectionErrors.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]" placeholder="Bref texte d’introduction…"></textarea>
              <div class="mt-1 text-[11px] text-ink-400 text-right">
                {{ (editableTeamTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <section>
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input v-model.trim="searchQuery" type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher un membre…" />
            </div>
            <div class="flex items-center gap-2">
              <button type="button" @click="toggleAllSmart"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
                <i :class="allExpanded ? 'fas fa-minus-square' : 'fas fa-plus-square'"></i>
                {{ allExpanded ? 'Tout fermer' : 'Tout ouvrir' }}
              </button>
              <button type="button" @click="addMember"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">
                <i class="fas fa-plus"></i>
                Ajouter un membre
              </button>
            </div>
          </div>

          <div v-for="(member, idx) in filteredMembers" :key="(member && (member.id || member.__key)) || idx"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4">
            
            <button type="button" class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(idx)">
              <div class="h-10 w-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
                <img v-if="member.image_url" :src="member.image_url" class="h-full w-full object-cover" />
                <div v-else class="h-full w-full flex items-center justify-center text-gray-400">
                  <i class="fas fa-user"></i>
                </div>
              </div>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ member.titre || `Nouveau membre` }}
              </span>
              <span v-if="!member.id"
                class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button type="button" @click.stop="duplicateMember(idx)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  title="Dupliquer">
                  <i class="fas fa-clone"></i>
                </button>
                <button type="button" @click.stop="confirmDeletion(idx, member.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  title="Supprimer">
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200"
                :class="{ 'rotate-180': isExpanded(idx) }"></i>
            </button>

            <div v-show="isExpanded(idx)" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Nom & Poste</label>
                  <input type="text" v-model="member.titre" @blur="markMemberTouched(idx, 'titre')"
                    :ref="el => setTitleRef(idx, el)" :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      membersTouched[idx]?.titre && membersErrors[idx]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]" placeholder="Ex: Jane Doe — Consultante SAP" />
                  <p v-if="membersTouched[idx]?.titre && membersErrors[idx]?.titre" class="mt-1 text-xs text-red-600">
                    {{ membersErrors[idx].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Biographie</label>
                  <textarea v-model="member.description" rows="2" maxlength="300"
                    class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y"
                    placeholder="Bio courte du membre…"></textarea>
                </div>

                <div>
                  <ImagePicker v-model="member.image_url" :use-library="true"
                    @open-library="() => { activeIdx = idx; showLibrary = true; }" />
                </div>
                <div>
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Texte Alt</label>
                  <input type="text" v-model="member.alt" class="w-full rounded-lg border border-gray-300 px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300" placeholder="Description image" />
                </div>

                <div class="sm:col-span-2 mt-2 pt-4 border-t border-gray-100">
                  <label class="block text-xs font-bold uppercase tracking-wide text-ink-500 mb-3">
                    Réseaux Sociaux
                  </label>
                  
                  <div class="space-y-3">
                    <div v-for="(net, nIdx) in member.reseaux" :key="nIdx" class="flex gap-2 items-start">
                      <div class="w-1/3 sm:w-1/4">
                        <select v-model="net.icon_alt" @change="updatePlatform(net)" class="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300">
                          <option value="fa-brands fa-linkedin-in">LinkedIn</option>
                          <option value="fa-brands fa-github">GitHub</option>
                          <option value="fa-brands fa-twitter">Twitter</option>
                          <option value="fa-solid fa-envelope">Email</option>
                          <option value="fa-solid fa-link">Autre</option>
                        </select>
                      </div>
                      
                      <div class="flex-1 relative">
                        <input type="text" v-model="net.url" 
                          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                          placeholder="https://..." />
                      </div>

                      <button type="button" @click="removeNetwork(member, nIdx)" 
                        class="mt-1 text-ink-400 hover:text-red-500 transition">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>

                  <button type="button" @click="addNetwork(member)" class="mt-3 text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                    <i class="fas fa-plus-circle"></i> Ajouter un réseau
                  </button>
                </div>

              </div>

              <div class="mt-4 flex sm:hidden justify-end">
                <button type="button" @click.stop="confirmDeletion(idx, member.id)"
                  class="inline-flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium">
                  <i class="fas fa-trash-can"></i>
                  Supprimer ce membre
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div
        class="sticky bottom-0 w-full bg-white/90 backdrop-blur border-t border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-end gap-3">
        <button @click="onCancel" type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
          Annuler
        </button>
        <button @click="saveChanges" type="button" :disabled="hasErrors || isSaving"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft disabled:opacity-60 disabled:cursor-not-allowed">
          <i class="fas fa-floppy-disk"></i>
          <span v-if="!isSaving">Enregistrer</span>
          <span v-else>Enregistrement…</span>
        </button>
      </div>

      <ConfirmationModal v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${memberToDeleteTitle || 'ce membre'} » ?`" @confirm="deleteMember"
        @cancel="showConfirm = false" />
    </div>

    <FileLibraryModal :show="showLibrary" :allow-multiple="true" @close="showLibrary = false" @pick="onPickFromLibrary" />
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http";
import ConfirmationModal from "@/components/Admin_Component/Modals/ConfirmationModal.vue";
import ImagePicker from "@/components/Admin_Component/Shared/ui/ImagePicker.vue";
import FileLibraryModal from "@/components/Admin_Component/Shared/ui/FileLibraryModal.vue";

export default {
  name: "TeamSectionEditModal",
  components: { ConfirmationModal, ImagePicker, FileLibraryModal },
  emits: ["close", "saved", "content-deleted"],
  props: {
    data: { type: Object, required: true },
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
      
      titleRefs: {},
      isSaving: false,
      
      showLibrary: false,
      activeIdx: null,
      
      // Utils pour keys locales
      _localIds: 0,
    };
  },
  created() {
    this.toast = useToast();
  },
  computed: {
    sectionErrors() {
      const desc = this.editableTeamTitle?.description || "";
      return {
        titre: !(this.editableTeamTitle?.titre || "").trim() ? "Le titre est obligatoire." : null,
        description: desc.length > 300 ? `Max 300 caractères.` : null,
      };
    },
    membersErrors() {
      return (this.editableTeamMembers || []).map((m) => {
        const errors = { titre: null };
        if (!(m.titre || "").trim()) errors.titre = "Titre obligatoire";
        return errors;
      });
    },
    hasErrors() {
      return this.sectionErrors.titre || this.membersErrors.some(e => e.titre);
    },
    allExpanded() {
      if (!this.editableTeamMembers.length) return false;
      return this.expanded.every(Boolean);
    },
    filteredMembers() {
      const q = String(this.searchQuery || "").toLowerCase();
      if (!q) return this.editableTeamMembers;
      return this.editableTeamMembers.filter(m => 
        (m.titre || "").toLowerCase().includes(q)
      );
    }
  },
  watch: {
    data: {
      handler(val) {
        this.editableTeamTitle = this.normalizeSectionTitle(val?.teamTitle);
        this.editableTeamMembers = this.withLocalKeys(val?.teamMembers);
        this.expanded = this.editableTeamMembers.map(() => false);
      },
      deep: false
    }
  },
  methods: {
    // --- GESTION RESEAUX ---
    addNetwork(member) {
      if (!member.reseaux) member.reseaux = [];
      member.reseaux.push({ 
        icon_alt: "fa-brands fa-linkedin-in", 
        url: "", 
        plateforme: "LinkedIn" 
      });
    },
    removeNetwork(member, index) {
      member.reseaux.splice(index, 1);
    },
    updatePlatform(net) {
      // Met à jour le nom de la plateforme en fonction de l'icône choisie (pour la BDD)
      const map = {
        "fa-brands fa-linkedin-in": "LinkedIn",
        "fa-brands fa-github": "GitHub",
        "fa-brands fa-twitter": "Twitter",
        "fa-solid fa-envelope": "Email",
        "fa-solid fa-link": "Autre"
      };
      net.plateforme = map[net.icon_alt] || "Autre";
    },

    // --- NORMALIZATION ---
    normalizeSectionTitle(src = {}) {
      return { id: src?.id ?? null, titre: src?.titre ?? "", description: src?.description ?? "" };
    },
    normalizeMember(m = {}) {
      return {
        id: m.id ?? null,
        __key: m.__key ?? `local_${++this._localIds}`,
        titre: (m.titre ?? "").trim(),
        description: m.description ?? "",
        image_url: m.image_url ?? "",
        alt: m.alt ?? "",
        // Important: Cloner les réseaux pour éviter la ref partagée
        reseaux: Array.isArray(m.reseaux) ? JSON.parse(JSON.stringify(m.reseaux)) : []
      };
    },
    withLocalKeys(arr) {
      return (Array.isArray(arr) ? arr : []).map(this.normalizeMember);
    },

    // --- ACTIONS ---
    addMember() {
      this.editableTeamMembers.push(this.normalizeMember({ titre: "" }));
      this.membersTouched.push({});
      this.expanded.push(true);
      this.$nextTick(() => {
        // scroll to bottom logic if needed
      });
    },
    duplicateMember(i) {
      const copy = this.normalizeMember(this.editableTeamMembers[i]);
      copy.id = null;
      copy.titre += " (copie)";
      this.editableTeamMembers.splice(i + 1, 0, copy);
      this.expanded.splice(i + 1, 0, true);
    },
    
    // --- DELETE ---
    confirmDeletion(index, id) {
      this.memberToDeleteIndex = index;
      this.memberToDeleteId = id;
      this.memberToDeleteTitle = this.editableTeamMembers[index].titre;
      this.showConfirm = true;
    },
    async deleteMember() {
      try {
        if (this.memberToDeleteId) {
          await http.delete(`team-section/${this.memberToDeleteId}`);
        }
        this.editableTeamMembers.splice(this.memberToDeleteIndex, 1);
        this.expanded.splice(this.memberToDeleteIndex, 1);
        this.showConfirm = false;
        this.toast.success("Membre supprimé.");
        this.$emit("content-deleted"); // Force reload parent
      } catch (e) {
        this.toast.error("Erreur suppression.");
      }
    },

    // --- SAVE ---
    async saveChanges() {
      if (this.isSaving) return;
      this.isSaving = true;

      try {
        // 1. Creation des nouveaux membres
        for (const m of this.editableTeamMembers) {
          if (!m.id) {
            // Création simple (titre/desc)
            const payload = {
              titre: m.titre,
              description: m.description,
              page_id: Number(this.pageId || this.data?.teamTitle?.page_id)
            };
            const { data } = await http.post("team-section", payload);
            m.id = data.id || data.insertId; // On récupère l'ID pour le PUT suivant
          }
        }

        // 2. Bulk Update (Met à jour Titre Section + Tous les membres + Images + Réseaux)
        const payload = {
          teamTitle: this.editableTeamTitle,
          teamMembers: this.editableTeamMembers.map(m => ({
            id: m.id,
            titre: m.titre,
            description: m.description,
            reseaux: m.reseaux // Le backend gère la suppression/recréation
          }))
        };

        await http.put("team-section", payload);

        // 3. Sync Images (séparé car géré par un autre service souvent)
        const imagePromises = this.editableTeamMembers.map(m => {
          if (!m.image_url) return Promise.resolve();
          return http.put(`images/by-contenu/${m.id}`, { 
            image_url: m.image_url, 
            alt: m.alt 
          }).catch(() => {
            // Fallback create si existe pas
            return http.post("images", { contenu_id: m.id, image_url: m.image_url, alt: m.alt });
          });
        });
        await Promise.allSettled(imagePromises);

        this.toast.success("Sauvegarde réussie !");
        this.$emit("saved");
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors de la sauvegarde.");
      } finally {
        this.isSaving = false;
      }
    },

    // --- UI UTILS ---
    toggle(i) { this.expanded[i] = !this.expanded[i]; },
    toggleAllSmart() {
      const val = !this.allExpanded;
      this.expanded = this.expanded.map(() => val);
    },
    markSectionTouched(f) { this.sectionTouched[f] = true; },
    markMemberTouched(i, f) {
      if(!this.membersTouched[i]) this.membersTouched[i] = {};
      this.membersTouched[i][f] = true;
    },
    isExpanded(i) {
    return !!this.expanded[i];
  },

  toggle(i) { 
    this.expanded[i] = !this.expanded[i]; 
  },
    setTitleRef(i, el) { if(el) this.titleRefs[i] = el; },
    onPickFromLibrary(val) {
      const v = Array.isArray(val) ? val[0] : val;
      if (this.activeIdx != null && v) this.editableTeamMembers[this.activeIdx].image_url = v;
      this.showLibrary = false;
    },
    onCancel() { this.$emit("close"); }
  },
  mounted() {
    this.expanded = this.editableTeamMembers.map(() => false);
  }
};
</script>

<style scoped>
@keyframes modalIn { from { opacity: 0; transform: translateY(6px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
.rotate-180 { transform: rotate(180deg); }
</style>