<script setup>
// components/themes/SectionTemplate.vue
// Isi modal Tema 1 (tap to open): SELALU dirender dari TEMPLATE editor "Tambah Halaman" — polos, tanpa desain, animasi tetap jalan.
// Belum pilih template (layout bawaan lama) → otomatis memakai template bawaan section (lihat section-templates.js),
// jadi tidak ada lagi isi modal yang hanya bisa diedit teksnya saja.
// Halaman tersimpan di store.sectionContents[section].tpl.page (ikut simpan otomatis).
// Mode editor: klik elemen APA PUN (teks, foto, tombol, RSVP, countdown, gift, galeri, peta) → modal edit yang sama
// dengan editor "Tambah Halaman" (font, ukuran, warna, bold, italic, posisi/jarak, animasi, dst).
// Tampilan tamu: kalau halaman belum pernah tersimpan, dibuat sementara dari template bawaan + data undangan (tidak menulis ke store).
import { ref, computed, watch, nextTick, onBeforeUnmount } from "vue";
import { useElementSize } from "@vueuse/core";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { PAGE_STAGE, PAGE_FONT_URL, galleryN, galleryCount, galleryFreeRects, freeNextRect, gridToFree, galleryRatio, safeUrl, GALLERY_MAX, PAGE_FONTS } from "~/utils/page-defaults";
import { isCurved } from "~/utils/text-fx";
import { templatesFor, plainPage, effectiveLayout } from "~/utils/section-templates";
import PageStage from "~/components/themes/PageStage.vue";
import PageElementEditModal from "~/components/editor/PageElementEditModal.vue";

const props = defineProps({ section: { type: String, required: true }, editable: { type: Boolean, default: false } });
useHead({ link: [{ rel: "stylesheet", href: PAGE_FONT_URL }] });

const store = useUndanganStore();
const node = computed(() => store.sectionContents?.[props.section] || null);
const layoutKey = computed(() => effectiveLayout(props.section, node.value?.layout));
const stored = computed(() => {
  const t = node.value?.tpl;
  return t?.page && t.key === layoutKey.value ? t.page : null;
});

function build(key) {
  const t = templatesFor(props.section).find((x) => x.key === key);
  return t ? plainPage(t, props.section, store.undangan, node.value) : null;
}

// Mode editor: pastikan halaman template tersimpan di store (supaya semua perubahan elemen ikut tersimpan)
function ensure() {
  if (!props.editable || !store.sectionContents || stored.value) return;
  const key = layoutKey.value;
  const pg = build(key);
  if (!pg) return;
  if (!store.sectionContents[props.section]) store.sectionContents[props.section] = {};
  const n = store.sectionContents[props.section];
  n.tpl = { key, page: pg };
  n.layout = key;
}
watch([() => props.editable, layoutKey, stored], ensure, { immediate: true });

// Tampilan tamu tanpa halaman tersimpan → halaman sementara (dihitung ulang hanya bila data berubah)
const fallback = computed(() => (stored.value ? null : build(layoutKey.value)));
const page = computed(() => stored.value || fallback.value);

const box = ref(null);
const { width } = useElementSize(box);
const scale = computed(() => (width.value ? width.value / PAGE_STAGE.width : 1));
const measured = ref(0);
const wrapH = computed(() => Math.max(measured.value, 1) * scale.value);

const editor = ref(null);

