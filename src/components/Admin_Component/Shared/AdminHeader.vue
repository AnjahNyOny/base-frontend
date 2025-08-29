<template>
<header
   class="fixed top-0 right-0 z-50 px-3 sm:px-5 flex items-center justify-between
          left-[var(--sbw)]
          bg-white/70 backdrop-blur-xl border-b border-ink-200/70
          shadow-[0_6px_20px_-12px_rgba(0,0,0,.28)]
          dark:bg-ink-900/70 dark:border-ink-700 dark:shadow-none"
   :style="{ height: 'var(--hh)' }"
  >
    <!-- Left: sidebar toggle + brand -->
    <div class="flex items-center gap-2">
      <!-- Toggle sidebar (pictogramme type ChatGPT) -->
      <button
        class="h-10 w-10 grid place-items-center rounded-2xl border bg-white text-ink-700
               border-ink-200 hover:shadow-sm hover:bg-ink-50 active:scale-[.98] transition
               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/40
               dark:bg-ink-800 dark:border-ink-700 dark:text-ink-100 dark:hover:bg-ink-800/70"
        @click="$emit('toggle-sidebar')"
        :aria-pressed="sidebarCollapsed ? 'true' : 'false'"
        :title="sidebarCollapsed ? 'Déployer la barre' : 'Rétracter la barre'"
        aria-label="Toggle sidebar"
      >
        <!-- Icône custom SVG (deux états) -->
        <svg v-if="!sidebarCollapsed" width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <!-- cadre -->
          <rect x="2.5" y="3.5" width="17" height="15" rx="4"
                stroke="currentColor" stroke-width="1.6"/>
          <!-- rail latéral (gauche) -->
          <rect x="5.4" y="6.1" width="4" height="9.8" rx="1.6"
                fill="currentColor" opacity=".9"/>
          <!-- contenu (droite) -->
          <rect x="10.9" y="6.1" width="6.6" height="1.6" rx=".8"
                fill="currentColor" opacity=".55"/>
          <rect x="10.9" y="9.2" width="6.6" height="1.6" rx=".8"
                fill="currentColor" opacity=".45"/>
          <rect x="10.9" y="12.3" width="4.2" height="1.6" rx=".8"
                fill="currentColor" opacity=".35"/>
        </svg>
        <svg v-else width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <!-- cadre rempli pour état compact -->
          <rect x="2.5" y="3.5" width="17" height="15" rx="4"
                stroke="currentColor" stroke-width="1.6"/>
          <!-- trois traits comme un “menu” arrondi -->
          <rect x="6.0" y="7.0" width="10" height="1.8" rx=".9"
                fill="currentColor" opacity=".85"/>
          <rect x="6.0" y="10.1" width="10" height="1.8" rx=".9"
                fill="currentColor" opacity=".65"/>
          <rect x="6.0" y="13.2" width="8.2" height="1.8" rx=".9"
                fill="currentColor" opacity=".5"/>
        </svg>
      </button>

      <!-- Brand chip -->
      <div
        class="ml-1 hidden sm:flex items-center gap-2 rounded-xl px-3 py-1.5
               bg-gradient-to-r from-brand-50 to-brand-100 text-ink-900 border border-brand-200
               shadow-[inset_0_1px_0_rgba(255,255,255,.75)]
               dark:from-brand-600/15 dark:to-brand-500/10 dark:text-white dark:border-brand-400/30"
      >
        <i class="fa-solid fa-sparkles text-[color:var(--brand-600,#2156d6)]"></i>
        <span class="font-semibold tracking-tight">Admin Panel</span>
      </div>
    </div>

    <!-- Right: actions -->
    <div class="flex items-center gap-2 sm:gap-3">
      <!-- Search (placeholder d’action) -->
      <!-- <button
        class="hidden sm:inline-flex items-center gap-2 h-10 px-3 rounded-2xl border bg-white text-ink-700
               border-ink-200 hover:shadow-sm hover:bg-ink-50 active:scale-[.98] transition
               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/40
               dark:bg-ink-800 dark:border-ink-700 dark:text-ink-100 dark:hover:bg-ink-800/70"
        title="Rechercher"
      >
        <i class="fa-solid fa-magnifying-glass"></i>
        <span class="text-sm hidden md:inline">Rechercher</span>
      </button> -->

      <!-- Notification bell -->
      <NotificationBell />
    </div>
  </header>
</template>

<script>
import NotificationBell from "@/components/NotificationBell.vue";

export default {
  name: "AdminHeader",
  components: { NotificationBell },
  props: {
    sidebarCollapsed: { type: Boolean, default: false },
  },
};
</script>

<style scoped>
/* Harmonisation couleurs via CSS variables de secours si classes Tailwind absentes */
:root {
  --brand-50:  #eef5ff;
  --brand-100: #dbeaff;
  --brand-200: #bcd5ff;
  --brand-300: #8eb6ff;
  --brand-500: #2f6fff;
  --brand-600: #2156d6;
  --ink-50:    #f7f8fa;
  --ink-200:   #e6e9ee;
  --ink-700:   #354055;
  --ink-900:   #111827;
}

/* ancrage propre du panneau de notifications dans le header */
:deep(.notif-zone){
  position: relative !important;
  top: auto !important;
  right: auto !important;
  z-index: 50 !important;
  display: inline-flex !important;
  overflow: visible !important;
}

/* ❌ ne pas mettre overflow:auto ici, on laisse le body scroller */
:deep(.panel){
  position: absolute !important;
  right: 0 !important;
  left: auto !important;
  top: calc(100% + 10px) !important;
  max-height: min(85dvh, 560px) !important;
  overflow: visible !important;    /* <— important */
}

/* ✅ c’est le corps qui scrolle */
:deep(.panel-body){
  max-height: min(85dvh, 560px) !important;
  overflow: auto !important;
  -webkit-overflow-scrolling: touch;
}
</style>