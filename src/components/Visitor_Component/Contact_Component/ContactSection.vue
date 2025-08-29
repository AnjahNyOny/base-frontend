<template>
  <section class="relative py-10 sm:py-16 lg:py-24 overflow-visible">
    <!-- ===== FULL-BLEED BACKGROUND LAYERS ===== -->
    <!-- Soft grid (optional) -->
    <div
      v-if="showGrid"
      aria-hidden="true"
      class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-30 bg-grid"
    ></div>

    <!-- Icons repeated pattern (peut rester en très faible opacité) -->
    <div
      v-if="showTiledPattern"
      aria-hidden="true"
      class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-30 bg-mail-pattern"
      :style="{ '--mailOpacity': String(patternOpacity), '--tile': tileSize + 'px' }"
    ></div>

    <!-- Subtle paper field (faible) -->
    <div
      v-if="showPaperField"
      class="mail-field pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-20"
      aria-hidden="true"
      :style="{ '--mailOpacity': String(paperOpacity), '--tile': tileSize + 'px' }"
    ></div>

    <!-- ======= RANDOM MOTIFS full-bleed ======= -->
    <div
      v-if="randomIcons"
      class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-10"
      aria-hidden="true"
    >
      <svg
        v-for="m in motifs"
        :key="m.id"
        class="absolute rand-motif"
        :style="{
          left: m.x + '%',
          top: m.y + '%',
          width: m.size + 'px',
          height: m.size + 'px',
          transform: `translate(-50%, -50%) rotate(${m.rot}deg)`,
          opacity: m.opacity,
          color: m.color
        }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        :stroke-width="m.stroke"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <!-- Enveloppe -->
        <template v-if="m.kind === 'mail'">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </template>
        <!-- Avion papier (vrai avion) -->
        <template v-else-if="m.kind === 'plane'">
          <path d="M22 2L11 13" />
          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
        </template>
        <!-- Bulle de chat -->
        <template v-else-if="m.kind === 'chat'">
          <rect x="3" y="4" width="18" height="12" rx="3" />
          <path d="M8 20l3-4" />
        </template>
        <!-- arobase -->
        <template v-else-if="m.kind === 'at'">
          <path d="M16 12a4 4 0 1 1-2.5-3.7" />
          <path d="M16 12v2a2 2 0 0 0 4 0v-1a6 6 0 1 0-3 5" />
        </template>
        <!-- point fallback discret -->
        <template v-else>
          <circle cx="12" cy="12" r="2" />
        </template>
      </svg>
    </div>

    <!-- Full-bleed floaters & halos -->
    <div
      class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-[1]"
      aria-hidden="true"
    >
      <!-- halos -->
      <div class="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl"></div>
      <div class="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl"></div>

      <!-- main floaters (randomized drift via CSS vars) -->
      <i class="float-icon fas fa-paper-plane text-brand-600/20" data-floater style="left:8%; top:18%; font-size:34px"></i>
      <i class="float-icon fas fa-envelope-open-text text-indigo-700/20" data-floater style="right:12%; top:26%; font-size:36px"></i>
      <i class="float-icon fas fa-comments text-brand-700/20" data-floater style="left:14%; bottom:18%; font-size:38px"></i>
      <i class="float-icon fas fa-at text-indigo-800/20" data-floater style="right:10%; bottom:14%; font-size:40px"></i>
    </div>

    <!-- Small corner floaters (auto-position option) -->
    <div class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100dvw] -z-[1] overflow-hidden">
      <span class="float-icon left-8 top-16" data-floater>
        <i class="fa-regular fa-envelope"></i>
      </span>
      <span class="float-icon right-8 top-1/3" data-floater>
        <i class="fa-solid fa-paper-plane"></i>
      </span>
      <span class="float-icon" data-floater data-auto-pos>
        <i class="fa-regular fa-comment-dots"></i>
      </span>
      <span class="float-icon -left-12 top-24" data-floater>
        <i class="fa-regular fa-envelope"></i>
      </span>
      <span class="float-icon right-12 top-2/3" data-floater>
        <i class="fa-solid fa-paper-plane"></i>
      </span>
      <span class="float-icon" data-floater data-auto-pos>
        <i class="fa-regular fa-comment-dots"></i>
      </span>
    </div>

    <!-- ===== CONTENT ===== -->
    <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl relative">
      <!-- Admin -->
      <div class="flex justify-end mb-4" v-if="isEditMode">
        <button
          @click="$emit('edit', editablePayload)"
          class="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition"
        >
          <i class="fas fa-pen text-blue-600"></i>
          <span class="hidden sm:inline">{{ langue === 'fr' ? 'Éditer' : 'Edit' }}</span>
        </button>
      </div>

      <!-- Title -->
      <!-- <div class="max-w-2xl mx-auto text-center relative mb-2">
        <h2 class="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent">
          {{ labelsMap.title || contactContent.titre || (langue === 'fr' ? 'Contactez-nous' : 'Contact us') }}
        </h2>
      </div> -->
