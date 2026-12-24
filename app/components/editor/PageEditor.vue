<script setup>
import CanvasMenu from "~/components/editor/CanvasMenu.vue";
// components/editor/PageEditor.vue
// Editor "tipe halaman" (Tema 2): daftar halaman (drag, toggle, Edit) → toolbar + kanvas.
// Klik elemen di kanvas → modal edit. Semua foto WAJIB dipilih dari Media (MediaPicker).
import ColorField from "~/components/editor/ColorField.vue";
import FontField from "~/components/editor/FontField.vue";
import TextEffectField from "~/components/editor/TextEffectField.vue";
import TextToolSheet from "~/components/editor/TextToolSheet.vue";
import AnimPicker from "~/components/editor/AnimPicker.vue";
import { usePageHistory } from "~/composables/usePageHistory";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import ElementFloatBar from "~/components/editor/ElementFloatBar.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
// warna tombol yang umum dipakai di undangan
const BTN_SWATCHES = ["#96483e", "#b76b78", "#c9a24d", "#d4a373", "#2f6f5e", "#1e3a5f", "#3d2b1f", "#000000", "#ffffff", "#f5e6d3"];
import CurvedText from "~/components/themes/CurvedText.vue";
import { fxStyle, isCurved, FX_KEYS } from "~/utils/text-fx";
import InlineTextOverlay from "~/components/editor/InlineTextOverlay.vue";
import ElementToolOverlay from "~/components/editor/ElementToolOverlay.vue";
import { holdSpace } from "~/utils/hold-space";
import GalleryToolOverlay from "~/components/editor/GalleryToolOverlay.vue";
import ButtonTargetField from "~/components/editor/ButtonTargetField.vue";
import ElementHandles from "~/components/editor/ElementHandles.vue";
import { useSheetTop } from "~/composables/useSheetTop";
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useElementSize, useWindowSize } from "@vueuse/core";
import { usePageEditor } from "~/composables/usePageEditor";
import { useUndanganStore } from "~/stores/useUndanganStore";
import PageStage from "~/components/themes/PageStage.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";
import PageIconPicker from "~/components/editor/PageIconPicker.vue";
import PageBgModal from "~/components/editor/PageBgModal.vue";
import PageLayoutPicker from "~/components/editor/PageLayoutPicker.vue";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import GalleryShapeChips from "~/components/editor/GalleryShapeChips.vue";
import GalleryLayoutCards from "~/components/editor/GalleryLayoutCards.vue";
import MapPicker from "~/components/editor/MapPicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import SectionHtmlViewer from "~/components/admin/SectionHtmlViewer.vue";
import { useAuth } from "~/composables/useAuth";
import GiftTypePicker from "~/components/editor/GiftTypePicker.vue";
import {
  newElId, PAGE_STAGE, PAGE_FONTS, PAGE_FONT_URL, ANIMATE_CSS_URL, IMAGE_SHAPES, MAP_SHAPES, ENTRANCES, LOOPS, BTN_ACTIONS, COUNTDOWN_ZONES, GIFT_STYLES, GALLERY_PRESETS, GALLERY_FRAMES, galleryCount, galleryN, GALLERY_MAX, galleryFreeRects, galleryFreeHeight, freeNextRect, gridToFree, fillGallerySlots, gallerySlotRoom, GALLERY_ALIGNS, galleryRatio, safeUrl, igUser, tokenKey, hasToken, isGuestText, guestSample, guestText, pageIconName, parseLatLng, groupFlow, boxSpan
} from "~/utils/page-defaults";

useHead({ link: [{ rel: "stylesheet", href: PAGE_FONT_URL }, ...(ANIMATE_CSS_URL ? [{ rel: "stylesheet", href: ANIMATE_CSS_URL }] : [])] });

// Mode user (default): tema bawaan, user hanya mengganti DATA (teks yang terikat data, foto, link tombol).
// Mode desainer (designer=true): kontrol lengkap untuk membuat/mengubah tema (tambah elemen, dekorasi, panel, animasi).
const props = defineProps({ designer: { type: Boolean, default: false } });
const emit = defineEmits(["musik", "persist", "tutorial"]); // minta induk (halaman editor) membuka pilihan Music
const store = useUndanganStore();

// Fitur admin: edit halaman lewat kode HTML. Tombol & modal hanya muncul untuk role admin.
const { isAdmin } = useAuth();
const htmlViewOpen = ref(false);
const htmlViewId = ref("");
function openHtmlView(id) { htmlViewId.value = id; htmlViewOpen.value = true; }
// Hasil edit HTML (admin) ditulis balik ke data halaman asli (elemen, latar, panel) → halaman tetap normal & bisa diklik,
// dan tersimpan lewat jalur yang sama dengan edit biasa (store.sectionContents.pages → autosave Supabase).
function onApplyHtml({ id, patch }) {
  const pg = pages.value.find((x) => x.id === id);
  if (!pg) return;
  pg.elements = patch.elements;
  pg.bg = { ...(pg.bg || {}), ...patch.bg };
  pg.panel = { ...(pg.panel || {}), ...patch.panel };
  delete pg.customHtml; // sisa dari percobaan sebelumnya (kalau ada)
}

const {
  pages, ensurePages, addPage, duplicatePage, removePage, renamePage, setPageBg,
  setPagePanel, setPageVisible, reorderPage, mode, setMode,
  setPageIcon, setPageCustomBg, usePageMainBg, usePageCustomBg, removePageCustomBg,
  bgAll, setBgAll, setPageBgFx, addBgSlide, addBgSlides, removeBgSlide,
  addElement, addImage, addButton, addInstagram, addRsvp, addCountdown, addGiftCard, addBox, addGallery, addMap, addLayer, updateElement, removeElement, moveElement
} = usePageEditor();

const listOpen = ref(false); // daftar halaman di HP/tablet

// Tutorial interaktif meminta panel halaman pertama dibuka supaya objek yang dijelaskan terlihat
function onTourEvent(e) {
  listOpen.value = true;
  if (e.detail === "open-first-page" && pages.value[0] && !openId.value) openId.value = pages.value[0].id;
}
onMounted(() => {
  ensurePages();
  if (!openId.value && pages.value[0]) openId.value = pages.value[0].id;
  window.addEventListener("pm-tour", onTourEvent);
});
onBeforeUnmount(() => window.removeEventListener("pm-tour", onTourEvent));

// ── halaman terbuka (accordion) — dilacak lewat id supaya aman saat urutan berubah ──
const openId = ref(null);
const current = computed(() => pages.value.findIndex((p) => p.id === openId.value));
const page = computed(() => pages.value[current.value]);
// Galeri yang punya `bind` (asalnya foto opening / mempelai): foto pertama & data undangan saling mengikuti.
const synced = new Map();
watch(
  () => pages.value.flatMap((p) => p.elements || []).filter((e) => e.type === "gallery" && e.bind)
    .map((e) => [e, String(e.photos?.[0] ?? ""), String(store.undangan[e.bind] ?? "")]),
  (rows) => {
    for (const [el, photo, data] of rows) {
      const last = synced.get(el.id);
      let next = data || photo;
      if (last !== undefined) next = photo !== last ? photo : data;
      synced.set(el.id, next);
      if (photo !== next) el.photos = [next, ...(el.photos || []).slice(1)];
      if (data !== next) store.undangan[el.bind] = next;
    }
  },
  { immediate: true },
);
watch(() => pages.value.length, () => {
  if (openId.value && current.value < 0) openId.value = pages.value[0]?.id ?? null;
});
// Buka halaman lain → panel halaman sebelumnya menutup (layout bergeser), jadi layar langsung digulir ke halaman yang baru dibuka
const sheetOf = (id) => rootRef.value?.querySelector(`.pe-sheet[data-page="${id}"]`);
function scrollToPage(id) {
  nextTick(() => requestAnimationFrame(() => sheetOf(id)?.scrollIntoView({ behavior: "smooth", block: "start" })));
}
// Pindah halaman aktif. Panel edit ditutup dulu supaya perubahannya tidak masuk ke halaman lain.
async function activate(id) {
  if (openId.value === id) return true;
  if (arrange.value) {
    if (compactMq.value) return false; // HP/tablet: sedang mengatur galeri, tetap di halaman ini
    arrange.value = null; selectedId.value = ""; emit("persist"); // desktop: klik elemen lain = selesai dengan galeri
  }
  if (deskInline.value) endDeskInline();
  if (modalOpen.value) { modalOpen.value = false; await nextTick(); }
  openId.value = id;
  return true;
}
const toggleOpen = async (id) => { if (await activate(id)) { listOpen.value = false; scrollToPage(id); } };
function onSheetClick(id, e) { if (id === openId.value) onAreaClick(e); else activate(id); }
// ketuk foto galeri di halaman yang belum aktif → aktifkan dulu (sama seperti elemen lain), jangan diabaikan
async function slotOn(pageId, ev) {
  if (!(await activate(pageId))) return;
  await nextTick();
  onSlot(ev);
}
async function pickOn(pageId, id, part) {
  if (!(await activate(pageId))) return;
  await nextTick();
  onPick(id, part);
}
const idxOf = (id) => pages.value.findIndex((p) => p.id === id);
async function sideDo(id, fn) { if (await activate(id)) { await nextTick(); fn(); } }
function sideMove(id, dir) {
  const from = idxOf(id), to = from + dir;
  if (to < 0 || to >= pages.value.length) return;
  reorderPage(from, to);
  scrollToPage(id);
}
// Kejadian lain dari panggung hanya berlaku untuk halaman aktif
const onSheet = (pageId, fn, ev) => { if (pageId === openId.value) fn(ev); };

// ── kanvas: sejajar baris halaman, tinggi mengikuti isi (minimal ukuran mobile default) ──
const rootRef = ref(null);
const { width: rootW } = useElementSize(rootRef);
const SIDE = 12;
const MAX_STAGE_W = 480; // sama dengan tampilan tamu: di layar lebar kanvas tidak melebar tanpa batas
// responsif: lebar kanvas mengikuti lebar layar (dikurangi sisi), maks 480px, selalu di tengah
// Desktop lebar (≥1024px): editor = master–detail (daftar halaman kiri 260px + celah 24px, kanvas halaman terpilih di kanan) → lebar kanvas dihitung dari kolom kanan
const wideMq = ref(false);
let _wq = null;
const _syncWq = () => { wideMq.value = !!_wq?.matches; };
const WIDE_LIST = 0, WIDE_GAP = 0; // daftar section pindah ke panel kanan → kanvas satu kolom (samakan dengan CSS .pe-root di slug.vue)
onMounted(() => { _wq = window.matchMedia("(min-width: 1024px)"); _syncWq(); _wq.addEventListener("change", _syncWq); });
onBeforeUnmount(() => _wq?.removeEventListener("change", _syncWq));
const { undo, redo } = usePageHistory();
// ── bar bawah kanvas (desktop): zoom, daftar halaman, grid, layar penuh, bantuan ──
const stripOpen = ref(false); // daftar halaman (chip) di atas bar
const gridOpen = ref(false); // ringkasan semua halaman (thumbnail)
const helpOpen = ref(false);
const isFs = ref(false);
const _syncFs = () => { isFs.value = !!document.fullscreenElement; };
onMounted(() => document.addEventListener("fullscreenchange", _syncFs));
onBeforeUnmount(() => document.removeEventListener("fullscreenchange", _syncFs));
function toggleFs() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
const pageLabel = (p, i) => (p?.name || "").trim() || `Halaman ${i + 1}`;
async function goPage(id) { gridOpen.value = false; await toggleOpen(id); }
function startTutorial() { helpOpen.value = false; emit("tutorial"); }
const SHORTCUTS = [
  ["Ctrl + Z", "Urungkan"], ["Ctrl + Shift + Z", "Ulangi"], ["Ctrl + D", "Duplikat objek"], ["Delete", "Hapus objek"],
  ["Ctrl + C / X / V", "Salin / potong / tempel"], ["Ctrl + + / − / 0", "Perbesar / perkecil / ukuran 100%"], ["Panah", "Geser objek (Shift = 10px)"],
];
const zoom = ref(100); // desktop: 100 = default, ukuran asli kanvas; 30–200%
const ZOOM_MIN = 30, ZOOM_MAX = 200, ZOOM_STEP = 10;
const setCanvasZoom = (v) => { zoom.value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(v))); };
const baseStageW = computed(() => {
  const colMax = Math.max(0, (wideMq.value ? rootW.value - WIDE_LIST - WIDE_GAP : rootW.value) - SIDE * 2);
  const w = Math.min(MAX_STAGE_W, colMax);
  if (!wideMq.value) return w;
  // desktop: 100% = ukuran asli kanvas (sama dengan lebar logis halaman), tidak dikecilkan mengikuti tinggi layar
  return Math.round(PAGE_STAGE.width * (zoom.value / 100));
});
// Saat panel edit elemen (HP) terbuka, halaman MENGECIL UTUH sampai pas di atas panel — tidak terpotong, tampilan halaman tetap asli.
const FIT_TOP = 50; // ruang di atas halaman (header editor yang sudah mengecil saat mode edit)
const stageW = computed(() => {
  const base = baseStageW.value;
  if (!fitOn.value || !sheetTop.value) return base;
  const avail = sheetTop.value - FIT_TOP;
  if (avail < 140) return base;
  const H = Math.max(PAGE_STAGE.height, measuredH.value) || 1;
  return Math.max(120, Math.min(base, Math.floor((avail / H) * PAGE_STAGE.width)));
});
const scale = computed(() => (stageW.value ? stageW.value / PAGE_STAGE.width : 1));
// tinggi minimal logis sama persis dengan tampilan tamu (PAGE_STAGE.height) → posisi dekorasi konsisten
const stageH = computed(() => PAGE_STAGE.height);
const measured = reactive({}); // tinggi isi tiap halaman
const measuredH = computed(() => measured[openId.value] || 0);
const sheetH = (id) => Math.max(stageH.value, measured[id] || 0) * scale.value;
// Editor selalu menampilkan semua halaman (Scroll maupun Swipe); yang disembunyikan tampil pudar.
const canvasPages = computed(() => pages.value);

// ── drag & drop urutan halaman (pointer events → jalan di mobile/touch & desktop, tanpa tahan lama) ──
// Cukup sentuh & geser ikon panah (handle) — tidak perlu long-press. Urutan berubah saat dilepas.
const dragFrom = ref(-1); // index asli yang sedang digeser
const dragTo = ref(-1); // posisi tujuan (index setelah item asli dicabut)
const dragDy = ref(0); // offset visual item yang digeser
let dragStartY = 0, dragLastY = 0, dragStartScroll = 0, dragRaf = 0, dragScroller = null;

function getScroller(el) {
  let n = el?.parentElement;
  while (n && n !== document.body) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight) return n;
    n = n.parentElement;
  }
  return document.scrollingElement || document.documentElement;
}
function scrollTopNow() { return dragScroller ? dragScroller.scrollTop : 0; }

function dragUpdate() {
  if (dragFrom.value < 0 || !rootRef.value) return;
  dragDy.value = dragLastY - dragStartY + (scrollTopNow() - dragStartScroll);
  const rows = rootRef.value.querySelectorAll(".pe-item > .pe-row");
  let c = 0;
  rows.forEach((r, idx) => {
    if (idx === dragFrom.value) return;
    const b = r.getBoundingClientRect();
    if (dragLastY > b.top + b.height / 2) c++;
  });
  dragTo.value = c;
}
function dragTick() {
  if (dragFrom.value < 0) return;
  const EDGE = 90, SPEED = 14;
  if (dragScroller) {
    if (dragLastY < EDGE) dragScroller.scrollTop -= SPEED;
    else if (dragLastY > window.innerHeight - EDGE) dragScroller.scrollTop += SPEED;
  }
  dragUpdate();
  dragRaf = requestAnimationFrame(dragTick);
}
function onHandleDown(i, e) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  e.preventDefault();
  dragScroller = getScroller(rootRef.value);
  dragStartScroll = scrollTopNow();
  dragStartY = dragLastY = e.clientY;
  dragFrom.value = i; dragTo.value = i; dragDy.value = 0;
  window.addEventListener("pointermove", onDragMove, { passive: false });
  window.addEventListener("pointerup", onDragEnd);
  window.addEventListener("pointercancel", onDragCancel);
  dragRaf = requestAnimationFrame(dragTick);
}
function onDragMove(e) {
  if (dragFrom.value < 0) return;
  e.preventDefault();
  dragLastY = e.clientY;
  dragUpdate();
}
function dragCleanup() {
  cancelAnimationFrame(dragRaf);
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", onDragEnd);
  window.removeEventListener("pointercancel", onDragCancel);
  dragFrom.value = -1; dragTo.value = -1; dragDy.value = 0; dragScroller = null;
}
function onDragEnd() {
  const from = dragFrom.value, to = dragTo.value;
  dragCleanup();
  if (from >= 0 && to >= 0 && from !== to) reorderPage(from, to);
}
function onDragCancel() { dragCleanup(); }
onBeforeUnmount(dragCleanup);
// garis penanda tujuan: di atas item `overTop`, atau di bawah item terakhir (overEnd)
const overTop = computed(() => {
  if (dragFrom.value < 0 || dragTo.value === dragFrom.value) return -1;
  return dragTo.value < dragFrom.value ? dragTo.value : dragTo.value + 1;
});

// ── Media picker (satu-satunya jalan memilih foto) ──
const pickerOpen = ref(false);
const pickerTarget = ref(""); // bg | src | frame
// Dua modal bertumpuk saling menimpa (picker tertutup modal edit) → tutup modal edit dulu,
// buka picker, lalu modal edit dibuka lagi otomatis (draft tetap terjaga).
const returnToModal = ref(false);
const returnToBg = ref(false); // picker dibuka dari modal Background → modal itu dibuka lagi setelah picker tertutup
// Desktop (panel menempel, non-modal): picker/crop dibuka DI ATAS panel edit tanpa menutupnya → tidak ada tutup-buka (kedip)
const stackPanels = () => deskMq.value && !sheetMode.value;
function pickMedia(target) {
  pickerTarget.value = target;
  returnToModal.value = modalOpen.value && !stackPanels();
  if (modalOpen.value && !stackPanels()) {
    modalOpen.value = false;
    nextTick(() => setTimeout(() => { pickerOpen.value = true; }, 220));
  } else {
    pickerOpen.value = true;
  }
}
watch(pickerOpen, (v) => {
  if (v) return;
  if (returnToModal.value) {
    returnToModal.value = false;
    setTimeout(() => { modalOpen.value = true; }, 220);
  } else if (returnToBg.value) {
    returnToBg.value = false;
    setTimeout(() => { bgOpen.value = true; }, 220);
  }
});

// ── Crop foto (modal Crop Foto) — modal edit ditutup dulu lalu dibuka lagi (draft terjaga), sama seperti Media ──
const cropOpen = ref(false);
const cropSrc = ref("");
const cropTarget = ref("");
const cropInitRatio = ref(0);
const returnFromCrop = ref(false);
function cropPhoto(target) {
  const u = target === "gslotone" ? draft.gSlotSrc : draft.src;
  if (!safeUrl(u)) return;
  cropTarget.value = target;
  cropSrc.value = String(u).trim();
  if (target === "gslotone") cropInitRatio.value = cropRatio.value;
  else if (editingType.value === "image") cropInitRatio.value = draft.shape === "circle" ? 1 : Math.min(5, Math.max(0.2, (Number(draft.w) || 190) / (Number(draft.h) || 250)));
  else cropInitRatio.value = 0;
  returnFromCrop.value = modalOpen.value && !stackPanels();
  if (modalOpen.value && !stackPanels()) {
    modalOpen.value = false;
    nextTick(() => setTimeout(() => { cropOpen.value = true; }, 220));
  } else {
    cropOpen.value = true;
  }
}
watch(cropOpen, (v) => {
  if (v || !returnFromCrop.value) return;
  returnFromCrop.value = false;
  setTimeout(() => { modalOpen.value = true; }, 220);
});
function onCropped(url) {
  if (cropTarget.value === "gslotone") { draft.gSlotSrc = url; draft.gFx = 50; draft.gFy = 50; draft.gZoom = 1; } // hasil crop sudah pas → posisi & zoom lama dibersihkan
  else draft.src = url;
}

// ── ikon halaman & background custom (toolbar) ──
const iconOpen = ref(false);
const bgOpen = ref(false);
function pickBgCustom() {
  pickerTarget.value = "bgcustom";
  returnToBg.value = true;
  bgOpen.value = false;
  nextTick(() => setTimeout(() => { pickerOpen.value = true; }, 220));
}
function pickBgSlide() {
  pickerTarget.value = "bgslide";
  returnToBg.value = true;
  bgOpen.value = false;
  nextTick(() => setTimeout(() => { pickerOpen.value = true; }, 220));
}
// Pilih banyak foto sekaligus: slideshow background & slot galeri. Target lain tetap satu foto.
const pickerMulti = computed(() => pickerTarget.value === "bgslide" || pickerTarget.value === "gslot");
const pickerMax = computed(() => {
  if (pickerTarget.value === "bgslide") return Math.max(1, 8 - ((page.value && page.value.bg && page.value.bg.slides) || []).length);
  if (pickerTarget.value === "gslot") return gallerySlotRoom(draft.gPhotos, draft.gSlot, gCount());
  return 0;
});
function onPickedMany(urls) {
  const list = (urls || []).filter(Boolean);
  if (!list.length) return;
  if (pickerTarget.value === "bgslide") addBgSlides(current.value, list);
  else if (pickerTarget.value === "gslot") { draft.gPhotos = fillGallerySlots(draft.gPhotos, draft.gSlot, list, gCount()); applyPickedLive(); }
  else onPicked(list[0]);
}
// foto dari Media langsung tampil di halaman (tanpa menunggu panel dibuka lagi / klik Simpan); Batal tetap mengembalikan
const LIVE_PICK = ["src", "frame", "gclogo", "gslotone", "gslot"];
function ensureEditSnap() {
  const id = editingId.value;
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return null;
  if (!editSnap || editSnap.id !== id) {
    const D = {};
    for (const k of [editBound.value, editBindImg.value, editBindUrl.value]) if (k) D[k] = store.undangan[k];
    editSnap = { id, pageIdx: current.value, el: JSON.parse(JSON.stringify(el)), D };
  }
  committed = false;
  return el;
}
function applyPickedLive() {
  if (!LIVE_PICK.includes(pickerTarget.value) || !editingId.value) return;
  if (!ensureEditSnap()) return;
  applyEdit(true);
}
function onPicked(url) {
  onPickedRaw(url);
  applyPickedLive();
}
function onPickedRaw(url) {
  if (pickerTarget.value === "bgcustom") setPageCustomBg(current.value, url);
  else if (pickerTarget.value === "bgslide") addBgSlide(current.value, url);
  else if (pickerTarget.value === "bg") setPageBg(current.value, { image: url });
  else if (pickerTarget.value === "src") draft.src = url;
  else if (pickerTarget.value === "frame") draft.frameUrl = url;
  else if (pickerTarget.value === "gclogo") draft.gcLogo = url;
  else if (pickerTarget.value === "gslotone") draft.gSlotSrc = url;
  else if (pickerTarget.value === "gslot") { const a = [...(draft.gPhotos || [])]; a[draft.gSlot] = url; draft.gPhotos = a; }
}

// ── modal edit elemen ──
const modalOpen = ref(false);
const editBound = ref(""); // nama field data yang diedit langsung (teks/label tunggal berisi 1 token)
const editLocked = ref(false); // teks gabungan beberapa data → tidak diedit di sini
const editGuest = ref(false); // teks nama tamu ({{nama_tamu}}): diedit seperti teks biasa, variabelnya tetap ada di belakang layar
const editBindImg = ref("");
const editBindUrl = ref("");
const editIg = ref(false); // tombol Instagram: kolom link diganti jadi username
const editingId = ref(null);
const editingType = ref("text"); // text | image | button | layer | rsvp | countdown | giftcard | gallery | gallery-slot | map
const replay = reactive({}); // naik → panggung dipasang ulang → animasi diputar lagi
const draft = reactive({
  text: "", font: PAGE_FONTS[3].value, size: 16, color: "#000000", bold: false, italic: false, align: "center", mt: 0,
  fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0,
  src: "", shape: "oval", w: 190, h: 250, frame: "ornate", frameUrl: "",
  label: "", action: "next", url: "", bg: "#96483e", sdTitle: "", sdStart: "", sdEnd: "", sdPlace: "", sdNote: "",
  lh: "left", lv: "top", x: 0, y: 0, lw: 50, rot: 0, flip: false, front: true, loop: "",
  doneText: "", showWishes: true, rsvpDisplay: "form", rsvpOpenLabel: "",
  cdTarget: "", cdTz: "WIB",
  look: "", gPreset: "mosaic6", gFrame: "round", gFrameOrig: "round", gFrames: [], gPhotos: [], gSlot: 0, gSlotSrc: "", gSlotFrame: "round", gApplyAll: false, gAlign: "c", gFocus: [], gFx: 50, gFy: 50, gZoom: 1, gZooms: [], gPos: [],
  gcBank: "", gcNumber: "", gcHolder: "", gcLogo: "", gcStyle: "silver", gcCopy: true,
  mapAddress: "", mapCoords: "", mapZoom: 16, mapH: 230, mapShape: "rect",
  anim: "", delay: 0, dur: 1
});

function restoreSnap(s) {
  if (!s.whole) { updateElement(current.value, s.id, s.patch); return; }
  const cur = page.value?.elements.find((e) => e.id === s.id);
  if (!cur) return;
  const patch = { ...s.whole, dx: cur.dx, dy: cur.dy }; // posisi geser tidak ikut dibatalkan
  for (const k of Object.keys(cur)) if (!(k in patch)) patch[k] = undefined;
  updateElement(current.value, s.id, patch);
}

