<script setup>
// components/editor/tools/MapToolSheet.vue
// Bar alat bawah khusus PETA: Lokasi · Bentuk · Ukuran · Animasi. Memilih titik di peta = satu-satunya yang membuka modal (emit "map").
import { computed } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";
import { MAP_SHAPES } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen peta (objek reaktif di store)
  designer: { type: Boolean, default: false },
});
const emit = defineEmits(["map"]);
const tool = defineModel("tool", { type: String, default: "" });

const tools = [
  { k: "lokasi", label: "Lokasi", icon: "i-lucide-map-pin" },
  { k: "bentuk", label: "Bentuk", icon: "i-lucide-shapes" },
  { k: "tampilan", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
];

const clamp = (v, a, b, d) =>
  Math.min(b, Math.max(a, Math.round(Number(v) || d)));
const hasPoint = computed(() => {
  const { lat, lng } = props.el;
  return (
    lat !== "" &&
    lng !== "" &&
    lat != null &&
    lng != null &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng))
  );
});
const coordsText = computed(() =>
  hasPoint.value ? `${props.el.lat}, ${props.el.lng}` : "",
);
const mapShape = computed({
  get: () =>
    MAP_SHAPES.some((x) => x.value === props.el.shape)
      ? props.el.shape
      : "rect",
  set: (v) => {
    props.el.shape = v;
  },
});
const mapZoom = computed({
  get: () => Number(props.el.zoom) || 16,
  set: (v) => {
    props.el.zoom = clamp(v, 5, 19, 16);
  },
});
const mapH = computed({
  get: () => Number(props.el.h) || 230,
  set: (v) => {
    props.el.h = clamp(v, 60, 900, 230);
  },
});
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- LOKASI -->
      <template v-if="tool === 'lokasi'">
        <div class="ts-loc">
          <span class="ts-pin" :class="{ on: hasPoint }"
            ><UIcon name="i-lucide-map-pin"
          /></span>
          <span class="ts-loc-txt">
            <b>{{
              hasPoint
                ? "Titik lokasi sudah dipasang"
                : "Belum ada titik lokasi"
            }}</b>
            <small>{{
              hasPoint
                ? coordsText
                : el.address
                  ? el.address
                  : "Cari tempat atau ketuk peta untuk memasang pin"
            }}</small>
          </span>
        </div>
        <button type="button" class="ts-main" @click="emit('map')">
          <UIcon name="i-lucide-map" />
          {{ hasPoint || el.address ? "Atur lokasi" : "Pilih lokasi" }}
        </button>
        <p class="ts-hint">
          Cari tempat, ketuk peta, isi alamat atau koordinat di jendela lokasi.
        </p>
      </template>

      <!-- BENTUK -->
      <template v-else-if="tool === 'bentuk'">
        <div class="ts-chips" role="radiogroup" aria-label="Bentuk peta">
          <button
            v-for="s in MAP_SHAPES"
            :key="s.value"
            type="button"
            role="radio"
            class="ts-chip wide"
            :class="{ on: mapShape === s.value }"
            :aria-checked="mapShape === s.value"
            @click="mapShape = s.value"
          >
            {{ s.label }}
          </button>
        </div>
        <p v-if="mapShape === 'circle'" class="ts-hint">
          Bentuk lingkaran selalu sama lebar dan tinggi (tinggi = diameter).
        </p>
      </template>

      <!-- UKURAN -->
      <template v-else-if="tool === 'tampilan'">
        <div class="ts-size">
          <span class="ts-lbl w">Zoom</span>
          <input
            v-model.number="mapZoom"
            type="range"
            min="10"
            max="19"
            step="1"
            class="ts-range"
            aria-label="Zoom peta"
          />
          <span class="ts-val">{{ mapZoom }}</span>
        </div>
        <div class="ts-size">
          <span class="ts-lbl w">Tinggi</span>
          <input
            v-model.number="mapH"
            type="range"
            min="120"
            max="600"
            step="5"
            class="ts-range"
            aria-label="Tinggi peta"
          />
          <span class="ts-val"
            ><input
              v-model.number="mapH"
              type="number"
              min="60"
              max="900"
              class="ts-num"
            />
            px</span
          >
        </div>
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" label="Alat edit peta" />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
