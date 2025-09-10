<template>
  <teleport :to="teleportTarget">
    <div v-if="show" class="fixed inset-0 z-[1000]">
      <!-- Backdrop -->
      <div
        class="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        @click="close"
      />
      <!-- Panel -->
      <div
        class="absolute inset-0 grid place-items-center p-4"
        @keydown.stop
      >
        <div
          ref="panel"
          class="relative w-[min(1000px,92vw)] max-h-[86vh] overflow-hidden rounded-3xl bg-white shadow-[0_24px_80px_-22px_rgba(2,6,23,.4)] ring-1 ring-ink-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iconlib-title"
          @keydown.esc.prevent.stop="close"
        >
          <!-- Top accent -->
          <div class="absolute top-0 inset-x-0 h-[5px] bg-gradient-to-r from-brand-500 via-indigo-500 to-brand-400"></div>

          <!-- Header -->
          <div class="px-6 sm:px-7 pt-6 pb-4">
            <div class="flex items-start gap-3">
              <div class="grid place-items-center h-10 w-10 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fa-solid fa-icons"></i>
              </div>
              <div class="min-w-0">
                <h2 id="iconlib-title" class="text-lg sm:text-xl font-extrabold text-ink-900">
                  Bibliothèque d’icônes
                </h2>
                <p class="text-sm text-ink-500">
                  Recherchez et sélectionnez une icône Font Awesome.
                </p>
              </div>

              <button
                @click="close"
                class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-full
                       bg-white text-ink-500 ring-1 ring-ink-200/70 hover:text-brand-600 hover:ring-brand-300
                       shadow-sm transition"
                aria-label="Fermer"
              >
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <!-- Search + filters -->
            <div class="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center">
              <div class="relative flex-1">
                <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
                <input
                  ref="search"
                  v-model.trim="query"
                  type="text"
                  autocomplete="off"
                  placeholder="Rechercher (ex : microchip, cloud, shield, aws…) — Entrée pour sélectionner"
                  class="w-full rounded-2xl border border-ink-200 ring-1 ring-ink-100 bg-white pl-9 pr-3 py-2.5
                         shadow-[inset_0_1px_0_rgba(255,255,255,.6)]
                         focus:border-brand-300 focus:ring-2 focus:ring-brand-300"
                  @keydown.down.prevent="moveFocus(1)"
                  @keydown.up.prevent="moveFocus(-1)"
                  @keydown.enter.prevent="pickFocused()"
                />
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  :class="chipClass(activeSets.solid)"
                  @click="toggleSet('solid')"
                >
                  <i class="fa-solid fa-shapes mr-2"></i> Solid
                </button>
                <button
                  type="button"
                  :class="chipClass(activeSets.brands)"
                  @click="toggleSet('brands')"
                >
                  <i class="fa-brands fa-font-awesome mr-2"></i> Brands
                </button>
                <button
                  v-if="anySetOff"
                  type="button"
                  class="inline-flex items-center h-9 px-3 rounded-full text-ink-500 hover:text-ink-700 hover:bg-ink-50"
                  @click="resetSets"
                  title="Réinitialiser les filtres"
                >
                  <i class="fa-solid fa-rotate"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Body -->
          <div class="px-6 sm:px-7 pb-6">
            <!-- Count -->
            <div class="mb-2 text-[12px] text-ink-500">
              {{ filtered.length }} icône{{ filtered.length>1?'s':'' }}
            </div>

            <!-- Grid -->
            <div
              ref="grid"
              class="grid gap-2.5 sm:gap-3 grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6
                     max-h-[56vh] overflow-auto pr-1"
              @keydown.left.prevent="moveFocus(-1)"
              @keydown.right.prevent="moveFocus(1)"
              @keydown.down.prevent="moveFocus(gridCols)"
              @keydown.up.prevent="moveFocus(-gridCols)"
              @keydown.enter.prevent="pickFocused()"
            >
              <button
                v-for="(ico, i) in filtered"
                :key="ico.style + '-' + ico.name"
                :ref="el => cellRefs[i] = el"
                type="button"
                class="group relative flex items-center gap-3 rounded-xl border border-ink-200 bg-white px-3 py-2.5
                       hover:border-brand-300 hover:ring-1 hover:ring-brand-200
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                :class="i === focusedIndex ? 'ring-2 ring-brand-300 border-brand-300' : ''"
                @click="pick(ico)"
                @mouseenter="focusedIndex = i"
              >
                <span class="grid place-items-center h-8 w-8 rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <i :class="ico.style + ' ' + ico.name"></i>
                </span>
                <span class="min-w-0">
                  <span class="block text-sm font-medium text-ink-800 truncate">
                    {{ labelOf(ico) }}
                  </span>
                  <span class="block text-[10px] text-ink-400 truncate">
                    {{ ico.style }} {{ ico.name }}
                  </span>
                </span>
              </button>
            </div>

            <!-- Empty -->
            <div v-if="!filtered.length" class="py-12 text-center text-ink-500">
              <i class="fa-regular fa-face-thinking text-xl opacity-70"></i>
              <p class="mt-2 text-sm">Aucun résultat. Essayez un autre mot-clé ou changez les filtres.</p>
            </div>

            <!-- Footer actions -->
            <div class="mt-5 flex justify-end">
              <button
                type="button"
                class="inline-flex items-center gap-2 px-5 py-2 rounded-full font-medium
                       text-ink-700 bg-white border border-ink-200 ring-1 ring-ink-100
                       hover:bg-ink-50 hover:text-brand-700 transition"
                @click="close"
              >
                <i class="fa-regular fa-circle-xmark"></i>
                Fermer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script>