function openEditModal(id, part = "") {
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  editingId.value = id;
  editingType.value = el.type || "text";
  editBound.value = ""; editLocked.value = false; editGuest.value = false; editBindImg.value = ""; editBindUrl.value = ""; editIg.value = false;
  draft.mt = el.mt || 0;
  draft.anim = el.anim || "";
  draft.delay = el.delay || 0;
  draft.dur = el.dur || 1;
  const boundKey = (txt) => { const k = tokenKey(txt); return !props.designer && k && k !== "nama_tamu" ? k : ""; };
  if (el.type === "image") {
    editBindImg.value = el.bind || "";
    Object.assign(draft, { src: el.bind ? String(store.undangan[el.bind] ?? "") : el.src || "", shape: el.shape || "oval", w: el.w || 190, h: el.h || 250, frame: el.frame || "ornate", frameUrl: el.frameUrl || "", look: el.look || "" });
  } else if (el.type === "button") {
    editBound.value = boundKey(el.label);
    editBindUrl.value = el.bindUrl || "";
    editIg.value = !!el.ig;
    Object.assign(draft, {
      label: editBound.value ? String(store.undangan[editBound.value] ?? "") : el.label,
      action: el.ig ? "ig" : (el.action || "next"), font: el.font, size: el.size, color: el.color, bg: el.bg,
      sdTitle: el.sdTitle || "", sdStart: el.sdStart || "", sdEnd: el.sdEnd || "", sdPlace: el.sdPlace || "", sdNote: el.sdNote || "",
      url: (el.ig ? igUser : (v) => v)(el.bindUrl ? String(store.undangan[el.bindUrl] ?? "") : el.url || "")
    });
  } else if (el.type === "rsvp") {
    Object.assign(draft, { label: el.label || "Kirim RSVP", doneText: el.doneText || "", showWishes: el.showWishes !== false, rsvpDisplay: (el.display || el.disPlay) === "button" ? "button" : "form", rsvpOpenLabel: el.openLabel || "", font: el.font, color: el.color, bg: el.bg });
  } else if (el.type === "countdown") {
    Object.assign(draft, { cdTarget: el.target || "", cdTz: el.tz || "WIB", font: el.font, size: el.size || 20, color: el.color || "#ffffff", bg: el.bg || "#b76b78" });
  } else if (el.type === "gallery") {
    Object.assign(draft, { gPreset: el.preset || "mosaic6", gFrame: el.frame || "round", gFrameOrig: el.frame || "round", gFrames: [...(el.frames || [])], gPhotos: [...(el.photos || [])], gAlign: el.align || "c", gFocus: [...(el.focus || [])], gZooms: [...(el.zoom || [])], gPos: [...(el.pos || [])] });
  } else if (el.type === "map") {
    const hasPt = el.lat !== "" && el.lng !== "" && el.lat != null && el.lng != null && Number.isFinite(Number(el.lat)) && Number.isFinite(Number(el.lng));
    Object.assign(draft, { mapAddress: el.address || "", mapCoords: hasPt ? `${el.lat}, ${el.lng}` : "", mapZoom: el.zoom || 16, mapH: el.h || 230, mapShape: MAP_SHAPES.some((x) => x.value === el.shape) ? el.shape : "rect" });
  } else if (el.type === "giftcard") {
    Object.assign(draft, { gcBank: el.bank || "", gcNumber: el.number || "", gcHolder: el.holder || "", gcLogo: el.logo || "", gcStyle: el.style || "silver", gcCopy: el.showCopy !== false });
  } else if (el.type === "layer") {
    Object.assign(draft, { src: el.src || "", lh: el.h || "left", lv: el.v || "top", x: el.x || 0, y: el.y || 0, lw: el.w || 50, rot: el.rot || 0, flip: !!el.flip, front: el.front !== false, loop: el.loop || "" });
  } else {
    editBound.value = boundKey(el.text);
    editGuest.value = !props.designer && !editBound.value && isGuestText(el.text);
    editLocked.value = !props.designer && !editBound.value && !editGuest.value && hasToken(el.text);
    Object.assign(draft, {
      text: editBound.value ? String(store.undangan[editBound.value] ?? "") : editGuest.value ? guestSample(el.text) : el.text,
      font: el.font, size: el.size, color: el.color, bold: !!el.bold, italic: !!el.italic, align: el.align || "center", ...fxLoad(el)
    });
  }
  liveSnap = null; liveSig = ""; committed = false;
  if (compact.value && editingType.value === "text") {
    liveSnap = { id, patch: Object.fromEntries(LIVE_KEYS.map((k) => [k, el[k]])), bound: editBound.value, boundVal: editBound.value ? store.undangan[editBound.value] : undefined };
    liveSig = JSON.stringify(livePatch()) + "|" + (editBound.value ? draft.text : "");
    tool.value = "teks"; // tap teks → langsung ganti tulisannya
  }
  modalOpen.value = true;
}

// ── Edit teks langsung (ala Canva): ketuk teks → keyboard muncul, halaman mengecil di atas keyboard, bar pengaturan menempel di atas keyboard ──
const NON_TEXT = ["image", "countdown", "giftcard", "box", "map", "gallery", "rsvp", "button", "layer"];
const tedit = ref(null);
const tEl = computed(() => (tedit.value ? page.value?.elements.find((e) => e.id === tedit.value) : null));
function inlineOk(el) {
  if (!el || NON_TEXT.includes(el.type) || isCurved(el)) return false;
  const k = tokenKey(el.text);
  return props.designer || isGuestText(el.text) || !(k || hasToken(el.text)); // nama tamu = teks biasa (variabel tetap); teks terhubung data lain (token) tetap lewat modal
}
// Tombol, foto, countdown, peta & RSVP di HP/tablet: dibuka di overlay yang sama gayanya dengan edit teks (halaman di atas, bar alat di bawah, langsung tersimpan).
// Modal hanya dipakai untuk fitur berat (Media, pemilih titik peta). Desktop tetap memakai modal.
const gedit = ref(null); // { id, slot } galeri yang dibuka di overlay
const galSlot = ref(0); // desktop: foto galeri yang terpilih
function onGalSlot(i) { galSlot.value = i; if (arrange.value) arrange.value = { ...arrange.value, sel: i }; }
const gEl = computed(() => (gedit.value ? page.value?.elements.find((e) => e.id === gedit.value.id) || null : null));
function endGo() { gedit.value = null; arrange.value = null; selectedId.value = ""; emit("persist"); }
function delGo() { delById(gedit.value?.id); }
const oedit = ref(null);
const oEl = computed(() => (oedit.value ? page.value?.elements.find((e) => e.id === oedit.value) || null : null));
const OVERLAY_TYPES = ["image", "button", "countdown", "map", "rsvp", "giftcard", "box"];
// Kartu gift: ketuk TEKS (bank / nomor / atas nama) → edit teks langsung; ketuk LOGO → edit foto; ketuk bagian kartu lain → alat kartu. Dikirim PageStage sebagai part "gift:<bagian>".
const ogift = ref("");
const isGiftPart = (el, part) => el?.type === "giftcard" && String(part || "").startsWith("gift:");
// Kotak dibuka di overlay di semua ukuran layar (tidak punya modal); jenis lain: overlay hanya di HP/tablet
const overlayOk = (el, part) => (!part || isGiftPart(el, part)) && (compactMq.value || el?.type === "box") && !!el && OVERLAY_TYPES.includes(el.type);
// Desktop: ketuk teks → langsung diketik DI halaman (tanpa modal / panel samping). Bar alat (font, ukuran, warna, dst.) mengambang di bawah layar.
const deskInline = ref(""); // id teks yang sedang diketik di kanvas desktop
const deskTyping = ref(false);
const dtool = ref("");
const dEl = computed(() => (deskInline.value ? page.value?.elements.find((e) => e.id === deskInline.value) || null : null));
// Klik 1× = pilih teks (bisa di-drag, isi & gaya diatur di panel kanan). Klik 2× (typing = true) = ketik langsung di halaman.
function startDeskInline(id, typing = false) {
  if (deskInline.value === id) { if (typing) deskTyping.value = true; return; } // sudah terpilih: biarkan caret di tempatnya
  modalOpen.value = false;
  selectedId.value = id;
  deskTyping.value = false;
  deskInline.value = id;
  dtool.value = "";
  if (typing) nextTick(() => { deskTyping.value = true; }); // aktif setelah teksnya terpasang sebagai area ketik → langsung fokus
}
function onAreaDbl(e) { // klik 2× pada teks → mode ketik langsung
  if (!wideMq.value) return;
  const t = e.target;
  const eid = t.closest?.("[data-eid]")?.getAttribute("data-eid");
  if (eid) {
    const el = page.value?.elements.find((x) => x.id === eid);
    if (el && (el.type === "text" || !el.type) && inlineOk(el)) startDeskInline(eid, true);
    return;
  }
  if (deskInline.value && t.closest?.(".eh-root")) deskTyping.value = true; // klik 2× di kotak pegangan teks yang terpilih
}
function endDeskInline() {
  if (!deskInline.value) return;
  deskTyping.value = false;
  deskInline.value = "";
  selectedId.value = "";
  document.activeElement?.blur?.();
  emit("persist");
}
const keepDeskFocus = (e) => { if (!e.target.closest?.("input, textarea, select")) e.preventDefault(); }; // klik bar alat tidak mencabut fokus ketik
// ── Panel kanan desktop: tab Elemen (pengaturan objek terpilih) + tab Section (kelola halaman) — dirender ke #pe-right-slot milik halaman induk ──
const rightSlot = ref(null);
const rightTab = ref("elemen"); // panel kanan hanya berisi Elemen
const rightOn = computed(() => false); // panel kanan dihapus: pengaturan elemen kini lewat toolbar melayang (ElementFloatBar)
onMounted(() => { rightSlot.value = document.querySelector("#pe-right-slot"); });
const EL_LABEL = { text: "Teks", image: "Gambar", button: "Tombol", rsvp: "Form RSVP", countdown: "Countdown", gallery: "Galeri", map: "Peta", giftcard: "Kartu Gift", layer: "Layer", box: "Kotak", instagram: "Instagram" };
const elLabel = (el) => EL_LABEL[el?.type || "text"] || "Objek";
const panelEl = computed(() => selEl.value || (modalOpen.value ? page.value?.elements.find((e) => e.id === editingId.value) || null : null));
const busyId = ref(""); // galeri yang jendela Media / Crop-nya sedang terbuka
const onFloatBusy = (v) => { busyId.value = v ? floatEl.value?.id || "" : ""; };
// Desktop: kontrol yang sudah ada di toolbar melayang tidak ditampilkan lagi di panel.
const inBar = computed(() => wideMq.value && !["layer", "gallery-slot"].includes(editingType.value));
const floatEl = computed(() => (busyId.value ? page.value?.elements.find((e) => e.id === busyId.value) || null : modalOpen.value || (arrange.value && compactMq.value) ? null : dEl.value || selEl.value || null)); // objek yang diatur di toolbar melayang
const floatMove = (dir) => { const id = floatEl.value?.id; if (id) moveElement(current.value, id, dir); };
const patchFloat = (patch) => { const id = floatEl.value?.id; if (id) updateElement(current.value, id, patch); };
const patchSel = (patch) => { if (selEl.value) updateElement(current.value, selEl.value.id, patch); }; // ubah objek terpilih langsung (live, tanpa modal)
const elTab = ref("set");
const tipOpen = ref(true);
const EL_TABS = [{ k: "set", l: "Pengaturan", i: "i-lucide-sliders-horizontal" }, { k: "anim", l: "Animasi", i: "i-lucide-sparkles" }, { k: "layer", l: "Layer", i: "i-lucide-layers" }];
const ALIGNS = [{ v: "left", l: "Rata kiri", i: "i-lucide-align-left" }, { v: "center", l: "Rata tengah", i: "i-lucide-align-center" }, { v: "right", l: "Rata kanan", i: "i-lucide-align-right" }];
const curEl = computed(() => dEl.value || (modalOpen.value ? null : selEl.value)); // objek yang sedang diatur di tab Animasi/Layer
const LAYER_ICONS = { text: "i-lucide-type", image: "i-lucide-image", button: "i-lucide-mouse-pointer-click", map: "i-lucide-map-pin", countdown: "i-lucide-timer", rsvp: "i-lucide-mail-check", giftcard: "i-lucide-gift", gallery: "i-lucide-images", layer: "i-lucide-square", box: "i-lucide-square" };
const layerIcon = (e) => LAYER_ICONS[e?.type || "text"] || "i-lucide-shapes";
const layerName = (e) => { const t = (e?.type || "text") === "text" ? String(e.text || "").replace(/\s+/g, " ").trim() : ""; return t ? `${elLabel(e)} · ${t.slice(0, 22)}${t.length > 22 ? "…" : ""}` : elLabel(e); };
const layerList = computed(() => [...(page.value?.elements || [])].reverse());
function layerPick(e) { if ((e.type === "text" || !e.type) && inlineOk(e)) { startDeskInline(e.id); return; } if (deskInline.value) endDeskInline(); selectedId.value = e.id; }
const secEdit = ref("");   // id section yang namanya sedang diubah
const secFrom = ref(-1), secOver = ref(-1); // drag & drop urutan section
function secOpen(id) { if (deskInline.value) endDeskInline(); selectedId.value = ""; if (openId.value !== id) openId.value = id; scrollToPage(id); }
function secDup(i) { openId.value = pages.value[duplicatePage(i)]?.id ?? openId.value; scrollToPage(openId.value); }
function secDel(i) {
  if (pages.value.length <= 1) return;
  if (!confirm(`Hapus section "${pages.value[i]?.name}"?`)) return;
  const k = removePage(i);
  openId.value = pages.value[k]?.id ?? null;
  if (openId.value) scrollToPage(openId.value);
}
function secDrop(to) {
  const from = secFrom.value;
  secFrom.value = -1; secOver.value = -1;
  if (from >= 0 && to >= 0 && from !== to) reorderPage(from, to);
}
function openEdit(id, part = "") {
  const el = page.value?.elements.find((e) => e.id === id);
  if (deskInline.value && (id !== deskInline.value || part)) endDeskInline();
  if (!part && !compactMq.value && inlineOk(el)) {
    arrange.value = null; tedit.value = null; oedit.value = null; gedit.value = null;
    startDeskInline(id);
    return;
  }
  if (!part && !compactMq.value && arrange.value?.id === id) return; // desktop: sedang memilih foto di galeri ini
  if (!part && !compactMq.value && el) { // desktop: klik elemen = pilih (toolbar melayang muncul di atas kanvas), tanpa jendela edit
    arrange.value = null; tedit.value = null; oedit.value = null; gedit.value = null;
    modalOpen.value = false;
    selectedId.value = id;
    return;
  }
  const gp = isGiftPart(el, part) ? part : "";
  if (gp && !compactMq.value) part = ""; // desktop: tetap modal kartu gift
  if (!part && compactMq.value && inlineOk(el)) { // overlay edit teks layar penuh HANYA di HP/tablet; desktop: tetap di halaman utama + panel samping
    arrange.value = null;
    oedit.value = null;
    gedit.value = null;
    tedit.value = id;
    return;
  }
  if (overlayOk(el, part)) {
    arrange.value = null;
    tedit.value = null;
    gedit.value = null;
    selectedId.value = "";
    ogift.value = gp;
    oedit.value = id;
    return;
  }
  if (!part && compactMq.value && el?.type === "gallery") { // galeri di HP/tablet: overlay tanpa modal
    arrange.value = null;
    tedit.value = null;
    oedit.value = null;
    selectedId.value = "";
    gedit.value = { id, slot: 0 };
    return;
  }
  tedit.value = null;
  oedit.value = null;
  gedit.value = null;
  openEditModal(id, part);
}
function endText() { tedit.value = null; }
function endOv() {
  oedit.value = null;
  ogift.value = "";
  selectedId.value = ""; // tanpa bar "Edit Foto/Tombol": ketuk elemennya lagi untuk membuka bar alat
  emit("persist");
}
function dupOv() { const n = dupEl(oedit.value); if (n) oedit.value = n; }
function delOv() { delById(oedit.value); }
function dupEl(id) {
  const pg = page.value;
  const at = pg?.elements.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return "";
  const src = pg.elements[at];
  const clone = (e) => { const c = JSON.parse(JSON.stringify(e)); c.id = newElId(); return c; };
  if (src.type === "box") { // Kotak diduplikat bersama isinya (elemen yang dibungkus)
    const blk = groupFlow(pg.elements).find((b) => b.box && b.box.id === id);
    const copies = [src, ...(blk?.els || [])].map(clone);
    copies[0].span = (blk?.els || []).length;
    pg.elements.splice(at + 1 + copies.length - 1, 0, ...copies);
    return copies[0].id;
  }
  const copy = clone(src);
  const owner = groupFlow(pg.elements).find((b) => b.box && b.els.some((e) => e.id === id));
  if (owner) owner.box.span = boxSpan(owner.box) + 1; // salinan ikut berada di dalam kotak yang sama
  pg.elements.splice(at + 1, 0, copy);
  return copy.id;
}
function dupText() { const n = dupEl(tedit.value); if (n) tedit.value = n; }
// ── Elemen non-teks di HP: foto, tombol, peta, countdown, RSVP, kartu gift → ketuk 1× LANGSUNG membuka editornya (bar alat). Teks punya alur sendiri (overlay edit teks). ──
const SELECT_TYPES = ["image", "button", "map", "countdown", "giftcard", "gallery"];
const SEL_NAMES = { image: "Foto", button: "Tombol", map: "Peta", countdown: "Hitung mundur", giftcard: "Kartu gift", box: "Kotak", rsvp: "RSVP", gallery: "Galeri" };
const selectedId = ref("");
watch(selectedId, (id) => { if (!compactMq.value && arrange.value && arrange.value.id !== id) arrange.value = null; });
const selEl = computed(() => (selectedId.value ? page.value?.elements.find((e) => e.id === selectedId.value) || null : null));
function onPick(id, part) {
  const el = page.value?.elements.find((e) => e.id === id);
  openEdit(id, part);
}
const onAreaClick = (e) => {
  if (e.target.closest?.("[data-eid], .eh-root, .ps-inline")) return;
  if (deskInline.value) endDeskInline();
  else if (selectedId.value) { selectedId.value = ""; if (!compactMq.value && arrange.value) { arrange.value = null; emit("persist"); } }
};
// ketuk di LUAR kanvas (area abu-abu, header, sidebar) juga menutup toolbar elemen
function onOutsideCanvas(e) {
  if (!selectedId.value && !arrange.value && !deskInline.value) return;
  const t = e.target;
  if (!(t instanceof Element) || !t.isConnected) return;
  // dikecualikan: isi halaman (diurus onAreaClick), toolbar, jendela, menu, dan tombol yang bekerja pada elemen terpilih
  if (t.closest("[data-eid], .eh-root, .ps-inline, .efb-wrap, .cm, [role=dialog], [role=menu], [role=listbox], [data-reka-popper-content-wrapper], button, a, input, textarea, select, label")) return;
  onAreaClick(e);
}
onMounted(() => document.addEventListener("click", onOutsideCanvas));
onBeforeUnmount(() => document.removeEventListener("click", onOutsideCanvas));
watch(modalOpen, (o) => { // panel ditutup → elemennya tetap terpilih supaya bisa langsung digeser
  if (o) return;
  const el = page.value?.elements.find((x) => x.id === editingId.value);
  selectedId.value = el && compactMq.value && SELECT_TYPES.includes(el.type) ? el.id : "";
});
watch(current, () => { selectedId.value = ""; });
watch(() => selectedId.value, (v) => { if (v) rightTab.value = "elemen"; }); // pilih objek di kanvas → tab Elemen otomatis aktif
// penanda elemen terpilih (geser / duplikat / hapus): elemen yang panelnya terbuka, atau yang sedang terpilih
const handleId = computed(() => {
  if (arrange.value) return "";
  if (modalOpen.value) return editingType.value && editingType.value !== "gallery-slot" ? editingId.value || "" : "";
  return !tEl.value && !oEl.value && !gEl.value && selEl.value ? selEl.value.id : "";
});
const showSelBar = computed(() => compactMq.value && !modalOpen.value && !arrange.value && !tEl.value && !oEl.value && !gEl.value && !!selEl.value);
const onHandleDelete = () => (modalOpen.value ? del() : delById(selectedId.value));
const onHandleDup = () => { const n = dupEl(handleId.value); if (n && !modalOpen.value) selectedId.value = n; };
const onHandleMove = ({ id, dx, dy }) => updateElement(current.value, id, { dx, dy });
function delText() { delById(tedit.value); }
// Hapus KOTAK = hapus bingkai + SEMUA isinya (elemen yang dibungkus) sekaligus; Batal mengembalikan semuanya.
function delBox(id) {
  const pg = page.value;
  const at = pg?.elements.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return;
  const n = 1 + (groupFlow(pg.elements).find((b) => b.box && b.box.id === id)?.els.length || 0);
  const gone = JSON.parse(JSON.stringify(pg.elements.slice(at, at + n)));
  const ids = gone.map((e) => e.id);
  if (ids.includes(tedit.value)) endText();
  if (ids.includes(oedit.value)) oedit.value = null;
  if (ids.includes(gedit.value?.id)) gedit.value = null;
  if (ids.includes(selectedId.value)) selectedId.value = "";
  const release = holdSpace(pg, ids); // elemen lain tidak boleh bergeser
  pg.elements.splice(at, n);
  clearTimeout(snackTimer);
  snack.value = {
    text: n > 1 ? "Kotak dan isinya dihapus" : "Kotak dihapus",
    undo: () => { if (!pg.elements.some((e) => e.id === id)) { pg.elements.splice(at, 0, ...gone); release(); } snack.value = null; }
  };
  snackTimer = setTimeout(() => { snack.value = null; }, 5000);
}
// Blok gift (el.grp sama): menghapus elemen di dalamnya menampilkan pilihan — hapus elemen itu saja, atau seluruh blok. Urungkan mengembalikan semuanya.
const delAsk = ref(null); // { id, grp, box } — dialog pilihan hapus
const askSolo = () => { const a = delAsk.value; delAsk.value = null; if (a) delById(a.id, true); };
const askAll = () => { const a = delAsk.value; delAsk.value = null; if (a) delGroup(a.grp, a.id); };
function delGroup(grp, fromId) {
  const pg = page.value;
  const gone = (pg?.elements || []).map((e, i) => ({ el: JSON.parse(JSON.stringify(e)), i })).filter((x) => x.el.grp === grp);
  if (!gone.length) return;
  const ids = gone.map((x) => x.el.id);
  if (ids.includes(tedit.value)) endText();
  if (ids.includes(oedit.value)) oedit.value = null;
  if (ids.includes(gedit.value?.id)) gedit.value = null;
  if (ids.includes(selectedId.value)) selectedId.value = "";
  const release = holdSpace(pg, ids); // elemen lain tidak boleh bergeser
  pg.elements = pg.elements.filter((e) => e.grp !== grp);
  clearTimeout(snackTimer);
  const undo = () => { if (!pg.elements.some((e) => e.grp === grp)) { gone.forEach((x) => pg.elements.splice(x.i, 0, x.el)); release(); } snack.value = null; };
  snack.value = { text: gone.length > 1 ? "Blok gift dihapus" : "Elemen dihapus", undo };
  snackTimer = setTimeout(() => { snack.value = null; }, 5000);
}
function delById(id, solo = false) {
  const pg = page.value;
  const at = pg?.elements.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return;
  if (pg.elements[at].grp && !solo) { delAsk.value = { id, grp: pg.elements[at].grp, box: pg.elements[at].type === "box" }; return; }
  if (pg.elements[at].type === "box") return delBox(id);
  const gone = JSON.parse(JSON.stringify(pg.elements[at]));
  const nm = SEL_NAMES[gone.type] || (gone.type === "text" ? "Teks" : "Elemen");
  if (tedit.value === id) endText();
  if (oedit.value === id) oedit.value = null;
  if (gedit.value?.id === id) gedit.value = null;
  if (selectedId.value === id) selectedId.value = "";
  const release = holdSpace(pg, [id]); // elemen lain tidak boleh bergeser
  const ownerId = removeElement(current.value, id);
  clearTimeout(snackTimer);
  snack.value = {
    text: `${nm} dihapus`,
    undo: () => { if (!pg.elements.some((e) => e.id === id)) { pg.elements.splice(at, 0, gone); const ob = ownerId && pg.elements.find((e) => e.id === ownerId); if (ob) ob.span = boxSpan(ob) + 1; release(); } snack.value = null; }
  };
  // elemen ini ada di dalam Kotak → tawarkan hapus SEMUA isi Kotak sekaligus (tanpa perlu mengetuk bingkai Kotak yang susah dipilih)
  if (ownerId) snack.value.more = { label: "Hapus kotak", fn: () => { snack.value.undo(); nextTick(() => delBox(ownerId)); } }; // tunggu tampilan pulih dulu supaya ukuran ruang terukur benar
  snackTimer = setTimeout(() => { snack.value = null; }, 5000);
}
function moreText() { const id = tedit.value; endText(); nextTick(() => openEditModal(id)); }
watch(openId, () => { endText(); oedit.value = null; gedit.value = null; endDeskInline(); });
const onAdd = (fn) => { const id = fn(current.value); if (id) openEdit(id); };
// Gift: pilih tipe dulu lewat modal visual (kartu · tanpa kartu), baru elemennya dibuat
const giftOpen = ref(false);
const pickGift = (kind) => { giftOpen.value = false; onAdd((i) => addGiftCard(i, kind)); };
// RSVP: satu form per halaman → kalau halaman ini sudah punya RSVP, langsung buka editornya (tidak menumpuk form kedua)
const addRsvpOnce = (pageIndex) => page.value?.elements.find((e) => e.type === "rsvp")?.id || addRsvp(pageIndex);


