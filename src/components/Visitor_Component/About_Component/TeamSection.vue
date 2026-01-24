<template>
  <section :class="[
    'relative overflow-hidden py-20 sm:py-24',
    tone === 'soft' ? 'bg-slate-50' :
    tone === 'muted' ? 'bg-gray-100' : 'bg-white'
  ]">
    
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="absolute top-0 right-0 -mr-20 -mt-20 h-[500px] w-[500px] rounded-full bg-brand-50/50 blur-[100px] opacity-60"></div>
      <div class="absolute bottom-0 left-0 -ml-20 -mb-20 h-[400px] w-[400px] rounded-full bg-blue-50/50 blur-[80px] opacity-60"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
      
      <div v-if="isEditMode" class="flex justify-end mb-8">
        <button @click="editTeam"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full hover:bg-white hover:text-brand-600 hover:shadow-md transition-all">
          <i class="fas fa-pen-to-square"></i>
          {{ t('edit') }}
        </button>
      </div>

      <header class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16 sm:mb-20 items-end">
        <div>
          <h2 class="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
            {{ teamTitle?.titre || t('title') }}
          </h2>
          <div class="h-1.5 w-20 bg-brand-600 mt-6 rounded-full"></div>
        </div>
        <div>
          <p class="text-lg text-slate-600 leading-relaxed max-w-xl lg:ml-auto">
            {{ teamTitle?.description || t('subtitle') }}
          </p>
        </div>
      </header>

      <div v-if="loading" class="grid gap-x-8 gap-y-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div v-for="i in 4" :key="'skel-' + i" class="flex flex-col gap-4">
          <div class="aspect-[3/4] w-full rounded-2xl bg-slate-100 animate-pulse"></div>
          <div class="space-y-2">
            <div class="h-5 w-3/4 bg-slate-100 rounded animate-pulse"></div>
            <div class="h-4 w-1/2 bg-slate-100 rounded animate-pulse"></div>
            <div class="h-10 w-full bg-slate-100 rounded animate-pulse mt-2"></div>
          </div>
        </div>
      </div>

      <div v-else class="grid gap-x-8 gap-y-12 sm:gap-y-16 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <article v-for="(m, i) in teamMembers" :key="m.id || i" class="group relative flex flex-col h-full">
          
          <div class="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-slate-200 mb-5 shadow-md">
            <img v-if="m.image_url" :src="m.image_url" :alt="avatarAlt(m)" 
              class="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy" />
            
            <div v-else class="h-full w-full flex flex-col items-center justify-center bg-slate-100 text-slate-300">
               <span class="text-4xl font-bold tracking-widest text-slate-400">{{ initials(m.titre) }}</span>
               <i class="fas fa-user mt-4 text-2xl opacity-50"></i>
            </div>

            <div v-if="socialsOf(m).length" 
                 class="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out bg-white/90 backdrop-blur-md border-t border-white/50 flex justify-center gap-3">
              <a v-for="s in socialsOf(m)" :key="s.href" :href="s.href" target="_blank" rel="noopener"
                 class="h-10 w-10 flex items-center justify-center rounded-full bg-slate-900 text-white hover:bg-brand-600 transition-colors shadow-sm"
                 :aria-label="s.label" :title="s.label">
                <i :class="s.icon"></i>
              </a>
            </div>
            
            <div class="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          </div>

          <div class="flex flex-col flex-grow">
            <div class="flex items-baseline justify-between gap-2 mb-1">
              <h3 class="text-xl font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                {{ m.titre || t('member') }}
              </h3>
            </div>
            
            <p v-if="roleOf(m)" class="text-sm font-bold text-brand-600 uppercase tracking-wider mb-3">
              {{ roleOf(m) }}
            </p>

            <p class="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
              {{ m.description || t('desc') }}
            </p>

            <div v-if="tagsOf(m).length" class="mt-auto flex flex-wrap gap-1.5 pt-2">
              <span v-for="(tgg, idx) in tagsOf(m)" :key="idx" 
                    class="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                {{ tgg }}
              </span>
            </div>
            
            <div v-if="socialsOf(m).length" class="lg:hidden flex gap-3 mt-4 pt-3 border-t border-slate-100">
               <a v-for="s in socialsOf(m)" :key="'mob-'+s.href" :href="s.href" target="_blank" rel="noopener"
                 class="text-slate-400 hover:text-brand-600 transition-colors">
                <i :class="s.icon" class="text-lg"></i>
              </a>
            </div>
          </div>

        </article>
      </div>

      <div v-if="!loading && teamMembers.length === 0" class="mt-16 text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl">
        <div class="mx-auto h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
          <i class="fa-regular fa-user text-2xl"></i>
        </div>
        <p class="mt-4 text-slate-500 font-medium">{{ t('empty') }}</p>
      </div>

      <p v-if="errorMsg" class="text-center text-red-500 mt-8 bg-red-50 py-2 px-4 rounded inline-block">{{ errorMsg }}</p>
    </div>
  </section>
