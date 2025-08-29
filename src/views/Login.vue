<template>
  <section class="relative min-h-screen overflow-hidden">
    <!-- BACKGROUND: gradient + subtle grid + vignette -->
    <div class="absolute inset-0 -z-10">
      <div class="absolute inset-0 bg-gradient-to-b from-[#eef3ff] via-white to-[#f7f9ff] dark:from-[#0b1220] dark:via-[#0d1526] dark:to-[#0b1220]"></div>
      <div class="absolute inset-0 opacity-[0.06] dark:opacity-[0.08]"
           style="background-image: radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0);
                  background-size: 22px 22px; color:#2f6fff;"></div>
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute -top-24 -right-16 h-72 w-72 rounded-full blur-3xl opacity-30 bg-gradient-to-br from-brand-400/60 to-sky-500/60 dark:opacity-25"></div>
        <div class="absolute -bottom-28 -left-16 h-80 w-80 rounded-full blur-3xl opacity-30 bg-gradient-to-br from-indigo-400/60 to-brand-500/60 dark:opacity-25"></div>
      </div>
      <div class="absolute inset-0 pointer-events-none mix-blend-multiply dark:mix-blend-normal"
           style="box-shadow: inset 0 0 140px rgba(0,0,0,.06)"></div>
    </div>

    <!-- WRAPPER -->
    <div class="relative z-10 max-w-md mx-auto px-6 sm:px-0 py-12 sm:py-16 md:py-24">
      <!-- BRAND / LOGO -->
      <div class="flex items-center justify-center gap-3 mb-8 select-none">
        <div class="relative">
          <img class="w-11 h-11 rounded-xl shadow-lg"
               src="@/assets/img/logo/H&S Conseil-logo-rounded.png" alt="logo" />
          <span class="absolute -inset-1 rounded-[14px] bg-gradient-to-br from-brand-400/20 to-blue-500/20 blur opacity-70"></span>
        </div>
        <div class="text-2xl font-semibold tracking-tight text-ink-900 dark:text-white">
          Portail Admin
        </div>
      </div>

      <!-- CARD -->
      <div
        class="group relative rounded-2xl border border-white/70 bg-white/70 backdrop-blur-xl shadow-[0_18px_60px_-30px_rgba(47,111,255,.45)] dark:bg-white/5 dark:border-white/10"
      >
        <!-- subtle top highlight -->
        <div class="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/10"></div>
        <div class="p-6 sm:p-8">
          <h1 class="text-[22px] sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
            Connectez-vous à votre compte
          </h1>
          <p class="mt-1.5 text-sm text-ink-500 dark:text-ink-300">
            Accès réservé à l’équipe H&amp;S Conseil.
          </p>

          <!-- Global error -->
          <transition name="fade">
            <p v-if="errorMsg"
               class="mt-4 text-sm text-red-600 bg-red-50/90 border border-red-200 rounded-lg px-3 py-2"
               role="alert">
              {{ errorMsg }}
            </p>
          </transition>

          <form class="mt-6 space-y-5" @submit.prevent="login" :aria-busy="loading ? 'true' : 'false'">
            <!-- USERNAME -->
            <div>
              <label class="sr-only" for="username">Nom d’utilisateur</label>
              <div class="relative">
                <i class="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  v-model.trim="username"
                  id="username"
                  type="text"
                  autocomplete="username"
                  :aria-invalid="touched && !username ? 'true' : 'false'"
                  @blur="touched = true"
                  class="peer pl-9 pt-5 pb-2.5 w-full rounded-xl bg-white/70 backdrop-blur
                         text-ink-900 placeholder-transparent
                         border border-ink-200 ring-1 ring-transparent
                         focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400
                         dark:bg-white/10 dark:text-white dark:border-white/10 dark:focus:border-brand-400"
                  placeholder="Nom d’utilisateur"
                  required
                />
                <!-- Floating label -->
                <span
                  class="pointer-events-none absolute left-9 top-1.5 text-xs tracking-wide
                         text-slate-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
                         peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-xs
                         transition-all">
                  Nom d’utilisateur
                </span>
              </div>
            </div>

            <!-- PASSWORD -->
            <div>
              <label class="sr-only" for="password">Mot de passe</label>
              <div class="relative">
                <i class="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  v-model="password"
                  id="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  :aria-invalid="touched && !password ? 'true' : 'false'"
                  @blur="touched = true"
                  @keydown="onPwdKey"
                  class="peer pl-9 pr-11 pt-5 pb-2.5 w-full rounded-xl bg-white/70 backdrop-blur
                         text-ink-900 placeholder-transparent
                         border border-ink-200 ring-1 ring-transparent
                         focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400
                         dark:bg-white/10 dark:text-white dark:border-white/10 dark:focus:border-brand-400"
                  placeholder="Mot de passe"
                  required
                />
                <!-- Floating label -->
                <span
                  class="pointer-events-none absolute left-9 top-1.5 text-xs tracking-wide
                         text-slate-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
                         peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-xs
                         transition-all">
                  Mot de passe
                </span>

                <!-- Toggle password -->
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-md
                         text-slate-500 hover:text-slate-700 hover:bg-slate-100
                         dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 transition"
                >
                  <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
                </button>
              </div>

              <!-- Caps lock hint -->
              <transition name="fade">
                <p v-if="capsLock" class="mt-2 text-xs text-amber-600 flex items-center gap-1">
                  <i class="fa-solid fa-triangle-exclamation"></i>
                  Verr. Maj activé
                </p>
              </transition>
            </div>

            <!-- REMEMBER -->
            <div class="flex items-center justify-between">
              <label class="flex items-center gap-2 select-none">
                <input
                  id="remember"
                  type="checkbox"
                  v-model="remember"
                  class="w-4 h-4 rounded-md border border-ink-300 bg-white/80 focus:ring-2 focus:ring-brand-300
                         dark:bg-white/10 dark:border-white/10"
                />
                <span class="text-sm text-ink-600 dark:text-ink-300">Se souvenir de moi</span>
              </label>
              <span class="text-xs text-slate-400 select-none">&nbsp;</span>
            </div>

            <!-- SUBMIT -->
            <button
              type="submit"
              :disabled="loading || !canSubmit"
              class="relative w-full inline-flex items-center justify-center gap-2
                     text-white font-semibold rounded-xl text-sm px-4 py-3
                     disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-300
                     transition-transform active:scale-[0.99]"
              :class="[
                'bg-[linear-gradient(135deg,#2f6fff_0%,#6aa1ff_45%,#1e40af_100%)]',
                'shadow-[0_10px_30px_-10px_rgba(47,111,255,.6)]'
              ]"
            >
              <!-- sheen -->
              <span
                class="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
                aria-hidden="true"
              >
                <span
                  class="absolute -inset-y-1 -left-1/2 w-1/2 rotate-[20deg] bg-white/30 blur-md
                         group-hover:translate-x-[220%] transition-transform duration-[1200ms] ease-out"
                />
              </span>

              <i v-if="loading" class="fa-solid fa-spinner animate-spin"></i>
              <span v-else>Se connecter</span>
            </button>

            <!-- Small helper -->
            <p class="text-xs text-center text-slate-400">
              Problème de connexion ? Contactez un administrateur.
            </p>
          </form>
        </div>
      </div>

      <!-- FOOTNOTE -->
      <div class="mt-6 text-center text-[11px] text-ink-500 dark:text-ink-300">
        © {{ new Date().getFullYear() }} H&amp;S Conseil — Tous droits réservés.
      </div>
    </div>
  </section>
