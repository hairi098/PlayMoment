<script setup>
import HistoryBar from "~/components/editor/HistoryBar.vue";
// components/editor/GalleryToolOverlay.vue
// Edit GALERI langsung di halaman (HP & tablet), gayanya sama dengan edit teks / tombol / foto — tanpa modal Simpan/Batal:
//  • halaman utuh di atas; frame foto bisa digeser, diubah ukuran, diputar langsung (ketuk 2× = crop)
//  • bar alat di bawah: Layout · Ganti · Bentuk · Crop · Frame · Animasi
//  • semua perubahan langsung ke data (simpan otomatis); "Selesai" menutup; tombol Back HP juga menutup
// Layout apa pun otomatis jadi "Bebas" (letak tiap frame sama seperti layout aslinya) supaya bisa digeser.
import { ref, computed, watch, onMounted, onBeforeUnmount, inject } from "vue";
import { useElementSize } from "@vueuse/core";
import {
  PAGE_STAGE, GALLERY_MAX, galleryN, galleryCount, galleryFreeRects, freeNextRect, gridToFree, galleryRatio, safeUrl, fillGallerySlots, gallerySlotRoom
} from "~/utils/page-defaults";
import { useBackClose } from "~/composables/useBackClose";
import { useTapOutside } from "~/composables/useTapOutside";
import PageStage from "~/components/themes/PageStage.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import { useAnimReplay } from "~/utils/anim-replay";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import GalleryLayoutCards from "~/components/editor/GalleryLayoutCards.vue";
import FlipPicker from "~/components/editor/FlipPicker.vue";
import PhotoFilterPicker from "~/components/editor/PhotoFilterPicker.vue";
import GalleryShapeChips from "~/components/editor/GalleryShapeChips.vue";
import AnimPicker from "~/components/editor/AnimPicker.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";
import ModalHeadBar from "~/components/editor/ModalHeadBar.vue";

const modalHead = inject("pageModalHead", null); // header modal Tema 1 (dari SectionTemplate); null = tidak ada
const headH = computed(() => (modalHead?.value ? 44 : 0));

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // galeri yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height },
  slot0: { type: Number, default: 0 } // frame yang terpilih saat dibuka (ketukan pada foto)
});
const emit = defineEmits(["close", "edit", "delete"]);
useBackClose(computed(() => true), () => emit("close"));

const patch = (o) => Object.assign(props.el, o);
const padTo = (a, n, v) => Array.from({ length: n }, (_, i) => (a || [])[i] ?? v);
const n = computed(() => galleryN(props.el));

// ── ruang di atas keyboard ──
const vv = ref({ top: 0, height: 0 });
function syncVV() { const v = window.visualViewport; vv.value = v ? { top: v.offsetTop, height: v.height } : { top: 0, height: window.innerHeight }; }
syncVV();
onMounted(() => { window.visualViewport?.addEventListener("resize", syncVV); window.visualViewport?.addEventListener("scroll", syncVV); });
onBeforeUnmount(() => { window.visualViewport?.removeEventListener("resize", syncVV); window.visualViewport?.removeEventListener("scroll", syncVV); });
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── skala halaman: selalu muat utuh ──
const canvasBox = ref(null);
useAnimReplay(() => canvasBox.value, () => props.el.id);
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const pageH = computed(() => Math.max(mT.value, props.stageHeight, 1));
const scale = computed(() => (!cw.value || !ch.value ? 0.5 : Math.max(0.2, Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24 - headH.value) / pageH.value))));

