<script setup>
// components/themes/PageGallery.vue
// Galeri foto bergrid (preset kolom). Tiap foto punya bentuk/frame sendiri (frames[i]) atau ikut el.frame.
// Di editor (pick=true) tiap foto bisa diklik satu per satu → emit "slot" (nomor foto) untuk diganti/diatur.
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { ANIM_NAME, GALLERY_PRESETS, GALLERY_ALIGN_CSS, GALLERY_MAX, galleryRatio, galleryFreeRects, galleryFreeHeight, freeNextRect, safeUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false }, // true = slot kosong tampil sebagai placeholder
  pick: { type: Boolean, default: false }, // true = tiap foto bisa diklik (editor)
  fill: { type: Boolean, default: false }, // true = 1 foto mengisi penuh kotak induk (dipakai foto biasa & pratinjau)
  demo: { type: Boolean, default: false }, // true = halaman preview tema → galeri yang belum diisi memakai foto contoh
  samples: { type: Array, default: () => [] }, // daftar foto contoh (urut slot) untuk mode demo
  animate: { type: Boolean, default: false }, // true = tampilan tamu: tiap foto muncul bergantian (bukan sekaligus)
  arrange: { type: Number, default: -1 }, // >= 0: susunan bebas diatur langsung di halaman (nomor frame terpilih)
  running: { type: Boolean, default: true } // false = animasi ditahan (halaman belum terlihat)
});
const emit = defineEmits(["slot", "rects"]);

const grid = ref(null);
let drag = null;
const lim = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)) * 10) / 10;
function down(e, i, size) {
  if (props.arrange < 0 || !isFree.value) return;
  e.stopPropagation();
  drag = { i, size, id: e.pointerId, x: e.clientX, y: e.clientY, r: { ...freeRects.value[i] }, u: 100 / grid.value.getBoundingClientRect().width, moved: false };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  emit("slot", i);
}
function drift(e) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  const dx = (e.clientX - d.x) * d.u, dy = (e.clientY - d.y) * d.u, r = d.r;
  if (!d.moved && Math.abs(dx) + Math.abs(dy) < 1) return;
  d.moved = true;
  const next = freeRects.value.map((c) => ({ ...c }));
  if (!d.size) Object.assign(next[d.i], { x: lim(r.x + dx, 0, 100 - r.w), y: lim(r.y + dy, 0, 300) });
  else if (galleryRatio(frameOf(d.i))) {
    const k = lim(100 * (r.w + dx) / r.w, 1400 / r.w, 100 * (100 - r.x) / r.w) / 100;
    Object.assign(next[d.i], { w: lim(r.w * k, 14, 100), h: lim(r.h * k, 8, 200) });
  } else Object.assign(next[d.i], { w: lim(r.w + dx, 14, 100 - r.x), h: lim(r.h + dy, 8, 200) });
  emit("rects", next);
}
const up = () => { drag = null; };

