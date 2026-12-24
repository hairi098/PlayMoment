<script setup>
import { onMounted, onBeforeUnmount, onUpdated } from "vue";
import { closeSideWindows } from "~/utils/side-window";
// components/editor/ElementFloatBar.vue
// Toolbar melayang ala Canva (desktop): muncul di atas kanvas saat sebuah elemen diklik. Menggantikan panel "Pengaturan / Animasi / Layer" di kanan.
import { ref, computed, watch } from "vue";
import FontField from "~/components/editor/FontField.vue";
import ColorField from "~/components/editor/ColorField.vue";
import AnimPicker from "~/components/editor/AnimPicker.vue";
import TextEffectModal from "~/components/editor/TextEffectModal.vue";
import ButtonTargetField from "~/components/editor/ButtonTargetField.vue";
import GalleryLayoutCards from "~/components/editor/GalleryLayoutCards.vue";
import GalleryShapeChips from "~/components/editor/GalleryShapeChips.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";
import FlipPicker from "~/components/editor/FlipPicker.vue";
import PhotoFilterPicker from "~/components/editor/PhotoFilterPicker.vue";
import { GALLERY_MAX, galleryN, galleryCount, galleryFreeRects, freeNextRect, gridToFree, galleryRatio, safeUrl, fillGallerySlots, gallerySlotRoom, buttonTargetProxy, igUser } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  label: { type: String, default: "Objek" },
  canFront: { type: Boolean, default: true },
  canBack: { type: Boolean, default: true },
  data: { type: Object, default: () => ({}) }, // store.undangan (tujuan tombol terikat tema menulis ke sini)
  designer: { type: Boolean, default: false },
  labelBound: { type: Boolean, default: false }, // teks tombol terhubung data → diubah lewat pengaturan lengkap
  slotIndex: { type: Number, default: 0 }, // galeri: foto yang terpilih
  showSettings: { type: Boolean, default: false }, // teks yang isinya terhubung data: isi diubah lewat jendela pengaturan
});
const emit = defineEmits(["move", "patch", "duplicate", "delete", "settings", "done", "update:slotIndex", "busy"]);