// ── galeri bergrid → mode Bebas (letak tiap frame sama seperti sebelumnya) ──
function toFree() {
  const e = props.el;
  if (e.preset === "free") return;
  const c = galleryCount(e.preset);
  patch({ preset: "free", photos: padTo(e.photos, c, ""), frames: padTo(e.frames, c, ""), focus: padTo(e.focus, c, ""), zoom: padTo(e.zoom, c, 0), fade: padTo(e.fade, c, 0), filters: padTo(e.filters, c, null), locks: padTo(e.locks, c, false), flips: padTo(e.flips, c, false), flipsV: padTo(e.flipsV, c, false), pos: gridToFree(e.preset) });
}
// tambah satu frame kosong (hasil: nomor frame baru, -1 kalau penuh)
function addFrame(anchor) {
  toFree();
  const e = props.el, c = (e.photos || []).length;
  if (c >= GALLERY_MAX) return -1;
  const rects = galleryFreeRects(e);
  patch({ photos: [...padTo(e.photos, c, ""), ""], frames: [...padTo(e.frames, c, ""), ""], focus: [...padTo(e.focus, c, ""), ""], zoom: [...padTo(e.zoom, c, 0), 0], fade: [...padTo(e.fade, c, 0), 0], filters: [...padTo(e.filters, c, null), null], locks: [...padTo(e.locks, c, false), false], flips: [...padTo(e.flips, c, false), false], flipsV: [...padTo(e.flipsV, c, false), false], pos: [...rects, freeNextRect(rects, anchor)] });
  return c;
}

const sel = ref(0);
const tool = ref("");
function reset() {
  hist.value = [];
  toFree();
  sel.value = props.slot0 >= n.value ? Math.max(0, addFrame()) : Math.max(0, props.slot0);
  tool.value = "";
}
onMounted(reset);
watch(() => props.el, reset);
watch(() => props.slot0, (v) => { if (Number.isInteger(v) && v >= 0 && v < n.value) sel.value = v; });

// ── riwayat (Urungkan) ──
const hist = ref([]);
const KEYS = ["photos", "frames", "focus", "zoom", "fade", "filters", "locks", "flips", "flipsV", "fx", "pos", "frame", "preset"];
const snap = (e) => JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, k === "pos" ? galleryFreeRects(e) : e[k] ?? (k === "frame" ? "round" : k === "fx" ? null : [])])));
function push() { const s = snap(props.el); if (hist.value.at(-1) !== s) hist.value = [...hist.value.slice(-29), s]; }
const canUndo = computed(() => hist.value.some((h) => h !== snap(props.el)));
function undo() {
  const now = snap(props.el);
  const h = [...hist.value];
  let s = h.pop();
  while (s === now && h.length) s = h.pop();
  hist.value = h;
  if (!s || s === now) return;
  const d = JSON.parse(s);
  patch(d);
  sel.value = Math.min(sel.value, d.photos.length - 1);
}

// ── kejadian dari halaman (PageStage mode atur) ──
const photo = computed(() => safeUrl(props.el.photos?.[sel.value]));
const crop = computed(() => false); // Crop sekarang lewat modal (PhotoCropModal), bukan geser di halaman
const arrange = computed(() => ({ id: props.el.id, sel: sel.value, crop: crop.value, actions: true }));
// picked=false: ketuk area kosong = hanya membatalkan pilihan galeri, mode edit (halaman + bar) tetap terbuka. Keluar lewat "Selesai" / Back.
const picked = ref(true);
function onStageEdit(id, part) { if (id === props.el.id) picked.value = true; else emit("edit", id, part); }
function onSlot(ev) {
  if (ev.id !== props.el.id) { emit("edit", ev.id); return; }
  picked.value = true;
  const s = ev.slot >= n.value ? addFrame() : ev.slot;
  if (s < 0) return;
  if (s === sel.value) push(); // sentuhan frame (mulai geser / ubah ukuran) → bisa diurungkan
  sel.value = s;
}
const onRects = ({ id, rects }) => { if (id === props.el.id) patch({ pos: rects }); };
function onCrop({ id, i, focus, zoom, start }) {
  if (id !== props.el.id) return;
  if (start) { push(); return; }
  const c = n.value, f = padTo(props.el.focus, c, ""), z = padTo(props.el.zoom, c, 0);
  f[i] = focus; z[i] = zoom;
  patch({ focus: f, zoom: z });
}
function onCropOpen({ id, slot }) {
  if (id !== props.el.id || !safeUrl(props.el.photos?.[slot])) return;
  sel.value = slot;
  tool.value = "";
  cropOpen.value = true; // ketuk 2× frame = buka modal Crop
}

