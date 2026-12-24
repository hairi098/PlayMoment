<script setup>
// components/editor/GalleryFreeCanvas.vue
// Kanvas mode "Bebas" ala Canva: seret frame untuk memindahkan, tarik titik di sudut/sisi frame yang dipilih untuk
// memperbesar / memperkecil (langsung, tanpa tombol). Bentuk tiap frame tampil apa adanya (bisa beda-beda per frame).
// Satuan rects = 1% lebar kanvas ({ x, y, w, h }), sama dengan el.pos di galeri.
import { computed, ref } from "vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import { galleryFreeHeight, galleryRatio } from "~/utils/page-defaults";

const props = defineProps({
  rects: { type: Array, required: true },
  photos: { type: Array, default: () => [] },
  frames: { type: Array, default: () => [] }, // bentuk per frame ("" = ikut bentuk bawaan)
  frame: { type: String, default: "round" }, // bentuk bawaan galeri
  selected: { type: Number, default: 0 },
});
const emit = defineEmits(["update:rects", "update:selected"]);

const box = ref(null);
const H = computed(() => galleryFreeHeight(props.rects));
const boxStyle = computed(() => ({ paddingBottom: `${H.value}%` }));
const frameOf = (i) => props.frames[i] || props.frame || "round";
const els = computed(() =>
  props.rects.map((_, i) => ({
    preset: "single",
    frame: frameOf(i),
    frames: [],
    photos: [props.photos[i] || ""],
  })),
);
const cells = computed(() =>
  props.rects.map((r, i) => ({
    i,
    r,
    ratio: !!galleryRatio(frameOf(i)),
    style: {
      left: `${r.x}%`,
      top: `${(r.y / H.value) * 100}%`,
      width: `${r.w}%`,
      height: `${(r.h / H.value) * 100}%`,
    },
  })),
);

// titik tarik: sudut = memperbesar/kecil proporsional; sisi = melebar/meninggi saja (hanya untuk frame yang bebas rasio)
const CORNERS = [
  { k: "nw", sx: -1, sy: -1 },
  { k: "ne", sx: 1, sy: -1 },
  { k: "se", sx: 1, sy: 1 },
  { k: "sw", sx: -1, sy: 1 },
];
const EDGES = [
  { k: "n", sx: 0, sy: -1 },
  { k: "e", sx: 1, sy: 0 },
  { k: "s", sx: 0, sy: 1 },
  { k: "w", sx: -1, sy: 0 },
];
const handlesOf = (c) =>
  c.ratio || c.r.w < 30 || c.r.h < 30 ? CORNERS : [...CORNERS, ...EDGES];

const r1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SNAP = 1.6; // tempel ke tepi / tengah kanvas kalau dekat
let drag = null;

function begin(e, i, mode, sx = 0, sy = 0) {
  const b = box.value?.getBoundingClientRect();
  const r = props.rects[i];
  if (!b || !b.width || !r) return;
  emit("update:selected", i);
  drag = {
    mode,
    i,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    r0: { ...r },
    u: 100 / b.width,
    sx,
    sy,
  };
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch (_) {
    /* abaikan */
  }
}
function put(i, patch) {
  const next = props.rects.map((r) => ({ ...r }));
  Object.assign(next[i], patch);
  emit("update:rects", next);
}
function move(e) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  const dx = (e.clientX - d.x) * d.u,
    dy = (e.clientY - d.y) * d.u,
    r0 = d.r0;
  if (d.mode === "move") {
    let x = clamp(r0.x + dx, 0, 100 - r0.w);
    let y = clamp(r0.y + dy, 0, 300);
    for (const t of [0, (100 - r0.w) / 2, 100 - r0.w])
      if (Math.abs(x - t) < SNAP) {
        x = t;
        break;
      }
    if (y < SNAP) y = 0;
    put(d.i, { x: r1(x), y: r1(y) });
    return;
  }
  const { sx, sy } = d;
  const maxW = Math.min(100, sx < 0 ? r0.x + r0.w : 100 - r0.x); // tidak boleh keluar kanvas
  const maxH = Math.min(200, sy < 0 ? r0.y + r0.h : 200);
  let w = r0.w,
    h = r0.h;
  if (sx && sy) {
    // sudut: skala proporsional
    const s0 = ((r0.w + sx * dx) / r0.w + (r0.h + sy * dy) / r0.h) / 2;
    const smin = Math.max(14 / r0.w, 8 / r0.h);
    const smax = Math.max(smin, Math.min(maxW / r0.w, maxH / r0.h));
    const s = clamp(s0, smin, smax);
    w = r0.w * s;
    h = r0.h * s;
  } else if (sx) w = clamp(r0.w + sx * dx, 14, Math.max(14, maxW));
  else if (sy) h = clamp(r0.h + sy * dy, 8, Math.max(8, maxH));
  put(d.i, {
    x: r1(sx < 0 ? r0.x + r0.w - w : r0.x),
    y: r1(sy < 0 ? r0.y + r0.h - h : r0.y),
    w: r1(w),
    h: r1(h),
  });
}
function end() {
  drag = null;
}
</script>