// ── Reset layout (mode editor): tata letak, susunan & bentuk foto kembali ke bawaan template. ──
// Foto dan teks yang sudah diisi dibawa ke halaman baru (foto galeri menurut urutannya; teks/foto lain hanya bila jumlah elemennya sama).
// Setelah reset ada tombol "Urungkan" supaya kalau salah pencet bisa dikembalikan lagi.
const confirmReset = ref(false);
const undoSnap = ref("");
watch(layoutKey, () => { confirmReset.value = false; undoSnap.value = ""; });
const ofType = (pg, type) => (pg?.elements || []).filter((e) => e.type === type);
function carryContent(oldPage, newPage) {
  const oldG = ofType(oldPage, "gallery");
  ofType(newPage, "gallery").forEach((g, gi) => {
    const mine = (oldG[gi]?.photos || []).filter(Boolean);
    if (mine.length) g.photos = (g.photos || []).map((p, i) => mine[i] || p);
  });
  const oldT = ofType(oldPage, "text");
  const newT = ofType(newPage, "text");
  if (oldT.length === newT.length) newT.forEach((e, i) => { if (typeof oldT[i].text === "string") e.text = oldT[i].text; });
  const oldI = ofType(oldPage, "image");
  const newI = ofType(newPage, "image");
  if (oldI.length === newI.length) newI.forEach((e, i) => { if (!e.bind && oldI[i].src) e.src = oldI[i].src; });
}
function doReset() {
  const n = store.sectionContents?.[props.section];
  const fresh = build(layoutKey.value);
  if (!n || !fresh) { confirmReset.value = false; return; }
  const old = stored.value;
  undoSnap.value = old ? JSON.stringify(n.tpl) : "";
  if (old) carryContent(old, fresh);
  n.tpl = { key: layoutKey.value, page: fresh };
  n.layout = layoutKey.value;
  confirmReset.value = false;
}
function undoReset() {
  const n = store.sectionContents?.[props.section];
  if (!n || !undoSnap.value) return;
  n.tpl = JSON.parse(undoSnap.value);
  undoSnap.value = "";
}