// ── efek teks & bentuk lengkung (disimpan di elemen: fx, fxI, fxOff, fxDir, fxBlur, fxTh, fxR, fxSp, fxCol, curve) ──
const FX_DEFAULT = { fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0 };
const fxLoad = (el) => Object.fromEntries(FX_KEYS.map((k) => [k, el?.[k] ?? FX_DEFAULT[k]]));
const fxPatch = () => (draft.fx ? Object.fromEntries(FX_KEYS.map((k) => [k, draft[k]])) : { fx: "", curve: Number(draft.curve) || 0 });

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Number(v) || d));
// live = true: terapkan isi panel ke halaman TANPA menutup panel (tampil langsung, belum dianggap "disimpan")
// tujuan tombol: "ig" disimpan sebagai action "link" + penanda ig; "Simpan tanggal" membawa data acaranya
const btnKind = () => (draft.action === "ig" ? { action: "link", ig: true } : { action: draft.action, ig: false });
const sdPatch = () => ({ sdTitle: draft.sdTitle, sdStart: draft.sdStart, sdEnd: draft.sdEnd, sdPlace: draft.sdPlace, sdNote: draft.sdNote });
function applyEdit(live) {
  if (!live) committed = true; // sudah disimpan → jangan dikembalikan saat modal menutup
  const t = editingType.value;
  const D = store.undangan;
  const goodUrl = (u) => (safeUrl(u) ? String(u).trim() : "");

  const animPatch = { anim: draft.anim, delay: clamp(draft.delay, 0, 10, 0), dur: clamp(draft.dur, 0.2, 5, 1) };

  // ── RSVP (user & desainer): teks tombol, pesan sukses, daftar ucapan ──
  if (t === "rsvp") {
    const patch = { label: draft.label || "Kirim RSVP", doneText: draft.doneText, showWishes: !!draft.showWishes, display: draft.rsvpDisplay === "button" ? "button" : "form", openLabel: draft.rsvpOpenLabel || "Konfirmasi Kehadiran", ...animPatch };
    if (props.designer) Object.assign(patch, { font: draft.font, color: draft.color, bg: draft.bg, mt: clamp(draft.mt, 0, 300, 0) });
    updateElement(current.value, editingId.value, patch);
    if (!live) modalOpen.value = false;
    return;
  }

  // ── Countdown & kartu gift (user & desainer): isi, warna, animasi ──
  if (t === "countdown") {
    const patch = { target: draft.cdTarget, tz: draft.cdTz, font: draft.font, size: clamp(draft.size, 10, 48, 20), color: draft.color, bg: draft.bg, ...animPatch };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    if (!live) modalOpen.value = false;
    return;
  }
  if (t === "gallery-slot") {
    const el = page.value?.elements.find((e) => e.id === editingId.value);
    if (el) {
      const n = galleryN(el);
      const photos = Array.from({ length: n }, (_, i) => String(el.photos?.[i] || ""));
      photos[draft.gSlot] = goodUrl(draft.gSlotSrc);
      // posisi foto di dalam frame (object-position): "x% y%", kosong = tengah
      const focus = Array.from({ length: n }, (_, i) => String(el.focus?.[i] || ""));
      const fx = clamp(draft.gFx, 0, 100, 50), fy = clamp(draft.gFy, 0, 100, 50);
      focus[draft.gSlot] = fx === 50 && fy === 50 ? "" : `${fx}% ${fy}%`;
      // potong/perbesar: 0 = normal
      const zoom = Array.from({ length: n }, (_, i) => Number(el.zoom?.[i]) || 0);
      zoom[draft.gSlot] = draft.gZoom > 1 ? Math.min(3, Number(draft.gZoom.toFixed(2))) : 0;
      if (draft.gApplyAll) updateElement(current.value, editingId.value, { photos, focus, zoom, frame: draft.gSlotFrame, frames: [], ...animPatch });
      else {
        const frames = Array.from({ length: n }, (_, i) => el.frames?.[i] || "");
        frames[draft.gSlot] = draft.gSlotFrame === (el.frame || "round") ? "" : draft.gSlotFrame;
        updateElement(current.value, editingId.value, { photos, focus, zoom, frames, ...animPatch });
      }
    }
    if (!live) modalOpen.value = false;
    return;
  }
  if (t === "gallery") {
    const n = gCount();
    const photos = Array.from({ length: n }, (_, i) => goodUrl(draft.gPhotos?.[i]));
    // pilih bentuk di sini = berlaku untuk semua foto (bentuk khusus per foto direset); kalau bentuk tidak diubah, pilihan per foto dipertahankan
    const frames = draft.gFrame !== draft.gFrameOrig ? [] : (draft.gFrames || []).slice(0, n);
    const patch = { preset: draft.gPreset, frame: draft.gFrame, frames, photos, align: draft.gAlign || "c", focus: (draft.gFocus || []).slice(0, n), zoom: (draft.gZooms || []).slice(0, n), pos: gFree.value ? galleryFreeRects({ photos, frames, frame: draft.gFrame, pos: draft.gPos }).map((r) => ({ x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.w * 10) / 10, h: Math.round(r.h * 10) / 10, ...(typeof r.rot === "number" ? { rot: r.rot } : {}) })) : [], ...animPatch };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    if (!live) modalOpen.value = false;
    return;
  }
  if (t === "map") {
    // Titik lokasi: kosong = peta mencari dari alamat. Kalau diisi tapi formatnya tidak dikenali, titik lama dipertahankan.
    const raw = String(draft.mapCoords || "").trim();
    const pt = raw ? parseLatLng(raw) : null;
    const el0 = page.value?.elements.find((e) => e.id === editingId.value);
    const point = !raw ? { lat: "", lng: "" } : pt || { lat: el0?.lat ?? "", lng: el0?.lng ?? "" };
    const patch = {
      address: String(draft.mapAddress || "").trim(), ...point,
      zoom: clamp(draft.mapZoom, 5, 19, 16), h: clamp(draft.mapH, 60, 900, 230), shape: draft.mapShape,
      ...animPatch
    };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    if (!live) modalOpen.value = false;
    return;
  }
  if (t === "giftcard") {
    const patch = { bank: draft.gcBank, number: draft.gcNumber, holder: draft.gcHolder, logo: goodUrl(draft.gcLogo), style: draft.gcStyle, showCopy: !!draft.gcCopy, ...animPatch };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    if (!live) modalOpen.value = false;
    return;
  }

  // ── MODE USER: hanya data (+ animasi) ──
  if (!props.designer) {
    if (t === "text") {
      const style = { font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch() };
      if (editBound.value) { D[editBound.value] = draft.text; updateElement(current.value, editingId.value, { ...style, ...animPatch }); }
      else if (editLocked.value) updateElement(current.value, editingId.value, { ...style, ...animPatch });
      else updateElement(current.value, editingId.value, { text: editGuest.value ? guestText(draft.text) : draft.text, ...style, ...animPatch });
    } else if (t === "image") {
      if (editBindImg.value) { D[editBindImg.value] = goodUrl(draft.src); updateElement(current.value, editingId.value, { look: draft.look, ...animPatch }); }
      else updateElement(current.value, editingId.value, { src: goodUrl(draft.src), look: draft.look, ...animPatch });
    } else if (t === "button") {
      const patch = { bg: draft.bg, color: draft.color, ...animPatch };
      if (editBound.value) D[editBound.value] = draft.label; else patch.label = draft.label || "Tombol";
      const tujuan = draft.action === "ig" ? igUser(draft.url) : draft.url;
      if (!editBindUrl.value) Object.assign(patch, btnKind(), sdPatch()); // tujuan tombol terikat tema → jenisnya tidak diubah
      if (draft.action !== "next" && draft.action !== "savedate") { if (editBindUrl.value) D[editBindUrl.value] = tujuan; else patch.url = tujuan; }
      updateElement(current.value, editingId.value, patch);
    }
    if (!live) modalOpen.value = false;
    return;
  }

  // ── MODE DESAINER ──
  const common = { mt: clamp(draft.mt, 0, 300, 0), ...animPatch };
  let patch;
  if (t === "image") {
    if (editBindImg.value) D[editBindImg.value] = goodUrl(draft.src);
    patch = { ...(editBindImg.value ? {} : { src: goodUrl(draft.src) }), shape: draft.shape, w: clamp(draft.w, 60, 300, 190), h: clamp(draft.h, 60, 400, 250), frame: draft.frame, frameUrl: goodUrl(draft.frameUrl), look: draft.look, ...common };
  } else if (t === "button") {
    const tujuan = draft.action === "ig" ? igUser(draft.url) : draft.url;
    if (editBindUrl.value) D[editBindUrl.value] = tujuan;
    patch = { label: draft.label || "Tombol", ...btnKind(), ...sdPatch(), ...(editBindUrl.value ? {} : { url: tujuan }), font: draft.font, size: clamp(draft.size, 10, 30, 14), color: draft.color, bg: draft.bg, ...common };
  } else if (t === "layer") {
    patch = {
      src: goodUrl(draft.src), h: draft.lh, v: draft.lv, x: Number(draft.x) || 0, y: Number(draft.y) || 0, w: clamp(draft.lw, 5, 200, 50),
      rot: clamp(draft.rot, -180, 180, 0) * 1, flip: draft.flip, loop: draft.loop, ...animPatch
    };
  } else {
    patch = { text: draft.text, font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch(), ...common };
  }
  updateElement(current.value, editingId.value, patch);
  if (!live) modalOpen.value = false;
}
function save() { applyEdit(false); }
// tombol Simpan: terapkan, tutup panel, lalu simpan ke database (induk menjalankan simpan snapshot)
function saveAndPersist() { save(); emit("persist"); }

function del() {
  // tanpa dialog konfirmasi: langsung hapus, bisa dibatalkan dari notifikasi
  const pg = page.value, id = editingId.value;
  const at = pg?.elements.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return;
  if (pg.elements[at].grp) { committed = true; modalOpen.value = false; delAsk.value = { id, grp: pg.elements[at].grp, box: pg.elements[at].type === "box" }; return; } // blok gift: tanya dulu (elemen ini saja / seluruh blok)
  if (pg.elements[at].type === "box") { committed = true; modalOpen.value = false; return delBox(id); } // Kotak: hapus bersama isinya
  const gone = JSON.parse(JSON.stringify(pg.elements[at]));
  if (animSnap?.id === id) Object.assign(gone, animSnap.patch);
  if (liveSnap?.id === id) Object.assign(gone, liveSnap.whole || liveSnap.patch);
  const nm = ({ text: "Teks", image: "Foto", button: "Tombol", layer: "Dekorasi", rsvp: "RSVP", countdown: "Hitung mundur", giftcard: "Kartu gift", gallery: "Galeri", map: "Peta", box: "Kotak" })[editingType.value] || "Elemen";
  committed = true;
  const release = holdSpace(pg, [id]); // elemen lain tidak boleh bergeser
  const ownerId = removeElement(current.value, id);
  modalOpen.value = false;
  clearTimeout(snackTimer);
  snack.value = {
    text: `${nm} dihapus`,
    undo: () => { if (!pg.elements.some((e) => e.id === id)) { pg.elements.splice(at, 0, gone); const ob = ownerId && pg.elements.find((e) => e.id === ownerId); if (ob) ob.span = boxSpan(ob) + 1; release(); } snack.value = null; }
  };
  // elemen ini ada di dalam Kotak → tawarkan hapus SEMUA isi Kotak sekaligus (tanpa perlu mengetuk bingkai Kotak yang susah dipilih)
  if (ownerId) snack.value.more = { label: "Hapus kotak", fn: () => { snack.value.undo(); nextTick(() => delBox(ownerId)); } }; // tunggu tampilan pulih dulu supaya ukuran ruang terukur benar
  snackTimer = setTimeout(() => { snack.value = null; }, 5000);
}
function moveEl(dir) { moveElement(current.value, editingId.value, dir); }
function onLayerMove({ id, x, y }) { updateElement(current.value, id, { x, y }); }

// contoh animasi di modal (animate.css) — tombol "Putar" memutar ulang
const demoKey = ref(0);
const demoCls = computed(() => (draft.anim && /^[A-Za-z]{2,32}$/.test(draft.anim) ? ["animate__animated", `animate__${draft.anim}`] : []));

