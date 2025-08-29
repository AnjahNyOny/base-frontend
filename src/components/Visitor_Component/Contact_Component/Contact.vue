<template>
  <section class="py-10 bg-gray-50 sm:py-16 lg:py-24">
    <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
      <!-- Bouton admin -->
      <div class="flex justify-end mb-4" v-if="isEditMode">
        <button
          @click="$emit('edit', editablePayload)"
          class="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition"
        >
          <i class="fas fa-pen text-blue-600"></i>
          <span class="hidden sm:inline">{{ langue === 'fr' ? 'Éditer' : 'Edit' }}</span>
        </button>
      </div>

      <!-- Titre -->
      <div class="max-w-2xl mx-auto text-center">
        <h2 class="text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl">
          {{ labelsMap.title || contactContent.titre || (langue === 'fr' ? 'Contactez-nous' : 'Contact us') }}
        </h2>
      </div>

      <!-- Formulaire -->
      <div class="max-w-5xl mx-auto mt-10 sm:mt-16">
        <div class="overflow-hidden bg-white rounded-2xl shadow-xl ring-1 ring-gray-100">
          <div class="px-5 py-8 sm:p-10 bg-gradient-to-b from-white to-gray-50">
            <h3 class="text-2xl font-semibold text-center text-gray-900">
              {{ labelsMap.subtitle || contactContent.description || (langue === 'fr' ? 'Envoyez-nous un message' : 'Send us a message') }}
            </h3>
            <p class="mt-2 text-center text-ink-500 text-sm">
              {{ typicalReplyText }}
            </p>

            <!-- Message status -->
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

            <!-- Banniere d'erreurs cumulées -->
            <div v-if="showErrorBanner" class="mt-6">
              <div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <ul class="list-disc ml-5 space-y-1">
                  <li v-for="e in errorList" :key="e">{{ e }}</li>
                </ul>
              </div>
            </div>

            <!-- Form -->
            <form @submit.prevent="sendEmail" class="mt-10" novalidate>
              <!-- Honeypot anti-bot (caché aux humains) -->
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
                      class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400
                             border border-gray-200 ring-1 ring-gray-100 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                             hover:border-brand-400 transition"
                    />
                  </div>
                  <p v-if="touched.name && invalid.name" class="mt-1 text-xs text-red-600">
                    {{ errorName }}
                  </p>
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
                      class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400
                             border border-gray-200 ring-1 ring-gray-100 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                             hover:border-brand-400 transition"
                    />
                  </div>
                  <p v-if="touched.email && invalid.email" class="mt-1 text-xs text-red-600">
                    {{ errorEmail }}
                  </p>
                </div>

                <!-- Objet (mapped from company) -->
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
                      class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400
                             border border-gray-200 ring-1 ring-gray-100 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                             hover:border-brand-400 transition"
                    />
                  </div>
                  <p v-if="touched.company && invalid.company" class="mt-1 text-xs text-red-600">
                    {{ errorSubject }}
                  </p>
                </div>

                <!-- Téléphone (facultatif) -->
                <div>
                  <label for="phone" class="block text-sm font-medium text-gray-800">
                    {{ labelsMap.phone_label || (langue === 'fr' ? 'Téléphone (facultatif)' : 'Phone (optional)') }}
                  </label>
                  <div class="flex items-stretch mt-2">
                    <select
                      v-model="selectedCountry"
                      class="country-select block rounded-l-xl border border-gray-200 ring-1 ring-gray-100 bg-gradient-to-br from-white to-gray-50 px-3 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-brand-400 transition"
                      style="min-width: 98px; max-width: 130px;"
                      title="Indicatif pays"
                    >
                      <option v-for="country in countries" :key="country.code" :value="country">
                        {{ country.flag }} {{ country.dial_code }}
                      </option>
                    </select>

                    <span class="flex items-center px-3 pointer-events-none text-brand-600 border-t border-b border-gray-200 bg-gradient-to-br from-white to-gray-50">
                      <i class="fas fa-phone"></i>
                    </span>

                    <input
                      v-model.trim="formData.phone"
                      type="tel"
                      id="phone"
                      :placeholder="labelsMap.phone || phonePlaceholder"
                      @blur="touched.phone = true"
                      :aria-invalid="touched.phone && invalid.phone ? 'true' : 'false'"
                      autocomplete="tel"
                      class="block w-full px-4 py-3 rounded-r-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400
                             border border-gray-200 ring-1 ring-gray-100 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                             hover:border-brand-400 transition"
                      style="border-left: 0;"
                    />
                  </div>
                  <p v-if="touched.phone && invalid.phone" class="mt-1 text-xs text-red-600">
                    {{ errorPhone }}
                  </p>
                  <p class="mt-1 text-xs text-ink-400" v-else>
                    {{ phoneHelp }}
                  </p>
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
                      class="block w-full pl-10 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 text-gray-900 placeholder-gray-400
                             border border-gray-200 ring-1 ring-gray-100 shadow-sm resize-y
                             focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                             hover:border-brand-400 transition"
                    ></textarea>
                  </div>
                  <p v-if="touched.message && invalid.message" class="mt-1 text-xs text-red-600">
                    {{ errorMessage }}
                  </p>
                  <p class="mt-2 text-xs text-ink-400 text-right">{{ noSpamText }}</p>
                </div>

                <!-- Submit -->
                <div class="sm:col-span-2">
                  <div class="flex justify-center">
                    <button
                      type="submit"
                      :disabled="isLoading || hasErrors"
                      class="btn-glass group relative inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold
                               text-brand-600 rounded-full border border-brand-300 border-opacity-50 bg-white/10 backdrop-blur-md
                               shadow-soft hover:bg-white/20 active:scale-[0.98]
                               disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300
                               whitespace-nowrap overflow-visible"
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
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import { mapState } from "vuex";

