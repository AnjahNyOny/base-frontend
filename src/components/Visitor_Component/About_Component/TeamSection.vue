<template>
  <section
    :class="[
      'relative overflow-hidden',
      tone === 'soft' ? 'bg-gray-50'
        : tone === 'muted' ? 'bg-ink-50'
        : 'bg-white'
    ]"
  >
    <!-- halos doux -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0">
      <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-brand-100/70 blur-3xl"></div>
      <div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand-50/60 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Actions admin -->
      <div v-if="isEditMode" class="flex justify-center gap-3 sm:gap-4 mb-8">
        <button
          @click="editTeam"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-ink-800 bg-white border border-gray-300 rounded-full hover:bg-gray-100 shadow-sm transition"
        >
          <i class="fas fa-pen-to-square text-sm"></i>
          {{ t('edit') }}
        </button>
        <!-- <button
          @click="addTeam"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-full hover:bg-brand-700 transition"
        >
          <i class="fas fa-plus text-sm"></i>
          {{ t('add') }}
        </button> -->
      </div>

      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12">
        <!-- <span
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-brand-50 text-brand-700 ring-1 ring-brand-200/70"
        >
          <i class="fa-solid fa-user-group"></i>
          {{ t('kicker') }}
        </span> -->

        <h2
          class="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight
                 bg-gradient-to-r from-brand-700 via-brand-700 to-brand-600 bg-clip-text text-transparent"
        >
          {{ teamTitle?.titre || t('title') }}
        </h2>

        <p class="mt-3 text-ink-600 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          {{ teamTitle?.description || t('subtitle') }}
        </p>

        <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-brand-300 to-transparent"></div>
      </header>

      <!-- Skeletons -->
      <ul v-if="loading" role="list" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="i in 6" :key="'skel-'+i" class="rounded-2xl bg-white/80 ring-1 ring-slate-200 p-6">
          <div class="h-24 w-24 rounded-full bg-slate-100 mb-4 animate-pulse"></div>
          <div class="h-5 w-3/4 bg-slate-100 rounded mb-3 animate-pulse"></div>
          <div class="h-3 w-full bg-slate-100 rounded mb-2 animate-pulse"></div>
          <div class="h-3 w-10/12 bg-slate-100 rounded animate-pulse"></div>
        </li>
      </ul>

      <!-- Grille des membres -->
      <ul v-else role="list" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="(m, i) in teamMembers"
          :key="m.id || i"
          class="group relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200 focus-within:ring-brand-300
                 shadow-[0_20px_60px_-30px_rgba(30,64,175,.18)]
                 hover:shadow-[0_28px_80px_-30px_rgba(30,64,175,.28)]
                 transition-all duration-300 outline-none"
          tabindex="0"
        >
          <!-- barre dégradée -->
          <!-- <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-500 via-brand-500 to-brand-600"></div> -->

          <article class="p-6 sm:p-7 text-center" aria-labelledby="tm-ttl-{{m.id || i}}">
            <!-- Avatar (image ou initiales) avec anneau -->
            <div class="relative mx-auto">
              <div class="h-28 w-28 mx-auto rounded-full ring-4 ring-white shadow
                          bg-gray-100 grid place-items-center overflow-hidden">
                <img
                  v-if="m.image_url"
                  :src="m.image_url"
                  :alt="avatarAlt(m)"
                  class="h-full w-full object-cover"
                  loading="lazy"
                  width="112" height="112"
                  decoding="async"
                />
                <span
                  v-else
                  class="text-xl font-bold text-white h-full w-full grid place-items-center
                         bg-gradient-to-br from-brand-500 to-brand-700"
                  aria-hidden="true"
                >
                  {{ initials(m.titre) }}
                </span>
              </div>
              <!-- anneau coloré -->
              <span
                class="pointer-events-none absolute inset-0 rounded-full -z-10 blur-xl opacity-25
                       bg-gradient-to-br from-brand-500 to-brand-600 translate-y-2"
                aria-hidden="true"
              ></span>
            </div>

            <!-- Nom / Rôle -->
            <h3 :id="'tm-ttl-'+(m.id || i)" class="mt-4 text-lg sm:text-xl font-semibold text-ink-900">
              {{ m.titre || t('member') }}
            </h3>
            <p v-if="roleOf(m)" class="mt-0.5 text-[13px] font-semibold tracking-wide uppercase text-brand-600">
              {{ roleOf(m) }}
            </p>

            <!-- Description -->
            <p class="mt-3 text-ink-700 text-sm leading-relaxed line-clamp-4">
              {{ m.description || t('desc') }}
            </p>

            <!-- Tags -->
            <div v-if="tagsOf(m).length" class="mt-4 flex flex-wrap justify-center gap-2">
              <span
                v-for="(tgg, idx) in tagsOf(m)"
                :key="idx"
                class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold
                       bg-ink-100 text-ink-700"
              >{{ tgg }}</span>
            </div>

            <!-- Liens sociaux -->
            <div v-if="socialsOf(m).length" class="mt-5 flex justify-center gap-3">
              <a
                v-for="s in socialsOf(m)" :key="s.href"
                :href="s.href" target="_blank" rel="noopener"
                class="inline-flex h-10 w-10 items-center justify-center rounded-xl
                       bg-ink-100 hover:bg-ink-200 ring-1 ring-ink-200
                       text-ink-700 hover:text-brand-700 transition focus:outline-none focus:ring-4 focus:ring-brand-300/40"
                :aria-label="s.label"
                :title="s.label"
              >
                <i :class="s.icon" aria-hidden="true"></i>
              </a>
            </div>
          </article>
        </li>
      </ul>

      <!-- États vides / erreur -->
      <div v-if="!loading && teamMembers.length === 0" class="mt-10 text-center">
        <div class="mx-auto h-12 w-12 rounded-2xl bg-ink-100 grid place-items-center text-ink-400">
          <i class="fa-regular fa-user" aria-hidden="true"></i>
        </div>
        <p class="mt-3 text-ink-500">{{ t('empty') }}</p>
      </div>
      <p v-if="errorMsg" class="text-center text-red-600 mt-4 text-sm">{{ errorMsg }}</p>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { mapGetters } from "vuex";
