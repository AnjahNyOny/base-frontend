<template>
  <div class="fixed inset-0 z-[999] flex items-center justify-center">
    <!-- Backdrop -->
    <div
      class="absolute inset-0 bg-[rgba(15,23,42,.55)] backdrop-blur-sm"
      aria-hidden="true"
      @click="$emit('close')"
    />

    <!-- Shell -->
    <div
      ref="dialog"
      class="relative w-[min(1100px,94vw)]
             max-h-[calc(100svh-4rem)] sm:max-h-[calc(100vh-6rem)]
             bg-white/90 backdrop-blur-xl rounded-3xl border border-white/60
             shadow-[0_20px_80px_rgba(17,24,39,.28)] overflow-hidden
             overscroll-contain flex flex-col"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="'footer-edit-title'"
      tabindex="-1"
      @keydown.esc.stop.prevent="$emit('close')"
    >
      <!-- Topbar -->
      <div class="relative px-6 sm:px-8 pt-6 pb-4 border-b bg-gradient-to-b from-white/70 to-white/40">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white shadow ring-1 ring-brand-400/40">
              <i class="fas fa-shapes"></i>
            </span>
            <div>
              <h2 id="footer-edit-title" class="text-xl sm:text-2xl font-semibold text-slate-900">
                Éditer le pied de page
              </h2>
              <p class="text-xs text-slate-500">
                Langue : <strong>{{ langue.toUpperCase() }}</strong>
              </p>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            v-for="t in tabs"
            :key="t.key"
            @click="switchTab(t.key)"
            class="h-9 px-4 rounded-full text-sm font-medium transition-all border"
            :class="tab === t.key
              ? 'bg-white text-slate-900 border-slate-200 shadow-sm'
              : 'bg-slate-50/70 text-slate-600 hover:bg-slate-100 border-slate-200'"
          >
            <i :class="t.icon" class="mr-2 text-[12px]" />
            {{ t.label }}
            <span
              v-if="counter[t.key]"
              class="ml-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full text-[11px] px-1"
              :class="tab === t.key ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-700'"
            >
              {{ counter[t.key] }}
            </span>
          </button>
        </div>
      </div>

      <!-- Body -->
      <div
        class="px-6 sm:px-8 py-6 overflow-y-auto modal-body
               max-h-[calc(100svh-12rem)] sm:max-h-[calc(100vh-14rem)]
               min-h-0 flex-1"
        :key="'body-'+tab"
      >
        <!-- MAIN -->
        <section v-if="tab === 'main'" class="grid gap-6">
          <div class="group rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-50/60 border-b">Titre</div>
            <div class="p-5">
              <div class="relative">
                <i class="fas fa-heading absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                <input
                  v-model="mainForm.titre"
                  @input="markMainDirty"
                  type="text"
                  name="main-title"
                  autocomplete="off"
                  placeholder="Ex: H&S Conseil"
                  class="w-full pl-9 pr-3 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                />
              </div>
            </div>
          </div>

          <div class="group rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-50/60 border-b">Description</div>
            <div class="p-5">
              <div class="relative">
                <i class="fas fa-align-left absolute left-3 top-3 text-brand-500/80"></i>
                <textarea
                  v-model="mainForm.description"
                  @input="markMainDirty"
                  rows="4"
                  name="main-desc"
                  autocomplete="off"
                  placeholder="Ex: Votre partenaire de confiance en transformation digitale."
                  class="w-full pl-9 pr-3 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 resize-y"
                ></textarea>
              </div>
            </div>
          </div>
        </section>

        <!-- NOTE -->
        <section v-else-if="tab === 'note'" class="grid gap-6">
          <div class="group rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-50/60 border-b">Texte de note</div>
            <div class="p-5">
              <input
                v-model="noteForm.description"
                @input="markNoteDirty"
                type="text"
                name="note-text"
                autocomplete="off"
                placeholder="© 2025 H&S Conseil. Tous droits réservés."
                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
              <p class="mt-2 text-xs text-slate-500">Laisse vide pour utiliser le texte par défaut côté frontend.</p>
            </div>
          </div>
        </section>

        <!-- LIST + FORM (links / socials / contact) -->
        <section v-else class="grid md:grid-cols-2 gap-6" :key="'section-'+tab">
          <!-- LIST -->
          <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="flex items-center justify-between px-5 py-3 bg-slate-50/60 border-b">
              <div class="text-sm font-semibold text-slate-700">
                {{ currentScopeTitle }}
              </div>
              <div class="flex items-center gap-2">
                <button
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
                  @click="fetchAll"
                >
                  <i class="fas fa-rotate-right"></i> Rafraîchir
                </button>
                <button
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow"
                  @click="addRow(tab)"
                >
                  <i class="fas fa-plus"></i> Ajouter
                </button>
              </div>
            </div>

            <ul class="divide-y">
              <li
                v-for="r in currentList"
                :key="r._key"
                class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span
                      v-if="r.id"
                      class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 text-xs"
                      >{{ r.id }}</span
                    >
                    <span
                      v-else
                      class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-100 text-brand-700 text-xs"
                      >N</span
                    >
                    <div class="truncate font-medium text-slate-900">{{ r.titre || '—' }}</div>
                    <span
                      v-if="r._dirty"
                      class="ml-1 inline-flex items-center rounded-full bg-amber-100 text-amber-700 text-[11px] px-2 py-[2px]"
                      >modifié</span
                    >
                    <span
                      v-if="r._isNew"
                      class="ml-1 inline-flex items-center rounded-full bg-emerald-100 text-emerald-700 text-[11px] px-2 py-[2px]"
                      >nouveau</span
                    >
                    <span
                      v-if="r._deleted"
                      class="ml-1 inline-flex items-center rounded-full bg-rose-100 text-rose-700 text-[11px] px-2 py-[2px]"
                      >supprimé</span
                    >
                  </div>
                  <div class="text-xs text-slate-500 truncate">{{ r.description || '—' }}</div>
                </div>

                <div class="shrink-0 flex items-center gap-2">
                  <button
                    class="p-2 rounded-full hover:bg-brand-50 text-brand-600"
                    @click="startEdit(tab, r)"
                    title="Éditer"
                  >
                    <i class="fas fa-pen"></i>
                  </button>
                  <button
                    class="p-2 rounded-full hover:bg-rose-50 text-rose-600"
                    @click="toggleDelete(tab, r)"
                    title="Supprimer"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </li>

              <li v-if="!currentList.length" class="px-5 py-10 text-center text-sm text-slate-500">
                Aucun élément.
              </li>
            </ul>
          </div>

          <!-- FORM -->
          <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-50/60 border-b">
              {{ currentFormTitle }}
            </div>

            <div class="p-5 space-y-5" :key="'form-'+tab + ':' + (editForm._key || 'draft')">
              <!-- LINKS -->
              <template v-if="tab === 'links'">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Titre du lien</label>
                  <div class="relative">
                    <i class="fas fa-link absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <input
                      v-model="editForm.titre"
                      type="text"
                      name="links-title"
                      autocomplete="off"
                      placeholder="Ex: À propos"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Chemin interne (slug)</label>
                  <div class="relative">
                    <i class="fas fa-route absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <input
                      v-model="editForm.description"
                      type="text"
                      name="links-slug"
                      autocomplete="off"
                      placeholder="a-propos / portfolio / contact"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </div>
                  <p class="mt-1 text-[11px] text-slate-500">
                    Le préfixe de langue sera ajouté automatiquement (ex: /fr/…, /en/…).
                  </p>
                </div>
              </template>

              <!-- SOCIALS -->
              <template v-else-if="tab === 'socials'">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Plateforme</label>
                  <div class="relative">
                    <i class="fas fa-hashtag absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <select
                      v-model="editForm.titre"
                      name="socials-platform"
                      :key="'select-'+tab"
                      autocomplete="off"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    >
                      <option value="">— choisir —</option>
                      <option value="linkedin">linkedin</option>
                      <option value="twitter">twitter</option>
                      <option value="facebook">facebook</option>
                      <option value="instagram">instagram</option>
                      <option value="github">github</option>
                      <option value="youtube">youtube</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">URL</label>
                  <div class="relative">
                    <i class="fas fa-globe absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <input
                      v-model="editForm.description"
                      type="url"
                      name="socials-url"
                      autocomplete="off"
                      placeholder="https://…"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </div>
                </div>
              </template>

              <!-- CONTACT -->
              <template v-else-if="tab === 'contact'">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <div class="relative">
                    <i class="fas fa-circle-info absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <select
                      v-model="editForm.titre"
                      name="contact-type"
                      :key="'select-'+tab"
                      autocomplete="off"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    >
                      <option value="">— choisir —</option>
                      <option value="address">address</option>
                      <option value="email">email</option>
                      <option value="phone">phone</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Valeur</label>
                  <div class="relative">
                    <i class="fas fa-pen-to-square absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/80"></i>
                    <input
                      v-model="editForm.description"
                      type="text"
                      name="contact-value"
                      autocomplete="off"
                      placeholder="Ex: +1 555 123 456 / contact@exemple.com / 10 rue…"
                      class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </div>
                </div>
              </template>

              <div class="flex items-center justify-end gap-2 pt-2">
                <button
                  class="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
                  @click="clearDraft(tab)"
                >
                  Effacer le brouillon
                </button>
                <button
                  class="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  :disabled="!isEditValid || saving"
                  @click="applyEdit"
                >
                  <i class="fas fa-check mr-2 text-[12px]"></i> Appliquer
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Footer bar -->
      <div class="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 bg-gradient-to-t from-white/70 to-white/30 border-t">
        <p class="text-[13px] text-slate-500">
          <template v-if="hasAnyChange">
            {{ pendingCount }} modification(s) en attente — pense à <strong>“Enregistrer”</strong>.
          </template>
          <template v-else>Aucun changement en cours.</template>
        </p>

        <div class="flex items-center gap-2">
          <button
            class="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
            @click="$emit('close')"
          >
            Fermer
          </button>
          <button
            class="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-[0_10px_24px_rgba(37,99,235,.35)] disabled:opacity-60 disabled:cursor-not-allowed"
            @click="saveAll"
            :disabled="saving || !hasAnyChange"
          >
            <i class="fas fa-floppy-disk mr-2 text-[12px]"></i> Enregistrer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useToast } from "vue-toastification";
