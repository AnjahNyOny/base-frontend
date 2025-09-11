<template>
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    @keydown.esc="$emit('close')"
    tabindex="-1"
  >
    <!-- Card -->
    <div
      class="relative w-11/12 md:w-3/4 lg:w-[900px] max-h-[90vh] overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-gray-100 shadow-2xl"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100">
        <div class="flex items-start gap-3">
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <i class="fas fa-handshake-angle"></i>
          </span>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-ink-900 leading-tight">
              Modifier – Pourquoi nous choisir
            </h2>
            <p class="text-ink-500 text-sm">
              Titre de la section et raisons (icône Font Awesome uniquement).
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
                v-model="editableTitle.titre"
                @blur="markSectionTouched('titre')"
                :class="[
                  'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                  sectionTouched.titre && sectionErrors.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                ]"
                placeholder="Ex: Pourquoi nous choisir ?"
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
                v-model="editableTitle.description"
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
                {{ (editableTitle.description || '').length }}/300
              </div>
            </div>
          </div>
        </section>

        <!-- Liste des raisons -->
        <section>
          <h3 class="sr-only">Liste des raisons</h3>

          <!-- Toolbar -->
          <div class="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div class="relative w-full sm:max-w-sm">
              <i class="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="w-full rounded-full border border-gray-300 bg-white pl-9 pr-3 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
                placeholder="Rechercher…"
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
                @click="addReason"
                class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
              >
                <i class="fas fa-plus"></i>
                Ajouter une raison
              </button>
            </div>
          </div>

          <!-- Items -->
          <div
            v-for="(reason, _i) in filteredReasons"
            :key="reason.id || getIndex(reason)"
            class="rounded-xl border border-gray-100 bg-white shadow-soft overflow-hidden mb-4"
          >
            <!-- Header -->
            <button
              type="button"
              class="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-ink-50/60"
              @click="toggle(getIndex(reason))"
            >
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fas fa-star"></i>
              </span>
              <span class="min-w-0 flex-1 truncate text-ink-900 font-medium">
                {{ reason.titre || `Raison ${getIndex(reason) + 1}` }}
              </span>
              <span v-if="!reason.id" class="ml-2 inline-flex items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 px-2 py-0.5 text-[11px] font-medium">
                Nouveau
              </span>
              <div class="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  @click.stop="duplicateReason(getIndex(reason))"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-ink-500 hover:bg-ink-50"
                  aria-label="Dupliquer"
                  title="Dupliquer"
                >
                  <i class="fas fa-clone"></i>
                </button>
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(reason), reason.id)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md text-red-600 hover:bg-red-50"
                  aria-label="Supprimer"
                >
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
              <i class="fas fa-chevron-down text-ink-400 transition-transform duration-200" :class="{ 'rotate-180': isExpanded(getIndex(reason)) }"></i>
            </button>

            <!-- Détails -->
            <div v-show="isExpanded(getIndex(reason))" class="px-5 pb-5 pt-1">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Titre</label>
                  <input
                    type="text"
                    v-model="reason.titre"
                    @blur="markReasonTouched(getIndex(reason), 'titre')"
                    :ref="el => setTitleRef(getIndex(reason), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300',
                      reasonsTouched[getIndex(reason)]?.titre && reasonsErrors[getIndex(reason)]?.titre ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Ex: Expertise certifiée"
                  />
                  <p v-if="reasonsTouched[getIndex(reason)]?.titre && reasonsErrors[getIndex(reason)]?.titre" class="mt-1 text-xs text-red-600">
                    {{ reasonsErrors[getIndex(reason)].titre }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Description</label>
                  <textarea
                    v-model="reason.description"
                    rows="3"
                    maxlength="300"
                    @blur="markReasonTouched(getIndex(reason), 'description')"
                    :ref="el => setDescRef(getIndex(reason), el)"
                    :class="[
                      'w-full rounded-lg border px-4 py-2.5 shadow-sm focus:border-brand-400 focus:ring-2 focus:ring-brand-300 resize-y',
                      reasonsTouched[getIndex(reason)]?.description && reasonsErrors[getIndex(reason)]?.description ? 'border-red-300 focus:ring-red-300' : 'border-gray-300'
                    ]"
                    placeholder="Détail bref… (max 300 caractères)"
                  ></textarea>
                  <div class="mt-1 flex items-center justify-between">
                    <p v-if="reasonsTouched[getIndex(reason)]?.description && reasonsErrors[getIndex(reason)]?.description" class="text-xs text-red-600">
                      {{ reasonsErrors[getIndex(reason)].description }}
                    </p>
                    <span class="ml-auto text-[11px] text-ink-400">{{ descCount(reason) }}/300</span>
                  </div>
                </div>

                <!-- Icône (token icon_alt) -->
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium uppercase tracking-wide text-ink-500 mb-1.5">Icône</label>
                  <IconPicker
                    v-model="reason.icon_alt"
                    label="Icône"
                    help="Choisissez une icône Font Awesome. Un token « icon:fa-solid fa-... » sera enregistré."
                  />
                </div>
              </div>

              <!-- Actions (mobile) -->
              <div class="mt-4 flex sm:hidden justify-end">
                <button
                  type="button"
                  @click.stop="confirmDeletion(getIndex(reason), reason.id)"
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

      <!-- Footer -->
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
          :disabled="isSaving || hasErrors"
          :title="hasErrors ? 'Veuillez corriger les erreurs avant d’enregistrer' : ''"
          class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white
                 bg-brand-600 hover:bg-brand-700 shadow-soft hover:shadow-card
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <i class="fas fa-floppy-disk"></i>
          <span v-if="!isSaving">Enregistrer</span>
          <span v-else>Enregistrement…</span>
        </button>
      </div>

      <!-- Confirm -->
      <ConfirmationModal
        v-if="showConfirm"
        :message="`Voulez-vous vraiment supprimer « ${reasonToDeleteTitle || 'cet élément'} » ?`"
        @confirm="deleteReason"
        @cancel="showConfirm = false"
      />
    </div>
  </div>
