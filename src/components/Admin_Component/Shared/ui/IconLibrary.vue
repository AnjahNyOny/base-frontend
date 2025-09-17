<template>
  <teleport :to="teleportTarget">
    <div v-if="show" class="fixed inset-0 z-[1000]">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/50 backdrop-blur-[2px]" @click="close" />
      <!-- Panel -->
      <div class="absolute inset-0 grid place-items-center p-4" @keydown.stop>
        <div ref="panel"
          class="relative w-[min(1000px,92vw)] max-h-[86vh] overflow-hidden rounded-3xl bg-white shadow-[0_24px_80px_-22px_rgba(2,6,23,.4)] ring-1 ring-ink-200 flex flex-col"
          role="dialog" aria-modal="true" aria-labelledby="iconlib-title" @keydown.esc.prevent.stop="close">
          <!-- Top accent -->
          <!-- <div class="absolute top-0 inset-x-0 h-[5px] bg-gradient-to-r from-brand-500 via-indigo-500 to-brand-400">
          </div> -->

          <!-- Header -->
          <div class="px-6 sm:px-7 pt-6 pb-4">
            <div class="flex items-start gap-3">
              <div
                class="grid place-items-center h-10 w-10 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <i class="fa-solid fa-icons"></i>
              </div>
              <div class="min-w-0">
                <h2 id="iconlib-title" class="text-lg sm:text-xl font-extrabold text-ink-900">
                  Bibliothèque d’icônes
                </h2>
                <p class="text-sm text-ink-500">Recherchez et sélectionnez une icône Font Awesome.</p>
              </div>

              <button @click="close"
                class="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-full bg-white text-ink-500 ring-1 ring-ink-200/70 hover:text-brand-600 hover:ring-brand-300 shadow-sm transition"
                aria-label="Fermer">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <!-- Search -->
            <div class="mt-4 relative">
              <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"></i>
              <input ref="search" v-model.trim="query" type="text" autocomplete="off"
                placeholder="Rechercher (ex : microchip, cloud, shield, aws…) — Entrée pour sélectionner"
                class="w-full rounded-2xl border border-ink-200 ring-1 ring-ink-100 bg-white pl-9 pr-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] focus:border-brand-300 focus:ring-2 focus:ring-brand-300"
                @keydown.down.prevent="moveFocus(1)" @keydown.up.prevent="moveFocus(-1)"
                @keydown.enter.prevent="pickFocused()" />
            </div>
          </div>

          <!-- Body with sidebar -->
          <div class="flex-1 px-6 sm:px-7 pb-6 overflow-hidden min-h-0">
            <div class="mb-2 text-[12px] text-ink-500">
              {{ filtered.length }} icône{{ filtered.length > 1 ? 's' : '' }}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-[240px,1fr] gap-4 h-full min-h-0">
              <!-- Sidebar catégories + styles -->
              <aside class="rounded-xl border border-ink-200 p-3
              h-[56vh] md:h-full md:max-h-[56vh]
              overflow-y-auto">
                <p class="text-[12px] font-semibold text-ink-500 mb-2">Catégories</p>
                <div class="flex md:flex-col flex-wrap md:flex-nowrap gap-2">
                  <button type="button" :class="tabClass(activeCategory === 'all')"
                    @click="activeCategory = 'all'; focusedIndex = 0">
                    <i class="fa-solid fa-layer-group mr-2"></i> Toutes
                  </button>
                  <button v-for="cat in categories" :key="cat.key" type="button"
                    :class="tabClass(activeCategory === cat.key)" @click="activeCategory = cat.key; focusedIndex = 0">
                    <i :class="cat.icon + ' mr-2'"></i>{{ cat.label }}
                  </button>
                </div>

                <div class="my-3 h-px bg-ink-200"></div>

                <p class="text-[12px] font-semibold text-ink-500 mb-2">Styles</p>
                <div class="flex md:flex-col flex-wrap gap-2">
                  <button type="button" :class="chipClass(activeSets.solid)" @click="toggleSet('solid')">
                    <i class="fa-solid fa-shapes mr-2"></i> Solid
                  </button>
                  <button type="button" :class="chipClass(activeSets.regular)" @click="toggleSet('regular')">
                    <i class="fa-regular fa-square mr-2"></i> Regular
                  </button>
                  <button type="button" :class="chipClass(activeSets.brands)" @click="toggleSet('brands')">
                    <i class="fa-brands fa-font-awesome mr-2"></i> Brands
                  </button>
                  <button v-if="anySetOff" type="button"
                    class="inline-flex items-center h-8 px-3 rounded-full text-ink-500 hover:text-ink-700 hover:bg-ink-50"
                    @click="resetSets" title="Réinitialiser les styles">
                    <i class="fa-solid fa-rotate"></i>
                  </button>
                </div>
              </aside>

              <!-- Grid (replace your current grid div with this one) -->
              <div ref="grid" class="grid gap-2.5 sm:gap-3
         grid-cols-[repeat(auto-fit,minmax(220px,1fr))]
         auto-rows-max content-start items-stretch
         max-h-[56vh] overflow-auto pr-1" @keydown.left.prevent="moveFocus(-1)" @keydown.right.prevent="moveFocus(1)"
                @keydown.down.prevent="moveFocus(gridCols)" @keydown.up.prevent="moveFocus(-gridCols)"
                @keydown.enter.prevent="pickFocused()">


                <button v-for="(ico, i) in filtered" :key="ico.style + '-' + ico.name" :ref="el => cellRefs[i] = el"
                  type="button"
                  class="group relative flex items-center gap-3 rounded-xl border border-ink-200 bg-white px-3 py-2.5 hover:border-brand-300 hover:ring-1 hover:ring-brand-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                  :class="i === focusedIndex ? 'ring-2 ring-brand-300 border-brand-300' : ''" @click="pick(ico)"
                  @mouseenter="focusedIndex = i">
                  <span
                    class="grid place-items-center h-8 w-8 rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    <i :class="ico.style + ' ' + ico.name"></i>
                  </span>
                  <span class="min-w-0">
                    <span class="block text-sm font-medium text-ink-800 truncate">
                      {{ labelOf(ico) }}
                    </span>
                    <span class="block text-[10px] text-ink-400 truncate">
                      {{ ico.style }} • {{ ico.category }}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 sm:px-7 pb-4 flex justify-end">
            <button type="button"
              class="inline-flex items-center gap-2 px-5 py-2 rounded-full font-medium text-ink-700 bg-white border border-ink-200 ring-1 ring-ink-100 hover:bg-ink-50 hover:text-brand-700 transition"
              @click="close">
              <i class="fa-regular fa-circle-xmark"></i>
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script>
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
      activeSets: { solid: true, regular: true, brands: true },
      activeCategory: 'all',
      focusedIndex: 0,
      cellRefs: [],
      /* ===== CATEGORIES (sans doublons) ===== */

      categories: [
        { key: 'general', label: 'Général', icon: 'fa-solid fa-star' },
        { key: 'tech', label: 'Technologie', icon: 'fa-solid fa-microchip' },
        { key: 'cloud', label: 'Cloud', icon: 'fa-solid fa-cloud' },

        { key: 'security', label: 'Sécurité', icon: 'fa-solid fa-shield-halved' },
        { key: 'devops', label: 'DevOps', icon: 'fa-solid fa-gears' },
        { key: 'data', label: 'Données/BI', icon: 'fa-solid fa-chart-line' },
        { key: 'ui', label: 'UI/UX', icon: 'fa-solid fa-palette' },
        { key: 'business', label: 'Business', icon: 'fa-solid fa-briefcase' },
        { key: 'finance', label: 'Finance', icon: 'fa-solid fa-coins' },
        { key: 'ecommerce', label: 'E-commerce', icon: 'fa-solid fa-cart-shopping' },
        { key: 'hr', label: 'Ressources Humaines', icon: 'fa-solid fa-users' },
        { key: 'analytics', label: 'Analytics', icon: 'fa-solid fa-chart-pie' },
        { key: 'comm', label: 'Communication', icon: 'fa-solid fa-comments' },
        { key: 'time', label: 'Temps/Agenda', icon: 'fa-solid fa-calendar-days' },
        { key: 'legal', label: 'Légal', icon: 'fa-solid fa-scale-balanced' },
        { key: 'logistics', label: 'Logistique', icon: 'fa-solid fa-truck' },
        { key: 'health', label: 'Santé', icon: 'fa-solid fa-heart-pulse' },
        { key: 'media', label: 'Média', icon: 'fa-solid fa-photo-film' },
        { key: 'location', label: 'Localisation', icon: 'fa-solid fa-location-dot' },
        { key: 'education', label: 'Éducation', icon: 'fa-solid fa-graduation-cap' },

        { key: 'sap', label: 'SAP', icon: 'fa-solid fa-diagram-project' },
        { key: 'testing', label: 'Tests/Qualité', icon: 'fa-solid fa-vial' },
        { key: 'performance', label: 'Performance', icon: 'fa-solid fa-gauge-high' },
        { key: 'accessibility', label: 'Accessibilité', icon: 'fa-solid fa-universal-access' },
        { key: 'seo', label: 'SEO/Visibilité', icon: 'fa-solid fa-bullhorn' },
        { key: 'marketing', label: 'Marketing', icon: 'fa-solid fa-bullseye' },
        { key: 'navigation', label: 'Navigation', icon: 'fa-solid fa-compass' },
        { key: 'filetypes', label: 'Fichiers/Formats', icon: 'fa-solid fa-file' },
        { key: 'status', label: 'Statuts/États', icon: 'fa-solid fa-circle' },
        { key: 'iot', label: 'IoT/Capteurs', icon: 'fa-solid fa-satellite' }
      ],




      /* ====== 120+ ICÔNES ====== */
      icons: [
        /* --- GENERAL --- */
        { style: 'fa-solid', name: 'fa-house', tags: ['home', 'dashboard'], category: 'general' },
        { style: 'fa-solid', name: 'fa-star', tags: ['favorite', 'rating'], category: 'general' },
        { style: 'fa-regular', name: 'fa-star', tags: ['favorite', 'rating'], category: 'general' },
        { style: 'fa-solid', name: 'fa-heart', tags: ['like', 'love'], category: 'general' },
        { style: 'fa-regular', name: 'fa-heart', tags: ['like', 'love'], category: 'general' },
        { style: 'fa-solid', name: 'fa-bell', tags: ['alert', 'notify'], category: 'general' },
        { style: 'fa-regular', name: 'fa-bell', tags: ['alert', 'notify'], category: 'general' },
        { style: 'fa-solid', name: 'fa-gear', tags: ['settings'], category: 'general' },
        { style: 'fa-solid', name: 'fa-sliders', tags: ['tuning', 'settings'], category: 'general' },
        { style: 'fa-solid', name: 'fa-circle-check', tags: ['success', 'ok'], category: 'general' },
        { style: 'fa-regular', name: 'fa-circle-check', tags: ['success', 'ok'], category: 'general' },
        { style: 'fa-solid', name: 'fa-circle-xmark', tags: ['error', 'close'], category: 'general' },
        { style: 'fa-regular', name: 'fa-circle-xmark', tags: ['error', 'close'], category: 'general' },
        { style: 'fa-solid', name: 'fa-circle-exclamation', tags: ['warning'], category: 'general' },
        { style: 'fa-solid', name: 'fa-plus', tags: ['add', 'create'], category: 'general' },
        { style: 'fa-solid', name: 'fa-minus', tags: ['remove'], category: 'general' },
        { style: 'fa-solid', name: 'fa-pen-to-square', tags: ['edit'], category: 'general' },
        { style: 'fa-regular', name: 'fa-pen-to-square', tags: ['edit'], category: 'general' },
        { style: 'fa-solid', name: 'fa-trash-can', tags: ['delete'], category: 'general' },
        { style: 'fa-regular', name: 'fa-trash-can', tags: ['delete'], category: 'general' },
        { style: 'fa-solid', name: 'fa-copy', tags: ['duplicate'], category: 'general' },
        { style: 'fa-solid', name: 'fa-download', tags: ['save'], category: 'general' },
        { style: 'fa-solid', name: 'fa-upload', tags: ['import'], category: 'general' },
        { style: 'fa-solid', name: 'fa-share-nodes', tags: ['share'], category: 'general' },
        { style: 'fa-solid', name: 'fa-magnifying-glass', tags: ['search'], category: 'general' },
        { style: 'fa-solid', name: 'fa-filter', tags: ['filter'], category: 'general' },
        { style: 'fa-solid', name: 'fa-print', tags: ['print'], category: 'general' },
        { style: 'fa-solid', name: 'fa-language', tags: ['i18n', 'locale'], category: 'general' },
        { style: 'fa-solid', name: 'fa-palette', tags: ['theme', 'design'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-font', tags: ['typography'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-image', tags: ['media', 'picture'], category: 'media' },
        { style: 'fa-regular', name: 'fa-image', tags: ['media', 'picture'], category: 'media' },

        /* --- TECH --- */
        { style: 'fa-solid', name: 'fa-microchip', tags: ['cpu', 'chip'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-code', tags: ['dev', 'abap', 'js'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-bug', tags: ['debug', 'qa'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-rocket', tags: ['deploy', 'launch'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-sitemap', tags: ['architecture'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-diagram-project', tags: ['project', 'cpi'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-screwdriver-wrench', tags: ['tools'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-terminal', tags: ['cli'], category: 'tech' },

        /* --- CLOUD --- */
        { style: 'fa-solid', name: 'fa-cloud', tags: ['hosting', 'btp'], category: 'cloud' },
        { style: 'fa-solid', name: 'fa-server', tags: ['infra', 'on-prem'], category: 'cloud' },
        { style: 'fa-solid', name: 'fa-network-wired', tags: ['network'], category: 'cloud' },
        { style: 'fa-solid', name: 'fa-plug', tags: ['api', 'connect'], category: 'cloud' },

        /* --- SECURITY --- */
        { style: 'fa-solid', name: 'fa-shield-halved', tags: ['security', 'grc', 'sod'], category: 'security' },
        { style: 'fa-solid', name: 'fa-lock', tags: ['auth', 'privacy'], category: 'security' },
        { style: 'fa-solid', name: 'fa-key', tags: ['token', 'key'], category: 'security' },
        { style: 'fa-solid', name: 'fa-user-shield', tags: ['iam', 'role'], category: 'security' },
        { style: 'fa-solid', name: 'fa-eye', tags: ['visibility'], category: 'security' },
        { style: 'fa-solid', name: 'fa-shield', tags: ['shield'], category: 'security' },

        /* --- DEVOPS --- */
        { style: 'fa-solid', name: 'fa-gears', tags: ['automation', 'ops'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-gear', tags: ['config'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-repeat', tags: ['pipeline', 'ci'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-code-branch', tags: ['git', 'branch'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-box-open', tags: ['artifacts'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-cubes', tags: ['modules'], category: 'devops' },

        /* --- DATA / BI --- */
        { style: 'fa-solid', name: 'fa-database', tags: ['db', 'sql'], category: 'data' },
        { style: 'fa-solid', name: 'fa-chart-line', tags: ['bi', 'bw', 'sac'], category: 'data' },
        { style: 'fa-solid', name: 'fa-chart-bar', tags: ['analytics'], category: 'data' },
        { style: 'fa-solid', name: 'fa-chart-pie', tags: ['analytics'], category: 'analytics' },
        { style: 'fa-solid', name: 'fa-table', tags: ['grid', 'report'], category: 'data' },
        { style: 'fa-solid', name: 'fa-diagram-next', tags: ['flow'], category: 'data' },

        /* --- BUSINESS --- */
        { style: 'fa-solid', name: 'fa-briefcase', tags: ['business', 'work'], category: 'business' },
        { style: 'fa-solid', name: 'fa-handshake', tags: ['contract', 'agreement'], category: 'business' },
        { style: 'fa-solid', name: 'fa-building', tags: ['enterprise'], category: 'business' },
        { style: 'fa-solid', name: 'fa-people-group', tags: ['stakeholders'], category: 'business' },

        /* --- FINANCE --- */
        { style: 'fa-solid', name: 'fa-coins', tags: ['money', 'fi'], category: 'finance' },
        { style: 'fa-solid', name: 'fa-calculator', tags: ['accounting', 'co'], category: 'finance' },
        { style: 'fa-solid', name: 'fa-file-invoice-dollar', tags: ['invoice'], category: 'finance' },
        { style: 'fa-solid', name: 'fa-chart-simple', tags: ['kpi'], category: 'finance' },

        /* --- ECOMMERCE / SUPPLY --- */
        { style: 'fa-solid', name: 'fa-cart-shopping', tags: ['ariba', 'procure'], category: 'ecommerce' },
        { style: 'fa-solid', name: 'fa-bag-shopping', tags: ['purchase'], category: 'ecommerce' },
        { style: 'fa-solid', name: 'fa-boxes-stacked', tags: ['mm', 'warehouse'], category: 'logistics' },
        { style: 'fa-solid', name: 'fa-truck', tags: ['delivery', 'logistics'], category: 'logistics' },
        { style: 'fa-solid', name: 'fa-industry', tags: ['manufacturing'], category: 'logistics' },

        /* --- HR --- */
        { style: 'fa-solid', name: 'fa-users', tags: ['team', 'sf'], category: 'hr' },
        { style: 'fa-solid', name: 'fa-user', tags: ['profile'], category: 'hr' },
        { style: 'fa-solid', name: 'fa-user-gear', tags: ['roles', 'iam'], category: 'hr' },
        { style: 'fa-solid', name: 'fa-user-tie', tags: ['manager'], category: 'hr' },
        { style: 'fa-solid', name: 'fa-user-plus', tags: ['hire'], category: 'hr' },

        /* --- COMMUNICATION --- */
        { style: 'fa-solid', name: 'fa-comments', tags: ['chat'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-comment-dots', tags: ['message'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-envelope', tags: ['mail'], category: 'comm' },
        { style: 'fa-regular', name: 'fa-envelope', tags: ['mail'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-phone', tags: ['call'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-video', tags: ['meeting'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-paper-plane', tags: ['send'], category: 'comm' },

        /* --- TIME / AGENDA --- */
        { style: 'fa-solid', name: 'fa-calendar-days', tags: ['date', 'planning'], category: 'time' },
        { style: 'fa-regular', name: 'fa-calendar', tags: ['date'], category: 'time' },
        { style: 'fa-solid', name: 'fa-clock', tags: ['time'], category: 'time' },
        { style: 'fa-regular', name: 'fa-clock', tags: ['time'], category: 'time' },
        { style: 'fa-solid', name: 'fa-hourglass-half', tags: ['progress'], category: 'time' },

        /* --- LEGAL --- */
        { style: 'fa-solid', name: 'fa-scale-balanced', tags: ['legal', 'compliance'], category: 'legal' },
        { style: 'fa-solid', name: 'fa-file-contract', tags: ['contract'], category: 'legal' },
        { style: 'fa-solid', name: 'fa-stamp', tags: ['approval'], category: 'legal' },

        /* --- HEALTH --- */
        { style: 'fa-solid', name: 'fa-heart-pulse', tags: ['health', 'monitoring'], category: 'health' },
        { style: 'fa-solid', name: 'fa-kit-medical', tags: ['first-aid'], category: 'health' },

        /* --- MEDIA --- */
        { style: 'fa-solid', name: 'fa-photo-film', tags: ['media', 'gallery'], category: 'media' },
        { style: 'fa-solid', name: 'fa-camera', tags: ['capture'], category: 'media' },
        { style: 'fa-solid', name: 'fa-video', tags: ['video'], category: 'media' },
        { style: 'fa-solid', name: 'fa-music', tags: ['audio'], category: 'media' },

        /* --- LOCATION --- */
        { style: 'fa-solid', name: 'fa-location-dot', tags: ['map', 'geo'], category: 'location' },
        { style: 'fa-solid', name: 'fa-map', tags: ['map'], category: 'location' },
        { style: 'fa-solid', name: 'fa-location-crosshairs', tags: ['gps'], category: 'location' },

        /* --- EDUCATION --- */
        { style: 'fa-solid', name: 'fa-graduation-cap', tags: ['academy'], category: 'education' },
        { style: 'fa-solid', name: 'fa-book', tags: ['docs', 'guide'], category: 'education' },
        { style: 'fa-solid', name: 'fa-clipboard', tags: ['notes'], category: 'education' },

        /* --- UI/UX --- */
        { style: 'fa-solid', name: 'fa-laptop', tags: ['device', 'ui'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-mobile-screen', tags: ['mobile'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-window-maximize', tags: ['app', 'window'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-bars', tags: ['menu'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-ellipsis', tags: ['more'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-grip', tags: ['drag', 'grid'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-eye-slash', tags: ['hide'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-toggle-on', tags: ['switch'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-toggle-off', tags: ['switch'], category: 'ui' },

        /* --- BRANDS (CLOUD/DEV/TOOLS) --- */
        { style: 'fa-brands', name: 'fa-aws', tags: ['aws', 'cloud'], category: 'cloud' },
        { style: 'fa-brands', name: 'fa-microsoft', tags: ['azure', 'microsoft'], category: 'cloud' },
        { style: 'fa-brands', name: 'fa-google', tags: ['gcp', 'google'], category: 'cloud' },
        { style: 'fa-brands', name: 'fa-apple', tags: ['apple'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-android', tags: ['android'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-docker', tags: ['containers'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-kubernetes', tags: ['k8s'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-github', tags: ['git', 'repo'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-gitlab', tags: ['gitlab', 'ci'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-bitbucket', tags: ['bitbucket'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-npm', tags: ['js', 'node'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-node-js', tags: ['node'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-python', tags: ['python'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-java', tags: ['java'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-php', tags: ['php'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-laravel', tags: ['laravel'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-symfony', tags: ['symfony'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-react', tags: ['react'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-vuejs', tags: ['vue'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-angular', tags: ['angular'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-bootstrap', tags: ['bootstrap'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-sass', tags: ['scss'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-figma', tags: ['design', 'ui'], category: 'ui' },
        { style: 'fa-brands', name: 'fa-jira', tags: ['jira', 'agile'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-confluence', tags: ['wiki'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-slack', tags: ['chat'], category: 'comm' },
        { style: 'fa-brands', name: 'fa-discord', tags: ['chat'], category: 'comm' },
        { style: 'fa-brands', name: 'fa-telegram', tags: ['message'], category: 'comm' },
        { style: 'fa-brands', name: 'fa-linkedin', tags: ['social'], category: 'business' },
        { style: 'fa-brands', name: 'fa-youtube', tags: ['video'], category: 'media' },
        { style: 'fa-brands', name: 'fa-dropbox', tags: ['storage'], category: 'cloud' },
        { style: 'fa-brands', name: 'fa-atlassian', tags: ['atlassian'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-linux', tags: ['linux'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-ubuntu', tags: ['ubuntu'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-redhat', tags: ['redhat'], category: 'tech' },

        /* --- EXTRA UTILS --- */
        { style: 'fa-solid', name: 'fa-file', tags: ['doc'], category: 'general' },
        { style: 'fa-regular', name: 'fa-file', tags: ['doc'], category: 'general' },
        { style: 'fa-solid', name: 'fa-file-lines', tags: ['doc'], category: 'general' },
        { style: 'fa-regular', name: 'fa-file-lines', tags: ['doc'], category: 'general' },
        { style: 'fa-solid', name: 'fa-clipboard', tags: ['copy', 'notes'], category: 'general' },
        { style: 'fa-regular', name: 'fa-clipboard', tags: ['copy', 'notes'], category: 'general' },
        { style: 'fa-solid', name: 'fa-folder', tags: ['dir'], category: 'general' },
        { style: 'fa-regular', name: 'fa-folder', tags: ['dir'], category: 'general' },
        { style: 'fa-solid', name: 'fa-folder-open', tags: ['dir'], category: 'general' },
        { style: 'fa-regular', name: 'fa-folder-open', tags: ['dir'], category: 'general' },
        { style: 'fa-solid', name: 'fa-tags', tags: ['labels'], category: 'general' },
        { style: 'fa-solid', name: 'fa-link', tags: ['link'], category: 'general' },
        { style: 'fa-solid', name: 'fa-unlink', tags: ['break'], category: 'general' },
        { style: 'fa-solid', name: 'fa-arrow-right', tags: ['next'], category: 'general' },
        { style: 'fa-solid', name: 'fa-arrow-left', tags: ['prev'], category: 'general' },
        { style: 'fa-solid', name: 'fa-arrows-rotate', tags: ['refresh'], category: 'general' },
        { style: 'fa-solid', name: 'fa-spinner', tags: ['loading'], category: 'general' },
        { style: 'fa-solid', name: 'fa-question-circle', tags: ['help'], category: 'general' },
        { style: 'fa-regular', name: 'fa-circle-question', tags: ['help'], category: 'general' },
        { style: 'fa-solid', name: 'fa-info-circle', tags: ['info'], category: 'general' },
        { style: 'fa-solid', name: 'fa-lightbulb', tags: ['idea'], category: 'general' },
        { style: 'fa-regular', name: 'fa-lightbulb', tags: ['idea'], category: 'general' },
        { style: 'fa-solid', name: 'fa-wand-magic-sparkles', tags: ['ai', 'assist'], category: 'tech' },
        { style: 'fa-solid', name: 'fa-clipboard-check', tags: ['done'], category: 'general' },
        { style: 'fa-solid', name: 'fa-clipboard-list', tags: ['tasks'], category: 'general' },
        { style: 'fa-solid', name: 'fa-list-check', tags: ['todo'], category: 'general' },
        { style: 'fa-solid', name: 'fa-check-double', tags: ['confirm'], category: 'general' },
        { style: 'fa-solid', name: 'fa-layer-group', tags: ['layers'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-object-group', tags: ['group'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-align-left', tags: ['text'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-code-compare', tags: ['diff'], category: 'devops' },
        { style: 'fa-solid', name: 'fa-shuffle', tags: ['random'], category: 'ui' },
        { style: 'fa-solid', name: 'fa-floppy-disk', tags: ['save'], category: 'general' },
        { style: 'fa-solid', name: 'fa-paintbrush', tags: ['pain', 'paintbrush'], category: 'general' },
        { style: 'fa-solid', name: 'fa-tablet-screen-button', tags: ['screen', 'tablet'], category: 'general' },

        /* ----- SAP / DEV ENTERPRISE (dédup) ----- */
        { style: 'fa-solid', name: 'fa-right-left', tags: ['integration', 'idoc', 'rfc'], category: 'sap' },

        /* ----- TESTING / QUALITÉ (dédup) ----- */
        { style: 'fa-solid', name: 'fa-vial', tags: ['tests', 'unit', 'opa5'], category: 'testing' },

        /* ----- PERFORMANCE / OPS (dédup) ----- */
        { style: 'fa-solid', name: 'fa-gauge-high', tags: ['perf', 'speed', 'kpi'], category: 'performance' },
        { style: 'fa-solid', name: 'fa-bolt', tags: ['optimize', 'cache'], category: 'performance' },

        /* ----- ACCESSIBILITÉ / UX (dédup) ----- */
        { style: 'fa-solid', name: 'fa-universal-access', tags: ['a11y', 'access'], category: 'accessibility' },
        { style: 'fa-solid', name: 'fa-wheelchair', tags: ['a11y'], category: 'accessibility' },
        { style: 'fa-solid', name: 'fa-ear-listen', tags: ['hearing', 'a11y'], category: 'accessibility' },

        /* ----- SEO / MARKETING (dédup) ----- */
        { style: 'fa-solid', name: 'fa-bullhorn', tags: ['announce', 'reach'], category: 'seo' },
        { style: 'fa-solid', name: 'fa-arrow-trend-up', tags: ['growth', 'trend'], category: 'marketing' },
        { style: 'fa-solid', name: 'fa-pen-nib', tags: ['brand', 'design'], category: 'marketing' },

        /* ----- NAVIGATION / IA / MAP ----- */
        { style: 'fa-solid', name: 'fa-compass', tags: ['nav', 'orient'], category: 'navigation' },
        { style: 'fa-solid', name: 'fa-map-location-dot', tags: ['map', 'geo'], category: 'navigation' },
        { style: 'fa-solid', name: 'fa-route', tags: ['itinerary', 'path'], category: 'navigation' },
        { style: 'fa-solid', name: 'fa-robot', tags: ['ai', 'assistant'], category: 'tech' },

        /* ----- FILE TYPES / CONTENT ----- */
        { style: 'fa-solid', name: 'fa-file-pdf', tags: ['pdf'], category: 'filetypes' },
        { style: 'fa-solid', name: 'fa-file-word', tags: ['doc'], category: 'filetypes' },
        { style: 'fa-solid', name: 'fa-file-powerpoint', tags: ['ppt'], category: 'filetypes' },
        { style: 'fa-solid', name: 'fa-file-zipper', tags: ['zip', 'archive'], category: 'filetypes' },

        /* ----- STATUTS / FEEDBACK UI (dédup) ----- */
        { style: 'fa-solid', name: 'fa-circle', tags: ['status', 'idle'], category: 'status' },
        { style: 'fa-solid', name: 'fa-circle-check', tags: ['ok', 'success'], category: 'status' },
        { style: 'fa-solid', name: 'fa-triangle-exclamation', tags: ['warn'], category: 'status' },
        { style: 'fa-solid', name: 'fa-circle-xmark', tags: ['error', 'fail'], category: 'status' },

        /* ----- CLOUD / DEVOPS SUPPLEMENT (dédup) ----- */
        { style: 'fa-solid', name: 'fa-cloud-arrow-up', tags: ['upload', 'deploy'], category: 'cloud' },
        { style: 'fa-solid', name: 'fa-cloud-arrow-down', tags: ['download', 'backup'], category: 'cloud' },

        /* ----- DATA / BI SUPPLEMENT (dédup) ----- */
        { style: 'fa-solid', name: 'fa-chart-area', tags: ['analytics', 'viz'], category: 'analytics' },

        /* ----- LOGISTIQUE / SUPPLY SUPPLEMENT ----- */
        { style: 'fa-solid', name: 'fa-truck-fast', tags: ['delivery', 'expedite'], category: 'logistics' },
        { style: 'fa-solid', name: 'fa-ship', tags: ['freight', 'sea'], category: 'logistics' },
        { style: 'fa-solid', name: 'fa-plane', tags: ['air', 'export'], category: 'logistics' },

        /* ----- COMMUNICATION SUPPLEMENT (dédup) ----- */
        { style: 'fa-solid', name: 'fa-microphone', tags: ['voice', 'record'], category: 'comm' },
        { style: 'fa-solid', name: 'fa-headset', tags: ['support'], category: 'comm' },

        /* ----- TEMPS / AGENDA SUPPLEMENT ----- */
        { style: 'fa-solid', name: 'fa-stopwatch', tags: ['sla', 'timebox'], category: 'time' },
        { style: 'fa-solid', name: 'fa-calendar-check', tags: ['confirm', 'appointment'], category: 'time' },

        /* ----- IoT / RÉSEAUX ----- */
        { style: 'fa-solid', name: 'fa-satellite', tags: ['telemetry', 'signal'], category: 'iot' },
        { style: 'fa-solid', name: 'fa-tower-broadcast', tags: ['signal', 'iot'], category: 'iot' },

        /* ----- BRANDS SUPPLEMENT (safe) ----- */
        { style: 'fa-brands', name: 'fa-trello', tags: ['kanban', 'boards'], category: 'devops' },
        { style: 'fa-brands', name: 'fa-stack-overflow', tags: ['docs', 'qa'], category: 'tech' },
        { style: 'fa-brands', name: 'fa-x-twitter', tags: ['social', 'news'], category: 'business' },
        { style: 'fa-brands', name: 'fa-whatsapp', tags: ['contact', 'chat'], category: 'comm' }
      ]
      ,
    }
  },
  computed: {
    filtered() {
      const q = (this.query || '').toLowerCase()
      const setOk = (st) =>
        (st === 'fa-solid' && this.activeSets.solid) ||
        (st === 'fa-regular' && this.activeSets.regular) ||
        (st === 'fa-brands' && this.activeSets.brands)

      return this.icons.filter(i => {
        if (!setOk(i.style)) return false
        if (this.activeCategory !== 'all' && i.category !== this.activeCategory) return false
        if (!q) return true
        const hay = [i.name.replace(/^fa-/, '').replace(/-/g, ' '), ...(i.tags || [])].join(' ')
        return hay.toLowerCase().includes(q)
      })
    },
    anySetOff() {
      return !(this.activeSets.solid && this.activeSets.regular && this.activeSets.brands)
    },
    gridCols() {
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
    tabClass(active) {
      return [
        'inline-flex items-center h-8 px-3 rounded-full text-sm font-medium transition',
        active ? 'bg-ink-900 text-white ring-1 ring-ink-900/10' : 'bg-ink-100 text-ink-700 hover:bg-ink-200',
      ].join(' ')
    },
    chipClass(active) {
      return [
        'inline-flex items-center h-8 px-3 rounded-full text-sm font-medium transition',
        active ? 'bg-indigo-600 text-white ring-1 ring-indigo-600/20' : 'bg-ink-100 text-ink-700 hover:bg-ink-200',
      ].join(' ')
    },
    labelOf(ico) {
      return ico.name.replace(/^fa-/, '').replace(/-/g, ' ')
    },
    close() { this.$emit('close') },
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
      this.activeSets[key] = !this.activeSets[key]
      if (!this.activeSets.solid && !this.activeSets.regular && !this.activeSets.brands) {
        this.activeSets.solid = true
      }
      this.focusedIndex = 0
    },
    resetSets() {
      this.activeSets = { solid: true, regular: true, brands: true }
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
      const within = this.$refs.panel?.contains(document.activeElement)
      if (!within) return
      if (e.key === 'Escape') { e.preventDefault(); this.close() }
    },
    lockScroll(state) {
      const cls = 'overflow-hidden'
      const body = document?.body
      if (!body) return
      state ? body.classList.add(cls) : body.classList.remove(cls)
    },
  },
}
</script>

<style scoped>
/* Tailwind utility-only */
</style>
