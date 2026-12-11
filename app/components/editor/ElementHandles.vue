<script setup>
// components/editor/ElementHandles.vue
// Penanda elemen terpilih ala Canva: bingkai, bar kecil di atas (Duplikat · Hapus) dan tombol Geser (✥) di bawah.
// Dipasang sebagai ANAK dari pembungkus halaman yang `position: relative` & TIDAK di-scale; mencari elemen lewat [data-eid].
// Geser: posisi elemen disimpan sebagai offset dx/dy (px koordinat halaman, dipakai lewat CSS `translate`) → tampil sama di semua layar.
// Saat menyeret hanya style DOM yang diubah (ringan); nilai ditulis ke data SEKALI saat jari dilepas (autosave tidak dipicu berulang).
import { ref, onMounted, onBeforeUnmount, watch, computed } from "vue";

const props = defineProps({
  id: { type: String, required: true },
  scale: { type: Number, default: 1 },
  actions: { type: Boolean, default: true }, // false = hanya tombol geser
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
  offset.value = Math.abs(ox) + Math.abs(oy) > 0.5;
  const br = getComputedStyle(t.inner).borderRadius || "0px";
  const sc = props.scale || 1;
  radius.value = br.replace(/(-?\d*\.?\d+)px/g, (_, n) => `${(parseFloat(n) * sc + 3).toFixed(1)}px`) || "6px";
  const next = { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height, cw: cr.width, ch: cr.height };
  const o = box.value;
  if (!o || Math.abs(o.x - next.x) > 0.5 || Math.abs(o.y - next.y) > 0.5 || Math.abs(o.w - next.w) > 0.5 || Math.abs(o.h - next.h) > 0.5 || o.cw !== next.cw || o.ch !== next.ch) box.value = next;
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
const frameStyle = computed(() => (box.value ? { left: `${box.value.x - 3}px`, top: `${box.value.y - 3}px`, width: `${box.value.w + 6}px`, height: `${box.value.h + 6}px`, borderRadius: radius.value } : {}));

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

function resetPos() {
  const t = targets();
  if (t) t.w.style.translate = "";
  emit("move", { id: props.id, dx: 0, dy: 0 });
  measureSoon();
}
</script>

<template>
  <div ref="root" class="eh-root">
    <template v-if="box">
      <div class="eh-frame" :style="frameStyle" />
      <div v-if="guide !== null" class="eh-guide" :style="{ left: guide + 'px' }" />
      <div v-if="actions" class="eh-bar" :style="{ ...barStyle, width: BW + 'px' }" role="toolbar" aria-label="Aksi elemen" @pointerdown.stop @mousedown.prevent>
        <button type="button" aria-label="Duplikat" title="Duplikat" @click.stop="emit('duplicate')"><UIcon name="i-lucide-copy-plus" /></button>
        <button v-if="offset" type="button" aria-label="Kembalikan posisi" title="Kembalikan posisi" @click.stop="resetPos"><UIcon name="i-lucide-rotate-ccw" /></button>
        <button type="button" class="danger" aria-label="Hapus" title="Hapus" @click.stop="emit('delete')"><UIcon name="i-lucide-trash-2" /></button>
      </div>
      <button type="button" class="eh-move" :style="moveStyle" aria-label="Geser elemen" title="Geser elemen" @pointerdown="down" @pointermove="moveEv" @pointerup="up" @pointercancel="up" @mousedown.prevent><UIcon name="i-lucide-move" /></button>
    </template>
  </div>
</template>

<style scoped>
.eh-root { position: absolute; inset: 0; z-index: 20; pointer-events: none; }
.eh-frame { position: absolute; border: 1.5px solid #7c3aed; pointer-events: none; }
.eh-guide { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1.5px dashed #7c3aed; pointer-events: none; }
.eh-bar { position: absolute; display: flex; gap: 2px; padding: 4px; height: 48px; box-sizing: border-box; border-radius: 14px; background: #fff; box-shadow: 0 4px 16px rgba(15, 23, 42, .28); pointer-events: auto; }
.eh-bar button { flex: 1 1 0; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 10px; color: #1a2e45; font-size: 19px; -webkit-tap-highlight-color: transparent; }
.eh-bar button:active { background: #e2e8f0; }
.eh-bar button.danger { color: #dc2626; }
.eh-move { position: absolute; width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: #fff; color: #1a2e45; font-size: 21px; box-shadow: 0 4px 16px rgba(15, 23, 42, .28); pointer-events: auto; touch-action: none; cursor: grab; -webkit-tap-highlight-color: transparent; }
.eh-move:active { cursor: grabbing; background: #ede9fe; color: #6d28d9; }
</style>
