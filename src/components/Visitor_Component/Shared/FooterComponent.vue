<template>
  <footer class="relative overflow-hidden">
    <!-- BG discret -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0">
      <div class="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-50/60 blur-3xl"></div>
      <div class="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-indigo-50/60 blur-3xl"></div>
      <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-200/60 to-transparent"></div>
    </div>

    <div class="relative">
      <!-- Barre d’édition admin -->
      <div class="max-w-7xl mx-auto px-6 lg:px-12 pt-10" v-if="isEditMode">
        <div class="flex justify-end">
          <button
            @click="emitEdit"
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold
                   text-slate-800 bg-white border border-slate-200 rounded-xl
                   hover:bg-slate-50 shadow-sm transition"
          >
            <i class="fas fa-pen-to-square text-sm"></i>
            Éditer
          </button>
        </div>
      </div>

      <!-- Contenu -->
      <div class="max-w-7xl mx-auto px-6 lg:px-12 py-14">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8">
          <!-- Branding -->
          <section class="lg:col-span-5 rounded-3xl bg-white/80 backdrop-blur-sm ring-1 ring-slate-200 shadow-sm p-7">
            <div class="flex items-start gap-4">
              <div>
                <h3 class="text-xl font-extrabold tracking-tight text-slate-900">
                  {{ main?.titre || 'H&S Conseil' }}
                </h3>
                <p class="mt-2 text-slate-600 leading-relaxed">
                  {{ main?.description || 'Votre partenaire de confiance en transformation digitale.' }}
                </p>
              </div>
            </div>

            <!-- Réseaux -->
            <div class="mt-6 flex flex-wrap items-center gap-3">
              <a
                v-for="s in socialsNormalized"
                :key="s.id"
                :href="s.href"
                target="_blank"
                rel="noopener noreferrer"
                class="group inline-flex h-10 w-10 items-center justify-center rounded-xl
                       ring-1 ring-slate-200 bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50
                       transition shadow-sm hover:shadow"
                :aria-label="s.label"
              >
                <i :class="s.iconClass" class="text-slate-700 group-hover:text-blue-600 text-[14px] transition"></i>
              </a>
            </div>
          </section>

          <!-- Liens -->
          <nav class="lg:col-span-4 rounded-3xl bg-white/80 backdrop-blur-sm ring-1 ring-slate-200 shadow-sm p-7">
            <h4 class="text-sm font-extrabold tracking-wider text-slate-900 uppercase">Navigation</h4>
            <ul class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <li v-for="l in linksNormalized" :key="l.id">
                <router-link
                  v-if="l.internal"
                  :to="l.href"
                  class="group inline-flex items-center gap-2 text-slate-700 hover:text-blue-600 transition"
                >
                  <i class="fa-solid fa-angle-right text-xs opacity-60 group-hover:opacity-100"></i>
                  <span class="underline-offset-4 group-hover:underline">{{ l.label }}</span>
                </router-link>
                <a
                  v-else
                  :href="l.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group inline-flex items-center gap-2 text-slate-700 hover:text-blue-600 transition"
                >
                  <i class="fa-solid fa-up-right-from-square text-xs opacity-60 group-hover:opacity-100"></i>
                  <span class="underline-offset-4 group-hover:underline">{{ l.label }}</span>
                </a>
              </li>
            </ul>
          </nav>

          <!-- Contact -->
          <address class="not-italic lg:col-span-3 rounded-3xl bg-white/80 backdrop-blur-sm ring-1 ring-slate-200 shadow-sm p-7">
            <h4 class="text-sm font-extrabold tracking-wider text-slate-900 uppercase">Contact</h4>
            <ul class="mt-4 space-y-3">
              <li v-for="c in contactNormalized" :key="c.id" class="flex items-start gap-3">
                <span class="mt-1 h-8 w-8 rounded-xl grid place-items-center bg-slate-100 text-slate-600">
                  <i :class="c.iconClass" class="text-[14px]"></i>
                </span>
                <div class="text-slate-700 leading-relaxed">
                  <template v-if="c.type === 'email'">
                    <a :href="`mailto:${c.value}`" class="text-blue-600 hover:underline">{{ c.value }}</a>
                  </template>
                  <template v-else-if="c.type === 'phone'">
                    <a :href="`tel:${c.value}`" class="text-blue-600 hover:underline">{{ c.value }}</a>
                  </template>
                  <template v-else>
                    {{ c.value }}
                  </template>
                </div>
              </li>
            </ul>
          </address>
        </div>

        <!-- Bas de page -->
        <div class="mt-10 pt-6 border-t border-slate-200/80">
          <div class="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm text-slate-500">
            <p class="text-center sm:text-left">
              {{ note?.description || '© 2025 H&S Conseil. Tous droits réservés.' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script>
import http from "@/api/http";

export default {
  name: "FooterComponent",
  props: { isEditMode: { type: Boolean, default: false } },
  data() {
    return {
      main: null,
      links: [],
      socials: [],
      contact: [],
      note: null,
      loading: false,
      error: null,
    };
  },
  computed: {
    currentLang() {
      const fromStore = this.$store?.state?.langue;
      const fromRoute = this.$route?.params?.langue;
      const lang = fromStore || fromRoute || "fr";
      return ["fr", "en"].includes(lang) ? lang : "fr";
    },
    linksNormalized() {
      return (this.links || []).map((l) => {
        const raw = (l.description || "").trim();
        const isExternal = /^https?:\/\//i.test(raw);
        const href = isExternal ? raw : this.localizePath(raw);
        return { id: l.id, label: l.titre || "Lien", href, internal: !isExternal };
      });
    },
    socialsNormalized() {
      return (this.socials || []).map((s) => {
        const key = (s.titre || "").toLowerCase().trim();
        const href = s.description || "#";
        const iconClass = this.mapSocialIcon(key);
        return { id: s.id, label: key || "social", href, iconClass };
      });
    },
    contactNormalized() {
      return (this.contact || []).map((c) => {
        const type = (c.titre || "").toLowerCase().trim();
        const iconClass = this.mapContactIcon(type);
        return { id: c.id, type, value: c.description || "", iconClass };
      });
    },
  },
  watch: {
    currentLang() { this.fetchFooter(); },
  },
  mounted() {
    this.fetchFooter();
  },
  methods: {
    async fetchFooter() {
      try {
        this.loading = true;
        this.error = null;
        const { data } = await http.get("footer-content", { params: { langue: this.currentLang } });
        this.main = data.main || null;
        this.links = data.links || [];
        this.socials = data.socials || [];
        this.contact = data.contact || [];
        this.note = data.note || null;
      } catch (e) {
        console.error("[Footer] fetch error:", e);
        this.error = e?.message || "Erreur de chargement du footer";
      } finally {
        this.loading = false;
      }
    },

    localizePath(raw) {
      let p = raw.startsWith("/") ? raw : `/${raw}`;
      if (/^\/(fr|en)\//i.test(p)) return p.replace(/^\/(fr|en)\//i, `/${this.currentLang}/`);
      if (p === "/" || p === "") return `/${this.currentLang}`;
      return `/${this.currentLang}${p}`;
    },

    // → renvoie des classes CSS FA (CDN)
    mapSocialIcon(key) {
      switch (key) {
        case "linkedin":  return "fa-brands fa-linkedin";
        case "twitter":
        case "x":         return "fa-brands fa-x-twitter";
        case "facebook":  return "fa-brands fa-facebook";
        case "instagram": return "fa-brands fa-instagram";
        case "github":    return "fa-brands fa-github";
        case "youtube":   return "fa-brands fa-youtube";
        default:          return "fa-solid fa-globe";
      }
    },
    mapContactIcon(type) {
      switch (type) {
        case "address": return "fa-solid fa-location-dot";
        case "email":   return "fa-solid fa-envelope";
        case "phone":   return "fa-solid fa-phone";
        default:        return "fa-solid fa-info-circle";
      }
    },

    emitEdit() {
      this.$emit("edit", {
        main: this.main,
        links: this.links,
        socials: this.socials,
        contact: this.contact,
        note: this.note,
        langue: this.currentLang,
      });
    },
  },
};
</script>

<style scoped>
:deep(.container) { max-width: 1200px; }
@media (min-width: 1536px){
  footer > div[aria-hidden="true"] .blur-3xl{ filter: blur(72px); }
}
</style>
