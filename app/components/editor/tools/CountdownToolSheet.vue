<script setup>
// components/editor/tools/CountdownToolSheet.vue
// Bar alat bawah khusus HITUNG MUNDUR: Waktu · Font · Ukuran · Warna · Animasi.
import { computed } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import FontField from "~/components/editor/FontField.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";
import { COUNTDOWN_ZONES } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen countdown (objek reaktif di store)
  designer: { type: Boolean, default: false },
});
const tool = defineModel("tool", { type: String, default: "" });

const BTN_SWATCHES = [
  "#96483e",
  "#b76b78",
  "#c9a24d",
  "#d4a373",
  "#2f6f5e",
  "#1e3a5f",
  "#3d2b1f",
  "#000000",
  "#ffffff",
  "#f5e6d3",
];
const CD_SIZES = [14, 18, 20, 24, 30, 36];
const tools = [
  { k: "waktu", label: "Waktu", icon: "i-lucide-calendar-clock" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
];

const clamp = (v, a, b, d) =>
  Math.min(b, Math.max(a, Math.round(Number(v) || d)));
const tz = computed({
  get: () => props.el.tz || "WIB",
  set: (v) => {
    props.el.tz = v;
  },
});
const cdSize = computed({
  get: () => Number(props.el.size) || 20,
  set: (v) => {
    props.el.size = clamp(v, 10, 48, 20);
  },
});
const stepCd = (d) => {
  cdSize.value = cdSize.value + d;
};
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- WAKTU -->
      <template v-if="tool === 'waktu'">
        <label class="ts-field">
          <span class="ts-lbl">Tanggal &amp; jam acara</span>
          <input
            v-model="el.target"
            type="datetime-local"
            class="ts-input"
            aria-label="Tanggal dan jam acara"
          />
        </label>
        <label class="ts-field">
          <span class="ts-lbl">Zona waktu</span>
          <select v-model="tz" class="ts-select" aria-label="Zona waktu">
            <option
              v-for="z in COUNTDOWN_ZONES"
              :key="z.value"
              :value="z.value"
            >
              {{ z.label }}
            </option>
          </select>
        </label>
        <p class="ts-hint">
          Hitung mundur berjalan sampai waktu ini, sama di semua HP tamu.
          Setelah lewat, semua angka menjadi 00.
        </p>
      </template>

      <!-- FONT -->
      <FontField
        v-else-if="tool === 'font'"
        v-model="el.font"
        preview-text="12 : 30"
        :size="cdSize"
        :color="el.color || '#ffffff'"
      />

      <!-- UKURAN -->
      <template v-else-if="tool === 'ukuran'">
        <div class="ts-size">
          <button
            type="button"
            class="ts-step"
            aria-label="Perkecil"
            @click="stepCd(-1)"
          >
            −
          </button>
          <input
            v-model.number="cdSize"
            type="range"
            min="10"
            max="48"
            step="1"
            class="ts-range"
            aria-label="Ukuran angka"
          />
          <button
            type="button"
            class="ts-step"
            aria-label="Perbesar"
            @click="stepCd(1)"
          >
            +
          </button>
          <span class="ts-val"
            ><input
              v-model.number="cdSize"
              type="number"
              min="10"
              max="48"
              class="ts-num"
            />
            px</span
          >
        </div>
        <div class="ts-chips">
          <button
            v-for="s in CD_SIZES"
            :key="s"
            type="button"
            class="ts-chip"
            :class="{ on: cdSize === s }"
            @click="cdSize = s"
          >
            {{ s }}
          </button>
        </div>
      </template>

      <!-- WARNA -->
      <template v-else-if="tool === 'warna'">
        <ColorSwatches
          v-model="el.bg"
          label="Warna kotak"
          title="Pilih Warna Kotak"
          default-value="#b76b78"
          :swatches="BTN_SWATCHES"
        />
        <ColorSwatches
          v-model="el.color"
          label="Warna angka"
          title="Pilih Warna Angka"
          default-value="#ffffff"
        />
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar
      v-model="tool"
      toggle
      :tools="tools"
      label="Alat edit hitung mundur"
    />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
