<template>
  <section class="bg-white rounded-xl shadow p-6 md:p-8">
    <!-- En-tête -->
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold">Contact – Contenu & Labels</h2>
      <span class="text-sm text-gray-500">Langue active : <b>{{ langue }}</b></span>
    </div>

    <!-- Bloc titre / description -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Titre</label>
        <input
          v-model="contactContent.titre"
          :disabled="!isEditMode"
          type="text"
          class="w-full rounded-md border border-gray-300 px-3 py-2 disabled:bg-gray-100"
          placeholder="Contact / Contactez-nous"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <input
          v-model="contactContent.description"
          :disabled="!isEditMode"
          type="text"
          class="w-full rounded-md border border-gray-300 px-3 py-2 disabled:bg-gray-100"
          placeholder="Ligne d’intro de la page contact"
        />
      </div>
    </div>

    <div class="flex gap-3 mb-10" v-if="isEditMode">
      <button
        @click="saveMainContent"
        class="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition"
        :disabled="savingMain"
      >
        <span v-if="!savingMain">Enregistrer le contenu</span>
        <span v-else>Enregistrement…</span>
      </button>
      <button
        @click="reload"
        class="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 transition"
      >
        Recharger
      </button>
    </div>

    <!-- Table des labels -->
    <div class="overflow-x-auto">
      <table class="min-w-full border rounded-lg overflow-hidden">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">Clé</th>
            <th class="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">Texte</th>
            <th class="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3 w-40">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="label in labels"
            :key="label.id"
            class="border-t"
          >
            <td class="px-4 py-3 align-top">
              <input
                v-model="label.titre"
                :disabled="!isEditMode"
                type="text"
                class="w-full rounded-md border border-gray-200 px-2 py-1 disabled:bg-gray-100"
              />
            </td>
            <td class="px-4 py-3 align-top">
              <input
                v-model="label.description"
                :disabled="!isEditMode"
                type="text"
                class="w-full rounded-md border border-gray-200 px-2 py-1 disabled:bg-gray-100"
              />
            </td>
            <td class="px-4 py-3 align-top">
              <div class="flex justify-end gap-2">
                <button
                  v-if="isEditMode"
                  @click="updateLabel(label)"
                  class="px-3 py-1 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700 transition disabled:opacity-50"
                  :disabled="saving[label.id] === true"
                >
                  <span v-if="saving[label.id] !== true">Sauver</span>
                  <span v-else>…</span>
                </button>
                <button
                  v-if="isEditMode"
                  @click="removeLabel(label.id)"
                  class="px-3 py-1 rounded-md bg-red-600 text-white text-sm hover:bg-red-700 transition"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>

          <!-- Ligne d’ajout -->
          <tr v-if="isEditMode" class="border-t bg-gray-50">
            <td class="px-4 py-3">
              <input
                v-model="newLabel.titre"
                type="text"
                class="w-full rounded-md border border-gray-200 px-2 py-1"
                placeholder="name / email / phone / company / message / submit"
              />
            </td>
            <td class="px-4 py-3">
              <input
                v-model="newLabel.description"
                type="text"
                class="w-full rounded-md border border-gray-200 px-2 py-1"
                placeholder="Texte du label"
              />
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end">
                <button
                  @click="addLabel"
                  class="px-3 py-1 rounded-md bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition"
                >
                  Ajouter
                </button>
              </div>
            </td>
          </tr>

        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
import axios from "axios";
import { useToast } from "vue-toastification";
import { mapState } from "vuex";

export default {
  name: "ContactEditor",
  props: {
    isEditMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      contactContent: { titre: "", description: "" },
      labels: [],
      newLabel: { titre: "", description: "" },
      saving: {},        // état par labelId
      savingMain: false, // état pour titre/description
      toast: useToast(),
    };
  },
  computed: {
    ...mapState(["langue"]),
  },
  watch: {
    langue() {
      this.reload();
    },
  },
  mounted() {
    this.reload();
  },
  methods: {
    async reload() {
      try {
        const { data } = await axios.get(
          `${process.env.VUE_APP_API_BASE}/api/contact-content`,
          { params: { langue: this.langue } }
        );
        // data: { titre, description, labels: [...] }
        this.contactContent = {
          titre: data?.titre || "",
          description: data?.description || "",
        };
        this.labels = Array.isArray(data?.labels) ? data.labels.map(l => ({ ...l })) : [];
      } catch (e) {
        console.error(e);
        this.toast.error("Impossible de charger le contenu Contact.");
      }
    },

    async saveMainContent() {
      // nécessite PUT /api/contact-content (que tu peux ajouter quand tu veux)
      this.savingMain = true;
      try {
        await axios.put(`${process.env.VUE_APP_API_BASE}/api/contact-content`, {
          langue: this.langue,
          titre: this.contactContent.titre,
          description: this.contactContent.description,
        });
        this.toast.success("Contenu enregistré.");
      } catch (e) {
        console.warn("PUT /api/contact-content indisponible ? -> Ignoré.");
        this.toast.info("Endpoint de sauvegarde du contenu principal non disponible.");
      } finally {
        this.savingMain = false;
      }
    },

    async updateLabel(label) {
      if (!label?.id) return;
      this.$set(this.saving, label.id, true);
      try {
        await axios.put(
          `${process.env.VUE_APP_API_BASE}/api/contact-labels/${label.id}`,
          {
            // le contrôleur actuel attend { description } uniquement
            // si tu veux permettre de changer la clé (titre), adapte le backend:
            // ici on envoie titre + description (si backend mis à jour)
            titre: label.titre,
            description: label.description,
          }
        );
        this.toast.success("Label mis à jour.");
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de mise à jour du label.");
      } finally {
        this.$set(this.saving, label.id, false);
      }
    },

    async addLabel() {
      if (!this.newLabel.titre?.trim() || !this.newLabel.description?.trim()) {
        return this.toast.warning("Renseigne la clé et le texte.");
      }
      try {
        await axios.post(`${process.env.VUE_APP_API_BASE}/api/contact-labels`, {
          langue: this.langue,
          titre: this.newLabel.titre.trim(),
          description: this.newLabel.description.trim(),
        });
        this.toast.success("Label ajouté.");
        this.newLabel = { titre: "", description: "" };
        await this.reload();
      } catch (e) {
        console.error(e);
        this.toast.error("Échec d’ajout du label.");
      }
    },

    async removeLabel(id) {
      if (!confirm("Supprimer ce label ?")) return;
      try {
        await axios.delete(`${process.env.VUE_APP_API_BASE}/api/contact-labels/${id}`);
        this.toast.success("Label supprimé.");
        await this.reload();
      } catch (e) {
        console.error(e);
        this.toast.error("Échec de suppression.");
      }
    },
  },
};
</script>