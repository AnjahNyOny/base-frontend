<template>
  <transition name="fade">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center px-4" aria-modal="true" role="dialog">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close"></div>

      <!-- Card -->
      <div class="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-pop-in" @keydown.esc="close">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">{{ t.modalTitle }}</h2>
            <p class="text-sm text-gray-500">{{ t.modalSubtitle }}</p>
          </div>
          <button
            @click="close"
            class="p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            :aria-label="t.close"
          >
            <i class="fas fa-xmark text-gray-500"></i>
          </button>
        </div>

        <!-- Body / Form -->
        <form @submit.prevent="handleSubmit" class="px-6 py-5 space-y-4">
          <!-- Nom -->
          <div>
            <label for="nom" class="block text-sm font-medium text-gray-700">{{ t.fields.name.label }}</label>
            <input
              id="nom"
              ref="nomInput"
              v-model.trim="newTemoignage.nom"
              type="text"
              autocomplete="name"
              required
              @blur="touched.nom = true"
              :placeholder="t.fields.name.placeholder"
              :class="[
                'mt-1 w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition',
                invalid.nom ? 'border-red-300 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-600'
              ]"
            />
            <p v-if="invalid.nom && touched.nom" class="mt-1 text-xs text-red-600">{{ t.errors.name }}</p>
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">{{ t.fields.email.label }}</label>
            <input
              id="email"
              v-model.trim="newTemoignage.email"
              type="email"
              autocomplete="email"
              required
              @blur="touched.email = true"
              :placeholder="t.fields.email.placeholder"
              :class="[
                'mt-1 w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition',
                invalid.email ? 'border-red-300 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-600'
              ]"
            />
            <p v-if="invalid.email && touched.email" class="mt-1 text-xs text-red-600">{{ t.errors.email }}</p>
          </div>

          <!-- Message -->
          <div>
            <div class="flex items-center justify-between">
              <label for="message" class="block text-sm font-medium text-gray-700">{{ t.fields.message.label }}</label>
              <span class="text-xs text-gray-500">{{ messageCount }}/{{ maxMessage }}</span>
            </div>
            <textarea
              id="message"
              v-model.trim="newTemoignage.message"
              rows="4"
              :maxlength="maxMessage"
              required
              @input="autoGrow"
              @blur="touched.message = true"
              :placeholder="t.fields.message.placeholder"
              :class="[
                'mt-1 w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition resize-none',
                invalid.message ? 'border-red-300 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-600'
              ]"
            ></textarea>
            <p v-if="invalid.message && touched.message" class="mt-1 text-xs text-red-600">{{ t.errors.message }}</p>
          </div>

          <!-- Footer actions -->
          <div class="pt-2 flex items-center justify-end gap-3">
            <button type="button" @click="close" class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition">
              {{ t.cancel }}
            </button>

            <button
              type="submit"
              :disabled="submitting || hasErrors"
              class="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium
                     text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition-all"
            >
              <span v-if="!submitting" class="flex items-center gap-2">
                <i class="fas fa-paper-plane"></i>
                {{ t.send }}
              </span>
              <span v-else class="inline-flex items-center gap-2">
                <i class="fas fa-spinner animate-spin"></i> {{ t.sending }}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </transition>
</template>

<script>
import axios from "axios";

const I18N = {
  fr: {
    modalTitle: "Laisser un témoignage",
    modalSubtitle: "Votre avis pourra être publié après modération.",
    close: "Fermer",
    cancel: "Annuler",
    send: "Envoyer",
    sending: "Envoi…",
    success: "Votre témoignage a été soumis avec succès !",
    errors: {
      name: "Le nom est requis.",
      email: "Email invalide.",
      message: "Le message est requis.",
    },
    fields: {
      name: { label: "Nom", placeholder: "Ex : Marie Dupont" },
      email: { label: "Email", placeholder: "vous@exemple.com" },
      message: { label: "Message", placeholder: "Partagez votre expérience..." },
    },
  },
  en: {
    modalTitle: "Leave a testimonial",
    modalSubtitle: "Your review may be published after moderation.",
    close: "Close",
    cancel: "Cancel",
    send: "Send",
    sending: "Sending…",
    success: "Your testimonial has been submitted successfully!",
    errors: {
      name: "Name is required.",
      email: "Invalid email address.",
      message: "Message is required.",
    },
    fields: {
      name: { label: "Name", placeholder: "e.g., Mary Johnson" },
      email: { label: "Email", placeholder: "you@example.com" },
      message: { label: "Message", placeholder: "Share your experience..." },
    },
  },
};

export default {
  name: "AddTemoignage",
  props: {
    langue: { type: String, default: "fr" }, // 'fr' | 'en'
  },
  data() {
    return {
      isOpen: false,
      submitting: false,
      maxMessage: 500,
      touched: { nom: false, email: false, message: false },
      newTemoignage: { nom: "", email: "", message: "" },
    };
  },
  computed: {
    t() {
      return I18N[this.langue === "en" ? "en" : "fr"];
    },
    messageCount() {
      return (this.newTemoignage.message || "").length;
    },
    invalid() {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newTemoignage.email || "");
      return {
        nom: !this.newTemoignage.nom,
        email: !emailOk,
        message: !this.newTemoignage.message,
      };
    },
    hasErrors() {
      const v = this.invalid;
      return v.nom || v.email || v.message;
    },
  },
  methods: {
    open() {
      this.isOpen = true;
      this.$nextTick(() => this.$refs.nomInput?.focus());
    },
    close() {
      this.isOpen = false;
      this.touched = { nom: false, email: false, message: false };
    },
    autoGrow(e) {
      const el = e?.target;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    },
    async handleSubmit() {
      this.touched = { nom: true, email: true, message: true };
      if (this.hasErrors) return;

      try {
        this.submitting = true;
        await axios.post(`${process.env.VUE_APP_API_BASE}/api/temoignages`, this.newTemoignage);
        this.$emit("submitted");
        this.newTemoignage = { nom: "", email: "", message: "" };
        this.close();
      } catch (e) {
        console.error(e);
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style scoped>
/* Fade du modal */
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Pop-in card */
@keyframes popIn {
  0% { transform: translateY(6px) scale(.98); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
.animate-pop-in { animation: popIn .18s ease-out; }
</style>