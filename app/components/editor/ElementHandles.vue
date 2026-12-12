<script setup>
// components/editor/ElementHandles.vue
// Penanda elemen terpilih ala Canva: bingkai, bar kecil di atas (Duplikat · Hapus) dan tombol Geser (✥) di bawah.
// Dipasang sebagai ANAK dari pembungkus halaman yang `position: relative` & TIDAK di-scale; mencari elemen lewat [data-eid].
// Geser: posisi elemen disimpan sebagai offset dx/dy (px koordinat halaman, dipakai lewat CSS `translate`) → tampil sama di semua layar.
// Ubah ukuran: titik di 4 sudut (foto = lebar & tinggi, teks/tombol/hitung mundur = ukuran huruf). Putar: tombol ⟳ (menempel ke 0° / 45° / 90°).
// Saat menyeret hanya style DOM yang diubah (ringan); nilai ditulis ke data SEKALI saat jari dilepas (autosave tidak dipicu berulang).
import { ref, onMounted, onBeforeUnmount, watch, computed } from "vue";

const props = defineProps({
  id: { type: String, required: true },
  scale: { type: Number, default: 1 },
  actions: { type: Boolean, default: true }, // false = hanya tombol geser
  el: { type: Object, default: null }, // data elemen → dipakai untuk ubah ukuran & putar (tanpa ini hanya geser)
  transform: { type: Boolean, default: true }, // false = sembunyikan titik ukuran & tombol putar (mis. saat mengetik)
  bodyDrag: { type: Boolean, default: true }, // true = elemen terpilih juga bisa diseret langsung (tidak hanya lewat tombol ✥)
  tick: { type: [Number, String], default: 0 } // ubah nilainya untuk memaksa hitung ulang posisi
});
const emit = defineEmits(["move", "duplicate", "delete"]);

const root = ref(null);
const box = ref(null);
const radius = ref("6px"); // bentuk bingkai pilihan = bentuk elemen (lengkung/oval/lingkaran tidak berubah jadi kotak)
const offset = ref(false); // elemen sedang bergeser dari posisi aslinya → tampilkan tombol "Kembalikan posisi"
const guide = ref(null); // garis bantu tengah halaman saat menyeret (px di dalam pembungkus)
let cont = null;
let timer = null;
let raf = 0;
let drag = null;

function targets() {
  const w = cont?.querySelector(`[data-eid="${window.CSS?.escape ? CSS.escape(props.id) : props.id}"]`);
  if (!w) return null;
  const inner = w.classList.contains("ps-el") ? w : w.firstElementChild || w; // tombol/foto: kotak aslinya, bukan pembungkus selebar halaman
  return { w, inner };
}
function measure() {
  const t = targets();
  if (!cont || !t) { box.value = null; return; }
  const cr = cont.getBoundingClientRect();
  const r = t.inner.getBoundingClientRect();
  const [ox, oy] = parseTranslate(t.w);
  const rt = parseFloat(getComputedStyle(t.w).rotate) || 0;
  offset.value = Math.abs(ox) + Math.abs(oy) > 0.5 || Math.abs(rt) > 0.5;
  const br = getComputedStyle(t.inner).borderRadius || "0px";
  const sc = props.scale || 1;
  radius.value = br.replace(/(-?\d*\.?\d+)px/g, (_, n) => `${(parseFloat(n) * sc + 3).toFixed(1)}px`) || "6px";
  const sc2 = props.scale || 1;
  const next = { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height, cw: cr.width, ch: cr.height, rot: rt, fw: t.inner.offsetWidth * sc2, fh: t.inner.offsetHeight * sc2 };
  const o = box.value;
  if (!o || Math.abs(o.x - next.x) > 0.5 || Math.abs(o.y - next.y) > 0.5 || Math.abs(o.w - next.w) > 0.5 || Math.abs(o.h - next.h) > 0.5 || o.rot !== next.rot || Math.abs(o.fw - next.fw) > 0.5 || Math.abs(o.fh - next.fh) > 0.5 || o.cw !== next.cw || o.ch !== next.ch) box.value = next;
}
const measureSoon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };

onMounted(() => {
  cont = root.value?.parentElement || null;
  measure();
  timer = setInterval(() => { if (!drag) measure(); }, 200); // ringan: dua getBoundingClientRect
  window.addEventListener("resize", measureSoon);
});
onBeforeUnmount(() => { clearInterval(timer); cancelAnimationFrame(raf); window.removeEventListener("resize", measureSoon); });
watch(() => [props.id, props.scale, props.tick], () => { measure(); measureSoon(); });