const isText = computed(() => (props.el.type || "text") === "text");
const isImage = computed(() => props.el.type === "image");
const isBtn = computed(() => props.el.type === "button");
const isGallery = computed(() => props.el.type === "gallery");
// ── GALERI: alatnya menyatu di toolbar yang sama dengan elemen Foto ──
const gN = computed(() => (isGallery.value ? galleryN(props.el) : 0));
const gI = computed(() => Math.min(Math.max(0, props.slotIndex), Math.max(0, gN.value - 1))); // foto yang terpilih
// Foto tunggal memakai editor yang sama dengan galeri. Foto terikat data undangan (el.bind) membaca & menulis ke data.
const gPhoto = computed(() => safeUrl(isImage.value ? (props.el.bind ? props.data?.[props.el.bind] : props.el.src) : props.el.photos?.[gI.value]));
function setImage(url) {
  if (props.el.bind) props.data[props.el.bind] = url;
  else emit("patch", { src: url });
}
const flipH = computed(() => !!(isImage.value ? props.el.flip : props.el.flips?.[gI.value]));
const flipV = computed(() => !!(isImage.value ? props.el.flipV : props.el.flipsV?.[gI.value]));
const isFlipped = computed(() => flipH.value || flipV.value);
const padTo = (a, n, v) => Array.from({ length: n }, (_, i) => (a || [])[i] ?? v);
const gPatch = (o) => emit("patch", o);
const KEYS = { photos: "", frames: "", focus: "", zoom: 0, fade: 0, flips: false, flipsV: false, filters: null, locks: false };
const lists = (fn) => Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, fn(padTo(props.el[k], gN.value, v), v)]));
function gridPatch(preset) {
  const c = galleryCount(preset);
  return { preset: "free", ...Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, padTo(props.el[k], c, v)])), pos: gridToFree(preset) };
}
function ensureFree() { if (props.el.preset !== "free") gPatch(gridPatch(props.el.preset)); } // letak sama, tapi tiap frame bisa diatur
// Foto tunggal + pilih layout → menjadi galeri; foto yang sudah ada mengisi slot pertama. Sambungan data (el.bind) dipertahankan untuk foto pertama.
function imageToGallery(preset) { // tanpa preset = 1 frame seukuran foto aslinya (tampilan tetap)
  const c = preset ? galleryCount(preset) : 1;
  const w = Number(props.el.w) || 190, h = props.el.shape === "circle" ? w : Number(props.el.h) || 250;
  gPatch({
    type: "gallery", preset: "free", pos: preset ? gridToFree(preset) : [{ x: 0, y: 0, w: 100, h: Math.round((h / w) * 1000) / 10 }], ...(preset ? {} : { bw: w }),
    photos: padTo([gPhoto.value].filter(Boolean), c, ""), flips: padTo(props.el.flip ? [true] : [], c, false), flipsV: padTo(props.el.flipV ? [true] : [], c, false),
    frames: padTo([], c, ""), focus: padTo([], c, ""), zoom: padTo([], c, 0), fade: padTo(props.el.op != null ? [1 - props.el.op] : [], c, 0), op: undefined,
    filters: padTo(props.el.fx ? [props.el.fx] : [], c, null), fx: undefined, locks: padTo([], c, false),
    frame: props.el.look || (props.el.shape === "circle" ? "round" : props.el.shape || "oval"), src: "", look: "", flip: false, flipV: false,
  });
}
function openFrame() {
  if (!isImage.value) return toggle("frame");
  imageToGallery();
  emit("update:slotIndex", 0);
  pop.value = "frame";
}
function onLayout(v) { if (!v || v === "free") return; if (isImage.value) { imageToGallery(v); emit("update:slotIndex", 0); return; } gPatch(gridPatch(v)); emit("update:slotIndex", 0); }
const pickerOpen = ref(false);
const pickerMax = computed(() => (isGallery.value ? gallerySlotRoom(props.el.photos, gI.value, gN.value) : 1));
function onMany(urls) {
  const list = (urls || []).map((u) => (safeUrl(u) ? String(u).trim() : "")).filter(Boolean);
  if (!list.length) return;
  if (isImage.value) return setImage(list[0]);
  gPatch({ photos: fillGallerySlots(padTo(props.el.photos, gN.value, ""), gI.value, list, gN.value) });
}
const gShape = computed({
  get: () => (isImage.value ? props.el.look || "" : props.el.frames?.[gI.value] || props.el.frame || "round"),
  set: (v) => { if (isImage.value) return gPatch({ look: v }); const f = padTo(props.el.frames, gN.value, ""); f[gI.value] = v === (props.el.frame || "round") ? "" : v; gPatch({ frames: f }); },
});
const cropOpen = ref(false);
// selama jendela Media / Crop terbuka, induk menahan toolbar ini tetap terpasang (jendelanya bagian dari toolbar)
watch(() => pickerOpen.value || cropOpen.value, (v) => emit("busy", v));
function flipPhoto(dir) {
  const v = dir === "v";
  if (isImage.value) { const k = v ? "flipV" : "flip"; return gPatch({ [k]: !props.el[k] }); }
  const k = v ? "flipsV" : "flips", a = padTo(props.el[k], gN.value, false);
  a[gI.value] = !a[gI.value];
  gPatch({ [k]: a });
}
// filter per foto galeri (el.filters[i]); filter lama se-galeri (el.fx) dibagikan dulu ke tiap foto
const slotFx = computed(() => (isGallery.value ? props.el.filters?.[gI.value] || props.el.fx : props.el.fx) || undefined);
function setFilter(fx) {
  if (!isGallery.value) return gPatch({ fx });
  const a = padTo(props.el.filters, gN.value, null).map((v) => v || props.el.fx || null);
  a[gI.value] = fx || null;
  gPatch({ filters: a, fx: undefined });
}
const filterAll = () => gPatch({ filters: [], fx: slotFx.value });
const toggleFrameLock = () => { const a = padTo(props.el.locks, gN.value, false); a[gI.value] = !a[gI.value]; gPatch({ locks: a }); };
const cropRatio = computed(() => {
  const r = galleryRatio(gShape.value);
  if (r) return r[0] / r[1];
  if (isImage.value) {
    const w = Number(props.el.w) || 190;
    return w / (props.el.shape === "circle" ? w : Number(props.el.h) || 250);
  }
  const rc = galleryFreeRects(props.el)[gI.value];
  return rc && rc.h > 0 ? Math.min(5, Math.max(0.2, rc.w / rc.h)) : 0;
});
function onCropped(url) {
  if (isImage.value) return setImage(url);
  const next = lists((a) => a);
  next.photos[gI.value] = url; next.focus[gI.value] = ""; next.zoom[gI.value] = 0;
  gPatch(next);
}
function frAdd(copy) {
  ensureFree();
  const c = gN.value;
  if (c >= GALLERY_MAX) return;
  const rects = galleryFreeRects(props.el), src = rects[gI.value];
  const rect = copy ? { ...src, x: Math.min(src.x + 5, 100 - src.w), y: src.y + 5 } : freeNextRect(rects, gI.value);
  gPatch({ ...lists((a, v) => [...a, copy ? a[gI.value] : v]), pos: [...rects, rect] });
  emit("update:slotIndex", c);
}
function frOrder(d) {
  ensureFree();
  const i = gI.value, j = i + d;
  if (j < 0 || j >= gN.value) return;
  const sw = (a) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };
  gPatch({ ...lists(sw), pos: sw(galleryFreeRects(props.el)) });
  emit("update:slotIndex", j);
}
function frDel() {
  ensureFree();
  if (gN.value <= 1) return;
  const cut = (a) => a.filter((_, k) => k !== gI.value);
  gPatch({ ...lists(cut), pos: cut(galleryFreeRects(props.el)) });
  emit("update:slotIndex", 0);
}
const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Number(v) || d));
const ALIGNS = [
  { v: "left", i: "i-lucide-align-left", l: "Rata kiri" },
  { v: "center", i: "i-lucide-align-center", l: "Rata tengah" },
  { v: "right", i: "i-lucide-align-right", l: "Rata kanan" },
];
const alignNow = computed(() => ALIGNS.find((a) => a.v === (props.el.align || "center")) || ALIGNS[1]);
const cycleAlign = () => { props.el.align = ALIGNS[(ALIGNS.indexOf(alignNow.value) + 1) % ALIGNS.length].v; };
const size = computed({
  get: () => Math.round(Number(props.el.size) || 16),
  set: (v) => { props.el.size = clamp(v, 8, 160, 16); },
});
const bump = (d) => { size.value = size.value + d; };
const btnSize = computed({
  get: () => Math.round(Number(props.el.size) || 14),
  set: (v) => { props.el.size = clamp(v, 10, 30, 14); },
});
const opacity = computed({
  // galeri: transparansi per foto (el.fade[i], 0 = penuh); elemen lain: el.op
  get: () => {
    const all = props.el.op == null ? 1 : Number(props.el.op);
    return Math.round((isGallery.value ? all * (1 - (props.el.fade?.[gI.value] || 0)) : all) * 100);
  },
  set: (v) => {
    const n = Math.min(100, Math.max(0, Number(v))); // jangan pakai clamp(): 0 dianggap kosong lalu jadi 100
    if (!isGallery.value) { props.el.op = n >= 100 ? undefined : n / 100; return; }
    const base = props.el.op == null ? 0 : 1 - props.el.op; // nilai lama se-galeri dibagikan ke tiap foto
    const fade = Array.from({ length: gN.value }, (_, i) => (base ? base : props.el.fade?.[i] || 0));
    fade[gI.value] = (100 - n) / 100;
    gPatch({ fade, op: undefined });
  },
});