// isi pratinjau animasi = konten asli yang sedang diinput (teks / foto / tombol)
const isImgType = computed(() => editingType.value === "image" || editingType.value === "layer");
const isBtnType = computed(() => editingType.value === "button" || editingType.value === "rsvp");
const isBoxType = computed(() => editingType.value === "countdown" || editingType.value === "giftcard" || editingType.value === "gallery" || editingType.value === "map");
const galleryPresetOptions = computed(() => [...GALLERY_PRESETS.filter((g) => !g.hidden), { value: "free", label: "Bebas (atur letak sendiri)" }]);
// Klik satu foto di galeri → modal khusus: ganti foto + pilih bentuk (bisa untuk foto ini saja atau semua foto)
function openSlotEdit({ id, slot: slot0 }) {
  let slot = slot0;
  let el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  if (el.preset === "free" && slot >= galleryN(el)) { // ketuk "+" di kanvas → frame baru
    slot = addFreeFrame(el);
    if (slot < 0) return;
    el = page.value?.elements.find((e) => e.id === id);
    if (!el) return;
  }
  editingId.value = id;
  editingType.value = "gallery-slot";
  editBound.value = ""; editLocked.value = false; editGuest.value = false; editBindImg.value = ""; editBindUrl.value = ""; editIg.value = false;
  Object.assign(draft, { gSlot: slot, gSlotSrc: el.photos?.[slot] || "", gSlotFrame: el.frames?.[slot] || el.frame || "round", gApplyAll: false, anim: el.anim || "", delay: el.delay || 0, dur: el.dur || 1, gZoom: Math.min(3, Math.max(1, Number(el.zoom?.[slot]) || 1)), gFx: Number((/^(\d{1,3})% \d{1,3}%$/.exec(el.focus?.[slot] || "") || [])[1] ?? 50), gFy: Number((/^\d{1,3}% (\d{1,3})%$/.exec(el.focus?.[slot] || "") || [])[1] ?? 50) });
  modalOpen.value = true;
}
// ── Panel galeri (ketuk foto): ganti layout & atur frame langsung dari sini ──
function slotLayout(v) {
  const id = editingId.value;
  const el = ensureEditSnap();
  if (!el) return;
  if (v === "free") toFreeEl(el);
  else {
    const n = galleryCount(v);
    updateElement(current.value, id, { preset: "free", photos: padTo(el.photos, n, ""), frames: padTo(el.frames, n, ""), focus: padTo(el.focus, n, ""), zoom: padTo(el.zoom, n, 0), fade: padTo(el.fade, n, 0), filters: padTo(el.filters, n, null), locks: padTo(el.locks, n, false), flips: padTo(el.flips, n, false), flipsV: padTo(el.flipsV, n, false), pos: gridToFree(v) });
  }
  arrange.value = { id, sel: 0 };
  openSlotEdit({ id, slot: 0 });
}
const syncSlot = () => nextTick(() => {
  const a = arrange.value;
  if (a) openSlotEdit({ id: a.id, slot: a.sel }); else modalOpen.value = false;
});
const frAct = (fn) => { ensureEditSnap(); fn(); syncSlot(); };
// Titik lokasi di modal peta: kosong / valid / tidak dikenali
const mapCoordsState = computed(() => {
  const raw = String(draft.mapCoords || "").trim();
  if (!raw) return "empty";
  return parseLatLng(raw) ? "ok" : "bad";
});
// Hasil cari di peta: alamat peta diganti dengan alamat hasil pencarian
function onMapFound({ address }) {
  if (address) draft.mapAddress = address.slice(0, 200);
}
const gSlots = computed(() => Array.from({ length: gCount() }, (_, i) => i));
// "Pengaturan lanjutan" galeri: tertutup setiap modal dibuka, supaya tampilan awal sederhana
const advOpen = ref(false);
watch(modalOpen, (v) => { if (v) { advOpen.value = false; freeSel.value = 0; } });
function pickSlot(i) { draft.gSlot = i; pickMedia("gslot"); }
// Geser urutan foto di galeri (tukar posisi dengan foto di sebelahnya) — foto, bentuk per foto, dan posisi fokus ikut pindah
function moveSlot(i, d) {
  const n = gCount(), j = i + d;
  if (j < 0 || j >= n) return;
  const swap = (arr) => { const a = Array.from({ length: n }, (_, k) => (arr || [])[k] || ""); [a[i], a[j]] = [a[j], a[i]]; return a; };
  draft.gPhotos = swap(draft.gPhotos); draft.gFrames = swap(draft.gFrames); draft.gFocus = swap(draft.gFocus); draft.gZooms = swap(draft.gZooms);
}
const galleryHasRatio = computed(() => !!galleryRatio(draft.gFrame) || (draft.gFrames || []).some((f) => galleryRatio(f)));
function clearSlot(i) { const a = [...(draft.gPhotos || [])]; a[i] = ""; draft.gPhotos = a; }
const previewBoxLabel = computed(() => (editingType.value === "countdown" ? "00 Hari • 00 Jam • 00 Menit" : editingType.value === "gallery" ? "Galeri foto" : editingType.value === "map" ? "Peta lokasi" : draft.gcBank || "Kartu Gift"));
// ── Atur foto galeri langsung di atas fotonya: geser untuk posisi, tombol +/− atau scroll untuk potong/perbesar ──
const cropBoxEl = ref(null);
const cropNat = reactive({ w: 0, h: 0 });
const clampPct = (v) => Math.round(Math.min(100, Math.max(0, v)));
// bentuk kotak potong = rasio frame; kalau frame mengikuti kotak layout, pakai perkiraan rasio kotaknya
const cropRatio = computed(() => {
  const r = galleryRatio(draft.gSlotFrame);
  if (r) return r[0] / r[1];
  const el = page.value?.elements.find((e) => e.id === editingId.value);
  if (el?.preset === "free") { const rc = galleryFreeRects(el)[draft.gSlot]; if (rc) return Math.max(0.3, Math.min(3, rc.w / rc.h)); }
  const p = GALLERY_PRESETS.find((g) => g.value === el?.preset) || GALLERY_PRESETS[0];
  const c = p.cells[draft.gSlot] || p.cells[0];
  return Math.max(0.45, Math.min(2.2, (300 * c[1] / p.cols) / (p.u * c[3])));
});
const cropBoxStyle = computed(() => ({ aspectRatio: String(cropRatio.value), width: `min(100%, ${Math.round((sheetMode.value ? 150 : 240) * cropRatio.value)}px)` }));
const cropImgStyle = computed(() => {
  const p = `${draft.gFx}% ${draft.gFy}%`;
  return { objectPosition: p, transformOrigin: p, transform: draft.gZoom > 1 ? `scale(${draft.gZoom})` : undefined };
});
function onCropLoad(e) { cropNat.w = e.target.naturalWidth; cropNat.h = e.target.naturalHeight; }
let cropDrag = null;
function cropDown(e) {
  if (!cropBoxEl.value) return;
  try { cropBoxEl.value.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
  cropDrag = { x: e.clientX, y: e.clientY, fx: draft.gFx, fy: draft.gFy };
}
function cropMove(e) {
  if (!cropDrag || !cropNat.w || !cropBoxEl.value) return;
  const b = cropBoxEl.value.getBoundingClientRect();
  const s = Math.max(b.width / cropNat.w, b.height / cropNat.h);
  const ox = cropNat.w * s * draft.gZoom - b.width, oy = cropNat.h * s * draft.gZoom - b.height;
  if (ox > 0.5) draft.gFx = clampPct(cropDrag.fx - ((e.clientX - cropDrag.x) / ox) * 100);
  if (oy > 0.5) draft.gFy = clampPct(cropDrag.fy - ((e.clientY - cropDrag.y) / oy) * 100);
}
function cropUp() { cropDrag = null; }
function setZoom(v) { draft.gZoom = Math.min(3, Math.max(1, Math.round(v * 100) / 100)); }
function cropWheel(e) { setZoom(draft.gZoom - e.deltaY * 0.002); }
function resetCrop() { draft.gZoom = 1; draft.gFx = 50; draft.gFy = 50; }
// Pratinjau animasi galeri: satu foto asli di dalam frame-nya (bukan tulisan "Galeri foto")
const galleryPreviewEl = computed(() => {
  const good = (u) => (safeUrl(u) ? String(u).trim() : "");
  if (editingType.value === "gallery-slot") {
    const src = good(draft.gSlotSrc);
    return src ? { preset: "single", frame: draft.gSlotFrame, frames: [], photos: [src], focus: [`${draft.gFx}% ${draft.gFy}%`], zoom: [draft.gZoom], align: "c" } : null;
  }
  if (editingType.value === "gallery") {
    const i = (draft.gPhotos || []).findIndex((p) => good(p));
    if (i < 0) return null;
    const frame = draft.gFrame !== draft.gFrameOrig ? draft.gFrame : (draft.gFrames?.[i] || draft.gFrame);
    return { preset: "single", frame, frames: [], photos: [good(draft.gPhotos[i])], focus: [String(draft.gFocus?.[i] || "")], zoom: [Number(draft.gZooms?.[i]) || 1], align: draft.gAlign || "c" };
  }
  return null;
});
// ── Galeri "Bebas": tambah / hapus frame (maks 9) dan geser letaknya sendiri seperti di Canva ──
const gFree = computed(() => draft.gPreset === "free");
const gCount = () => (gFree.value ? Math.max(1, Math.min(GALLERY_MAX, draft.gPhotos.length)) : galleryCount(draft.gPreset));
const padTo = (a, n, v) => Array.from({ length: n }, (_, i) => (a || [])[i] ?? v);
const slotEl = computed(() => (editingType.value === "gallery-slot" ? page.value?.elements.find((e) => e.id === editingId.value) : null));
const slotIsFree = computed(() => slotEl.value?.preset === "free");
const slotN = computed(() => (slotEl.value ? galleryN(slotEl.value) : 0));
// galeri bergrid → mode Bebas (letak tiap foto sama seperti sebelumnya)
function toFreeEl(el) {
  if (el.preset === "free") return el;
  const n = galleryCount(el.preset);
  updateElement(current.value, el.id, { preset: "free", photos: padTo(el.photos, n, ""), frames: padTo(el.frames, n, ""), focus: padTo(el.focus, n, ""), zoom: padTo(el.zoom, n, 0), fade: padTo(el.fade, n, 0), filters: padTo(el.filters, n, null), locks: padTo(el.locks, n, false), flips: padTo(el.flips, n, false), flipsV: padTo(el.flipsV, n, false), pos: gridToFree(el.preset) });
  return page.value?.elements.find((e) => e.id === el.id);
}
// tambah satu frame kosong di galeri; hasilnya nomor frame baru (-1 kalau sudah 9)
function addFreeFrame(el0, anchor) {
  const el = toFreeEl(el0);
  if (!el) return -1;
  const n = (el.photos || []).length;
  if (n >= GALLERY_MAX) return -1;
  const rects = galleryFreeRects(el);
  updateElement(current.value, el.id, { photos: [...padTo(el.photos, n, ""), ""], frames: [...padTo(el.frames, n, ""), ""], focus: [...padTo(el.focus, n, ""), ""], zoom: [...padTo(el.zoom, n, 0), 0], fade: [...padTo(el.fade, n, 0), 0], filters: [...padTo(el.filters, n, null), null], locks: [...padTo(el.locks, n, false), false], flips: [...padTo(el.flips, n, false), false], flipsV: [...padTo(el.flipsV, n, false), false], pos: [...rects, freeNextRect(rects, anchor)] });
  return n;
}
// dari modal satu foto: simpan dulu, lalu buat frame baru dan langsung buka untuk diisi foto
function addFrameFromSlot() {
  const id = editingId.value;
  const slot0 = draft.gSlot; // frame baru muncul di dekat foto yang sedang diedit
  if (slotN.value >= GALLERY_MAX) return;
  save();
  nextTick(() => {
    const el = page.value?.elements.find((e) => e.id === id);
    if (!el) return;
    const k = addFreeFrame(el, slot0);
    if (k >= 0) openSlotEdit({ id, slot: k });
  });
}
function removeFrameFromSlot() {
  const el = slotEl.value;
  if (!el || el.preset !== "free") return;
  const n = galleryN(el);
  if (n <= 1) return;
  const del = (a, v) => { const b = padTo(a, n, v); b.splice(draft.gSlot, 1); return b; };
  const rects = galleryFreeRects(el);
  rects.splice(draft.gSlot, 1);
  updateElement(current.value, el.id, { photos: del(el.photos, ""), frames: del(el.frames, ""), focus: del(el.focus, ""), zoom: del(el.zoom, 0), fade: del(el.fade, 0), filters: del(el.filters, null), locks: del(el.locks, false), flips: del(el.flips, false), flipsV: del(el.flipsV, false), pos: rects });
  modalOpen.value = false;
}
// ── di modal Edit Galeri: kanvas mini, frame bisa digeser ──
const freeSel = ref(0);
const freeEffFrames = computed(() => (draft.gFrame !== draft.gFrameOrig ? [] : draft.gFrames || []));
const freeRects = computed(() => (gFree.value ? galleryFreeRects({ photos: draft.gPhotos, frames: freeEffFrames.value, frame: draft.gFrame, pos: draft.gPos }) : []));
function freeAdd() {
  const n = draft.gPhotos.length;
  if (n >= GALLERY_MAX) return;
  const rects = freeRects.value.map((r) => ({ ...r }));
  draft.gPhotos = [...padTo(draft.gPhotos, n, ""), ""];
  draft.gFrames = [...padTo(draft.gFrames, n, ""), ""];
  draft.gFocus = [...padTo(draft.gFocus, n, ""), ""];
  draft.gZooms = [...padTo(draft.gZooms, n, 0), 0];
  draft.gPos = [...rects, freeNextRect(rects, freeSel.value)];
  freeSel.value = n;
}
function freeRemove(i) {
  const n = draft.gPhotos.length;
  if (n <= 1) return;
  const del = (a, v) => { const b = padTo(a, n, v); b.splice(i, 1); return b; };
  const rects = freeRects.value.map((r) => ({ ...r }));
  rects.splice(i, 1);
  draft.gPhotos = del(draft.gPhotos, ""); draft.gFrames = del(draft.gFrames, ""); draft.gFocus = del(draft.gFocus, ""); draft.gZooms = del(draft.gZooms, 0);
  draft.gPos = rects;
  freeSel.value = Math.min(freeSel.value, n - 2);
}
// ── Bentuk per frame (mode Bebas): memilih bentuk hanya mengubah frame yang dipilih; "untuk semua frame" menyamakan semuanya ──
const selFrame = computed(() => freeEffFrames.value[freeSel.value] || draft.gFrame);
function setFrameShape(i, v) {
  if (draft.gFrame !== draft.gFrameOrig) { draft.gFrames = []; draft.gFrameOrig = draft.gFrame; } // bentuk "semua" yang belum disimpan dikunci dulu
  const a = padTo(draft.gFrames, draft.gPhotos.length, "");
  a[i] = v === draft.gFrame ? "" : v;
  draft.gFrames = a;
}
function applyShapeAll(v) { draft.gFrame = v; draft.gFrameOrig = v; draft.gFrames = []; }
// ganti susunan; kalau pindah ke "Bebas", letak frame mengikuti susunan sebelumnya
function onPresetPick(v) {
  const ov = draft.gPreset;
  draft.gPreset = v;
  if (v === "free" && ov !== "free") {
    const n = galleryCount(ov);
    draft.gPhotos = padTo(draft.gPhotos, n, ""); draft.gFrames = padTo(draft.gFrames, n, ""); draft.gFocus = padTo(draft.gFocus, n, ""); draft.gZooms = padTo(draft.gZooms, n, 0);
    draft.gPos = gridToFree(ov);
    freeSel.value = 0;
  }
}
// tombol "+ Tambah frame" di modal galeri (galeri bergrid otomatis jadi Bebas)
function freeAddBtn() {
  if (gCount() >= GALLERY_MAX) return;
  if (!gFree.value) onPresetPick("free");
  freeAdd();
}
// Dari modal satu foto → simpan perubahannya, lalu buka pengaturan galeri (susunan, posisi frame, urutan foto, animasi)
function openGalleryFromSlot() {
  const id = editingId.value;
  save();
  nextTick(() => openEdit(id));
}
const previewImgSrc = computed(() => (safeUrl(draft.src) ? String(draft.src).trim() : ""));
const lumOf = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const previewDark = computed(() => lumOf(isBtnType.value ? draft.bg : isImgType.value ? "" : draft.color) > 0.75); // warna terang → latar gelap agar terbaca
// Pratinjau besar di modal foto (mengikuti rasio & bentuk/frame yang dipilih)
const bigPvRatio = computed(() => (draft.shape === "circle" ? 1 : (Number(draft.w) || 190) / (Number(draft.h) || 250)));
const bigPvBox = computed(() => ({ width: `min(100%, ${Math.round(230 * bigPvRatio.value)}px)`, aspectRatio: String(bigPvRatio.value), margin: "0 auto" }));
const bigPvImgStyle = computed(() => ({
  width: "100%", height: "100%", objectFit: "cover", display: "block",
  borderRadius: draft.shape === "arch" ? "999px 999px 0 0" : draft.shape === "rect" ? "10px" : draft.shape === "square" ? "0" : "50%"
}));
const lookPreviewEl = computed(() => ({ preset: "single", frame: draft.look || "round", frames: [], photos: [safeUrl(draft.src)] }));
const baseFrame = computed(() => (draft.shape === "arch" ? "arch" : draft.shape === "rect" || draft.shape === "square" ? "rect" : "oval"));
const previewImgStyle = computed(() => {
  const shape = editingType.value === "layer" ? "rect" : draft.shape;
  const ratio = shape === "circle" ? 1 : (Number(draft.w) || 190) / (Number(draft.h) || 250);
  const radius = shape === "arch" ? "999px 999px 0 0" : shape === "rect" ? "10px" : shape === "square" ? "0" : "50%";
  return { height: "110px", width: "auto", maxWidth: "100%", aspectRatio: String(ratio), objectFit: "cover", borderRadius: radius };
});
const previewTextStyle = computed(() => ({
  fontFamily: draft.font || undefined, fontSize: Math.min(Number(draft.size) || 16, 28) + "px", color: draft.color || "#000",
  fontWeight: draft.bold ? 700 : 400, fontStyle: draft.italic ? "italic" : "normal", textAlign: draft.align || "center",
  ...fxStyle(draft)
}));
const previewEl = computed(() => ({ ...draft, size: Math.min(Number(draft.size) || 16, 28) }));
const previewBtnStyle = computed(() => ({
  fontFamily: draft.font || undefined, fontSize: Math.min(Number(draft.size) || 14, 20) + "px", color: draft.color || "#fff", background: draft.bg || "#96483e"
}));

const aligns = [
  { v: "left", icon: "i-lucide-align-left" },
  { v: "center", icon: "i-lucide-align-center" },
  { v: "right", icon: "i-lucide-align-right" }
];
const modalTitle = computed(() => ({ text: "Edit Teks", image: "Ganti Foto", button: "Edit Tombol", layer: "Edit Dekorasi", rsvp: "Pengaturan RSVP", countdown: "Atur Countdown", giftcard: "Edit Kartu Gift", gallery: "Edit Galeri", map: "Atur Lokasi Peta", "gallery-slot": "Edit Foto Galeri" }[editingType.value]));
// ── elemen yang diedit digulir ke atas panel; gerakan diputar langsung; galeri Bebas diatur di halaman ──
const arrange = ref(null); // { id, sel }
const nodeOf = (id) => sheetOf(openId.value)?.querySelector(`[data-eid="${id}"]`);
// gulir sampai elemen berada di tengah area yang TIDAK tertutup panel bawah
function focusEl(id) {
  if (!compact.value) return; // desktop: elemen yang diklik sudah kelihatan → jangan menggulir kanvas (terlihat seperti kedip/lompat)
  setTimeout(() => {
    if (fitOn.value) { // halaman sudah dikecilkan utuh → cukup bawa halaman ke bagian atas layar
      sheetOf(openId.value)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const n = nodeOf(id);
    if (!n) return;
    let box = n.parentElement;
    while (box && !(/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
    const top = Math.max(0, box?.getBoundingClientRect().top || 0);
    const panel = document.querySelector('[role="dialog"], .pe-arr');
    const vv = window.visualViewport;
    const bottom = compact.value && panel ? panel.getBoundingClientRect().top : (vv ? vv.height : window.innerHeight);
    const r = n.getBoundingClientRect();
    const gap = Math.max(12, (bottom - top - r.height) / 2);
    (box || window).scrollBy({ top: r.top - top - gap, behavior: "smooth" });
  }, 350); // tunggu panel selesai muncul
}
let animSnap = null; // { id, patch } = gerakan sebelum diedit
const animNow = () => ({ anim: draft.anim, delay: clamp(draft.delay, 0, 10, 0), dur: clamp(draft.dur, 0.2, 5, 1) });
watch(modalOpen, (o) => {
  if (returnToModal.value) return; // hanya ditutup sebentar untuk memilih foto
  if (o) {
    if (arrange.value?.id !== editingId.value) arrange.value = null;
    const el = page.value?.elements.find((e) => e.id === editingId.value);
    if (!el || animSnap?.id === el.id) return; // dibuka lagi setelah memilih foto: simpan nilai awal
    animSnap = { id: el.id, patch: { anim: el.anim, delay: el.delay, dur: el.dur } };
    focusEl(el.id);
  } else {
    if (animSnap && !committed) {
      const cur = page.value?.elements.find((e) => e.id === animSnap.id);
      const P = animSnap.patch;
      if (cur && (cur.anim !== P.anim || cur.delay !== P.delay || cur.dur !== P.dur)) updateElement(current.value, animSnap.id, P); // tidak berubah → jangan sentuh (menghindari replay)
    }
    animSnap = null;
  }
});
watch(() => [draft.anim, draft.delay, draft.dur].join("|"), () => {
  if (!modalOpen.value || !animSnap) return;
  updateElement(current.value, animSnap.id, animNow());
  nextTick(() => {
    const n = nodeOf(animSnap?.id);
    if (!n) return;
    for (const a of [n, ...n.querySelectorAll(".animate__animated")]) { a.style.animationName = "none"; void a.offsetWidth; a.style.animationName = ""; }
  });
});

// Animasi baru dipilih di panel alat → putar langsung di elemen yang sedang dipilih/diedit
function onAnimPicked() {
  const id = animSnap?.id || editingId.value || selectedId.value || oedit.value || tedit.value || gedit.value?.id;
  if (!id) return;
  nextTick(() => nextTick(() => {
    const n = nodeOf(id);
    if (!n) return;
    for (const a of [n, ...n.querySelectorAll(".animate__animated")]) { a.style.animationName = "none"; void a.offsetWidth; a.style.animationName = ""; }
  }));
}
onMounted(() => window.addEventListener("pm-anim-picked", onAnimPicked));
onBeforeUnmount(() => window.removeEventListener("pm-anim-picked", onAnimPicked));
// putar ulang gerakan LANGSUNG di elemen pada halaman (HP: tanpa kotak pratinjau di panel)
function replayLive() {
  const id = animSnap?.id || editingId.value;
  nextTick(() => {
    const n = nodeOf(id);
    if (!n) return;
    for (const a of [n, ...n.querySelectorAll(".animate__animated")]) { a.style.animationName = "none"; void a.offsetWidth; a.style.animationName = ""; }
  });
}
const arrEl = computed(() => page.value?.elements.find((e) => e.id === arrange.value?.id));
function onSlot(ev) {
  if (compactMq.value && page.value?.elements.some((e) => e.id === ev.id)) { // HP/tablet: ketuk foto galeri → overlay galeri (tanpa modal)
    tedit.value = null; oedit.value = null; selectedId.value = ""; arrange.value = null;
    gedit.value = { id: ev.id, slot: ev.slot };
    return;
  }
  let el = page.value?.elements.find((e) => e.id === ev.id);
  if (!el) return;
  if (!compactMq.value) { // desktop: sama seperti elemen lain → klik 1 = pilih galeri, klik lagi = pilih foto di dalamnya
    const picked = selectedId.value === ev.id || arrange.value?.id === ev.id;
    galSlot.value = ev.slot;
    if (deskInline.value) endDeskInline();
    tedit.value = null; oedit.value = null; gedit.value = null; modalOpen.value = false;
    selectedId.value = ev.id;
    if (!picked && ev.slot < galleryN(el)) { arrange.value = null; return; }
  }
  if (el.preset !== "free") { el = toFreeEl(el); if (!el) return; } // semua layout otomatis bisa digeser & diubah ukurannya (ala Canva)
  const sel = ev.slot >= galleryN(el) ? addFreeFrame(el) : ev.slot;
  if (sel < 0) return;
  const fresh = arrange.value?.id !== ev.id;
  if (!fresh) arrPush(); // sentuhan frame (mulai geser/ubah ukuran) → bisa diurungkan
  arrange.value = { id: ev.id, sel };
  galSlot.value = sel;
  if (fresh) focusEl(ev.id);
  // HP: ketuk foto langsung menampilkan panel galeri (foto, bentuk, layout, frame, animasi) tanpa klik "Lainnya"
  const onSame = modalOpen.value && editingType.value === "gallery-slot" && editingId.value === ev.id && draft.gSlot === sel;
  // panel hanya otomatis terbuka saat pertama kali menyentuh galeri (atau kalau panel memang sedang terbuka → pindah ke frame ini).
  // Setelah itu geser / ubah ukuran / pilih frame TIDAK memunculkan panel lagi; buka lewat tombol "Ganti foto" / "Lainnya" di bar bawah.
  if (compact.value && !onSame && (fresh || modalOpen.value)) openSlotEdit({ id: ev.id, slot: sel });
}
function onRects({ id, rects }) { updateElement(current.value, id, { pos: rects }); }
// ── Crop foto langsung di frame (geser = posisi, cubit / slider = zoom). Disimpan sebagai fokus + zoom per foto (non-destruktif) ──
function onCrop({ id, i, focus, zoom, start }) {
  if (start) return arrPush(); // awal sentuhan → bisa diurungkan
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  const n = galleryN(el), f = padTo(el.focus, n, ""), z = padTo(el.zoom, n, 0);
  f[i] = focus; z[i] = zoom;
  updateElement(current.value, id, { focus: f, zoom: z });
}
function onCropOpen({ id, slot }) {
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el || !safeUrl(el.photos?.[slot])) return; // belum ada foto → tidak ada yang di-crop
  if (!compactMq.value) return; // desktop: Crop lewat toolbar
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
// putaran frame terpilih (derajat) + luruskan kembali
const arrRot = computed(() => (arrEl.value ? Number(galleryFreeRects(arrEl.value)[arrange.value.sel]?.rot) || 0 : 0));
function arrStraighten() {
  const el = arrEl.value;
  if (!el) return;
  arrPush();
  updateElement(current.value, el.id, { pos: galleryFreeRects(el).map((r, k) => (k === arrange.value.sel ? { ...r, rot: 0 } : r)) });
}
// pindah frame → keluar dari mode crop
watch(() => arrange.value?.sel, () => { if (arrange.value?.crop) arrange.value = { ...arrange.value, crop: false }; });
// ── Atur susunan bebas: riwayat (Urungkan), duplikat, urutan lapisan, rapikan otomatis ──
const arrHist = ref([]); // snapshot sebelum tiap perubahan
const ARR_KEYS = ["photos", "frames", "focus", "zoom", "fade", "pos"];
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
  while (snap === now && h.length) snap = h.pop(); // lewati snapshot yang sama dengan kondisi sekarang
  arrHist.value = h;
  if (!snap || snap === now) return;
  const data = JSON.parse(snap);
  updateElement(current.value, el.id, data);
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
  const copy = { x: Math.min(src.x + 5, 100 - src.w), y: src.y + 5, w: src.w, h: src.h, ...(typeof src.rot === "number" ? { rot: src.rot } : {}) }; // sedikit bergeser, seperti Canva
  const add = (a, v) => [...padTo(a, n, v), padTo(a, n, v)[i]];
  updateElement(current.value, el.id, { photos: add(el.photos, ""), frames: add(el.frames, ""), focus: add(el.focus, ""), zoom: add(el.zoom, 0), fade: add(el.fade, 0), filters: add(el.filters, null), locks: add(el.locks, false), flips: add(el.flips, false), flipsV: add(el.flipsV, false), pos: [...rects, copy] });
  arrange.value = { ...arrange.value, sel: n };
}
// urutan = lapisan: nomor lebih besar tampil di atas frame lain
function arrOrder(d) {
  const el = arrEl.value, i = arrange.value.sel, n = galleryN(el), j = i + d;
  if (j < 0 || j >= n) return;
  arrPush();
  const sw = (a, v) => { const b = padTo(a, n, v); [b[i], b[j]] = [b[j], b[i]]; return b; };
  updateElement(current.value, el.id, { photos: sw(el.photos, ""), frames: sw(el.frames, ""), focus: sw(el.focus, ""), zoom: sw(el.zoom, 0), fade: sw(el.fade, 0), filters: sw(el.filters, null), locks: sw(el.locks, false), flips: sw(el.flips, false), flipsV: sw(el.flipsV, false), pos: sw(galleryFreeRects(el), null) });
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
    const x0 = Math.round(((100 - (inRow * w + gap * (inRow - 1))) / 2) * 10) / 10; // baris terakhir di tengah
    for (let c = 0; c < inRow; c++) {
      const i = r * cols + c;
      const ratio = galleryRatio((el.frames || [])[i] || el.frame || "round");
      const h = ratio ? (w * ratio[1]) / ratio[0] : w;
      rowH = Math.max(rowH, h);
      pos[i] = { x: Math.round((x0 + c * (w + gap)) * 10) / 10, y: Math.round(y * 10) / 10, w, h: Math.round(h * 10) / 10 };
    }
    y += rowH + gap;
  }
  updateElement(current.value, el.id, { pos });
}
function arrDel() {
  const el = arrEl.value, i = arrange.value.sel, n = galleryN(el);
  if (n <= 1) return;
  arrPush();
  const cut = (a, v) => padTo(a, n, v).filter((_, k) => k !== i);
  updateElement(current.value, el.id, { photos: cut(el.photos, ""), frames: cut(el.frames, ""), focus: cut(el.focus, ""), zoom: cut(el.zoom, 0), fade: cut(el.fade, 0), filters: cut(el.filters, null), locks: cut(el.locks, false), flips: cut(el.flips, false), flipsV: cut(el.flipsV, false), pos: galleryFreeRects(el).filter((_, k) => k !== i) });
  arrange.value = { id: el.id, sel: 0 };
}
function onLayout(v) {
  if (v !== "free") { // layout apa pun langsung bisa diatur bebas: ubah ke posisi bebas dengan letak bawaan layout itu
    const n = galleryCount(v);
    draft.gPreset = "free";
    draft.gPhotos = padTo(draft.gPhotos, n, ""); draft.gFrames = padTo(draft.gFrames, n, ""); draft.gFocus = padTo(draft.gFocus, n, ""); draft.gZooms = padTo(draft.gZooms, n, 0);
    draft.gPos = gridToFree(v);
    freeSel.value = 0;
  } else onPresetPick(v);
  const id = editingId.value;
  save();
  arrange.value = { id, sel: 0 };
  focusEl(id);
}

function toCanvas() {
  const id = editingId.value;
  save();
  arrange.value = { id, sel: 0 };
  focusEl(id);
}

// keyboard HP: panel bawah ikut naik (--kb = tinggi bagian layar yang tertutup keyboard)
const snack = ref(null); // { text, undo, more?: { label, fn } }
let snackTimer = null;
onBeforeUnmount(() => clearTimeout(snackTimer));
const syncKb = () => {
  const v = window.visualViewport;
  document.documentElement.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop))}px`);
};
// keyboard muncul / ketuk kolom ketik di panel → gulir halaman supaya elemen yang diedit tetap kelihatan (tidak tertutup keyboard)
let kbTimer = null;
const refocusEditing = () => {
  if (!compact.value || !modalOpen.value || !editingId.value) return;
  clearTimeout(kbTimer);
  kbTimer = setTimeout(() => focusEl(editingId.value), 120);
};
const onPanelFocusIn = (e) => {
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.closest('[role="dialog"]')) setTimeout(refocusEditing, 280);
};
onMounted(() => { window.visualViewport?.addEventListener("resize", refocusEditing); document.addEventListener("focusin", onPanelFocusIn); });
onBeforeUnmount(() => { window.visualViewport?.removeEventListener("resize", refocusEditing); document.removeEventListener("focusin", onPanelFocusIn); clearTimeout(kbTimer); });
onMounted(() => { window.visualViewport?.addEventListener("resize", syncKb); window.visualViewport?.addEventListener("scroll", syncKb); });
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", syncKb);
  window.visualViewport?.removeEventListener("scroll", syncKb);
  document.documentElement.style.removeProperty("--kb");
});

const modalUiBase = {
  content: "w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};

// ── toolbar bawah ala Canva (HP & tablet < 1024px): alat edit teks di bawah layar, perubahan langsung tampil di kanvas ──
const compactMq = ref(false);
// HP: pengaturan RSVP = modal melayang di tengah (tidak menempel ke bawah); elemen lain & teks (via Lainnya) tetap seperti semula
const compact = computed(() => compactMq.value && editingType.value !== "rsvp");
const tool = ref("font");
let _mq = null;
const _syncMq = () => { compactMq.value = !!_mq?.matches; };
onMounted(() => { _mq = window.matchMedia("(max-width: 1023px)"); _syncMq(); _mq.addEventListener("change", _syncMq); });
onBeforeUnmount(() => _mq?.removeEventListener("change", _syncMq));
// Desktop / tablet lebar (≥768px): panel edit = kartu samping NON-MODAL (tanpa overlay & tanpa kunci pointer) →
// kanvas tetap bisa diklik/digeser saat panel terbuka, ketuk elemen lain langsung pindah, dan Esc menutup panel (= Batal).
const deskMq = ref(false);
let _dq = null;
const _syncDq = () => { deskMq.value = !!_dq?.matches; };
const _onEsc = (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || !modalOpen.value || !deskMq.value || cropOpen.value) return;
  if (document.querySelectorAll('[role="dialog"][data-state="open"]').length > 1) return; // ada modal lain di atasnya (pilih foto, dsb.)
  modalOpen.value = false;
};
const _onDeskEsc = (e) => {
  if (e.key !== "Escape" || !deskInline.value || e.defaultPrevented) return;
  if (deskTyping.value) { deskTyping.value = false; document.activeElement?.blur?.(); } else endDeskInline();
};
// ── Preset teks di panel kiri ──
const TEXT_PRESETS = [
  { label: "Tambah judul", text: "Judul", size: 36, bold: true, show: 24 },
  { label: "Tambah subjudul", text: "Subjudul", size: 22, bold: true, show: 17 },
  { label: "Tambah isi teks", text: "Tulis isi teks di sini", size: 16, bold: false, show: 13 },
];
function addPreset(t) {
  const id = addElement(current.value);
  if (!id) return;
  updateElement(current.value, id, { text: t.text, size: t.size, bold: t.bold });
  startDeskInline(id, true); // langsung bisa diketik
  nextTick(() => sheetOf(openId.value)?.querySelector(`[data-eid="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
}

// ── Clipboard kanvas + menu klik kanan (desktop) ──
const clip = ref(null); // salinan elemen (Kotak beserta isinya), bisa ditempel di halaman lain
const menuAt = ref(null);
function copySel() {
  const el = selEl.value;
  if (!el) return false;
  const inside = el.type === "box" ? groupFlow(page.value.elements).find((b) => b.box?.id === el.id)?.els || [] : [];
  clip.value = JSON.parse(JSON.stringify([el, ...inside]));
  return true;
}
function removeSel() {
  if (!selEl.value || selEl.value.locked) return;
  const id = selEl.value.id;
  endDeskInline();
  delById(id);
}
function cutSel() {
  if (selEl.value?.locked || selEl.value?.grp) return; // blok gift punya dialog hapus sendiri
  if (copySel()) removeSel();
}
function pasteClip() {
  const pg = page.value;
  if (!pg || !clip.value) return;
  const copies = JSON.parse(JSON.stringify(clip.value)).map((c) => { c.id = newElId(); delete c.grp; delete c.locked; return c; });
  const isBox = copies[0].type === "box";
  if (isBox) copies[0].span = copies.length - 1;
  let at = pg.elements.length;
  const sel = selEl.value;
  if (sel) { // tempel tepat di bawah objek terpilih
    const blocks = groupFlow(pg.elements);
    const own = blocks.find((b) => b.box && (b.box.id === sel.id || b.els.some((e) => e.id === sel.id)));
    let last = sel;
    if (own && (isBox || own.box.id === sel.id)) last = own.els[own.els.length - 1] || own.box;
    else if (own) own.box.span = boxSpan(own.box) + 1;
    at = pg.elements.findIndex((e) => e.id === last.id) + 1;
  }
  endDeskInline();
  pg.elements.splice(at, 0, ...copies);
  selectedId.value = copies[0].id;
}
const canMove = (dir) => {
  const el = selEl.value;
  if (!el || el.locked || el.grp || el.type === "box") return false;
  const i = page.value.elements.findIndex((e) => e.id === el.id);
  return i + dir >= 0 && i + dir < page.value.elements.length;
};
const moveSel = (dir) => { if (canMove(dir)) moveElement(current.value, selEl.value.id, dir); };
const toggleLock = () => { if (selEl.value) patchSel({ locked: !selEl.value.locked }); };
const menuItems = computed(() => {
  const el = selEl.value, fixed = !el || !!el.locked;
  return [
    { label: "Salin", key: "Ctrl+C", icon: "i-lucide-copy", off: !el, run: copySel },
    { label: "Potong", key: "Ctrl+X", icon: "i-lucide-scissors", off: fixed || !!el.grp, run: cutSel },
    { label: "Tempel", key: "Ctrl+V", icon: "i-lucide-clipboard", off: !clip.value, run: pasteClip },
    { label: "Duplikat", key: "Ctrl+D", icon: "i-lucide-copy-plus", off: !el, run: onHandleDup },
    { label: "Pindah ke atas", key: "Ctrl+[", icon: "i-lucide-arrow-up", off: !canMove(-1), run: () => moveSel(-1), sep: true },
    { label: "Pindah ke bawah", key: "Ctrl+]", icon: "i-lucide-arrow-down", off: !canMove(1), run: () => moveSel(1) },
    { label: el?.locked ? "Buka kunci" : "Kunci", key: "Alt+Shift+L", icon: el?.locked ? "i-lucide-lock-open" : "i-lucide-lock", off: !el, run: toggleLock },
    { label: "Hapus", key: "Del", icon: "i-lucide-trash-2", off: fixed, run: removeSel, sep: true },
  ];
});
const _onMenu = (e) => {
  if (!wideMq.value || modalOpen.value || deskTyping.value || arrange.value) return;
  const sheet = e.target.closest?.(".pe-sheet");
  if (!sheet || !rootRef.value?.contains(sheet) || sheet.dataset.page !== String(openId.value)) return;
  e.preventDefault();
  const id = e.target.closest("[data-eid]")?.getAttribute("data-eid");
  const el = id && page.value?.elements.find((x) => x.id === id);
  if (el) {
    if ((el.type === "text" || !el.type) && inlineOk(el)) startDeskInline(id);
    else { endDeskInline(); selectedId.value = id; }
  } else if (!e.target.closest(".eh-root")) { endDeskInline(); selectedId.value = ""; }
  menuAt.value = { x: e.clientX, y: e.clientY };
};
onMounted(() => document.addEventListener("contextmenu", _onMenu));
onBeforeUnmount(() => document.removeEventListener("contextmenu", _onMenu));
watch(openId, () => { menuAt.value = null; });