// ── Layout ──
function onLayout(v) {
  if (!v || v === "free") return;
  push();
  const c = galleryCount(v), e = props.el;
  patch({ preset: "free", photos: padTo(e.photos, c, ""), frames: padTo(e.frames, c, ""), focus: padTo(e.focus, c, ""), zoom: padTo(e.zoom, c, 0), fade: padTo(e.fade, c, 0), filters: padTo(e.filters, c, null), locks: padTo(e.locks, c, false), flips: padTo(e.flips, c, false), flipsV: padTo(e.flipsV, c, false), pos: gridToFree(v) });
  sel.value = 0;
}

// ── Ganti foto (Media: pilih dulu, baru diterapkan setelah menekan "Pilih") ──
const pickerOpen = ref(false);
const pickerMax = computed(() => gallerySlotRoom(props.el.photos, sel.value, n.value));
function onMany(urls) {
  const list = (urls || []).map((u) => (safeUrl(u) ? String(u).trim() : "")).filter(Boolean);
  if (!list.length) return;
  push();
  patch({ photos: fillGallerySlots(padTo(props.el.photos, n.value, ""), sel.value, list, n.value) });
}
function clearPhoto() { push(); const a = padTo(props.el.photos, n.value, ""); a[sel.value] = ""; patch({ photos: a }); }

// ── Filter per foto ──
const slotFx = computed(() => props.el.filters?.[sel.value] || props.el.fx || undefined);
function setFilter(fx) {
  push();
  const a = padTo(props.el.filters, n.value, null).map((v) => v || props.el.fx || null);
  a[sel.value] = fx || null;
  patch({ filters: a, fx: null });
}
function filterAll() { push(); patch({ fx: slotFx.value || null, filters: [] }); }

// ── aksi di toolbar frame terpilih ──
function onAct({ id, act }) {
  if (id !== props.el.id) return;
  if (act === "copy") return frDup();
  if (act === "delete") return n.value > 1 ? frDel() : emit("delete");
  push();
  const a = padTo(props.el.locks, n.value, false);
  a[sel.value] = !a[sel.value];
  patch({ locks: a });
}

function flipSlot(dir) {
  push();
  const k = dir === "v" ? "flipsV" : "flips", a = padTo(props.el[k], n.value, false);
  a[sel.value] = !a[sel.value];
  patch({ [k]: a });
}

// ── Bentuk ──
const baseFrame = computed(() => props.el.frame || "round");
const frameOf = computed({
  get: () => props.el.frames?.[sel.value] || baseFrame.value,
  set: (v) => {
    push();
    const f = padTo(props.el.frames, n.value, "");
    f[sel.value] = v === baseFrame.value ? "" : v;
    patch({ frames: f });
  }
});
function shapeAll() { push(); patch({ frame: frameOf.value, frames: [] }); }
const previewFrame = computed(() => ({ preset: "single", frame: frameOf.value, frames: [], photos: [photo.value] }));

// ── Crop (modal) ──
const cropOpen = ref(false);
// rasio awal kotak crop = rasio frame yang dipilih (bisa diganti ke Bebas di modal)
const cropRatioInit = computed(() => {
  const r = galleryRatio(frameOf.value);
  if (r) return r[0] / r[1];
  const rc = galleryFreeRects(props.el)[sel.value];
  return rc && rc.h > 0 ? Math.min(5, Math.max(0.2, rc.w / rc.h)) : 0;
});
function onCropped(url) {
  push();
  const c = n.value, a = padTo(props.el.photos, c, ""), f = padTo(props.el.focus, c, ""), z = padTo(props.el.zoom, c, 0);
  a[sel.value] = url; f[sel.value] = ""; z[sel.value] = 0; // hasil crop sudah pas → posisi & zoom lama dibersihkan
  patch({ photos: a, focus: f, zoom: z });
}
// ketuk alat "Crop" → langsung buka modal (kalau frame belum ada foto, tampilkan petunjuk)
watch(tool, (v) => {
  if (v === "crop" && photo.value) { cropOpen.value = true; tool.value = ""; }
});

