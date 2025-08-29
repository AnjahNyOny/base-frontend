<template>
  <section class="relative">
    <MotifBackdrop 
    :show-grid="false" 
    :show-tiled-pattern="false" 
    :show-paper-field="false" 
    :random-icons="true"
      :random-density="1" 
      :size-min="28" 
      :size-max="60" 
      :opacity-min="0.10" 
      :opacity-max="0.28"
      :kinds="['logo', 'code', 'terminal', 'braces','db', 'link']" 
      :weights="{ logo: 2, code: 1.5, terminal: 1, mail: 0 }"
      :seed="2025" />
    <!-- En-tête section (plus statutaire) -->
    <div class="text-center">
      <!-- <span
        class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
               bg-blue-50 text-blue-700 ring-1 ring-blue-200/60"
      >
        <i class="fa-solid fa-sparkles text-blue-500"></i>
        {{ serviceTitle?.badge || (effectiveLang === 'en' ? 'Our Services' : 'Nos Services') }}
      </span> -->

      <div class="max-w-2xl mx-auto text-center relative mb-2 title-fade-band">
        <h2
          class="relative z-10 text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent">
          {{ serviceTitle?.titre || (effectiveLang === 'en' ? 'What We Do Best' : 'Ce que nous faisons de mieux') }}
        </h2>
              <p v-if="serviceTitle?.description" class="mt-4 max-w-3xl mx-auto text-base sm:text-lg text-slate-600">
        {{ serviceTitle.description }}
      </p>
      </div>


      <!-- <h2 class="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight
               bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent">
        {{ serviceTitle?.titre || (effectiveLang === 'en' ? 'What We Do Best' : 'Ce que nous faisons de mieux') }}
      </h2> -->



      <!-- Divider premium -->
      <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>

      <!-- Actions d’édition (admin) -->
      <div class="flex justify-center gap-3 sm:gap-4 mt-6" v-if="isEditMode">
        <button @click="editServices" class="flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-slate-800
                 bg-white border border-slate-200 rounded-full hover:bg-slate-50 shadow-sm transition">
          <i class="fas fa-pen-to-square text-sm text-blue-600"></i>
          {{ effectiveLang === 'en' ? 'Edit' : 'Éditer' }}
        </button>
        <!-- <button
          @click="addServices"
          class="flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-white
                 rounded-full bg-blue-600 hover:bg-blue-700 shadow transition"
        >
          <i class="fas fa-plus text-sm"></i>
          {{ effectiveLang === 'en' ? 'Add' : 'Ajouter' }}
        </button> -->
      </div>
    </div>

    <!-- Grille de cartes -->
    <div class="mt-10 sm:mt-12 grid gap-6 sm:gap-7 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <!-- Skeletons -->
      <template v-if="loading">
        <div v-for="n in 8" :key="'skel-' + n"
          class="rounded-3xl overflow-hidden bg-white ring-1 ring-slate-200 shadow-sm">
          <div class="aspect-[16/10] bg-slate-100 animate-pulse"></div>
          <div class="p-5">
            <div class="h-4 w-2/3 bg-slate-100 rounded mb-3 animate-pulse"></div>
            <div class="h-3 w-full bg-slate-100 rounded mb-2 animate-pulse"></div>
            <div class="h-3 w-5/6 bg-slate-100 rounded animate-pulse"></div>
          </div>
        </div>
      </template>

      <!-- Cartes -->
      <article v-else v-for="srv in services" :key="srv.id || srv.titre || srv.image_url" class="group relative rounded-3xl overflow-hidden bg-white ring-1 ring-slate-200
               shadow-[0_24px_60px_-30px_rgba(29,78,216,.18)]
               hover:shadow-[0_36px_80px_-30px_rgba(29,78,216,.28)]
               transition-all duration-300 h-full min-h-[360px] flex flex-col">
        <!-- Media -->
        <div class="relative aspect-[16/10] overflow-hidden">
          <img :src="srv.image_url || 'https://via.placeholder.com/1200x675?text=Service'"
            :alt="srv.alt || srv.titre || 'Service'"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            loading="lazy" />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent">
          </div>

          <!-- Badge coin si fourni -->
          <div v-if="srv.badge" class="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold
                   text-white bg-blue-600/90 ring-1 ring-white/10 backdrop-blur-sm">
            {{ srv.badge }}
          </div>
        </div>

        <!-- Contenu -->
        <div class="relative p-5 flex-1 flex flex-col">
          <!-- Icône flottante -->
          <div class="absolute -top-7 left-5 h-14 w-14 grid place-items-center rounded-2xl
                   text-white bg-gradient-to-br from-blue-500 to-indigo-600
                   ring-2 ring-white shadow-lg
                   group-hover:shadow-[0_18px_36px_-12px_rgba(29,78,216,.55)] transition" :title="iconTitle(srv)"
            aria-hidden="true">
            <i :class="iconFor(srv)" class="text-lg"></i>
          </div>

          <h3 class="mt-2 pt-3 text-lg sm:text-xl font-semibold text-slate-900">
            {{ srv.titre || (effectiveLang === 'en' ? 'Service' : 'Service') }}
          </h3>

          <p class="mt-2 text-[15px] leading-relaxed text-slate-600 line-clamp-4">
            {{ srv.description || (effectiveLang === 'en' ? 'Description' : 'Description du service') }}
          </p>

          <!-- Footer carte fixé en bas -->
          <div class="mt-auto pt-4 flex justify-end">
            <router-link :to="srv.action || primaryCta || '#'" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold
                     text-white bg-blue-600 hover:bg-blue-700 active:scale-[.98]
                     shadow-[0_10px_30px_-12px_rgba(29,78,216,.55)] transition">
              <span>{{ effectiveLang === 'en' ? 'Learn more' : 'En savoir plus' }}</span>
              <i class="fa-solid fa-arrow-right text-[11px]"></i>
            </router-link>
          </div>
        </div>
      </article>
    </div>

    <!-- CTA de section -->
    <div class="flex justify-center mt-12 sm:mt-14 flex-wrap gap-3 sm:gap-4">
      <router-link v-for="(button, idx) in serviceButtons" :key="'cta-' + idx" :to="button.action || '#'" class="relative group inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 text-sm font-semibold
               rounded-full overflow-hidden transition-all duration-300
               shadow-[0_2px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)]
               focus:outline-none focus:ring-2 focus:ring-offset-2" :class="[
                (button.style === 'primary')
                  ? 'text-white bg-blue-600 focus:ring-blue-300 hover:bg-blue-700'
                  : 'text-slate-800 bg-white border border-slate-200 focus:ring-slate-300 hover:bg-slate-50'
              ]">
        <span class="relative z-10">{{ button.label || (effectiveLang === 'en' ? 'Discover' : 'Découvrir') }}</span>
        <i
          class="fa-solid fa-arrow-right text-xs relative z-10 transition-transform duration-300 group-hover:translate-x-1"></i>
        <span class="absolute inset-0 rounded-full bg-black scale-x-0 group-hover:scale-x-100 origin-left
                 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] transform-gpu pointer-events-none
                 opacity-10"></span>
      </router-link>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";
