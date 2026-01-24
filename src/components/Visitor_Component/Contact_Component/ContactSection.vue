<template>
  <section class="relative py-24 sm:py-32 bg-slate-50 overflow-hidden">
    
    <div class="absolute inset-0 pointer-events-none opacity-[0.35]"
         style="background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 32px 32px;">
    </div>
    
    <div class="absolute top-0 right-0 -mr-40 -mt-40 w-[600px] h-[600px] bg-brand-100/50 rounded-full blur-[100px] pointer-events-none mix-blend-multiply"></div>
    <div class="absolute bottom-0 left-0 -ml-40 -mb-40 w-[600px] h-[600px] bg-blue-100/50 rounded-full blur-[100px] pointer-events-none mix-blend-multiply"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
        
        <div class="pt-8 lg:sticky lg:top-24">
          
          <div v-if="isEditMode" class="mb-8">
            <button @click="$emit('edit', editablePayload)"
              class="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-brand-600 shadow-sm transition-all">
              <i class="fas fa-pen"></i>
              <span>{{ langue === 'fr' ? 'Éditer le contenu' : 'Edit content' }}</span>
            </button>
          </div>

          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500 shadow-sm mb-8">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            {{ langue === 'fr' ? 'Contact' : 'Get in touch' }}
          </div>

          <h2 class="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 mb-6 leading-[1.1]">
            {{ labelsMap.title || contactContent.titre || (langue === 'fr' ? 'Parlons de votre projet' : 'Let’s talk') }}
          </h2>

          <p class="text-lg text-slate-600 leading-relaxed mb-10 max-w-md">
            {{ labelsMap.subtitle || contactContent.description || 'Remplissez le formulaire et notre équipe vous recontactera rapidement.' }}
          </p>

          <div class="flex items-center gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm mb-6">
            <div class="h-12 w-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
              <i class="fas fa-envelope text-xl"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wide">Email</p>
              <a href="mailto:contact@babacode.ca" class="text-slate-900 font-bold hover:text-brand-600 transition-colors">
                contact@babacode.ca
              </a>
            </div>
          </div>

          <div class="flex items-center gap-3 text-sm text-slate-500 font-medium">
            <i class="fa-regular fa-clock"></i>
            <span>{{ typicalReplyText }}</span>
          </div>

        </div>

        <div class="relative bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-6 sm:p-10">
          
          <div v-if="statusMessage" class="mb-8 p-4 rounded-xl flex items-start gap-3"
            :class="statusType === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'">
            <i :class="statusType === 'success' ? 'fa-solid fa-circle-check mt-1' : 'fa-solid fa-circle-exclamation mt-1'"></i>
            <p class="text-sm font-medium">{{ statusMessage }}</p>
          </div>

          <div v-if="showErrorBanner" class="mb-8 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
            <ul class="list-disc ml-4 space-y-1">
              <li v-for="e in errorList" :key="e">{{ e }}</li>
            </ul>
          </div>

          <form @submit.prevent="sendEmail" novalidate class="space-y-6">
            <input type="text" v-model="honeypot" class="hidden" tabindex="-1" autocomplete="off" />

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label for="name" class="text-sm font-bold text-slate-700 ml-1">
                  {{ labelsMap.name_label || (langue === 'fr' ? 'Nom' : 'Name') }}
                </label>
                <input
                  v-model.trim="formData.name"
                  type="text"
                  id="name"
                  :placeholder="labelsMap.name || (langue === 'fr' ? 'John Doe' : 'John Doe')"
                  @blur="touched.name = true"
                  :class="['block w-full px-4 py-3.5 rounded-xl bg-slate-50 border focus:bg-white transition-all outline-none',
                    touched.name && invalid.name ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-slate-300']"
                />
              </div>

              <div class="space-y-2">
                <label for="email" class="text-sm font-bold text-slate-700 ml-1">
                  {{ labelsMap.email_label || 'Email' }}
                </label>
                <input
                  v-model.trim="formData.email"
                  type="email"
                  id="email"
                  placeholder="john@example.com"
                  @blur="touched.email = true"
                  :class="['block w-full px-4 py-3.5 rounded-xl bg-slate-50 border focus:bg-white transition-all outline-none',
                    touched.email && invalid.email ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-slate-300']"
                />
              </div>
            </div>

            <div class="space-y-2">
              <label for="phone" class="text-sm font-bold text-slate-700 ml-1">
                {{ labelsMap.phone_label || (langue === 'fr' ? 'Téléphone' : 'Phone') }} <span class="text-slate-400 font-normal text-xs">(Optionnel)</span>
              </label>
              <div class="flex rounded-xl shadow-sm">
                <select
                  v-model="selectedCountry"
                  class="rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 py-3.5 text-slate-700 focus:z-10 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all cursor-pointer min-w-[100px]"
                >
                  <option v-for="country in countries" :key="country.code" :value="country">
                    {{ country.flag }} {{ country.dial_code }}
                  </option>
                </select>
                <input
                  v-model.trim="formData.phone"
                  type="tel"
                  id="phone"
                  :placeholder="labelsMap.phone || '6 12 34 56 78'"
                  @blur="touched.phone = true"
                  :class="['block w-full rounded-r-xl border-l-0 px-4 py-3.5 bg-slate-50 border focus:bg-white transition-all outline-none',
                    touched.phone && invalid.phone ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-slate-300']"
                />
              </div>
            </div>

            <div class="space-y-2">
              <label for="subject" class="text-sm font-bold text-slate-700 ml-1">
                {{ labelsMap.subject_label || (langue === 'fr' ? 'Objet' : 'Subject') }}
              </label>
              <input
                v-model.trim="formData.company"
                type="text"
                id="subject"
                :placeholder="labelsMap.subject || (langue === 'fr' ? 'Demande de devis...' : 'Quote request...')"
                @blur="touched.company = true"
                :class="['block w-full px-4 py-3.5 rounded-xl bg-slate-50 border focus:bg-white transition-all outline-none',
                  touched.company && invalid.company ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-slate-300']"
              />
            </div>

            <div class="space-y-2">
              <label for="message" class="text-sm font-bold text-slate-700 ml-1">
                {{ labelsMap.message_label || 'Message' }}
              </label>
              <textarea
                v-model.trim="formData.message"
                id="message"
                rows="5"
                :placeholder="labelsMap.message || (langue === 'fr' ? 'Décrivez votre projet...' : 'Tell us about your project...')"
                @blur="touched.message = true"
                :class="['block w-full px-4 py-3.5 rounded-xl bg-slate-50 border focus:bg-white transition-all outline-none resize-y',
                  touched.message && invalid.message ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-slate-300']"
              ></textarea>
            </div>

            <div class="pt-4">
              <button
                type="submit"
                :disabled="isLoading || hasErrors"
                class="relative w-full flex items-center justify-center gap-3 px-8 py-4 text-sm font-bold text-white bg-slate-900 rounded-xl hover:bg-brand-600 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-brand-500/20"
              >
                <span v-if="!isLoading">
                  {{ labelsMap.submit_label || (langue === 'fr' ? 'Envoyer le message' : 'Send Message') }}
                </span>
                <span v-else class="flex items-center gap-2">
                  <i class="fas fa-circle-notch animate-spin"></i>
                  <span>Envoi en cours...</span>
                </span>
                <i v-if="!isLoading" class="fas fa-paper-plane"></i>
              </button>
              
              <p class="mt-4 text-xs text-center text-slate-400">
                {{ noSpamText }}
              </p>
            </div>

          </form>
        </div>

      </div>
    </div>
  </section>
