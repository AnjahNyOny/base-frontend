<template>
  <div class="w-full">
    <!-- Label + hint -->
    <div v-if="label || help" class="mb-1.5 flex items-center justify-between gap-2">
      <label v-if="label" :for="inputId" class="text-xs font-semibold tracking-wide text-ink-500 uppercase">
        {{ label }}
      </label>
      <span v-if="help" class="text-[11px] text-ink-400">{{ help }}</span>
    </div>

    <div
      class="flex items-stretch gap-3"
      :class="compact ? 'flex-col sm:flex-row' : 'flex-row'"
    >
      <!-- Preview tile -->
      <div
        class="shrink-0 grid place-items-center h-12 w-12 rounded-xl border bg-white ring-1 ring-ink-100 text-brand-600"
        :class="previewClass"
      >
        <i :class="previewIconClass"></i>
      </div>

      <!-- Input + actions -->
      <div class="min-w-0 flex-1">
        <div
          class="relative group"
        >
          <input
            :id="inputId"
            :value="displayValue"
            @input="onInput"
            @blur="onBlur"
            @keydown.enter.prevent="openLibrary"
            type="text"
            :placeholder="placeholder || 'icon:fa-solid fa-microchip'"
            class="block w-full rounded-xl border px-3.5 py-2.5 pr-24 bg-white
                   text-ink-900 placeholder-ink-400
                   ring-1 ring-ink-100 focus:ring-2 focus:ring-brand-300 focus:border-brand-300
                   shadow-[inset_0_1px_0_rgba(255,255,255,.6)]"
          />

          <!-- Right actions -->
          <div class="absolute inset-y-0 right-1 flex items-center gap-1.5">
            <button
              type="button"
              @click="openLibrary"
              class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg
                     text-white bg-brand-600 hover:bg-brand-700
                     shadow-sm hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              :title="btnChooseTitle"
            >
              <i class="fa-solid fa-wand-magic-sparkles text-[13px]"></i>
              <span class="text-[13px] font-semibold">{{ chooseLabel }}</span>
            </button>

            <button
              v-if="modelValue"
              type="button"
              @click="clear"
              class="inline-flex items-center justify-center h-8 w-8 rounded-lg
                     text-ink-400 hover:text-ink-700 hover:bg-ink-50
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-ink-200"
              title="Effacer"
            >
              <i class="fa-solid fa-xmark text-[14px]"></i>
            </button>
          </div>
        </div>

        <!-- Helper line -->
        <!-- <p class="mt-1.5 text-[11px] text-ink-400">
          Choisissez une icône Font Awesome. Un token du type
          <code class="px-1.5 py-0.5 rounded bg-ink-50 border border-ink-200 text-ink-600">icon:fa-solid fa-microchip</code>
          sera enregistré.
        </p> -->
      </div>
    </div>

    <!-- 🔭 Icon Library (overlay téléporté) -->
    <teleport to="body">
      <IconLibrary
        :show="showLibrary"
        teleport-target="body"
        @close="showLibrary = false"
        @picked="onPicked"
      />
    </teleport>
  </div>
</template>

<script>
import { nanoid } from 'nanoid/non-secure'
import IconLibrary from './IconLibrary.vue'

export default {
  name: 'IconPicker',
  components: { IconLibrary },
  props: {
    modelValue: { type: String, default: '' }, // ex: "icon:fa-solid fa-lock"
    label: { type: String, default: 'Icône' },
    help: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    compact: { type: Boolean, default: false },
    // Optionnel : classe utilitaire pour le carré de preview
    previewClass: { type: String, default: '' },
  },
  emits: ['update:modelValue', 'change', 'open-library'],
  data() {
    return {
      inputId: `iconpicker-${nanoid(6)}`,
      showLibrary: false,
    }
  },
  computed: {
    displayValue() {
      return this.modelValue || ''
    },
    previewIconClass() {
      // parse token → classes FA
      const { classes } = this.parseToken(this.modelValue)
      // taille UI
      return `${classes} text-[18px]`
    },
    chooseLabel() {
      return 'Choisir'
    },
    btnChooseTitle() {
      return 'Parcourir la bibliothèque d’icônes'
    },
  },
  methods: {
    // Ouverture modale
    openLibrary() {
      this.showLibrary = true
      this.$emit('open-library')
    },
    // Effacer valeur
    clear() {
      this.$emit('update:modelValue', '')
      this.$emit('change', '')
    },
    // Input manuel (collage de classes fa-… accepté → normalisation token)
    onInput(e) {
      const v = String(e.target.value || '').trim()
      const token = this.normalizeToToken(v)
      this.$emit('update:modelValue', token)
    },
    onBlur() {
      // re-normalise à la sortie, pour éviter les variantes
      const token = this.normalizeToToken(this.modelValue)
      if (token !== this.modelValue) {
        this.$emit('update:modelValue', token)
        this.$emit('change', token)
      }
    },
    onPicked(tokenString) {
      // ex: "icon:fa-solid fa-shield-halved"
      const norm = this.normalizeToToken(tokenString)
      this.$emit('update:modelValue', norm)
      this.$emit('change', norm)
      this.showLibrary = false
    },

    // --- Helpers tokens/classes ---
    normalizeToToken(input) {
      if (!input) return ''
      const s = String(input).trim()

      // déjà un token "icon:…"
      if (s.startsWith('icon:')) {
        // on s’assure d’avoir au moins 1 classe FA
        const classes = s.replace(/^icon:/, '').trim()
        return classes ? `icon:${classes}` : ''
      }

      // si l’utilisateur colle "fa-solid fa-rocket" ou "fa-brands fa-aws"
      if (/^fa-(solid|regular|light|thin|duotone|brands)\s+fa-[a-z0-9-]+$/i.test(s)) {
        return `icon:${s}`
      }

      // si l’utilisateur colle juste "fa-rocket" → on suppose "fa-solid"
      if (/^fa-[a-z0-9-]+$/i.test(s)) {
        return `icon:fa-solid ${s}`
      }

      // fallback : vide
      return ''
    },
    parseToken(token) {
      const def = { style: 'fa-solid', name: 'fa-microchip', classes: 'fa-solid fa-microchip' }
      if (!token || typeof token !== 'string') return def
      const raw = token.startsWith('icon:') ? token.slice(5) : token
      const parts = String(raw).trim().split(/\s+/).filter(Boolean)
      // On attend au moins 2 classes: style + nom
      if (parts.length >= 2) {
        const style = parts[0]
        const name = parts[1]
        return { style, name, classes: `${style} ${name}` }
      }
      // si seulement "fa-rocket", on assume fa-solid
      if (parts.length === 1 && /^fa-[a-z0-9-]+$/i.test(parts[0])) {
        return { style: 'fa-solid', name: parts[0], classes: `fa-solid ${parts[0]}` }
      }
      return def
    },
  },
}
</script>

<style scoped>
/* rien de spécial, on laisse Tailwind faire le job */
</style>
