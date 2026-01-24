<template>
  <section class="relative py-16 sm:py-24 overflow-hidden">
    
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none -z-10">
      <div class="absolute top-20 left-10 w-96 h-96 bg-brand-50/50 rounded-full blur-[100px] opacity-60 mix-blend-multiply"></div>
      <div class="absolute bottom-20 right-10 w-96 h-96 bg-indigo-50/50 rounded-full blur-[100px] opacity-60 mix-blend-multiply"></div>
    </div>

    <div v-if="isEditMode" class="container mx-auto px-4 sm:px-6 lg:px-8 mb-8 relative z-20">
      <div class="flex justify-center gap-3">
        <button
          @click="$emit('edit', { title, items, kpis })"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full shadow-sm hover:bg-white hover:text-blue-600 transition active:scale-95"
        >
          <i class="fas fa-pen-to-square"></i>
          {{ t('edit') }}
        </button>
        <button
          @click="$emit('add')"
          class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 hover:shadow-lg transition active:scale-95"
        >
          <i class="fas fa-plus"></i>
          {{ t('add') }}
        </button>
      </div>
    </div>

    <div class="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
      <div class="text-center max-w-3xl mx-auto flex flex-col items-center">
        <span
          class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase
                 bg-blue-50 text-blue-700 border border-blue-100 mb-6 shadow-sm"
        >
          <i class="fa-solid fa-diagram-project text-[10px]"></i>
          {{ title.badge || t('badge') }}
        </span>

        <h2
          class="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6"
        >
          {{ title.titre || t('headline') }}
        </h2>

        <p class="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
          {{ title.description || t('subtitle') }}
        </p>
      </div>
    </div>

    <div class="container mx-auto px-4 sm:px-6 lg:px-8">
      
      <div v-if="variant === 'grid'">
        <div class="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-fr">
          <template v-for="(card, i) in gridCards" :key="'g-'+i">
            
            <div
              v-if="card.kind === 'kpi'"
              class="relative rounded-[2rem] p-8 flex flex-col justify-center items-center text-center
                     bg-gradient-to-br from-white to-slate-50 border border-slate-100
                     shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] overflow-hidden group"
            >
              <div class="absolute -top-10 -right-10 w-32 h-32 bg-current opacity-5 rounded-full blur-2xl" :class="card.iconBg.split(' ')[1]"></div>
              
              <div class="mb-5 h-16 w-16 rounded-2xl flex items-center justify-center text-2xl shadow-sm ring-4 ring-white" :class="card.iconBg">
                <i :class="card.icon"></i>
              </div>
              <div class="text-4xl font-extrabold text-slate-900 tracking-tight mb-2 group-hover:scale-110 transition-transform duration-300">
                {{ card.value }}
              </div>
              <div class="text-sm font-semibold uppercase tracking-wider text-slate-500">
                {{ card.label }}
              </div>
            </div>

            <article
              v-else
              class="group relative flex flex-col bg-white rounded-[2rem] overflow-hidden border border-slate-100
                     shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]
                     transition-all duration-300 hover:-translate-y-1"
            >
              <div class="relative h-60 w-full overflow-hidden">
                <img
                  :src="card.image_url || placeholder"
                  :alt="card.alt || card.titre || 'Project'"
                  class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                
                <div
                  v-if="card.tag"
                  class="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide
                         text-white bg-slate-900/80 backdrop-blur-md border border-white/20 shadow-sm"
                >
                  {{ card.tag }}
                </div>
              </div>

              <div class="p-6 flex-1 flex flex-col">
                <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {{ card.titre }}
                </h3>
                <p class="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-6">
                  {{ card.description }}
                </p>

                <div class="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {{ t('case') }}
                  </span>
                  <router-link
                    :to="card.action || ctaHref"
                    class="h-8 w-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all duration-300"
                  >
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                  </router-link>
                </div>
              </div>
            </article>
          </template>
        </div>
      </div>

      <div v-else-if="variant === 'timeline'" class="relative max-w-5xl mx-auto">
        <div class="hidden lg:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-slate-200"></div>

        <div class="space-y-20 lg:space-y-32">
          <article
            v-for="(it, idx) in itemsToUse"
            :key="'t-'+idx"
            class="relative grid lg:grid-cols-2 gap-10 lg:gap-20 items-center group"
          >
            <div class="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white border-[3px] border-blue-600 rounded-full z-10 shadow-[0_0_0_4px_rgba(255,255,255,1)] group-hover:scale-125 transition-transform duration-300"></div>

            <div 
              class="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-200/50 aspect-[4/3] group-hover:-translate-y-2 transition-transform duration-500"
              :class="idx % 2 === 1 ? 'lg:order-2' : ''"
            >
              <img
                :src="it.image_url || placeholder"
                :alt="it.alt || it.titre || 'Case image'"
                class="w-full h-full object-cover"
                loading="lazy"
              />
              <div v-if="it.year"
                   class="absolute bottom-4 right-4 px-4 py-1.5 rounded-full text-xs font-bold text-slate-900 bg-white shadow-lg">
                {{ it.year }}
              </div>
            </div>

            <div 
              class="flex flex-col justify-center"
              :class="idx % 2 === 1 ? 'lg:text-right lg:items-end' : 'lg:text-left lg:items-start'"
            >
              <h3 class="text-3xl font-bold text-slate-900 mb-4">
                {{ it.titre }}
              </h3>
              <p class="text-lg text-slate-600 leading-relaxed mb-6">
                {{ it.description }}
              </p>

              <div class="flex flex-wrap gap-3 mb-8" :class="idx % 2 === 1 ? 'lg:justify-end' : ''">
                <span v-if="it.client" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700">
                  <i class="fa-solid fa-building text-xs opacity-50"></i>{{ it.client }}
                </span>
                <span v-if="it.scope" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-50 text-blue-700">
                  <i class="fa-solid fa-diagram-project text-xs opacity-50"></i>{{ it.scope }}
                </span>
                <span v-if="it.csat" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <i class="fa-solid fa-star text-xs"></i>{{ it.csat }}% {{ t('csat') }}
                </span>
              </div>

              <router-link
                :to="it.action || ctaHref"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all duration-300"
                :class="idx % 2 === 1 
                  ? 'flex-row-reverse bg-slate-900 text-white hover:bg-blue-600 shadow-lg hover:shadow-blue-600/30' 
                  : 'bg-slate-900 text-white hover:bg-blue-600 shadow-lg hover:shadow-blue-600/30'"
              >
                <span>{{ t('seeProject') }}</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </router-link>
            </div>
          </article>
        </div>
      </div>

      <div v-else>
        <div class="relative z-10 mx-auto max-w-5xl mb-16">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
             <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
                <div class="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                   <i class="fa-solid fa-briefcase"></i>
                </div>
                <div>
                   <div class="text-3xl font-extrabold text-slate-900">{{ kpisToUse.projects }}</div>
                   <div class="text-sm font-medium text-slate-500 uppercase tracking-wide">{{ t('projects') }}</div>
                </div>
             </div>
             <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
                <div class="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
                   <i class="fa-solid fa-user-tie"></i>
                </div>
                <div>
                   <div class="text-3xl font-extrabold text-slate-900">{{ kpisToUse.team }}</div>
                   <div class="text-sm font-medium text-slate-500 uppercase tracking-wide">{{ t('consultants') }}</div>
                </div>
             </div>
             <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
                <div class="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
                   <i class="fa-solid fa-face-smile-beam"></i>
                </div>
                <div>
                   <div class="text-3xl font-extrabold text-slate-900">{{ kpisToUse.csat }}%</div>
                   <div class="text-sm font-medium text-slate-500 uppercase tracking-wide">{{ t('csat') }}</div>
                </div>
             </div>
          </div>
        </div>

        <div class="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="(it, i) in itemsToUse"
            :key="'kg-'+i"
            class="group relative flex flex-col bg-white rounded-[2rem] overflow-hidden border border-slate-100
                   shadow-sm hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.1)] hover:border-blue-100
                   transition-all duration-300"
          >
            <div class="relative h-64 overflow-hidden">
              <img
                :src="it.image_url || placeholder"
                :alt="it.alt || it.titre || 'Case image'"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80"></div>
              
              <div class="absolute bottom-0 left-0 p-6 w-full">
                 <h3 class="text-xl font-bold text-white mb-1 drop-shadow-md">{{ it.titre }}</h3>
                 <div class="h-1 w-12 bg-blue-500 rounded-full"></div>
              </div>
            </div>

            <div class="p-6 flex-1 flex flex-col">
              <p class="text-slate-600 leading-relaxed line-clamp-3 mb-6">
                 {{ it.description }}
              </p>
              
              <div class="mt-auto flex items-center justify-between">
                <router-link
                  :to="it.action || ctaHref"
                  class="group/btn inline-flex items-center gap-2 text-sm font-bold text-blue-600"
                >
                  <span class="group-hover/btn:underline">{{ t('seeProject') }}</span>
                  <i class="fa-solid fa-arrow-right text-xs transition-transform group-hover/btn:translate-x-1"></i>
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
// Le script reste 100% identique à ta version d'origine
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
      placeholder: "https://placehold.co/1200x800?text=Project"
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
    // On ne sert plus de bandClass car le background est géré différemment (blob)
    ctaHref() {
      return this.lang === "en" ? "/en/contact" : "/fr/contact";
    },
    gridCards() {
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
      const out = [];
      const copy = [...base];
      let ki = 0;
      while (copy.length) {
        out.push(copy.shift());
        if (copy.length && ki < kpis.length) {
          out.push(kpis[ki++]);
        }
      }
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
@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transition-transform {
    transition: none !important;
  }
}
</style>