// Shortcut keyboard desktop (tidak aktif saat mengetik di kolom isian/teks): Ctrl/⌘+Z urungkan · Ctrl/⌘+Shift+Z / Ctrl+Y ulangi · Ctrl/⌘+D duplikat · Delete hapus objek terpilih · Ctrl/⌘ + / − / 0 zoom · panah geser objek (Shift = 10)
// zoom kanvas dari gestur (cubit / Ctrl+roda / Ctrl +−0): dikirim useLockPageZoom supaya zoom browser tidak menskalakan topbar & rail
const _onCanvasZoom = (e) => {
  if (modalOpen.value) return;
  const d = e.detail || {};
  if (d.reset) { setCanvasZoom(100); return; }
  if (d.step) { setCanvasZoom(zoom.value + d.step * ZOOM_STEP); return; }
  if (d.factor) {
    let n = Math.round(zoom.value * d.factor);
    if (n === zoom.value) n += d.factor > 1 ? 1 : d.factor < 1 ? -1 : 0;
    setCanvasZoom(n);
  }
};
onMounted(() => window.addEventListener("pm-canvas-zoom", _onCanvasZoom));
onBeforeUnmount(() => window.removeEventListener("pm-canvas-zoom", _onCanvasZoom));
const _typingTarget = (t) => !!t?.closest?.("input, textarea, select, [contenteditable], [role='dialog']");
const _onDeskKeys = (e) => {
  if (!wideMq.value || e.defaultPrevented || _typingTarget(e.target) || deskTyping.value) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === "z") { e.preventDefault(); (e.shiftKey ? redo : undo)(); return; }
  if (mod && k === "y") { e.preventDefault(); redo(); return; }
  if (modalOpen.value || arrange.value) return;
  if (mod && k === "v" && clip.value) { e.preventDefault(); pasteClip(); return; }
  if (!selEl.value) return;
  const textSelected = !!window.getSelection()?.toString(); // biarkan salin teks biasa
  if (mod && k === "c" && !textSelected) { e.preventDefault(); copySel(); return; }
  if (mod && k === "x" && !textSelected) { e.preventDefault(); cutSel(); return; }
  if (mod && (k === "[" || k === "]")) { e.preventDefault(); moveSel(k === "[" ? -1 : 1); return; }
  if (e.altKey && e.shiftKey && e.code === "KeyL") { e.preventDefault(); toggleLock(); return; }
  if (!mod && selEl.value.locked && (k === "delete" || k === "backspace")) { e.preventDefault(); return; }
  // panah (geser 1 / Shift 10) ditangani ElementHandles, jangan digeser dua kali di sini
  if (mod && k === "d") { e.preventDefault(); onHandleDup(); return; }
  if (k === "delete" || k === "backspace") { e.preventDefault(); onHandleDelete(); }
};
onMounted(() => { _dq = window.matchMedia("(min-width: 768px)"); _syncDq(); _dq.addEventListener("change", _syncDq); document.addEventListener("keydown", _onEsc); document.addEventListener("keydown", _onDeskEsc); document.addEventListener("keydown", _onDeskKeys); });
onBeforeUnmount(() => { _dq?.removeEventListener("change", _syncDq); document.removeEventListener("keydown", _onEsc); document.removeEventListener("keydown", _onDeskEsc); document.removeEventListener("keydown", _onDeskKeys); });
watch(compactMq, (v) => { if (v) endDeskInline(); }); // layar mengecil jadi HP/tablet → pakai overlay edit teks bawaan
watch(dtool, (v) => { if (v === "edit") deskTyping.value = true; });
const compactText = computed(() => compact.value && editingType.value === "text");
const sheetTop = useSheetTop(computed(() => modalOpen.value && compact.value));
// mode edit elemen (HP): header atas editor mengecil supaya ruang halaman lebih besar
const editSpace = computed(() => (modalOpen.value && compact.value) || !!arrange.value);
watch(editSpace, (v) => { if (typeof document !== "undefined") document.documentElement.classList.toggle("pe-editing", !!v); });
onBeforeUnmount(() => { if (typeof document !== "undefined") document.documentElement.classList.remove("pe-editing"); });
const fitOn = computed(() => modalOpen.value && compact.value && !arrange.value && !!editingType.value && editingType.value !== "gallery-slot");
// ── LIVE: setiap perubahan di panel langsung tampil di halaman (tanpa klik Simpan).
// "Simpan" = simpan ke database. Panel ditutup tanpa Simpan (Batal / X) → halaman dikembalikan seperti semula. ──
let editSnap = null; // { id, pageIdx, el, D } = keadaan elemen (& data terhubung) sebelum diedit
let editSig = ""; // isi panel saat dibuka
watch(modalOpen, (o) => {
  if (returnToModal.value) return; // hanya ditutup sebentar untuk memilih foto
  if (o) {
    if (!editSnap || editSnap.id !== editingId.value) editSig = JSON.stringify(draft);
  } else if (editSnap) {
    if (!committed && JSON.stringify(draft) !== editSig) restoreEdit(); // tidak ada perubahan → jangan tulis ulang elemen (menghindari replay/kedip)
    editSnap = null; editSig = "";
  }
});
function restoreEdit() {
  const s = editSnap;
  const cur = s && page.value?.elements.find((e) => e.id === s.id);
  if (!cur) return;
  const patch = { ...s.el };
  for (const k of Object.keys(cur)) if (!(k in patch)) patch[k] = undefined;
  updateElement(s.pageIdx, s.id, patch);
  for (const [k, v] of Object.entries(s.D)) store.undangan[k] = v;
}
watch(() => (modalOpen.value && !compactText.value ? JSON.stringify(draft) : ""), (sig) => {
  if (!sig || sig === editSig) return;
  const id = editingId.value;
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  if (!editSnap || editSnap.id !== id) {
    const D = {};
    for (const k of [editBound.value, editBindImg.value, editBindUrl.value]) if (k) D[k] = store.undangan[k];
    editSnap = { id, pageIdx: current.value, el: JSON.parse(JSON.stringify(el)), D };
  }
  committed = false;
  applyEdit(true);
});
const LIVE_KEYS = ["text", "font", "size", "color", "bold", "italic", "align", ...FX_KEYS];
let liveSnap = null; // { id, patch } = gaya elemen sebelum diedit (untuk dibatalkan)
let liveSig = "";
let committed = false;
const liveText = () => (editLocked.value || editBound.value ? {} : { text: editGuest.value ? guestText(draft.text) : draft.text });
const livePatch = () => ({ ...liveText(), font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch(), ...(props.designer ? { mt: clamp(draft.mt, 0, 300, 0) } : {}) });
watch(() => (modalOpen.value && liveSnap ? JSON.stringify(livePatch()) + "|" + (editBound.value ? draft.text : "") : ""), (sig) => {
  if (!sig || !liveSnap || sig === liveSig) return;
  liveSig = sig;
  updateElement(current.value, liveSnap.id, livePatch()); // live: kanvas ikut berubah saat alat digeser
  if (editBound.value && !editLocked.value) store.undangan[editBound.value] = draft.text; // teks terikat data → ikut live
});
watch(modalOpen, (o) => {
  if (o || returnToModal.value || !liveSnap) return;
  if (!committed && compactText.value) emit("persist"); // teks di HP: tanpa tombol Simpan/Batal → perubahan langsung dipakai & disimpan saat panel ditutup
  else if (!committed) { restoreSnap(liveSnap); if (liveSnap.bound) store.undangan[liveSnap.bound] = liveSnap.boundVal; } // ditutup tanpa Simpan → kembalikan
  liveSnap = null; liveSig = "";
});
// HP/tablet: panel edit jadi "sheet" bawah yang non-modal → layar/kanvas tetap bisa di-scroll saat edit elemen
// (tanpa overlay & tanpa kunci scroll). Panel ditutup lewat tombol X / Batal / Simpan, bukan ketuk di luar.
const sheetMode = computed(() => compact.value);
// Menutup panel: jangan kembalikan fokus ke elemen sebelumnya (fokus ulang membuat browser menggulir/merender ulang halaman → layar berkedip)
const NO_REFOCUS = { onCloseAutoFocus: (e) => { e.preventDefault(); document.activeElement?.blur?.(); } };
const panelFree = computed(() => sheetMode.value || deskMq.value); // non-modal: HP (sheet bawah) & desktop (kartu samping)
// ── Toolbar bawah untuk SEMUA elemen (HP/tablet): isi panel dibagi per alat, ala Canva.
// Teks punya toolbar sendiri (TextToolSheet). Di desktop semua bagian tetap tampil seperti biasa.
const EDIT_TOOLS = {
  isi: { label: "Isi", icon: "i-lucide-pencil-line" },
  opsi: { label: "Opsi", icon: "i-lucide-list-checks" },
  gaya: { label: "Gaya", icon: "i-lucide-palette" },
  anim: { label: "Animasi", icon: "i-lucide-sparkles" },
  waktu: { label: "Waktu", icon: "i-lucide-calendar-clock" },
  foto: { label: "Foto", icon: "i-lucide-image" },
  frame: { label: "Frame", icon: "i-lucide-frame" },
  ukuran: { label: "Ukuran", icon: "i-lucide-scaling" },
  bentuk: { label: "Bentuk", icon: "i-lucide-shapes" },
  lain: { label: "Lainnya", icon: "i-lucide-sliders-horizontal" },
  lokasi: { label: "Lokasi", icon: "i-lucide-map-pin" },
  tampilan: { label: "Tampilan", icon: "i-lucide-layout-panel-top" },
  rekening: { label: "Rekening", icon: "i-lucide-landmark" },
  layout: { label: "Layout", icon: "i-lucide-layout-grid" }
};
const sheetTools = computed(() => {
  if (!sheetMode.value || compactText.value) return [];
  const d = props.designer;
  const keys = {
    rsvp: ["isi", "opsi", ...(d ? ["gaya"] : []), "anim"],
    countdown: ["waktu", "gaya", "anim"],
    "gallery-slot": ["foto", "bentuk", "layout", "frame", "anim"],
    gallery: ["layout", "foto", "bentuk", "anim"],
    map: ["lokasi", "tampilan", "anim"],
    giftcard: ["rekening", "gaya", "anim"],
    image: d ? ["foto", "frame", "ukuran", "anim"] : ["foto", "frame", "anim"],
    button: ["isi", "gaya", "anim"],
    layer: ["isi", "anim"]
  }[editingType.value] || [];
  return keys.map((k) => ({ k, ...EDIT_TOOLS[k] }));
});
const etool = ref("");

const tabOn = (k) => !sheetTools.value.length || etool.value === k;
// elemen baru → mulai dari alat pertama; dibuka lagi setelah pilih foto → alat terakhir tetap
watch(() => [editingId.value, editingType.value], () => { etool.value = sheetTools.value[0]?.k || ""; });
watch(sheetTools, (t) => { if (t.length && !t.some((x) => x.k === etool.value)) etool.value = t[0].k; });
const isGalleryEdit = computed(() => editingType.value === "gallery" || editingType.value === "gallery-slot");
const modalUi = computed(() => (sheetMode.value ? {
  ...modalUiBase,
  overlay: "z-[100010] !bg-transparent",
  content: "z-[100011] !fixed !top-auto !bottom-[var(--kb,0px)] !left-0 !right-0 !translate-x-0 !translate-y-0 w-full max-w-[640px] !mx-auto !my-0 " + (isGalleryEdit.value ? "max-h-[72dvh]" : "max-h-[68dvh]") + " !rounded-b-none rounded-t-2xl !bg-white !text-slate-900 ring-1 ring-slate-200 shadow-[0_-8px_30px_rgba(15,23,42,.18)]",
  header: "!px-4 !py-0 !min-h-12",
  close: "!top-0.5 !end-1 !size-11 justify-center",
  body: "!p-3 !pb-1 overflow-y-auto overscroll-contain",
  footer: "!px-3 !py-2.5"
} : modalUiBase));


// ── aksi halaman ──
// Tambah halaman: tombol membuka modal pilih layout → halaman baru SELALU di paling bawah (akhir daftar),
// lalu langsung dibuka & digulir ke layar. Salin halaman (onDup) tetap diletakkan tepat setelah halaman yang disalin.
const layoutOpen = ref(false);
// dipakai bottom nav editor mobile → buka pemilih layout "Tambah Halaman"
// menu "Tambah" di nav bawah (HP): Halaman baru · Teks · Foto · Tombol · Peta · Countdown · RSVP · Kartu Gift · Rekening & Alamat
const addMenu = ref(false);
const soonOpen = ref(false); // modal "Elemen lainnya" (segera hadir)
function pickAdd(what) {
  addMenu.value = false;
  if (what === "page") { layoutOpen.value = true; return; }
  onAdd(what);
}
// dipakai rail menu desktop: tambah elemen langsung (tanpa menu "Tambah")
function addByKey(k) {
  addMenu.value = false;
  const fn = { teks: addElement, foto: addImage, tombol: addButton, peta: addMap, countdown: addCountdown, rsvp: addRsvpOnce, kotak: addBox }[k];
  if (fn) return onAdd(fn);
  if (k === "gift") giftOpen.value = true;
  else if (k === "lainnya") soonOpen.value = true;
}
defineExpose({ openAddPage: () => { layoutOpen.value = true; }, openAddMenu: () => { addMenu.value = true; }, addByKey });
function onPickLayout(newPage) {
  const at = addPage(null, newPage);
  openId.value = pages.value[at]?.id ?? openId.value;
  scrollToPage(openId.value);
}
function onDup() { openId.value = pages.value[duplicatePage(current.value)]?.id ?? openId.value; scrollToPage(openId.value); }
function onDel() {
  if (pages.value.length <= 1) return;
  if (!confirm(`Hapus halaman "${page.value?.name}"?`)) return;
  const i = removePage(current.value);
  openId.value = pages.value[i]?.id ?? null;
  if (openId.value) scrollToPage(openId.value);
}
function togglePanel() {
  setPagePanel(current.value, { shape: page.value?.panel?.shape === "arch" ? "none" : "arch" });
}
</script>