const BH = 48, MS = 44;
const BW = computed(() => (props.actions ? (offset.value ? 136 : 92) : 0));
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
const above = computed(() => !box.value || box.value.y - BH - 8 >= 4);
const barStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const x = clamp(b.x + b.w / 2 - BW.value / 2, 4, b.cw - BW.value - 4);
  const y = above.value ? b.y - BH - 8 : clamp(b.y + b.h + 8, 4, b.ch - BH - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const moveStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const x = clamp(b.x + b.w / 2 - MS / 2, 4, b.cw - MS - 4);
  const y = above.value ? clamp(b.y + b.h + 8, 4, b.ch - MS - 4) : clamp(b.y - MS - 8, 4, b.ch - MS - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const frameStyle = computed(() => {
  const b = box.value; if (!b) return {};
  if (!b.rot) return { left: `${b.x - 3}px`, top: `${b.y - 3}px`, width: `${b.w + 6}px`, height: `${b.h + 6}px`, borderRadius: radius.value };
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2; // diputar mengikuti elemen (kotak aslinya, bukan kotak pembungkus miring)
  return { left: `${cx - b.fw / 2 - 3}px`, top: `${cy - b.fh / 2 - 3}px`, width: `${b.fw + 6}px`, height: `${b.fh + 6}px`, borderRadius: radius.value, transform: `rotate(${b.rot}deg)` };
});
const rotStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const m = moveStyle.value;
  return { left: `${clamp((parseFloat(m.left) || 0) - (MS + 8) / 2, 4, b.cw - MS - 4)}px`, top: m.top };
});
const moveStyleShift = computed(() => {
  // tombol geser & putar berdampingan di bawah elemen; geser dipindah ke kanan supaya pasangannya tetap di tengah
  const m = moveStyle.value, b = box.value;
  if (!b || !canTransform.value) return m;
  return { ...m, left: `${clamp((parseFloat(m.left) || 0) + (MS + 8) / 2, 4, b.cw - MS - 4)}px` };
});

// ── geser ──
function parseTranslate(el) {
  const v = getComputedStyle(el).translate;
  if (!v || v === "none") return [0, 0];
  const [a, b] = v.split(" ");
  return [parseFloat(a) || 0, parseFloat(b) || 0];
}
function begin(cx, cy) {
  const t = targets();
  if (!t) return false;
  const stage = cont.querySelector(".ps-stage");
  const sr = (stage || cont).getBoundingClientRect();
  const r = t.inner.getBoundingClientRect();
  const s = props.scale || 1;
  const [x0, y0] = parseTranslate(t.w);
  // elemen boleh digeser sampai tersisa 40px di dalam halaman (tidak bisa hilang dari layar)
  drag = {
    t, s, x0, y0, cx0: (r.left + r.right) / 2, scx: sr.left + sr.width / 2, cl: cont.getBoundingClientRect().left, snapped: false,
    sx: cx, sy: cy, moved: false, x: x0, y: y0,
    minX: x0 + (sr.left + 40 - r.right) / s, maxX: x0 + (sr.right - 40 - r.left) / s,
    minY: y0 + (sr.top + 40 - r.bottom) / s, maxY: y0 + (sr.bottom - 40 - r.top) / s
  };
  return true;
}
function step(cx, cy, threshold = 2) {
  if (!drag) return;
  const dx = (cx - drag.sx) / drag.s, dy = (cy - drag.sy) / drag.s;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < threshold / drag.s) return;
  drag.moved = true;
  let nx = clamp(drag.x0 + dx, drag.minX, drag.maxX);
  // snap ke tengah halaman (garis bantu) bila titik tengah elemen dalam 6px dari tengah
  const off = drag.cx0 + (nx - drag.x0) * drag.s - drag.scx;
  const snap = Math.abs(off) < 6;
  if (snap) nx -= off / drag.s;
  if (snap && !drag.snapped) navigator.vibrate?.(8);
  drag.snapped = snap;
  guide.value = snap ? Math.round(drag.scx - drag.cl) : null;
  drag.x = Math.round(nx);
  drag.y = Math.round(clamp(drag.y0 + dy, drag.minY, drag.maxY));
  drag.t.w.style.translate = `${drag.x}px ${drag.y}px`;
  measureSoon();
}
function finish() {
  const d = drag;
  drag = null;
  guide.value = null;
  if (d?.moved) emit("move", { id: props.id, dx: d.x, dy: d.y });
  return !!d?.moved;
}
// tombol ✥
function down(e) {
  if (!begin(e.clientX, e.clientY)) return;
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.setPointerCapture?.(e.pointerId);
}
function moveEv(e) { step(e.clientX, e.clientY); }
function up() { finish(); }