<!-- Title (FADE STRIP) -->
<div class="max-w-2xl mx-auto text-center relative mb-2 title-fade-band">
  <h2 class="relative z-10 text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-700 via-indigo-700 to-brand-600 bg-clip-text text-transparent">
    {{ labelsMap.title || contactContent.titre || (langue === 'fr' ? 'Contactez-nous' : 'Contact us') }}
  </h2>
</div>

      <!-- Card + Form -->
      <div class="max-w-5xl mx-auto mt-10 sm:mt-16">
        <div class="relative">
          <!-- <div class="hidden md:block absolute -top-3 right-6 rotate-12">
            <span
              class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/90 ring-1 ring-brand-200 text-brand-700 shadow-sm"
            >
              <i class="fa-solid fa-bolt"></i>
              {{ langue === 'fr' ? 'Réponse 24–48h' : 'Reply 24–48h' }}
            </span>
          </div> -->

          <div class="overflow-hidden bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 backdrop-blur-sm relative">
            <div class="px-5 py-8 sm:p-10 bg-gradient-to-b from-white to-gray-50">
              <h3 class="text-2xl font-semibold text-center text-gray-900">
                {{ labelsMap.subtitle || contactContent.description || (langue === 'fr' ? 'Envoyez-nous un message' : 'Send us a message') }}
              </h3>
              <p class="mt-2 text-center text-ink-500 text-sm">{{ typicalReplyText }}</p>

              <div v-if="statusMessage" class="mt-6" aria-live="polite">
                <p
                  :class="{
                    'text-green-700 bg-green-100 border border-green-300 rounded-lg p-4': statusType === 'success',
                    'text-red-700 bg-red-100 border border-red-300 rounded-lg p-4': statusType === 'error',
                  }"
                >
                  {{ statusMessage }}
                </p>
              </div>

              <div v-if="showErrorBanner" class="mt-6">
                <div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <ul class="list-disc ml-5 space-y-1"><li v-for="e in errorList" :key="e">{{ e }}</li></ul>
                </div>
              </div>

              <form @submit.prevent="sendEmail" class="mt-10" novalidate>
                <input type="text" v-model="honeypot" class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true" />

                <div class="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-6">
                  <!-- Nom -->
                  <div>
                    <label for="name" class="block text-sm font-medium text-gray-800">
                      {{ labelsMap.name_label || (langue === 'fr' ? 'Nom' : 'Name') }}
                    </label>
                    <div class="relative mt-2">
                      <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-600">
                        <i class="fas fa-user"></i>
                      </span>
                      <input
                        v-model.trim="formData.name"
                        type="text"
                        id="name"
                        :placeholder="labelsMap.name || (langue === 'fr' ? 'Votre nom complet' : 'Your full name')"
                        @blur="touched.name = true"
                        :aria-invalid="touched.name && invalid.name ? 'true' : 'false'"
                        autocomplete="name"
                        class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 ring-1 ring-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                      />
                    </div>
                    <p v-if="touched.name && invalid.name" class="mt-1 text-xs text-red-600">{{ errorName }}</p>
                  </div>

                  <!-- Email -->
                  <div>
                    <label for="email" class="block text-sm font-medium text-gray-800">
                      {{ labelsMap.email_label || 'Email' }}
                    </label>
                    <div class="relative mt-2">
                      <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-600">
                        <i class="fas fa-envelope"></i>
                      </span>
                      <input
                        v-model.trim="formData.email"
                        type="email"
                        id="email"
                        :placeholder="labelsMap.email || (langue === 'fr' ? 'votre@email.com' : 'your@email.com')"
                        @blur="touched.email = true"
                        :aria-invalid="touched.email && invalid.email ? 'true' : 'false'"
                        autocomplete="email"
                        inputmode="email"
                        class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 ring-1 ring-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                      />
                    </div>
                    <p v-if="touched.email && invalid.email" class="mt-1 text-xs text-red-600">{{ errorEmail }}</p>
                  </div>



                  <!-- Téléphone -->
                  <div>
                    <label for="phone" class="block text-sm font-medium text-gray-800">
                      {{ labelsMap.phone_label || (langue === 'fr' ? 'Téléphone (facultatif)' : 'Phone (optional)') }}
                    </label>
                    <div class="flex items-stretch mt-2">
                      <span class="flex items-center px-3 pointer-events-none  text-brand-600 rounded-l-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50">
                        <i class="fas fa-phone"></i>
                      </span>
                      <select
                        v-model="selectedCountry"
                        class="country-select cursor-pointer border-t border-b bg-gradient-to-br from-white to-gray-50 px-3 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                        style="min-width: 98px; max-width: 130px;"
                        title="Indicatif pays"
                      >
                        <option v-for="country in countries" :key="country.code" :value="country">
                          {{ country.flag }} {{ country.dial_code }}
                        </option>
                      </select>
                      <input
                        v-model.trim="formData.phone"
                        type="tel"
                        id="phone"
                        :placeholder="labelsMap.phone || phonePlaceholder"
                        @blur="touched.phone = true"
                        :aria-invalid="touched.phone && invalid.phone ? 'true' : 'false'"
                        autocomplete="tel"
                        class="block w-full px-4 py-3 rounded-r-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 ring-1 ring-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                        style="border-left: 0;"
                      />
                    </div>
                    <p v-if="touched.phone && invalid.phone" class="mt-1 text-xs text-red-600">{{ errorPhone }}</p>
                    <p class="mt-1 text-xs text-ink-400" v-else>{{ phoneHelp }}</p>
                  </div>
                   <!-- Objet -->
                  <div>
                    <label for="subject" class="block text-sm font-medium text-gray-800">
                      {{ labelsMap.subject_label || (langue === 'fr' ? 'Objet' : 'Object') }}
                    </label>
                    <div class="relative mt-2">
                      <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-600">
                        <i class="fas fa-heading"></i>
                      </span>
                      <input
                        v-model.trim="formData.company"
                        type="text"
                        id="subject"
                        :placeholder="labelsMap.subject || labelsMap.company || (langue === 'fr' ? 'Objet de votre message' : 'Subject of your message')"
                        @blur="touched.company = true"
                        :aria-invalid="touched.company && invalid.company ? 'true' : 'false'"
                        autocomplete="off"
                        class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 ring-1 ring-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                      />
                    </div>
                    <p v-if="touched.company && invalid.company" class="mt-1 text-xs text-red-600">{{ errorSubject }}</p>
                  </div>

                  <!-- Message -->
                  <div class="sm:col-span-2">
                    <label for="message" class="block text-sm font-medium text-gray-800">
                      {{ labelsMap.message_label || (langue === 'fr' ? 'Message' : 'Message') }}
                    </label>
                    <div class="relative mt-2">
                      <span class="absolute top-3 left-3 pointer-events-none text-brand-600">
                        <i class="fas fa-comment-dots"></i>
                      </span>
                      <textarea
                        v-model.trim="formData.message"
                        id="message"
                        :placeholder="labelsMap.message || (langue === 'fr' ? 'Saisissez votre message' : 'Enter your message')"
                        rows="4"
                        @blur="touched.message = true"
                        :aria-invalid="touched.message && invalid.message ? 'true' : 'false'"
                        class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 ring-1 ring-gray-100 shadow-sm resize-y focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                      ></textarea>
                    </div>
                    <p v-if="touched.message && invalid.message" class="mt-1 text-xs text-red-600">{{ errorMessage }}</p>
                    <p class="mt-2 text-xs text-ink-400 text-right">{{ noSpamText }}</p>
                  </div>

                  <!-- Submit -->
                  <div class="sm:col-span-2">
                    <div class="flex justify-center">
                      <button
                        type="submit"
                        :disabled="isLoading || hasErrors"
                        class="btn-glass group relative inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-brand-600 rounded-full border border-brand-300 border-opacity-50 bg-white/10 backdrop-blur-md shadow-soft hover:bg-white/20 active:scale-[0.98] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 whitespace-nowrap overflow-visible"
                      >
                        <span v-if="!isLoading" class="relative z-10 inline-flex items-center gap-2">
                          <span>{{ labelsMap.submit_label || (langue === 'fr' ? 'Envoyer' : 'Send') }}</span>
                          <i class="plane fas fa-paper-plane text-brand-600" aria-hidden="true"></i>
                          <span class="plane-trail pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 h-[8px] w-[28px] opacity-0" aria-hidden="true"></span>
                        </span>

                        <span v-else class="relative z-10 inline-flex items-center gap-2 text-brand-600">
                          <i class="fas fa-spinner animate-spin" aria-hidden="true"></i>
                          <span>{{ labelsMap.submit_label || (langue === 'fr' ? 'Envoi' : 'Sending') }}...</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div> <!-- /card -->
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import { mapState } from "vuex";

