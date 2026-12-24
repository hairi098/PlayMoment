<script setup>
// components/editor/tools/PhotoToolSheet.vue
// Bar alat bawah khusus FOTO: Ganti · Bentuk · (desainer: Ukuran · Bingkai) · Animasi. Perubahan langsung ke elemen / data undangan.
import { computed } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import FlipPicker from "~/components/editor/FlipPicker.vue";
import PhotoFilterPicker from "~/components/editor/PhotoFilterPicker.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";
import {
  IMAGE_SHAPES,
  SIDE_MAX,
  sideCount,
  safeUrl,
} from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen foto (objek reaktif di store)
  data: { type: Object, default: () => ({}) }, // store.undangan → foto yang terhubung ke data undangan
  designer: { type: Boolean, default: false },
});
const emit = defineEmits(["pick", "crop"]); // pick(target): buka Media ("src" | "frame"); crop: buka Crop Foto
const tool = defineModel("tool", { type: String, default: "" });

const tools = computed(() => [
  { k: "foto", label: "Ganti", icon: "i-lucide-images" },
  { k: "filter", label: "Filter", icon: "i-lucide-wand-sparkles" },
  { k: "balik", label: "Balik", icon: "i-lucide-flip-horizontal" },
  { k: "bentuk", label: "Bentuk", icon: "i-lucide-shapes" },
  { k: "posisi", label: "Posisi", icon: "i-lucide-panel-left" },
  ...(props.designer
    ? [
        { k: "ukuran", label: "Ukuran", icon: "i-lucide-scaling" },
        { k: "bingkai", label: "Bingkai", icon: "i-lucide-frame" },
      ]
    : []),
  { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
]);

// Posisi: foto di atas (bawaan) atau di KIRI teks di bawahnya (khusus di dalam Kotak, mis. logo bank + nomor rekening)
const side = computed({
  get: () => sideCount(props.el),
  set: (v) => {
    props.el.side = Math.min(SIDE_MAX, Math.max(0, Math.round(Number(v) || 0)));
  },
});
const clamp = (v, a, b, d) =>
  Math.min(b, Math.max(a, Math.round(Number(v) || d)));
const bindImg = computed(() => props.el.bind || "");
const src = computed(() =>
  bindImg.value
    ? String(props.data[bindImg.value] ?? "")
    : String(props.el.src ?? ""),
);
const photo = computed(() => safeUrl(src.value));
function clearPhoto() {
  if (bindImg.value) props.data[bindImg.value] = "";
  else props.el.src = "";
}
const look = computed({
  get: () => props.el.look || "",
  set: (v) => {
    props.el.look = v;
  },
});
const baseFrame = computed(() =>
  props.el.shape === "arch"
    ? "arch"
    : props.el.shape === "rect" || props.el.shape === "square"
      ? "rect"
      : "oval",
);
const shape = computed({
  get: () => props.el.shape || "oval",
  set: (v) => {
    props.el.shape = v;
  },
});
const frameGold = computed({
  get: () => (props.el.frame || "ornate") === "ornate",
  set: (v) => {
    props.el.frame = v ? "ornate" : "none";
  },
});
const w = computed({
  get: () => Number(props.el.w) || 190,
  set: (v) => {
    props.el.w = clamp(v, 60, 300, 190);
  },
});
const h = computed({
  get: () => Number(props.el.h) || 250,
  set: (v) => {
    props.el.h = clamp(v, 60, 400, 250);
  },
});
// kotak contoh di panel Foto (bentuk bebas dipilih lewat "Bentuk")
const previewFrame = computed(() =>
  look.value
    ? { preset: "single", frame: look.value, frames: [], photos: [photo.value] }
    : null,
);
const previewShape = computed(() => {
  const r = shape.value === "circle" ? 1 : w.value / h.value;
  if (look.value) return { aspectRatio: String(r) };
  return {
    aspectRatio: String(r),
    borderRadius:
      shape.value === "arch"
        ? "999px 999px 0 0"
        : shape.value === "rect"
          ? "10px"
          : shape.value === "square"
            ? "0"
            : "50%",
  };
});
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- FOTO -->
      <template v-if="tool === 'foto'">
        <div class="ts-photo">
          <span
            class="ts-thumb"
            :class="{ empty: !photo, framed: !!look }"
            :style="previewShape"
          >
            <PageGallery
              v-if="look && photo"
              :el="previewFrame"
              editable
              fill
            />
            <img v-else-if="photo" :src="photo" alt="" />
            <UIcon v-else name="i-lucide-image" />
          </span>
          <div class="ts-photo-act">
            <button type="button" class="ts-main" @click="emit('pick', 'src')">
              <UIcon name="i-lucide-images" />
              {{ photo ? "Ganti foto" : "Pilih dari Media" }}
            </button>
            <button
              v-if="photo"
              type="button"
              class="ts-ghost"
              @click="emit('crop')"
            >
              <UIcon name="i-lucide-crop" /> Crop foto
            </button>
            <button
              v-if="photo"
              type="button"
              class="ts-ghost"
              @click="clearPhoto"
            >
              <UIcon name="i-lucide-trash-2" /> Hapus foto
            </button>
          </div>
        </div>
      </template>

      <!-- BENTUK -->
      <GalleryFramePicker
        v-else-if="tool === 'bentuk'"
        v-model="look"
        :photo="photo"
        allow-none
        :none-frame="baseFrame"
      />

      <!-- POSISI -->
      <PhotoFilterPicker v-else-if="tool === 'filter'" row :fx="el.fx" :photo="photo || ''" @update:fx="el.fx = $event" />

      <FlipPicker v-else-if="tool === 'balik'" :h="!!el.flip" :v="!!el.flipV" @toggle="(d) => (d === 'v' ? (el.flipV = !el.flipV) : (el.flip = !el.flip))" />

      <template v-else-if="tool === 'posisi'">
        <div class="ts-opts">
          <button
            type="button"
            class="ts-opt"
            :class="{ on: side === 0 }"
            @click="side = 0"
          >
            <b>Di atas</b><small>Foto berdiri sendiri</small>
          </button>
          <button
            type="button"
            class="ts-opt"
            :class="{ on: side > 0 }"
            @click="side = side || 2"
          >
            <b>Di kiri teks</b
            ><small>Teks di bawahnya jadi di kanan foto</small>
          </button>
        </div>
        <div v-if="side > 0" class="ts-size">
          <button
            type="button"
            class="ts-step"
            aria-label="Kurangi"
            @click="side = Math.max(1, side - 1)"
          >
            −
          </button>
          <span class="ts-val"
            ><b>{{ side }}</b
            >&nbsp;elemen di kanan foto</span
          >
          <button
            type="button"
            class="ts-step"
            aria-label="Tambah"
            @click="side = Math.min(SIDE_MAX, side + 1)"
          >
            +
          </button>
        </div>
        <p class="ts-hint">
          "Di kiri teks" hanya berlaku bila foto berada di dalam Kotak.
        </p>
      </template>

      <!-- UKURAN (desainer) -->
      <template v-else-if="tool === 'ukuran'">
        <div class="ts-size">
          <span class="ts-lbl w">Lebar</span>
          <input
            v-model.number="w"
            type="range"
            min="60"
            max="300"
            step="1"
            class="ts-range"
            aria-label="Lebar foto"
          />
          <span class="ts-val"
            ><input
              v-model.number="w"
              type="number"
              min="60"
              max="300"
              class="ts-num"
            />
            px</span
          >
        </div>
        <div class="ts-size" :class="{ off: shape === 'circle' }">
          <span class="ts-lbl w">Tinggi</span>
          <input
            v-model.number="h"
            type="range"
            min="60"
            max="400"
            step="1"
            class="ts-range"
            aria-label="Tinggi foto"
            :disabled="shape === 'circle'"
          />
          <span class="ts-val"
            ><input
              v-model.number="h"
              type="number"
              min="60"
              max="400"
              class="ts-num"
              :disabled="shape === 'circle'"
            />
            px</span
          >
        </div>
        <p v-if="shape === 'circle'" class="ts-hint">
          Bentuk lingkaran selalu sama lebar dan tinggi.
        </p>
      </template>

      <!-- BINGKAI (desainer) -->
      <template v-else-if="tool === 'bingkai'">
        <div class="ts-chips" role="radiogroup" aria-label="Bentuk dasar foto">
          <button
            v-for="s in IMAGE_SHAPES"
            :key="s.value"
            type="button"
            role="radio"
            class="ts-chip wide"
            :class="{ on: shape === s.value }"
            :aria-checked="shape === s.value"
            @click="shape = s.value"
          >
            {{ s.label }}
          </button>
        </div>
        <div class="ts-row">
          <span class="ts-lbl">Bingkai emas</span>
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: frameGold }"
            role="switch"
            :aria-checked="frameGold"
            aria-label="Bingkai emas"
            @click="frameGold = !frameGold"
          >
            <i />
          </button>
        </div>
        <div class="ts-photo-act row">
          <button type="button" class="ts-main" @click="emit('pick', 'frame')">
            <UIcon name="i-lucide-frame" />
            {{
              el.frameUrl ? "Ganti bingkai ornamen" : "Bingkai ornamen (Media)"
            }}
          </button>
          <button
            v-if="el.frameUrl"
            type="button"
            class="ts-ghost"
            @click="el.frameUrl = ''"
          >
            <UIcon name="i-lucide-x" /> Hapus
          </button>
        </div>
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" label="Alat edit foto" />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
