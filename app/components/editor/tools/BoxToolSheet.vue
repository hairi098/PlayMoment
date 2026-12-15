<script setup>
// components/editor/tools/BoxToolSheet.vue
// Bar alat bawah khusus KOTAK (bingkai garis): Isi · Garis · Latar · Bentuk.
// Kotak hanya bingkai — isinya elemen biasa di bawahnya (teks, foto, tombol) yang diedit sendiri-sendiri.
import { computed } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import { BOX_MAX_SPAN, boxSpan } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen kotak (objek reaktif di store)
  room: { type: Number, default: 8 }, // berapa elemen (bukan kotak) yang tersedia di bawah kotak ini
  designer: { type: Boolean, default: false }
});
const tool = defineModel("tool", { type: String, default: "" });

const LINE_SWATCHES = ["#c9a24d", "#b76b78", "#96483e", "#d4a373", "#2f6f5e", "#1e3a5f", "#3d2b1f", "#000000", "#ffffff", "#f5e6d3"];
const tools = [
  { k: "isi", label: "Isi", icon: "i-lucide-layers" },
  { k: "garis", label: "Garis", icon: "i-lucide-square" },
  { k: "latar", label: "Latar", icon: "i-lucide-paint-bucket" },
  { k: "bentuk", label: "Bentuk", icon: "i-lucide-radius" }
];

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Number.isFinite(Number(v)) ? Number(v) : d));
const maxSpan = computed(() => Math.max(1, Math.min(BOX_MAX_SPAN, props.room)));
const span = computed({
  get: () => boxSpan(props.el),
  set: (v) => { props.el.span = clamp(Math.round(v), 0, maxSpan.value, 1); }
});
const stepSpan = (d) => { span.value = span.value + d; };

const border = computed({ get: () => Number(props.el.border) || 0, set: (v) => { props.el.border = clamp(v, 0, 8, 1.5); } });
const radius = computed({ get: () => Number(props.el.radius) || 0, set: (v) => { props.el.radius = clamp(Math.round(v), 0, 60, 18); } });
const pad = computed({ get: () => Number(props.el.pad) || 0, set: (v) => { props.el.pad = clamp(Math.round(v), 0, 40, 16); } });
const fillPct = computed({ get: () => Math.round((Number(props.el.fillA) || 0) * 100), set: (v) => { props.el.fillA = clamp(v, 0, 100, 0) / 100; } });
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- ISI: berapa elemen di bawah kotak yang dibungkus -->
      <template v-if="tool === 'isi'">
        <div class="ts-sum"><b>Membungkus {{ span }} elemen di bawahnya</b><small>Isi kotak = elemen biasa tepat di bawah kotak ini. Tiap elemen tetap diketuk &amp; diedit sendiri.</small></div>
        <div class="ts-size">
          <button type="button" class="ts-step" aria-label="Kurangi isi" @click="stepSpan(-1)">−</button>
          <input v-model.number="span" type="range" min="0" :max="maxSpan" step="1" class="ts-range" aria-label="Jumlah elemen di dalam kotak" />
          <button type="button" class="ts-step" aria-label="Tambah isi" @click="stepSpan(1)">+</button>
          <span class="ts-val"><input v-model.number="span" type="number" min="0" :max="maxSpan" class="ts-num" /> elemen</span>
        </div>
        <p v-if="room < 1" class="ts-hint bad">Belum ada elemen di bawah kotak ini. Tambahkan teks, foto, atau tombol dulu.</p>
      </template>

      <!-- GARIS -->
      <template v-else-if="tool === 'garis'">
        <ColorSwatches v-model="el.color" label="Warna garis" title="Pilih Warna Garis" default-value="#c9a24d" :swatches="LINE_SWATCHES" />
        <div class="ts-size">
          <span class="ts-lbl w">Tebal</span>
          <input v-model.number="border" type="range" min="0" max="8" step="0.5" class="ts-range" aria-label="Tebal garis" />
          <span class="ts-val"><input v-model.number="border" type="number" min="0" max="8" step="0.5" class="ts-num" /> px</span>
        </div>
      </template>

      <!-- LATAR -->
      <template v-else-if="tool === 'latar'">
        <ColorSwatches v-model="el.fill" label="Warna latar kotak" title="Pilih Warna Latar" default-value="#000000" :swatches="['#000000', '#ffffff', '#3d2b1f', '#1e3a5f', '#2f6f5e', '#b76b78', '#c9a24d', '#f5e6d3']" />
        <div class="ts-size">
          <span class="ts-lbl w">Pekat</span>
          <input v-model.number="fillPct" type="range" min="0" max="100" step="5" class="ts-range" aria-label="Kepekatan latar" />
          <span class="ts-val"><input v-model.number="fillPct" type="number" min="0" max="100" class="ts-num" /> %</span>
        </div>
        <p class="ts-hint">0% = bening (hanya garis). Naikkan supaya tulisan terbaca di atas foto latar.</p>
      </template>

      <!-- BENTUK -->
      <template v-else-if="tool === 'bentuk'">
        <div class="ts-size">
          <span class="ts-lbl w">Lengkung</span>
          <input v-model.number="radius" type="range" min="0" max="60" step="1" class="ts-range" aria-label="Lengkung sudut" />
          <span class="ts-val"><input v-model.number="radius" type="number" min="0" max="60" class="ts-num" /> px</span>
        </div>
        <div class="ts-size">
          <span class="ts-lbl w">Jarak isi</span>
          <input v-model.number="pad" type="range" min="0" max="40" step="1" class="ts-range" aria-label="Jarak isi ke garis" />
          <span class="ts-val"><input v-model.number="pad" type="number" min="0" max="40" class="ts-num" /> px</span>
        </div>
        <p class="ts-hint">Lebar kotak diatur dengan menarik titik di tepi kotak pada halaman.</p>
      </template>
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" label="Alat edit kotak" />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