<template>
  <div :style="(modalOpen && compact) || arrange ? { paddingBottom: 'calc(60dvh + var(--kb, 0px))' } : deskInline ? { paddingBottom: '44dvh' } : null" ref="rootRef" class="pe-root" :class="{ 'list-closed': !listOpen }">
    <!-- MUSIK: saklar aktif/nonaktif langsung di sini; modal hanya untuk memilih lagu (daftar panjang + preview) → tombol musik muncul di preview & undangan -->
    <div class="pe-music">
      <UIcon name="i-lucide-music" class="pe-music-ico" />
      <span class="pe-music-name">{{ store.musikAktif === false ? "Musik nonaktif" : store.undangan.musik || "Belum ada lagu dipilih" }}</span>
      <button type="button" class="pe-music-sw" :class="{ on: store.musikAktif !== false }" role="switch" :aria-checked="store.musikAktif !== false" aria-label="Musik latar aktif" @click="store.musikAktif = store.musikAktif === false"><i /></button>
      <button type="button" class="pe-edit" @click="emit('musik')">Pilih Musik</button>
    </div>

    <!-- TIPE UNDANGAN: scroll (gulir ke bawah) | swipe (geser, navigasi ikon di bawah) -->
    <div class="pe-mode" role="group" aria-label="Tipe undangan">
      <span class="pe-mode-lbl">Tipe undangan</span>
      <button type="button" class="pe-mode-btn" :class="{ on: mode === 'scroll' }" @click="setMode('scroll')"><UIcon name="i-lucide-arrow-down-up" /> Scroll</button>
      <button type="button" class="pe-mode-btn" :class="{ on: mode === 'swipe' }" @click="setMode('swipe')"><UIcon name="i-lucide-gallery-horizontal" /> Swipe</button>
    </div>

    <!-- HP/tablet: daftar halaman dilipat supaya kanvas langsung terlihat -->
    <button type="button" class="pe-listbtn" :aria-expanded="listOpen" @click="listOpen = !listOpen">
      <UIcon name="i-lucide-list" /> {{ listOpen ? "Tutup daftar halaman" : `Daftar halaman (${pages.length})` }}
    </button>

    <div
      v-for="(p, i) in pages"
      :key="p.id"
      class="pe-item"
      :class="{
        over: overTop === i,
        'over-end': overTop === pages.length && i === pages.length - 1,
        dragging: dragFrom === i,
        on: openId === p.id
      }"
      :style="dragFrom === i ? { transform: `translateY(${dragDy}px)`, '--pe-dy': `${dragDy}px` } : null"
    >
      <!-- BARIS HALAMAN -->
      <div class="pe-row" @click="wideMq && toggleOpen(p.id)">
        <span
          class="pe-handle"
          :class="{ off: p.visible === false }"
          title="Geser untuk ubah urutan"
          aria-label="Geser untuk ubah urutan halaman"
          @pointerdown="onHandleDown(i, $event)"
          @contextmenu.prevent
        ><UIcon name="i-lucide-arrow-up-down" /></span>
        <span class="pe-rname">{{ p.name }}</span>
        <button v-if="isAdmin" type="button" class="pe-code" title="Edit HTML section (admin)" aria-label="Edit HTML section" @click.stop="openHtmlView(p.id)">
          <UIcon name="i-lucide-code-xml" />
        </button>
        <button
          type="button"
          class="pe-tog"
          :class="{ on: p.visible !== false }"
          :aria-label="p.visible !== false ? 'Sembunyikan halaman' : 'Tampilkan halaman'"
          @click.stop="setPageVisible(i, p.visible === false)"
        ><span /></button>
        <button type="button" class="pe-edit" :class="{ on: openId === p.id }" @click.stop="toggleOpen(p.id)">Edit</button>
      </div>

    </div>

    <CanvasMenu :at="menuAt" :items="menuItems" @close="menuAt = null" />
    <button type="button" class="pe-addpage" @click="layoutOpen = true"><UIcon name="i-lucide-plus" /> Tambah Halaman</button>
    <template v-for="p in (page ? [page] : [])" :key="'kanvas'">
      <!-- PANEL EDIT (halaman terpilih) -->
      <div class="pe-open">
        <div class="pe-head">
        <div class="pe-toolbar">
          <button type="button" class="pe-ico" title="Ikon halaman (tombol navigasi tipe Swipe)" aria-label="Ganti ikon halaman" @click="iconOpen = true">
            <UIcon :name="`i-lucide-${pageIconName(p)}`" />
          </button>
          <input class="pe-name" :value="p.name" maxlength="30" placeholder="Judul halaman" aria-label="Judul halaman" @input="renamePage(current, $event.target.value)" />
          <button type="button" class="pe-ico" :class="{ on: !!p.bg?.custom && p.bg?.image === p.bg?.custom }" title="Background halaman" aria-label="Background halaman" @click="bgOpen = true">
            <UIcon name="i-lucide-image" />
          </button>
          <button type="button" class="pe-ico" title="Putar ulang gerakan" aria-label="Putar ulang gerakan" @click="replay[p.id] = (replay[p.id] || 0) + 1"><UIcon name="i-lucide-play" /></button>
          <button type="button" class="pe-ico" title="Salin halaman" aria-label="Salin halaman" @click="onDup"><UIcon name="i-lucide-copy" /></button>
          <button type="button" class="pe-ico" title="Hapus halaman" aria-label="Hapus halaman" :disabled="pages.length <= 1" @click="onDel"><UIcon name="i-lucide-trash-2" /></button>
        </div>

        <div v-if="wideMq" class="pe-zoom" role="group" aria-label="Kontrol kanvas" @click.stop>
          <!-- daftar halaman -->
          <div v-if="stripOpen" class="pe-pop pe-strip">
            <span class="pe-mode2" role="group" aria-label="Tipe undangan">
              <button type="button" :class="{ on: mode === 'scroll' }" @click="setMode('scroll')"><UIcon name="i-lucide-arrow-down-up" /> Scroll</button>
              <button type="button" :class="{ on: mode === 'swipe' }" @click="setMode('swipe')"><UIcon name="i-lucide-gallery-horizontal" /> Swipe</button>
            </span>
            <button v-for="(pg, i) in pages" :key="pg.id" type="button" class="pe-chip" :class="{ on: pg.id === openId, off: pg.visible === false }" @click="toggleOpen(pg.id)">
              <b>{{ i + 1 }}</b><span>{{ pageLabel(pg, i) }}</span>
            </button>
          </div>
          <!-- bantuan -->
          <div v-if="helpOpen" class="pe-pop pe-help">
            <p class="pe-help-h">Pintasan keyboard</p>
            <div v-for="[k, t] in SHORTCUTS" :key="k" class="pe-help-r"><kbd>{{ k }}</kbd><span>{{ t }}</span></div>
            <button type="button" class="pe-help-tour" @click="startTutorial"><UIcon name="i-lucide-book-open" /> Mulai tutorial</button>
          </div>
          <input class="pe-zoom-range" type="range" :min="ZOOM_MIN" :max="ZOOM_MAX" step="1" :value="zoom" aria-label="Zoom kanvas" @input="setCanvasZoom(+$event.target.value)" @dblclick="setCanvasZoom(100)" />
          <button type="button" class="pe-zoom-v pe-zoom-pct" title="Klik untuk kembali ke 100%" @click="setCanvasZoom(100)">{{ zoom }}%</button>
          <button type="button" class="pe-zb pe-zb-txt" :class="{ on: stripOpen }" :aria-pressed="stripOpen" @click="stripOpen = !stripOpen; helpOpen = false"><UIcon name="i-lucide-layout-panel-top" /> Halaman</button>
          <span class="pe-zoom-v" title="Halaman aktif">{{ current + 1 }}/{{ pages.length }}</span>
          <button type="button" class="pe-zb" title="Lihat semua halaman" aria-label="Lihat semua halaman" @click="gridOpen = true"><UIcon name="i-lucide-layout-grid" /></button>
          <button type="button" class="pe-zb" :title="isFs ? 'Keluar layar penuh' : 'Layar penuh'" :aria-label="isFs ? 'Keluar layar penuh' : 'Layar penuh'" @click="toggleFs"><UIcon :name="isFs ? 'i-lucide-minimize' : 'i-lucide-maximize'" /></button>
          <button type="button" class="pe-zb" :class="{ on: helpOpen }" title="Bantuan" aria-label="Bantuan" @click="helpOpen = !helpOpen; stripOpen = false"><UIcon name="i-lucide-circle-help" /></button>
        </div>
        </div>
        <div v-if="designer" class="pe-bar">
          <button type="button" class="pe-btn" @click="onAdd(addElement)"><UIcon name="i-lucide-type" /> Teks</button>
          <button type="button" class="pe-btn" @click="onAdd(addImage)"><UIcon name="i-lucide-image-plus" /> Foto</button>
          <button type="button" class="pe-btn" @click="onAdd(addButton)"><UIcon name="i-lucide-mouse-pointer-click" /> Tombol</button>
          <button type="button" class="pe-btn" @click="onAdd(addInstagram)"><UIcon name="i-lucide-instagram" /> Instagram</button>
          <button type="button" class="pe-btn" @click="onAdd(addLayer)"><UIcon name="i-lucide-flower-2" /> Dekorasi</button>
          <button type="button" class="pe-btn" @click="onAdd(addRsvp)"><UIcon name="i-lucide-mail-check" /> RSVP</button>
          <button type="button" class="pe-btn" @click="onAdd(addCountdown)"><UIcon name="i-lucide-timer" /> Countdown</button>
          <button type="button" class="pe-btn" @click="giftOpen = true"><UIcon name="i-lucide-gift" /> Gift</button>
          <button type="button" class="pe-btn" @click="onAdd(addBox)"><UIcon name="i-lucide-square-dashed" /> Kotak</button>
          <button type="button" class="pe-btn" @click="onAdd(addGallery)"><UIcon name="i-lucide-layout-grid" /> Galeri</button>
          <button type="button" class="pe-btn" @click="onAdd(addMap)"><UIcon name="i-lucide-map-pin" /> Peta</button>
        </div>
        <div v-if="designer" class="pe-bar pe-bar2">
          <button type="button" class="pe-ico" :class="{ on: p.panel?.shape === 'arch' }" title="Panel lengkung" @click="togglePanel">
            <UIcon name="i-lucide-panel-top" />
          </button>
          <label class="pe-clr" title="Warna latar">
            <UIcon name="i-lucide-paint-bucket" />
            <input type="color" :value="p.bg?.color || '#ffffff'" @input="setPageBg(current, { color: $event.target.value })" />
          </label>
          <template v-if="p.panel?.shape === 'arch'">
            <label class="pe-clr" title="Warna panel">
              <UIcon name="i-lucide-panel-top" />
              <input type="color" :value="p.panel?.color || '#ffffff'" @input="setPagePanel(current, { color: $event.target.value })" />
            </label>
            <label class="pe-clr" title="Transparansi panel">
              <UIcon name="i-lucide-droplet" />
              <input type="range" min="0" max="1" step="0.05" :value="p.panel?.alpha ?? 1" class="pe-range" @input="setPagePanel(current, { alpha: Number($event.target.value) })" />
            </label>
            <label class="pe-clr" title="Garis tepi panel">
              <UIcon name="i-lucide-square-dashed" />
              <input type="color" :value="p.panel?.border || '#96483e'" @input="setPagePanel(current, { border: $event.target.value })" />
            </label>
            <button v-if="p.panel?.border" type="button" class="pe-btn ghost" @click="setPagePanel(current, { border: '' })">Tanpa garis</button>
          </template>
          <button v-if="p.bg?.image" type="button" class="pe-btn ghost" @click="setPageBg(current, { image: '' })"><UIcon name="i-lucide-x" /> Latar</button>
        </div>
        <!-- KANVAS: semua halaman menyambung jadi satu, sama seperti preview -->
        <div class="pe-stage-area">
          <div class="pe-canvas" :style="{ width: stageW + 'px' }">
            <div
              v-for="s in canvasPages"
              :key="s.id"
              class="pe-sheet"
              :class="{ on: s.id === openId, off: s.visible === false }"
              :data-page="s.id"
              @click="onSheetClick(s.id, $event)"
              @dblclick="s.id === openId && onAreaDbl($event)"
            >
              <ElementHandles v-if="s.id === openId && handleId" :id="handleId" :el="s.elements.find((e) => e.id === handleId)" :scale="scale" :tick="`${measuredH}|${stageW}|${deskInline}|${deskTyping}|${dEl?.text}|${dEl?.size}`" :transform="!deskTyping" :body-drag="!deskTyping" :any-drag="!deskTyping" @move="onHandleMove" @duplicate="onHandleDup" @delete="onHandleDelete" />
              <!-- desktop: tombol halaman di sisi kiri kanvas -->
              <div class="pe-side" @click.stop>
                <button type="button" title="Naikkan" aria-label="Naikkan halaman" :disabled="idxOf(s.id) === 0" @click="sideMove(s.id, -1)"><UIcon name="i-lucide-chevron-up" /></button>
                <button type="button" title="Turunkan" aria-label="Turunkan halaman" :disabled="idxOf(s.id) === pages.length - 1" @click="sideMove(s.id, 1)"><UIcon name="i-lucide-chevron-down" /></button>
                <button type="button" title="Tampilkan / sembunyikan" aria-label="Tampilkan atau sembunyikan halaman" @click="setPageVisible(idxOf(s.id), s.visible === false)"><UIcon :name="s.visible === false ? 'i-lucide-eye-off' : 'i-lucide-eye'" /></button>
                <button type="button" title="Background halaman" aria-label="Background halaman" @click="sideDo(s.id, () => (bgOpen = true))"><UIcon name="i-lucide-image" /></button>
                <button v-if="mode === 'swipe'" type="button" title="Ikon halaman" aria-label="Ikon halaman" @click="sideDo(s.id, () => (iconOpen = true))"><UIcon :name="`i-lucide-${pageIconName(s)}`" /></button>
                <button type="button" title="Putar ulang gerakan" aria-label="Putar ulang gerakan" @click="replay[s.id] = (replay[s.id] || 0) + 1"><UIcon name="i-lucide-play" /></button>
                <button type="button" title="Salin halaman" aria-label="Salin halaman" @click="sideDo(s.id, onDup)"><UIcon name="i-lucide-copy" /></button>
                <button type="button" title="Hapus halaman" aria-label="Hapus halaman" :disabled="pages.length <= 1" @click="sideDo(s.id, onDel)"><UIcon name="i-lucide-trash-2" /></button>
              </div>
              <div class="pe-stage-wrap" :style="{ width: stageW + 'px', height: sheetH(s.id) + 'px' }">
                <PageStage
                  :key="`${s.id}-${replay[s.id] || 0}`" :page="s" :scale="scale" :height="stageH" :data="store.undangan" :designer="designer" editable
                  :arrange="s.id === openId ? arrange : null" :inline="s.id === openId ? deskInline : ''" :typing="s.id === openId && deskTyping"
                  @edit="(id, part) => pickOn(s.id, id, part)" @edit-slot="slotOn(s.id, $event)" @gallery-rects="onSheet(s.id, onRects, $event)"
                  @gallery-crop="onSheet(s.id, onCrop, $event)" @gallery-cropmode="onSheet(s.id, onCropOpen, $event)" @measure="measured[s.id] = $event" @layer-move="onSheet(s.id, onLayerMove, $event)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <UModal v-model:open="gridOpen" title="Semua halaman" :ui="{ overlay: '!z-[100040]', content: '!z-[100041] w-[calc(100vw-24px)] max-w-[860px] mx-auto my-auto rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200', title: '!text-[#004835] dark:!text-[#004835]', body: '!p-4' }">
      <template #body>
        <div class="pe-grid">
          <button v-for="(pg, i) in pages" :key="pg.id" type="button" class="pe-gcard" :class="{ on: pg.id === openId, off: pg.visible === false }" @click="goPage(pg.id)">
            <span class="pe-gth"><PageStage :page="pg" :scale="0.4" :height="PAGE_STAGE.height" :data="store.undangan" thumb still /></span>
            <span class="pe-gl"><b>{{ i + 1 }}</b> {{ pageLabel(pg, i) }}</span>
          </button>
        </div>
      </template>
    </UModal>

    <Teleport to="body">
      <div v-if="showSelBar" class="pe-selbar" role="toolbar" aria-label="Elemen terpilih">
        <button type="button" class="pe-selbar-edit" @click="openEdit(selectedId)"><UIcon name="i-lucide-pencil-line" /><span>Edit {{ SEL_NAMES[selEl.type] || "elemen" }}</span></button>
        <button type="button" class="pe-selbar-x" aria-label="Batal pilih" @click="selectedId = ''"><UIcon name="i-lucide-x" /></button>
      </div>
    </Teleport>
    <Teleport to="body">
      <Transition name="pe-addm">
        <div v-if="addMenu" class="pe-addm-bg" @click.self="addMenu = false">
          <div class="pe-addm" role="menu" aria-label="Tambah">
            <button type="button" role="menuitem" @click="pickAdd('page')"><UIcon name="i-lucide-file-plus" /><span>Halaman</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addElement)"><UIcon name="i-lucide-type" /><span>Teks</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addImage)"><UIcon name="i-lucide-image-plus" /><span>Foto</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addButton)"><UIcon name="i-lucide-mouse-pointer-click" /><span>Tombol</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addMap)"><UIcon name="i-lucide-map-pin" /><span>Peta</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addCountdown)"><UIcon name="i-lucide-timer" /><span>Countdown</span></button>
            <button type="button" role="menuitem" @click="pickAdd(addRsvpOnce)"><UIcon name="i-lucide-mail-check" /><span>RSVP</span></button>
            <button type="button" role="menuitem" @click="addMenu = false; giftOpen = true"><UIcon name="i-lucide-gift" /><span>Gift</span></button>
            <button type="button" role="menuitem" @click="addMenu = false; soonOpen = true"><UIcon name="i-lucide-layout-grid" /><span>Elemen lainnya</span></button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <UModal
      v-model:open="soonOpen"
      title="Elemen lainnya"
      :ui="{
        overlay: '!z-[100040]',
        content: '!z-[100041] w-[calc(100vw-24px)] max-w-[380px] mx-auto my-auto rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
        title: '!text-[#1a2e45] dark:!text-[#1a2e45]',
        body: '!p-4'
      }"
    >
      <template #body>
        <div style="text-align:center;padding:8px 4px 4px">
          <div style="font-size:40px;line-height:1">🚧</div>
          <p style="margin:10px 0 4px;font-size:16px;font-weight:700;color:#1a2e45">Segera hadir</p>
          <p style="margin:0 0 14px;font-size:13px;color:#64748b">Elemen lainnya sedang kami siapkan. Nantikan ya!</p>
          <button type="button" style="width:100%;min-height:44px;border-radius:12px;background:#0f766e;color:#fff;font-weight:700;font-size:14px" @click="soonOpen = false">Oke, mengerti</button>
        </div>
      </template>
    </UModal>
    <GiftTypePicker v-model:open="giftOpen" :data="store.undangan" @select="pickGift" />
    <Teleport to="body">
      <Transition name="pe-addm">
        <div v-if="delAsk" class="pe-dq-bg" @click.self="delAsk = null">
          <div class="pe-dq" role="dialog" aria-label="Hapus dari blok gift">
            <p class="pe-dq-ttl">Hapus dari blok gift</p>
            <button type="button" class="pe-dq-btn" @click="askSolo"><UIcon name="i-lucide-eraser" /><span><b>{{ delAsk.box ? "Hapus kotak & isinya" : "Hapus elemen ini saja" }}</b><small>{{ delAsk.box ? "Bingkai dan semua isi di dalamnya" : "Bagian lain di blok tetap ada" }}</small></span></button>
            <button type="button" class="pe-dq-btn danger" @click="askAll"><UIcon name="i-lucide-trash-2" /><span><b>Hapus seluruh blok</b><small>Semua elemen di blok ini sekaligus</small></span></button>
            <button type="button" class="pe-dq-cancel" @click="delAsk = null">Batal</button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <MediaPicker v-model:open="pickerOpen" :multiple="pickerMulti" :max="pickerMax" @select="onPicked" @select-many="onPickedMany" />
    <PhotoCropModal v-model:open="cropOpen" :src="cropSrc" :ratio="cropInitRatio" @done="onCropped" />
    <PageLayoutPicker v-model:open="layoutOpen" :data="store.undangan" @select="onPickLayout" />
    <PageIconPicker v-model:open="iconOpen" :page="page" @select="setPageIcon(current, $event)" />
    <PageBgModal
      v-model:open="bgOpen"
      :apply-all="bgAll"
      fx
      :page="page"
      @update:apply-all="setBgAll($event, current)"
      @set-fx="setPageBgFx(current, $event)"
      @set-panel="setPagePanel(current, $event)"
      @pick-slide="pickBgSlide"
      @remove-slide="removeBgSlide(current, $event)"
      @pick-custom="pickBgCustom"
      @use-main="usePageMainBg(current)"
      @use-custom="usePageCustomBg(current)"
      @remove-custom="removePageCustomBg(current)"
    />
    <SectionHtmlViewer v-if="isAdmin" v-model:open="htmlViewOpen" :pages="pages" :current-id="htmlViewId" @apply="onApplyHtml" />

    <!-- EDIT TEKS LANGSUNG (ala Canva) -->
    <InlineTextOverlay v-if="tEl" :page="page" :el="tEl" :data="store.undangan" :designer="designer" :stage-height="stageH" @close="endText" @delete="delText" @duplicate="dupText" @edit="openEdit" />
    <!-- EDIT TOMBOL & FOTO (HP/tablet): gaya yang sama dengan edit teks -->
    <ElementToolOverlay v-if="oEl" :page="page" :el="oEl" :gift-part="oEl.type === 'giftcard' ? ogift : undefined" :data="store.undangan" :designer="designer" :stage-height="stageH" @close="endOv" @delete="delOv" @duplicate="dupOv" @edit="openEdit" />
    <!-- EDIT GALERI (HP/tablet): tanpa modal -->
    <GalleryToolOverlay v-if="gEl" :page="page" :el="gEl" :data="store.undangan" :designer="designer" :stage-height="stageH" :slot0="gedit.slot" @close="endGo" @delete="delGo" @edit="openEdit" />

    <!-- MODAL EDIT ELEMEN -->
    <Transition name="pe-snack">
      <div v-if="snack && !modalOpen && !arrange" class="pe-snack" role="status">
        <span>{{ snack.text }}</span>
        <button type="button" @click="snack.undo">Urungkan</button>
        <button v-if="snack.more" type="button" class="pe-snack-more" @click="snack.more.fn">{{ snack.more.label }}</button>
      </div>
    </Transition>

    <!-- ATUR SUSUNAN GALERI (mode bebas): toolbar ala Canva -->
    <div v-if="arrEl && !modalOpen && compactMq" class="pe-arr" role="toolbar" aria-label="Atur susunan galeri">
      <!-- MODE CROP: geser foto di dalam frame + zoom -->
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
          <button type="button" @click="openSlotEdit({ id: arrange.id, slot: arrange.sel })"><UIcon name="i-lucide-image" /><span>Ganti foto</span></button>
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
          <button type="button" @click="openSlotEdit({ id: arrange.id, slot: arrange.sel })"><UIcon name="i-lucide-image" /><span>Ganti foto</span></button>
          <button type="button" :disabled="!arrPhoto" @click="arrange = { ...arrange, crop: true }"><UIcon name="i-lucide-crop" /><span>Crop</span></button>
          <button v-if="arrRot" type="button" @click="arrStraighten"><UIcon name="i-lucide-rotate-ccw" /><span>Luruskan</span></button>
          <button type="button" :disabled="arrN >= GALLERY_MAX" @click="arrAdd"><UIcon name="i-lucide-square-plus" /><span>Frame baru</span></button>
          <button type="button" :disabled="arrN >= GALLERY_MAX" @click="arrDup"><UIcon name="i-lucide-copy-plus" /><span>Duplikat</span></button>
          <button type="button" :disabled="arrange.sel >= arrN - 1" @click="arrOrder(1)"><UIcon name="i-lucide-bring-to-front" /><span>Ke depan</span></button>
          <button type="button" :disabled="arrange.sel <= 0" @click="arrOrder(-1)"><UIcon name="i-lucide-send-to-back" /><span>Ke belakang</span></button>
          <button type="button" @click="arrTidy"><UIcon name="i-lucide-layout-grid" /><span>Rapikan</span></button>
          <button type="button" @click="openEdit(arrange.id)"><UIcon name="i-lucide-sliders-horizontal" /><span>Lainnya</span></button>
          <button type="button" class="danger" :disabled="arrN <= 1" @click="arrDel"><UIcon name="i-lucide-trash-2" /><span>Hapus</span></button>
        </div>
      </template>
    </div>


    <!-- toolbar melayang (desktop): muncul saat elemen diklik -->
    <ElementFloatBar
      v-if="floatEl && (wideMq || busyId)" @busy="onFloatBusy"
      :el="floatEl"
      :label="elLabel(floatEl)"
      :can-front="canMove(1)"
      :can-back="canMove(-1)"
      :show-settings="!inlineOk(floatEl)"
      :designer="designer"
      :data="store.undangan"
      :slot-index="galSlot" @update:slot-index="onGalSlot"
      :label-bound="floatEl.type === 'button' && hasToken(floatEl.label)"
      @move="floatMove"
      @patch="patchFloat"
      @duplicate="onHandleDup"
      @delete="onHandleDelete"
      @settings="openEditModal(floatEl.id)"
      @done="endDeskInline"
    />


    <UModal v-model:open="modalOpen" :title="modalTitle" :ui="modalUi" :modal="!panelFree" :overlay="!panelFree" :dismissible="!panelFree" :content="NO_REFOCUS">
      <template #body>
        <div class="em-body">
          <!-- RSVP (user & desainer) -->
          <template v-if="editingType === 'rsvp'">
            <div v-show="tabOn('isi')" class="em-grp">
            <input v-model="draft.label" class="em-input" placeholder="Teks tombol kirim" maxlength="30" />
            <label class="em-field">
              <span class="em-field-lbl">Tampilan RSVP</span>
              <select v-model="draft.rsvpDisplay" class="em-select">
                <option value="form">Form langsung tampil</option>
                <option value="button">Tombol dulu, form muncul saat diklik</option>
              </select>
            </label>
            <input v-if="draft.rsvpDisplay === 'button'" v-model="draft.rsvpOpenLabel" class="em-input" placeholder="Teks tombol pembuka, mis. Konfirmasi Kehadiran" maxlength="40" />
            <input v-model="draft.doneText" class="em-input" placeholder="Pesan setelah terkirim" maxlength="120" />
            </div>
            <div v-show="tabOn('opsi')" class="em-grp">
            <label class="em-lbl"><input v-model="draft.showWishes" type="checkbox" /> Tampilkan daftar ucapan tamu</label>
            <label class="em-lbl">
              <input type="checkbox" :checked="store.rsvpAktif !== false" @change="store.setRsvpAktif($event.target.checked)" />
              RSVP aktif (nonaktif = halaman RSVP disembunyikan dari tamu)
            </label>
            <p class="em-hint">Kolom isian (nama, kehadiran, jumlah, ucapan) mengikuti pengaturan RSVP undangan. Jawaban tamu masuk ke daftar tamu.</p>
            </div>
            <div v-if="designer" v-show="tabOn('gaya')" class="em-grp">
            <template v-if="designer">
              <div class="em-row">
                <label class="em-lbl">Warna tombol <ColorField v-model="draft.bg" default-value="#b76b78" /></label>
                <label class="em-lbl em-right">Warna teks <ColorField v-model="draft.color" default-value="#000000" /></label>
              </div>
              <div class="em-row">
                <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
                <span class="em-right em-move">
                  <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                  <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
                </span>
              </div>
            </template>
            </div>
          </template>

          <!-- COUNTDOWN (user & desainer) -->
          <template v-else-if="editingType === 'countdown'">
            <div v-show="tabOn('waktu')" class="em-grp">
            <label class="em-field">
              <span class="em-field-lbl">Tanggal &amp; jam acara</span>
              <input v-model="draft.cdTarget" type="datetime-local" class="em-input" />
            </label>
            <label class="em-field">
              <span class="em-field-lbl">Zona waktu</span>
              <select v-model="draft.cdTz" class="em-select"><option v-for="z in COUNTDOWN_ZONES" :key="z.value" :value="z.value">{{ z.label }}</option></select>
            </label>
            <p class="em-hint">Hitung mundur berjalan sampai waktu ini, sama di semua HP tamu. Setelah lewat, semua angka menjadi 00.</p>
            </div>
            <div v-show="tabOn('gaya')" class="em-grp">
            <div class="em-row">
              <label class="em-lbl">Warna kotak <ColorField v-model="draft.bg" default-value="#b76b78" /></label>
              <label class="em-lbl em-right">Warna teks <ColorField v-model="draft.color" default-value="#000000" /></label>
            </div>
            <div class="em-row">
              <FontField v-model="draft.font" preview-text="12 : 30" :size="Number(draft.size) || 20" :color="draft.color" />
              <label class="em-lbl em-right">Ukuran angka <input v-model.number="draft.size" type="number" min="10" max="48" class="em-num" /></label>
            </div>
            <div v-if="designer" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </div>
          </template>

          <!-- GALERI: EDIT SATU FOTO (ketuk foto di kanvas). Tampilan sederhana: foto + bentuk. Sisanya di "Pengaturan lanjutan" (bawah). -->
          <template v-else-if="editingType === 'gallery-slot'">
            <div v-show="tabOn('foto')" class="em-grp">
            <div class="em-gs-top">
              <div v-if="draft.gSlotSrc" class="em-crop em-crop-static" :style="cropBoxStyle" role="button" tabindex="0" aria-label="Crop foto" @click="cropPhoto('gslotone')" @keydown.enter="cropPhoto('gslotone')">
                <img :src="safeUrl(draft.gSlotSrc)" :style="cropImgStyle" alt="" draggable="false" />
                <span class="em-crop-hint"><UIcon name="i-lucide-crop" /> Ketuk untuk crop foto</span>
              </div>
              <div v-else class="em-gs-thumb">Belum ada foto</div>
              <button v-if="draft.gSlotSrc && (draft.gZoom !== 1 || draft.gFx !== 50 || draft.gFy !== 50)" type="button" class="em-gs-del em-gs-reset em-crop-reset" @click="resetCrop">Atur ulang posisi lama</button>
              <div class="em-gs-act">
                <button type="button" class="em-media em-media-lg" @click="pickMedia('gslotone')"><UIcon name="i-lucide-images" /> {{ draft.gSlotSrc ? "Ganti Foto" : "Pilih Foto dari Media" }}</button>
                <button v-if="draft.gSlotSrc" type="button" class="em-media em-media-lg" @click="cropPhoto('gslotone')"><UIcon name="i-lucide-crop" /> Crop Foto</button>
                <button v-if="draft.gSlotSrc" type="button" class="em-gs-del em-gs-btn" @click="draft.gSlotSrc = ''"><UIcon name="i-lucide-trash-2" /> Hapus foto</button>
              </div>
            </div>
            </div>
            <div v-show="tabOn('bentuk')" class="em-grp">
            <div class="em-field-lbl">Bentuk foto</div>
            <GalleryShapeChips v-model="draft.gSlotFrame" :photo="safeUrl(draft.gSlotSrc)" />
            <label class="em-lbl em-check"><input v-model="draft.gApplyAll" type="checkbox" /> Samakan bentuk ini untuk semua foto di galeri</label>
            </div>
            <div v-show="tabOn('layout')" class="em-grp">
              <div class="em-field-lbl">Layout galeri</div>
              <GalleryLayoutCards inline model-value="" @update:model-value="slotLayout" />
              <p class="em-hint">Pilih layout, lalu geser, ubah ukuran, atau putar frame langsung di halaman.</p>
            </div>
            <div v-show="tabOn('frame')" class="em-grp">
              <div class="em-field-lbl">Frame {{ draft.gSlot + 1 }} dari {{ slotN }}</div>
              <div class="em-acts">
                <button type="button" :disabled="!arrEl || arrN >= GALLERY_MAX" @click="frAct(arrAdd)"><UIcon name="i-lucide-square-plus" /><span>Frame baru</span></button>
                <button type="button" :disabled="!arrEl || arrN >= GALLERY_MAX" @click="frAct(arrDup)"><UIcon name="i-lucide-copy-plus" /><span>Duplikat</span></button>
                <button type="button" :disabled="!arrEl || arrange.sel >= arrN - 1" @click="frAct(() => arrOrder(1))"><UIcon name="i-lucide-bring-to-front" /><span>Ke depan</span></button>
                <button type="button" :disabled="!arrEl || arrange.sel <= 0" @click="frAct(() => arrOrder(-1))"><UIcon name="i-lucide-send-to-back" /><span>Ke belakang</span></button>
                <button type="button" :disabled="!arrEl" @click="frAct(arrTidy)"><UIcon name="i-lucide-layout-grid" /><span>Rapikan</span></button>
                <button type="button" :disabled="!arrCanUndo" @click="frAct(arrUndo)"><UIcon name="i-lucide-undo-2" /><span>Urungkan</span></button>
                <button type="button" class="danger" :disabled="!arrEl || arrN <= 1" @click="frAct(arrDel)"><UIcon name="i-lucide-trash-2" /><span>Hapus</span></button>
              </div>
              <p class="em-hint">Seret frame di halaman untuk memindahkan, tarik titik sudut untuk ukuran, ketuk 2× untuk crop.</p>
            </div>
          </template>

          <!-- GALERI: susunan, foto, bentuk. Mode "Bebas" & tambah frame ada di "Pengaturan lanjutan" (bawah). -->
          <template v-else-if="editingType === 'gallery'">
            <div v-show="tabOn('layout')" class="em-grp">
            <div class="em-field-lbl">Susunan foto</div>
            <GalleryLayoutCards :inline="sheetMode" :model-value="gFree ? '' : draft.gPreset" @update:model-value="onLayout" />
            <template v-if="gFree">
              <button type="button" class="em-more" @click="toCanvas"><UIcon name="i-lucide-move" /><span>Atur susunan langsung di halaman</span></button>
            </template>
            </div>
            <div v-show="tabOn('foto')" class="em-grp">
            <div class="em-field-lbl">Foto galeri</div>
            <p class="em-hint">Ketuk kotak untuk memilih foto. Pakai panah untuk mengubah urutan.</p>
          <div class="em-slots" :class="{ row: sheetMode }">
              <div v-for="i in gSlots" :key="i" class="em-slot">
                <button type="button" class="em-slot-btn" :aria-label="`Foto ${i + 1}`" @click="pickSlot(i)">
                  <img v-if="draft.gPhotos[i]" :src="safeUrl(draft.gPhotos[i])" alt="" />
                  <span v-else>+</span>
                </button>
                <button v-if="draft.gPhotos[i]" type="button" class="em-slot-x" title="Hapus foto" @click="clearSlot(i)"><UIcon name="i-lucide-x" /></button>
                <span v-if="draft.gPhotos[i]" class="em-slot-mv">
                  <button type="button" title="Geser ke kiri" :disabled="i === 0" @click="moveSlot(i, -1)"><UIcon name="i-lucide-chevron-left" /></button>
                  <button type="button" title="Geser ke kanan" :disabled="i === gSlots.length - 1" @click="moveSlot(i, 1)"><UIcon name="i-lucide-chevron-right" /></button>
                </span>
              </div>
            </div>
            </div>
            <div v-show="tabOn('bentuk')" class="em-grp">
            <template v-if="!gFree">
              <div class="em-field-lbl">Bentuk foto</div>
              <GalleryShapeChips v-model="draft.gFrame" :photo="safeUrl(draft.gPhotos.find(Boolean) || '')" />
              <p class="em-hint">Berlaku untuk semua foto. Untuk satu foto saja, ketuk fotonya langsung di undangan.</p>
            </template>
            <div v-if="designer" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </div>
          </template>

          <!-- PETA LOKASI (user & desainer): alamat dan/atau titik lokasi -->
          <template v-else-if="editingType === 'map'">
            <div v-show="tabOn('lokasi')" class="em-grp">
            <MapPicker v-model:coords="draft.mapCoords" @found="onMapFound" />
            </div>
            <div v-show="tabOn('tampilan')" class="em-grp">
            <label class="em-field">
              <span class="em-field-lbl">Bentuk peta</span>
              <select v-model="draft.mapShape" class="em-select"><option v-for="s in MAP_SHAPES" :key="s.value" :value="s.value">{{ s.label }}</option></select>
            </label>
            <div class="em-row">
              <label class="em-lbl">Zoom <input v-model.number="draft.mapZoom" type="range" min="10" max="19" step="1" class="em-range" /> {{ draft.mapZoom }}</label>
              <label class="em-lbl em-right">Tinggi peta <input v-model.number="draft.mapH" type="number" min="60" max="900" class="em-num" /> px</label>
            </div>
            <div v-if="designer" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </div>
          </template>

          <!-- KARTU GIFT (user & desainer) -->
          <template v-else-if="editingType === 'giftcard'">
            <div v-show="tabOn('rekening')" class="em-grp">
            <input v-model="draft.gcBank" class="em-input" placeholder="Nama bank / e-wallet, mis. BANK BCA" maxlength="40" />
            <input v-model="draft.gcNumber" class="em-input" placeholder="Nomor rekening" maxlength="40" inputmode="numeric" />
            <input v-model="draft.gcHolder" class="em-input" placeholder="Atas nama" maxlength="60" />
            </div>
            <div v-show="tabOn('gaya')" class="em-grp">
            <div class="em-row">
              <button type="button" class="em-media" @click="pickMedia('gclogo')"><UIcon name="i-lucide-images" /> {{ draft.gcLogo ? "Ganti Logo Bank" : "Logo Bank (Media)" }}</button>
              <img v-if="draft.gcLogo" :src="safeUrl(draft.gcLogo)" class="em-thumb" alt="" />
              <button v-if="draft.gcLogo" type="button" class="em-tog" title="Hapus logo" @click="draft.gcLogo = ''"><UIcon name="i-lucide-x" /></button>
            </div>
            <label class="em-field">
              <span class="em-field-lbl">Warna kartu</span>
              <select v-model="draft.gcStyle" class="em-select"><option v-for="g in GIFT_STYLES" :key="g.value" :value="g.value">{{ g.label }}</option></select>
            </label>
            <label class="em-lbl"><input v-model="draft.gcCopy" type="checkbox" /> Tampilkan tombol "Salin" nomor rekening untuk tamu</label>
            <div v-if="designer" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </div>
          </template>

          <!-- MODE USER: hanya mengganti data -->
          <template v-else-if="!designer">
            <template v-if="editingType === 'text'">
                <TextToolSheet v-if="compactText" v-model:tool="tool" :draft="draft" :designer="designer" :locked="editLocked" :bound="!!editBound" :guest="editGuest" @move="moveEl" />
                <template v-else>
              <p v-if="editLocked" class="em-hint">Isi teks ini gabungan beberapa data (mis. nama &amp; tanggal), ubah isinya lewat form Data undangan. Tampilan (font, ukuran, warna, rata) tetap bisa diatur di bawah.</p>
              <textarea v-else v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
              <p v-if="editBound" class="em-hint">Perubahan ini ikut memperbarui data undangan.</p>
              <p v-if="editGuest" class="em-hint">Teks ini hanya contoh. Saat undangan dibuka, otomatis diganti nama tamu (dari link / data tamu).</p>
              <p v-if="inBar" class="em-hint">Font, ukuran, warna, dan efek diatur lewat toolbar di atas halaman. Tutup panel ini untuk memunculkannya.</p>
              <template v-if="!inBar">
              <div class="em-row">
                <button type="button" class="em-tog" :class="{ on: draft.italic }" style="font-style: italic" aria-label="Miring" @click="draft.italic = !draft.italic">I</button>
                <button type="button" class="em-tog" :class="{ on: draft.bold }" style="font-weight: 700" aria-label="Tebal" @click="draft.bold = !draft.bold">B</button>
                <button v-for="a in aligns" :key="a.v" type="button" class="em-tog" :class="{ on: draft.align === a.v }" @click="draft.align = a.v"><UIcon :name="a.icon" /></button>
                
              </div>
              <div class="em-row">
                <label class="em-lbl">Warna Text <ColorField v-model="draft.color" default-value="#000000" /></label>
                <label class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="8" max="120" class="em-num" /> px</label>
              </div>
              <div class="em-row em-fontrow"><FontField v-model="draft.font" :preview-text="draft.text" :size="Number(draft.size) || 24" :color="draft.color" :bold="draft.bold" :italic="draft.italic" /></div>
                <div class="em-row"><TextEffectField :el="draft" /></div>
              </template>
                </template>
            </template>
            <template v-else-if="editingType === 'image'">
              <div v-show="tabOn('foto')" class="em-grp">
              <div class="em-bigpv" :class="{ empty: !draft.src }" :style="bigPvBox">
                <PageGallery v-if="draft.look" :el="lookPreviewEl" editable fill />
                <img v-else-if="draft.src" :src="safeUrl(draft.src)" class="em-bigpv-img" :style="bigPvImgStyle" alt="" />
                <span v-else class="em-pv-empty">Belum ada foto</span>
              </div>
              <!-- tombol ganti foto tepat di bawah frame -->
              <div class="em-row em-center em-photo-act">
                <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Foto" : "Pilih dari Media" }}</button>
                <button v-if="draft.src" type="button" class="em-media" @click="cropPhoto('src')"><UIcon name="i-lucide-crop" /> Crop</button>
                <button v-if="draft.src" type="button" class="em-tog" title="Hapus foto" aria-label="Hapus foto" @click="draft.src = ''"><UIcon name="i-lucide-trash-2" /></button>
              </div>
              </div>
              <div v-show="tabOn('frame')" class="em-grp">
              <div class="em-field-lbl">Bentuk / frame foto</div>
              <GalleryFramePicker v-model="draft.look" :photo="safeUrl(draft.src)" allow-none :none-frame="baseFrame" />
              </div>
            </template>
            <template v-else-if="editingType === 'button'">
              <div v-show="tabOn('isi')" class="em-grp">
              <p v-if="inBar" class="em-hint">Teks tombol, warna, ukuran, dan link diatur lewat toolbar di atas halaman. Tutup panel ini untuk memunculkannya.</p>
              <input v-if="!inBar || hasToken(page?.elements.find((e) => e.id === editingId)?.label)" v-model="draft.label" class="em-input" placeholder="Teks tombol" maxlength="40" />
              <ButtonTargetField v-if="!inBar" :draft="draft" :locked="!!editBindUrl" />
              </div>
              <div v-show="tabOn('gaya')" class="em-grp">
                <template v-if="!inBar">
                <ColorSwatches v-model="draft.bg" label="Warna tombol" title="Pilih Warna Tombol" default-value="#96483e" :swatches="BTN_SWATCHES" />
                <ColorSwatches v-model="draft.color" label="Warna teks tombol" title="Pilih Warna Teks Tombol" default-value="#ffffff" />
                </template>
              </div>
            </template>
          </template>

          <!-- MODE DESAINER -->
          <template v-else>
          <!-- TEKS -->
          <template v-if="editingType === 'text'">
              <TextToolSheet v-if="compactText" v-model:tool="tool" :draft="draft" :designer="designer" :locked="editLocked" :bound="!!editBound" :guest="editGuest" @move="moveEl" />
              <template v-else>
            <textarea v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
            <p v-if="inBar" class="em-hint">Font, ukuran, warna, dan efek diatur lewat toolbar di atas halaman. Tutup panel ini untuk memunculkannya.</p>
            <template v-if="!inBar">
            <div class="em-row">
              <button type="button" class="em-tog" :class="{ on: draft.italic }" style="font-style: italic" @click="draft.italic = !draft.italic">I</button>
              <button type="button" class="em-tog" :class="{ on: draft.bold }" style="font-weight: 700" @click="draft.bold = !draft.bold">B</button>
              <button v-for="a in aligns" :key="a.v" type="button" class="em-tog" :class="{ on: draft.align === a.v }" @click="draft.align = a.v"><UIcon :name="a.icon" /></button>
              
            </div>
            <div class="em-row">
              <label class="em-lbl">Warna Text <ColorField v-model="draft.color" default-value="#000000" /></label>
              <label class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="8" max="120" class="em-num" /> px</label>
            </div>
            <div class="em-row em-fontrow"><FontField v-model="draft.font" :preview-text="draft.text" :size="Number(draft.size) || 24" :color="draft.color" :bold="draft.bold" :italic="draft.italic" /></div>
                <div class="em-row"><TextEffectField :el="draft" /></div>
            </template>
              </template>
          </template>

          <!-- FOTO -->
          <template v-else-if="editingType === 'image'">
            <div v-show="tabOn('foto')" class="em-grp">
            <div class="em-bigpv" :class="{ empty: !draft.src }" :style="bigPvBox">
              <PageGallery v-if="draft.look" :el="lookPreviewEl" editable fill />
              <img v-else-if="draft.src" :src="safeUrl(draft.src)" class="em-bigpv-img" :style="bigPvImgStyle" alt="" />
              <span v-else class="em-pv-empty">Belum ada foto</span>
            </div>
            <div class="em-row em-center">
              <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Foto" : "Pilih dari Media" }}</button>
              <button v-if="draft.src" type="button" class="em-media" @click="cropPhoto('src')"><UIcon name="i-lucide-crop" /> Crop</button>
              <button v-if="draft.src" type="button" class="em-tog" title="Hapus foto" @click="draft.src = ''"><UIcon name="i-lucide-x" /></button>
            </div>
            </div>
            <div v-show="tabOn('frame')" class="em-grp">
            <div class="em-field-lbl">Bentuk / frame foto</div>
            <GalleryFramePicker v-model="draft.look" :photo="safeUrl(draft.src)" allow-none :none-frame="baseFrame" />
            </div>
            <div v-show="tabOn('ukuran')" class="em-grp">
            <div class="em-row">
              <label class="em-lbl">Bentuk
                <select v-model="draft.shape" class="em-select"><option v-for="s in IMAGE_SHAPES" :key="s.value" :value="s.value">{{ s.label }}</option></select>
              </label>
              <label class="em-lbl em-right">Bingkai
                <select v-model="draft.frame" class="em-select"><option value="ornate">Emas</option><option value="none">Tanpa</option></select>
              </label>
            </div>
            <div class="em-row">
              <label class="em-lbl">Lebar <input v-model.number="draft.w" type="number" min="60" max="300" class="em-num" /></label>
              <label class="em-lbl em-right">Tinggi <input v-model.number="draft.h" type="number" min="60" max="400" class="em-num" :disabled="draft.shape === 'circle'" /></label>
            </div>
            <div class="em-row">
              <button type="button" class="em-media" @click="pickMedia('frame')"><UIcon name="i-lucide-frame" /> {{ draft.frameUrl ? "Ganti Bingkai Ornamen" : "Bingkai Ornamen (Media)" }}</button>
              <button v-if="draft.frameUrl" type="button" class="em-tog" title="Hapus bingkai ornamen" @click="draft.frameUrl = ''"><UIcon name="i-lucide-x" /></button>
            </div>
            </div>
          </template>

          <!-- TOMBOL -->
          <template v-else-if="editingType === 'button'">
            <div v-show="tabOn('isi')" class="em-grp">
            <p v-if="inBar" class="em-hint">Teks tombol, warna, ukuran, dan link diatur lewat toolbar di atas halaman. Tutup panel ini untuk memunculkannya.</p>
            <input v-if="!inBar || hasToken(page?.elements.find((e) => e.id === editingId)?.label)" v-model="draft.label" class="em-input" placeholder="Teks tombol" maxlength="40" />
            <ButtonTargetField v-if="!inBar" :draft="draft" :locked="!!editBindUrl" />
            </div>
            <div v-show="tabOn('gaya')" class="em-grp">
              <template v-if="!inBar">
              <ColorSwatches v-model="draft.bg" label="Warna tombol" title="Pilih Warna Tombol" default-value="#96483e" :swatches="BTN_SWATCHES" />
              <ColorSwatches v-model="draft.color" label="Warna teks tombol" title="Pilih Warna Teks Tombol" default-value="#ffffff" />
              </template>
            <div class="em-row">
              <FontField v-model="draft.font" :preview-text="draft.label" :size="Number(draft.size) || 18" :color="draft.color" />
              <label v-if="!inBar" class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="10" max="30" class="em-num" /></label>
            </div>
            </div>
          </template>

          <!-- DEKORASI -->
          <template v-else>
            <div v-show="tabOn('isi')" class="em-grp">
            <div class="em-row">
              <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Gambar" : "Pilih dari Media" }}</button>
              <button v-if="draft.src" type="button" class="em-media" @click="cropPhoto('src')"><UIcon name="i-lucide-crop" /> Crop</button>
              <img v-if="draft.src" :src="safeUrl(draft.src)" class="em-thumb" alt="" />
            </div>
            <p class="em-hint">Dekorasi selalu berada di belakang teks, foto, dan tombol. Di desktop, dekorasi bisa digeser langsung di kanvas.</p>
            <div class="em-row">
              <label class="em-lbl">Dari
                <select v-model="draft.lh" class="em-select"><option value="left">Kiri</option><option value="center">Tengah</option><option value="right">Kanan</option></select>
              </label>
              <label class="em-lbl em-right">
                <select v-model="draft.lv" class="em-select"><option value="top">Atas</option><option value="bottom">Bawah</option></select>
              </label>
            </div>
            <div class="em-row">
              <label class="em-lbl">X % <input v-model.number="draft.x" type="number" step="1" class="em-num" /></label>
              <label class="em-lbl em-right">Y % <input v-model.number="draft.y" type="number" step="1" class="em-num" /></label>
            </div>
            <div class="em-row">
              <label class="em-lbl">Lebar % <input v-model.number="draft.lw" type="number" min="5" max="200" class="em-num" /></label>
              <label class="em-lbl em-right">Putar ° <input v-model.number="draft.rot" type="number" min="-180" max="180" class="em-num" /></label>
            </div>
            <div class="em-row">
              <button type="button" class="em-tog wide" :class="{ on: draft.flip }" @click="draft.flip = !draft.flip">Balik</button>
            </div>
            <label class="em-lbl">Gerak
              <select v-model="draft.loop" class="em-select"><option v-for="l in LOOPS" :key="l.value" :value="l.value">{{ l.label }}</option></select>
            </label>
            </div>
          </template>

          <!-- ANIMASI MASUK + URUTAN (semua elemen) -->
          <div v-if="!compactText && !inBar" v-show="!sheetTools.length" class="em-sep" />
          <div v-if="!compactText && !inBar" v-show="tabOn('anim')" class="em-grp">
          <div :class="['em-anim', { 'em-anim-sheet': sheetTools.length }]">
            <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Gerakan saat muncul</div>
            <p class="em-sub">Efek saat bagian ini muncul di undangan.</p>
            <AnimPicker v-model="draft.anim" v-model:delay="draft.delay" v-model:dur="draft.dur" />
            <div class="em-anim-grid">
              <label class="em-field">
                <span class="em-field-lbl">Mulai setelah</span>
                <span class="em-unit"><input v-model.number="draft.delay" type="number" min="0" max="10" step="0.1" class="em-num" /><span>detik</span></span>
                <small class="em-note">Jeda sebelum bergerak</small>
              </label>
              <label class="em-field">
                <span class="em-field-lbl">Lama gerakan</span>
                <span class="em-unit"><input v-model.number="draft.dur" type="number" min="0.2" max="5" step="0.1" class="em-num" /><span>detik</span></span>
                <small class="em-note">Makin besar, makin pelan</small>
              </label>
            </div>
            <div v-if="!compact" class="em-preview">
              <div class="em-preview-stage" :class="{ dark: previewDark }">
                <div :key="demoKey" class="em-pv" :class="demoCls" :style="{ '--animate-duration': (draft.dur || 1) + 's' }">
                  <img v-if="isImgType && previewImgSrc" :src="previewImgSrc" class="em-pv-img" :style="previewImgStyle" alt="" />
                  <span v-else-if="isImgType" class="em-pv-empty">Belum ada foto</span>
                  <span v-else-if="galleryPreviewEl" class="em-pv-gal"><PageGallery :el="galleryPreviewEl" editable /></span>
                  <span v-else-if="isBoxType" class="em-pv-btn" style="background:#475569;color:#fff;font-size:13px">{{ previewBoxLabel }}</span>
                  <span v-else-if="isBtnType" class="em-pv-btn" :style="previewBtnStyle">{{ draft.label || "Tombol" }}</span>
                  <CurvedText v-else-if="isCurved(draft)" :el="previewEl" :text="draft.text || 'Contoh teks'" />
                  <span v-else class="em-pv-text" :style="previewTextStyle">{{ draft.text || "Contoh teks" }}</span>
                </div>
              </div>
              <button type="button" class="em-play" @click="demoKey++"><UIcon name="i-lucide-play" /> Lihat gerakan</button>
            </div>
