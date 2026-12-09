<script setup>
// components/editor/GalleryShapeChips.vue
// Pilihan bentuk foto yang ringkas untuk orang awam: 8 bentuk populer ditampilkan sebagai kotak kecil
// (pratinjau memakai foto asli), sisanya tersimpan di "Bentuk lainnya" (pemilih lengkap yang sudah ada).
import { computed, ref } from "vue";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import { GALLERY_FRAMES } from "~/utils/page-defaults";

const props = defineProps({
  modelValue: { type: String, default: "round" },
  photo: { type: String, default: "" } // URL foto yang sudah aman (safeUrl) untuk pratinjau
});
const emit = defineEmits(["update:modelValue"]);

const QUICK = ["round", "rect", "arch", "oval", "polaroid", "gold", "shadow", "heart"];
const showAll = ref(false);
const labelOf = (v) => (GALLERY_FRAMES.find((f) => f.value === v) || {}).label || v;
// kalau bentuk yang dipakai bukan salah satu yang populer, tampilkan di urutan pertama supaya pilihan aktif selalu terlihat
const items = computed(() => (!props.modelValue || QUICK.includes(props.modelValue) ? QUICK : [props.modelValue, ...QUICK.slice(0, QUICK.length - 1)]));
const elOf = (v) => ({ preset: "single", frame: v, frames: [], photos: props.photo ? [props.photo] : [] });
</script>

<template>
  <div class="sc-wrap">
    <div class="sc-grid" role="radiogroup" aria-label="Bentuk foto">
      <button v-for="v in items" :key="v" type="button" class="sc-chip" :class="{ on: modelValue === v }" role="radio" :aria-checked="modelValue === v" @click="emit('update:modelValue', v)">
        <span class="sc-thumb"><PageGallery :el="elOf(v)" editable fill /></span>
        <span class="sc-lbl">{{ labelOf(v) }}</span>
      </button>
    </div>
    <button type="button" class="sc-more" :aria-expanded="showAll" @click="showAll = !showAll">
      <span>{{ showAll ? "Tutup bentuk lainnya" : "Lihat bentuk lainnya" }}</span>
      <UIcon name="i-lucide-chevron-down" class="sc-chev" :class="{ open: showAll }" />
    </button>
    <GalleryFramePicker v-if="showAll" :model-value="modelValue" :photo="photo" @update:model-value="emit('update:modelValue', $event)" />
  </div>
</template>

<style scoped>
.sc-wrap { display: flex; flex-direction: column; gap: 10px; }
.sc-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.sc-chip { display: flex; flex-direction: column; align-items: center; gap: 6px; min-height: 44px; padding: 8px 4px 6px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; color: #1a2e45; cursor: pointer; transition: border-color .15s, background .15s; -webkit-tap-highlight-color: transparent; }
.sc-chip.on { border-color: #7ecec4; background: #e6f4f1; box-shadow: 0 0 0 2px rgba(126, 206, 196, .35); }
.sc-thumb { display: block; width: 100%; max-width: 56px; aspect-ratio: 1; pointer-events: none; }
.sc-lbl { font-size: 11px; line-height: 1.2; text-align: center; font-weight: 600; word-break: break-word; }
.sc-more { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; border: 1.5px solid #cbd5e1; border-radius: 12px; background: #fff; color: #1a2e45; font-size: 13px; font-weight: 600; cursor: pointer; }
.sc-chev { transition: transform .2s; }
.sc-chev.open { transform: rotate(180deg); }
@media (max-width: 360px) { .sc-grid { grid-template-columns: repeat(3, 1fr); } }
</style>
