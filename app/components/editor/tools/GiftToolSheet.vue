<script setup>
// components/editor/tools/GiftToolSheet.vue
// Bar alat bawah KARTU GIFT — isinya mengikuti bagian yang dipilih (tiap bagian = elemen sendiri, bisa digeser lewat ✥ / seret di halaman):
//   TEKS (bank / nomor / atas nama) → Edit (ikon keyboard, ketik langsung di halaman) · Font · Ukuran · Warna   (sama seperti teks di halaman lain; putar = handle di bingkai)
//   LOGO                            → Ganti · Crop · Bentuk · Ukuran                               (sama seperti foto di halaman lain)
//   CHIP                            → Ukuran
//   KARTU                           → Logo · Gaya · Animasi   (isi bank / nomor / atas nama diedit per bagian: ketuk teksnya di kartu)
import { computed, watch } from "vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import FontField from "~/components/editor/FontField.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";
import { GIFT_STYLES, safeUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen kartu gift (objek reaktif di store)
  sel: { type: String, default: "" }, // "" (kartu) | bank | number | holder | logo | chip
  designer: { type: Boolean, default: false },
});
const emit = defineEmits(["pick", "crop"]); // pick: buka Media (logo) · crop: buka Crop Foto
const tool = defineModel("tool", { type: String, default: "" });

