<script setup>
// components/editor/GalleryShapeChips.vue
// Pilihan bentuk foto: SEMUA bentuk langsung tampil sebagai kotak kecil (pratinjau memakai foto asli), tanpa tombol "bentuk lainnya".
import { computed } from "vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import { GALLERY_FRAMES } from "~/utils/page-defaults";

const props = defineProps({
  modelValue: { type: String, default: "round" },
  photo: { type: String, default: "" }, // URL foto yang sudah aman (safeUrl) untuk pratinjau
});
const emit = defineEmits(["update:modelValue"]);
// bentuk bebas-rasio dulu (lebih umum dipakai), lalu frame berukuran tetap (potret, lanskap, dst.) di akhir
const items = computed(() => [
  ...GALLERY_FRAMES.filter((f) => !f.ratio),
  ...GALLERY_FRAMES.filter((f) => f.ratio),
]);
const elOf = (v) => ({
  preset: "single",
  frame: v,
  frames: [],
  photos: props.photo ? [props.photo] : [],
});
</script>

<template>
  <div class="sc-wrap">
    <div class="sc-grid" role="radiogroup" aria-label="Bentuk foto">
      <button
        v-for="f in items"
        :key="f.value"
        type="button"
        class="sc-chip"
        :class="{ on: modelValue === f.value }"
        role="radio"
        :aria-checked="modelValue === f.value"
        @click="emit('update:modelValue', f.value)"
      >
        <span class="sc-thumb"
          ><PageGallery :el="elOf(f.value)" editable fill
        /></span>
        <span class="sc-lbl">{{ f.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.sc-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sc-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.sc-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 8px 4px 6px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  color: #004835;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.sc-chip.on {
  border-color: #a8dccb;
  background: #e6f4f1;
  box-shadow: 0 0 0 2px rgba(168, 220, 203, 0.35);
}
.sc-thumb {
  display: block;
  width: 100%;
  max-width: 56px;
  aspect-ratio: 1;
  pointer-events: none;
}
.sc-lbl {
  font-size: 11px;
  line-height: 1.2;
  text-align: center;
  font-weight: 600;
  word-break: break-word;
}
.sc-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  border: 1.5px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
  color: #004835;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.sc-chev {
  transition: transform 0.2s;
}
.sc-chev.open {
  transform: rotate(180deg);
}
@media (max-width: 360px) {
  .sc-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