// ── Frame: baru · duplikat · urutan · rapikan · hapus ──
function frAdd() { push(); const s = addFrame(sel.value); if (s >= 0) sel.value = s; }
function frDup() {
  const e = props.el, i = sel.value, c = n.value;
  if (c >= GALLERY_MAX) return;
  push();
  const rects = galleryFreeRects(e), src = rects[i];
  const copy = { x: Math.min(src.x + 5, 100 - src.w), y: src.y + 5, w: src.w, h: src.h, ...(typeof src.rot === "number" ? { rot: src.rot } : {}) };
  const add = (a, v) => [...padTo(a, c, v), padTo(a, c, v)[i]];
  patch({ photos: add(e.photos, ""), frames: add(e.frames, ""), focus: add(e.focus, ""), zoom: add(e.zoom, 0), fade: add(e.fade, 0), filters: add(e.filters, null), locks: add(e.locks, false), flips: add(e.flips, false), flipsV: add(e.flipsV, false), pos: [...rects, copy] });
  sel.value = c;
}
function frOrder(d) {
  const e = props.el, i = sel.value, c = n.value, j = i + d;
  if (j < 0 || j >= c) return;
  push();
  const sw = (a, v) => { const b = padTo(a, c, v); [b[i], b[j]] = [b[j], b[i]]; return b; };
  patch({ photos: sw(e.photos, ""), frames: sw(e.frames, ""), focus: sw(e.focus, ""), zoom: sw(e.zoom, 0), fade: sw(e.fade, 0), filters: sw(e.filters, null), locks: sw(e.locks, false), flips: sw(e.flips, false), flipsV: sw(e.flipsV, false), pos: sw(galleryFreeRects(e), null) });
  sel.value = j;
}
function frTidy() {
  const e = props.el, c = n.value;
  push();
  const cols = c <= 2 ? c : c === 4 ? 2 : 3, gap = 2, w = Math.round(((100 - gap * (cols - 1)) / cols) * 10) / 10;
  const pos = [];
  let y = 0;
  for (let r = 0; r * cols < c; r++) {
    let rowH = 0;
    const inRow = Math.min(cols, c - r * cols);
    const x0 = Math.round(((100 - (inRow * w + gap * (inRow - 1))) / 2) * 10) / 10;
    for (let k = 0; k < inRow; k++) {
      const i = r * cols + k;
      const ratio = galleryRatio((e.frames || [])[i] || e.frame || "round");
      const h = ratio ? (w * ratio[1]) / ratio[0] : w;
      rowH = Math.max(rowH, h);
      pos[i] = e.locks?.[i] ? galleryFreeRects(e)[i] : { x: Math.round((x0 + k * (w + gap)) * 10) / 10, y: Math.round(y * 10) / 10, w, h: Math.round(h * 10) / 10 };
    }
    y += rowH + gap;
  }
  patch({ pos });
}
function frDel() {
  const e = props.el, c = n.value;
  if (c <= 1) return;
  push();
  const cut = (a, v) => padTo(a, c, v).filter((_, k) => k !== sel.value);
  patch({ photos: cut(e.photos, ""), frames: cut(e.frames, ""), focus: cut(e.focus, ""), zoom: cut(e.zoom, 0), fade: cut(e.fade, 0), filters: cut(e.filters, null), locks: cut(e.locks, false), flips: cut(e.flips, false), flipsV: cut(e.flipsV, false), pos: galleryFreeRects(e).filter((_, k) => k !== sel.value) });
  sel.value = 0;
}

