<template>
  <aside class="fixed top-0 left-0 z-40 shrink-0 flex flex-col h-[100dvh] overflow-y-auto overflow-x-hidden
            transition-[width] duration-300 ease-out
            bg-white/85 backdrop-blur-xl border-r border-ink-200/70
            shadow-[0_10px_30px_-18px_rgba(0,0,0,.28)]
            dark:bg-ink-900/70 dark:border-ink-700 dark:shadow-none" :style="{ width: 'var(--sbw)' }">
    <!-- Brand -->
    <div class="h-16 px-3 flex items-center">
      <div class="flex items-center gap-2 overflow-hidden" :class="collapsed ? 'justify-center w-full' : ''">
        <div class="grid place-items-center h-10 w-10 rounded-xl text-white shadow
                 bg-gradient-to-br from-brand-500 to-brand-600" title="Anjah R.">
          <i class="fa-solid fa-feather"></i>
        </div>
        <div v-if="!collapsed" class="truncate font-semibold text-ink-800 dark:text-white">
          Anjah R.
        </div>
      </div>
    </div>

    <!-- Nav -->
    <nav class="px-2 pt-2 pb-3 flex-1 overflow-y-auto overflow-x-hidden pr-1">
      <ul class="space-y-1.5">
        <!-- Manage Content -->
        <li>
          <RouterLink to="/admin" custom v-slot="{ href, navigate, isExactActive }">
            <a :href="href" @click="navigate" :class="linkClass(isExactActive, collapsed)" title="Manage Content">
              <span class="active-accent" aria-hidden="true"></span>
              <i class="fa-solid fa-table-columns nav-ico"></i>
              <span v-if="!collapsed" class="nav-label">Manage Content</span>
              <span v-else class="sr-only">Manage Content</span>
              <span v-if="collapsed" class="tooltip">Manage Content</span>
            </a>
          </RouterLink>
        </li>

        <!-- Inbox -->
        <li>
          <RouterLink to="/admin/AdminContactInbox" custom v-slot="{ href, navigate, isExactActive }">
            <a :href="href" @click="navigate" :class="linkClass(isExactActive, collapsed)" title="Inbox">
              <span class="active-accent" aria-hidden="true"></span>
              <i class="fa-solid fa-inbox nav-ico"></i>
              <span v-if="!collapsed" class="nav-label">Inbox</span>
              <span v-else class="sr-only">Inbox</span>
              <span v-if="collapsed" class="tooltip">Inbox</span>
            </a>
          </RouterLink>
        </li>

        <!-- Testimonials -->
        <li>
          <RouterLink to="/admin/testimonials" custom v-slot="{ href, navigate, isExactActive }">
            <a :href="href" @click="navigate" :class="linkClass(isExactActive, collapsed)" title="Testimonials">
              <span class="active-accent" aria-hidden="true"></span>
              <i class="fa-solid fa-comment-dots nav-ico"></i>
              <span v-if="!collapsed" class="nav-label">Testimonials</span>
              <span v-else class="sr-only">Testimonials</span>
              <span v-if="collapsed" class="tooltip">Testimonials</span>
            </a>
          </RouterLink>
        </li>
        <!-- Services -->
        <li>
          <RouterLink to="/admin/services" custom v-slot="{ href, navigate, isExactActive }">
            <a :href="href" @click="navigate" :class="linkClass(isExactActive, collapsed)" title="Services">
              <span class="active-accent" aria-hidden="true"></span>
              <i class="fa-solid fa-layer-group nav-ico"></i>
              <span v-if="!collapsed" class="nav-label">Services</span>
              <span v-else class="sr-only">Services</span>
              <span v-if="collapsed" class="tooltip">Services</span>
            </a>
          </RouterLink>
        </li>
      </ul>
    </nav>

    <!-- Footer -->
    <div class="px-2 py-3 border-t border-ink-200/70 dark:border-ink-700 text-[11px] text-ink-500 dark:text-ink-300">
      <div class="flex items-center gap-2 mb-2" :class="collapsed ? 'justify-center' : 'justify-between'">
        <span v-if="!collapsed">v1.0 • Admin</span>
        <i class="fa-solid fa-shield-check"></i>
      </div>

      <!-- Bouton Déconnexion -->
      <div class="flex" :class="collapsed ? 'justify-center' : 'justify-end'">
        <button @click="logout" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px]
                 text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800/70
                 transition" title="Se déconnecter">
          <i class="fa-solid fa-right-from-bracket"></i>
          <span v-if="!collapsed">Déconnexion</span>
          <span v-else class="sr-only">Déconnexion</span>
        </button>
      </div>
    </div>
  </aside>
