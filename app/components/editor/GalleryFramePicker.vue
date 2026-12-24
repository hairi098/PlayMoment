<script setup>
// components/editor/GalleryFramePicker.vue
// Pemilih bentuk foto: kotak-kotak contoh (memakai foto yang sedang dipilih) dengan nama di bawahnya.
// allowNone: tambah pilihan pertama "Bawaan template" (value "") untuk foto biasa.
import { computed } from "vue";
import { GALLERY_FRAMES } from "~/utils/page-defaults";
import PageGallery from "~/components/themes/PageGallery.vue";

const model = defineModel({ type: String, default: "rect" });
const props = defineProps({
  photo: { type: String, default: "" },
  allowNone: { type: Boolean, default: false },
  noneFrame: { type: String, default: "oval" }, // bentuk contoh untuk pilihan "Bawaan template"
});
// Foto biasa (allowNone) ukurannya sudah ditentukan kotaknya → frame potret/lanskap hanya untuk galeri
const frames = computed(() =>
  props.allowNone ? GALLERY_FRAMES.filter((f) => !f.ratio) : GALLERY_FRAMES,
);
const sample = (frame, photo) => ({
  preset: "single",
  frame,
  frames: [],
  photos: [photo || ""],
});
</script>

<template>
  <div class="fp-grid" role="radiogroup" aria-label="Bentuk foto">
    <button
      v-if="allowNone"
      type="button"
      class="fp-tile"
      :class="{ on: model === '' }"
      role="radio"
      :aria-checked="model === ''"
      @click="model = ''"
    >
      <span class="fp-pv"
        ><PageGallery :el="sample(noneFrame, photo)" editable
      /></span>
      <span class="fp-name">Bawaan template</span>
    </button>
    <button
      v-for="f in frames"
      :key="f.value"
      type="button"
      class="fp-tile"
      :class="{ on: model === f.value }"
      role="radio"
      :aria-checked="model === f.value"
      @click="model = f.value"
    >
      <span class="fp-pv"
        ><PageGallery :el="sample(f.value, photo)" editable
      /></span>
      <span class="fp-name">{{ f.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.fp-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.fp-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px 6px 7px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  color: #004835;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
}
.fp-tile:hover {
  border-color: #94a3b8;
}
.fp-tile.on {
  border-color: #a8dccb;
  background: #e6f4f1;
  box-shadow: 0 0 0 2px rgba(168, 220, 203, 0.25);
}
.fp-pv {
  display: block;
  width: 100%;
  max-width: 76px;
  pointer-events: none;
}
.fp-name {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
}
</style>