// seret elemennya langsung (ketuk biasa tetap berfungsi; baru dianggap menyeret setelah bergeser > 6px)
let pending = null;
function suppressClick() {
  const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
  window.addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", stop, true), 350);
}
function bodyDown(e) {
  if (!props.bodyDrag || (e.pointerType === "mouse" && e.button !== 0)) return;
  const t = targets();
  if (!t || !t.w.contains(e.target)) return;
  pending = { x: e.clientX, y: e.clientY, id: e.pointerId, started: false };
  window.addEventListener("pointermove", bodyMove, { passive: false });
  window.addEventListener("pointerup", bodyUp);
  window.addEventListener("pointercancel", bodyUp);
}
function bodyMove(e) {
  if (!pending || e.pointerId !== pending.id) return;
  if (!pending.started) {
    if (Math.abs(e.clientX - pending.x) + Math.abs(e.clientY - pending.y) < 6) return;
    if (!begin(pending.x, pending.y)) { bodyUp(); return; }
    pending.started = true;
    document.activeElement?.blur?.(); // jangan memilih teks / membuka keyboard saat menyeret
  }
  e.preventDefault();
  step(e.clientX, e.clientY, 0);
}
function bodyUp() {
  window.removeEventListener("pointermove", bodyMove);
  window.removeEventListener("pointerup", bodyUp);
  window.removeEventListener("pointercancel", bodyUp);
  const was = pending?.started;
  pending = null;
  if (was && finish()) suppressClick();
}
// elemen terpilih tidak boleh ikut menggulir halaman saat disentuh-seret
function lockTouch(on) {
  const t = targets();
  if (t) t.w.style.touchAction = on ? "none" : "";
}
watch(() => [props.id, props.bodyDrag, box.value ? 1 : 0], () => lockTouch(props.bodyDrag), { flush: "post" });
onMounted(() => cont?.addEventListener("pointerdown", bodyDown, true));
onBeforeUnmount(() => { cont?.removeEventListener("pointerdown", bodyDown, true); lockTouch(false); bodyUp(); });

// ── ubah ukuran (titik sudut) & putar ──
const NO_TRANSFORM = ["map", "gallery", "rsvp", "giftcard", "layer"];
const canTransform = computed(() => !!props.el && props.transform && !NO_TRANSFORM.includes(props.el.type));
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
function snapshot(e) { return { w: Number(e.w) || 190, h: Number(e.h) || 250, size: Number(e.size) || 16 }; }
function applyScale(e, s0, f) {
  if (e.type === "image") { e.w = Math.round(clampN(s0.w * f, 40, 400)); e.h = Math.round(clampN(s0.h * f, 40, 520)); }
  else if (e.type === "button") e.size = Math.round(clampN(s0.size * f, 10, 40));
  else if (e.type === "countdown") e.size = Math.round(clampN(s0.size * f, 10, 48));
  else e.size = Math.round(clampN(s0.size * f, 8, 120));
}
function centerPt() {
  const b = box.value, cr = cont.getBoundingClientRect();
  return { cx: cr.left + b.x + b.w / 2, cy: cr.top + b.y + b.h / 2 };
}
let rz = null;
function rzDown(e) {
  if (!canTransform.value || !box.value) return;
  const c = centerPt();
  rz = { ...c, d0: Math.hypot(e.clientX - c.cx, e.clientY - c.cy) || 1, s0: snapshot(props.el) };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault(); e.stopPropagation();
}
function rzMove(e) {
  if (!rz) return;
  applyScale(props.el, rz.s0, clampN(Math.hypot(e.clientX - rz.cx, e.clientY - rz.cy) / rz.d0, 0.25, 5));
  measureSoon();
}
function rzUp() { rz = null; measureSoon(); }
let rt = null;
const ang = (e, c) => (Math.atan2(e.clientY - c.cy, e.clientX - c.cx) * 180) / Math.PI;
function rtDown(e) {
  if (!canTransform.value || !box.value) return;
  const c = centerPt();
  rt = { ...c, a0: ang(e, c), r0: Number(props.el.rot) || 0, snapped: false };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault(); e.stopPropagation();
}
function rtMove(e) {
  if (!rt) return;
  let r = rt.r0 + (ang(e, rt) - rt.a0);
  r = ((((r + 180) % 360) + 360) % 360) - 180;
  const near = Math.round(r / 45) * 45;
  const snap = Math.abs(r - near) < 4;
  if (snap) r = near;
  if (snap && !rt.snapped) navigator.vibrate?.(8);
  rt.snapped = snap;
  props.el.rot = Math.round(r);
  measureSoon();
}
function rtUp() { rt = null; measureSoon(); }