</template>

<script>
import axios from "axios";

const API_BASE =
  (import.meta.env && import.meta.env.VITE_API_BASE) ||
  process.env.VUE_APP_API_BASE ||
  "";

export default {
  name: "LoginView",
  data() {
    return {
      username: "",
      password: "",
      remember: true,
      loading: false,
      errorMsg: "",
      touched: false,
      showPassword: false,
      capsLock: false,
    };
  },
  computed: {
    canSubmit() {
      return Boolean(this.username && this.password);
    },
  },
  methods: {
    onPwdKey(e) {
      try { this.capsLock = !!e.getModifierState?.("CapsLock"); } catch { this.capsLock = false; }
    },
    async login() {
      if (this.loading) return;
      this.loading = true;
      this.errorMsg = "";
      this.touched = true;

      try {
        const base = String(API_BASE || "").replace(/\/+$/, "");
        const { data } = await axios.post(`${base}/api/login`, {
          username: this.username,
          password: this.password,
        });

        if (!data?.token) throw new Error("Réponse invalide (pas de token)");

        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("auth_user", data.username || this.username);
        axios.defaults.headers.common.Authorization = `Bearer ${data.token}`;

        this.$router.push("/admin");
      } catch (err) {
        console.error("[login] error", err);
        this.errorMsg = "Connexion échouée : vérifiez vos identifiants.";
        // subtle wiggle
        try {
          const el = this.$el.querySelector(".rounded-2xl");
          el?.classList.add("animate-[wiggle_.18s_ease]");
          setTimeout(() => el?.classList.remove("animate-[wiggle_.18s_ease]"), 220);
        } catch {}
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    const tok = localStorage.getItem("auth_token");
    if (tok) axios.defaults.headers.common.Authorization = `Bearer ${tok}`;
  },
};
</script>

<style scoped>
/* fade transition */
.fade-enter-active, .fade-leave-active { transition: opacity .18s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* tiny wiggle on error */
@keyframes wiggle {
  0% { transform: translateX(0); }
  25% { transform: translateX(-2px); }
  50% { transform: translateX(2px); }
  75% { transform: translateX(-1px); }
  100% { transform: translateX(0); }
}
</style>