// ── Atur susunan galeri langsung di halaman (sama dengan editor Tema 2): geser/ubah ukuran/putar/crop frame, urungkan, duplikat, lapisan, rapikan ──
const arrange = ref(null); // { id, sel, crop? }
const modalOpen = computed(() => !!editor.value?.modalOpen);
const padTo = (a, n, v) => Array.from({ length: n }, (_, i) => (a || [])[i] ?? v);
const elById = (id) => page.value?.elements?.find((e) => e.id === id);
function patchEl(id, patch) { const el = elById(id); if (el) Object.assign(el, patch); }
const arrEl = computed(() => (arrange.value ? elById(arrange.value.id) : null));
// galeri bergrid → mode Bebas (letak tiap foto sama seperti sebelumnya)
function toFreeEl(el) {
  if (el.preset === "free") return el;
  const n = galleryCount(el.preset);
  patchEl(el.id, { preset: "free", photos: padTo(el.photos, n, ""), frames: padTo(el.frames, n, ""), focus: padTo(el.focus, n, ""), zoom: padTo(el.zoom, n, 0), pos: gridToFree(el.preset) });
  return elById(el.id);
}
// tambah satu frame kosong; hasilnya nomor frame baru (-1 kalau sudah penuh)
function addFreeFrame(el0, anchor) {
  const el = toFreeEl(el0);
  if (!el) return -1;
  const n = (el.photos || []).length;
  if (n >= GALLERY_MAX) return -1;
  const rects = galleryFreeRects(el);
  patchEl(el.id, { photos: [...padTo(el.photos, n, ""), ""], frames: [...padTo(el.frames, n, ""), ""], focus: [...padTo(el.focus, n, ""), ""], zoom: [...padTo(el.zoom, n, 0), 0], pos: [...rects, freeNextRect(rects, anchor)] });
  return n;
}
function onSlot(ev) {
  if (!props.editable) return;
  let el = elById(ev.id);
  if (!el) return;
  if (el.preset !== "free") { el = toFreeEl(el); if (!el) return; }
  const sel = ev.slot >= galleryN(el) ? addFreeFrame(el) : ev.slot;
  if (sel < 0) return;
  const fresh = arrange.value?.id !== ev.id;
  if (!fresh) arrPush(); // sentuhan frame (mulai geser/ubah ukuran) → bisa diurungkan
  arrange.value = { id: ev.id, sel };
  if (fresh || modalOpen.value) editor.value?.openSlotEdit({ id: ev.id, slot: sel }); // pertama kali: panel foto/bentuk/animasi langsung terbuka
}
// Teks diketik langsung di halaman (tanpa modal) ala Canva; elemen lain tetap lewat modal
const NON_TEXT = ["image", "countdown", "giftcard", "map", "gallery", "rsvp", "button"];
function onEdit(id, part) {
  const el = elById(id);
  if (props.editable && el && !NON_TEXT.includes(el.type) && !isCurved(el)) { startText(id); return; }
  tedit.value = null;
  arrange.value = null;
  editor.value?.openEdit(id, part);
}
function onRects({ id, rects }) { patchEl(id, { pos: rects }); }
// crop foto langsung di frame (non-destruktif: fokus + zoom per foto)
function onCrop({ id, i, focus, zoom, start }) {
  if (start) return arrPush();
  const el = elById(id);
  if (!el) return;
  const n = galleryN(el), f = padTo(el.focus, n, ""), z = padTo(el.zoom, n, 0);
  f[i] = focus; z[i] = zoom;
  patchEl(id, { focus: f, zoom: z });
}
function onCropOpen({ id, slot }) {
  const el = elById(id);
  if (!el || !safeUrl(el.photos?.[slot])) return;
  arrange.value = { id, sel: slot, crop: true };
}
const arrPhoto = computed(() => (arrEl.value ? safeUrl(arrEl.value.photos?.[arrange.value.sel]) : ""));
const arrCropZoom = computed(() => Math.min(3, Math.max(1, Number(arrEl.value?.zoom?.[arrange.value?.sel]) || 1)));
function arrCropSet(zoom) {
  const el = arrEl.value, i = arrange.value.sel;
  if (!el) return;
  const z = Math.min(3, Math.max(1, Number(zoom) || 1));
  onCrop({ id: el.id, i, focus: String(el.focus?.[i] || ""), zoom: z > 1.001 ? Math.round(z * 100) / 100 : 0 });
}
function arrCropReset() { arrPush(); const el = arrEl.value; if (el) onCrop({ id: el.id, i: arrange.value.sel, focus: "", zoom: 0 }); }
const arrRot = computed(() => (arrEl.value ? Number(galleryFreeRects(arrEl.value)[arrange.value.sel]?.rot) || 0 : 0));
function arrStraighten() {
  const el = arrEl.value;
  if (!el) return;
  arrPush();
  patchEl(el.id, { pos: galleryFreeRects(el).map((r, k) => (k === arrange.value.sel ? { ...r, rot: 0 } : r)) });
}
watch(() => arrange.value?.sel, () => { if (arrange.value?.crop) arrange.value = { ...arrange.value, crop: false }; });
// riwayat (Urungkan)
const arrHist = ref([]);
const ARR_KEYS = ["photos", "frames", "focus", "zoom", "pos"];
const arrSnap = (el) => JSON.stringify(Object.fromEntries(ARR_KEYS.map((k) => [k, k === "pos" ? galleryFreeRects(el) : el[k] || []])));
function arrPush() {
  const el = arrEl.value;
  if (!el) return;
  const snap = arrSnap(el);
  if (arrHist.value.at(-1) !== snap) arrHist.value = [...arrHist.value.slice(-29), snap];
}
function arrUndo() {
  const el = arrEl.value;
  if (!el) return;
  const now = arrSnap(el);
  const h = [...arrHist.value];
  let snap = h.pop();
  while (snap === now && h.length) snap = h.pop();
  arrHist.value = h;
  if (!snap || snap === now) return;
  const data = JSON.parse(snap);
  patchEl(el.id, data);
  arrange.value = { ...arrange.value, sel: Math.min(arrange.value.sel, data.photos.length - 1) };
}
watch(() => arrange.value?.id, () => { arrHist.value = []; });
const arrCanUndo = computed(() => arrHist.value.length > 0 && !!arrEl.value && arrHist.value.some((h) => h !== arrSnap(arrEl.value)));
const arrN = computed(() => (arrEl.value ? galleryN(arrEl.value) : 0));
function arrAdd() { arrPush(); const sel = addFreeFrame(arrEl.value, arrange.value.sel); if (sel >= 0) arrange.value = { ...arrange.value, sel }; }
function arrDup() {
  const el = arrEl.value, i = arrange.value.sel, n = galleryN(el);
  if (n >= GALLERY_MAX) return;
  arrPush();
  const rects = galleryFreeRects(el), src = rects[i];
  const copy = { x: Math.min(src.x + 5, 100 - src.w), y: src.y + 5, w: src.w, h: src.h, ...(typeof src.rot === "number" ? { rot: src.rot } : {}) };
  const add = (a, v) => [...padTo(a, n, v), padTo(a, n, v)[i]];
  patchEl(el.id, { photos: add(el.photos, ""), frames: add(el.frames, ""), focus: add(el.focus, ""), zoom: add(el.zoom, 0), pos: [...rects, copy] });
  arrange.value = { ...arrange.value, sel: n };
}
// urutan = lapisan: nomor lebih besar tampil di atas
function arrOrder(d) {
  const el = arrEl.value, i = arrange.value.sel, n = galleryN(el), j = i + d;
  if (j < 0 || j >= n) return;
  arrPush();
  const sw = (a, v) => { const b = padTo(a, n, v); [b[i], b[j]] = [b[j], b[i]]; return b; };
  patchEl(el.id, { photos: sw(el.photos, ""), frames: sw(el.frames, ""), focus: sw(el.focus, ""), zoom: sw(el.zoom, 0), pos: sw(galleryFreeRects(el), null) });
  arrange.value = { ...arrange.value, sel: j };
}
// rapikan: susun ulang semua frame jadi grid rata (2–3 kolom), urutan tetap
function arrTidy() {
  const el = arrEl.value, n = galleryN(el);
  arrPush();
  const cols = n <= 2 ? n : n === 4 ? 2 : 3, gap = 2, w = Math.round(((100 - gap * (cols - 1)) / cols) * 10) / 10;
  const pos = [];
  let y = 0;
  for (let r = 0; r * cols < n; r++) {
    let rowH = 0;
    const inRow = Math.min(cols, n - r * cols);
    const x0 = Math.round(((100 - (inRow * w + gap * (inRow - 1))) / 2) * 10) / 10;
    for (let c = 0; c < inRow; c++) {
      const i = r * cols + c;
      const ratio = galleryRatio((el.frames || [])[i] || el.frame || "round");
      const h = ratio ? (w * ratio[1]) / ratio[0] : w;
      rowH = Math.max(rowH, h);
      pos[i] = { x: Math.round((x0 + c * (w + gap)) * 10) / 10, y: Math.round(y * 10) / 10, w, h: Math.round(h * 10) / 10 };
    }
    y += rowH + gap;
  }
  patchEl(el.id, { pos });
}
function arrDel() {
  const el = arrEl.value, i = arrange.value.sel, n = galleryN(el);
  if (n <= 1) return;
  arrPush();
  const cut = (a, v) => padTo(a, n, v).filter((_, k) => k !== i);
  patchEl(el.id, { photos: cut(el.photos, ""), frames: cut(el.frames, ""), focus: cut(el.focus, ""), zoom: cut(el.zoom, 0), pos: galleryFreeRects(el).filter((_, k) => k !== i) });
  arrange.value = { id: el.id, sel: 0 };
}
// ganti layout section → keluar dari mode atur susunan
watch(layoutKey, () => { arrange.value = null; });
watch(() => props.editable, (v) => { if (!v) arrange.value = null; });

