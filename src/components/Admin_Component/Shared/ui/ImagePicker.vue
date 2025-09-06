<template>
  <div class="space-y-2">
    <label v-if="label" class="block text-xs font-medium uppercase tracking-wide text-ink-500">
      {{ label }}
    </label>

    <div
      class="relative rounded-lg border border-dashed border-ink-300 bg-white p-4 hover:border-brand-300 transition"
      :class="{ 'ring-2 ring-brand-300': isDragging }"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <!-- Aperçu -->
      <div v-if="previewUrl" class="mb-3">
        <img :src="previewUrl" alt="preview" class="max-h-40 rounded-md border border-ink-200" />
      </div>

      <!-- Zone d’actions -->
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" @click="triggerFile"
          class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 bg-ink-100 hover:bg-ink-200">
          <i class="fa-regular fa-image"></i> Parcourir…
        </button>

        <button v-if="useLibrary" type="button" @click="$emit('open-library')"
          class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-brand-700 bg-brand-50 hover:bg-brand-100">
          <i class="fa-regular fa-images"></i> Bibliothèque
        </button>

        <button v-if="previewUrl || modelValue" type="button" @click="clear"
          class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100">
          <i class="fa-solid fa-trash-can"></i> Retirer
        </button>

        <span class="text-xs text-ink-500">ou déposez une image ici</span>
      </div>

      <!-- Input fichier caché -->
      <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

      <!-- Champ URL manuel -->
      <div class="mt-3">
        <input
          v-model.trim="urlField"
          @blur="applyUrlField"
          type="text"
          placeholder="…ou coller une URL (http/https) ou un /uploads/…"
          class="w-full rounded-lg border border-ink-300 px-3 py-2 focus:border-brand-400 focus:ring-2 focus:ring-brand-300"
        />
        <p v-if="error" class="mt-1 text-xs text-red-600">{{ error }}</p>
      </div>
    </div>

    <p v-if="help" class="text-[11px] text-ink-400">{{ help }}</p>
  </div>
</template>

<script>
import http from "@/api/http";

export default {
  name: "ImagePicker",
  props: {
    modelValue: { type: String, default: "" }, // on stocke l’URL (ou le path)
    label: { type: String, default: "Image" },
    help: { type: String, default: "" },
    returnPathOnly: { type: Boolean, default: false }, // si true: garde /uploads/… plutôt que l’URL
    useLibrary: { type: Boolean, default: true },      // affiche le bouton “Bibliothèque”
  },
  emits: ["update:modelValue", "open-library"],
  data() {
    return {
      isDragging: false,
      previewUrl: this.modelValue || "",
      urlField: this.modelValue || "",
      error: "",

    };
  },
  watch: {
    modelValue(n) {
      this.previewUrl = n || "";
      if (!this._urlEditing) this.urlField = n || "";
    },
  },
  methods: {
    clear() {
      this.error = "";
      this.previewUrl = "";
      this.urlField = "";
      this.$emit("update:modelValue", "");
      const input = this.$refs.fileInput;
      if (input) input.value = ""; // reset input file
    },

    // Drag & Drop
    onDragOver() { this.isDragging = true; },
    onDragLeave() { this.isDragging = false; },
    async onDrop(e) {
      this.isDragging = false;
      const file = e.dataTransfer?.files?.[0];
      if (file) await this.uploadFile(file);
    },

    // Fichier
    triggerFile() { this.$refs.fileInput?.click(); },
    async onFileChange(e) {
      const file = e.target?.files?.[0];
      if (file) await this.uploadFile(file);
      e.target.value = ""; // reset
    },

    async uploadFile(file) {
      this.error = "";
      try {
        const fd = new FormData();
        fd.append("file", file);
        const { data } = await http.post("upload/image", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        // data = { path, url, name, size, type }
        const value = this.returnPathOnly ? (data.path || data.url) : (data.url || data.path);
        this.previewUrl = value;
        this.urlField = value;
        this.$emit("update:modelValue", value);
      } catch (e) {
        this.error = e?.response?.data?.message || e?.message || "Upload échoué.";
      }
    },

    // URL manuelle
    applyUrlField() {
      this._urlEditing = false;
      const u = this.urlField || "";
      if (!u) {
        this.$emit("update:modelValue", "");
        this.previewUrl = "";
        return;
      }
      if (!/^https?:\/\//i.test(u) && !u.startsWith("/uploads/")) {
        this.error = "Entrez une URL http(s) ou un path /uploads/…";
        return;
      }
      this.error = "";
      this.previewUrl = u;
      this.$emit("update:modelValue", u);
    },
  },
  created() { this._urlEditing = false; },
};
</script>
