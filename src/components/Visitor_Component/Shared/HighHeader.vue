<template>
  <header class="sticky top-0 z-50 border-b border-ink-100 bg-white/80 backdrop-blur-xl"
    :class="scrolled ? 'shadow-[0_8px_30px_-18px_rgba(0,0,0,.28)]' : ''" aria-label="Site header">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between">
      <!-- Logo -->
      <router-link :to="`/${langue}`"
        class="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded-lg">
        <img src="@/assets/img/logo/H&S Conseil-logos_black.png" alt="H&S Conseil" class="h-16 md:h-20 w-auto" />
        <span class="sr-only">Accueil</span>
      </router-link>

      <!-- Menu desktop -->
      <nav class="hidden md:flex items-center gap-1 relative" aria-label="Primary">
        <template v-for="(nav, i) in navLinks" :key="i">
          <!-- Liens externes -->
          <a v-if="isExternal(nav.action)" :href="nav.action" target="_blank" rel="noopener"
            class="relative px-3 py-2 rounded-lg text-ink-700 hover:text-brand-600 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300">
            <span class="font-medium">{{ nav.label || 'Lien' }}</span>
            <i class="fa-solid fa-arrow-up-right-from-square ml-1 text-[10px] opacity-80"></i>
            <span
              class="pointer-events-none absolute left-3 right-3 -bottom-[2px] h-[2px] rounded-full bg-gradient-to-r from-brand-300 to-brand-600 opacity-0 transition-opacity duration-300"
              :class="hoverUnderlineClass(false)"></span>
          </a>

          <!-- Liens internes -->
          <router-link v-else :to="localized(nav.action)"
            class="relative px-6 py-2 rounded-lg text-ink-700 hover:text-brand-600 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            :class="isActive(localized(nav.action)) ? 'text-brand-600' : ''">
            <span class="font-medium">{{ nav.label || 'Lien' }}</span>
            <span
              class="pointer-events-none absolute left-3 right-3 -bottom-[2px] h-[2px] rounded-full bg-gradient-to-r from-brand-300 to-brand-600 transition-all duration-300 ease-in-out"
              :class="isActive(localized(nav.action)) ? 'opacity-100' : 'opacity-0'"></span>
          </router-link>
        </template>
      </nav>

      <!-- Langue (desktop) -->
      <div class="relative hidden md:block">
        <button @click="toggleLangDropdown"
          class="flex items-center gap-2 px-3 py-2 rounded-full border border-ink-200 bg-white text-ink-800 hover:bg-ink-50 transition"
          aria-haspopup="listbox" :aria-expanded="isLangDropdownOpen ? 'true' : 'false'"
          :aria-label="langue === 'fr' ? 'Langue : Français' : 'Language: English'">
          <span :class="`fi ${langue === 'fr' ? 'fi-ca' : 'fi-us'} w-5 h-3 rounded-sm shadow-sm`"></span>
          <span class="ml-1 text-sm font-medium">{{ langue === 'fr' ? 'FR' : 'EN' }}</span>
          <i class="fas fa-chevron-down text-xs"></i>
        </button>


        <ul v-if="isLangDropdownOpen"
          class="absolute right-0 mt-2 w-40 bg-white border border-ink-200 rounded-xl shadow-[0_16px_40px_-20px_rgba(0,0,0,.35)] overflow-hidden"
          role="listbox">
          <li>
            <button class="w-full text-left px-3 py-2 hover:bg-ink-50 flex items-center gap-2"
              @click="changeLanguage('fr')">
              <span class="fi fi-ca w-5 h-3 rounded-sm shadow-sm"></span>
              <span>Français</span>
            </button>
          </li>
          <li>
            <button class="w-full text-left px-3 py-2 hover:bg-ink-50 flex items-center gap-2"
              @click="changeLanguage('en')">
              <span class="fi fi-us w-5 h-3 rounded-sm shadow-sm"></span>
              <span>English</span>
            </button>
          </li>

        </ul>
      </div>

      <!-- Burger -->
      <button
        class="md:hidden rounded-lg p-2 hover:bg-ink-100 text-ink-800 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        @click="isMobileMenuOpen = !isMobileMenuOpen" :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
        aria-controls="mobile-menu" aria-label="Menu">
        <i :class="isMobileMenuOpen ? 'fas fa-xmark' : 'fas fa-bars'"></i>
      </button>
    </div>

    <!-- Mobile menu -->
    <transition name="slide">
      <div v-if="isMobileMenuOpen" id="mobile-menu" class="md:hidden border-t border-ink-100 bg-white"
        @keydown.escape="isMobileMenuOpen = false">
        <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-1" aria-label="Mobile">
          <template v-for="(nav, i) in navLinks" :key="'m'+i">
            <!-- externes -->
            <a v-if="isExternal(nav.action)" :href="nav.action" target="_blank" rel="noopener"
              @click="isMobileMenuOpen = false"
              class="relative block px-3 py-2 rounded-lg text-ink-800 hover:bg-blue-50 hover:text-brand-600 transition-colors duration-200">
              <span class="font-medium">{{ nav.label || 'Lien' }}</span>
              <i class="fa-solid fa-arrow-up-right-from-square ml-1 text-[10px] opacity-80"></i>
            </a>

            <!-- internes -->
            <router-link v-else :to="localized(nav.action)" @click="isMobileMenuOpen = false"
              class="relative block px-3 py-2 rounded-lg text-ink-800 hover:bg-blue-50 hover:text-brand-600 transition-colors duration-200"
              :class="isActive(localized(nav.action)) ? 'text-brand-600' : ''">
              <span class="font-medium">{{ nav.label || 'Lien' }}</span>
              <span v-if="isActive(localized(nav.action))"
                class="absolute bottom-0 left-0 w-full h-[2px] rounded-full bg-gradient-to-r from-brand-300 to-brand-600"></span>
            </router-link>
          </template>

          <div class="pt-3 mt-2 border-t border-ink-100">
            <label class="block mb-2 text-sm font-semibold text-ink-700">
              {{ langue === 'fr' ? 'Choisir la langue' : 'Choose language' }}
            </label>
            <div class="grid grid-cols-2 gap-2">
              <button
                class="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-ink-200 hover:bg-ink-50"
                @click="changeLanguage('fr')">
                <span class="fi fi-ca w-5 h-3 rounded-sm shadow-sm"></span>
                <span>Français</span>
              </button>
              <button
                class="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-ink-200 hover:bg-ink-50"
                @click="changeLanguage('en')">
                <span class="fi fi-us w-5 h-3 rounded-sm shadow-sm"></span>
                <span>English</span>
              </button>
            </div>
          </div>

        </nav>
      </div>
    </transition>
  </header>