</template>

<script>
import { useToast } from 'vue-toastification'
import ConfirmationModal from '@/components/Admin_Component/Modals/ConfirmationModal.vue'
import { fetchPageIdByCode } from '@/utils/pageUtils'
import http from '@/api/http'
import IconPicker from '@/components/Admin_Component/Shared/ui/IconPicker.vue'

export default {
  name: 'WhyChooseUsEditModal',
  components: { ConfirmationModal, IconPicker },
  emits: ['close', 'saved', 'content-deleted'],
  props: {
    data: { type: Object, required: true }, // { whyChooseUsTitle, whyChooseUsList }
    langue: { type: String, default: null },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: 'about' },
  },
  data() {
    return {
      toast: null,
      editableTitle: {
        ...(this.data?.whyChooseUsTitle || {}),
        titre: this.data?.whyChooseUsTitle?.titre ?? '',
        description: this.data?.whyChooseUsTitle?.description ?? '',
      },
      editableReasons: Array.isArray(this.data?.whyChooseUsList)
        ? this.data.whyChooseUsList.map(r => ({
            ...r,
            titre: r?.titre ?? '',
            description: r?.description ?? '',
            icon_alt: r?.icon_alt ?? (typeof r?.alt === 'string' && r.alt.startsWith('icon:') ? r.alt : ''), // rétro-compat
          }))
        : [],
      searchQuery: '',
      expanded: [],
      sectionTouched: { titre: false, description: false },
      reasonsTouched: [],
      showConfirm: false,
      reasonToDeleteIndex: null,
      reasonToDeleteId: null,
      reasonToDeleteTitle: null,
      isSaving: false,
      _snapshot: null,
      titleRefs: {}, descRefs: {},
    }
  },
  created() { this.toast = useToast() },
  computed: {
    filteredReasons() {
      const q = (this.searchQuery || '').toLowerCase()
      if (!q) return this.editableReasons
      return this.editableReasons.filter(r =>
        (r.titre || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
      )
    },
    sectionErrors() {
      const desc = this.editableTitle?.description || ''
      return {
        titre: !(this.editableTitle?.titre || '').trim() ? 'Le titre de la section est obligatoire.' : null,
        description: desc.length > 300 ? `Max 300 caractères (${desc.length}/300).` : null,
      }
    },
    reasonsErrors() {
      return this.editableReasons.map(r => {
        const errors = { titre: null, description: null, icon_alt: null }
        const title = (r.titre || '').trim()
        const desc = (r.description || '')
        if (!title) errors.titre = 'Le titre est obligatoire.'
        if (desc.length > 300) errors.description = `Max 300 caractères (${desc.length}/300).`
        // Optionnel: si l'icône est fournie, elle doit commencer par "icon:"
        if (r.icon_alt && !/^icon:/i.test(String(r.icon_alt))) {
          errors.icon_alt = 'Format icône invalide. Utilisez un token "icon:fa-solid fa-...".'
        }
        return errors
      })
    },
    hasErrors() {
      if (this.sectionErrors.titre) return true
      return this.reasonsErrors.some(e => e.titre || e.description || e.icon_alt)
    },
    allExpanded() {
      const total = this.editableReasons.length
      if (total === 0) return false
      return this.expanded.length === total && this.expanded.every(Boolean)
    },
  },
  methods: {
    // Focus helpers
    setTitleRef(i, el) { if (el) this.titleRefs[i] = el },
    setDescRef(i, el)  { if (el) this.descRefs[i]  = el },
    focusFirstField(i) { (this.titleRefs[i] || this.descRefs[i])?.focus?.() },
    focusFirstErrorField() {
      if (this.sectionErrors.titre) return this.$el.querySelector('#section-title')?.focus()
      for (let i = 0; i < this.reasonsErrors.length; i++) {
        const e = this.reasonsErrors[i] || {}
        if (e.titre && this.titleRefs[i]) { this.titleRefs[i].focus(); return }
        if (e.description && this.descRefs[i]) { this.descRefs[i].focus(); return }
      }
    },

    // Accordion
    isExpanded(idx) { return !!this.expanded[idx] },
    toggle(idx) {
      const arr = [...this.expanded]
      arr[idx] = !arr[idx]
      this.expanded = arr
      if (this.expanded[idx]) this.$nextTick(() => this.focusFirstField(idx))
    },
    toggleAllSmart() {
      const total = this.editableReasons.length
      const openCount = this.expanded.filter(Boolean).length
      const shouldOpen = openCount < total
      this.expanded = this.editableReasons.map(() => shouldOpen)
    },

    // Touched
    markSectionTouched(field) { this.sectionTouched[field] = true },
    markReasonTouched(idx, field) {
      if (!this.reasonsTouched[idx]) this.reasonsTouched[idx] = { titre: false, description: false, icon_alt: false }
      this.reasonsTouched[idx][field] = true
    },
    descCount(r) { return (r?.description || '').length },
    getIndex(reason) { return this.editableReasons.indexOf(reason) },

    // CRUD list
    addReason() {
      const blank = { titre: '', description: '', icon_alt: '' }
      this.editableReasons.push(blank)
      this.expanded = this.editableReasons.map((_, i) => i === this.editableReasons.length - 1)
      this.reasonsTouched.push({ titre: false, description: false, icon_alt: false })
      this.$nextTick(() => this.focusFirstField(this.editableReasons.length - 1))
    },
    duplicateReason(idx) {
      const src = this.editableReasons[idx]
      const copy = { ...src, id: null, titre: `${src.titre || 'Raison'} (copie)` }
      this.editableReasons.splice(idx + 1, 0, copy)
      this.expanded = this.editableReasons.map((_, i) => (i === idx + 1 ? true : this.expanded[i] || false))
      this.reasonsTouched.splice(idx + 1, 0, { titre: true, description: !!copy.description, icon_alt: !!copy.icon_alt })
      this.$nextTick(() => this.focusFirstField(idx + 1))
    },
    confirmDeletion(index, id) {
      this.reasonToDeleteIndex = index
      this.reasonToDeleteId = id ?? null
      const r = this.editableReasons?.[index]
      this.reasonToDeleteTitle = r?.titre || `Élément ${index + 1}`
      this.showConfirm = true
    },
    async deleteReason() {
      try {
        const idx = this.reasonToDeleteIndex
        const id = this.reasonToDeleteId
        this.showConfirm = false

        if (!id) {
          this.editableReasons.splice(idx, 1)
          this.reasonsTouched.splice(idx, 1)
          this.$emit('content-deleted')
          this.toast.success('Élément retiré.')
          return
        }

        // Nettoyer aussi la ligne ContenuImage via upsert "vide"
        try { await http.put(`images/by-contenu/${id}`, { image_url: '', alt: '', icon_alt: '' }) } catch {}

        await http.delete(`why-choose-us/${id}`)

        this.editableReasons.splice(idx, 1)
        this.reasonsTouched.splice(idx, 1)
        this.$emit('content-deleted')
        this.toast.success('Élément supprimé avec succès !')
      } catch (e) {
        this.toast.error(e?.message || 'Erreur lors de la suppression.')
        console.error('[WhyEditModal] delete error:', e)
      }
    },

    resolveId(o) {
      const raw = o && o.id
      if (raw == null || raw === '') return null
      const n = Number(raw)
      if (Number.isFinite(n) && n > 0) return n
      if (/^\d+$/.test(String(raw))) return Number(raw)
      return null
    },

    // --- Upsert icon_alt dédié (via /images/by-contenu/:id) ---
    async upsertIconAlt(contenuId, token) {
      if (!Number.isFinite(contenuId) || contenuId <= 0) return
      const icon = (token || '').trim()
      try {
        if (!icon) {
          // envoi vide -> le contrôleur supprime la ligne si aucun champ
          await http.put(`images/by-contenu/${contenuId}`, { image_url: '', alt: '', icon_alt: '' })
        } else {
          await http.put(`images/by-contenu/${contenuId}`, { icon_alt: icon })
        }
      } catch (e) {
        console.warn('[WhyEditModal] upsertIconAlt failed:', e?.response?.data || e?.message || e)
      }
    },

    async saveChanges() {
      try {
        if (this.isSaving) return

        // validation
        if (this.hasErrors) {
          this.toast.error('Veuillez corriger les erreurs avant d’enregistrer.')
          this.$nextTick(() => this.focusFirstErrorField())
          return
        }

        this.isSaving = true
        this._snapshot = {
          title: JSON.parse(JSON.stringify(this.editableTitle)),
          reasons: JSON.parse(JSON.stringify(this.editableReasons)),
        }

        // 1) page_id
        let pageIdNum = Number(this.pageId)
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          const lang = (this.langue || 'fr').trim() || 'fr'
          const resolved = await fetchPageIdByCode(this.pageCode || 'about', lang)
          pageIdNum = Number(resolved?.page_id ?? resolved?.id ?? resolved)
        }
        if (!Number.isFinite(pageIdNum) || pageIdNum <= 0) {
          this.toast.error('Identifiant de page introuvable (page_id).')
          this.isSaving = false
          this._snapshot = null
          return
        }

        // 2) créer les nouvelles raisons
        for (const r of this.editableReasons) {
          const rid = this.resolveId(r)
          if (!rid) {
            const payload = {
              titre: (r.titre || '').trim(),
              description: (r.description || '').trim(),
              page_id: pageIdNum,
            }
            const { data } = await http.post('why-choose-us', payload)
            const newId = data?.id ?? data?.insertId ?? null
            if (newId) r.id = newId
          }
        }

        // 3) PUT bulk (titre + raisons)
        const titlePayload = {
          id: this.editableTitle?.id,
          titre: (this.editableTitle?.titre || '').trim(),
          description: (this.editableTitle?.description || '').trim(),
        }
        if (!titlePayload.id) {
          this.toast.error("ID du titre introuvable (whyChooseUsTitle.id). Rechargez la page et réessayez.")
          this.isSaving = false
          this._snapshot = null
          return
        }

        const listPayload = this.editableReasons
          .filter(r => this.resolveId(r))
          .map(r => ({
            id: Number(this.resolveId(r)),
            titre: (r.titre || '').trim(),
            description: (r.description || '').trim(),
          }))

        await http.put('why-choose-us', {
          whyChooseUsTitle: titlePayload,
          whyChooseUsList: listPayload,
        })

        // 4) Upsert icon_alt pour chaque raison
        await Promise.all(
          this.editableReasons
            .filter(r => this.resolveId(r))
            .map(r => this.upsertIconAlt(this.resolveId(r), r.icon_alt))
        )

        this.toast.success('Section enregistrée.')
        this.isSaving = false
        this._snapshot = null
        this.$emit('saved')
      } catch (e) {
        if (this._snapshot) {
          this.editableTitle  = JSON.parse(JSON.stringify(this._snapshot.title))
          this.editableReasons = JSON.parse(JSON.stringify(this._snapshot.reasons))
          this._snapshot = null
        }
        this.isSaving = false
        this.$nextTick(() => this.focusFirstErrorField())
        console.error('[WhyEditModal] saveChanges error:', e)
        this.toast.error(e?.message || 'Erreur lors de la sauvegarde')
      }
    },
  },
  mounted() {
    this.expanded = this.editableReasons.map(() => false)
    this.reasonsTouched = this.editableReasons.map(() => ({ titre: false, description: false, icon_alt: false }))
  },
}
</script>

<style scoped>
.rotate-180 { transform: rotate(180deg); }
</style>
