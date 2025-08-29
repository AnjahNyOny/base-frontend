<template>
  <!-- SECTION + fond full-bleed -->
  <section class="relative">
    <!-- full-bleed background band (sort des contraintes du parent) -->
    <div
      class="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-screen h-full -z-10"
      :class="bandClass"
    ></div>

    <!-- Actions admin (optionnel) -->
    <div v-if="isEditMode" class="container mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div class="flex justify-center gap-3 sm:gap-4">
        <button
          @click="$emit('edit', { title, items, kpis })"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-slate-800 bg-white border border-slate-200 rounded-full
                 hover:bg-slate-50 shadow-sm transition"
        >
          <i class="fas fa-pen-to-square text-sm"></i>
          {{ t('edit') }}
        </button>
        <button
          @click="$emit('add')"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium
                 text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow transition"
        >
          <i class="fas fa-plus text-sm"></i>
          {{ t('add') }}
        </button>
      </div>
    </div>

    <!-- En-tête -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
      <div class="text-center max-w-3xl mx-auto">
        <span
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-blue-50 text-blue-700 ring-1 ring-blue-200/70"
        >
          <i class="fa-solid fa-diagram-project"></i>
          {{ title.badge || t('badge') }}
        </span>

        <h2
          class="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight
                 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent"
        >
          {{ title.titre || t('headline') }}
        </h2>

        <p class="mt-4 text-base sm:text-lg text-slate-600">
          {{ title.description || t('subtitle') }}
        </p>
      </div>
    </div>

    <!-- CONTENU par variante -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <!-- 1) PORTFOLIO GRID PREMIUM -->
      <div v-if="variant === 'grid'">
        <div class="grid gap-6 sm:gap-7 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <template v-for="(card, i) in gridCards" :key="'g-'+i">
            <!-- Carte KPI -->
            <div
              v-if="card.kind === 'kpi'"
              class="rounded-3xl bg-white ring-1 ring-slate-200 p-6 shadow-sm hover:shadow-md transition"
            >
              <div class="flex items-center gap-4">
                <div class="h-12 w-12 rounded-xl grid place-items-center" :class="card.iconBg">
                  <i :class="card.icon" class="text-lg"></i>
                </div>
                <div>
                  <div class="text-2xl font-extrabold text-slate-900">{{ card.value }}</div>
                  <div class="text-sm text-slate-500">{{ card.label }}</div>
                </div>
              </div>
            </div>

            <!-- Carte projet -->
            <article
              v-else
              class="group relative rounded-3xl overflow-hidden bg-white ring-1 ring-slate-200
                     shadow-[0_24px_60px_-30px_rgba(29,78,216,.18)]
                     hover:shadow-[0_36px_80px_-30px_rgba(29,78,216,.28)]
                     transition-all duration-300"
            >
              <div class="relative aspect-[16/10] overflow-hidden">
                <img
                  :src="card.image_url || placeholder"
                  :alt="card.alt || card.titre || 'Project'"
                  class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  loading="lazy"
                />
                <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"></div>
                <div
                  v-if="card.tag"
                  class="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold
                         text-white bg-blue-600/90 ring-1 ring-white/10 backdrop-blur-sm"
                >
                  {{ card.tag }}
                </div>
              </div>

              <div class="p-5">
                <h3 class="text-lg sm:text-xl font-semibold text-slate-900">
                  {{ card.titre }}
                </h3>
                <p class="mt-2 text-[15px] leading-relaxed text-slate-600 line-clamp-4">
                  {{ card.description }}
                </p>

                <div class="mt-4 flex items-center justify-between">
                  <span class="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                    {{ t('case') }}
                  </span>
                  <router-link
                    :to="card.action || ctaHref"
                    class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold
                           text-white bg-blue-600 hover:bg-blue-700 active:scale-[.98] shadow transition"
                  >
                    <span>{{ t('seeProject') }}</span>
                    <i class="fa-solid fa-arrow-right text-[11px]"></i>
                  </router-link>
                </div>
              </div>
            </article>
          </template>
        </div>
      </div>

      <!-- 2) TIMELINE ALTERNÉE -->
      <div v-else-if="variant === 'timeline'" class="relative">
        <!-- Ligne verticale décorative (desktop) -->
        <div class="hidden lg:block absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent"></div>

        <div class="space-y-14 sm:space-y-16">
          <article
            v-for="(it, idx) in itemsToUse"
            :key="'t-'+idx"
            class="grid lg:grid-cols-2 gap-6 lg:gap-10 items-stretch"
            :class="idx % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''"
          >
            <!-- Image -->
            <div class="relative rounded-2xl overflow-hidden ring-1 ring-slate-200 shadow-lg">
              <img
                :src="it.image_url || placeholder"
                :alt="it.alt || it.titre || 'Case image'"
                class="w-full h-full object-cover min-h-[260px] sm:min-h-[320px]"
                loading="lazy"
              />
              <div v-if="it.year"
                   class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white
                          bg-indigo-600/90 ring-1 ring-white/10 backdrop-blur-sm">
                {{ it.year }}
              </div>
            </div>

            <!-- Texte -->
            <div class="flex flex-col justify-center">
              <h3 class="text-2xl sm:text-3xl font-bold text-slate-900">
                {{ it.titre }}
              </h3>
              <p class="mt-3 text-[15px] sm:text-base leading-relaxed text-slate-600">
                {{ it.description }}
              </p>

              <div class="mt-4 flex flex-wrap gap-2">
                <span v-if="it.client" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  <i class="fa-solid fa-building text-slate-500"></i>{{ it.client }}
                </span>
                <span v-if="it.scope" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                  <i class="fa-solid fa-diagram-project"></i>{{ it.scope }}
                </span>
                <span v-if="it.csat" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                  <i class="fa-solid fa-face-smile-beam"></i>{{ it.csat }}% {{ t('csat') }}
                </span>
              </div>

              <div class="mt-6">
                <router-link
                  :to="it.action || ctaHref"
                  class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold
                         text-white bg-blue-600 hover:bg-blue-700 active:scale-[.98] shadow transition"
                >
                  <span>{{ t('seeProject') }}</span>
                  <i class="fa-solid fa-arrow-right text-xs"></i>
                </router-link>
              </div>
            </div>
          </article>
        </div>
      </div>

      <!-- 3) HERO KPI + GRID -->
      <div v-else>
        <!-- KPI hero -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 bg-white/80 rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-10 sm:mb-12">
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-xl grid place-items-center bg-blue-50 text-blue-600">
              <i class="fa-solid fa-briefcase text-lg"></i>
            </div>
            <div>
              <div class="text-2xl font-extrabold text-slate-900">{{ kpisToUse.projects }}</div>
              <div class="text-sm text-slate-500">{{ t('projects') }}</div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-xl grid place-items-center bg-indigo-50 text-indigo-600">
              <i class="fa-solid fa-user-tie text-lg"></i>
            </div>
            <div>
              <div class="text-2xl font-extrabold text-slate-900">{{ kpisToUse.team }}</div>
              <div class="text-sm text-slate-500">{{ t('consultants') }}</div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-xl grid place-items-center bg-emerald-50 text-emerald-600">
              <i class="fa-solid fa-face-smile-beam text-lg"></i>
            </div>
            <div>
              <div class="text-2xl font-extrabold text-slate-900">{{ kpisToUse.csat }}%</div>
              <div class="text-sm text-slate-500">{{ t('csat') }}</div>
            </div>
          </div>
        </div>

        <!-- Grid projets -->
        <div class="grid gap-6 sm:gap-7 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="(it, i) in itemsToUse"
            :key="'kg-'+i"
            class="group relative rounded-3xl overflow-hidden bg-white ring-1 ring-slate-200
                   shadow-[0_24px_60px_-30px_rgba(29,78,216,.18)]
                   hover:shadow-[0_36px_80px_-30px_rgba(29,78,216,.28)]
                   transition-all duration-300"
          >
            <div class="relative aspect-[16/10] overflow-hidden">
              <img
                :src="it.image_url || placeholder"
                :alt="it.alt || it.titre || 'Case image'"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                loading="lazy"
              />
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"></div>
            </div>
            <div class="p-5">
              <h3 class="text-lg sm:text-xl font-semibold text-slate-900">{{ it.titre }}</h3>
              <p class="mt-2 text-[15px] leading-relaxed text-slate-600 line-clamp-4">{{ it.description }}</p>
              <div class="mt-4 flex items-center justify-between">
                <span class="text-[12px] font-semibold uppercase tracking-wide text-slate-400">{{ t('case') }}</span>
                <router-link
                  :to="it.action || ctaHref"
                  class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold
                         text-white bg-blue-600 hover:bg-blue-700 active:scale-[.98] shadow transition"
                >
                  <span>{{ t('seeProject') }}</span>
                  <i class="fa-solid fa-arrow-right text-[11px]"></i>
                </router-link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "RealisationShowcase",
  props: {
    variant: { type: String, default: "grid" }, // 'grid' | 'timeline' | 'kpi-grid'
    isEditMode: { type: Boolean, default: false },
    lang: { type: String, default: "fr" },
    title: {
      type: Object,
      default: () => ({
        badge: null,
        titre: null,
        description: null
      })
    },
    kpis: {
      type: Object,
      default: () => ({ projects: 25, team: 15, csat: 96 })
    },
    items: {
      type: Array,
      default: () => ([
        {
          titre: "Migration SAP S/4HANA",
          description: "Transition complète ECC → S/4HANA avec accélérateurs best-practice.",
          image_url: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1600&auto=format&fit=crop",
          client: "Groupe Alpha",
          scope: "S/4HANA • FI/CO • MM",
          year: 2023,
          action: "/fr/portfolio/s4hana",
          tag: "Rollout"
        },
        {
          titre: "Implémentation FI-CO",
          description: "Harmonisation comptable multi-filiales et clôture rapide mensuelle.",
          image_url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=1600&auto=format&fit=crop",
          client: "IndusTech",
          scope: "FI/CO",
          year: 2022,
          action: "/fr/portfolio/fico"
        },
        {
          titre: "Support AMS SAP",
          description: "Run, TMA et amélioration continue avec SLA 99,9 %.",
          image_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1600&auto=format&fit=crop",
          client: "RetailMax",
          scope: "AMS • Basis",
          year: 2024,
          action: "/fr/portfolio/ams"
        },
        {
          titre: "Formations utilisateurs",
          description: "200+ collaborateurs formés, taux de satisfaction 95 %.",
          image_url: "https://images.unsplash.com/photo-1552581234-26160f608093?q=80&w=1600&auto=format&fit=crop",
          client: "HealthCorp",
          scope: "Training • Change",
          year: 2021,
          action: "/fr/portfolio/training",
          csat: 95
        }
      ])
    }
  },
  data() {
    return {
      placeholder: "https://via.placeholder.com/1200x800?text=Project"
    };
  },
  computed: {
    itemsToUse() {
      return Array.isArray(this.items) && this.items.length ? this.items : [];
    },
    kpisToUse() {
      const p = Number(this.kpis.projects) || this.itemsToUse.length || 0;
      const t = Number(this.kpis.team) || 6;
      const c = Number(this.kpis.csat) || 96;
      return { projects: p, team: t, csat: c };
    },
    bandClass() {
      // fond discret différent selon la variante
      if (this.variant === "timeline") {
        return "bg-gradient-to-b from-slate-50 via-white to-slate-50";
      }
      if (this.variant === "kpi-grid") {
        return "bg-gradient-to-b from-indigo-50/70 via-white to-white";
      }
      return "bg-gradient-to-b from-slate-50 via-white to-white";
    },
    ctaHref() {
      return this.lang === "en" ? "/en/contact" : "/fr/contact";
    },
    gridCards() {
      // mélange projets + KPIs pour la variante grid
      const base = this.itemsToUse.map(i => ({ ...i, kind: "project" }));
      const kpis = [
        {
          kind: "kpi",
          value: `${this.kpisToUse.csat}%`,
          label: this.t("csat"),
          icon: "fa-solid fa-face-smile-beam",
          iconBg: "bg-emerald-50 text-emerald-600"
        },
        {
          kind: "kpi",
          value: `${this.kpisToUse.team}`,
          label: this.t("consultants"),
          icon: "fa-solid fa-user-tie",
          iconBg: "bg-indigo-50 text-indigo-600"
        },
        {
          kind: "kpi",
          value: `${this.kpisToUse.projects}+`,
          label: this.t("projects"),
          icon: "fa-solid fa-briefcase",
          iconBg: "bg-blue-50 text-blue-600"
        }
      ];
      // Intercaler quelques KPI (1 toutes les ~2 cartes)
      const out = [];
      const copy = [...base];
      let ki = 0;
      while (copy.length) {
        out.push(copy.shift());
        if (copy.length && ki < kpis.length) {
          out.push(kpis[ki++]);
        }
      }
      // Ajouter les KPI restants à la fin
      while (ki < kpis.length) out.push(kpis[ki++]);
      return out;
    }
  },
  methods: {
    t(key) {
      const fr = {
        badge: "Réalisations",
        headline: "Impact par l’expertise SAP",
        subtitle: "Une sélection de déploiements, intégrations et supports SAP ayant généré des résultats mesurables.",
        edit: "Éditer",
        add: "Ajouter",
        csat: "Satisfaction client",
        consultants: "Consultants SAP",
        projects: "Projets livrés",
        case: "Étude de cas",
        seeProject: "Voir le projet"
      };
      const en = {
        badge: "Case Studies",
        headline: "Impact through SAP Expertise",
        subtitle: "A selection of SAP rollouts, integrations and support engagements with measurable outcomes.",
        edit: "Edit",
        add: "Add",
        csat: "Client satisfaction",
        consultants: "SAP consultants",
        projects: "Projects delivered",
        case: "Case study",
        seeProject: "Explore project"
      };
      const dict = this.lang === "en" ? en : fr;
      return dict[key] || key;
    }
  }
};
</script>

<style scoped>
/* Pas d’@apply. Micro-ajustements éventuels ici. */
</style>