const preset = computed(() => GALLERY_PRESETS.find((p) => p.value === props.el.preset) || GALLERY_PRESETS[0]);
// Mode "Bebas": tiap frame diletakkan sendiri (x, y, w, h dalam 1% lebar galeri); di editor ada tile "+" untuk menambah frame
const isFree = computed(() => props.el.preset === "free");
const freeRects = computed(() => (isFree.value ? galleryFreeRects(props.el) : []));
const showAdd = computed(() => isFree.value && props.pick && freeRects.value.length < GALLERY_MAX);
const addRect = computed(() => (showAdd.value ? freeNextRect(freeRects.value) : null));
const freeH = computed(() => galleryFreeHeight(addRect.value ? [...freeRects.value, addRect.value] : freeRects.value));
const freeGridStyle = computed(() => ({ display: "block", position: "relative", height: 0, paddingBottom: `${freeH.value}%` }));
const freePos = (r) => ({ position: "absolute", left: `${r.x}%`, top: `${(r.y / freeH.value) * 100}%`, width: `${r.w}%`, height: `${(r.h / freeH.value) * 100}%` });
const addStyle = computed(() => (addRect.value ? freePos(addRect.value) : null));
const gridStyle = computed(() =>
  props.fill
    ? { gridTemplateColumns: "1fr", gridAutoRows: "1fr", height: "100%" }
    : { gridTemplateColumns: `repeat(${preset.value.cols}, 1fr)`, gridAutoRows: `${preset.value.u}px` }
);
const frameOf = (i) => props.el.frames?.[i] || props.el.frame || "round";
// Galeri yang SAMA SEKALI belum diisi tidak boleh tampil kosong:
//  - preview tema (demo) → memakai foto contoh;
//  - selain itu → kotak placeholder abu-abu (tata letak tetap terlihat).
// Galeri yang sebagian terisi: slot kosong tetap disembunyikan dari tamu.
const allEmpty = computed(() => !(props.el.photos || []).some((p) => safeUrl(p)));
const animOn = computed(() => props.animate && props.el.anim && ANIM_NAME.test(props.el.anim));
const cells = computed(() => {
  let k = 0; // urutan foto yang tampil → jeda muncul bergantian per foto
  return (isFree.value ? freeRects.value.map((rc) => [rc]) : preset.value.cells).map((d, i) => {
    const [c, cs, r, rs] = isFree.value ? [] : d;
    const f = frameOf(i);
    const src = safeUrl(props.el.photos?.[i]) || (props.demo && allEmpty.value ? safeUrl(props.samples?.[i]) : "");
    const order = src ? k++ : k;
    const ratio = props.fill || isFree.value ? null : galleryRatio(f);
    const al = GALLERY_ALIGN_CSS[props.el.align] || GALLERY_ALIGN_CSS.c;
    const fc = String(props.el.focus?.[i] || "");
    return {
      i,
      f,
      src,
      ratio: !!ratio,
      pos: /^\d{1,3}% \d{1,3}%$/.test(fc) ? fc : "",
      zoom: Math.min(3, Math.max(1, Number(props.el.zoom?.[i]) || 1)), // potong/perbesar foto (1 = normal)
      animCls: animOn.value ? ["animate__animated", `animate__${props.el.anim}`] : [],
      style: {
        ...(isFree.value ? freePos(d[0]) : { gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}` }),
        ...(ratio ? { "--rw": ratio[0], "--rh": ratio[1], alignItems: al[0], justifyContent: al[1] } : {}),
        ...((f === "polaroid" || f === "tape") ? { rotate: `${i % 2 ? 1.5 : -1.5}deg` } : {}), // properti `rotate` terpisah dari transform → tidak hilang oleh animasi masuk
        ...(animOn.value ? { animationDelay: `${(Number(props.el.delay) || 0) + order * 0.4}s`, "--animate-duration": `${Number(props.el.dur) || 1.4}s`, animationPlayState: props.running ? "running" : "paused" } : {})
      }
    };
  });
});

// posisi foto + zoom: titik fokus (x% y%) tetap di tempatnya saat diperbesar, jadi foto selalu memenuhi frame
const imgStyle = (c) => {
  if (!c.pos && c.zoom <= 1) return null;
  return { objectPosition: c.pos || undefined, ...(c.zoom > 1 ? { transform: `scale(${c.zoom})`, transformOrigin: c.pos || "50% 50%" } : {}) };
};
// ── Pratinjau foto (lightbox): hanya galeri di tampilan tamu. Klik foto → muncul besar, geser/scroll ke samping untuk foto berikutnya.
const canView = computed(() => !props.pick && !props.editable && !props.fill);
const filled = computed(() => cells.value.filter((c) => c.src));
const lbOpen = ref(false);
const lbIdx = ref(0);
const lbBox = ref(null);
async function openAt(k) {
  lbIdx.value = k;
  lbOpen.value = true;
  await nextTick();
  const b = lbBox.value;
  if (b) b.scrollLeft = k * b.clientWidth;
}
function onLbScroll() {
  const b = lbBox.value;
  if (b && b.clientWidth) lbIdx.value = Math.round(b.scrollLeft / b.clientWidth);
}
function lbGo(d) {
  const b = lbBox.value;
  if (!b) return;
  const n = Math.min(filled.value.length - 1, Math.max(0, lbIdx.value + d));
  b.scrollTo({ left: n * b.clientWidth, behavior: "smooth" });
}
function lbKey(e) {
  if (e.key === "Escape") lbOpen.value = false;
  else if (e.key === "ArrowRight") lbGo(1);
  else if (e.key === "ArrowLeft") lbGo(-1);
}
watch(lbOpen, (v) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = v ? "hidden" : "";
  if (v) window.addEventListener("keydown", lbKey); else window.removeEventListener("keydown", lbKey);
});
onBeforeUnmount(() => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = "";
  window.removeEventListener("keydown", lbKey);
});
function onCell(i, e) {
  if (props.pick) {
    e.stopPropagation();
    if (props.arrange >= 0 && i < freeRects.value.length) return; // sudah ditangani saat disentuh
    emit("slot", i);
    return;
  }
  if (!canView.value) return;
  const k = filled.value.findIndex((c) => c.i === i);
  if (k < 0) return;
  e.stopPropagation();
  openAt(k);
}
</script>

<template>
  <div ref="grid" class="pg-grid" :style="isFree ? freeGridStyle : gridStyle">
    <div
      v-for="c in cells" :key="c.i" class="pg-cell" :class="[`f-${c.f}`, c.animCls, { 'fr-ratio': c.ratio, hide: !c.src && !editable && !allEmpty, pick, view: canView && c.src }]" :style="c.style"
      :role="pick || (canView && c.src) ? 'button' : undefined" :aria-label="pick ? `Foto ${c.i + 1}: ketuk untuk mengganti` : canView && c.src ? `Lihat foto ${c.i + 1}` : undefined" @click="onCell(c.i, $event)"
      @pointerdown="down($event, c.i, false)" @pointermove="drift" @pointerup="up" @pointercancel="up"
    >
      <span v-if="arrange === c.i" class="pg-size" aria-label="Tarik untuk ubah ukuran" @pointerdown.stop="down($event, c.i, true)" />
      <div class="pg-in">
        <img v-if="c.src" :src="c.src" :style="imgStyle(c)" alt="" draggable="false" loading="lazy" @error="$event.target.style.visibility = 'hidden'" />
        <svg v-else class="pg-ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="1.8" /><path d="m21 15-4.5-4.5L8 19" /></svg>
        <span v-if="pick" class="pg-edit" aria-hidden="true">{{ c.src ? "Ganti" : "+ Foto" }}</span>
      </div>
    </div>

    <div v-if="showAdd" class="pg-cell pg-add" :style="addStyle" role="button" aria-label="Tambah frame foto" @click.stop="emit('slot', freeRects.length)"><span>+</span></div>

    <Teleport to="body">
      <div v-if="lbOpen" class="pg-lb" role="dialog" aria-modal="true" aria-label="Pratinjau foto" @click.self="lbOpen = false">
        <button type="button" class="pg-lb-x" aria-label="Tutup" @click="lbOpen = false">&times;</button>
        <div ref="lbBox" class="pg-lb-track" @scroll.passive="onLbScroll" @click.self="lbOpen = false">
          <div v-for="c in filled" :key="c.i" class="pg-lb-slide" @click.self="lbOpen = false">
            <img :src="c.src" alt="" draggable="false" />
          </div>
        </div>
        <button v-if="lbIdx > 0" type="button" class="pg-lb-nav prev" aria-label="Foto sebelumnya" @click="lbGo(-1)">&#8249;</button>
        <button v-if="lbIdx < filled.length - 1" type="button" class="pg-lb-nav next" aria-label="Foto berikutnya" @click="lbGo(1)">&#8250;</button>
        <div class="pg-lb-count">{{ lbIdx + 1 }} / {{ filled.length }}</div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pg-grid { display: grid; gap: 6px; width: 100%; }
.pg-cell { position: relative; min-width: 0; min-height: 0; box-sizing: border-box; }
.pg-cell.hide { visibility: hidden; }
.pg-add { display: flex; align-items: center; justify-content: center; border: 2px dashed #7ecec4; border-radius: 12px; background: rgba(126, 206, 196, .14); color: #0f766e; font: 700 26px/1 sans-serif; cursor: pointer; }
.pg-cell.pick { cursor: pointer; }
.pg-cell.view { cursor: zoom-in; }
.pg-in { position: relative; width: 100%; height: 100%; overflow: hidden; background: #d3dce0; color: #94a3b8; display: flex; align-items: center; justify-content: center; }
.pg-in img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pg-ph { width: 34%; max-width: 44px; height: auto; }
/* label kecil di tiap foto (hanya editor) → jelas bahwa foto ini bisa diklik satu per satu */
.pg-edit { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); font: 600 10px sans-serif; color: #fff; background: rgba(126, 206, 196, .92); border-radius: 999px; padding: 3px 8px; white-space: nowrap; pointer-events: none; }
.pg-cell.pick:hover .pg-in { outline: 2px solid rgba(47, 198, 218, .95); outline-offset: -2px; }

/* ── frame berukuran tetap (potret / lanskap / persegi / lebar / tinggi): muat penuh di dalam kotak layout, posisi mengikuti el.align ── */
.pg-cell.fr-ratio { display: flex; container-type: size; }
.pg-cell.fr-ratio .pg-in { flex: none; width: min(100cqw, calc(100cqh * var(--rw) / var(--rh))); height: min(100cqh, calc(100cqw * var(--rh) / var(--rw))); border-radius: 10px; }
@supports not (width: 1cqw) { .pg-cell.fr-ratio .pg-in { width: 100%; height: 100%; } }
/* ── bentuk / frame ── */
.f-rect .pg-in { border-radius: 0; }
.f-round .pg-in { border-radius: 12px; }
.f-squircle .pg-in { border-radius: 28px; }
.f-arch .pg-in { border-radius: 999px 999px 4px 4px; }
.f-oval .pg-in { border-radius: 50%; }
.f-pill .pg-in { border-radius: 999px; }
.f-leaf .pg-in { border-radius: 100% 0 100% 0; }
.f-blob .pg-in { border-radius: 58% 42% 55% 45% / 48% 58% 42% 52%; }
.f-hex .pg-in { clip-path: polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%); }
.f-heart .pg-in { -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E") center / contain no-repeat; }
.f-polaroid, .f-tape { background: #fff; padding: 5px 5px 20px; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22); }
.f-polaroid .pg-in, .f-tape .pg-in { border-radius: 1px; }
.f-tape::before { content: ""; position: absolute; top: -7px; left: 50%; width: 42px; height: 14px; margin-left: -21px; background: rgba(240, 222, 170, 0.88); transform: rotate(-3deg); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15); z-index: 1; }
.f-gold { padding: 3px; background: linear-gradient(135deg, #e9dcc0, #b99a5b 30%, #f3ead3 55%, #a98547 80%, #e4d3a8); border-radius: 5px; }
.f-gold .pg-in { border-radius: 2px; }
.f-double { padding: 4px; border: 1.5px solid #b76b78; border-radius: 6px; }
.f-double .pg-in { border-radius: 3px; }
.f-shadow { background: #fff; padding: 4px; border-radius: 8px; box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2); }
.f-shadow .pg-in { border-radius: 5px; }
/* pratinjau foto (lightbox) */
.pg-lb { position: fixed; inset: 0; z-index: 10000; background: rgba(10, 10, 12, 0.92); display: flex; align-items: center; justify-content: center; animation: pg-lb-in .25s ease-out; }
@keyframes pg-lb-in { from { opacity: 0; } to { opacity: 1; } }
.pg-lb-track { position: absolute; inset: 0; display: flex; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.pg-lb-track::-webkit-scrollbar { display: none; }
.pg-lb-slide { flex: 0 0 100%; width: 100%; height: 100%; scroll-snap-align: center; scroll-snap-stop: always; display: flex; align-items: center; justify-content: center; padding: 56px 12px; box-sizing: border-box; }
.pg-lb-slide img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px; user-select: none; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5); }
.pg-lb-x { position: absolute; top: 10px; right: 14px; z-index: 2; width: 40px; height: 40px; border: none; border-radius: 50%; background: rgba(255, 255, 255, 0.15); color: #fff; font-size: 26px; line-height: 1; cursor: pointer; }
.pg-lb-nav { position: absolute; top: 50%; z-index: 2; transform: translateY(-50%); width: 40px; height: 40px; border: none; border-radius: 50%; background: rgba(255, 255, 255, 0.15); color: #fff; font-size: 28px; line-height: 1; cursor: pointer; }
.pg-lb-nav.prev { left: 10px; }
.pg-lb-nav.next { right: 10px; }
.pg-lb-count { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); z-index: 2; color: #fff; font: 600 13px sans-serif; background: rgba(0, 0, 0, 0.45); border-radius: 999px; padding: 4px 12px; }
.pg-cell:has(.pg-size) { outline: 2px solid #2fc6da; z-index: 3; }
.pg-size { position: absolute; right: -12px; bottom: -12px; width: 28px; height: 28px; border-radius: 50%; background: #2fc6da; border: 3px solid #fff; z-index: 5; touch-action: none; }
.pg-grid:has(.pg-size) .pg-cell { touch-action: none; }
</style>