/* Helpers validation (miroir Zod côté back) */
const emailRegexStrict =
  // RFC5322 simplifié : "x@y.tld" avec tld >= 2
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function isEmail(s) {
  return emailRegexStrict.test(String(s || "").trim());
}
function normalizeDigits(s) {
  return String(s || "").replace(/\D/g, "");
}

export default {
  name: "ContactSection",
  props: {
    isEditMode: { type: Boolean, default: false },
  },
  data() {
    return {
      isLoading: false,
      statusMessage: "",
      statusType: "",
      submittedOnce: false, // ← affiche la bannière d’erreurs uniquement après 1er submit

      contactContent: { mainId: null, titre: "", description: "" },
      labelsMap: {},

      // NOTE: "company" = sujet
      formData: { name: "", email: "", phone: "", company: "", message: "" },
      touched:   { name: false, email: false, phone: false, company: false, message: false },

      // honeypot anti-bot (champ caché côté template)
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
        { name: "Madagascar", dial_code: "+261", code: "MG", flag: "🇲🇬" },
        { name: "Maroc", dial_code: "+212", code: "MA", flag: "🇲🇦" },
        { name: "Mexique", dial_code: "+52", code: "MX", flag: "🇲🇽" },
        { name: "Pays-Bas", dial_code: "+31", code: "NL", flag: "🇳🇱" },
        { name: "Portugal", dial_code: "+351", code: "PT", flag: "🇵🇹" },
        { name: "Royaume-Uni", dial_code: "+44", code: "GB", flag: "🇬🇧" },
        { name: "Suisse", dial_code: "+41", code: "CH", flag: "🇨🇭" },
        { name: "Turquie", dial_code: "+90", code: "TR", flag: "🇹🇷" }
      ],
    };
  },
  created() {
    this.countries.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
    this.selectedCountry = this.countries.find(c => c.code === "CA") || this.countries[0] || null;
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
      return this.langue === 'fr'
        ? 'Nous répondons généralement sous 1 à 2 jours ouvrables.'
        : 'We typically reply within 1–2 business days.';
    },
    noSpamText() {
      if (this.labelsMap.privacy_hint) return this.labelsMap.privacy_hint;
      return this.langue === 'fr'
        ? 'Pas de spam. Nous utiliserons vos informations uniquement pour vous répondre.'
        : 'No spam. We’ll use your info only to reply.';
    },

    /* === Validation stricte (miroir Zod) === */
    invalid() {
      const nameBad     = !(this.formData.name || "").trim();
      const emailBad    = !isEmail(this.formData.email);
      const subjectBad  = !(this.formData.company || "").trim();
      // Téléphone facultatif : si vide -> OK ; si présent -> 7+ chiffres après normalisation
      const digits      = normalizeDigits(this.formData.phone);
      const phoneBad    = this.formData.phone ? digits.length < 7 : false;
      const messageBad  = !(this.formData.message || "").trim();

      return { name: nameBad, email: emailBad, company: subjectBad, phone: phoneBad, message: messageBad };
    },
    hasErrors() {
      const v = this.invalid;
      return v.name || v.email || v.company || v.phone || v.message;
    },
    showErrorBanner() {
      // N’afficher la bannière qu’après tentative de submit
      return this.submittedOnce && this.hasErrors;
    },
    errorList() {
      const arr = [];
      if (this.invalid.name)     arr.push(this.errorName);
      if (this.invalid.email)    arr.push(this.errorEmail);
      if (this.invalid.company)  arr.push(this.errorSubject);
      if (this.invalid.phone)    arr.push(this.errorPhone);
      if (this.invalid.message)  arr.push(this.errorMessage);
      return arr;
    },

    /* Textes erreurs */
    errorName()     { return this.langue === 'fr' ? 'Le nom est requis.'      : 'Name is required.'; },
    errorEmail()    { return this.langue === 'fr' ? 'Email invalide.'         : 'Invalid email.'; },
    errorSubject()  { return this.langue === 'fr' ? 'Le sujet est requis.'    : 'Subject is required.'; },
    errorPhone()    { return this.langue === 'fr' ? 'Numéro de téléphone invalide.' : 'Invalid phone number.'; },
    errorMessage()  { return this.langue === 'fr' ? 'Le message est requis.'  : 'Message is required.'; },

    phonePlaceholder() {
      if (!this.selectedCountry) return this.labelsMap.phone || "Votre numéro de téléphone";
      const ex = {
        FR: "6 12 34 56 78",
        CA: "514 123 4567",
        US: "415 123 4567",
        MA: "6123-45678",
        SN: "77 123 45 67",
        CI: "01 23 45 6789",
        CM: "6 70 12 34 56",
        TN: "21 234 567",
        DZ: "551 23 45 67",
        BE: "470 12 34 56",
      };
      const base = this.langue === "fr" ? "Ex: " : "e.g. ";
      const code = ex[this.selectedCountry.code] || "";
      return (this.labelsMap.phone || `${base}${code} (${this.selectedCountry.dial_code})`);
    },
    phoneHelp() {
      if (this.labelsMap.phone_help) return this.labelsMap.phone_help;
      return this.langue === "fr"
        ? "Incluez l’indicatif du pays. Ex: +33 6 12 34 56 78"
        : "Include the country code. E.g. +33 6 12 34 56 78";
    },
  },
  mounted() {
    this.fetchContactContent();
  },
  watch: {
    langue() { this.fetchContactContent(); },
  },
  methods: {
    async fetchContactContent() {
      try {
        const { data } = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/contactClient-content`,
          { params: { langue: this.langue } }
        );
        this.contactContent.mainId     = data.mainId || null;
        this.contactContent.titre      = data.titre || "";
        this.contactContent.description= data.description || "";

        const map = {};
        (data.labels || []).forEach((l) => {
          const key = (l.titre || "").toLowerCase().trim();
          if (key) map[key] = l.description || "";
        });
        this.labelsMap = map;
      } catch (e) {
        console.error("Erreur fetchContactContent:", e);
      }
    },
    composePhone() {
      const raw = (this.formData.phone || "").trim();
      if (!raw) return null; // ← facultatif : on n’envoie pas si vide
      if (!this.selectedCountry) return raw;

      const dial = (this.selectedCountry?.dial_code || "").replace(/\D/g, "");
      const num  = normalizeDigits(raw);
      let full = num;
      if (!num.startsWith(dial)) full = dial + num;
      return "+" + full;
    },
    async sendEmail() {
      const toast = useToast();
      this.isLoading = true;
      this.statusMessage = "";
      this.statusType = "";
      this.submittedOnce = true; // ← déclenche l’affichage de la bannière si erreurs

      // honeypot (si rempli → probable bot)
      if (this.honeypot && this.honeypot.trim().length > 0) {
        this.isLoading = false;
        this.statusMessage = this.langue === 'fr' ? 'Requête bloquée.' : 'Request blocked.';
        this.statusType = 'error';
        return;
      }

      if (this.hasErrors) {
        // dévoile les erreurs champ par champ après 1er submit
        this.touched = { name: true, email: true, phone: true, company: true, message: true };
        this.isLoading = false;
        this.statusMessage = this.langue === 'fr'
          ? 'Veuillez corriger les erreurs du formulaire.'
          : 'Please fix the errors in the form.';
        this.statusType = 'error';
        return;
      }

      try {
        const payload = {
          name:    (this.formData.name || "").trim(),
          email:   (this.formData.email || "").trim(),
          phone:   this.composePhone(),                  // peut être null
          company: undefined,                            // on n’envoie pas "company"
          subject: (this.formData.company || "").trim(), // sujet réel
          message: (this.formData.message || "").trim(),
          langue:  this.langue || "fr",
          meta:    { locale: this.langue || "fr" },
        };

        const { data } = await axios.post(
          `${process.env.VUE_APP_API_BASE}/api/contact/messages`,
          payload
        );

        if (data?.success || data?.ok) {
          toast.success(this.labelsMap.submit || "Message envoyé !");
          this.statusMessage = this.labelsMap.submit || "Message envoyé !";
          this.statusType = "success";
          this.formData = { name: "", email: "", phone: "", company: "", message: "" };
          this.touched  = { name: false, email: false, phone: false, company: false, message: false };
          this.honeypot = "";
          this.submittedOnce = false; // reset pour masquer la bannière tant qu’aucun nouvel essai
        } else {
          throw new Error("Failed to send");
        }
      } catch (e) {
        console.error("Erreur sendEmail:", e);
        this.statusMessage = this.langue === 'fr'
          ? "Une erreur est survenue. Merci de réessayer."
          : "An error occurred. Please try again.";
        this.statusType = "error";
      } finally {
        this.isLoading = false;
      }
    },
  },
};
</script>

<style scoped>
/* Effet vitre (glassy) */
.btn-glass {
  transition: background-color .25s ease, box-shadow .25s ease, transform .15s ease;
  background-clip: padding-box;
}
.btn-glass::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 255, 255, .5), rgba(255, 255, 255, .14));
  mix-blend-mode: screen;
  opacity: .9;
}
.btn-glass:hover::before { opacity: 1; }
/* Avion qui s'envole à droite */
.btn-glass .plane { transition: transform .7s ease-out, opacity .7s ease-out; transform-origin: center; }
.btn-glass:hover .plane { animation: planeFlyRight .7s ease-out forwards; }
/* Traînée lumineuse */
.btn-glass .plane-trail {
  background: radial-gradient(30% 50% at 0% 50%, rgba(59, 130, 246, .75), rgba(59, 130, 246, 0));
  filter: blur(1px);
}
.btn-glass:hover .plane-trail { animation: trailRight .45s ease-out .1s forwards; opacity: 1; }

@keyframes planeFlyRight {
  0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
  55% { transform: translate(60%, -30%) rotate(15deg); opacity: 1; }
  100% { transform: translate(200%, -60%) rotate(25deg); opacity: 0; }
}
@keyframes trailRight { 0% { transform: translateX(0); opacity: .9; } 100% { transform: translateX(120%); opacity: 0; } }

.country-select { min-width: 98px; max-width: 130px; border-right: 0; border-radius: 0.75rem 0 0 0.75rem !important; }
.country-select:focus { z-index: 2; }
</style>