const TOOLS = [
  { k: "layout", label: "Layout", icon: "i-lucide-layout-grid" },
  { k: "ganti", label: "Ganti", icon: "i-lucide-images" },
  { k: "filter", label: "Filter", icon: "i-lucide-wand-sparkles" },
  { k: "balik", label: "Balik", icon: "i-lucide-flip-horizontal" },
  { k: "bentuk", label: "Bentuk", icon: "i-lucide-shapes" },
  { k: "crop", label: "Crop", icon: "i-lucide-crop" },
  { k: "frame", label: "Frame", icon: "i-lucide-frame" },
  { k: "anim", label: "Animasi", icon: "i-lucide-play" }
];

function done() { document.activeElement?.blur?.(); emit("close"); }
// ketuk di luar galeri (latar halaman, area kosong) = batalkan pilihan galeri saja (tetap di mode edit)
function deselect() { done(); } // ketuk area kosong = tutup panel, toolbar, dan mode edit
watch(tool, (v) => { if (v) picked.value = true; }); // ketuk alat di bar = galeri terpilih lagi
useTapOutside(canvasBox, deselect, { ignore: props.designer ? ".ps-layer" : "" });
</script>

<template>
  <Teleport to="body">
    <div class="go-ov" :style="ovStyle">
      <div class="go-top" @mousedown.prevent @click.self="done">
        <HistoryBar back @back="done" />
        <span class="go-sp" style="flex:1 1 auto" aria-hidden="true" />
        <span class="go-acts">
          <button type="button" class="go-ic danger" :aria-label="n > 1 ? 'Hapus frame ini' : 'Hapus galeri'" :title="n > 1 ? 'Hapus frame ini' : 'Hapus galeri'" @click="n > 1 ? frDel() : emit('delete')"><UIcon name="i-lucide-trash-2" /></button>
          <button type="button" class="go-done" aria-label="Selesai" @click="done"><UIcon name="i-lucide-check" /><span>Selesai</span></button>
        </span>
      </div>

      <div ref="canvasBox" class="go-canvas">
        <div class="go-col" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px' }">
        <ModalHeadBar v-if="modalHead" :head="modalHead" />
        <div class="go-stagewrap" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px', height: pageH * scale + 'px', background: modalHead?.body }">
          <div class="go-clip">
            <PageStage :page="page" :scale="scale" :height="stageHeight" :data="data" :designer="designer" editable still active :arrange="picked ? arrange : null"
              @edit="onStageEdit" @edit-slot="onSlot" @gallery-rects="onRects" @gallery-act="onAct" @gallery-crop="onCrop" @gallery-cropmode="onCropOpen" @measure="mT = $event" />
          </div>
        </div>
        </div>
      </div>

      <div class="go-sheet">
        <div v-if="tool" class="go-panel">
          <!-- LAYOUT -->
          <template v-if="tool === 'layout'">
            <GalleryLayoutCards inline model-value="" @update:model-value="onLayout" />
            <p class="go-hint">Pilih susunan, lalu geser, ubah ukuran, atau putar frame langsung di halaman.</p>
          </template>

          <!-- GANTI FOTO -->
          <template v-else-if="tool === 'ganti'">
            <div class="go-slots" role="listbox" aria-label="Pilih frame">
              <button v-for="i in n" :key="i" type="button" class="go-slot" :class="{ on: sel === i - 1 }" role="option" :aria-selected="sel === i - 1" @click="sel = i - 1">
                <img v-if="safeUrl(el.photos?.[i - 1])" :src="safeUrl(el.photos[i - 1])" alt="" />
                <span v-else>+</span>
              </button>
            </div>
            <div class="go-row">
              <button type="button" class="go-main" @click="pickerOpen = true"><UIcon name="i-lucide-images" /> {{ photo ? "Ganti foto" : "Pilih dari Media" }}</button>
              <button v-if="photo" type="button" class="go-ghost" @click="clearPhoto"><UIcon name="i-lucide-trash-2" /> Hapus</button>
            </div>
          </template>

          <!-- FILTER -->
          <template v-else-if="tool === 'filter'">
            <PhotoFilterPicker row :fx="slotFx" :photo="photo || ''" @update:fx="setFilter" />
            <button type="button" class="go-ghost wide" @click="filterAll"><UIcon name="i-lucide-copy-check" /> Terapkan ke semua foto</button>
          </template>

          <!-- BALIK -->
          <FlipPicker v-else-if="tool === 'balik'" :h="!!el.flips?.[sel]" :v="!!el.flipsV?.[sel]" @toggle="flipSlot" />

          <!-- BENTUK -->
          <template v-else-if="tool === 'bentuk'">
            <GalleryShapeChips v-model="frameOf" :photo="photo" />
            <button type="button" class="go-ghost wide" @click="shapeAll"><UIcon name="i-lucide-copy-check" /> Samakan bentuk ini untuk semua foto</button>
          </template>

          <!-- CROP: tanpa foto → petunjuk; ada foto → langsung membuka modal Crop -->
          <template v-else-if="tool === 'crop'">
            <p class="go-hint">Pilih foto di frame ini dulu (alat Ganti), lalu tekan Crop.</p>
          </template>

          <!-- FRAME -->
          <template v-else-if="tool === 'frame'">
            <div class="go-grid">
              <button type="button" :disabled="n >= GALLERY_MAX" @click="frAdd"><UIcon name="i-lucide-square-plus" /><span>Frame baru</span></button>
              <button type="button" :disabled="n >= GALLERY_MAX" @click="frDup"><UIcon name="i-lucide-copy-plus" /><span>Duplikat</span></button>
              <button type="button" :disabled="sel >= n - 1" @click="frOrder(1)"><UIcon name="i-lucide-bring-to-front" /><span>Ke depan</span></button>
              <button type="button" :disabled="sel <= 0" @click="frOrder(-1)"><UIcon name="i-lucide-send-to-back" /><span>Ke belakang</span></button>
              <button type="button" @click="frTidy"><UIcon name="i-lucide-layout-grid" /><span>Rapikan</span></button>
              <button type="button" class="danger" :disabled="n <= 1" @click="frDel"><UIcon name="i-lucide-trash-2" /><span>Hapus frame</span></button>
              <button type="button" class="danger" @click="emit('delete')"><UIcon name="i-lucide-trash-2" /><span>Hapus galeri</span></button>
            </div>
            <p class="go-hint">Seret frame di halaman untuk memindahkan, tarik titik sudut untuk ukuran, ⟲ untuk memutar.</p>
          </template>

          <!-- ANIMASI -->
          <template v-else-if="tool === 'anim'">
            <AnimPicker v-model="el.anim" v-model:delay="el.delay" v-model:dur="el.dur" />
            <div class="go-two">
              <label class="go-field"><span class="go-lbl">Mulai setelah (detik)</span><input v-model.number="el.delay" type="number" min="0" max="10" step="0.1" class="go-num" /></label>
              <label class="go-field"><span class="go-lbl">Lama (detik)</span><input v-model.number="el.dur" type="number" min="0.2" max="5" step="0.1" class="go-num" /></label>
            </div>
          </template>
        </div>
        <EditToolBar v-model="tool" toggle :tools="TOOLS" label="Alat edit galeri" />
      </div>
    </div>
    <MediaPicker v-model:open="pickerOpen" multiple :max="pickerMax" @select-many="onMany" @select="(u) => onMany([u])" />
    <PhotoCropModal v-model:open="cropOpen" :src="photo || ''" :ratio="cropRatioInit" @done="onCropped" />
  </Teleport>