// popover: satu yang terbuka pada satu waktu
const pop = ref("");
// teks + tujuan tombol diedit di satu jendela kecil; perubahan langsung tersimpan
const target = computed(() => buttonTargetProxy(props.el, props.data));
watch(pop, (v, old) => { if (old === "teks" && props.el.type === "button" && props.el.ig) target.value.url = igUser(target.value.url); });
const fxOpen = ref(false);
const isSide = computed(() => !!pop.value && !["trans", "jarak", "pos", "flip"].includes(pop.value)); // ketiganya tetap kotak kecil di bawah toolbar (ala Canva), lainnya jendela samping
const SIDE_TITLE = { layout: "Layout", fx: "Filter foto", anim: "Animasikan", pos: "Posisi", trans: "Transparansi", jarak: "Jarak huruf & baris", bentuk: "Bentuk", frame: "Frame", teks: "Edit tombol" };
// Saat jendela samping terbuka, toolbar diperpendek: tombol setelah Transparansi pindah ke menu ⋯
const more = ref(false);
const moreRight = ref("16px");
function toggleMore(e) {
  const r = e.currentTarget.getBoundingClientRect();
  moreRight.value = `${Math.max(8, window.innerWidth - r.right)}px`;
  more.value = !more.value;
}
// pilih dari ⋯: jendela lama ditutup (fase capture), lalu tombol yang diketuk membuka jendelanya sendiri
function pickRest(e) {
  if (!more.value || !e.target.closest("button")) return;
  more.value = false;
  fxOpen.value = false;
  closeSideWindows();
}
function closeMore(e) {
  if (!e.target.closest?.(".efb-more, .efb-rest")) more.value = false;
}
// ketuk di mana saja di luar toolbar & jendelanya → jendela kecil / samping ditutup
function closePop(e) {
  if (e.target.closest?.(".efb-wrap, [role=dialog], [data-reka-popper-content-wrapper]")) return;
  pop.value = "";
}
onMounted(() => document.addEventListener("pointerdown", closePop, true));
onBeforeUnmount(() => document.removeEventListener("pointerdown", closePop, true));
onMounted(() => document.addEventListener("pointerdown", closeMore, true));
onBeforeUnmount(() => document.removeEventListener("pointerdown", closeMore, true));
// ⋮ hanya dipakai kalau toolbar tidak muat: coba tampilkan penuh, kalau terpotong baru diringkas
const wrapEl = ref(null);
const efbEl = ref(null);
let fitObs = null;
function fit() {
  const wrap = wrapEl.value, bar = efbEl.value;
  if (!wrap || !bar) return;
  wrap.classList.remove("compact");
  const cut = bar.scrollWidth > bar.clientWidth + 1;
  wrap.classList.toggle("compact", cut);
  if (!cut) more.value = false;
}
onMounted(() => {
  fitObs = new ResizeObserver(fit);
  fitObs.observe(wrapEl.value);
  fitObs.observe(efbEl.value);
  window.addEventListener("resize", fit);
  fit();
});
onUpdated(fit); // isi toolbar berganti (teks / gambar / tombol)
onBeforeUnmount(() => { fitObs?.disconnect(); window.removeEventListener("resize", fit); });
const toggle = (k) => { pop.value = pop.value === k ? "" : k; };
watch(() => props.el.id, () => { pop.value = ""; more.value = false; });
const keep = (e) => { if (!e.target.closest?.("input, textarea, select")) e.preventDefault(); }; // klik tombol tidak mencabut fokus ketik di halaman
</script>