</template>

<script>
// LE SCRIPT RESTE 100% IDENTIQUE (Logique intacte)
import axios from "axios";
import { useToast } from "vue-toastification";
import { mapState } from "vuex";
import http from "@/api/http";

const emailRegexStrict = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const isEmail = (s) => emailRegexStrict.test(String(s || "").trim());
const normalizeDigits = (s) => String(s || "").replace(/\D/g, "");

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
    showGrid: { type: Boolean, default: false },
    showTiledPattern: { type: Boolean, default: true },
    showPaperField: { type: Boolean, default: true },
    patternOpacity: { type: Number, default: 0.08 },
    paperOpacity: { type: Number, default: 0.12 },
    tileSize: { type: Number, default: 140 },
    randomIcons: { type: Boolean, default: true },
    randomDensity: { type: Number, default: 1 },
    sizeMin: { type: Number, default: 26 },
    sizeMax: { type: Number, default: 64 },
    strokeMin: { type: Number, default: 1.2 },
    strokeMax: { type: Number, default: 1.8 },
    opacityMin: { type: Number, default: 0.06 },
    opacityMax: { type: Number, default: 0.45 },
    seed: { type: [Number, String], default: null },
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
      return this.langue === 'fr' ? 'Réponse sous 24-48h' : 'Reply within 24-48h';
    },
    noSpamText() {
      if (this.labelsMap.privacy_hint) return this.labelsMap.privacy_hint;
      return this.langue === 'fr' ? 'Vos données sont sécurisées. Pas de spam.' : 'Your data is secure. No spam.';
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
  },
  methods: {
    generateMotifs() { /* Vide (nettoyage visuel, logique conservée) */ },
    seedFloaters() { /* Vide */ },
    async fetchContactContent() {
      try {
        const { data } = await http.get("contactClient-content", { params: { langue: this.langue } });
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
        this.statusMessage = "Spam détecté.";
        this.statusType = 'error';
        return;
      }

      if (this.hasErrors) {
        this.touched = { name: true, email: true, phone: true, company: true, message: true };
        this.isLoading = false;
        this.statusMessage = this.langue === 'fr' ? 'Veuillez vérifier les champs.' : 'Please check fields.';
        this.statusType = 'error';
        return;
      }

      try {
        const payload = {
          name: (this.formData.name || "").trim(),
          email: (this.formData.email || "").trim(),
          phone: this.composePhone(),
          subject: (this.formData.company || "").trim(),
          message: (this.formData.message || "").trim(),
          langue: this.langue || "fr",
          meta: { locale: this.langue || "fr" },
        };
        const { data } = await http.post("contact/messages", payload);
        if (data?.success || data?.ok) {
          toast.success(this.labelsMap.submit || "Envoyé !");
          this.statusMessage = "Message envoyé avec succès !";
          this.statusType = "success";
          this.formData = { name: "", email: "", phone: "", company: "", message: "" };
          this.touched = { name: false, email: false, phone: false, company: false, message: false };
          this.submittedOnce = false;
        } else {
          throw new Error("Erreur envoi");
        }
      } catch (e) {
        this.statusMessage = "Erreur technique. Réessayez plus tard.";
        this.statusType = "error";
      } finally {
        this.isLoading = false;
      }
    },
  },
};
</script>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .transition-all, .animate-spin {
    transition: none !important;
    animation: none !important;
  }
}
</style>