const emailRegexStrict = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const isEmail = (s) => emailRegexStrict.test(String(s || "").trim());
const normalizeDigits = (s) => String(s || "").replace(/\D/g, "");

/* RNG seedable pour motifs stables (facultatif) */
function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export default {
  name: "ContactSection",
  props: {
    isEditMode: { type: Boolean, default: false },
    /** active la grille douce */
    showGrid: { type: Boolean, default: false },
    /** affiche le motif tuile (répété) */
    showTiledPattern: { type: Boolean, default: true },
    /** fond paper subtil */
    showPaperField: { type: Boolean, default: true },
    /** opacités & tailles du motif tuile/paper */
    patternOpacity: { type: Number, default: 0.08 },
    paperOpacity: { type: Number, default: 0.12 },
    tileSize: { type: Number, default: 140 },

    /** ===== Motifs aléatoires ===== */
    randomIcons: { type: Boolean, default: true },
    randomDensity: { type: Number, default: 1 },        // 0.5 = léger, 1 = standard, 1.5 = dense
    sizeMin: { type: Number, default: 26 },
    sizeMax: { type: Number, default: 64 },
    strokeMin: { type: Number, default: 1.2 },
    strokeMax: { type: Number, default: 1.8 },
    opacityMin: { type: Number, default: 0.06 },
    opacityMax: { type: Number, default: 0.45 },
    seed: { type: [Number, String], default: null },    // seed stable (optionnel)
  },
  data() {
    return {
      isLoading: false,
      statusMessage: "",
      statusType: "",
      submittedOnce: false,

      contactContent: { mainId: null, titre: "", description: "" },
      labelsMap: {},
      formData: { name: "", email: "", phone: "", company: "", message: "" },
      touched: { name: false, email: false, phone: false, company: false, message: false },

      honeypot: "",
      selectedCountry: null,
      countries: [
        { name: "Afrique du Sud", dial_code: "+27", code: "ZA", flag: "🇿🇦" },
        { name: "Allemagne", dial_code: "+49", code: "DE", flag: "🇩🇪" },
        { name: "Arabie Saoudite", dial_code: "+966", code: "SA", flag: "🇸🇦" },
        { name: "Argentine", dial_code: "+54", code: "AR", flag: "🇦🇷" },
        { name: "Australie", dial_code: "+61", code: "AU", flag: "🇦🇺" },
        { name: "Belgique", dial_code: "+32", code: "BE", flag: "🇧🇪" },
        { name: "Brésil", dial_code: "+55", code: "BR", flag: "🇧🇷" },
        { name: "Canada", dial_code: "+1", code: "CA", flag: "🇨🇦" },
        { name: "Chine", dial_code: "+86", code: "CN", flag: "🇨🇳" },
        { name: "Corée du Sud", dial_code: "+82", code: "KR", flag: "🇰🇷" },
        { name: "Espagne", dial_code: "+34", code: "ES", flag: "🇪🇸" },
        { name: "États-Unis", dial_code: "+1", code: "US", flag: "🇺🇸" },
        { name: "France", dial_code: "+33", code: "FR", flag: "🇫🇷" },
        { name: "Inde", dial_code: "+91", code: "IN", flag: "🇮🇳" },
        { name: "Italie", dial_code: "+39", code: "IT", flag: "🇮🇹" },
        { name: "Japon", dial_code: "+81", code: "JP", flag: "🇯🇵" },
        { name: "Maroc", dial_code: "+212", code: "MA", flag: "🇲🇦" },
        { name: "Suisse", dial_code: "+41", code: "CH", flag: "🇨🇭" },
        { name: "Turquie", dial_code: "+90", code: "TR", flag: "🇹🇷" }
      ],

      /* motifs random */
      motifs: [],
    };
  },
  created() {
    this.countries.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
    this.selectedCountry = this.countries.find(c => c.code === "CA") || this.countries[0] || null;
  },
  mounted() {
    this.fetchContactContent();
    this.seedFloaters();
    this.generateMotifs();
  },
  watch: {
    langue() { this.fetchContactContent(); },
    // Regénère si on change les réglages
    randomDensity() { this.generateMotifs(); },
    sizeMin() { this.generateMotifs(); },
    sizeMax() { this.generateMotifs(); },
    opacityMin() { this.generateMotifs(); },
    opacityMax() { this.generateMotifs(); },
    strokeMin() { this.generateMotifs(); },
    strokeMax() { this.generateMotifs(); },
    seed() { this.generateMotifs(); },
  },
  computed: {
    ...mapState(["langue"]),
    editablePayload() {
      return {
        mainId: this.contactContent.mainId,
        titre: this.contactContent.titre,
        description: this.contactContent.description,
        labels: this.labelsMap,
        langue: this.langue,
      };
    },
    typicalReplyText() {
      if (this.labelsMap.reply_hint) return this.labelsMap.reply_hint;
      return this.langue === 'fr' ? 'Nous répondons généralement sous 1 à 2 jours ouvrables.' : 'We typically reply within 1–2 business days.';
    },
    noSpamText() {
      if (this.labelsMap.privacy_hint) return this.labelsMap.privacy_hint;
      return this.langue === 'fr' ? 'Pas de spam. Nous utiliserons vos informations uniquement pour vous répondre.' : 'No spam. We’ll use your info only to reply.';
    },
    invalid() {
      const nameBad = !(this.formData.name || "").trim();
      const emailBad = !isEmail(this.formData.email);
      const subjectBad = !(this.formData.company || "").trim();
      const digits = normalizeDigits(this.formData.phone);
      const phoneBad = this.formData.phone ? digits.length < 7 : false;
      const messageBad = !(this.formData.message || "").trim();
      return { name: nameBad, email: emailBad, company: subjectBad, phone: phoneBad, message: messageBad };
    },
    hasErrors() {
      const v = this.invalid; return v.name || v.email || v.company || v.phone || v.message;
    },
    showErrorBanner() { return this.submittedOnce && this.hasErrors; },
    errorList() {
      const arr = [];
      if (this.invalid.name) arr.push(this.errorName);
      if (this.invalid.email) arr.push(this.errorEmail);
      if (this.invalid.company) arr.push(this.errorSubject);
      if (this.invalid.phone) arr.push(this.errorPhone);
      if (this.invalid.message) arr.push(this.errorMessage);
      return arr;
    },
    errorName() { return this.langue === 'fr' ? 'Le nom est requis.' : 'Name is required.'; },
    errorEmail() { return this.langue === 'fr' ? 'Email invalide.' : 'Invalid email.'; },
    errorSubject() { return this.langue === 'fr' ? 'Le sujet est requis.' : 'Subject is required.'; },
    errorPhone() { return this.langue === 'fr' ? 'Numéro de téléphone invalide.' : 'Invalid phone number.'; },
    errorMessage() { return this.langue === 'fr' ? 'Le message est requis.' : 'Message is required.'; },
    phonePlaceholder() {
      if (!this.selectedCountry) return this.labelsMap.phone || "Votre numéro de téléphone";
      const ex = { FR:"6 12 34 56 78", CA:"514 123 4567", US:"415 123 4567", MA:"6123-45678", SN:"77 123 45 67", CI:"01 23 45 6789", CM:"6 70 12 34 56", TN:"21 234 567", DZ:"551 23 45 67", BE:"470 12 34 56" };
      const base = this.langue === "fr" ? "Ex: " : "e.g. ";
      const code = ex[this.selectedCountry.code] || "";
      return (this.labelsMap.phone || `${base}${code} (${this.selectedCountry.dial_code})`);
    },
    phoneHelp() {
      if (this.labelsMap.phone_help) return this.labelsMap.phone_help;
      return this.langue === "fr" ? "Incluez l’indicatif du pays. Ex: +33 6 12 34 56 78" : "Include the country code. E.g. +33 6 12 34 56 78";
    },
  },
  methods: {
    /* ====== Génération des motifs aléatoires ====== */
    generateMotifs() {
      if (!this.randomIcons) { this.motifs = []; return; }

      const KINDS = ["mail", "plane", "chat", "at", "dot"];
      const COLORS = [
      "rgba(47,111,255,0.35)",
      "rgba(47,111,255,0.35)",
      "rgba(47,111,255,0.35)",
      "rgba(47,111,255,0.35)",

      ];
      // const COLORS = [
      //   "rgba(30,58,138,0.40)",   // brand-800
      //   "rgba(47,111,255,0.35)",  // brand-500
      //   "rgba(17,24,39,0.18)",    // ink-ish
      //   "rgba(88,101,242,0.30)"   // indigo-ish
      // ];

      const base = 140; // quantité de base
      const count = Math.max(0, Math.round(base * this.randomDensity));

      // RNG (seedable)
      let rand = Math.random;
      if (this.seed !== null && this.seed !== undefined && this.seed !== "") {
        const numericSeed = Number(String(this.seed).split("").reduce((a, c) => a + c.charCodeAt(0), 0));
        rand = mulberry32(numericSeed);
      }

      const rnd = (min, max) => rand() * (max - min) + min;
      const pick = (arr) => arr[Math.floor(rand() * arr.length)];

      this.motifs = Array.from({ length: count }).map((_, i) => ({
        id: i,
        x: rnd(1.5, 98.5),                         // pour éviter les bords
        y: rnd(4, 96),
        size: rnd(this.sizeMin, this.sizeMax),
        rot: rnd(-25, 25),
        kind: pick(KINDS),
        color: pick(COLORS),
        stroke: rnd(this.strokeMin, this.strokeMax),
        opacity: rnd(this.opacityMin, this.opacityMax),
      }));
    },

    /* === Background floater randomization (drift) === */
    seedFloaters() {
      const el = this.$el;
      const nodes = el.querySelectorAll('[data-floater]');
      const rng = (min, max) => Math.random() * (max - min) + min;
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

      nodes.forEach((n) => {
        const dx = (Math.random() < 0.5 ? -1 : 1) * rng(8, 18);
        const dy = (Math.random() < 0.5 ? -1 : 1) * rng(6, 14);
        const rotStart = rng(-8, 8);
        const rotEnd = rotStart + (Math.random() < 0.5 ? -1 : 1) * rng(3, 8);
        const dur = rng(16, 26);
        const delay = rng(-6, 6);

        n.style.setProperty('--dx', `${dx}px`);
        n.style.setProperty('--dy', `${dy}px`);
        n.style.setProperty('--rotStart', `${rotStart}deg`);
        n.style.setProperty('--rotEnd', `${rotEnd}deg`);
        n.style.setProperty('--dur', `${dur}s`);
        n.style.setProperty('--delay', `${delay}s`);

        if (n.hasAttribute('data-auto-pos')) {
          const side = pick(['left', 'right', 'center']);
          const v = pick(['top', 'middle', 'bottom']);
          const x = side === 'left' ? rng(4, 15) : side === 'right' ? rng(85, 96) : rng(30, 70);
          const y = v === 'top' ? rng(8, 22) : v === 'bottom' ? rng(78, 92) : rng(35, 65);
          n.style.left = `${x}%`;
          n.style.top = `${y}%`;
          n.style.right = 'auto';
          n.style.bottom = 'auto';
        }
      });
    },

    async fetchContactContent() {
      try {
        const { data } = await axios.get(`${process.env.VUE_APP_API_BASE}/api/contactClient-content`, { params: { langue: this.langue } });
        this.contactContent.mainId = data.mainId || null;
        this.contactContent.titre = data.titre || "";
        this.contactContent.description = data.description || "";
        const map = {};
        (data.labels || []).forEach((l) => { const key = (l.titre || "").toLowerCase().trim(); if (key) map[key] = l.description || ""; });
        this.labelsMap = map;
      } catch (e) { console.error("Erreur fetchContactContent:", e); }
    },

    composePhone() {
      const raw = (this.formData.phone || "").trim();
      if (!raw) return null;
      if (!this.selectedCountry) return raw;
      const dial = (this.selectedCountry?.dial_code || "").replace(/\D/g, "");
      const num = normalizeDigits(raw);
      const full = num.startsWith(dial) ? num : dial + num;
      return "+" + full;
    },

    async sendEmail() {
      const toast = useToast();
      this.isLoading = true;
      this.statusMessage = "";
      this.statusType = "";
      this.submittedOnce = true;

      if (this.honeypot && this.honeypot.trim().length > 0) {
        this.isLoading = false;
        this.statusMessage = this.langue === 'fr' ? 'Requête bloquée.' : 'Request blocked.';
        this.statusType = 'error';
        return;
      }

      if (this.hasErrors) {
        this.touched = { name: true, email: true, phone: true, company: true, message: true };
        this.isLoading = false;
        this.statusMessage = this.langue === 'fr' ? 'Veuillez corriger les erreurs du formulaire.' : 'Please fix the errors in the form.';
        this.statusType = 'error';
        return;
      }

      try {
        const payload = {
          name: (this.formData.name || "").trim(),
          email: (this.formData.email || "").trim(),
          phone: this.composePhone(),
          company: undefined,
          subject: (this.formData.company || "").trim(),
          message: (this.formData.message || "").trim(),
          langue: this.langue || "fr",
          meta: { locale: this.langue || "fr" },
        };
        const { data } = await axios.post(`${process.env.VUE_APP_API_BASE}/api/contact/messages`, payload);
        if (data?.success || data?.ok) {
          toast.success(this.labelsMap.submit || "Message envoyé !");
          this.statusMessage = this.labelsMap.submit || "Message envoyé !";
          this.statusType = "success";
          this.formData = { name: "", email: "", phone: "", company: "", message: "" };
          this.touched = { name: false, email: false, phone: false, company: false, message: false };
          this.honeypot = "";
          this.submittedOnce = false;
        } else {
          throw new Error("Failed to send");
        }
      } catch (e) {
        console.error("Erreur sendEmail:", e);
        this.statusMessage = this.langue === 'fr' ? "Une erreur est survenue. Merci de réessayer." : "An error occurred. Please try again.";
        this.statusType = "error";
      } finally {
        this.isLoading = false;
      }
    },
  },
};
</script>