<template>
  <Teleport to="body">
    <div ref="wrapEl" class="efb-wrap" @click.stop>
      <div ref="efbEl" class="efb" role="toolbar" :aria-label="`Alat ${label}`" @mousedown="keep">

        <!-- TEKS -->
        <template v-if="isText">
          <span class="efb-font"><FontField v-model="el.font" :preview-text="el.text" :size="Number(el.size) || 24" :color="el.color" :bold="el.bold" :italic="el.italic" /></span>
          <span class="efb-step">
            <button type="button" aria-label="Kecilkan" @click="bump(-1)"><UIcon name="i-lucide-minus" /></button>
            <input v-model.number="size" type="number" min="8" max="160" aria-label="Ukuran teks" />
            <button type="button" aria-label="Besarkan" @click="bump(1)"><UIcon name="i-lucide-plus" /></button>
          </span>
          <span class="efb-color" title="Warna teks"><ColorField v-model="el.color" default-value="#000000" /></span>
          <button type="button" class="efb-b" :class="{ on: el.bold }" title="Tebal" aria-label="Tebal" @click="el.bold = !el.bold"><UIcon name="i-lucide-bold" /></button>
          <button type="button" class="efb-b" :class="{ on: el.italic }" title="Miring" aria-label="Miring" @click="el.italic = !el.italic"><UIcon name="i-lucide-italic" /></button>
          <button type="button" class="efb-b" :class="{ on: el.underline }" title="Garis bawah" aria-label="Garis bawah" @click="el.underline = !el.underline"><UIcon name="i-lucide-underline" /></button>
          <button type="button" class="efb-b" :class="{ on: el.strike }" title="Coret" aria-label="Coret" @click="el.strike = !el.strike"><UIcon name="i-lucide-strikethrough" /></button>
          <button type="button" class="efb-b" :class="{ on: el.upper }" title="HURUF BESAR" aria-label="Huruf besar" @click="el.upper = !el.upper"><UIcon name="i-lucide-case-sensitive" /></button>
          <button type="button" class="efb-b" :title="alignNow.l" :aria-label="alignNow.l" @click="cycleAlign"><UIcon :name="alignNow.i" /></button>
          <button type="button" class="efb-b" :class="{ on: pop === 'jarak' }" title="Jarak huruf & baris" aria-label="Jarak" @click="toggle('jarak')"><UIcon name="i-lucide-text-cursor-input" /></button>
          <button type="button" class="efb-b" :class="{ on: pop === 'trans' }" title="Transparansi" aria-label="Transparansi" @click="toggle('trans')"><UIcon name="i-lucide-blend" /></button>
        </template>

        <!-- NON-TEKS -->
        <template v-else>
          <!-- TOMBOL: teks, tujuan link, warna langsung di toolbar -->
          <template v-if="isBtn">
            <button type="button" class="efb-t" :class="{ on: pop === 'teks' }" @click="toggle('teks')"><UIcon name="i-lucide-pencil" /> Edit tombol</button>
            <span class="efb-sep" />
            <span class="efb-clr" title="Warna tombol"><ColorField v-model="el.bg" default-value="#96483e" /><em>Tombol</em></span>
            <span class="efb-clr" title="Warna teks"><ColorField v-model="el.color" default-value="#ffffff" /><em>Teks</em></span>
            <span class="efb-step">
              <button type="button" aria-label="Kecilkan" @click="btnSize = btnSize - 1"><UIcon name="i-lucide-minus" /></button>
              <input v-model.number="btnSize" type="number" min="10" max="30" aria-label="Ukuran teks tombol" />
              <button type="button" aria-label="Besarkan" @click="btnSize = btnSize + 1"><UIcon name="i-lucide-plus" /></button>
            </span>
            <span class="efb-sep" />
          </template>
          <template v-if="isGallery || isImage">
            <button type="button" class="efb-t" @click="pickerOpen = true"><UIcon name="i-lucide-image-plus" /> Ganti gambar</button>
            <button type="button" class="efb-t" :class="{ on: pop === 'layout' }" @click="toggle('layout')">Layout</button>
            <button type="button" class="efb-t" :class="{ on: pop === 'bentuk' }" @click="toggle('bentuk')">Bentuk</button>
            <button type="button" class="efb-t" :disabled="!gPhoto" @click="pop = ''; cropOpen = true">Crop</button>
            <button type="button" class="efb-t" :class="{ on: isFlipped || pop === 'flip' }" :disabled="!gPhoto" @click="toggle('flip')"><UIcon name="i-lucide-flip-horizontal" /> Balik</button>
            <button type="button" class="efb-t" :class="{ on: pop === 'frame' }" @click="openFrame">Frame</button>
          </template>
          <button v-if="isImage && designer" type="button" class="efb-t" @click="emit('settings')">Bingkai</button>
          <button v-if="!isBtn && !isImage && !isGallery" type="button" class="efb-t" @click="emit('settings')"><UIcon name="i-lucide-settings-2" /> Pengaturan</button>
          <button v-if="isImage || isGallery" type="button" class="efb-t" :class="{ on: pop === 'fx' }" @click="toggle('fx')">Filter</button>
          <button type="button" class="efb-b" :class="{ on: pop === 'trans' }" title="Transparansi" aria-label="Transparansi" @click="toggle('trans')"><UIcon name="i-lucide-blend" /></button>
        </template>

        <span class="efb-sep" />
        <button type="button" class="efb-b efb-more" :class="{ on: more }" title="Lainnya" aria-label="Lainnya" :aria-expanded="more" @click="toggleMore"><UIcon name="i-lucide-ellipsis-vertical" /></button>
        <div class="efb-rest" :class="{ open: more }" :style="{ right: moreRight }" @click.capture="pickRest">
          <button v-if="isText" type="button" class="efb-t" :class="{ on: fxOpen }" @click="pop = ''; fxOpen = true">Efek</button>
          <button v-if="isText && showSettings" type="button" class="efb-t" @click="emit('settings')"><UIcon name="i-lucide-settings-2" /> Isi teks</button>
          <button type="button" class="efb-t" :class="{ on: pop === 'anim' }" @click="toggle('anim')">Animasikan</button>
          <button type="button" class="efb-t" :class="{ on: pop === 'pos' }" @click="toggle('pos')">Posisi</button>
        </div>
      </div>

      <!-- popover -->
      <div v-if="pop" :key="isSide ? pop : 'pop'" class="efb-pop" :class="{ side: isSide }" @mousedown="keep">
        <div v-if="isSide" class="efb-side-head">
          <strong>{{ SIDE_TITLE[pop] }}</strong>
          <button type="button" aria-label="Tutup" @click="pop = ''"><UIcon name="i-lucide-x" /></button>
        </div>
        <template v-if="pop === 'layout'">
          <GalleryLayoutCards inline large model-value="" @update:model-value="onLayout" />
        </template>
        <template v-else-if="pop === 'bentuk'">
          <p class="efb-h">{{ isImage ? "Bentuk foto" : `Bentuk foto ${gI + 1}` }}</p>
          <GalleryShapeChips v-model="gShape" :photo="gPhoto" />
          <button v-if="isImage && el.look" type="button" class="efb-reset" @click="gPatch({ look: '' })">Kembali ke bentuk asli</button>
          <button v-if="isGallery" type="button" class="efb-reset" @click="gPatch({ frame: gShape, frames: [] })">Terapkan ke semua foto</button>
        </template>
        <template v-else-if="pop === 'frame'">
          <p class="efb-h">Frame foto {{ gI + 1 }} dari {{ gN }}</p>
          <div class="efb-grid">
            <button type="button" :disabled="gN >= GALLERY_MAX" @click="frAdd(false)"><UIcon name="i-lucide-plus" /> Tambah</button>
            <button type="button" :disabled="gN >= GALLERY_MAX" @click="frAdd(true)"><UIcon name="i-lucide-copy" /> Duplikat</button>
            <button type="button" :disabled="gI >= gN - 1" @click="frOrder(1)"><UIcon name="i-lucide-bring-to-front" /> Ke depan</button>
            <button type="button" :disabled="gI <= 0" @click="frOrder(-1)"><UIcon name="i-lucide-send-to-back" /> Ke belakang</button>
            <button type="button" :disabled="!gPhoto" @click="onCropped('')"><UIcon name="i-lucide-image-off" /> Kosongkan</button>
            <button type="button" :disabled="gN <= 1" @click="frDel"><UIcon name="i-lucide-trash-2" /> Hapus frame</button>
            <button type="button" :class="{ on: el.locks?.[gI] }" @click="toggleFrameLock"><UIcon :name="el.locks?.[gI] ? 'i-lucide-lock' : 'i-lucide-lock-open'" /> {{ el.locks?.[gI] ? "Buka kunci" : "Kunci" }}</button>
          </div>
        </template>
        <template v-else-if="pop === 'fx'">
          <p v-if="isGallery" class="efb-h">Filter foto {{ gI + 1 }} dari {{ gN }}</p>
          <PhotoFilterPicker :fx="slotFx" :photo="gPhoto || ''" @update:fx="setFilter" />
          <button v-if="isGallery" type="button" class="efb-reset" @click="filterAll">Terapkan ke semua foto</button>
        </template>
        <template v-else-if="pop === 'flip'">
          <p class="efb-h">Balik foto</p>
          <FlipPicker :h="flipH" :v="flipV" @toggle="flipPhoto" />
        </template>
        <template v-else-if="pop === 'jarak'">
          <label class="efb-row">Jarak huruf <input type="range" min="-5" max="30" step="0.5" :value="el.ls || 0" @input="el.ls = +$event.target.value || undefined" /><b>{{ el.ls || 0 }}</b></label>
          <label class="efb-row">Jarak baris <input type="range" min="0.8" max="3" step="0.05" :value="el.lh || 1.2" @input="el.lh = +$event.target.value" /><b>{{ (el.lh || 1.2).toFixed(2) }}</b></label>
          <button type="button" class="efb-reset" @click="el.ls = undefined; el.lh = undefined">Atur ulang</button>
        </template>
        <template v-else-if="pop === 'trans'">
          <label class="efb-row">{{ isGallery ? `Transparansi foto ${gI + 1}` : "Transparansi" }} <input type="range" min="0" max="100" step="1" :value="opacity" @input="opacity = $event.target.value" /><b>{{ opacity }}%</b></label>
        </template>
        <template v-else-if="pop === 'teks'">
          <p class="efb-h">Teks tombol</p>
          <input v-if="!labelBound" v-model="el.label" class="efb-input" type="text" maxlength="40" placeholder="Teks tombol" aria-label="Teks tombol" @keydown.enter="pop = ''" />
          <template v-else>
            <p class="efb-hint">Teks tombol ini terhubung ke data undangan, jadi diubah lewat pengaturan lengkap.</p>
            <button type="button" class="efb-reset" @click="pop = ''; emit('settings')">Buka pengaturan lengkap</button>
          </template>
          <ButtonTargetField compact :draft="target" :locked="!!el.bindUrl" />
        </template>
        <template v-else-if="pop === 'anim'">
          <p class="efb-h">Gerakan saat muncul</p>
          <AnimPicker inline :model-value="el.anim || ''" :delay="el.delay || 0" :dur="el.dur || 1" @update:model-value="el.anim = $event" @update:delay="el.delay = clamp($event, 0, 10, 0)" @update:dur="el.dur = clamp($event, 0.2, 5, 1)" />
        </template>
        <template v-else-if="pop === 'pos'">
          <p class="efb-h">Urutan tumpukan</p>
          <div class="efb-grid">
            <button type="button" :disabled="!canFront" @click="emit('move', 1)"><UIcon name="i-lucide-bring-to-front" /> Ke depan</button>
            <button type="button" :disabled="!canBack" @click="emit('move', -1)"><UIcon name="i-lucide-send-to-back" /> Ke belakang</button>
          </div>
          <template v-if="isImage || isText || isGallery">
            <p class="efb-h">Putar & balik</p>
            <div class="efb-grid">
              <label class="efb-num">Putar ° <input type="number" min="-180" max="180" :value="el.rot || 0" @input="emit('patch', { rot: clamp($event.target.value, -180, 180, 0) })" /></label>
            </div>
          </template>
          <p class="efb-hint">Seret objek di halaman untuk memindahkannya.</p>
        </template>
      </div>
    </div>
    <template v-if="isGallery || isImage">
      <MediaPicker v-model:open="pickerOpen" :multiple="isGallery" :max="pickerMax" @select-many="onMany" @select="(u) => onMany([u])" />
      <PhotoCropModal v-model:open="cropOpen" :src="gPhoto || ''" :ratio="cropRatio" @done="onCropped" />
    </template>
    <TextEffectModal v-if="isText" v-model:open="fxOpen" :el="el" />
  </Teleport>