import { mapGetters } from "vuex";
import MotifBackdrop from "@/components/ui/MotifBackdrop.vue";

export default {
  name: "ServicesComponent",
  components: { MotifBackdrop },
  props: {
    isEditMode: { type: Boolean, default: false },
    pageId: { type: [Number, String], default: null },
    pageCode: { type: String, default: "home" },
    langue: { type: String, default: null },
  },
  data() {
    return {
      loading: true,
      serviceTitle: null,
      services: [],
      serviceButtons: [],
      _resolvedPageId: null,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    effectiveLang() {
      return this.langue || this.getLangue || "fr";
    },
    effectivePageCode() {
      if (this.pageCode) return this.pageCode;
      const n = this.$route?.name || "";
      if (/about/i.test(n)) return "about";
      if (/portfolio/i.test(n)) return "portfolio";
      if (/contact/i.test(n)) return "contact";
      if (/footer/i.test(n)) return "footer";
      return "home";
    },
    primaryCta() {
      const first = (this.serviceButtons || []).find(b => (b.style || "").toLowerCase() === "primary");
      return first?.action || (this.effectiveLang === "en" ? "/en/contact" : "/fr/contact");
    },
  },
  watch: {
    pageId(newVal) {
      if (newVal) {
        this._resolvedPageId = Number(newVal);
        this.fetchByPageId(this._resolvedPageId);
      }
    },
    effectiveLang() {
      if (!this.pageId) this.autoResolveAndFetch();
    },
    "$route.fullPath"() {
      if (!this.pageId) this.autoResolveAndFetch();
    },
    effectivePageCode() {
      if (!this.pageId) this.autoResolveAndFetch();
    },
  },
  methods: {
    /* ====== ICON MAPPING LOCAL ====== */
    iconFor(srv = {}) {
      const direct = (srv.icon || "").toLowerCase().trim();
      if (direct && this._iconMap[direct]) return this._iconMap[direct];

      const hay = `${srv.titre || ""} ${srv.description || ""}`.toLowerCase();

      if (/\b(web|site|frontend|ui|ux|design)\b/.test(hay)) return "fa-solid fa-laptop-code";
      if (/\b(app|mobile|android|ios)\b/.test(hay)) return "fa-solid fa-mobile-screen";
      if (/\b(seo|search|ranking|référencement)\b/.test(hay)) return "fa-solid fa-arrow-trend-up";
      if (/\b(marketing|ads|campagne|social)\b/.test(hay)) return "fa-solid fa-bullhorn";
      if (/\b(brand|identité|logo)\b/.test(hay)) return "fa-solid fa-palette";
      if (/\b(data|analytics|dashboard|kpi)\b/.test(hay)) return "fa-solid fa-chart-line";
      if (/\b(cloud|infra|serveur|devops)\b/.test(hay)) return "fa-solid fa-cloud";
      if (/\b(conseil|consulting|audit|strategy|stratégie)\b/.test(hay)) return "fa-solid fa-user-tie";
      if (/\b(ecommerce|shop|paiement|boutique)\b/.test(hay)) return "fa-solid fa-cart-shopping";
      if (/\b(security|sécurité|rgpd|privacy)\b/.test(hay)) return "fa-solid fa-shield-halved";

      return "fa-solid fa-briefcase";
    },
    iconTitle(srv = {}) {
      const ic = this.iconFor(srv);
      const map = {
        "fa-laptop-code": "Web",
        "fa-mobile-screen": "Mobile",
        "fa-arrow-trend-up": "SEO",
        "fa-bullhorn": "Marketing",
        "fa-palette": "Branding/Design",
        "fa-chart-line": "Analytics",
        "fa-cloud": "Cloud/DevOps",
        "fa-user-tie": "Conseil",
        "fa-cart-shopping": "E-commerce",
        "fa-shield-halved": "Sécurité",
        "fa-briefcase": "Service",
      };
      const k = ic.split(" ").pop() || "";
      return map[k] || "Service";
    },
    _iconMapNameToFa(name) {
      const n = (name || "").toLowerCase();
      const table = this._iconMap;
      return table[n] || "fa-solid fa-briefcase";
    },
    async autoResolveAndFetch() {
      try {
        if (this.pageId) {
          this._resolvedPageId = Number(this.pageId);
        } else {
          const lang = this.effectiveLang;
          const code = this.effectivePageCode;
          const idOrObj = await fetchPageIdByLangAndTitle(code, lang);
          const pid =
            typeof idOrObj === "number"
              ? idOrObj
              : idOrObj?.page_id ?? idOrObj?.id ?? null;
          this._resolvedPageId = Number(pid);
        }
        if (Number.isFinite(this._resolvedPageId)) {
          await this.fetchByPageId(this._resolvedPageId);
        } else {
          console.warn("[ServicesComponent] page_id introuvable", {
            pageCode: this.effectivePageCode,
            lang: this.effectiveLang,
          });
          this.loading = false;
        }
      } catch (e) {
        console.error("[ServicesComponent] autoResolveAndFetch error:", e);
        this.loading = false;
      }
    },
    async fetchByPageId(pid) {
      this.loading = true;
      try {
        const { data } = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/services`,
          { params: { page_id: pid } }
        );
        this.serviceTitle = data?.serviceTitle || {};
        this.services = Array.isArray(data?.services) ? data.services : [];
        this.serviceButtons = Array.isArray(data?.boutons) ? data.boutons : [];
      } catch (error) {
        console.error("Erreur Services (page_id):", error);
        this.serviceTitle = {};
        this.services = [];
        this.serviceButtons = [];
      } finally {
        this.loading = false;
      }
    },
    editServices() {
      this.$emit("edit", {
        serviceTitle: this.serviceTitle,
        services: this.services,
      });
    },
    addServices() {
      this.$emit("add");
    },
  },
  created() {
    // mapping d’icônes local (extensible plus tard via API)
    this._iconMap = {
      web: "fa-solid fa-laptop-code",
      mobile: "fa-solid fa-mobile-screen",
      seo: "fa-solid fa-arrow-trend-up",
      marketing: "fa-solid fa-bullhorn",
      brand: "fa-solid fa-palette",
      design: "fa-solid fa-palette",
      data: "fa-solid fa-chart-line",
      analytics: "fa-solid fa-chart-line",
      cloud: "fa-solid fa-cloud",
      Integration: "fa-solid fa-cloud",
      devops: "fa-solid fa-cloud",
      conseil: "fa-solid fa-user-tie",
      consulting: "fa-solid fa-user-tie",
      ecommerce: "fa-solid fa-cart-shopping",
      security: "fa-solid fa-shield-halved",
      securite: "fa-solid fa-shield-halved",
      default: "fa-solid fa-briefcase",
    };
  },
  async mounted() {
    if (this.pageId) {
      this._resolvedPageId = Number(this.pageId);
      await this.fetchByPageId(this._resolvedPageId);
    } else {
      await this.autoResolveAndFetch();
    }
  },
};
</script>

<style scoped>
.title-fade-band::before {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top: 50%;
  translate: 0 -50%;
  width: min(95%, 48rem);
  height: 12rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, .9), rgba(255, 255, 255, .75) 90%, rgba(255, 255, 255, 0));
  filter: blur(10px);
  border-radius: 20px;
  z-index: 0;
}

@media (min-width:640px) {
  .title-fade-band::before {
    height: 6rem;
    filter: blur(6px);
  }
}
</style>