</template>

<script>
import { mapGetters } from "vuex";
import { fetchPageIdByCode } from "@/utils/pageUtils";
import http from "@/api/http"; 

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
      _aborter: null,
    };
  },
  computed: {
    ...mapGetters(["getLangue"]),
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

    // --- MISE À JOUR : Gestion hybride (Nouveau tableau 'reseaux' + Fallback 'meta') ---
    socialsOf(m = {}) {
      // 1. Priorité : Nouveau système relationnel (Table ContenuReseau)
      if (Array.isArray(m.reseaux) && m.reseaux.length > 0) {
        return m.reseaux.map(net => ({
          href: this.normalizeUrl(net.url),
          icon: net.icon_alt || "fas fa-link",
          label: net.plateforme || "Lien"
        }));
      }

      // 2. Fallback : Ancien système (JSON meta)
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
      if (this._aborter) { try { this._aborter.abort(); } catch { } }
      this._aborter = new AbortController();

      this.loading = true; this.errorMsg = "";
      try {
        const pageCode = "about";
        try {
          const resolved = await fetchPageIdByCode(pageCode, lang);
          const pid = typeof resolved === "number" ? resolved : (resolved?.page_id ?? resolved?.id ?? null);
          this.pageId = Number(pid) || null;
        } catch {
          this.pageId = null;
        }

        if (this.pageId) {
          const { data } = await http.get("team-section", {
            params: { page_id: this.pageId },
            signal: this._aborter.signal,
          });
          this.teamTitle = data?.teamTitle || {};
          const arr = Array.isArray(data?.teamMembers) ? data.teamMembers : [data?.teamMembers].filter(Boolean);
          this.teamMembers = arr.map(m => ({
            ...m,
            // Les réseaux (m.reseaux) sont inclus automatiquement via le spread ...m
            image_url: m.image_url ?? null,
            alt: m.alt ?? "",
          }));
        } else {
          // Mode fallback legacy (si pas de pageId, peu probable maintenant)
          const [titleRes, listRes] = await Promise.all([
            http.get("contenu", { params: { type: "team_section_title", langue: lang }, signal: this._aborter.signal }),
            http.get("contenu", { params: { type: "team_section", langue: lang }, signal: this._aborter.signal }),
          ]);
          this.teamTitle = titleRes.data?.singleContenu || {};
          const contenu = listRes.data?.contenu;
          const images = Array.isArray(listRes.data?.images) ? listRes.data.images : [];
          const list = Array.isArray(contenu) ? contenu : [contenu].filter(Boolean);
          this.teamMembers = list.map(member => {
            const im = images.find(x => x.contenu_id === member.id);
            return { ...member, image_url: im?.image_url || null, alt: im?.alt || "" };
          });
        }
      } catch (e) {
        if (e?.name === "CanceledError" || e?.message === "canceled") return; 
        console.error("[TeamSection] Load error:", e);
        this.errorMsg = this.getLangue === "en" ? "Unable to load team." : "Impossible de charger l’équipe.";
        this.teamMembers = [];
      } finally {
        this.loading = false;
      }
    },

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
    if (this._aborter) { try { this._aborter.abort(); } catch { } }
  },
};
</script>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transition-transform,
  .animate-pulse {
    transition: none !important;
    animation: none !important;
  }
}
</style>