// ── Edit teks langsung (Canva): keyboard muncul, ada bar atas keyboard, halaman mengecil mengikuti ruang yang tersisa ──
const tedit = ref(null); // id elemen teks yang sedang diketik
const tEl = computed(() => (tedit.value ? elById(tedit.value) : null));
const fontOpen = ref(false);
const vv = ref({ top: 0, height: 0 });
const canvasBox = ref(null);
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const tScale = computed(() => {
  if (!cw.value || !ch.value) return 0.5;
  return Math.max(0.3, Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24) / Math.max(mT.value, 1)));
});
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));
function syncVV() {
  const v = window.visualViewport;
  vv.value = v ? { top: v.offsetTop, height: v.height } : { top: 0, height: window.innerHeight };
}
function startText(id) {
  arrange.value = null;
  fontOpen.value = false;
  syncVV();
  tedit.value = id;
}
function endText() { tedit.value = null; fontOpen.value = false; }
watch(tedit, (id, old) => {
  if (!import.meta.client) return;
  if (id && !old) {
    window.visualViewport?.addEventListener("resize", syncVV);
    window.visualViewport?.addEventListener("scroll", syncVV);
  } else if (!id && old) {
    window.visualViewport?.removeEventListener("resize", syncVV);
    window.visualViewport?.removeEventListener("scroll", syncVV);
  }
});
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", syncVV);
  window.visualViewport?.removeEventListener("scroll", syncVV);
});
const refocus = () => nextTick(() => document.querySelector(".ps-inline")?.focus({ preventScroll: true }));
const fontLabel = computed(() => (PAGE_FONTS.find((f) => f.value === tEl.value?.font)?.label) || "Font");
function setFont(v) { if (tEl.value) tEl.value.font = v; refocus(); }
function bumpSize(d) { if (tEl.value) tEl.value.size = Math.min(120, Math.max(8, (Number(tEl.value.size) || 16) + d)); }
function toggle(k) { if (tEl.value) tEl.value[k] = !tEl.value[k]; }
const ALIGNS = ["left", "center", "right"];
const ALIGN_ICON = { left: "i-lucide-align-left", center: "i-lucide-align-center", right: "i-lucide-align-right" };
function cycleAlign() { if (tEl.value) tEl.value.align = ALIGNS[(ALIGNS.indexOf(tEl.value.align || "center") + 1) % 3]; }
function moreText() { const id = tedit.value; endText(); nextTick(() => editor.value?.openEdit(id)); }
watch(layoutKey, endText);
watch(() => props.editable, (v) => { if (!v) endText(); });
</script>