</template>

<script>
import http from "@/api/http";
import axios from "axios";


export default {
  name: "AdminSidebar",
  props: { collapsed: { type: Boolean, default: false } },
  methods: {
    linkClass(isExactActive, collapsed) {
      const base =
        "relative group flex items-center gap-3 w-full rounded-2xl border transition " +
        "outline-none focus-visible:ring-2 focus-visible:ring-brand-300/40";
      const sizing = collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5";

      // État normal + hover : on force aussi la couleur de texte au hover
      const rest =
        "text-ink-700 dark:text-ink-200 border-transparent " +
        "hover:bg-ink-50 hover:border-ink-200 hover:text-brand-600 " +
        "dark:hover:bg-ink-800/70 dark:hover:border-ink-700 dark:hover:text-brand-300";

      // Actif : texte + icône héritent du bleu (grâce à currentColor sur l’icône)
      const active =
        "is-active text-brand-700 dark:text-brand-300 border-brand-200 " +
        "bg-gradient-to-r from-brand-50 to-brand-100 " +
        "shadow-[inset_0_1px_0_rgba(255,255,255,.75),0_6px_16px_-10px_rgba(47,111,255,.45)] " +
        "dark:from-brand-600/20 dark:to-brand-500/15 dark:border-brand-400/40";

      return `${base} ${sizing} ${isExactActive ? active : rest}`;
    },

    logout() {
      try {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        delete axios.defaults.headers.common.Authorization;
      } catch { }
      // Redirige vers la page de login
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
/* Icônes */
.nav-ico {
  width: 1.25rem;
  color: currentColor;
  /* hérite de la couleur du lien (texte) */
  transition: color .12s ease, transform .12s ease;
}

/* .group:hover .nav-ico {
  color: #2f6fff;
}

.dark .nav-ico {
  color: rgb(148 163 184);
}

.dark .group:hover .nav-ico {
  color: #8eb6ff;
} */

/* Libellé */
.nav-label {
  font-size: .875rem;
  font-weight: 600;
  letter-spacing: .01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Accent actif */
.active-accent {
  position: absolute;
  inset-inline-start: 6px;
  top: 9px;
  width: 3px;
  height: calc(100% - 18px);
  border-radius: 999px;
  background: linear-gradient(180deg, #bcd5ff, #2f6fff);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity .2s ease, transform .2s ease;
}

a.bg-gradient-to-r .active-accent {
  opacity: 1;
  transform: translateX(0);
}

/* Tooltips */
.tooltip {
  position: absolute;
  left: 76px;
  top: 50%;
  transform: translateY(-50%);
  white-space: nowrap;
  background: rgba(17, 24, 39, .96);
  color: #fff;
  font-size: 12px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid rgba(188, 213, 255, .25);
  box-shadow: 0 12px 32px -18px rgba(0, 0, 0, .45);
  opacity: 0;
  pointer-events: none;
  transition: opacity .12s ease, transform .12s ease;
  z-index: 60;
}

.group:hover .tooltip {
  opacity: 1;
  transform: translateY(-50%) translateX(2px);
}

/* A11y */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* Avoid any accidental horizontal growth when collapsed */
:host,
.nav-label,
.nav-ico {
  max-width: 100%;
}
</style>