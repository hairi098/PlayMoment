<script setup>
import { useSideWindow } from "~/utils/side-window";
// components/editor/ColorPickModal.vue
// Modal "Pilih Warna": area warna (saturasi/kecerahan), slider hue, slider transparansi (opacity), input hex, deretan warna cepat.
// Warna langsung diterapkan lewat v-model (hex "#rrggbb", atau "#rrggbbaa" kalau opacity < 100%); tidak ada tombol Simpan / Batal.
import { computed, ref, watch } from "vue";

const open = defineModel("open", { type: Boolean, default: false });
const windowEvents = useSideWindow(open);
const model = defineModel({ type: String, default: "#000000" });
const props = defineProps({
  defaultValue: { type: String, default: "#000000" },
  title: { type: String, default: "Pilih Warna" },
  alpha: { type: Boolean, default: true }, // false = tanpa slider opacity (selalu 100%)
});

const SWATCHES = [
  "#f44336",
  "#e91e63",
  "#9c27b0",
  "#673ab7",
  "#3f51b5",
  "#2196f3",
  "#03a9f4",
  "#00bcd4",
  "#009688",
  "#4caf50",
  "#8bc34a",
  "#cddc39",
  "#ffeb3b",
  "#ffc107",
  "#ff9800",
  "#ff5722",
  "#795548",
  "#9e9e9e",
  "#607d8b",
  "#a8b3c0",
  "#ffffff",
  "#dcdcdc",
  "#b0b0b0",
  "#8a8a8a",
  "#616161",
  "#2b2b2b",
  "#000000",
];

// ── konversi warna ──
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function normHex(v) {
  let t = String(v || "")
    .trim()
    .replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/i.test(t))
    t = t
      .split("")
      .map((c) => c + c)
      .join("");
  return /^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(t) ? `#${t.toLowerCase()}` : "";
}
// "#rrggbb" / "#rrggbbaa" → bagian warna (6 digit) + opacity 0..1
const rgbPart = (hex) => (normHex(hex) || "#000000").slice(0, 7);
const alphaPart = (hex) => {
  const n = normHex(hex);
  return n.length === 9 ? parseInt(n.slice(7, 9), 16) / 255 : 1;
};
const a2hex = (a) =>
  Math.round(clamp(a, 0, 1) * 255)
    .toString(16)
    .padStart(2, "0");