<button v-else type="button" class="em-play" @click="replayLive"><UIcon name="i-lucide-play" /> Putar di halaman</button>
          </div>
          <div v-if="editingType !== 'layer'" class="em-row">
            <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
            <span v-if="!inBar" class="em-right em-move">
              <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
              <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
            </span>
          </div>
          </div>
          </template>

          <!-- ANIMASI (animate.css) untuk mode user & RSVP -->
          <template v-if="!compactText && !inBar && (editingType === 'rsvp' || isBoxType || !designer || editingType === 'gallery-slot')">
            <div v-show="!sheetTools.length" class="em-sep" />
            <div v-show="tabOn('anim')" :class="['em-anim', { 'em-anim-sheet': sheetTools.length }]">
              <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Gerakan saat muncul</div>
              <p class="em-sub">Efek saat bagian ini muncul di undangan. Sudah terisi animasi bawaan tema, boleh dibiarkan.</p>
              <AnimPicker v-model="draft.anim" v-model:delay="draft.delay" v-model:dur="draft.dur" />
              <div class="em-anim-grid">
                <label class="em-field">
                  <span class="em-field-lbl">Mulai setelah</span>
                  <span class="em-unit"><input v-model.number="draft.delay" type="number" min="0" max="10" step="0.1" class="em-num" /><span>detik</span></span>
                  <small class="em-note">Jeda sebelum bergerak</small>
                </label>
                <label class="em-field">
                  <span class="em-field-lbl">Lama gerakan</span>
                  <span class="em-unit"><input v-model.number="draft.dur" type="number" min="0.2" max="5" step="0.1" class="em-num" /><span>detik</span></span>
                  <small class="em-note">Makin besar, makin pelan</small>
                </label>
              </div>
              <div v-if="!compact" class="em-preview">
                <div class="em-preview-stage" :class="{ dark: previewDark }">
                  <div :key="demoKey" class="em-pv" :class="demoCls" :style="{ '--animate-duration': (draft.dur || 1) + 's' }">
                    <img v-if="isImgType && previewImgSrc" :src="previewImgSrc" class="em-pv-img" :style="previewImgStyle" alt="" />
                    <span v-else-if="isImgType" class="em-pv-empty">Belum ada foto</span>
                    <span v-else-if="galleryPreviewEl" class="em-pv-gal"><PageGallery :el="galleryPreviewEl" editable /></span>
                    <span v-else-if="isBoxType" class="em-pv-btn" style="background:#475569;color:#fff;font-size:13px">{{ previewBoxLabel }}</span>
                  <span v-else-if="isBtnType" class="em-pv-btn" :style="previewBtnStyle">{{ draft.label || "Tombol" }}</span>
                    <CurvedText v-else-if="isCurved(draft)" :el="previewEl" :text="draft.text || 'Contoh teks'" />
                    <span v-else class="em-pv-text" :style="previewTextStyle">{{ draft.text || "Contoh teks" }}</span>
                  </div>
                </div>
                <button type="button" class="em-play" @click="demoKey++"><UIcon name="i-lucide-play" /> Lihat gerakan</button>
              </div>
<button v-else type="button" class="em-play" @click="replayLive"><UIcon name="i-lucide-play" /> Putar di halaman</button>
            </div>
          </template>

          <!-- PENGATURAN LANJUTAN GALERI (tertutup secara default) -->
          <template v-if="editingType === 'gallery-slot' || (editingType === 'gallery' && !gFree)">
            <div v-show="!sheetTools.length" class="em-sep" />
            <button v-show="!sheetTools.length" type="button" class="em-adv" :aria-expanded="advOpen" @click="advOpen = !advOpen">
              <UIcon name="i-lucide-sliders-horizontal" /><span>Pengaturan lanjutan</span><UIcon name="i-lucide-chevron-down" class="em-adv-chev" :class="{ open: advOpen }" />
            </button>
            <div v-if="advOpen || sheetTools.length" v-show="tabOn('lain')" class="em-adv-body">
              <template v-if="editingType === 'gallery-slot'">
                <button type="button" class="em-more" @click="openGalleryFromSlot"><UIcon name="i-lucide-layout-grid" /><span>Atur susunan &amp; urutan foto galeri</span><UIcon name="i-lucide-chevron-right" /></button>
                <button type="button" class="em-more" :disabled="slotN >= 9" @click="addFrameFromSlot"><UIcon name="i-lucide-plus" /><span>Tambah frame ({{ slotN }}/9)</span></button>
                <button v-if="slotIsFree && slotN > 1" type="button" class="em-gs-del em-gs-btn" @click="removeFrameFromSlot"><UIcon name="i-lucide-trash-2" /> Hapus frame ini</button>
              </template>
              <template v-else>
                <template v-if="!gFree">
                  <button type="button" class="em-more" @click="onPresetPick('free')"><UIcon name="i-lucide-move" /><span>Atur letak frame sendiri (mode bebas)</span></button>
                  <p class="em-hint">Untuk yang sudah mahir: geser dan ubah ukuran tiap frame sesuka hati. Lebih nyaman dipakai di layar besar.</p>
                </template>
                <button type="button" class="em-more" :disabled="gCount() >= 9" @click="freeAddBtn"><UIcon name="i-lucide-plus" /><span>Tambah frame ({{ gCount() }}/9)</span></button>
                <p v-if="!gFree" class="em-hint">Menambah frame mengaktifkan mode bebas.</p>
                <template v-if="galleryHasRatio && !gFree">
                  <div class="em-field-lbl">Posisi frame di dalam kotak</div>
                  <div class="em-pos" role="radiogroup" aria-label="Posisi frame">
                    <button v-for="a in GALLERY_ALIGNS" :key="a" type="button" class="em-pos-b" :class="{ on: (draft.gAlign || 'c') === a }" role="radio" :aria-checked="(draft.gAlign || 'c') === a" @click="draft.gAlign = a"><span /></button>
                  </div>
                  <p class="em-hint">Pilih letak frame: tengah, atas, bawah, kiri, atau kanan.</p>
                </template>
              </template>
            </div>
          </template>
        </div>
      </template>
      <template #footer>
        <div class="em-footwrap">
        <EditToolBar v-if="sheetTools.length" v-model="etool" :tools="sheetTools" :label="`Alat ${modalTitle || 'edit'}`" />
        <div v-if="!compactText" class="em-foot">
          <button v-if="editingType !== 'gallery-slot'" type="button" class="em-del" :class="{ danger: !designer }" @click="del">Hapus {{ ({ text: "teks", image: "foto", button: "tombol", layer: "dekorasi", rsvp: "RSVP", countdown: "hitung mundur", giftcard: "kartu gift", gallery: "galeri", map: "peta" })[editingType] || "elemen" }} ini</button>
          <button v-if="!designer || editingType === 'gallery-slot' || compactText" type="button" class="em-del" @click="modalOpen = false">Batal</button>
          <button type="button" class="em-save" @click="saveAndPersist">Simpan</button>
        </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.em-fontrow { flex-wrap: nowrap; }
