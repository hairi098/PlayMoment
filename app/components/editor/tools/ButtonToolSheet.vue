<script setup>
// components/editor/tools/ButtonToolSheet.vue
// Bar alat bawah khusus TOMBOL: Teks · Tujuan · Font · Ukuran · Warna · Animasi.
// Teks tombol diketik langsung di halaman (induk: ButtonEditOverlay); tujuan diisi lewat modal (ButtonTargetModal) → emit("target").
import { computed } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import FontField from "~/components/editor/FontField.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";
import { BTN_TARGETS, buttonTargetProxy } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen tombol (objek reaktif di store)
  data: { type: Object, default: () => ({}) }, // store.undangan → tujuan yang terikat data undangan
  designer: { type: Boolean, default: false }
});
const emit = defineEmits(["target"]);
const tool = defineModel("tool", { type: String, default: "" });

const BTN_SWATCHES = ["#96483e", "#b76b78", "#c9a24d", "#d4a373", "#2f6f5e", "#1e3a5f", "#3d2b1f", "#000000", "#ffffff", "#f5e6d3"];
const BTN_SIZES = [12, 14, 16, 18, 22, 26];
const tools = [
  { k: "teks", label: "Teks", icon: "i-lucide-type" },
  { k: "tujuan", label: "Tujuan", icon: "i-lucide-link" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  { k: "anim", label: "Animasi", icon: "i-lucide-play" }
];

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Math.round(Number(v) || d)));
const bindUrl = computed(() => props.el.bindUrl || "");
const target = buttonTargetProxy(props.el, props.data); // pembaca nilai tujuan untuk ringkasan di bar alat
const targetLabel = computed(() => BTN_TARGETS.find((t) => t.value === target.action)?.label || "Lanjut");
const targetValue = computed(() => {
  const a = target.action;
  if (a === "next") return "Membawa tamu ke halaman berikutnya";
  if (a === "toggle") return `Menampilkan / menyembunyikan ${target.toggleN} blok di bawah tombol`;
  if (a === "savedate") return target.sdStart ? `${target.sdTitle || "Acara"} · ${String(target.sdStart).replace("T", " ")}` : "Tanggal mulai belum diisi";
  return String(target.url || "").trim() || "Belum diisi";
});
const bsize = computed({
  get: () => Number(props.el.size) || 16,
  set: (v) => { props.el.size = clamp(v, 10, 40, 16); }
});
const stepB = (d) => { bsize.value = bsize.value + d; };
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- TUJUAN (diisi lewat modal) -->
      <template v-if="tool === 'tujuan'">
        <div class="ts-sum"><b>{{ targetLabel }}</b><small>{{ targetValue }}</small></div>
        <button type="button" class="ts-main" @click="emit('target')"><UIcon name="i-lucide-link" /> {{ bindUrl ? "Isi tujuan" : "Atur tujuan" }}</button>
      </template>

      <!-- FONT -->
      <FontField v-else-if="tool === 'font'" v-model="el.font" :preview-text="el.label" :size="bsize" :color="el.color" />

      <!-- UKURAN -->
      <template v-else-if="tool === 'ukuran'">
        <div class="ts-size">
          <button type="button" class="ts-step" aria-label="Perkecil" @click="stepB(-1)">−</button>
          <input v-model.number="bsize" type="range" min="10" max="40" step="1" class="ts-range" aria-label="Ukuran teks tombol" />
          <button type="button" class="ts-step" aria-label="Perbesar" @click="stepB(1)">+</button>
          <span class="ts-val"><input v-model.number="bsize" type="number" min="10" max="40" class="ts-num" /> px</span>
        </div>
        <div class="ts-chips">
          <button v-for="s in BTN_SIZES" :key="s" type="button" class="ts-chip" :class="{ on: bsize === s }" @click="bsize = s">{{ s }}</button>
        </div>
      </template>

      <!-- WARNA -->
      <template v-else-if="tool === 'warna'">
        <ColorSwatches v-model="el.bg" label="Warna tombol" title="Pilih Warna Tombol" default-value="#96483e" :swatches="BTN_SWATCHES" />
        <ColorSwatches v-model="el.color" label="Warna teks tombol" title="Pilih Warna Teks Tombol" default-value="#ffffff" />
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" label="Alat edit tombol" />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