<style scoped>
/* ===== optional grid ===== */
.bg-grid{
  background-image:
    linear-gradient(to right, rgba(16,24,40,0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(16,24,40,0.06) 1px, transparent 1px);
  background-size: 36px 36px, 36px 36px;
  background-position: center;
}

/* ===== SVG mail repeated pattern ===== */
.bg-mail-pattern{
  --mailOpacity: .08;                      /* override via style binding */
  opacity: var(--mailOpacity);
  filter: saturate(1.08);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 120 120' fill='none' stroke='rgb(30,58,138)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='12' y='16' width='28' height='20' rx='3' ry='3'/%3E%3Cpath d='M12 19l14 11 14-11'/%3E%3Cpath d='M70 18l36 14-20 6-16-20z'/%3E%3Cpath d='M86 38l-4 10'/%3E%3Crect x='14' y='68' width='34' height='24' rx='6' ry='6'/%3E%3Cpath d='M22 92l-4 8 9-6'/%3E%3Cpath d='M83 64c4 0 8 3 9 7-4 3-8 6-11 10-6-3-12-8-16-14 4-3 7-7 10-11 4 1 7 5 8 8z'/%3E%3Ccircle cx='60' cy='60' r='12'/%3E%3Cpath d='M66 60a6 6 0 1 1-3-5'/%3E%3Cpath d='M72 60v4c0 6-4 10-12 10'/%3E%3C/svg%3E");
  background-size: var(--tile, 140px) var(--tile, 140px);
  background-repeat: repeat;
  background-position: center;
}

/* Subtle paper */
.mail-field{
  --mailOpacity: .12;
  opacity: var(--mailOpacity);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 120 120' fill='none' stroke='rgb(30,58,138)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='12' y='16' width='28' height='20' rx='3' ry='3'/%3E%3Cpath d='M12 19l14 11 14-11'/%3E%3Cpath d='M70 18l36 14-20 6-16-20z'/%3E%3Cpath d='M86 38l-4 10'/%3E%3Crect x='14' y='68' width='34' height='24' rx='6' ry='6'/%3E%3Cpath d='M22 92l-4 8 9-6'/%3E%3Cpath d='M83 64c4 0 8 3 9 7-4 3-8 6-11 10-6-3-12-8-16-14 4-3 7-7 10-11 4 1 7 5 8 8z'/%3E%3Ccircle cx='60' cy='60' r='12'/%3E%3Cpath d='M66 60a6 6 0 1 1-3-5'/%3E%3Cpath d='M72 60v4c0 6-4 10-12 10'/%3E%3C/svg%3E");
  background-size: var(--tile, 140px) var(--tile, 140px);
  background-repeat: repeat;
  background-position: center;
  -webkit-mask-image: radial-gradient(120% 120% at 50% 40%, #000 70%, transparent 100%);
          mask-image: radial-gradient(120% 120% at 50% 40%, #000 70%, transparent 100%);
}

/* ===== Random motif base style ===== */
.rand-motif { transition: opacity .3s ease; }

/* ===== Float icons (drift via CSS variables) ===== */
.float-icon{
  position:absolute; display:inline-grid; place-items:center;
  width:48px; height:48px; border-radius:14px;
  color:#1b46ab; background:rgba(46,111,255,.08);
  box-shadow:0 6px 22px rgba(16,24,40,.08), inset 0 1px 0 rgba(255,255,255,.6);
  backdrop-filter:saturate(1.05) blur(.5px);
  --dx: 14px; --dy: -10px;
  --rotStart: 0deg; --rotEnd: 6deg;
  --dur: 22s; --delay: 0s;
  animation: drift var(--dur) ease-in-out infinite alternate;
  animation-delay: var(--delay);
}
.float-icon i{ font-size:18px; opacity:.9 }

@keyframes drift{
  0%   { transform: translate3d(0,0,0) rotate(var(--rotStart)); }
  100% { transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--rotEnd)); }
}

@media (prefers-reduced-motion: reduce){
  .float-icon{ animation: none; }
}

/* Glass button */
.btn-glass{ transition: background-color .25s ease, box-shadow .25s ease, transform .15s ease; background-clip: padding-box; }
.btn-glass::before{ content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; background:linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,.14)); mix-blend-mode:screen; opacity:.9; }
.btn-glass:hover::before{ opacity:1; }
.btn-glass .plane{ transition: transform .7s ease-out, opacity .7s ease-out; transform-origin:center; }
.btn-glass:hover .plane{ animation: planeFlyRight .7s ease-out forwards; }
.btn-glass .plane-trail{ background: radial-gradient(30% 50% at 0% 50%, rgba(59,130,246,.75), rgba(59,130,246,0)); filter: blur(1px); }
.btn-glass:hover .plane-trail{ animation: trailRight .45s ease-out .1s forwards; opacity:1; }
@keyframes planeFlyRight{ 0%{transform:translate(0,0) rotate(0);opacity:1}55%{transform:translate(60%,-30%) rotate(15deg);opacity:1}100%{transform:translate(200%,-60%) rotate(25deg);opacity:0} }
@keyframes trailRight{ 0%{transform:translateX(0);opacity:.9}100%{transform:translateX(120%);opacity:0} }

/* Country select */
.country-select{ min-width:98px; max-width:130px; border-right:0; border-left:0;  }
.country-select:focus{ z-index:2; }

/* Dark mode tweaks */
:root.dark .bg-mail-pattern{ opacity:.06; }
:root.dark .mail-field{ opacity:.08; }
:root.dark .float-icon{ color:#8eb6ff; background:rgba(94,147,255,.08); box-shadow:0 6px 22px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.06); }

.title-fade-band::before{
  content:"";
  position:absolute; left:50%; transform:translateX(-50%);
  top:50%; translate:0 -50%;
  width:min(95%, 48rem);
  height:12rem;
  background:linear-gradient(180deg, rgba(255,255,255,.9), rgba(255,255,255,.75) 90%, rgba(255,255,255,0));
  filter:blur(10px);
  border-radius:20px;
  z-index:0;
}
@media (min-width:640px){
  .title-fade-band::before{ height:6rem; filter:blur(6px); }
}


</style>