</template>

<style scoped>
.efb-wrap { position: fixed; top: 62px; left: 88px; right: 0; z-index: 32; display: flex; flex-direction: column; align-items: center; pointer-events: none; }
.efb, .efb-pop { pointer-events: auto; }
.efb { display: flex; align-items: center; gap: 2px; max-width: calc(100vw - 120px); padding: 6px 8px; border-radius: 12px; background: #fff; border: 1px solid #dfe5ec; box-shadow: 0 6px 22px rgba(15, 23, 42, .14); overflow-x: auto; scrollbar-width: none; }
.efb::-webkit-scrollbar { display: none; }
.efb-font { flex: none; width: 150px; display: flex; margin-right: 6px; }
.efb-step { flex: none; display: inline-flex; align-items: center; border: 1px solid #dfe5ec; border-radius: 8px; margin-right: 4px; }
.efb-step button { width: 28px; height: 30px; border: 0; background: transparent; color: #334155; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.efb-step input { width: 38px; height: 30px; border: 0; text-align: center; font-size: 13px; font-weight: 600; color: #1f2937; background: transparent; outline: none; -moz-appearance: textfield; }
.efb-step input::-webkit-outer-spin-button, .efb-step input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.efb-color { flex: none; display: inline-flex; padding: 0 4px; }
.efb-b, .efb-t { flex: none; height: 32px; border: 0; border-radius: 8px; background: transparent; color: #334155; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-size: 13px; font-weight: 600; white-space: nowrap; }
.efb-b { width: 32px; }
.efb-t { padding: 0 11px; }
.efb-b:hover, .efb-t:hover { background: #eef2f6; }
.efb-b.on, .efb-t.on { background: #dbe5e0; color: #004835; }
.efb-b.danger:hover { background: #fee2e2; color: #b91c1c; }
.efb-clr { flex: none; display: inline-flex; align-items: center; gap: 5px; padding: 0 6px; }
.efb-clr em { font-style: normal; font-size: 12px; font-weight: 600; color: #475569; }
.efb-input { width: 100%; height: 38px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px; color: #1f2937; outline: none; }
.efb-input:focus { border-color: #00664b; box-shadow: 0 0 0 3px rgba(0, 102, 75, .15); }
.efb-sep { flex: none; width: 1px; height: 22px; margin: 0 6px; background: #dfe5ec; }
.efb-done { flex: none; height: 32px; margin-left: 6px; padding: 0 12px 0 9px; border: 0; border-radius: 8px; background: #00664b; color: #fff; display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 700; cursor: pointer; }
.efb-done:hover { background: #004835; }
.efb-pop { margin-top: 8px; width: 320px; max-height: 60vh; overflow-y: auto; padding: 14px; border-radius: 14px; background: #fff; border: 1px solid #dfe5ec; box-shadow: 0 10px 30px rgba(15, 23, 42, .16); display: flex; flex-direction: column; gap: 10px; }
.efb-row { display: grid; grid-template-columns: 92px 1fr 42px; align-items: center; gap: 8px; font-size: 12.5px; color: #334155; }
.efb-row input[type="range"] { accent-color: #00664b; width: 100%; }
.efb-row b { text-align: right; font-size: 12px; color: #004835; }
.efb-reset { align-self: flex-start; border: 0; background: transparent; color: #00664b; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.efb-h { margin: 0; font-size: 11px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; color: #64748b; }
.efb-hint { margin: 0; font-size: 12px; color: #64748b; }
.efb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.efb-grid button, .efb-num { height: 36px; border: 1px solid #dfe5ec; border-radius: 10px; background: #fff; color: #334155; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
.efb-grid button:hover:not(:disabled) { background: #eef2f6; }
.efb-grid button:disabled { opacity: .4; cursor: default; }
.efb-grid button.on { border-color: #00664b; background: #eef8f4; color: #004835; }
.efb-num { padding: 0 8px; cursor: default; justify-content: space-between; }
.efb-num input { width: 56px; border: 0; text-align: right; font-weight: 700; color: #004835; outline: none; background: transparent; }
/* isi panel tidak boleh digepengkan oleh tinggi jendela (panel digulir saja) */
.efb-pop > * { flex-shrink: 0; }
.efb-input { min-height: 42px; box-sizing: border-box; }
</style>

<style>
/* Popover besar: jendela samping kiri; canvas dan toolbar bergeser supaya tidak tertutup */
.efb-wrap .efb-pop.side { position: fixed; top: 62px; left: 96px; bottom: 12px; width: var(--pm-w, 340px); max-width: none; max-height: none; box-sizing: border-box; margin: 0; padding: 0 16px 24px; overflow-y: auto; overscroll-behavior: contain; background: #fff; border: 1px solid #e3e8ee; border-radius: 16px; box-shadow: 0 8px 28px rgba(15, 23, 42, .12); animation: efb-side-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) both; }
.efb-side-head { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; margin: 0 -16px 12px; padding: 12px 16px; background: #fff; border-bottom: 1px solid #e6edf3; color: #004835; font-size: 14px; }
.efb-side-head button { width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; color: #475569; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.efb-side-head button:hover { background: #eef2f7; }
body:has(.efb-pop.side) .efb-wrap { left: calc(104px + var(--pm-w, 340px)); }
body:has(.efb-pop.side) .efb-wrap .efb { max-width: calc(100% - 24px); }
body:has(.efb-pop.side) .ep-root .ep-work { left: calc(104px + var(--pm-w, 340px)) !important; }
@keyframes efb-side-in { from { transform: translateX(-100%); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .efb-wrap .efb-pop.side { animation: none; } }

/* toolbar ringkas + menu ⋮ (hanya kalau toolbar tidak muat) */
.efb .efb-b.efb-more { display: none; } /* harus lebih kuat dari .efb-b (scoped) */
.efb-rest { display: contents; }
.efb-wrap.compact .efb .efb-b.efb-more { display: inline-flex; }
.efb-wrap.compact .efb-rest { display: none; position: fixed; top: 118px; min-width: 180px; flex-direction: column; gap: 2px; padding: 8px; border-radius: 12px; background: #fff; border: 1px solid #dfe5ec; box-shadow: 0 10px 28px rgba(15, 23, 42, .18); pointer-events: auto; }
.efb-wrap.compact .efb-rest.open { display: flex; }
.efb-wrap.compact .efb-rest .efb-t { justify-content: flex-start; height: 38px; }
</style>
