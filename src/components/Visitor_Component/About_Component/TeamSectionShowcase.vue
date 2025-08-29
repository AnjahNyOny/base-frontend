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
      <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-50/60 blur-3xl"></div>
      <div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-50/50 blur-3xl"></div>
    </div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <!-- Header -->
      <header class="text-center mb-10 sm:mb-12" v-if="showHeader">
        <span
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold
                 bg-blue-50 text-blue-700 ring-1 ring-blue-200/70"
        >
          <i class="fa-solid fa-user-group"></i>
          {{ badgeText }}
        </span>

        <h2
          class="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight
                 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 bg-clip-text text-transparent"
        >
          {{ titleText }}
        </h2>

        <p v-if="description" class="mt-3 text-ink-600 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          {{ description }}
        </p>

        <div class="mx-auto mt-6 h-px w-40 bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
      </header>

      <!-- Variants -->
      <!-- 1) CLASSIC : avatar centré, carte pro -->
      <div v-if="variant === 'classic'" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="(m, i) in members"
          :key="m.id || i"
          class="group relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200
                 shadow-[0_20px_60px_-30px_rgba(30,64,175,.18)]
                 hover:shadow-[0_28px_80px_-30px_rgba(30,64,175,.28)]
                 transition-all duration-300"
        >
          <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600"></div>
          <div class="p-6 sm:p-7 text-center">
            <Avatar :member="m" size="28" />
            <h3 class="mt-4 text-lg sm:text-xl font-semibold text-ink-900">{{ nameOf(m) }}</h3>
            <p v-if="roleOf(m)" class="mt-0.5 text-[13px] font-semibold tracking-wide uppercase text-blue-600">
              {{ roleOf(m) }}
            </p>
            <p class="mt-3 text-ink-700 text-sm leading-relaxed line-clamp-4">
              {{ descOf(m) }}
            </p>
            <TagRow :member="m" class="mt-4 justify-center" />
            <SocialRow :member="m" class="mt-5 justify-center" />
          </div>
        </article>
      </div>

      <!-- 2) MEDIA : avatar à gauche, contenu à droite -->
      <div v-else-if="variant === 'media'" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1">
        <article
          v-for="(m, i) in members"
          :key="m.id || i"
          class="group relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200 p-6 sm:p-7
                 shadow-[0_16px_44px_-28px_rgba(30,64,175,.18)]
                 hover:shadow-[0_28px_72px_-30px_rgba(30,64,175,.28)]
                 transition-all duration-300"
        >
          <div class="flex items-start gap-5">
            <Avatar :member="m" size="20" ring />
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h3 class="text-lg sm:text-xl font-semibold text-ink-900 truncate">{{ nameOf(m) }}</h3>
                <span v-if="m.badge"
                      class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 ring-1 ring-blue-200">
                  {{ m.badge }}
                </span>
              </div>
              <p v-if="roleOf(m)" class="mt-0.5 text-[13px] font-semibold uppercase tracking-wide text-blue-600">
                {{ roleOf(m) }}
              </p>
              <p class="mt-2 text-ink-700 text-[15px] leading-relaxed">
                {{ descOf(m) }}
              </p>
              <TagRow :member="m" class="mt-3" />
              <SocialRow :member="m" class="mt-4" />
            </div>
          </div>
        </article>
      </div>

      <!-- 3) GLASS : cartes verre dépoli sur bandeau -->
      <div v-else-if="variant === 'glass'" class="relative">
        <div class="absolute inset-0 -z-10 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-transparent rounded-3xl"></div>
        <div class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="(m, i) in members"
            :key="m.id || i"
            class="group relative overflow-hidden rounded-3xl
                   bg-white/60 backdrop-blur-xl ring-1 ring-white/60
                   shadow-[0_24px_64px_-28px_rgba(30,64,175,.28)]
                   hover:bg-white/80 transition"
          >
            <div class="p-6 sm:p-7 text-center">
              <Avatar :member="m" size="28" halo />
              <h3 class="mt-4 text-lg sm:text-xl font-semibold text-ink-900">{{ nameOf(m) }}</h3>
              <p v-if="roleOf(m)" class="mt-0.5 text-[13px] font-semibold uppercase tracking-wide text-blue-600">
                {{ roleOf(m) }}
              </p>
              <p class="mt-3 text-ink-700 text-sm leading-relaxed line-clamp-4">
                {{ descOf(m) }}
              </p>
              <TagRow :member="m" class="mt-4 justify-center" />
              <SocialRow :member="m" class="mt-5 justify-center" />
            </div>
          </article>
        </div>
      </div>

      <!-- 4) SPOTLIGHT : grande carte “portrait” avec bande latérale -->
      <div v-else-if="variant === 'spotlight'" class="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1">
        <article
          v-for="(m, i) in members"
          :key="m.id || i"
          class="group relative overflow-hidden rounded-3xl ring-1 ring-slate-200
                 bg-gradient-to-r from-white to-slate-50"
        >
          <div class="grid md:grid-cols-[280px,1fr]">
            <!-- bande image/portrait -->
            <div class="relative p-6 sm:p-7 bg-gradient-to-br from-blue-50 to-indigo-50">
              <Avatar :member="m" size="36" squared halo />
              <div class="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-slate-200 to-transparent"></div>
            </div>
            <!-- contenu -->
            <div class="p-6 sm:p-7">
              <div class="flex flex-wrap items-center gap-3">
                <h3 class="text-xl sm:text-2xl font-bold text-ink-900">{{ nameOf(m) }}</h3>
                <span v-if="roleOf(m)" class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-600/10 text-blue-700 ring-1 ring-blue-300/40">
                  {{ roleOf(m) }}
                </span>
              </div>
              <p class="mt-3 text-ink-700 leading-relaxed">
                {{ descOf(m) }}
              </p>
              <TagRow :member="m" class="mt-4" />
              <SocialRow :member="m" class="mt-5" />
            </div>
          </div>
        </article>
      </div>

      <!-- 5) TILES : grille dense, tuiles avec photo fond et plaque -->
      <div v-else class="grid gap-4 sm:gap-5 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <article
          v-for="(m, i) in members"
          :key="m.id || i"
          class="group relative aspect-[4/5] overflow-hidden rounded-3xl ring-1 ring-slate-200 bg-slate-100"
        >
          <img
            v-if="m.image_url"
            :src="m.image_url"
            :alt="m.alt || nameOf(m)"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            loading="lazy"
          />
          <div v-else class="absolute inset-0 grid place-items-center bg-gradient-to-br from-blue-500 to-indigo-600">
            <span class="text-4xl font-bold text-white">{{ initials(nameOf(m)) }}</span>
          </div>

          <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent"></div>

          <div class="absolute left-0 right-0 bottom-0 p-5">
            <h3 class="text-white text-lg font-semibold">{{ nameOf(m) }}</h3>
            <p v-if="roleOf(m)" class="text-white/90 text-sm">{{ roleOf(m) }}</p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="(t, idx) in tagsOf(m).slice(0,3)"
                :key="idx"
                class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white ring-1 ring-white/20 backdrop-blur"
              >{{ t }}</span>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "TeamSectionShowcase",
  props: {
    variant: {
      type: String,
      default: "cards", // selon ton template (cards, lateral, masonry…)
    },
  },
  data() {
    return {
      // Données fictives pour l’affichage
      members: [
        {
          id: 1,
          name: "Sophie Martin",
          role: "Directrice SAP FI/CO",
          image_url:
            "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait de Sophie",
          socials: [
            { type: "linkedin", href: "https://linkedin.com" },
            { type: "twitter", href: "https://twitter.com" },
          ],
        },
        {
          id: 2,
          name: "Kamel Benali",
          role: "Lead Architecte SAP S/4HANA",
          image_url:
            "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait de Kamel",
          socials: [{ type: "linkedin", href: "https://linkedin.com" }],
        },
        {
          id: 3,
          name: "Emma Nguyen",
          role: "Consultante Basis & Sécurité",
          image_url:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait d’Emma",
          socials: [
            { type: "linkedin", href: "https://linkedin.com" },
            { type: "github", href: "https://github.com" },
          ],
        },
        {
          id: 4,
          name: "Mohamed Ali",
          role: "Chef de Projet SAP MM",
          image_url:
            "https://images.unsplash.com/photo-1546525848-3ce03ca516f6?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait de Mohamed",
          socials: [{ type: "linkedin", href: "https://linkedin.com" }],
        },
        {
          id: 5,
          name: "Laura Rossi",
          role: "Experte SAP SD & CX",
          image_url:
            "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait de Laura",
          socials: [
            { type: "linkedin", href: "https://linkedin.com" },
            { type: "instagram", href: "https://instagram.com" },
          ],
        },
        {
          id: 6,
          name: "Jean Dupont",
          role: "Consultant Intégration SAP",
          image_url:
            "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=600&auto=format&fit=crop",
          alt: "Portrait de Jean",
          socials: [{ type: "linkedin", href: "https://linkedin.com" }],
        },
      ],
      placeholder:
        "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=600&auto=format&fit=crop",
    };
  },
  methods: {
    // Helpers utilisés dans le template
    nameOf(m) {
      return m?.name || m?.titre || "Membre";
    },
    roleOf(m) {
      return m?.role || m?.description || "";
    },
    photoOf(m) {
      return m?.image_url || this.placeholder;
    },
    socialsOf(m) {
      return Array.isArray(m?.socials) ? m.socials : [];
    },
    // ↓↓↓ À ajouter dans methods ↓↓↓
descOf(m) {
  // Priorité à une bio/description, sinon on retombe sur le rôle
  return m?.bio || m?.description || m?.role || "";
},
    iconFor(type) {
      switch ((type || "").toLowerCase()) {
        case "linkedin":
          return "fa-brands fa-linkedin";
        case "twitter":
        case "x":
          return "fa-brands fa-twitter";
        case "github":
          return "fa-brands fa-github";
        case "instagram":
          return "fa-brands fa-instagram";
        default:
          return "fa-solid fa-link";
      }
    },
  },
};
</script>

<style scoped>
.line-clamp-4{
  display:-webkit-box;
  -webkit-line-clamp:4;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
</style>