<template>
  <div v-if="page" ref="box" class="sec-tpl">
    <div class="sec-tpl-wrap" :style="{ height: wrapH + 'px' }">
      <PageStage
        :page="page" :scale="scale" :height="1" :data="store.undangan" :guest="store.undangan.namaTamu || ''"
        :editable="editable" :grow="!editable" active
        :arrange="arrange" @edit="onEdit" @edit-slot="onSlot" @gallery-rects="onRects" @gallery-crop="onCrop" @gallery-cropmode="onCropOpen" @measure="measured = $event"
      />
    </div>
    <div v-if="editable" class="sec-tpl-reset">
      <template v-if="undoSnap">
        <span>Layout dikembalikan ke bawaan.</span>
        <button type="button" class="str-btn" @click="undoReset"><UIcon name="i-lucide-undo-2" /> Urungkan</button>
      </template>
      <template v-else-if="confirmReset">
        <span>Kembalikan tata letak ke bawaan template?</span>
        <button type="button" class="str-btn str-danger" @click="doReset">Ya, reset</button>
        <button type="button" class="str-btn" @click="confirmReset = false">Batal</button>
      </template>
      <button v-else type="button" class="str-btn" @click="confirmReset = true"><UIcon name="i-lucide-rotate-ccw" /> Reset layout</button>
    </div>
    <!-- EDIT TEKS LANGSUNG (ala Canva): halaman mengecil di atas keyboard, bar pengaturan menempel di atas keyboard -->
    <Teleport to="body">
      <div v-if="editable && tEl" class="tx-ov" :style="ovStyle">
        <div ref="canvasBox" class="tx-canvas" @click.self="endText">
          <div class="tx-stagewrap" :style="{ width: PAGE_STAGE.width * tScale + 'px', height: Math.max(mT, 1) * tScale + 'px' }">
            <PageStage :page="page" :scale="tScale" :height="1" :data="store.undangan" :guest="store.undangan.namaTamu || ''" editable active :inline="tedit" @edit="onEdit" @measure="mT = $event" />
          </div>
        </div>
        <div v-if="fontOpen" class="tx-fonts" @mousedown.prevent>
          <button v-for="f in PAGE_FONTS" :key="f.value" type="button" :class="{ on: tEl.font === f.value }" :style="{ fontFamily: f.value }" @click="setFont(f.value)">{{ f.label }}</button>
        </div>
        <div class="tx-nav" role="toolbar" aria-label="Pengaturan teks" @mousedown.prevent>
          <button type="button" class="tx-btn" :class="{ on: fontOpen }" @click="fontOpen = !fontOpen"><span class="tx-font">{{ fontLabel }}</span></button>
          <div class="tx-size">
            <button type="button" aria-label="Kecilkan" :disabled="(tEl.size || 16) <= 8" @click="bumpSize(-1)"><UIcon name="i-lucide-minus" /></button>
            <span>{{ Math.round(tEl.size || 16) }} pt</span>
            <button type="button" aria-label="Besarkan" :disabled="(tEl.size || 16) >= 120" @click="bumpSize(1)"><UIcon name="i-lucide-plus" /></button>
          </div>
          <button type="button" class="tx-btn tx-b" :class="{ on: tEl.bold }" aria-label="Tebal" @click="toggle('bold')">B</button>
          <button type="button" class="tx-btn tx-i" :class="{ on: tEl.italic }" aria-label="Miring" @click="toggle('italic')">I</button>
          <button type="button" class="tx-btn" aria-label="Rata teks" @click="cycleAlign"><UIcon :name="ALIGN_ICON[tEl.align || 'center']" /></button>
          <label class="tx-btn tx-color" aria-label="Warna teks">
            <span>A</span><i :style="{ background: tEl.color || '#000000' }" />
            <input type="color" :value="/^#[0-9a-f]{6}$/i.test(tEl.color || '') ? tEl.color : '#000000'" @input="tEl.color = $event.target.value" @change="refocus" />
          </label>
          <button type="button" class="tx-btn" aria-label="Pengaturan lainnya (efek, animasi, jarak)" @click="moreText"><UIcon name="i-lucide-sliders-horizontal" /></button>
          <button type="button" class="tx-done" aria-label="Selesai" @click="endText"><UIcon name="i-lucide-check" /></button>
        </div>
      </div>
    </Teleport>
    <!-- ATUR SUSUNAN GALERI: toolbar ala Canva (sama dengan editor Tema 2) -->
    <Teleport to="body">
      <div v-if="editable && arrEl && !modalOpen" class="pe-arr" role="toolbar" aria-label="Atur susunan galeri">
        <template v-if="arrange.crop">
          <div class="pe-arr-head">
            <span class="pe-arr-badge">Crop foto {{ arrange.sel + 1 }}</span>
            <span class="pe-arr-hint">Geser foto untuk atur posisi · cubit atau pakai slider untuk zoom</span>
            <button type="button" class="pe-arr-ic" :disabled="!arrCanUndo" title="Urungkan" aria-label="Urungkan" @click="arrUndo"><UIcon name="i-lucide-undo-2" /></button>
            <button type="button" class="pe-arr-done" @click="arrange = { ...arrange, crop: false }"><UIcon name="i-lucide-check" /> Selesai</button>
          </div>
          <div class="pe-crop-row">
            <button type="button" class="pe-arr-ic" aria-label="Perkecil" :disabled="arrCropZoom <= 1" @click="arrPush(); arrCropSet(arrCropZoom - 0.25)"><UIcon name="i-lucide-zoom-out" /></button>
            <input type="range" class="pe-crop-range" min="1" max="3" step="0.01" :value="arrCropZoom" aria-label="Zoom foto" @pointerdown="arrPush" @input="arrCropSet($event.target.value)" />
            <button type="button" class="pe-arr-ic" aria-label="Perbesar" :disabled="arrCropZoom >= 3" @click="arrPush(); arrCropSet(arrCropZoom + 0.25)"><UIcon name="i-lucide-zoom-in" /></button>
            <span class="pe-crop-val">{{ Math.round(arrCropZoom * 100) }}%</span>
          </div>
          <div class="pe-arr-tools">
            <button type="button" :disabled="arrCropZoom === 1 && !arrEl.focus?.[arrange.sel]" @click="arrCropReset"><UIcon name="i-lucide-rotate-ccw" /><span>Atur ulang</span></button>
            <button type="button" @click="editor?.openSlotEdit({ id: arrange.id, slot: arrange.sel })"><UIcon name="i-lucide-image" /><span>Ganti foto</span></button>
          </div>
        </template>
        <template v-else>
          <div class="pe-arr-head">
            <span class="pe-arr-badge">Frame {{ arrange.sel + 1 }} / {{ arrN }}</span>
            <span class="pe-arr-hint">Seret = pindah · titik = ukuran · <b>⟲</b> = putar · ketuk 2× = crop</span>
            <button type="button" class="pe-arr-ic" :disabled="!arrCanUndo" title="Urungkan" aria-label="Urungkan" @click="arrUndo"><UIcon name="i-lucide-undo-2" /></button>
            <button type="button" class="pe-arr-done" @click="arrange = null"><UIcon name="i-lucide-check" /> Selesai</button>
          </div>
          <div class="pe-arr-tools">
            <button type="button" @click="editor?.openSlotEdit({ id: arrange.id, slot: arrange.sel })"><UIcon name="i-lucide-image" /><span>Ganti foto</span></button>
            <button type="button" :disabled="!arrPhoto" @click="arrange = { ...arrange, crop: true }"><UIcon name="i-lucide-crop" /><span>Crop</span></button>
            <button v-if="arrRot" type="button" @click="arrStraighten"><UIcon name="i-lucide-rotate-ccw" /><span>Luruskan</span></button>
            <button type="button" :disabled="arrN >= GALLERY_MAX" @click="arrAdd"><UIcon name="i-lucide-square-plus" /><span>Frame baru</span></button>
            <button type="button" :disabled="arrN >= GALLERY_MAX" @click="arrDup"><UIcon name="i-lucide-copy-plus" /><span>Duplikat</span></button>
            <button type="button" :disabled="arrange.sel >= arrN - 1" @click="arrOrder(1)"><UIcon name="i-lucide-bring-to-front" /><span>Ke depan</span></button>
            <button type="button" :disabled="arrange.sel <= 0" @click="arrOrder(-1)"><UIcon name="i-lucide-send-to-back" /><span>Ke belakang</span></button>
            <button type="button" @click="arrTidy"><UIcon name="i-lucide-layout-grid" /><span>Rapikan</span></button>
            <button type="button" @click="onEdit(arrange.id)"><UIcon name="i-lucide-sliders-horizontal" /><span>Lainnya</span></button>
            <button type="button" class="danger" :disabled="arrN <= 1" @click="arrDel"><UIcon name="i-lucide-trash-2" /><span>Hapus</span></button>
          </div>
        </template>
      </div>
    </Teleport>
    <PageElementEditModal v-if="editable" ref="editor" :page="page" designer center-others />
  </div>