function hexToHsv(hex) {
  const h6 = rgbPart(hex);
  const r = parseInt(h6.slice(1, 3), 16) / 255,
    g = parseInt(h6.slice(3, 5), 16) / 255,
    b = parseInt(h6.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  let h = 0;
  if (d)
    h =
      mx === r
        ? (g - b) / d + (g < b ? 6 : 0)
        : mx === g
          ? (b - r) / d + 2
          : (r - g) / d + 4;
  return { h: h * 60, s: mx ? d / mx : 0, v: mx };
}
function hsvToHex(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const to = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(f(5))}${to(f(3))}${to(f(1))}`;
}

const h = ref(0),
  s = ref(0),
  v = ref(0),
  a = ref(1);
const hexText = ref("#000000");
function onOpen() {
  load(normHex(model.value) || normHex(props.defaultValue) || "#000000");
}
// hanya membaca model (tidak menulis) → membuka/menutup jendela tidak mengubah warna elemen
watch(open, (o) => o && onOpen(), { immediate: true });

function load(hex) {
  const c = hexToHsv(hex);
  h.value = c.h;
  s.value = c.s;
  v.value = c.v;
  a.value = props.alpha ? alphaPart(hex) : 1;
  hexText.value = compose();
}
function compose() {
  const base = hsvToHex(h.value, s.value, v.value);
  return props.alpha && a.value < 0.995 ? base + a2hex(a.value) : base;
}
function push() {
  const hex = compose();
  hexText.value = hex;
  model.value = hex;
}
const rgbBase = computed(() => hsvToHex(h.value, s.value, v.value));
const pct = computed(() => Math.round(a.value * 100));
// ── slider opacity ──
const alphaEl = ref(null);
function pickAlpha(e) {
  const b = alphaEl.value?.getBoundingClientRect();
  if (!b || !b.width) return;
  a.value = clamp((e.clientX - b.left) / b.width, 0, 1);
  push();
}
function alphaDown(e) {
  e.currentTarget.setPointerCapture?.(e.pointerId);
  pickAlpha(e);
}
function alphaMove(e) {
  if (e.buttons || e.pointerType === "touch") pickAlpha(e);
}
function onPct(e) {
  const n = Number(String(e.target.value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n)) return;
  a.value = clamp(n, 0, 100) / 100;
  push();
}

// ── area saturasi/kecerahan ──
const areaEl = ref(null);
function pickArea(e) {
  const b = areaEl.value?.getBoundingClientRect();
  if (!b || !b.width) return;
  s.value = clamp((e.clientX - b.left) / b.width, 0, 1);
  v.value = 1 - clamp((e.clientY - b.top) / b.height, 0, 1);
  push();
}
function areaDown(e) {
  e.currentTarget.setPointerCapture?.(e.pointerId);
  pickArea(e);
}
function areaMove(e) {
  if (e.buttons || e.pointerType === "touch") pickArea(e);
}
// ── slider hue ──
const hueEl = ref(null);
function pickHue(e) {
  const b = hueEl.value?.getBoundingClientRect();
  if (!b || !b.width) return;
  h.value = clamp((e.clientX - b.left) / b.width, 0, 1) * 360;
  push();
}
function hueDown(e) {
  e.currentTarget.setPointerCapture?.(e.pointerId);
  pickHue(e);
}
function hueMove(e) {
  if (e.buttons || e.pointerType === "touch") pickHue(e);
}
// pipet: ambil warna dari mana saja di layar (hanya browser yang punya EyeDropper API, mis. Chrome/Edge)
const canPick = typeof window !== "undefined" && "EyeDropper" in window;
async function eyeDrop() {
  try {
    const { sRGBHex } = await new window.EyeDropper().open();
    useSwatch(normHex(sRGBHex));
  } catch {
    /* dibatalkan dengan Esc */
  }
}
function onHex(e) {
  hexText.value = e.target.value;
  const n = normHex(e.target.value);
  if (n) {
    load(n);
    model.value = hexText.value = n;
  }
}
function onHexBlur() {
  hexText.value = normHex(hexText.value) || compose();
}
function useSwatch(c) {
  load(c + (props.alpha && a.value < 0.995 ? a2hex(a.value) : "")); // warna cepat tetap memakai opacity yang sedang dipilih
  model.value = hexText.value;
}
</script>

<template>
  <UModal
    v-model:open="open"
    :modal="false"
    :content="windowEvents"
    :title="title"
    :ui="{
      overlay: '!z-[100030] efb-side-ov',
      content:
        'efb-side-modal !z-[100031] w-[calc(100vw-32px)] max-w-[420px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      title: '!text-sm !leading-8 !font-bold !text-[#004835] dark:!text-[#004835]',
      header: '!min-h-0 !py-3 !px-4',
      close: '!top-3 !end-2.5',
    }"
  >
    <template #body>
      <div class="cp">
        <div
          ref="areaEl"
          class="cp-area"
          :style="{ background: `hsl(${h}, 100%, 50%)` }"
          @pointerdown="areaDown"
          @pointermove="areaMove"
        >
          <i class="cp-white" /><i class="cp-black" />
          <span
            class="cp-thumb"
            :style="{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }"
          />
        </div>

        <div class="cp-row">
          <span class="cp-now"><i :style="{ background: hexText }" /></span>
          <button
            v-if="canPick"
            type="button"
            class="cp-drop"
            title="Ambil warna dari layar"
            aria-label="Ambil warna dari layar"
            @click="eyeDrop"
          >
            <UIcon name="i-lucide-pipette" />
          </button>
          <div
            ref="hueEl"
            class="cp-hue"
            @pointerdown="hueDown"
            @pointermove="hueMove"
          >
            <span class="cp-hthumb" :style="{ left: `${(h / 360) * 100}%` }" />
          </div>
        </div>

        <div v-if="alpha" class="cp-row cp-arow">
          <span class="cp-alab">Opacity</span>
          <div
            ref="alphaEl"
            class="cp-alpha"
            @pointerdown="alphaDown"
            @pointermove="alphaMove"
          >
            <i
              class="cp-agrad"
              :style="{
                background: `linear-gradient(to right, transparent, ${rgbBase})`,
              }"
            />
            <span class="cp-hthumb" :style="{ left: `${a * 100}%` }" />
          </div>
          <span class="cp-pct"
            ><input
              :value="pct"
              inputmode="numeric"
              maxlength="3"
              aria-label="Opacity persen"
              @input="onPct"
            />%</span
          >
        </div>

        <div class="cp-hexrow">
          <input
            class="cp-hex"
            :value="hexText"
            maxlength="9"
            spellcheck="false"
            autocomplete="off"
            aria-label="Kode warna hex"
            @input="onHex"
            @blur="onHexBlur"
          />
          <small>hex</small>
        </div>

        <div class="cp-sw">
          <button
            v-for="c in SWATCHES"
            :key="c"
            type="button"
            class="cp-s"
            :class="{ on: hexText.slice(0, 7) === c }"
            :style="{ background: c }"
            :aria-label="c"
            @click="useSwatch(c)"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.cp {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.cp-area {
  position: relative;
  width: 100%;
  height: 170px;
  border-radius: 6px;
  overflow: hidden;
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}
.cp-white,
.cp-black {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.cp-white {
  background: linear-gradient(to right, #fff, rgba(255, 255, 255, 0));
}
.cp-black {
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #000);
}
.cp-thumb {
  position: absolute;
  width: 16px;
  height: 16px;
  margin: -8px 0 0 -8px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.45),
    0 1px 4px rgba(0, 0, 0, 0.4);
  pointer-events: none;
}
.cp-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.cp-drop {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  cursor: pointer;
}
.cp-drop:hover {
  background: #f1f5f9;
}
.cp-now {
  flex-shrink: 0;
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.15);
  overflow: hidden;
  background: repeating-conic-gradient(#d1d5db 0 25%, #fff 0 50%) 0 0 / 10px
    10px;
}
.cp-now i {
  position: absolute;
  inset: 0;
}
.cp-arow {
  gap: 10px;
}
.cp-alab {
  flex-shrink: 0;
  width: 52px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}
.cp-alpha {
  position: relative;
  flex: 1;
  height: 14px;
  border-radius: 999px;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  background: repeating-conic-gradient(#d1d5db 0 25%, #fff 0 50%) 0 0 / 10px
    10px;
}
.cp-agrad {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  pointer-events: none;
}
.cp-pct {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  color: #475569;
}
.cp-pct input {
  width: 40px;
  padding: 5px 4px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  text-align: center;
  font:
    600 12px/1 ui-monospace,
    monospace;
  outline: none;
}
.cp-pct input:focus {
  border-color: #1f8a6c;
}
.cp-hue {
  position: relative;
  flex: 1;
  height: 14px;
  border-radius: 999px;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  background: linear-gradient(
    to right,
    #f00,
    #ff0,
    #0f0,
    #0ff,
    #00f,
    #f0f,
    #f00
  );
}
.cp-hthumb {
  position: absolute;
  top: 50%;
  width: 18px;
  height: 18px;
  margin: -9px 0 0 -9px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #fff;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.35),
    0 1px 4px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.cp-hexrow {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}
.cp-hex {
  width: 120px;
  padding: 7px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font:
    600 13px/1 ui-monospace,
    monospace;
  color: #1f2937;
  text-align: center;
  outline: none;
}
.cp-hex:focus {
  border-color: #1f8a6c;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
}
.cp-hexrow small {
  width: 120px;
  text-align: center;
  font-size: 11px;
  color: #94a3b8;
}
.cp-sw {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(24px, 1fr));
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}
.cp-s {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  cursor: pointer;
  padding: 0;
}
.cp-s.on {
  outline: 2px solid #1f8a6c;
  outline-offset: 1px;
}
.cp-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
}
.cp-reset {
  border: 0;
  background: #d1d5db;
  color: #1f2937;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.cp-reset:hover {
  background: #c3c8d0;
}
.cp-save {
  border: 0;
  background: #007a5a;
  color: #fff;
  border-radius: 8px;
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.cp-save:hover {
  background: #00664b;
}
</style>

<style src="./side-window.css"></style>