.em-fontrow :deep(.ff) { width: 100%; }
.pe-root { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 0; width: 100%; }
.pe-item { scroll-margin-top: 12px; border-radius: 12px; transition: box-shadow .15s; }
.pe-item.over { box-shadow: 0 -3px 0 #a8dccb; }
.pe-item.over-end { box-shadow: 0 3px 0 #a8dccb; }
.pe-item.dragging { position: relative; z-index: 20; opacity: .92; transition: none; pointer-events: none; filter: drop-shadow(0 8px 14px rgba(0, 72, 53, .28)); }
.pe-row { margin: 0 12px; display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 12px; padding: 10px 12px; box-shadow: 0 1px 6px rgba(0, 72, 53, .1); }
.pe-handle { color: #f97316; font-size: 20px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 40px; height: 40px; margin: -8px -6px -8px -8px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.pe-handle.off { color: #64748b; }
.pe-rname { flex: 1; min-width: 0; font-size: 14px; color: #004835; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pe-tog { position: relative; width: 44px; height: 26px; border-radius: 999px; background: #94a3b8; flex-shrink: 0; transition: background .15s; }
.pe-tog span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 999px; background: #fff; transition: transform .15s; }
.pe-tog.on { background: #a8dccb; }
.pe-tog.on span { transform: translateX(18px); }
.pe-mode { margin: 0 12px; display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 12px; padding: 8px 12px; box-shadow: 0 1px 6px rgba(0, 72, 53, .1); }
.pe-mode-lbl { flex: 1; font-size: 13px; color: #004835; }
.pe-mode-btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #004835; font-size: 13px; }
.pe-mode-btn.on { background: #a8dccb; border-color: #a8dccb; color: #004835; font-weight: 600; }
.pe-music { margin: 0 12px; display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 12px; padding: 8px 12px; box-shadow: 0 1px 6px rgba(0, 72, 53, .1); }
.pe-music-ico { color: #b76b78; flex-shrink: 0; }
.pe-music-name { flex: 1; min-width: 0; font-size: 13px; color: #004835; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pe-music-sw { flex: none; width: 46px; height: 28px; border-radius: 999px; border: 0; background: #cbd5e1; padding: 3px; display: inline-flex; align-items: center; cursor: pointer; transition: background-color .2s; -webkit-tap-highlight-color: transparent; }
.pe-music-sw i { width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(15, 23, 42, .3); transition: transform .2s; }
.pe-music-sw.on { background: #00664b; }
.pe-music-sw.on i { transform: translateX(18px); }
@media (prefers-reduced-motion: reduce) { .pe-music-sw, .pe-music-sw i { transition: none; } }
.pe-code { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #7c3aed; font-size: 18px; flex-shrink: 0; cursor: pointer; }
.pe-edit { height: 34px; min-width: 58px; padding: 0 12px; border-radius: 8px; background: #cbd1d9; color: #004835; font-size: 14px; flex-shrink: 0; }
.pe-edit.on { box-shadow: 0 0 0 2px #aab3be; }

.pe-open { background: #f4f4f5; padding: 12px 0 14px; margin-top: -4px; }
.pe-toolbar { display: flex; align-items: center; gap: 8px; margin: 0 12px 12px; }
.pe-ico { width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #cbd5e1; border-radius: 10px; color: #004835; background: #fff; flex-shrink: 0; cursor: pointer; font-size: 18px; }
.pe-ico.on { background: #e6f4f1; border-color: #a8dccb; color: #004835; }
.pe-ico:disabled { opacity: .35; }
.pe-name { flex: 1; min-width: 0; height: 38px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 12px; font-size: 14px; color: #004835; background: #fff; }
.pe-stage-area { position: relative; display: flex; justify-content: center; padding: 0 12px; width: 100%; box-sizing: border-box; }
.pe-listbtn { margin: 0 12px; display: flex; align-items: center; justify-content: center; gap: 8px; height: 40px; flex-shrink: 0; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; color: #004835; font-size: 14px; font-weight: 600; }
@media (min-width: 768px) { .pe-listbtn { display: none; } }
@media (max-width: 767px) { .pe-root.list-closed > .pe-item, .pe-root.list-closed > .pe-addpage { display: none; } }
.pe-side { display: none; }
@media (min-width: 1024px) {
  .pe-head .pe-toolbar { display: none; }
  .pe-head { position: static; margin: 0; display: flex; justify-content: center; }
  .pe-head .pe-zoom { position: fixed; left: 88px; right: 0; bottom: 0; width: auto; height: 44px; margin: 0 !important; padding: 0 12px; border-radius: 0; border: 0; box-shadow: none; background: #f4f5f7; justify-content: flex-end; gap: 6px; z-index: 31; white-space: nowrap; }
  .pe-side { position: absolute; top: 4px; right: 100%; margin-right: 8px; display: flex; flex-direction: column; gap: 2px; }
  .pe-side button { width: 28px; height: 28px; border: 0; border-radius: 6px; background: transparent; color: #64748b; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .pe-side button:hover:not(:disabled) { background: #fff; color: #00664b; }
  .pe-side button:disabled { opacity: .3; cursor: default; }
  .pe-sheet.on::before { display: none; }
  .pe-sheet.on > .pe-stage-wrap::after { content: ""; position: absolute; inset: 0; border: 1px solid #00664b; pointer-events: none; z-index: 40; }
  .pe-sheet.off { opacity: 1; }
  .pe-sheet.off > .pe-stage-wrap { opacity: .5; }
}
.pe-canvas { flex: none; box-shadow: 0 6px 24px rgba(15, 23, 42, .16); }
.pe-sheet { position: relative; scroll-margin-top: 64px; }
.pe-sheet.on { z-index: 2; }
.pe-sheet.on::before { content: ""; position: absolute; top: 0; bottom: 0; left: -7px; width: 3px; background: #00664b; }
.pe-sheet.off { opacity: .5; }
.pe-stage-wrap { position: relative; overflow: hidden; }
/* saat mengetik, cukup satu bingkai: bingkai pegangan. Garis milik kotak ketik disembunyikan. */
.pe-sheet:has(.eh-frame) :deep(.ps-inline) { outline: none; }
.pe-sheet:has(.ps-inline) :deep(.editable) { outline-color: transparent; }
.pe-head { margin-bottom: 10px; }
.pe-head .pe-toolbar, .pe-head .pe-zoom { margin-bottom: 8px; }
@media (min-width: 1024px) { .pe-head { position: sticky; top: 0; z-index: 30; } }
.pe-bar { display: flex; align-items: center; gap: 8px; padding: 12px 12px 0; overflow-x: auto; }
.pe-bar2 { padding-top: 8px; }
@media (max-width: 767px) { .pe-bar-desk { display: none; } } /* di HP tambah elemen lewat tombol "Tambah" di nav bawah */
.pe-selbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 100008; max-width: 480px; margin: 0 auto; display: flex; gap: 8px; padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px)); background: #fff; border-radius: 18px 18px 0 0; box-shadow: 0 -8px 30px rgba(15, 23, 42, .14); }
.pe-selbar-edit { flex: 1; min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 14px; background: #a8dccb; color: #004835; font-size: 15px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.pe-selbar-edit:active { background: #5fb8ad; }
.pe-selbar-x { flex: 0 0 48px; min-height: 48px; display: inline-flex; align-items: center; justify-content: center; border-radius: 14px; border: 1px solid #e2e8f0; color: #64748b; font-size: 20px; }
.pe-addm-bg { position: fixed; inset: 0; z-index: 100012; background: rgba(15, 23, 42, .35); display: flex; align-items: flex-end; justify-content: center; }
.pe-addm { width: 100%; max-width: 480px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 16px 12px calc(16px + env(safe-area-inset-bottom, 0px)); background: #fff; border-radius: 20px 20px 0 0; box-shadow: 0 -8px 30px rgba(15, 23, 42, .18); }
.pe-addm button { min-height: 76px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border-radius: 16px; border: 1px solid #e2e8f0; background: #f8fafc; color: #004835; font-size: 12px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.pe-addm button:active { background: #ccfbf1; color: #00664b; }
.pe-addm button :deep(svg), .pe-addm button .iconify { font-size: 24px; }
.pe-addm-enter-active, .pe-addm-leave-active { transition: opacity .18s; }
.pe-addm-enter-active .pe-addm, .pe-addm-leave-active .pe-addm { transition: transform .22s ease; }
.pe-addm-enter-from, .pe-addm-leave-to { opacity: 0; }
.pe-addm-enter-from .pe-addm, .pe-addm-leave-to .pe-addm { transform: translateY(40px); }
.pe-btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 8px; background: #a8dccb; color: #004835; font-size: 13px; font-weight: 600; flex-shrink: 0; white-space: nowrap; }
.pe-btn.ghost { background: #fff; color: #004835; border: 1px solid #cbd5e1; }
.pe-clr { display: inline-flex; align-items: center; gap: 4px; color: #004835; flex-shrink: 0; }
.pe-clr input[type="color"] { width: 32px; height: 32px; padding: 0; border: 1px solid #cbd5e1; border-radius: 8px; background: none; cursor: pointer; }
.pe-range { width: 84px; accent-color: #a8dccb; }
.em-range { width: 90px; accent-color: #a8dccb; vertical-align: middle; }
.pe-addpage { margin: 0 12px; display: flex; align-items: center; justify-content: center; gap: 6px; height: 42px; border: 1px dashed #94a3b8; border-radius: 12px; color: #004835; font-size: 14px; background: #fff; }

/* modal */
.em-body { display: flex; flex-direction: column; gap: 14px; padding: 4px 2px; color: #004835; }
.em-grp { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.em-grp > .em-select { flex: none; width: 100%; max-width: 100%; }
.em-footwrap { display: flex; flex-direction: column; gap: 8px; width: 100%; min-width: 0; }
.em-text { width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; font-size: 14px; line-height: 1.5; resize: vertical; color: #004835; background: #fff; }
.em-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.em-tog { min-width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #cbd5e1; border-radius: 8px; color: #004835; background: #fff; flex-shrink: 0; font-size: 13px; }
.em-tog.wide { flex: 1; padding: 0 10px; }
.em-tog.on { background: #a8dccb; border-color: #a8dccb; color: #004835; }
.em-select { flex: 1; min-width: 0; height: 36px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 14px; background: #fff; color: #004835; }
/* dropdown di kolom (em-body) jangan ikut flex:1 vertikal; penuh lebar, teks panjang dipotong rapi */
.em-body > .em-select { flex: none; width: 100%; max-width: 100%; text-overflow: ellipsis; }
@media (max-width: 640px) { .em-select, .em-input { font-size: 16px; } }
.em-input { width: 100%; height: 38px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 12px; font-size: 14px; background: #fff; color: #004835; }
.em-media { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 14px; border-radius: 10px; background: #a8dccb; color: #004835; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.em-bigpv { display: flex; align-items: center; justify-content: center; margin-bottom: 4px; }
.em-bigpv.empty { background: #f1f5f9; border-radius: 14px; }
.em-center { justify-content: center; }
.em-photo-act { margin-top: -4px; margin-bottom: 6px; }
.em-thumb { width: 44px; height: 44px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: repeating-conic-gradient(#eef0f3 0% 25%, #fff 0% 50%) 50% / 10px 10px; }
.em-hint { font-size: 12px; color: #64748b; margin: -6px 0 0; }
.em-demo { display: inline-flex; align-items: center; gap: 8px; }
.em-demo-box { display: inline-block; font-size: 12px; font-weight: 600; color: #fff; background: #b76b78; border-radius: 999px; padding: 6px 12px; }
.em-anim { display: flex; flex-direction: column; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
/* HP/tablet (toolbar bawah): panel animasi ringkas seperti di editor teks, tanpa judul/keterangan panjang → tidak perlu scroll */
.em-anim-sheet { padding: 0; border: 0; background: transparent; gap: 10px; }
.em-anim-sheet .em-anim-title, .em-anim-sheet .em-sub, .em-anim-sheet .em-note { display: none; }
.em-anim-sheet .em-anim-grid { gap: 10px; }
.em-anim-sheet .em-field-lbl { font-size: 12px; color: #64748b; }
.em-anim-sheet .em-play { width: 100%; }
.em-anim-title { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; color: #004835; }
.em-sub { margin: -8px 0 0; font-size: 12px; color: #64748b; }
.em-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.em-field-lbl { font-size: 13px; font-weight: 600; color: #004835; }
.em-field .em-select { flex: none; width: 100%; }
.em-anim-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.em-unit { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #64748b; }
.em-unit .em-num { flex: 1; min-width: 0; width: 100%; }
.em-note { font-size: 11px; line-height: 1.3; color: #64748b; }
.em-preview { display: flex; flex-direction: column; gap: 10px; padding-top: 10px; border-top: 1px dashed #cbd5e1; }
.em-preview-stage { min-height: 120px; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 12px; border-radius: 10px; background: #fff; border: 1px solid #e2e8f0; }
.em-preview-stage.dark { background: #475569; border-color: #475569; }
.em-pv { max-width: 100%; display: flex; justify-content: center; }
.em-pv-img { display: block; }
.em-crop { position: relative; margin: 0 auto; overflow: hidden; border-radius: 14px; background: #e2e8f0; border: 1px solid #e2e8f0; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.em-crop:active { cursor: grabbing; }
.em-crop-static { cursor: pointer; touch-action: auto; }
.em-crop-static:active { cursor: pointer; }
.em-crop img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
.em-crop-hint { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; background: rgba(15, 23, 42, .65); color: #fff; font-size: 11px; font-weight: 600; white-space: nowrap; pointer-events: none; }
.em-zoom { display: flex; align-items: center; justify-content: center; gap: 10px; }
.em-zoom-b { width: 34px; height: 34px; border-radius: 999px; border: 1.5px solid #cbd5e1; background: #fff; color: #004835; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.em-zoom-b:disabled { opacity: .35; cursor: default; }
.em-zoom-v { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #004835; min-width: 150px; justify-content: center; }
.em-crop-reset { align-self: center; }
.em-pv-gal { display: block; width: 84px; zoom: 1.7; pointer-events: none; }
.em-more { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px; border: 1.5px solid #a8dccb; border-radius: 12px; background: #e6f4f1; color: #00664b; font-size: 13px; font-weight: 600; text-align: left; cursor: pointer; }
.em-more span { flex: 1; }
.em-more:disabled { opacity: .45; cursor: default; }
.em-pv-empty { font-size: 12px; color: #64748b; }
.em-pv-text { display: block; max-width: 100%; white-space: pre-wrap; word-break: break-word; line-height: 1.3; }
.em-pv-btn { display: inline-block; padding: 8px 18px; border-radius: 999px; font-weight: 600; max-width: 100%; word-break: break-word; }
.em-play { display: inline-flex; justify-content: center; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 10px; background: #a8dccb; color: #004835; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.em-gs-top { display: flex; flex-direction: column; align-items: stretch; gap: 10px; }
.em-gs-thumb { width: 100%; aspect-ratio: 4 / 3; max-height: 280px; border-radius: 14px; overflow: hidden; background: #e2e8f0; color: #64748b; font-size: 12px; display: flex; align-items: center; justify-content: center; text-align: center; border: 1px solid #e2e8f0; }
.em-gs-thumb img { width: 100%; height: 100%; object-fit: cover; }
.em-gs-act { display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.em-gs-del { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #b91c1c; }
.em-slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.em-slots.row { display: flex; overflow-x: auto; gap: 10px; padding-bottom: 4px; scroll-snap-type: x proximity; }
.em-slots.row .em-slot { flex: 0 0 84px; scroll-snap-align: start; }
.em-acts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.em-acts button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 52px; padding: 6px 2px; border: 1px solid #cbd5e1; border-radius: 12px; background: #fff; color: #004835; font-size: 11px; font-weight: 600; }
.em-acts button:disabled { opacity: .4; }
.em-acts button.danger { color: #b42318; border-color: #fecaca; }
.em-slot { position: relative; }
.em-slot-mv { position: absolute; left: 5px; bottom: 5px; display: inline-flex; gap: 4px; }
.em-slot-mv button { width: 26px; height: 26px; border-radius: 8px; background: rgba(255, 255, 255, .92); color: #004835; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 1px 3px rgba(0, 0, 0, .3); }
.em-slot-mv button:disabled { opacity: .35; }
.em-pos { display: grid; grid-template-columns: repeat(3, 44px); gap: 8px; padding: 10px; border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; width: max-content; }
.em-pos-b { width: 44px; height: 44px; border-radius: 10px; border: 1.5px solid #cbd5e1; background: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: border-color .15s, background .15s; }
.em-pos-b span { width: 10px; height: 10px; border-radius: 999px; background: #94a3b8; }
.em-pos-b.on { border-color: #a8dccb; background: #a8dccb; }
.em-pos-b.on span { background: #004835; }
.em-focus { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.em-focus .em-lbl { display: grid; grid-template-columns: 78px 1fr; align-items: center; gap: 10px; font-size: 13px; color: #475569; }
.em-range-w { width: 100%; min-width: 0; height: 22px; }
.em-gs-reset { align-self: flex-start; color: #00664b; font-weight: 600; }
.em-slot-btn { width: 100%; aspect-ratio: 1; border: 1.5px dashed #94a3b8; border-radius: 12px; background: #f1f5f9; color: #64748b; font-size: 26px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.em-slot-btn img { width: 100%; height: 100%; object-fit: cover; }
.em-slot-x { position: absolute; top: 5px; right: 5px; width: 26px; height: 26px; border-radius: 999px; background: rgba(15, 23, 42, .75); color: #fff; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; }
.em-sep { height: 1px; background: #e2e8f0; }
.em-lbl { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.em-right { margin-left: auto; }
.em-color { width: 28px; height: 28px; padding: 0; border: 1px solid #cbd5e1; border-radius: 999px; background: none; cursor: pointer; }
.em-num { width: 72px; height: 34px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 8px; font-size: 14px; color: #004835; background: #fff; }
.em-move { display: inline-flex; gap: 6px; }
.em-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; width: 100%; }
.em-del.danger { background: #fee2e2; color: #b42318; }
.em-del { height: 40px; padding: 0 16px; border-radius: 10px; background: #cbd5e1; color: #004835; font-weight: 600; font-size: 14px; }
.em-save { height: 40px; padding: 0 20px; border-radius: 10px; background: #a8dccb; color: #004835; font-weight: 700; font-size: 14px; }
/* ── galeri: ramah sentuh (HP) & pengaturan lanjutan ── */
.em-adv { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 48px; padding: 0 14px; border: 1.5px solid #cbd5e1; border-radius: 12px; background: #fff; color: #004835; font-size: 14px; font-weight: 600; cursor: pointer; }
.em-adv span { flex: 1; text-align: left; }
.em-adv-chev { transition: transform .2s; }
.em-adv-chev.open { transform: rotate(180deg); }
.em-adv-body { display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.em-more { min-height: 48px; }
.em-media-lg { height: 48px; }
.em-gs-btn { min-height: 44px; }
.em-check { min-height: 44px; }
.em-check input { width: 20px; height: 20px; flex-shrink: 0; }
.em-zoom-b { width: 44px; height: 44px; }
.em-tog { min-width: 40px; height: 40px; }
.em-slots { gap: 12px; }
.em-fsel { display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.em-slot-mv button { width: 34px; height: 34px; }
.em-slot-x { width: 32px; height: 32px; }
.pe-arr { position: fixed; left: 0; right: 0; bottom: 0; z-index: 50; max-width: 640px; margin: 0 auto; background: #fff; border-radius: 18px 18px 0 0; box-shadow: 0 -8px 30px rgba(15,23,42,.18); padding: 10px 8px calc(6px + env(safe-area-inset-bottom, 0px)); }
.pe-arr-head { display: flex; align-items: center; gap: 8px; padding: 0 4px 8px; }
.pe-arr-badge { flex-shrink: 0; height: 26px; padding: 0 10px; border-radius: 999px; background: #00664b; color: #fff; font-size: 12px; font-weight: 700; line-height: 26px; }
.pe-arr-hint { flex: 1; min-width: 0; font-size: 11px; line-height: 1.3; color: #64748b; }
.pe-arr-hint b { color: #00664b; }
.pe-arr-ic { flex-shrink: 0; width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; border: 1px solid #e2e8f0; background: #fff; color: #004835; font-size: 18px; }
.pe-arr-ic:disabled { opacity: .35; }
.pe-arr-done { flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 12px; background: #004835; color: #fff; font-size: 13px; font-weight: 700; }
.pe-arr-tools { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; border-top: 1px solid #e2e8f0; padding-top: 8px; -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%); mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%); }
.pe-arr-tools::-webkit-scrollbar { display: none; }
.pe-arr-tools button { flex: 1 0 auto; min-width: 66px; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px 4px; border-radius: 14px; background: transparent; color: #334155; font-size: 11px; font-weight: 600; -webkit-tap-highlight-color: transparent; transition: background-color .15s, transform .15s; }
.pe-arr-tools button :first-child { font-size: 22px; }
.pe-arr-tools button:active:not(:disabled) { background: #ccfbf1; color: #00664b; transform: scale(.94); }
.pe-arr-tools button:disabled { opacity: .35; }
.pe-arr-tools button.danger { color: #b42318; }
.pe-crop-row { display: flex; align-items: center; gap: 8px; padding: 0 4px 8px; }
.pe-crop-range { flex: 1; min-width: 0; height: 40px; accent-color: #7c3aed; touch-action: pan-x; }
.pe-crop-val { flex-shrink: 0; min-width: 44px; text-align: right; font-size: 12px; font-weight: 700; color: #004835; }
.pe-dtool { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 100006; width: min(640px, calc(100vw - 32px)); max-height: 42dvh; overflow-x: hidden; overflow-y: auto; padding: 10px 12px; border-radius: 20px; background: #fff; color: #0f172a; box-shadow: 0 8px 30px rgba(15, 23, 42, .22); border: 1px solid #e2e8f0; }
.pe-dtool-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.pe-dtool-hint { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #64748b; }
.pe-dtool-done { height: 32px; padding: 0 14px 0 10px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #00664b; color: #fff; border: 0; font-size: 13px; font-weight: 700; }
.pe-dtool-done:hover { background: #004835; }
.pe-zoom { display: flex; align-items: center; justify-content: center; gap: 4px; width: max-content; margin: 0 auto 10px; padding: 4px; border-radius: 999px; background: #fff; border: 1px solid #e2e8f0; box-shadow: 0 1px 6px rgba(0, 72, 53, .1); }
.pe-zoom-v { min-width: 38px; text-align: center; font-size: 13px; font-weight: 600; color: #334155; font-variant-numeric: tabular-nums; border: 0; background: transparent; padding: 0 4px; }
.pe-zoom-pct { cursor: pointer; border-radius: 6px; height: 28px; }
.pe-zoom-pct:hover { background: #e8edf2; }
.pe-zoom-range { width: 150px; height: 4px; accent-color: #00664b; cursor: pointer; margin-right: 6px; }
.pe-zb { height: 32px; min-width: 32px; padding: 0 6px; border: 0; border-radius: 8px; background: transparent; color: #334155; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
.pe-zb:hover { background: #e8edf2; }
.pe-zb.on { background: #dbe5e0; color: #004835; }
.pe-zb-txt { padding: 0 12px; }
.pe-pop { position: absolute; bottom: calc(100% + 8px); right: 12px; background: #fff; border: 1px solid #dfe5ec; border-radius: 14px; box-shadow: 0 10px 30px rgba(15, 23, 42, .16); }
.pe-strip { display: flex; gap: 8px; padding: 10px; max-width: min(760px, calc(100vw - 160px)); overflow-x: auto; }
.pe-mode2 { flex: none; display: inline-flex; padding: 3px; gap: 2px; border-radius: 10px; background: #eef2f6; margin-right: 4px; }
.pe-mode2 button { height: 28px; padding: 0 10px; border: 0; border-radius: 8px; background: transparent; color: #475569; display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pe-mode2 button.on { background: #fff; color: #004835; box-shadow: 0 1px 3px rgba(0, 72, 53, .15); }
.pe-chip { flex: none; display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 12px 0 6px; border: 1px solid #dfe5ec; border-radius: 10px; background: #fff; color: #334155; font-size: 13px; cursor: pointer; }
.pe-chip b { width: 22px; height: 22px; border-radius: 6px; background: #eef2f6; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; }
.pe-chip.on { border-color: #00664b; background: #eef8f4; color: #004835; }
.pe-chip.on b { background: #00664b; color: #fff; }
.pe-chip.off { opacity: .55; }
.pe-help { width: 300px; padding: 14px; display: flex; flex-direction: column; gap: 8px; white-space: normal; }
.pe-help-h { margin: 0 0 2px; font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #64748b; }
.pe-help-r { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12.5px; color: #334155; }
.pe-help-r kbd { padding: 2px 7px; border: 1px solid #dfe5ec; border-radius: 6px; background: #f7f8fa; font: 600 11.5px/1.5 inherit; color: #004835; white-space: nowrap; }
.pe-help-tour { margin-top: 4px; height: 36px; border: 0; border-radius: 10px; background: #00664b; color: #fff; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 700; cursor: pointer; }
.pe-help-tour:hover { background: #004835; }
.pe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; max-height: 70vh; overflow-y: auto; }
.pe-gcard { display: flex; flex-direction: column; gap: 6px; padding: 6px; border: 1px solid #dfe5ec; border-radius: 12px; background: #fff; cursor: pointer; text-align: left; }
.pe-gcard:hover { border-color: #7fb09f; }
.pe-gcard.on { border-color: #00664b; box-shadow: 0 0 0 2px rgba(0, 102, 75, .2); }
.pe-gcard.off { opacity: .55; }
.pe-gth { position: relative; display: block; width: 144px; height: 256px; margin: 0 auto; overflow: hidden; border-radius: 8px; background: #eef2f6; pointer-events: none; }
.pe-gl { font-size: 12.5px; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pe-gl b { color: #00664b; margin-right: 4px; }
.rp-root { margin: 12px 16px 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 1px 6px rgba(0, 72, 53, .08); overflow: hidden; color: #004835; }
.rp-tabs { display: grid; grid-template-columns: 1fr 1fr; background: #f1f5f9; padding: 4px; gap: 4px; }
.rp-tab { height: 38px; border: 0; border-radius: 12px; background: transparent; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 700; color: #64748b; cursor: pointer; }
.rp-tab.on { background: #fff; color: #004835; box-shadow: 0 1px 4px rgba(0, 72, 53, .12); }
.rp-tab.on svg { color: #2f8f73; }
.rp-pane { padding: 12px; max-height: calc(100dvh - 190px); overflow-y: auto; }
.rp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
.rp-title { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #8794a6; }
.rp-hint { margin: 2px 0 10px; font-size: 12px; color: #64748b; }
.rp-done { height: 30px; padding: 0 12px 0 8px; border: 0; border-radius: 999px; display: inline-flex; align-items: center; gap: 5px; background: #004835; color: #fff; font-size: 12px; font-weight: 700; cursor: pointer; }
.rp-presets { display: grid; gap: 8px; margin-bottom: 16px; }
.rp-preset { width: 100%; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; color: #004835; text-align: left; line-height: 1.3; cursor: pointer; }
.rp-preset:hover, .rp-preset:focus-visible { background: #e8f5f3; border-color: #a8dccb; }
.rp-empty { display: flex; gap: 10px; align-items: flex-start; padding: 14px 12px; border-radius: 12px; background: #f8fafc; color: #64748b; font-size: 13px; line-height: 1.45; }
.rp-actions { display: flex; flex-direction: column; gap: 8px; margin: 8px 0 10px; }
.rp-btn { height: 38px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; color: #004835; cursor: pointer; }
.rp-btn:hover { background: #f8fafc; }
.rp-danger { color: #dc2626; }
.rp-sec { border: 1.5px solid #e2e8f0; border-radius: 14px; background: #fff; cursor: pointer; transition: border-color .15s, background .15s; }
.rp-sec:hover { border-color: #cbd5e1; }
.rp-sec.on { border-color: #a8dccb; background: #f0faf8; }
.rp-sec.off .rp-name, .rp-sec.off .rp-thumb { opacity: .45; }
.rp-sec.over { box-shadow: 0 -3px 0 #2f8f73; }
.rp-sec.drag { opacity: .5; }
.rp-sec-main { display: flex; align-items: center; gap: 8px; padding: 8px 10px; }
.rp-grip { color: #94a3b8; cursor: grab; display: inline-flex; }
.rp-num { width: 22px; height: 22px; border-radius: 999px; background: #eef2f7; color: #475569; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.rp-thumb { width: 34px; height: 34px; border-radius: 9px; background: #e6f6f3; color: #2f8f73; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.rp-name { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rp-input { flex: 1; min-width: 0; height: 30px; border: 1.5px solid #a8dccb; border-radius: 8px; padding: 0 8px; font-size: 14px; outline: none; }
.rp-ico { width: 30px; height: 30px; border: 0; background: transparent; border-radius: 8px; color: #64748b; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex: none; }
.rp-ico:hover { background: rgba(0, 72, 53, .06); }
.rp-sec-acts { display: flex; gap: 6px; padding: 0 10px 10px; }
.rp-mini { flex: 1; height: 30px; border: 1px solid #e2e8f0; border-radius: 9px; background: #fff; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-size: 12px; font-weight: 600; color: #004835; cursor: pointer; }
.rp-mini:disabled { opacity: .4; cursor: not-allowed; }
.rp-add { width: 100%; margin-top: 10px; height: 40px; border: 1.5px dashed #a8dccb; border-radius: 12px; background: #f0faf8; color: #004835; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 700; cursor: pointer; }
.rp-mu { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; }
.rp-mu-ic { color: #2f8f73; flex: none; }
.rp-sub { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; margin: -4px -4px 12px; border-bottom: 1px solid #e2e8f0; }
.rp-subtab { height: 38px; border: 0; border-bottom: 2.5px solid transparent; background: transparent; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-size: 12.5px; font-weight: 700; color: #64748b; cursor: pointer; }
.rp-subtab.on { color: #00664b; border-bottom-color: #a8dccb; }
.rp-lbl { margin: 12px 0 6px; font-size: 13px; font-weight: 700; }
.rp-ta, .rp-text { width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; padding: 8px 10px; font-size: 14px; outline: none; resize: vertical; background: #fff; }
.rp-text { height: 38px; padding: 0 10px; }
.rp-ta:focus, .rp-text:focus { border-color: #a8dccb; }
.rp-line { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 12px 0 0; font-size: 13px; font-weight: 700; }
.rp-step { display: inline-flex; align-items: center; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
.rp-step button { width: 32px; height: 32px; border: 0; border-left: 1px solid #e2e8f0; background: #f8fafc; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.rp-step input { width: 46px; height: 32px; border: 0; text-align: center; font-size: 13px; font-weight: 700; outline: none; }
.rp-seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border: 1px solid #e2e8f0; border-radius: 10px; }
.rp-seg button { width: 30px; height: 28px; border: 0; border-radius: 7px; background: transparent; display: inline-flex; align-items: center; justify-content: center; color: #475569; cursor: pointer; }
.rp-seg button.on { background: #e6f6f3; color: #00664b; }
.rp-lay { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; cursor: pointer; }
.rp-lay.on { border-color: #a8dccb; background: #f0faf8; }
.rp-lay-ic { color: #2f8f73; flex: none; }
.rp-img { display: grid; grid-template-columns: 96px 1fr; gap: 10px; align-items: stretch; }
.rp-img-th { height: 84px; border-radius: 12px; background: #e2e8f0; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; color: #64748b; }
.rp-img-th img { width: 100%; height: 100%; object-fit: cover; }
.rp-img-b { display: flex; flex-direction: column; gap: 8px; }
.rp-img-b .rp-btn { height: 38px; }
.rp-tip { display: flex; align-items: flex-start; gap: 8px; margin-top: 14px; padding: 10px 10px 10px 12px; border-radius: 12px; background: #e6f6f3; font-size: 12px; line-height: 1.4; color: #004835; }
.rp-tip-ic { color: #2f8f73; flex: none; margin-top: 2px; }
.rp-tip > span { flex: 1; }
.rp-sect { display: flex; align-items: center; gap: 6px; margin: 14px 0 6px; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #8794a6; }
.rp-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.rp-btn.on { background: #e6f6f3; border-color: #a8dccb; }
.rp-field { display: flex; align-items: center; justify-content: space-between; gap: 6px; height: 38px; padding: 0 10px; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 13px; font-weight: 600; }
.rp-field input { width: 56px; height: 28px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0 6px; text-align: right; font-size: 13px; outline: none; }
.rp-field input:focus { border-color: #a8dccb; }
.rp-list { display: flex; flex-direction: column; gap: 8px; }
.rp-sec { border: 1.5px solid #e2e8f0; border-radius: 14px; background: #fff; cursor: pointer; transition: border-color .15s, background .15s; }
.rp-sec:hover { border-color: #cbd5e1; }
.rp-sec.on { border-color: #a8dccb; background: #f0faf8; }
.rp-sec.off .rp-name, .rp-sec.off .rp-thumb { opacity: .45; }
.rp-sec.over { box-shadow: 0 -3px 0 #2f8f73; }
.rp-sec.drag { opacity: .5; }
.rp-sec-main { display: flex; align-items: center; gap: 8px; padding: 8px 10px; }
.rp-grip { color: #94a3b8; cursor: grab; display: inline-flex; }
.rp-num { width: 22px; height: 22px; border-radius: 999px; background: #eef2f7; color: #475569; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.rp-thumb { width: 34px; height: 34px; border-radius: 9px; background: #e6f6f3; color: #2f8f73; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.rp-name { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rp-input { flex: 1; min-width: 0; height: 30px; border: 1.5px solid #a8dccb; border-radius: 8px; padding: 0 8px; font-size: 14px; outline: none; }
.rp-ico { width: 30px; height: 30px; border: 0; background: transparent; border-radius: 8px; color: #64748b; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex: none; }
.rp-ico:hover { background: rgba(0, 72, 53, .06); }
.rp-sec-acts { display: flex; gap: 6px; padding: 0 10px 10px; }
.rp-mini { flex: 1; height: 30px; border: 1px solid #e2e8f0; border-radius: 9px; background: #fff; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-size: 12px; font-weight: 600; color: #004835; cursor: pointer; }
.rp-mini:disabled { opacity: .4; cursor: not-allowed; }
.rp-add { width: 100%; margin-top: 10px; height: 40px; border: 1.5px dashed #a8dccb; border-radius: 12px; background: #f0faf8; color: #004835; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 700; cursor: pointer; }
.pe-snack { position: fixed; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 60; display: flex; align-items: center; gap: 8px; width: max-content; max-width: calc(100vw - 32px); padding: 0 6px 0 16px; border-radius: 12px; background: #1f2937; color: #fff; font-size: 14px; box-shadow: 0 8px 24px rgba(0,0,0,.22); }
.pe-snack button { min-height: 44px; padding: 0 10px; color: #67e8f9; font-weight: 700; }
.pe-snack .pe-snack-more { color: #fca5a5; }
.pe-dq-bg { position: fixed; inset: 0; z-index: 100050; background: rgba(15, 23, 42, .45); display: flex; align-items: center; justify-content: center; padding: 12px; }
.pe-dq { width: 100%; max-width: 380px; display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 18px; background: #fff; color: #004835; box-shadow: 0 20px 50px rgba(15, 23, 42, .3); }
.pe-dq-ttl { margin: 0 0 2px; font-size: 15px; font-weight: 800; text-align: center; }
.pe-dq-btn { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 10px 14px; text-align: left; border-radius: 14px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 20px; }
.pe-dq-btn span { display: flex; flex-direction: column; font-size: 14px; }
.pe-dq-btn small { font-size: 12px; font-weight: 500; color: #64748b; }
.pe-dq-btn:active { background: #e2e8f0; }
.pe-dq-btn.danger { border-color: #fecaca; background: #fef2f2; color: #b91c1c; }
.pe-dq-btn.danger small { color: #dc2626; }
.pe-dq-cancel { min-height: 44px; border-radius: 12px; font-size: 14px; font-weight: 600; color: #64748b; }
.pe-snack-enter-active, .pe-snack-leave-active { transition: opacity .2s, translate .2s; }
.pe-snack-enter-from, .pe-snack-leave-to { opacity: 0; translate: 0 12px; }
/* HP & tablet: isian ringkas, tombol mudah disentuh, Hapus dipisah dari Simpan */
@media (max-width: 1023px) {
  .em-bigpv { zoom: .6; flex: none; }
  .em-body input:not([type="range"]):not([type="checkbox"]), .em-body select { min-height: 44px; font-size: 16px; }
  .em-media, .em-more { min-height: 44px; }
  .em-foot { gap: 8px; }
  .em-foot > .em-del:first-child:not(:nth-last-child(2)) { margin-right: auto; padding: 0 10px; font-size: 13px; }
  .em-del, .em-save { height: 44px; }
  .em-save { min-width: 96px; }
}
</style>