</template>

<script>
import { mapGetters } from "vuex";
import http, { apiUrl } from "@/api/http";
import { fetchPageIdByCode } from "@/utils/pageUtils";

export default {
  name: "HighHeader",
  data() {
    return {
      navLinks: [],
      isMobileMenuOpen: false,
      isLangDropdownOpen: false,
      scrolled: false,
      _unwatch: null,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    langue: {
      get() { return this.getLangue; },
      set(v) { this.$store.commit("setLangue", v); },
    },
  },
  methods: {
    async fetchPages(lang) {
      const l = String(lang || this.langue || "fr").trim();
      if (!l) return;
      try {
        const url = `${apiUrl("GlobalContent")}?type=navHeader&langue=${encodeURIComponent(l)}`;
        const { data } = await http.get(url);
        this.navLinks = Array.isArray(data?.boutons) ? data.boutons : [];
      } catch (e) {
        console.error("Erreur chargement nav:", e);
      }
    },

    isExternal(path) {
      return /^https?:\/\//i.test(String(path || ""));
    },
    ensureLocalePrefix(path, lang) {
      if (!path) return `/${lang}`;
      if (this.isExternal(path)) return path;
      if (/^\/(fr|en)\b/.test(path)) return path.replace(/^\/(fr|en)/, `/${lang}`);
      return path.startsWith("/") ? `/${lang}${path}` : `/${lang}/${path}`;
    },
    localized(path) {
      return this.ensureLocalePrefix(path, this.langue);
    },
    setLanguage(lang) {
      this.$store.commit("setLangue", lang);
      localStorage.setItem("locale", lang);
    },

    // === Patch multi-lang pour les pages détail service =====================

    // Extrait { lang, slug } si on est sur "/:lang/services/:slug"
    parseServiceDetailPath(path) {
      const m = /^\/(fr|en)\/services\/([^\/?#]+)/i.exec(String(path || ""));
      if (!m) return null;
      return { lang: m[1], slug: decodeURIComponent(m[2]) };
    },

    // Résout le slug cible via l’API /service-detail/resolve-slug
    async resolveDetailSlugForLang(targetLang) {
      const info = this.parseServiceDetailPath(this.$route.path);
      if (!info) return null; // pas une page détail
      try {
        // La section Services vit sur la page "home" (adapte si nécessaire)
        const src = await fetchPageIdByCode("home", info.lang);
        const dst = await fetchPageIdByCode("home", targetLang);
        const source_page_id = Number(typeof src === "number" ? src : (src?.page_id ?? src?.id));
        const target_page_id = Number(typeof dst === "number" ? dst : (dst?.page_id ?? dst?.id));
        if (!Number.isFinite(source_page_id) || !Number.isFinite(target_page_id)) return null;

        const { data } = await http.get("service-detail/resolve-slug", {
          params: { source_page_id, target_page_id, slug: info.slug },
        });
        return data?.found && data?.slug ? String(data.slug) : null;
      } catch {
        return null;
      }
    },

    async changeLanguage(lang) {
      this.isLangDropdownOpen = false;
      this.setLanguage(lang);

      const current = this.$route.path || "/";
      const isDetail = this.parseServiceDetailPath(current);

      if (isDetail) {
        // On est sur une page détail → tente de résoudre le slug dans la langue cible
        const resolved = await this.resolveDetailSlugForLang(lang);
        const targetSlug = resolved || isDetail.slug; // fallback: même slug si non trouvé
        const next = `/${lang}/services/${encodeURIComponent(targetSlug)}`;
        if (next !== current) this.$router.push(next);
        this.fetchPages(lang);
        return;
      }

      // Chemin “normal”
      const next = /^\/(fr|en)\b/.test(current)
        ? current.replace(/^\/(fr|en)/, `/${lang}`)
        : `/${lang}`;
      if (next !== current) this.$router.push(next);
      this.fetchPages(lang);
    },

    toggleLangDropdown() {
      this.isLangDropdownOpen = !this.isLangDropdownOpen;
    },
    handleClickOutside(e) {
      const wrap = this.$el;
      if (wrap && !wrap.contains(e.target)) this.isLangDropdownOpen = false;
    },
    isActive(targetPath) {
      try {
        const cur = this.$route.path || "/";
        const normalized = targetPath.replace(/\/+$/, "");
        return cur.startsWith(normalized);
      } catch { return false; }
    },
    onScroll() {
      this.scrolled = window.scrollY > 4;
    },
    hoverUnderlineClass() {
      return "opacity-100";
    },
  },
  mounted() {
  // 👉 Prend la langue depuis l’URL si présente, sinon garde celle du store
  const langFromRoute = String(this.$route.params.langue || this.langue || "fr");
  if (langFromRoute !== this.langue) this.setLanguage(langFromRoute);

  this.fetchPages(this.langue);

  document.addEventListener("click", this.handleClickOutside);
  this.onScroll();
  window.addEventListener("scroll", this.onScroll, { passive: true });

  // Fermer le menu mobile sur navigation
  this._unwatch = this.$watch(
    () => this.$route.fullPath,
    () => { this.isMobileMenuOpen = false; this.isLangDropdownOpen = false; }
  );

  // 👉 Nouveau : recharger nav quand la langue d’URL change
  this.$watch(
    () => this.$route.params.langue,
    (newLang) => {
      const lang = String(newLang || this.langue || "fr");
      if (lang !== this.langue) this.setLanguage(lang);
      this.fetchPages(lang);
    }
  );
},

  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    window.removeEventListener("scroll", this.onScroll);
    if (this._unwatch) this._unwatch();
  },
};
</script>


<style scoped>
/* Transition du menu mobile */
.slide-enter-active,
.slide-leave-active {
  transition: transform .18s ease, opacity .18s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateY(-6px);
  opacity: 0;
}
</style>