import { fetchPageIdByLangAndTitle } from "@/utils/pageUtils";

const API_BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");

export default {
  name: "TeamSection",
  props: {
    isEditMode: { type: Boolean, default: false },
    tone: { type: String, default: "default" },
  },
  emits: ["edit", "add"],
  data() {
    return {
      loading: false,
      errorMsg: "",
      pageId: null,
      teamTitle: null,
      teamMembers: [],
      _aborter: null, // <-- NEW: pour annuler les requêtes en cours
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
    // libellés centralisés
    i18n() {
      const en = {
        kicker: "Team",
        title: "Meet our experts",
        subtitle: "The people behind our SAP projects and your success.",
        edit: "Edit",
        add: "Add",
        member: "Team member",
        desc: "SAP practitioner.",
        empty: "No team yet.",
      };
      const fr = {
        kicker: "Notre équipe",
        title: "Découvrez nos experts",
        subtitle: "Les personnes derrière nos projets SAP et votre réussite.",
        edit: "Éditer",
        add: "Ajouter",
        member: "Membre de l’équipe",
        desc: "Consultant SAP.",
        empty: "Aucun membre pour le moment.",
      };
      return this.getLangue === "en" ? en : fr;
    },
  },
  watch: {
    getLangue(newLang) { this.bootstrap(newLang); },
  },
  methods: {
    t(key) { return this.i18n[key] || key; },

    // --- helpers UI ---
    initials(name = "") {
      const parts = String(name).trim().split(/\s+/).slice(0, 2);
      return parts.map(p => p[0]?.toUpperCase() || "").join("") || "∎";
    },
    avatarAlt(m = {}) {
      const name = m.titre || this.t("member");
      const role = this.roleOf(m);
      return role ? `${name} — ${role}` : name;
    },
    roleOf(m = {}) {
      const meta = this.parseMeta(m.meta);
      return m.role || meta.role || "";
    },
    tagsOf(m = {}) {
      const meta = this.parseMeta(m.meta);
      const raw = m.tags || meta.tags;
      if (!raw) return [];
      if (Array.isArray(raw)) return raw.slice(0, 6);
      return String(raw).split(/[;,]/).map(x => x.trim()).filter(Boolean).slice(0, 6);
    },
    socialsOf(m = {}) {
      const meta = this.parseMeta(m.meta);
      const out = [];
      const lk = m.linkedin || meta.linkedin;
      const gh = m.github || meta.github;
      const em = m.email || meta.email;
      if (lk) out.push({ href: this.normalizeUrl(lk), icon: "fa-brands fa-linkedin-in", label: "LinkedIn" });
      if (gh) out.push({ href: this.normalizeUrl(gh), icon: "fa-brands fa-github", label: "GitHub" });
      if (em) out.push({ href: `mailto:${em}`, icon: "fa-solid fa-envelope", label: "Email" });
      return out;
    },
    normalizeUrl(u = "") {
      if (!u) return "#";
      if (/^mailto:|^https?:\/\//i.test(u)) return u;
      return `https://${u}`;
    },
    parseMeta(meta) {
      if (!meta) return {};
      if (typeof meta === "object") return meta;
      try { return JSON.parse(meta); } catch { return {}; }
    },

    async bootstrap(lang) {
      // annule la requête précédente si elle existe
      if (this._aborter) { try { this._aborter.abort(); } catch {} }
      this._aborter = new AbortController();

      this.loading = true; this.errorMsg = "";
      try {
        // 1) Resolve page_id
        const pageCode = "about";
        try {
          const resolved = await fetchPageIdByLangAndTitle(pageCode, lang);
          const pid = typeof resolved === "number" ? resolved : (resolved?.page_id ?? resolved?.id ?? null);
          this.pageId = Number(pid) || null;
        } catch {
          this.pageId = null;
        }

        // 2) Agrégé si dispo
        if (this.pageId) {
          const { data } = await axios.get(`${API_BASE}/api/team-section`, {
            params: { page_id: this.pageId },
            signal: this._aborter.signal,
          });
          this.teamTitle = data?.teamTitle || {};
          const arr = Array.isArray(data?.teamMembers) ? data.teamMembers : [data?.teamMembers].filter(Boolean);
          this.teamMembers = arr.map(m => ({
            ...m,
            image_url: m.image_url ?? null,
            alt: m.alt ?? "",
          }));
        } else {
          // 3) Fallback legacy par type
          const [titleRes, listRes] = await Promise.all([
            axios.get(`${API_BASE}/api/contenu`, { params: { type: "team_section_title", langue: lang }, signal: this._aborter.signal }),
            axios.get(`${API_BASE}/api/contenu`, { params: { type: "team_section", langue: lang }, signal: this._aborter.signal }),
          ]);
          this.teamTitle = titleRes.data?.singleContenu || {};
          const contenu = listRes.data?.contenu;
          const images  = Array.isArray(listRes.data?.images) ? listRes.data.images : [];
          const list    = Array.isArray(contenu) ? contenu : [contenu].filter(Boolean);
          this.teamMembers = list.map(member => {
            const im = images.find(x => x.contenu_id === member.id);
            return { ...member, image_url: im?.image_url || null, alt: im?.alt || "" };
          });
        }
      } catch (e) {
        if (e?.name === "CanceledError" || e?.message === "canceled") return; // axios annulation
        console.error("[TeamSection] Load error:", e);
        this.errorMsg = this.getLangue === "en" ? "Unable to load team." : "Impossible de charger l’équipe.";
        this.teamMembers = [];
      } finally {
        this.loading = false;
      }
    },

    // Admin actions
    editTeam() {
      this.$emit("edit", {
        teamTitle: this.teamTitle,
        teamMembers: this.teamMembers,
        pageId: this.pageId,
      });
    },
    addTeam() {
      this.$emit("add", { pageId: this.pageId });
    },
  },
  mounted() {
    const lang = this.getLangue || "fr";
    this.bootstrap(lang);
  },
  beforeUnmount() {
    if (this._aborter) { try { this._aborter.abort(); } catch {} }
  },
};
</script>

<style scoped>
/* micro-lift respectant prefers-reduced-motion */
.group:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce){ .group:hover { transform: none; } }
/* clamp pour préserver l'alignement des cartes */
.line-clamp-4 {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>