<template>
  <div class="fc-wrap">
    <div ref="box" class="fc-box" :style="boxStyle">
      <div
        v-for="c in cells"
        :key="c.i"
        class="fc-fr"
        :class="{ on: selected === c.i }"
        :style="c.style"
        role="button"
        :aria-label="`Frame ${c.i + 1}${selected === c.i ? ' (dipilih)' : ''}`"
        @pointerdown.prevent="begin($event, c.i, 'move')"
        @pointermove="move"
        @pointerup="end"
        @pointercancel="end"
      >
        <span class="fc-shape"
          ><PageGallery :el="els[c.i]" editable fill
        /></span>
        <span class="fc-n">{{ c.i + 1 }}</span>
        <template v-if="selected === c.i">
          <span
            v-for="h in handlesOf(c)"
            :key="h.k"
            class="fc-h"
            :class="`h-${h.k}`"
            :aria-label="`Ubah ukuran frame ${c.i + 1}`"
            @pointerdown.stop.prevent="begin($event, c.i, 'size', h.sx, h.sy)"
            @pointermove.stop="move"
            @pointerup.stop="end"
            @pointercancel.stop="end"
            ><i
          /></span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fc-wrap {
  padding: 12px 16px;
}
.fc-box {
  position: relative;
  width: 100%;
  height: 0;
  border: 1.5px dashed #cbd5e1;
  border-radius: 12px;
  background: #f8fafc;
  touch-action: none;
}
.fc-fr {
  position: absolute;
  box-sizing: border-box;
  z-index: 1;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.fc-fr:active {
  cursor: grabbing;
}
.fc-fr.on {
  z-index: 3;
}
.fc-fr.on::after {
  content: "";
  position: absolute;
  inset: -2px;
  border: 2px solid #00664b;
  border-radius: 4px;
  pointer-events: none;
}
.fc-shape {
  position: absolute;
  inset: 0;
  display: block;
  pointer-events: none;
}
.fc-n {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 2;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 999px;
  background: rgba(0, 72, 53, 0.85);
  color: #fff;
  font: 700 11px/20px sans-serif;
  text-align: center;
  pointer-events: none;
}
/* titik tarik: area sentuh 32px, tampilan titik kecil */
.fc-h {
  position: absolute;
  z-index: 4;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  touch-action: none;
}
.fc-h i {
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #fff;
  border: 2px solid #00664b;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.h-n i,
.h-s i {
  width: 22px;
  height: 9px;
}
.h-e i,
.h-w i {
  width: 9px;
  height: 22px;
}
.h-nw {
  left: 0;
  top: 0;
  cursor: nwse-resize;
}
.h-se {
  left: 100%;
  top: 100%;
  cursor: nwse-resize;
}
.h-ne {
  left: 100%;
  top: 0;
  cursor: nesw-resize;
}
.h-sw {
  left: 0;
  top: 100%;
  cursor: nesw-resize;
}
.h-n {
  left: 50%;
  top: 0;
  cursor: ns-resize;
}
.h-s {
  left: 50%;
  top: 100%;
  cursor: ns-resize;
}
.h-e {
  left: 100%;
  top: 50%;
  cursor: ew-resize;
}
.h-w {
  left: 0;
  top: 50%;
  cursor: ew-resize;
}
</style>