/**
 * IconLibrary.vue
 * - Retourne un token: "icon:fa-solid fa-microchip" ou "icon:fa-brands fa-aws"
 * - Recherche par nom/tags
 * - Filtres Solid/Brands
 * - Navigation clavier (grille)
 */
export default {
  name: 'IconLibrary',
  props: {
    show: { type: Boolean, default: false },
    teleportTarget: { type: String, default: 'body' },
  },
  emits: ['close', 'picked'],
  data() {
    return {
      query: '',
      activeSets: { solid: true, brands: true },
      focusedIndex: 0,
      cellRefs: [],
      // Subset pragmatique d’icônes FA (ajoutez-en au besoin)
      icons: [
        // --- Solid ---
        { style: 'fa-solid', name: 'fa-microchip', tags: ['tech','hardware','cpu','chip','micro'] },
        { style: 'fa-solid', name: 'fa-database', tags: ['data','sql','storage','db'] },
        { style: 'fa-solid', name: 'fa-cloud', tags: ['cloud','btp','scp','hosting'] },
        { style: 'fa-solid', name: 'fa-shield-halved', tags: ['security','shield','grc','sod'] },
        { style: 'fa-solid', name: 'fa-diagram-project', tags: ['pi','po','cpi','integration','project'] },
        { style: 'fa-solid', name: 'fa-cogs', tags: ['settings','config','erp'] },
        { style: 'fa-solid', name: 'fa-users', tags: ['people','hr','successfactors','team'] },
        { style: 'fa-solid', name: 'fa-user-gear', tags: ['admin','roles','iam'] },
        { style: 'fa-solid', name: 'fa-gears', tags: ['process','ops','automation'] },
        { style: 'fa-solid', name: 'fa-code', tags: ['dev','code','abap','integration'] },
        { style: 'fa-solid', name: 'fa-rocket', tags: ['deploy','go-live','launch'] },
        { style: 'fa-solid', name: 'fa-bug', tags: ['qa','test','debug'] },
        { style: 'fa-solid', name: 'fa-lock', tags: ['security','auth','privacy'] },
        { style: 'fa-solid', name: 'fa-key', tags: ['key','auth','token'] },
        { style: 'fa-solid', name: 'fa-calculator', tags: ['fi','co','finance','accounting'] },
        { style: 'fa-solid', name: 'fa-chart-line', tags: ['analytics','bi','sac','bw'] },
        { style: 'fa-solid', name: 'fa-circle-check', tags: ['success','quality','ok'] },
        { style: 'fa-solid', name: 'fa-wand-magic-sparkles', tags: ['magic','ai','assist','tooling'] },
        { style: 'fa-solid', name: 'fa-plug', tags: ['connect','integration','api'] },
        { style: 'fa-solid', name: 'fa-boxes-stacked', tags: ['mm','warehouse','stock','logistics'] },
        { style: 'fa-solid', name: 'fa-sitemap', tags: ['architecture','structure'] },
        { style: 'fa-solid', name: 'fa-server', tags: ['server','infra','on-prem'] },
        { style: 'fa-solid', name: 'fa-shopping-cart', tags: ['ariba','procure','purchasing'] },
        { style: 'fa-solid', name: 'fa-calendars', tags: ['date','planning'] }, // fallback if exists; harmless if not
        // --- Brands ---
        { style: 'fa-brands', name: 'fa-aws', tags: ['aws','cloud'] },
        { style: 'fa-brands', name: 'fa-microsoft', tags: ['azure','microsoft'] },
        { style: 'fa-brands', name: 'fa-salesforce', tags: ['salesforce','crm'] },
        { style: 'fa-brands', name: 'fa-git-alt', tags: ['git','ci','cd','devops'] },
        { style: 'fa-brands', name: 'fa-docker', tags: ['docker','container'] },
        { style: 'fa-brands', name: 'fa-linux', tags: ['linux','os'] },
        { style: 'fa-brands', name: 'fa-npm', tags: ['js','frontend'] },
      ],
    }
  },
  computed: {
    filtered() {
      const q = this.query.toLowerCase()
      const useSolid = this.activeSets.solid
      const useBrands = this.activeSets.brands
      const setOk = (st) =>
        (st === 'fa-solid' && useSolid) ||
        (st === 'fa-brands' && useBrands)

      if (!q) return this.icons.filter(i => setOk(i.style))
      return this.icons.filter(i => {
        if (!setOk(i.style)) return false
        const name = i.name.replace(/^fa-/, '').replace(/-/g, ' ')
        const hay = [name, ...(i.tags || [])].join(' ')
        return hay.toLowerCase().includes(q)
      })
    },
    anySetOff() {
      return !(this.activeSets.solid && this.activeSets.brands)
    },
    gridCols() {
      // estimation simple: dépend de la largeur viewport
      if (typeof window === 'undefined') return 5
      const w = window.innerWidth
      if (w >= 1280) return 6
      if (w >= 1024) return 5
      if (w >= 768) return 4
      if (w >= 480) return 3
      return 2
    },
  },
  watch: {
    show(n) {
      if (n) {
        this.lockScroll(true)
        this.$nextTick(() => {
          this.focusedIndex = 0
          this.$refs.search?.focus()
        })
      } else {
        this.lockScroll(false)
      }
    },
  },
  mounted() {
    if (this.show) this.lockScroll(true)
    window.addEventListener('keydown', this.onGlobalKey)
  },
  beforeUnmount() {
    this.lockScroll(false)
    window.removeEventListener('keydown', this.onGlobalKey)
  },
  methods: {
    chipClass(active) {
      return [
        'inline-flex items-center h-9 px-3 rounded-full text-sm font-medium transition',
        active
          ? 'bg-ink-900 text-white ring-1 ring-ink-900/10 hover:brightness-110'
          : 'bg-ink-100 text-ink-700 hover:bg-ink-200',
      ].join(' ')
    },
    labelOf(ico) {
      return ico.name.replace(/^fa-/, '').replace(/-/g, ' ')
    },
    close() {
      this.$emit('close')
    },
    pick(ico) {
      const token = `icon:${ico.style} ${ico.name}`
      this.$emit('picked', token)
    },
    pickFocused() {
      if (!this.filtered.length) return
      const i = Math.min(Math.max(this.focusedIndex, 0), this.filtered.length - 1)
      const ico = this.filtered[i]
      this.pick(ico)
    },
    toggleSet(key) {
      // bascule simple ; si on coupe tout, on réactive l'autre automatiquement
      if (key === 'solid') {
        this.activeSets.solid = !this.activeSets.solid
        if (!this.activeSets.solid && !this.activeSets.brands) this.activeSets.brands = true
      } else {
        this.activeSets.brands = !this.activeSets.brands
        if (!this.activeSets.solid && !this.activeSets.brands) this.activeSets.solid = true
      }
      this.focusedIndex = 0
    },
    resetSets() {
      this.activeSets = { solid: true, brands: true }
      this.focusedIndex = 0
    },
    moveFocus(delta) {
      if (!this.filtered.length) return
      const len = this.filtered.length
      let next = this.focusedIndex + delta
      if (next < 0) next = 0
      if (next > len - 1) next = len - 1
      this.focusedIndex = next
      this.$nextTick(() => {
        const el = this.cellRefs[this.focusedIndex]
        el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      })
    },
    onGlobalKey(e) {
      if (!this.show) return
      // éviter conflits si focus hors panel
      const within = this.$refs.panel?.contains(document.activeElement)
      if (!within) return
      if (e.key === 'Escape') {
        e.preventDefault()
        this.close()
      }
    },
    lockScroll(state) {
      const cls = 'overflow-hidden'
      const body = document?.body
      if (!body) return
      if (state) {
        body.classList.add(cls)
      } else {
        body.classList.remove(cls)
      }
    },
  },
}
</script>

<style scoped>
/* utilitaires côté Tailwind ; rien de spécifique ici */
</style>