import http from "@/api/http";

export default {
  name: "FooterEditModal",
  props: {
    data: { type: Object, default: () => ({}) },
  },
  data() {
    return {
      toast: useToast(),
      langue: this.data?.langue || localStorage.getItem("locale") || "fr",
      saving: false,

      tabs: [
        { key: "main",   label: "Titre & Description", icon: "fas fa-file-lines" },
        { key: "links",  label: "Liens",               icon: "fas fa-link" },
        { key: "socials",label: "Réseaux sociaux",     icon: "fas fa-hashtag" },
        { key: "contact",label: "Contact",             icon: "fas fa-address-book" },
        { key: "note",   label: "Note",                icon: "fas fa-quote-right" },
      ],
      tab: "main",

      // MAIN / NOTE
      mainId: null,
      mainForm: { titre: "", description: "" },
      _mainDirty: false,

      noteId: null,
      noteForm: { description: "" },
      _noteDirty: false,

      // LISTS
      links: [],
      socials: [],
      contact: [],

      // drafts par scope (persistés en mémoire composant)
      drafts: {
        links:   { _scope: "links",   _key: "", id: null, titre: "", description: "" },
        socials: { _scope: "socials", _key: "", id: null, titre: "", description: "" },
        contact: { _scope: "contact", _key: "", id: null, titre: "", description: "" },
      },

      // edit en cours (vue sur le draft du scope actif)
      editForm: { _scope: "", _key: "", id: null, titre: "", description: "" },
    };
  },

  computed: {
    currentList() { return this[this.tab] || []; },
    currentScopeTitle() {
      return this.tab === "links" ? "Liens"
        : this.tab === "socials" ? "Réseaux sociaux"
        : this.tab === "contact" ? "Contact"
        : "";
    },
    currentFormTitle() {
      return this.tab === "links" ? (this.editForm.id ? "Modifier un lien" : "Nouveau lien")
        : this.tab === "socials" ? (this.editForm.id ? "Modifier un réseau" : "Nouveau réseau")
        : this.tab === "contact" ? (this.editForm.id ? "Modifier" : "Nouvel élément")
        : "";
    },
    isEditValid() {
      const t = (s) => (s || "").trim();
      const scope = this.editForm._scope;
      if (!scope) return false;
      return !!t(this.editForm.titre) && !!t(this.editForm.description);
    },
    hasAnyChange() {
      const listDirty = [...this.links, ...this.socials, ...this.contact]
        .some(x => x._dirty || x._isNew || x._deleted);
      return this._mainDirty || this._noteDirty || listDirty;
    },
    pendingCount() {
      let n = 0;
      if (this._mainDirty) n++;
      if (this._noteDirty) n++;
      n += [...this.links, ...this.socials, ...this.contact]
        .filter(x => x._dirty || x._isNew || x._deleted).length;
      return n;
    },
    counter() {
      return {
        main: this._mainDirty ? 1 : 0,
        note: this._noteDirty ? 1 : 0,
        links: this.links.filter(x => x._dirty || x._isNew || x._deleted).length,
        socials: this.socials.filter(x => x._dirty || x._isNew || x._deleted).length,
        contact: this.contact.filter(x => x._dirty || x._isNew || x._deleted).length,
      };
    },
  },

  mounted() {
    this.fetchAll();
  },

  methods: {
    // ----- Draft helpers -----
    loadDraft(scope) {
      const d = this.drafts[scope];
      this.editForm = d ? { ...d } : { _scope: scope, _key: "", id: null, titre: "", description: "" };
    },
    saveDraft(scope, partial) {
      const prev = this.drafts[scope] || { _scope: scope, _key: "", id: null, titre: "", description: "" };
      this.drafts[scope] = { ...prev, ...partial };
      if (this.editForm._scope === scope) {
        // garde l’UI sync
        this.editForm = { ...this.drafts[scope] };
      }
    },
    clearDraft(scope) {
      if (!["links", "socials", "contact"].includes(scope)) return;
      this.drafts[scope] = { _scope: scope, _key: "", id: null, titre: "", description: "" };
      if (this.tab === scope) this.loadDraft(scope);
    },

    switchTab(scope) {
      this.tab = scope;
      if (["links", "socials", "contact"].includes(scope)) {
        this.loadDraft(scope);
      }
    },

    async fetchAll() {
      try {
        const { data } = await http.get("footer-content", { params: { langue: this.langue } });

        // main
        this.mainId = data?.main?.id || null;
        this.mainForm = {
          titre: data?.main?.titre || "",
          description: data?.main?.description || "",
        };
        this._mainDirty = false;

        // note
        this.noteId = data?.note?.id || null;
        this.noteForm = { description: data?.note?.description || "" };
        this._noteDirty = false;

        // lists
        const decorate = (arr, scope) =>
          (Array.isArray(arr) ? arr : []).map(it => ({
            ...it,
            _key: `${scope}-${it.id ?? "new"}-${Math.random().toString(36).slice(2, 7)}`,
            _dirty: false, _isNew: !it.id, _deleted: false
          }));

        this.links = decorate(data?.links, "links");
        this.socials = decorate(data?.socials, "socials");
        this.contact = decorate(data?.contact, "contact");

        // conserver les drafts existants (ne rien faire)
        if (["links", "socials", "contact"].includes(this.tab)) {
          this.loadDraft(this.tab);
        }
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors du chargement du footer.");
      }
    },

    addRow(scope) {
      this.switchTab(scope);
      const draft = {
        _scope: scope,
        _key: `${scope}-draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        id: null,
        titre: "",
        description: "",
      };
      this.saveDraft(scope, draft);
      this.$nextTick(() => {
        const el = this.$el.querySelector('.p-5 input, .p-5 select, .p-5 textarea');
        el && el.focus();
      });
    },

    startEdit(scope, row) {
      this.switchTab(scope);
      const draft = {
        _scope: scope,
        _key: row._key,
        id: row.id ?? null,
        titre: row.titre ?? "",
        description: row.description ?? "",
      };
      this.saveDraft(scope, draft);
      this.$nextTick(() => {
        const el = this.$el.querySelector('.p-5 input, .p-5 select, .p-5 textarea');
        el && el.focus();
      });
    },

    applyEdit() {
      const { _scope, _key } = this.editForm;
      if (!_scope) return;

      // valider
      const t = (s) => (s || "").trim();
      if (!t(this.editForm.titre) || !t(this.editForm.description)) {
        this.toast.error("Complète les champs requis.");
        return;
      }

      const list = this[_scope].slice();
      const idx = list.findIndex(r => r._key === _key);

      const base = {
        _key: _key || `${_scope}-draft-${Date.now()}`,
        titre: t(this.editForm.titre),
        description: t(this.editForm.description),
        _deleted: false,
        _dirty: true,
      };

      if (idx === -1) {
        list.unshift({ ...base, id: null, _isNew: true });
      } else {
        const prev = list[idx];
        list.splice(idx, 1, { ...prev, ...base, _isNew: prev._isNew || !prev.id });
      }

      this[_scope] = list;

      // conserve le draft rempli, mais avec _key mis à jour
      this.saveDraft(_scope, { ...base });

      this.toast.success("Modifications appliquées (non enregistrées).");
    },

    toggleDelete(scope, row) {
      const list = this[scope].slice();
      const idx = list.findIndex(r => r._key === row._key);
      if (idx === -1) return;

      const item = { ...list[idx] };
      if (item._isNew && !item.id) {
        list.splice(idx, 1);
      } else {
        item._deleted = !item._deleted;
        item._dirty = true;
        list.splice(idx, 1, item);
      }
      this[scope] = list;

      // si le draft correspond à cet item, refléter l’état supprimé visuellement si tu le souhaites
      if (this.drafts[scope]?._key === row._key) {
        // ici, on ne marque pas supprimé dans le draft pour garder les champs éditables
      }
    },

    markMainDirty() { this._mainDirty = true; },
    markNoteDirty() { this._noteDirty = true; },

    async saveAll() {
      try {
        this.saving = true;

        // 1) main
        if (this._mainDirty) {
          await http.post("footer-main", {
            langue: this.langue,
            main: { id: this.mainId, ...this.mainForm },
          });
        }

        // 2) note
        if (this._noteDirty) {
          await http.post("footer-note", {
            langue: this.langue,
            note: { id: this.noteId, description: this.noteForm.description },
          });
        }

        // 3) scopes CRUD
        const endpoints = {
          links:   { base: "/footer-links" },
          socials: { base: "/footer-socials" },
          contact: { base: "/footer-contacts" },
        };

        const persistScope = async (scope) => {
          const arr = this[scope];

          // deletes
          for (const x of arr.filter(i => i.id && i._deleted)) {
            await http.delete(`${endpoints[scope].base}/${x.id}`);
            x._dirty = false; x._deleted = false; x._isNew = false; x._removed = true;
          }

          // updates
          for (const x of arr.filter(i => i.id && i._dirty && !i._deleted)) {
            await http.put(`${endpoints[scope].base}/${x.id}`, {
              titre: x.titre, description: x.description
            });
            x._dirty = false;
          }

          // creates
          for (const x of arr.filter(i =>
            i._isNew && !i._deleted && (i.titre || "").trim() && (i.description || "").trim()
          )) {
            const { data } = await http.post(`${endpoints[scope].base}`, {
              langue: this.langue, titre: x.titre, description: x.description
            });
            x.id = data?.id || x.id;
            x._isNew = false; x._dirty = false;
          }

          // purge locaux supprimés
          this[scope] = arr.filter(i => !i._removed);
        };

        await persistScope("links");
        await persistScope("socials");
        await persistScope("contact");

        // après save, on recharge et on garde les drafts tels quels
        await this.fetchAll();
        this.toast.success("Pied de page enregistré.");
        this.$emit("saved");
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors de l’enregistrement.");
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped>
.modal-body {
  -webkit-overflow-scrolling: touch; /* iOS momentum */
  touch-action: pan-y;
  overscroll-behavior: contain;
}
</style>
