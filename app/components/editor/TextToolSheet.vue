<script setup>
// components/editor/TextToolSheet.vue
// Toolbar bawah ala Canva untuk edit teks di HP & tablet: panel alat di atas, deretan tombol alat (geser horizontal) di bawah.
// `draft` = draft milik modal edit (reactive). Perubahan langsung terlihat di kanvas lewat live-apply di modal pemanggil.
import { computed } from "vue";
import FontField from "~/components/editor/FontField.vue";
import ColorField from "~/components/editor/ColorField.vue";
import TextEffectField from "~/components/editor/TextEffectField.vue";
import { ENTRANCES } from "~/utils/page-defaults";

const props = defineProps({
  draft: { type: Object, required: true },
  designer: { type: Boolean, default: false },
  locked: { type: Boolean, default: false }, // teks gabungan beberapa data → isi tidak bisa diubah di sini
  bound: { type: Boolean, default: false }
});
const emit = defineEmits(["move"]);
const tool = defineModel("tool", { type: String, default: "font" });

const TOOLS = [
  { k: "teks", label: "Teks", icon: "i-lucide-type" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  { k: "gaya", label: "Gaya", icon: "i-lucide-align-center" },
  { k: "efek", label: "Efek", icon: "i-lucide-sparkles" },
  { k: "anim", label: "Animasi", icon: "i-lucide-play" }
];
const ALIGNS = [
  { v: "left", icon: "i-lucide-align-left" },
  { v: "center", icon: "i-lucide-align-center" },
  { v: "right", icon: "i-lucide-align-right" }
];
const SWATCHES = ["#000000", "#ffffff", "#3d2b1f", "#b76b78", "#d4a373", "#c9a24d", "#2f6f5e", "#1e3a5f", "#6b4e9b", "#e63946"];
const SIZES = [14, 18, 24, 32, 44, 60];

const size = computed({
  get: () => Number(props.draft.size) || 16,
  set: (v) => { props.draft.size = Math.min(120, Math.max(8, Math.round(Number(v) || 16))); }
});
const step = (d) => { size.value = size.value + d; };
const mt = computed({
  get: () => Number(props.draft.mt) || 0,
  set: (v) => { props.draft.mt = Math.min(300, Math.max(0, Math.round(Number(v) || 0))); }
});
const colorOn = (c) => String(props.draft.color || "").toLowerCase() === c;
</script>

<template>
  <div class="ts">
    <div class="ts-panel">
      <!-- TEKS -->
      <template v-if="tool === 'teks'">
        <p v-if="locked" class="ts-hint">Isi teks ini gabungan beberapa data (mis. nama &amp; tanggal), ubah isinya lewat form Data undangan. Tampilan tetap bisa diatur lewat alat lain.</p>
        <textarea v-else v-model="draft.text" class="ts-text" rows="3" placeholder="Ketik teks…" />
        <p v-if="bound && !locked" class="ts-hint">Perubahan ini ikut memperbarui data undangan.</p>
      </template>

      <!-- FONT -->
      <FontField v-else-if="tool === 'font'" v-model="draft.font" :preview-text="draft.text" :size="size" :color="draft.color" :bold="draft.bold" :italic="draft.italic" />

      <!-- UKURAN -->
      <template v-else-if="tool === 'ukuran'">
        <div class="ts-size">
          <button type="button" class="ts-step" aria-label="Perkecil" @click="step(-1)">−</button>
          <input v-model.number="size" type="range" min="8" max="120" step="1" class="ts-range" aria-label="Ukuran teks" />
          <button type="button" class="ts-step" aria-label="Perbesar" @click="step(1)">+</button>
          <span class="ts-val"><input v-model.number="size" type="number" min="8" max="120" class="ts-num" /> px</span>
        </div>
        <div class="ts-chips">
          <button v-for="s in SIZES" :key="s" type="button" class="ts-chip" :class="{ on: size === s }" @click="size = s">{{ s }}</button>
        </div>
      </template>

      <!-- WARNA -->
      <template v-else-if="tool === 'warna'">
        <div class="ts-color">
          <ColorField v-model="draft.color" default-value="#000000" />
          <div class="ts-sw">
            <button v-for="c in SWATCHES" :key="c" type="button" class="ts-swb" :class="{ on: colorOn(c) }" :style="{ background: c }" :aria-label="`Warna ${c}`" @click="draft.color = c" />
          </div>
        </div>
      </template>

      <!-- GAYA -->
      <template v-else-if="tool === 'gaya'">
        <div class="ts-row">
          <button type="button" class="ts-tog" :class="{ on: draft.bold }" style="font-weight: 700" aria-label="Tebal" @click="draft.bold = !draft.bold">B</button>
          <button type="button" class="ts-tog" :class="{ on: draft.italic }" style="font-style: italic" aria-label="Miring" @click="draft.italic = !draft.italic">I</button>
          <span class="ts-gap" />
          <button v-for="a in ALIGNS" :key="a.v" type="button" class="ts-tog" :class="{ on: draft.align === a.v }" :aria-label="`Rata ${a.v}`" @click="draft.align = a.v"><UIcon :name="a.icon" /></button>
        </div>
        <div v-if="designer" class="ts-size">
          <span class="ts-lbl">Jarak atas</span>
          <input v-model.number="mt" type="range" min="0" max="300" step="2" class="ts-range" aria-label="Jarak atas" />
          <span class="ts-val"><input v-model.number="mt" type="number" min="0" max="300" class="ts-num" /> px</span>
        </div>
        <div v-if="designer" class="ts-row">
          <span class="ts-lbl">Urutan elemen</span>
          <span class="ts-gap" />
          <button type="button" class="ts-tog" title="Naikkan" aria-label="Naikkan" @click="emit('move', -1)"><UIcon name="i-lucide-arrow-up" /></button>
          <button type="button" class="ts-tog" title="Turunkan" aria-label="Turunkan" @click="emit('move', 1)"><UIcon name="i-lucide-arrow-down" /></button>
        </div>
      </template>

      <!-- EFEK -->
      <TextEffectField v-else-if="tool === 'efek'" :el="draft" />

      <!-- ANIMASI -->
      <template v-else-if="tool === 'anim'">
        <label class="ts-field">
          <span class="ts-lbl">Animasi masuk</span>
          <select v-model="draft.anim" class="ts-select"><option v-for="a in ENTRANCES" :key="a.value" :value="a.value">{{ a.label }}</option></select>
        </label>
        <div class="ts-two">
          <label class="ts-field">
            <span class="ts-lbl">Mulai setelah (detik)</span>
            <input v-model.number="draft.delay" type="number" min="0" max="10" step="0.1" class="ts-num wide" />
          </label>
          <label class="ts-field">
            <span class="ts-lbl">Lama (detik)</span>
            <input v-model.number="draft.dur" type="number" min="0.2" max="5" step="0.1" class="ts-num wide" />
          </label>
        </div>
      </template>
    </div>

    <div class="ts-bar" role="tablist" aria-label="Alat edit teks">
      <button v-for="t in TOOLS" :key="t.k" type="button" role="tab" class="ts-tool" :class="{ on: tool === t.k }" :aria-selected="tool === t.k" @click="tool = t.k">
        <UIcon :name="t.icon" class="ts-ic" />
        <span>{{ t.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.ts { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.ts-panel { display: flex; flex-direction: column; gap: 12px; min-height: 84px; max-height: 26dvh; overflow-y: auto; padding: 2px; }
.ts-text { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px 12px; font-size: 16px; color: #1a2e45; resize: vertical; background: #fff; }
.ts-hint { margin: 0; font-size: 12px; line-height: 1.45; color: #64748b; }
.ts-lbl { font-size: 12px; font-weight: 600; color: #64748b; }
.ts-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ts-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ts-select, .ts-num { height: 40px; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 16px; color: #1a2e45; background: #fff; min-width: 0; }
.ts-select { width: 100%; }
.ts-num { width: 70px; text-align: center; }
.ts-num.wide { width: 100%; }
.ts-size { display: flex; align-items: center; gap: 10px; }
.ts-range { flex: 1; min-width: 0; height: 32px; accent-color: #0f766e; }
.ts-step { flex: none; width: 40px; height: 40px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; font-size: 22px; line-height: 1; color: #1a2e45; cursor: pointer; }
.ts-step:active { background: #f1f5f9; }
.ts-val { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: #64748b; }
.ts-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ts-chip { min-width: 44px; height: 34px; padding: 0 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; font-size: 14px; font-weight: 600; color: #1a2e45; cursor: pointer; }
.ts-chip.on { background: #ccfbf1; border-color: #0f766e; color: #0f766e; }
.ts-color { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.ts-sw { display: flex; flex-wrap: wrap; gap: 8px; }
.ts-swb { width: 32px; height: 32px; border-radius: 50%; border: 1px solid #cbd5e1; cursor: pointer; box-shadow: inset 0 0 0 2px #fff; }
.ts-swb.on { outline: 2px solid #0f766e; outline-offset: 2px; }
.ts-row { display: flex; align-items: center; gap: 8px; }
.ts-gap { flex: 1; }
.ts-tog { width: 44px; height: 44px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; font-size: 16px; color: #1a2e45; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.ts-tog.on { background: #7fd1c3; border-color: #0f766e; }

.ts-bar { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; scroll-snap-type: x proximity; padding: 6px 2px 2px; border-top: 1px solid #e2e8f0; margin: 0 -2px; }
.ts-bar::-webkit-scrollbar { display: none; }
.ts-tool { flex: 1 0 auto; min-width: 64px; scroll-snap-align: start; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 6px; border: 0; border-radius: 12px; background: transparent; color: #475569; font-size: 11px; font-weight: 600; cursor: pointer; }
.ts-tool.on { background: #ccfbf1; color: #0f766e; }
.ts-ic { width: 22px; height: 22px; }
/* HP: huruf 16px (iPhone tidak zoom sendiri) dan target sentuh minimal 44px */
.ts-text, .ts-select { font-size: 16px; }
.ts-select, .ts-step, .ts-tog, .ts-tool { min-height: 44px; }
</style>