</template>

<style scoped>
.sec-tpl { width: 100%; }
.sec-tpl-wrap { position: relative; width: 100%; }
.sec-tpl-reset { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; font-size: 12px; color: #475569; }
.str-btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #cfe9e5; background: #fff; color: #1a2e45; border-radius: 999px; padding: 7px 14px; font-size: 12px; font-weight: 700; cursor: pointer; }
.str-btn:hover { background: #f0faf9; border-color: #7ecec4; }
.str-danger { border-color: #fca5a5; background: #fff5f5; color: #b42318; }
.str-danger:hover { background: #fee2e2; border-color: #f87171; }

/* Toolbar atur susunan galeri (sama dengan editor Tema 2) */
.pe-arr { position: fixed; left: 0; right: 0; bottom: 0; z-index: 100010; max-width: 640px; margin: 0 auto; background: #fff; border-radius: 18px 18px 0 0; box-shadow: 0 -8px 30px rgba(15,23,42,.18); padding: 10px 8px calc(6px + env(safe-area-inset-bottom, 0px)); }
.pe-arr-head { display: flex; align-items: center; gap: 8px; padding: 0 4px 8px; }
.pe-arr-badge { flex-shrink: 0; height: 26px; padding: 0 10px; border-radius: 999px; background: #0f766e; color: #fff; font-size: 12px; font-weight: 700; line-height: 26px; }
.pe-arr-hint { flex: 1; min-width: 0; font-size: 11px; line-height: 1.3; color: #64748b; }
.pe-arr-hint b { color: #0f766e; }
.pe-arr-ic { flex-shrink: 0; width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; border: 1px solid #e2e8f0; background: #fff; color: #1a2e45; font-size: 18px; }
.pe-arr-ic:disabled { opacity: .35; }
.pe-arr-done { flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 12px; background: #1a2e45; color: #fff; font-size: 13px; font-weight: 700; }
.pe-arr-tools { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; border-top: 1px solid #e2e8f0; padding-top: 8px; -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%); mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%); }
.pe-arr-tools::-webkit-scrollbar { display: none; }
.pe-arr-tools button { flex: 1 0 auto; min-width: 66px; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px 4px; border-radius: 14px; background: transparent; color: #334155; font-size: 11px; font-weight: 600; -webkit-tap-highlight-color: transparent; transition: background-color .15s, transform .15s; }
.pe-arr-tools button :first-child { font-size: 22px; }
.pe-arr-tools button:active:not(:disabled) { background: #ccfbf1; color: #0f766e; transform: scale(.94); }
.pe-arr-tools button:disabled { opacity: .35; }
.pe-arr-tools button.danger { color: #b42318; }
.pe-crop-row { display: flex; align-items: center; gap: 8px; padding: 0 4px 8px; }
.pe-crop-range { flex: 1; min-width: 0; height: 40px; accent-color: #7c3aed; touch-action: pan-x; }
.pe-crop-val { flex-shrink: 0; min-width: 44px; text-align: right; font-size: 12px; font-weight: 700; color: #1a2e45; }

/* Edit teks langsung (ala Canva) */
.tx-ov { position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.tx-canvas { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.tx-stagewrap { position: relative; flex-shrink: 0; box-shadow: 0 6px 24px rgba(15, 23, 42, .22); background: #fff; }
.tx-fonts { display: flex; gap: 6px; overflow-x: auto; padding: 8px 10px; background: #fff; border-top: 1px solid #e2e8f0; scrollbar-width: none; }
.tx-fonts::-webkit-scrollbar { display: none; }
.tx-fonts button { flex: 0 0 auto; height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid #e2e8f0; background: #fff; color: #1a2e45; font-size: 16px; white-space: nowrap; }
.tx-fonts button.on { background: #1a2e45; color: #fff; border-color: #1a2e45; }
.tx-nav { display: flex; align-items: center; gap: 2px; padding: 8px 8px calc(8px + env(safe-area-inset-bottom, 0px)); background: #fff; border-top: 1px solid #e2e8f0; overflow-x: auto; scrollbar-width: none; }
.tx-nav::-webkit-scrollbar { display: none; }
.tx-btn { position: relative; flex: 0 0 auto; min-width: 42px; height: 42px; padding: 0 10px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; background: transparent; color: #1a2e45; font-size: 18px; -webkit-tap-highlight-color: transparent; }
.tx-btn.on { background: #ede9fe; color: #6d28d9; }
.tx-btn:active { background: #e2e8f0; }
.tx-font { font-size: 14px; font-weight: 600; max-width: 96px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tx-b { font-weight: 800; font-size: 20px; }
.tx-i { font-style: italic; font-family: Georgia, serif; font-size: 20px; }
.tx-size { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 2px; margin: 0 2px; background: #f1f5f9; border-radius: 12px; }
.tx-size span { min-width: 46px; text-align: center; font-size: 13px; font-weight: 700; color: #1a2e45; }
.tx-size button { width: 34px; height: 42px; display: inline-flex; align-items: center; justify-content: center; color: #1a2e45; font-size: 16px; }
.tx-size button:disabled { opacity: .3; }
.tx-color { flex-direction: column; gap: 2px; cursor: pointer; }
.tx-color span { font-weight: 800; font-size: 18px; line-height: 1; }
.tx-color i { display: block; width: 20px; height: 4px; border-radius: 2px; border: 1px solid rgba(0, 0, 0, .15); }
.tx-color input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
.tx-done { flex: 0 0 auto; margin-left: auto; width: 46px; height: 46px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1px solid #cbd5e1; color: #1a2e45; font-size: 22px; box-shadow: 0 2px 8px rgba(15, 23, 42, .12); }
</style>
