<template>
  <div
    class="admin-layout min-h-dvh w-screen overflow-x-hidden bg-slate-50 dark:bg-slate-900"
    :class="sidebarCollapsed ? 'sb-collapsed' : 'sb-expanded'"
  >
    <div class="flex min-h-dvh">
      <!-- Sidebar (fixe) -->
      <AdminSidebar
        :collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
        class="transition-[width] duration-300 ease-out"
      />

      <!-- Espaceur égal à la largeur de la sidebar fixe -->
      <div aria-hidden="true" class="shrink-0" style="width: var(--sbw)"></div>

      <!-- Colonne principale -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- Header (fixe) -->
        <AdminHeader
          :sidebar-collapsed="sidebarCollapsed"
          @toggle-sidebar="toggleSidebar"
          class="shrink-0"
        />

        <!-- Main : on réserve la place du header; le scroll se fait dans la carte -->
        <main class="flex-1 min-h-0 p-4 sm:p-6" :style="{ paddingTop: 'var(--hh)' }">
          <!-- Scroller local (tout le contenu, y compris les sticky internes, vit ici) -->
          <div
            class="admin-scroll mx-auto w-full max-w-none rounded-3xl bg-white/70 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_30px_-12px_rgba(0,0,0,.2)] p-0
                   dark:bg-slate-900/60 dark:border-slate-700 dark:shadow-none"
            :style="cardStyle"
          >
            <!-- padding interne de la carte -->
            <div class="p-4 sm:p-6">
              <router-view />
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script>
import AdminHeader from "@/components/Admin_Component/Shared/AdminHeader.vue";
import AdminSidebar from "@/components/Admin_Component/Shared/AdminSidebar.vue";

const KEY = "ui:sidebarCollapsed";

export default {
  name: "AdminLayout",
  components: { AdminHeader, AdminSidebar },
  data() {
    return {
      sidebarCollapsed: false,
    };
  },
  computed: {
    // hauteur de la carte = viewport - header - marges du main (≈2rem)
    cardStyle() {
      return {
        height: "calc(100dvh - var(--hh) - 2rem)",
        overflow: "auto",
        WebkitOverflowScrolling: "touch",
      };
    },
  },
  created() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw !== null) this.sidebarCollapsed = JSON.parse(raw);
    } catch {}
  },
  watch: {
    sidebarCollapsed(v) {
      try {
        localStorage.setItem(KEY, JSON.stringify(!!v));
      } catch {}
    },
  },
  methods: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    },
  },
};
</script>

<style scoped>
/* Largeurs dynamiques de la sidebar */
.sb-expanded { --sbw: 16rem; }   /* 64 = 16rem */
.sb-collapsed { --sbw: 4.5rem; } /* 72px ~ 4.5rem */

/* Hauteur du header (utilisée par padding du main et calculs sticky enfants) */
:host, .admin-layout { --hh: 64px; } /* h-16 */

/* Empêche un micro scroll horizontal quand la barre est compactée */
.admin-layout { overflow-x: hidden; }

/* Focus visible (a11y) */
:focus-visible {
  outline: 2px solid rgba(59, 130, 246, .85);
  outline-offset: 2px;
}
</style>