const isText = computed(() => ["bank", "number", "holder"].includes(props.sel));
const logo = computed(() => safeUrl(props.el.logo));
const tools = computed(() => {
  if (isText.value)
    return [
      { k: "isi", label: "Edit", icon: "i-lucide-keyboard" },
      { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
      { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
      { k: "warna", label: "Warna", icon: "i-lucide-palette" },
    ];
  if (props.sel === "logo")
    return [
      { k: "logo", label: "Ganti", icon: "i-lucide-images" },
      ...(logo.value
        ? [
            { k: "crop", label: "Crop", icon: "i-lucide-crop" },
            { k: "bentuk", label: "Bentuk", icon: "i-lucide-shapes" },
            { k: "lukuran", label: "Ukuran", icon: "i-lucide-scaling" },
          ]
        : []),
    ];
  if (props.sel === "chip")
    return [{ k: "cukuran", label: "Ukuran", icon: "i-lucide-scaling" }];
  return [
    { k: "logo", label: "Logo", icon: "i-lucide-image" },
    { k: "gaya", label: "Gaya", icon: "i-lucide-palette" },
    { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
  ];
});
const toolLabel = computed(() =>
  isText.value
    ? "teks gift"
    : props.sel === "logo"
      ? "logo gift"
      : props.sel === "chip"
        ? "chip gift"
        : "kartu gift",
);
watch([() => props.sel, logo], () => {
  if (tool.value && !tools.value.some((t) => t.k === tool.value))
    tool.value = "";
});

const NAMES = {
  bank: "nama bank",
  number: "nomor rekening",
  holder: "atas nama",
};
const BASE = { bank: 13, number: 17, holder: 14 };
const SWATCHES = [
  "#1f2937",
  "#000000",
  "#ffffff",
  "#7c5a1e",
  "#c9a24d",
  "#96483e",
  "#b76b78",
  "#1e3a5f",
  "#2f6f5e",
  "#64748b",
];
const SIZES = [11, 13, 15, 17, 20, 24];
const clamp = (v, a, b, d) =>
  Math.min(b, Math.max(a, Math.round(Number(v) || d)));

// ── posisi (geser) bagian terpilih ──
const moved = computed(() => {
  const p = props.el.parts?.[props.sel];
  return !!(Number(p?.dx) || Number(p?.dy));
});
const anyMoved = computed(() =>
  Object.values(props.el.parts || {}).some(
    (p) => Number(p?.dx) || Number(p?.dy) || Number(p?.rot),
  ),
);
function resetPos() {
  // hanya posisi (putaran tetap)
  const all = { ...(props.el.parts || {}) };
  const { dx: _a, dy: _b, ...rest } = all[props.sel] || {};
  if (Object.keys(rest).length) all[props.sel] = rest;
  else delete all[props.sel];
  props.el.parts = all;
}
function resetAll() {
  props.el.parts = {};
  props.el.rot = 0;
}

// ── TEKS: gaya milik baris yang dipilih (bankFont / numberSize / holderColor …) ──
const f = computed(() => (isText.value ? props.sel : "number"));
const font = computed({
  get: () => props.el[f.value + "Font"] || "",
  set: (v) => {
    props.el[f.value + "Font"] = v;
  },
});
const color = computed({
  get: () => props.el[f.value + "Color"] || "",
  set: (v) => {
    props.el[f.value + "Color"] = v;
  },
});
const tsize = computed({
  get: () => Number(props.el[f.value + "Size"]) || BASE[f.value],
  set: (v) => {
    props.el[f.value + "Size"] = clamp(v, 9, 40, BASE[f.value]);
  },
});
const stepT = (d) => {
  tsize.value = tsize.value + d;
};
const preview = computed(() =>
  String(props.el[f.value] || NAMES[f.value] || ""),
);

// ── LOGO ──
const LOGO_SHAPES = [
  { value: "circle", label: "Lingkaran" },
  { value: "arch", label: "Lengkung" },
  { value: "rounded", label: "Kotak tumpul" },
  { value: "rect", label: "Kotak" },
]; // sama dengan bentuk foto di halaman lain
const lshape = computed({
  get: () => props.el.logoShape || "rounded",
  set: (v) => {
    props.el.logoShape = v;
  },
});
const lsize = computed({
  get: () => Number(props.el.logoSize) || 100,
  set: (v) => {
    props.el.logoSize = clamp(v, 40, 200, 100);
  },
});
const stepL = (d) => {
  lsize.value = lsize.value + d * 5;
};
const thumbStyle = computed(() => ({
  aspectRatio: lshape.value === "circle" ? "1" : "1.85",
  borderRadius:
    { circle: "50%", arch: "999px 999px 0 0", rect: "2px", rounded: "8px" }[
      lshape.value
    ] || "8px",
}));
// ── CHIP ──
const csize = computed({
  get: () => Number(props.el.chipSize) || 66,
  set: (v) => {
    props.el.chipSize = clamp(v, 30, 110, 66);
  },
});
const stepC = (d) => {
  csize.value = csize.value + d * 2;
};
// ── KARTU ──
const DOT = {
  silver: "#cbd5e1",
  gold: "#c9a24d",
  dark: "#1f2937",
  rose: "#e8a0b0",
};
const style = computed({
  get: () => props.el.style || "silver",
  set: (v) => {
    props.el.style = v;
  },
});
const showCopy = computed({
  get: () => props.el.showCopy !== false,
  set: (v) => {
    props.el.showCopy = !!v;
  },
});
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- ═══ TEKS ═══ -->
      <template v-if="isText">
        <!-- "Teks" tidak punya panel: mengetuknya langsung membuka keyboard dan mengetik di halaman (diatur GiftEditOverlay) -->
        <FontField
          v-if="tool === 'font'"
          v-model="font"
          :preview-text="preview"
          :size="tsize"
          :color="color"
        />
        <template v-else-if="tool === 'ukuran'">
          <div class="ts-size">
            <button
              type="button"
              class="ts-step"
              aria-label="Perkecil"
              @click="stepT(-1)"
            >
              −
            </button>
            <input
              v-model.number="tsize"
              type="range"
              min="9"
              max="40"
              step="1"
              class="ts-range"
              :aria-label="`Ukuran ${NAMES[f]}`"
            />
            <button
              type="button"
              class="ts-step"
              aria-label="Perbesar"
              @click="stepT(1)"
            >
              +
            </button>
            <span class="ts-val"
              ><input
                v-model.number="tsize"
                type="number"
                min="9"
                max="40"
                class="ts-num"
              />
              px</span
            >
          </div>
          <div class="ts-chips">
            <button
              v-for="s in SIZES"
              :key="s"
              type="button"
              class="ts-chip"
              :class="{ on: tsize === s }"
              @click="tsize = s"
            >
              {{ s }}
            </button>
          </div>
        </template>
        <ColorSwatches
          v-else-if="tool === 'warna'"
          v-model="color"
          :label="`Warna ${NAMES[f]}`"
          :title="`Pilih Warna ${NAMES[f]}`"
          default-value="#1f2937"
          :swatches="SWATCHES"
        />
      </template>

      <!-- ═══ LOGO ═══ -->
      <template v-else-if="sel === 'logo'">
        <template v-if="tool === 'logo'">
          <div class="ts-photo">
            <span
              class="ts-thumb"
              :class="{ empty: !logo }"
              :style="thumbStyle"
            >
              <img v-if="logo" :src="logo" alt="" style="object-fit: contain" />
              <UIcon v-else name="i-lucide-image" />
            </span>
            <div class="ts-photo-act">
              <button
                type="button"
                class="ts-main"
                @click="emit('pick', 'logo')"
              >
                <UIcon name="i-lucide-images" />
                {{ logo ? "Ganti logo bank" : "Pilih logo (Media)" }}
              </button>
              <button
                v-if="logo"
                type="button"
                class="ts-ghost"
                @click="el.logo = ''"
              >
                <UIcon name="i-lucide-trash-2" /> Hapus logo
              </button>
            </div>
          </div>
        </template>
        <template v-else-if="tool === 'crop'">
          <button type="button" class="ts-main" @click="emit('crop')">
            <UIcon name="i-lucide-crop" /> Crop logo
          </button>
        </template>
        <div
          v-else-if="tool === 'bentuk'"
          class="ts-chips"
          role="radiogroup"
          aria-label="Bentuk logo"
        >
          <button
            v-for="s in LOGO_SHAPES"
            :key="s.value"
            type="button"
            role="radio"
            class="ts-chip wide"
            :class="{ on: lshape === s.value }"
            :aria-checked="lshape === s.value"
            @click="lshape = s.value"
          >
            {{ s.label }}
          </button>
        </div>
        <div v-else-if="tool === 'lukuran'" class="ts-size">
          <button
            type="button"
            class="ts-step"
            aria-label="Perkecil logo"
            @click="stepL(-1)"
          >
            −
          </button>
          <input
            v-model.number="lsize"
            type="range"
            min="40"
            max="200"
            step="5"
            class="ts-range"
            aria-label="Ukuran logo"
          />
          <button
            type="button"
            class="ts-step"
            aria-label="Perbesar logo"
            @click="stepL(1)"
          >
            +
          </button>
          <span class="ts-val"
            ><input
              v-model.number="lsize"
              type="number"
              min="40"
              max="200"
              class="ts-num"
            />
            %</span
          >
        </div>
      </template>

      <!-- ═══ CHIP ═══ -->
      <div v-else-if="sel === 'chip' && tool === 'cukuran'" class="ts-size">
        <button
          type="button"
          class="ts-step"
          aria-label="Perkecil chip"
          @click="stepC(-1)"
        >
          −
        </button>
        <input
          v-model.number="csize"
          type="range"
          min="30"
          max="110"
          step="2"
          class="ts-range"
          aria-label="Ukuran chip"
        />
        <button
          type="button"
          class="ts-step"
          aria-label="Perbesar chip"
          @click="stepC(1)"
        >
          +
        </button>
        <span class="ts-val"
          ><input
            v-model.number="csize"
            type="number"
            min="30"
            max="110"
            class="ts-num"
          />
          px</span
        >
      </div>

      <!-- ═══ KARTU ═══ -->
      <template v-else>
        <template v-if="tool === 'logo'">
          <div class="ts-photo">
            <span
              class="ts-thumb"
              :class="{ empty: !logo }"
              :style="thumbStyle"
            >
              <img v-if="logo" :src="logo" alt="" style="object-fit: contain" />
              <UIcon v-else name="i-lucide-image" />
            </span>
            <div class="ts-photo-act">
              <button
                type="button"
                class="ts-main"
                @click="emit('pick', 'logo')"
              >
                <UIcon name="i-lucide-images" />
                {{ logo ? "Ganti logo bank" : "Pilih logo (Media)" }}
              </button>
              <button
                v-if="logo"
                type="button"
                class="ts-ghost"
                @click="el.logo = ''"
              >
                <UIcon name="i-lucide-trash-2" /> Hapus logo
              </button>
            </div>
          </div>
        </template>
        <template v-else-if="tool === 'gaya'">
          <div class="ts-chips" role="radiogroup" aria-label="Warna kartu">
            <button
              v-for="g in GIFT_STYLES"
              :key="g.value"
              type="button"
              role="radio"
              class="ts-chip wide"
              :class="{ on: style === g.value }"
              :aria-checked="style === g.value"
              @click="style = g.value"
            >
              <i class="ts-dot" :style="{ background: DOT[g.value] }" />{{
                g.label
              }}
            </button>
          </div>
          <div class="ts-row">
            <span class="ts-rowtxt"
              ><b>Tombol "Salin"</b
              ><small
                >Tamu bisa menyalin nomor rekening dengan satu ketukan</small
              ></span
            >
            <span class="ts-gap" />
            <button
              type="button"
              class="ts-switch"
              :class="{ on: showCopy }"
              role="switch"
              :aria-checked="showCopy"
              aria-label="Tampilkan tombol Salin"
              @click="showCopy = !showCopy"
            >
              <i />
            </button>
          </div>
          <button
            v-if="anyMoved"
            type="button"
            class="ts-ghost"
            @click="resetAll"
          >
            <UIcon name="i-lucide-undo-2" /> Kembalikan susunan kartu
          </button>
        </template>
        <AnimPanel v-else-if="tool === 'anim'" :el="el" />
      </template>

      <!-- posisi bagian (geser lewat ✥ atau seret di halaman) -->
      <button
        v-if="sel && moved"
        type="button"
        class="ts-ghost"
        @click="resetPos"
      >
        <UIcon name="i-lucide-undo-2" /> Kembalikan posisi
      </button>
    </div>
    <EditToolBar
      v-model="tool"
      toggle
      :tools="tools"
      :label="`Alat edit ${toolLabel}`"
    />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
<style scoped>
.ts-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 7px;
  vertical-align: -1px;
  border: 1px solid rgba(15, 23, 42, 0.2);
}
</style>
