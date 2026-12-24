<script setup>
// components/themes/SectionGallery.vue
// Isi modal Galeri Tema 1 di editor (tampilan daftar): grid foto PERSIS seperti yang dilihat tamu (14 layout),
// tinggal ketuk foto untuk menggantinya. Padanan SectionTemplate untuk section Galeri.
import { computed } from "vue";

const props = defineProps({
  slots: { type: Array, default: () => [] }, // url foto per slot (slot kosong sudah diisi foto bawaan oleh pemanggil)
  layout: { type: String, default: "2col" },
  preview: { type: Boolean, default: false }, // true = hanya tampilan (untuk thumbnail pemilih layout)
});
const emit = defineEmits(["pick"]);

// jumlah foto yang tampil per layout (sama dengan Tema1.vue)
const GAL_COUNT = {
  "1col": 5,
  "2col": 8,
  "3col": 6,
  masonry: 8,
  hero: 7,
  "5foto": 5,
  mosaic: 7,
  bento: 6,
  polaroid: 6,
  film: 8,
  slider: 8,
  stagger: 8,
  arch: 6,
  circle: 6,
};
const key = computed(() => (GAL_COUNT[props.layout] ? props.layout : "2col"));
const shown = computed(() => props.slots.slice(0, GAL_COUNT[key.value]));
</script>

<template>
  <div class="sg-wrap">
    <div class="gal" :class="`gal-${key}`">
      <figure
        v-for="(url, i) in shown"
        :key="i"
        class="gal-item"
        :class="[`gal-i${i + 1}`, { 'sg-static': preview }]"
        :title="preview ? undefined : 'Ketuk untuk ganti foto'"
        @click="!preview && emit('pick', i)"
      >
        <img :src="url" alt="foto galeri" loading="lazy" draggable="false" />
        <span v-if="!preview" class="sg-badge" aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
            />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </span>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.sg-wrap {
  width: 100%;
}
.gal-item {
  cursor: pointer;
}
.gal-item.sg-static {
  cursor: default;
}
.gal-item:not(.sg-static):hover {
  outline: 2px solid #22d3ee;
  outline-offset: -2px;
}
.sg-badge {
  position: absolute;
  right: 6px;
  bottom: 6px;
  z-index: 2;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  display: grid;
  place-items: center;
  pointer-events: none;
}
/* ── Layout galeri (sama dengan Tema1.vue) ── */
.gal {
  display: grid;
  gap: 8px;
}
.gal-item {
  margin: 0;
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  background: #eef1f5;
}
.gal-item img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.gal-2col {
  grid-template-columns: 1fr 1fr;
}
.gal-2col .gal-item {
  aspect-ratio: 1 / 1;
}
.gal-1col {
  grid-template-columns: 1fr;
  gap: 10px;
}
.gal-1col .gal-item {
  aspect-ratio: 16 / 10;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
}
.gal-3col {
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
}
.gal-3col .gal-item {
  aspect-ratio: 1 / 1;
  border-radius: 6px;
}
.gal-masonry {
  display: block;
  column-count: 2;
  column-gap: 8px;
}
.gal-masonry .gal-item {
  break-inside: avoid;
  margin-bottom: 8px;
}
.gal-masonry .gal-i1 {
  aspect-ratio: 3 / 4;
}
.gal-masonry .gal-i2 {
  aspect-ratio: 1 / 1;
}
.gal-masonry .gal-i3 {
  aspect-ratio: 4 / 5;
}
.gal-masonry .gal-i4 {
  aspect-ratio: 4 / 3;
}
.gal-masonry .gal-i5 {
  aspect-ratio: 1 / 1;
}
.gal-masonry .gal-i6 {
  aspect-ratio: 3 / 4;
}
.gal-masonry .gal-i7 {
  aspect-ratio: 4 / 3;
}
.gal-masonry .gal-i8 {
  aspect-ratio: 4 / 5;
}
.gal-hero {
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.gal-hero .gal-item {
  aspect-ratio: 1 / 1;
  border-radius: 8px;
}
.gal-hero .gal-i1 {
  grid-column: 1 / -1;
  aspect-ratio: 16 / 10;
  border-radius: 14px;
}
.gal-5foto {
  grid-template-columns: 1fr 1fr;
}
.gal-5foto .gal-item {
  aspect-ratio: 1 / 1;
}
.gal-5foto .gal-i5 {
  grid-column: 1 / -1;
  aspect-ratio: 16 / 9;
}
.gal-mosaic {
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 96px;
  gap: 6px;
}
.gal-mosaic .gal-item {
  border-radius: 8px;
}
.gal-mosaic .gal-i1 {
  grid-column: span 2;
  grid-row: span 2;
}
.gal-mosaic .gal-i4 {
  grid-row: span 2;
}
.gal-mosaic .gal-i5 {
  grid-column: span 2;
}
.gal-bento {
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 82px;
  gap: 6px;
}
.gal-bento .gal-item {
  border-radius: 14px;
}
.gal-bento .gal-i1 {
  grid-column: span 2;
  grid-row: span 2;
}
.gal-bento .gal-i2 {
  grid-column: span 2;
}
.gal-bento .gal-i5,
.gal-bento .gal-i6 {
  grid-column: span 2;
}
.gal-polaroid {
  grid-template-columns: 1fr 1fr;
  gap: 18px 14px;
  padding: 8px 6px 4px;
}
.gal-polaroid .gal-item {
  background: #fff;
  padding: 7px 7px 28px;
  border-radius: 3px;
  overflow: visible;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.2);
}
.gal-polaroid .gal-item img {
  position: static;
  aspect-ratio: 1 / 1;
  height: auto;
  border-radius: 1px;
}
.gal-polaroid .gal-item:nth-child(odd) {
  transform: rotate(-2.2deg);
}
.gal-polaroid .gal-item:nth-child(even) {
  transform: rotate(1.8deg);
}
.gal-polaroid .gal-item:nth-child(3n) {
  transform: rotate(-0.8deg);
}
.gal-film {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 24px 10px;
  border-radius: 12px;
  scrollbar-width: none;
  background:
    linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.75) 0 8px,
        transparent 8px 16px
      )
      top 7px left 0 / 16px 7px repeat-x,
    linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.75) 0 8px,
        transparent 8px 16px
      )
      bottom 7px left 0 / 16px 7px repeat-x,
    #16181d;
}
.gal-film::-webkit-scrollbar {
  display: none;
}
.gal-film .gal-item {
  flex: 0 0 58%;
  aspect-ratio: 4 / 5;
  scroll-snap-align: center;
  border-radius: 3px;
}
.gal-slider {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 4px 2px 10px;
  scrollbar-width: none;
}
.gal-slider::-webkit-scrollbar {
  display: none;
}
.gal-slider .gal-item {
  flex: 0 0 84%;
  aspect-ratio: 4 / 5;
  scroll-snap-align: center;
  border-radius: 18px;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.18);
}
.gal-stagger {
  grid-template-columns: 1fr 1fr;
  align-items: start;
  gap: 10px;
  padding-bottom: 30px;
}
.gal-stagger .gal-item {
  aspect-ratio: 3 / 4;
  border-radius: 12px;
}
.gal-stagger .gal-item:nth-child(even) {
  margin-top: 30px;
  margin-bottom: -30px;
}
.gal-arch {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.gal-arch .gal-item {
  aspect-ratio: 3 / 4;
  border-radius: 999px 999px 12px 12px;
  border: 2px solid rgba(0, 0, 0, 0.06);
}
.gal-circle {
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 10px;
  padding: 4px;
}
.gal-circle .gal-item {
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
}
</style>
