<template>
  <footer class="relative overflow-hidden">
    <!-- Arrière-plan plein écran, discret -->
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
              <!-- <div class="h-12 w-12 rounded-2xl grid place-items-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow">
                <i class="fa-solid fa-feather"></i>
              </div> -->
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
                title=""
              >
                <FontAwesomeIcon :icon="s.icon" class="h-4 w-4 text-slate-700 group-hover:text-blue-600 transition" />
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
                  <FontAwesomeIcon :icon="c.icon" class="w-[14px] h-[14px]" />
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
            <!-- <div class="flex items-center gap-3">
              <span class="inline-flex h-7 items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
                <i class="fa-solid fa-shield-halved text-slate-500 text-xs"></i>
                <span class="text-slate-600">Secure by design</span>
              </span>
              <span class="hidden sm:inline h-5 w-px bg-slate-200"></span>
              <span class="text-slate-500">Made with ♥</span>
            </div> -->
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script>
import axios from "axios";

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
      // description peut être: "/contact", "contact", "/en/contact", "https://…"
      return (this.links || []).map((l) => {
        const raw = (l.description || "").trim();
        const isExternal = /^https?:\/\//i.test(raw);
        const href = isExternal ? raw : this.localizePath(raw);
        return {
          id: l.id,
          label: l.titre || "Lien",
          href,
          internal: !isExternal,
        };
      });
    },

    socialsNormalized() {
      return (this.socials || []).map((s) => {
        const key = (s.titre || "").toLowerCase().trim();
        const href = s.description || "#";
        const icon = this.mapSocialIcon(key);
        return { id: s.id, label: key || "social", href, icon };
      });
    },

    contactNormalized() {
      return (this.contact || []).map((c) => {
        const type = (c.titre || "").toLowerCase().trim();
        return { id: c.id, type, value: c.description || "", icon: this.mapContactIcon(type) };
      });
    },
  },
  watch: {
    currentLang() {
      this.fetchFooter();
    },
  },
  mounted() {
    this.fetchFooter();
  },
  methods: {
    async fetchFooter() {
      try {
        this.loading = true;
        this.error = null;
        const { data } = await axios.get(`${process.env.VUE_APP_API_BASE}/api/footer-content`, {
          params: { langue: this.currentLang },
        });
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
      // normalise en chemin interne et préfixe la langue
      let p = raw.startsWith("/") ? raw : `/${raw}`;
      if (/^\/(fr|en)\//i.test(p)) {
        return p.replace(/^\/(fr|en)\//i, `/${this.currentLang}/`);
      }
      if (p === "/" || p === "") return `/${this.currentLang}`;
      return `/${this.currentLang}${p}`;
    },

    mapSocialIcon(key) {
      switch (key) {
        case "linkedin":
          return ["fab", "linkedin"];
        case "twitter":
        case "x":
          return ["fab", "twitter"];
        case "facebook":
          return ["fab", "facebook"];
        case "instagram":
          return ["fab", "instagram"];
        case "github":
          return ["fab", "github"];
        case "youtube":
          return ["fab", "youtube"];
        default:
          return ["fas", "globe"];
      }
    },

    mapContactIcon(type) {
      switch (type) {
        case "address":
          return ["fas", "location-dot"];
        case "email":
          return ["fas", "envelope"];
        case "phone":
          return ["fas", "phone"];
        default:
          return ["fas", "info-circle"];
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
/* Utilisé dans d’autres composants, je garde une largeur harmonisée. */
:deep(.container) { max-width: 1200px; }
@media (min-width: 1536px){
  footer > div[aria-hidden="true"] .blur-3xl{ filter: blur(72px); }
}
</style>