</template>

<style scoped>
.go-ov { position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.go-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 48px; padding: 6px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.go-name { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 700; color: #004835; letter-spacing: .01em; }
.go-acts { flex: 0 0 auto; }
.go-name small { font-weight: 500; font-size: 12px; color: #64748b; }
.go-acts { display: inline-flex; align-items: center; gap: 6px; }
.go-ic { width: 38px; height: 38px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; border: 0; background: #f1f5f9; color: #004835; font-size: 18px; -webkit-tap-highlight-color: transparent; }
.go-ic:disabled { opacity: .35; }
.go-ic.danger { color: #dc2626; }
.go-done { height: 38px; padding: 0 16px 0 12px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #00664b; border: 0; color: #fff; font-size: 14px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.go-done:active { background: #004835; }
.go-done :deep(svg) { width: 18px; height: 18px; }
.go-canvas { flex: 1 1 0; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.go-stagewrap { position: relative; flex-shrink: 0; margin: auto; border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); background: #fff; }
.go-clip { position: absolute; inset: 0; border-radius: 16px; overflow: hidden; }
.go-col { flex-shrink: 0; margin: auto; }
.go-col.hd { border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); }
.go-col .go-stagewrap { margin: 0; }
.go-stagewrap.hd { border-radius: 0 0 16px 16px; box-shadow: none; }
.go-stagewrap.hd .go-clip { border-radius: 0 0 16px 16px; }
.go-sheet { flex: 0 0 auto; background: #fff; border: 0; border-radius: 24px; box-shadow: 0 4px 22px rgba(15, 23, 42, .14); margin: 0 8px calc(8px + env(safe-area-inset-bottom, 0px)); padding: 10px 12px; max-height: 46%; overflow-x: hidden; overflow-y: auto; }
.go-panel { display: flex; flex-direction: column; gap: 12px; min-height: 84px; max-height: 26dvh; overflow-y: auto; padding: 8px 2px 10px; }
.go-hint { margin: 0; font-size: 12px; line-height: 1.45; color: #64748b; }
.go-row { display: flex; gap: 8px; }
.go-main { flex: 1; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 14px; border-radius: 12px; border: 0; background: #ccfbf1; color: #00664b; font-size: 14px; font-weight: 700; }
.go-main:active { background: #99f6e4; }
.go-ghost { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 14px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; }
.go-ghost.wide { width: 100%; }
.go-ghost:disabled { opacity: .4; }
.go-slots { display: flex; gap: 8px; overflow-x: auto; padding: 2px; scrollbar-width: none; }
.go-slots::-webkit-scrollbar { display: none; }
.go-slot { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 10px; overflow: hidden; border: 2px solid #e2e8f0; background: #f1f5f9; color: #94a3b8; font-size: 20px; display: inline-flex; align-items: center; justify-content: center; }
.go-slot.on { border-color: #00664b; box-shadow: 0 0 0 2px rgba(0, 102, 75, .2); }
.go-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.go-zoom { display: flex; align-items: center; gap: 10px; }
.go-range { flex: 1; min-width: 0; height: 32px; accent-color: #00664b; }
.go-step { flex: none; width: 44px; height: 44px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; font-size: 22px; line-height: 1; color: #004835; }
.go-step:disabled { opacity: .35; }
.go-val { flex: none; min-width: 44px; text-align: right; font-size: 13px; color: #64748b; }
.go-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.go-grid button { min-height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: 12px; border: 1px solid #e2e8f0; background: #fff; color: #004835; font-size: 11.5px; font-weight: 600; -webkit-tap-highlight-color: transparent; }
.go-grid button :deep(svg) { width: 20px; height: 20px; }
.go-grid button:active { background: #f1f5f9; }
.go-grid button:disabled { opacity: .35; }
.go-grid button.danger { color: #dc2626; }
.go-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.go-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.go-lbl { font-size: 12px; font-weight: 600; color: #64748b; }
.go-num { height: 40px; width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 16px; color: #004835; background: #fff; text-align: center; }
</style>