function resetPos() {
  const t = targets();
  if (t) { t.w.style.translate = ""; t.w.style.rotate = ""; }
  if (props.el && props.el.rot) props.el.rot = 0;
  emit("move", { id: props.id, dx: 0, dy: 0 });
  measureSoon();
}
</script>

<template>
  <div ref="root" class="eh-root">
    <template v-if="box">
      <div class="eh-frame" :style="frameStyle">
        <template v-if="canTransform">
          <span v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="eh-corner" :class="c" aria-label="Ubah ukuran" @pointerdown="rzDown" @pointermove="rzMove" @pointerup="rzUp" @pointercancel="rzUp"><i /></span>
        </template>
      </div>
      <div v-if="guide !== null" class="eh-guide" :style="{ left: guide + 'px' }" />
      <div v-if="actions" class="eh-bar" :style="{ ...barStyle, width: BW + 'px' }" role="toolbar" aria-label="Aksi elemen" @pointerdown.stop @mousedown.prevent>
        <button type="button" aria-label="Duplikat" title="Duplikat" @click.stop="emit('duplicate')"><UIcon name="i-lucide-copy-plus" /></button>
        <button v-if="offset" type="button" aria-label="Kembalikan posisi" title="Kembalikan posisi" @click.stop="resetPos"><UIcon name="i-lucide-rotate-ccw" /></button>
        <button type="button" class="danger" aria-label="Hapus" title="Hapus" @click.stop="emit('delete')"><UIcon name="i-lucide-trash-2" /></button>
      </div>
      <button v-if="canTransform" type="button" class="eh-move eh-rot" :style="rotStyle" aria-label="Putar elemen" title="Putar elemen" @pointerdown="rtDown" @pointermove="rtMove" @pointerup="rtUp" @pointercancel="rtUp" @mousedown.prevent><UIcon name="i-lucide-rotate-cw" /></button>
      <button type="button" class="eh-move" :style="moveStyleShift" aria-label="Geser elemen" title="Geser elemen" @pointerdown="down" @pointermove="moveEv" @pointerup="up" @pointercancel="up" @mousedown.prevent><UIcon name="i-lucide-move" /></button>
    </template>
  </div>
</template>

<style scoped>
.eh-root { position: absolute; inset: 0; z-index: 20; pointer-events: none; }
.eh-frame { position: absolute; border: 1.5px solid #7c3aed; pointer-events: none; }
.eh-corner { position: absolute; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; pointer-events: auto; touch-action: none; }
.eh-corner i { width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 2px solid #7c3aed; box-shadow: 0 1px 4px rgba(15, 23, 42, .35); }
.eh-corner.tl { left: -16px; top: -16px; cursor: nwse-resize; }
.eh-corner.tr { right: -16px; top: -16px; cursor: nesw-resize; }
.eh-corner.bl { left: -16px; bottom: -16px; cursor: nesw-resize; }
.eh-corner.br { right: -16px; bottom: -16px; cursor: nwse-resize; }
.eh-guide { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1.5px dashed #7c3aed; pointer-events: none; }
.eh-bar { position: absolute; display: flex; gap: 2px; padding: 4px; height: 48px; box-sizing: border-box; border-radius: 14px; background: #fff; box-shadow: 0 4px 16px rgba(15, 23, 42, .28); pointer-events: auto; }
.eh-bar button { flex: 1 1 0; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 10px; color: #1a2e45; font-size: 19px; -webkit-tap-highlight-color: transparent; }
.eh-bar button:active { background: #e2e8f0; }
.eh-bar button.danger { color: #dc2626; }
.eh-move { position: absolute; width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: #fff; color: #1a2e45; font-size: 21px; box-shadow: 0 4px 16px rgba(15, 23, 42, .28); pointer-events: auto; touch-action: none; cursor: grab; -webkit-tap-highlight-color: transparent; }
.eh-rot { cursor: grab; }
.eh-move:active { cursor: grabbing; background: #ede9fe; color: #6d28d9; }
</style>
