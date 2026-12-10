<script setup>
// components/editor/PageElementEditModal.vue
// Modal edit elemen yang SAMA dengan editor "Tambah Halaman" (PageEditor): teks (font, ukuran, warna, bold, italic, rata, jarak/posisi),
// foto (bentuk, ukuran, bingkai), tombol, RSVP, countdown, kartu gift, galeri, peta + ANIMASI (animate.css).
// Dipakai di modal Tema 1 (tap to open). Bekerja langsung pada objek `page` (halaman polos dari template).
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import ColorField from "~/components/editor/ColorField.vue";
import FontField from "~/components/editor/FontField.vue";
import TextEffectField from "~/components/editor/TextEffectField.vue";
import TextToolSheet from "~/components/editor/TextToolSheet.vue";
import CurvedText from "~/components/themes/CurvedText.vue";
import { fxStyle, isCurved, FX_KEYS } from "~/utils/text-fx";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import GalleryShapeChips from "~/components/editor/GalleryShapeChips.vue";
import GalleryLayoutCards from "~/components/editor/GalleryLayoutCards.vue";
import GalleryFreeCanvas from "~/components/editor/GalleryFreeCanvas.vue";
import MapPicker from "~/components/editor/MapPicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import {
  PAGE_FONTS, IMAGE_SHAPES, ENTRANCES, LOOPS, BTN_ACTIONS, COUNTDOWN_ZONES, GIFT_STYLES, GALLERY_PRESETS, GALLERY_FRAMES, galleryCount, galleryN, GALLERY_MAX, galleryFreeRects, galleryFreeHeight, freeNextRect, gridToFree, fillGallerySlots, gallerySlotRoom, GALLERY_ALIGNS, galleryRatio, safeUrl, igUser, tokenKey, hasToken, parseLatLng
} from "~/utils/page-defaults";

const props = defineProps({
  page: { type: Object, required: true },
  designer: { type: Boolean, default: true } // true = kontrol lengkap (posisi/jarak, ukuran, bentuk foto, warna, animasi)
});
const store = useUndanganStore();
const page = computed(() => props.page);

// operasi elemen langsung pada halaman ini
const current = computed(() => 0);
function updateElement(_i, id, patch) {
  const el = props.page.elements.find((e) => e.id === id);
  if (el) Object.assign(el, patch);
}
function removeElement(_i, id) { props.page.elements = props.page.elements.filter((e) => e.id !== id); }
function moveElement(_i, id, dir) {
  const els = props.page.elements;
  const i = els.findIndex((e) => e.id === id);
  const to = i + dir;
  if (i < 0 || to < 0 || to >= els.length) return;
  const [e] = els.splice(i, 1);
  els.splice(to, 0, e);
}

// ── Media picker (satu-satunya jalan memilih foto) ──
const pickerOpen = ref(false);
const pickerTarget = ref("");
const returnToModal = ref(false);
function pickMedia(target) {
  pickerTarget.value = target;
  returnToModal.value = modalOpen.value;
  if (modalOpen.value) {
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
  }
});
// Slot galeri: pilih banyak foto sekaligus (foto pertama mengganti slot yang diklik, sisanya mengisi slot kosong)
const pickerMulti = computed(() => pickerTarget.value === "gslot");
const pickerMax = computed(() => (pickerTarget.value === "gslot" ? gallerySlotRoom(draft.gPhotos, draft.gSlot, gCount()) : 0));
function onPickedMany(urls) {
  const list = (urls || []).filter(Boolean);
  if (!list.length) return;
  if (pickerTarget.value === "gslot") draft.gPhotos = fillGallerySlots(draft.gPhotos, draft.gSlot, list, gCount());
  else onPicked(list[0]);
}
function onPicked(url) {
  if (pickerTarget.value === "src") draft.src = url;
  else if (pickerTarget.value === "frame") draft.frameUrl = url;
  else if (pickerTarget.value === "gclogo") draft.gcLogo = url;
  else if (pickerTarget.value === "gslotone") draft.gSlotSrc = url;
  else if (pickerTarget.value === "gslot") { const a = [...(draft.gPhotos || [])]; a[draft.gSlot] = url; draft.gPhotos = a; }
}

// ── modal edit elemen ──
const modalOpen = ref(false);
const editBound = ref(""); // nama field data yang diedit langsung (teks/label tunggal berisi 1 token)
const editLocked = ref(false); // teks gabungan beberapa data → tidak diedit di sini
const editBindImg = ref("");
const editBindUrl = ref("");
const editIg = ref(false); // tombol Instagram: kolom link diganti jadi username
const editingId = ref(null);
const editingType = ref("text"); // text | image | button | layer | rsvp | countdown | giftcard | gallery | gallery-slot | map
const draft = reactive({
  text: "", font: PAGE_FONTS[3].value, size: 16, color: "#000000", bold: false, italic: false, align: "center", mt: 0,
  fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0,
  src: "", shape: "oval", w: 190, h: 250, frame: "ornate", frameUrl: "",
  label: "", action: "next", url: "", bg: "#96483e",
  lh: "left", lv: "top", x: 0, y: 0, lw: 50, rot: 0, flip: false, front: true, loop: "",
  doneText: "", showWishes: true, rsvpDisplay: "form", rsvpOpenLabel: "",
  cdTarget: "", cdTz: "WIB",
  look: "", gPreset: "mosaic6", gFrame: "round", gFrameOrig: "round", gFrames: [], gPhotos: [], gSlot: 0, gSlotSrc: "", gSlotFrame: "round", gApplyAll: false, gAlign: "c", gFocus: [], gFx: 50, gFy: 50, gZoom: 1, gZooms: [], gPos: [],
  gcBank: "", gcNumber: "", gcHolder: "", gcLogo: "", gcStyle: "silver", gcCopy: true,
  mapName: "", mapAddress: "", mapCoords: "", mapZoom: 16, mapH: 230, mapCaption: true, mapLink: true, mapLinkLabel: "Petunjuk Arah",
  anim: "", delay: 0, dur: 1
});

// ── Reset susunan galeri: kembali ke keadaan saat modal ini dibuka (kalau user salah geser/pilih susunan/bentuk) ──
const GALLERY_DRAFT_KEYS = ["gPreset", "gFrame", "gFrameOrig", "gFrames", "gPhotos", "gAlign", "gFocus", "gZooms", "gPos"];
const galleryDraftState = () => Object.fromEntries(GALLERY_DRAFT_KEYS.map((k) => [k, draft[k]]));
const galleryOpenSnap = ref("");
const galleryChanged = computed(() => !!galleryOpenSnap.value && JSON.stringify(galleryDraftState()) !== galleryOpenSnap.value);
function resetGalleryDraft() {
  if (!galleryOpenSnap.value) return;
  Object.assign(draft, JSON.parse(galleryOpenSnap.value));
  freeSel.value = 0;
}

function openEdit(id) {
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  editingId.value = id;
  editingType.value = el.type || "text";
  editBound.value = ""; editLocked.value = false; editBindImg.value = ""; editBindUrl.value = ""; editIg.value = false;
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
      action: el.action || "next", font: el.font, size: el.size, color: el.color, bg: el.bg,
      url: (el.ig ? igUser : (v) => v)(el.bindUrl ? String(store.undangan[el.bindUrl] ?? "") : el.url || "")
    });
  } else if (el.type === "rsvp") {
    Object.assign(draft, { label: el.label || "Kirim RSVP", doneText: el.doneText || "", showWishes: el.showWishes !== false, rsvpDisplay: el.display === "button" ? "button" : "form", rsvpOpenLabel: el.openLabel || "", font: el.font, color: el.color, bg: el.bg });
  } else if (el.type === "countdown") {
    Object.assign(draft, { cdTarget: el.target || "", cdTz: el.tz || "WIB", font: el.font, size: el.size || 20, color: el.color || "#ffffff", bg: el.bg || "#b76b78" });
  } else if (el.type === "gallery") {
    Object.assign(draft, { gPreset: el.preset || "mosaic6", gFrame: el.frame || "round", gFrameOrig: el.frame || "round", gFrames: [...(el.frames || [])], gPhotos: [...(el.photos || [])], gAlign: el.align || "c", gFocus: [...(el.focus || [])], gZooms: [...(el.zoom || [])], gPos: [...(el.pos || [])] });
    galleryOpenSnap.value = JSON.stringify(galleryDraftState());
  } else if (el.type === "map") {
    const hasPt = el.lat !== "" && el.lng !== "" && el.lat != null && el.lng != null && Number.isFinite(Number(el.lat)) && Number.isFinite(Number(el.lng));
    Object.assign(draft, { mapName: el.name || "", mapAddress: el.address || "", mapCoords: hasPt ? `${el.lat}, ${el.lng}` : "", mapZoom: el.zoom || 16, mapH: el.h || 230, mapCaption: el.caption !== false, mapLink: el.link !== false, mapLinkLabel: el.linkLabel || "Petunjuk Arah", color: el.color || "#4a3a3a", bg: el.bg || "#b76b78" });
  } else if (el.type === "giftcard") {
    Object.assign(draft, { gcBank: el.bank || "", gcNumber: el.number || "", gcHolder: el.holder || "", gcLogo: el.logo || "", gcStyle: el.style || "silver", gcCopy: el.showCopy !== false });
  } else if (el.type === "layer") {
    Object.assign(draft, { src: el.src || "", lh: el.h || "left", lv: el.v || "top", x: el.x || 0, y: el.y || 0, lw: el.w || 50, rot: el.rot || 0, flip: !!el.flip, front: el.front !== false, loop: el.loop || "" });
  } else {
    editBound.value = boundKey(el.text);
    editLocked.value = !props.designer && !editBound.value && hasToken(el.text);
    Object.assign(draft, {
      text: editBound.value ? String(store.undangan[editBound.value] ?? "") : el.text,
      font: el.font, size: el.size, color: el.color, bold: !!el.bold, italic: !!el.italic, align: el.align || "center", ...fxLoad(el)
    });
  }
  liveSnap = null; liveSig = ""; committed = false;
  if (compact.value && editingType.value === "text") {
    liveSnap = { id, patch: Object.fromEntries(LIVE_KEYS.map((k) => [k, el[k]])), bound: editBound.value, boundVal: editBound.value ? store.undangan[editBound.value] : undefined };
    liveSig = JSON.stringify(livePatch()) + "|" + (editBound.value ? draft.text : "");
    tool.value = "font";
  }
  modalOpen.value = true;
}
const onAdd = (fn) => { const id = fn(current.value); if (id) openEdit(id); };


// ── efek teks & bentuk lengkung (disimpan di elemen: fx, fxI, fxOff, fxDir, fxBlur, fxTh, fxR, fxSp, fxCol, curve) ──
const FX_DEFAULT = { fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0 };
const fxLoad = (el) => Object.fromEntries(FX_KEYS.map((k) => [k, el?.[k] ?? FX_DEFAULT[k]]));
const fxPatch = () => (draft.fx ? Object.fromEntries(FX_KEYS.map((k) => [k, draft[k]])) : { fx: "", curve: Number(draft.curve) || 0 });

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Number(v) || d));
function save() {
  committed = true; // sudah disimpan → jangan dikembalikan saat modal menutup
  const t = editingType.value;
  const D = store.undangan;
  const goodUrl = (u) => (safeUrl(u) ? String(u).trim() : "");

  const animPatch = { anim: draft.anim, delay: clamp(draft.delay, 0, 10, 0), dur: clamp(draft.dur, 0.2, 5, 1) };

  // ── RSVP (user & desainer): teks tombol, pesan sukses, daftar ucapan ──
  if (t === "rsvp") {
    const patch = { label: draft.label || "Kirim RSVP", doneText: draft.doneText, showWishes: !!draft.showWishes, display: draft.rsvpDisplay === "button" ? "button" : "form", openLabel: draft.rsvpOpenLabel || "Konfirmasi Kehadiran", ...animPatch };
    if (props.designer) Object.assign(patch, { font: draft.font, color: draft.color, bg: draft.bg, mt: clamp(draft.mt, 0, 300, 0) });
    updateElement(current.value, editingId.value, patch);
    modalOpen.value = false;
    return;
  }

  // ── Countdown & kartu gift (user & desainer): isi, warna, animasi ──
  if (t === "countdown") {
    const patch = { target: draft.cdTarget, tz: draft.cdTz, font: draft.font, size: clamp(draft.size, 10, 48, 20), color: draft.color, bg: draft.bg, ...animPatch };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    modalOpen.value = false;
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
    modalOpen.value = false;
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
    modalOpen.value = false;
    return;
  }
  if (t === "map") {
    // Titik lokasi: kosong = peta mencari dari alamat. Kalau diisi tapi formatnya tidak dikenali, titik lama dipertahankan.
    const raw = String(draft.mapCoords || "").trim();
    const pt = raw ? parseLatLng(raw) : null;
    const el0 = page.value?.elements.find((e) => e.id === editingId.value);
    const point = !raw ? { lat: "", lng: "" } : pt || { lat: el0?.lat ?? "", lng: el0?.lng ?? "" };
    const patch = {
      name: String(draft.mapName || "").trim(), address: String(draft.mapAddress || "").trim(), ...point,
      zoom: clamp(draft.mapZoom, 5, 19, 16), h: clamp(draft.mapH, 120, 420, 230),
      caption: !!draft.mapCaption, link: !!draft.mapLink, linkLabel: String(draft.mapLinkLabel || "").trim() || "Petunjuk Arah",
      color: draft.color, bg: draft.bg, ...animPatch
    };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    modalOpen.value = false;
    return;
  }
  if (t === "giftcard") {
    const patch = { bank: draft.gcBank, number: draft.gcNumber, holder: draft.gcHolder, logo: goodUrl(draft.gcLogo), style: draft.gcStyle, showCopy: !!draft.gcCopy, ...animPatch };
    if (props.designer) patch.mt = clamp(draft.mt, 0, 300, 0);
    updateElement(current.value, editingId.value, patch);
    modalOpen.value = false;
    return;
  }

  // ── MODE USER: hanya data (+ animasi) ──
  if (!props.designer) {
    if (t === "text") {
      const style = { font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch() };
      if (editBound.value) { D[editBound.value] = draft.text; updateElement(current.value, editingId.value, { ...style, ...animPatch }); }
      else if (editLocked.value) updateElement(current.value, editingId.value, { ...style, ...animPatch });
      else updateElement(current.value, editingId.value, { text: draft.text, ...style, ...animPatch });
    } else if (t === "image") {
      if (editBindImg.value) { D[editBindImg.value] = goodUrl(draft.src); updateElement(current.value, editingId.value, { look: draft.look, ...animPatch }); }
      else updateElement(current.value, editingId.value, { src: goodUrl(draft.src), look: draft.look, ...animPatch });
    } else if (t === "button") {
      const patch = { ...animPatch };
      if (editBound.value) D[editBound.value] = draft.label; else patch.label = draft.label || "Tombol";
      const tujuan = editIg.value ? igUser(draft.url) : draft.url;
      if (draft.action !== "next") { if (editBindUrl.value) D[editBindUrl.value] = tujuan; else patch.url = tujuan; }
      updateElement(current.value, editingId.value, patch);
    }
    modalOpen.value = false;
    return;
  }

  // ── MODE DESAINER ──
  const common = { mt: clamp(draft.mt, 0, 300, 0), ...animPatch };
  let patch;
  if (t === "image") {
    if (editBindImg.value) D[editBindImg.value] = goodUrl(draft.src);
    patch = { ...(editBindImg.value ? {} : { src: goodUrl(draft.src) }), shape: draft.shape, w: clamp(draft.w, 60, 300, 190), h: clamp(draft.h, 60, 400, 250), frame: draft.frame, frameUrl: goodUrl(draft.frameUrl), look: draft.look, ...common };
  } else if (t === "button") {
    const tujuan = editIg.value ? igUser(draft.url) : draft.url;
    if (editBindUrl.value) D[editBindUrl.value] = tujuan;
    patch = { label: draft.label || "Tombol", action: draft.action, ...(editBindUrl.value ? {} : { url: tujuan }), font: draft.font, size: clamp(draft.size, 10, 30, 14), color: draft.color, bg: draft.bg, ...common };
  } else if (t === "layer") {
    patch = {
      src: goodUrl(draft.src), h: draft.lh, v: draft.lv, x: Number(draft.x) || 0, y: Number(draft.y) || 0, w: clamp(draft.lw, 5, 200, 50),
      rot: clamp(draft.rot, -180, 180, 0) * 1, flip: draft.flip, loop: draft.loop, ...animPatch
    };
  } else {
    patch = { text: draft.text, font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch(), ...common };
  }
  updateElement(current.value, editingId.value, patch);
  modalOpen.value = false;
}
function del() {
  // Mode user: hapus permanen (tidak bisa dikembalikan) → minta konfirmasi dulu. Desainer langsung hapus seperti biasa.
  if (!props.designer) {
    const nm = ({ text: "teks", image: "foto", button: "tombol", rsvp: "form RSVP", countdown: "countdown", giftcard: "kartu gift", gallery: "galeri", map: "peta" })[editingType.value] || "elemen";
    if (!confirm(`Hapus ${nm} ini? Yang sudah dihapus tidak bisa dikembalikan.`)) return;
  }
  committed = true;
  removeElement(current.value, editingId.value);
  modalOpen.value = false;
}
function moveEl(dir) { moveElement(current.value, editingId.value, dir); }
function onLayerMove({ id, x, y }) { updateElement(current.value, id, { x, y }); }

// contoh animasi di modal (animate.css) — tombol "Putar" memutar ulang
const demoKey = ref(0);
const demoCls = computed(() => (draft.anim && /^[A-Za-z]{2,32}$/.test(draft.anim) ? ["animate__animated", `animate__${draft.anim}`] : []));

// isi pratinjau animasi = konten asli yang sedang diinput (teks / foto / tombol)
const isImgType = computed(() => editingType.value === "image" || editingType.value === "layer");
const isBtnType = computed(() => editingType.value === "button" || editingType.value === "rsvp");
const isBoxType = computed(() => editingType.value === "countdown" || editingType.value === "giftcard" || editingType.value === "gallery" || editingType.value === "gallery-slot" || editingType.value === "map");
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
  editBound.value = ""; editLocked.value = false; editBindImg.value = ""; editBindUrl.value = ""; editIg.value = false;
  Object.assign(draft, { gSlot: slot, gSlotSrc: el.photos?.[slot] || "", gSlotFrame: el.frames?.[slot] || el.frame || "round", gApplyAll: false, gZoom: Math.min(3, Math.max(1, Number(el.zoom?.[slot]) || 1)), gFx: Number((/^(\d{1,3})% \d{1,3}%$/.exec(el.focus?.[slot] || "") || [])[1] ?? 50), gFy: Number((/^\d{1,3}% (\d{1,3})%$/.exec(el.focus?.[slot] || "") || [])[1] ?? 50), anim: el.anim || "", delay: el.delay || 0, dur: el.dur || 1 });
  modalOpen.value = true;
}
// Titik lokasi di modal peta: kosong / valid / tidak dikenali
const mapCoordsState = computed(() => {
  const raw = String(draft.mapCoords || "").trim();
  if (!raw) return "empty";
  return parseLatLng(raw) ? "ok" : "bad";
});
// Hasil cari di peta: nama tempat diisi kalau masih kosong, alamat diganti dengan alamat hasil pencarian
function onMapFound({ name, address }) {
  if (!String(draft.mapName || "").trim() && name) draft.mapName = name.slice(0, 80);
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
const previewBoxLabel = computed(() => (editingType.value === "countdown" ? "00 Hari • 00 Jam • 00 Menit" : (editingType.value === "gallery" || editingType.value === "gallery-slot") ? "Galeri foto" : editingType.value === "map" ? "Peta lokasi" : draft.gcBank || "Kartu Gift"));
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
const cropBoxStyle = computed(() => ({ aspectRatio: String(cropRatio.value), width: `min(100%, ${Math.round(240 * cropRatio.value)}px)` }));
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
  updateElement(current.value, el.id, { preset: "free", photos: padTo(el.photos, n, ""), frames: padTo(el.frames, n, ""), focus: padTo(el.focus, n, ""), zoom: padTo(el.zoom, n, 0), pos: gridToFree(el.preset) });
  return page.value?.elements.find((e) => e.id === el.id);
}
// tambah satu frame kosong di galeri; hasilnya nomor frame baru (-1 kalau sudah 9)
function addFreeFrame(el0, anchor) {
  const el = toFreeEl(el0);
  if (!el) return -1;
  const n = (el.photos || []).length;
  if (n >= GALLERY_MAX) return -1;
  const rects = galleryFreeRects(el);
  updateElement(current.value, el.id, { photos: [...padTo(el.photos, n, ""), ""], frames: [...padTo(el.frames, n, ""), ""], focus: [...padTo(el.focus, n, ""), ""], zoom: [...padTo(el.zoom, n, 0), 0], pos: [...rects, freeNextRect(rects, anchor)] });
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
  updateElement(current.value, el.id, { photos: del(el.photos, ""), frames: del(el.frames, ""), focus: del(el.focus, ""), zoom: del(el.zoom, 0), pos: rects });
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
  borderRadius: draft.shape === "arch" ? "999px 999px 0 0" : draft.shape === "rect" ? "10px" : "50%"
}));
const lookPreviewEl = computed(() => ({ preset: "single", frame: draft.look || "round", frames: [], photos: [safeUrl(draft.src)] }));
const baseFrame = computed(() => (draft.shape === "arch" ? "arch" : draft.shape === "rect" ? "rect" : "oval"));
const previewImgStyle = computed(() => {
  const shape = editingType.value === "layer" ? "rect" : draft.shape;
  const ratio = shape === "circle" ? 1 : (Number(draft.w) || 190) / (Number(draft.h) || 250);
  const radius = shape === "arch" ? "999px 999px 0 0" : shape === "rect" ? "10px" : "50%";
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
const modalUiBase = {
  overlay: "z-[100010]",
  content: "z-[100011] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};

// ── toolbar bawah ala Canva (HP & tablet < 1024px): alat edit teks di bawah layar, perubahan langsung tampil di kanvas ──
const compact = ref(false);
const tool = ref("font");
let _mq = null;
const _syncMq = () => { compact.value = !!_mq?.matches; };
onMounted(() => { _mq = window.matchMedia("(max-width: 1023px)"); _syncMq(); _mq.addEventListener("change", _syncMq); });
onBeforeUnmount(() => _mq?.removeEventListener("change", _syncMq));
const compactText = computed(() => compact.value && editingType.value === "text");
const LIVE_KEYS = ["text", "font", "size", "color", "bold", "italic", "align", ...FX_KEYS];
let liveSnap = null; // { id, patch } = gaya elemen sebelum diedit (untuk dibatalkan)
let liveSig = "";
let committed = false;
const liveText = () => (editLocked.value || editBound.value ? {} : { text: draft.text });
const livePatch = () => ({ ...liveText(), font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...fxPatch(), ...(props.designer ? { mt: clamp(draft.mt, 0, 300, 0) } : {}) });
watch(() => (modalOpen.value && liveSnap ? JSON.stringify(livePatch()) + "|" + (editBound.value ? draft.text : "") : ""), (sig) => {
  if (!sig || !liveSnap || sig === liveSig) return;
  liveSig = sig;
  updateElement(current.value, liveSnap.id, livePatch()); // live: kanvas ikut berubah saat alat digeser
  if (editBound.value && !editLocked.value) store.undangan[editBound.value] = draft.text; // teks terikat data → ikut live
});
watch(modalOpen, (o) => {
  if (o || !liveSnap) return;
  if (!committed) { updateElement(current.value, liveSnap.id, liveSnap.patch); if (liveSnap.bound) store.undangan[liveSnap.bound] = liveSnap.boundVal; } // ditutup tanpa Simpan → kembalikan
  liveSnap = null; liveSig = "";
});
const modalUi = computed(() => (compactText.value ? {
  ...modalUiBase,
  overlay: "z-[100010] !bg-transparent",
  content: "z-[100011] !fixed !top-auto !bottom-0 !left-0 !right-0 !translate-x-0 !translate-y-0 w-full max-w-[640px] !mx-auto !my-0 max-h-[62dvh] !rounded-b-none rounded-t-2xl !bg-white !text-slate-900 ring-1 ring-slate-200 shadow-[0_-8px_30px_rgba(15,23,42,.18)]",
  header: "!px-4 !py-2.5 !min-h-0",
  body: "!p-3 !pb-1 overflow-y-auto overscroll-contain",
  footer: "!px-3 !py-2.5"
} : modalUiBase));



defineExpose({ openEdit, openSlotEdit });
</script>

<template>
  <div class="pem-root">
      <!-- MODAL EDIT ELEMEN -->
      <UModal v-model:open="modalOpen" :title="modalTitle" :ui="modalUi" :modal="!compactText" :overlay="!compactText" :dismissible="!compactText">
        <template #body>
          <div class="em-body">
            <!-- RSVP (user & desainer) -->
            <template v-if="editingType === 'rsvp'">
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
              <label class="em-lbl"><input v-model="draft.showWishes" type="checkbox" /> Tampilkan daftar ucapan tamu</label>
              <label class="em-lbl">
                <input type="checkbox" :checked="store.rsvpAktif !== false" @change="store.setRsvpAktif($event.target.checked)" />
                RSVP aktif (nonaktif = halaman RSVP disembunyikan dari tamu)
              </label>
              <p class="em-hint">Kolom isian (nama, kehadiran, jumlah, ucapan) mengikuti pengaturan RSVP undangan. Jawaban tamu masuk ke daftar tamu.</p>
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
            </template>
  
            <!-- COUNTDOWN (user & desainer) -->
            <template v-else-if="editingType === 'countdown'">
              <label class="em-field">
                <span class="em-field-lbl">Tanggal &amp; jam acara</span>
                <input v-model="draft.cdTarget" type="datetime-local" class="em-input" />
              </label>
              <label class="em-field">
                <span class="em-field-lbl">Zona waktu</span>
                <select v-model="draft.cdTz" class="em-select"><option v-for="z in COUNTDOWN_ZONES" :key="z.value" :value="z.value">{{ z.label }}</option></select>
              </label>
              <p class="em-hint">Hitung mundur berjalan sampai waktu ini, sama di semua HP tamu. Setelah lewat, semua angka menjadi 00.</p>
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
            </template>
  
            <!-- GALERI: EDIT SATU FOTO (ketuk foto di kanvas). Tampilan sederhana: foto + bentuk. Sisanya di "Pengaturan lanjutan" (bawah). -->
            <template v-else-if="editingType === 'gallery-slot'">
              <div class="em-gs-top">
                <div v-if="draft.gSlotSrc" ref="cropBoxEl" class="em-crop" :style="cropBoxStyle" @pointerdown.prevent="cropDown" @pointermove="cropMove" @pointerup="cropUp" @pointercancel="cropUp" @wheel.prevent="cropWheel">
                  <img :src="safeUrl(draft.gSlotSrc)" :style="cropImgStyle" alt="" draggable="false" @load="onCropLoad" />
                  <span class="em-crop-hint"><UIcon name="i-lucide-move" /> Geser foto untuk mengatur posisi</span>
                </div>
                <div v-else class="em-gs-thumb">Belum ada foto</div>
                <div v-if="draft.gSlotSrc" class="em-zoom">
                  <button type="button" class="em-zoom-b" aria-label="Perkecil" :disabled="draft.gZoom <= 1" @click="setZoom(draft.gZoom - 0.25)"><UIcon name="i-lucide-minus" /></button>
                  <span class="em-zoom-v"><UIcon name="i-lucide-crop" /> Perbesar foto {{ Math.round(draft.gZoom * 100) }}%</span>
                  <button type="button" class="em-zoom-b" aria-label="Perbesar" :disabled="draft.gZoom >= 3" @click="setZoom(draft.gZoom + 0.25)"><UIcon name="i-lucide-plus" /></button>
                </div>
                <button v-if="draft.gSlotSrc && (draft.gZoom !== 1 || draft.gFx !== 50 || draft.gFy !== 50)" type="button" class="em-gs-del em-gs-reset em-crop-reset" @click="resetCrop">Atur ulang posisi &amp; potongan</button>
                <div class="em-gs-act">
                  <button type="button" class="em-media em-media-lg" @click="pickMedia('gslotone')"><UIcon name="i-lucide-images" /> {{ draft.gSlotSrc ? "Ganti Foto" : "Pilih Foto dari Media" }}</button>
                  <button v-if="draft.gSlotSrc" type="button" class="em-gs-del em-gs-btn" @click="draft.gSlotSrc = ''"><UIcon name="i-lucide-trash-2" /> Hapus foto</button>
                </div>
              </div>
              <div class="em-field-lbl">Bentuk foto</div>
              <GalleryShapeChips v-model="draft.gSlotFrame" :photo="safeUrl(draft.gSlotSrc)" />
              <label class="em-lbl em-check"><input v-model="draft.gApplyAll" type="checkbox" /> Samakan bentuk ini untuk semua foto di galeri</label>
            </template>

            <!-- GALERI: susunan, foto, bentuk. Mode "Bebas" & tambah frame ada di "Pengaturan lanjutan" (bawah). -->
            <template v-else-if="editingType === 'gallery'">
              <div class="em-field-lbl em-lbl-row">
                <span>Susunan foto</span>
                <button v-if="galleryChanged" type="button" class="em-reset" @click="resetGalleryDraft"><UIcon name="i-lucide-rotate-ccw" /> Reset susunan</button>
              </div>
              <GalleryLayoutCards :model-value="gFree ? '' : draft.gPreset" @update:model-value="onPresetPick" />
              <template v-if="gFree">
                <p class="em-hint">Seret frame untuk memindahkan. Tarik titik di sudut frame yang dipilih untuk memperbesar atau memperkecil. Pilih salah satu susunan di atas untuk kembali ke susunan siap pakai.</p>
                <GalleryFreeCanvas :rects="freeRects" :photos="draft.gPhotos" :frames="freeEffFrames" :frame="draft.gFrame" v-model:selected="freeSel" @update:rects="draft.gPos = $event" />
                <button type="button" class="em-more" :disabled="gCount() >= 9" @click="freeAdd"><UIcon name="i-lucide-plus" /><span>Tambah frame ({{ gCount() }}/9)</span></button>
                <div class="em-fsel">
                  <div class="em-field-lbl">Frame {{ freeSel + 1 }} (yang dipilih)</div>
                  <div class="em-gs-act">
                    <button type="button" class="em-media em-media-lg" @click="pickSlot(freeSel)"><UIcon name="i-lucide-images" /> {{ draft.gPhotos[freeSel] ? "Ganti foto" : "Pilih foto" }}</button>
                    <button v-if="freeRects.length > 1" type="button" class="em-gs-del em-gs-btn" @click="freeRemove(freeSel)"><UIcon name="i-lucide-trash-2" /> Hapus frame ini</button>
                  </div>
                  <div class="em-field-lbl">Bentuk frame {{ freeSel + 1 }}</div>
                  <GalleryShapeChips :model-value="selFrame" :photo="safeUrl(draft.gPhotos[freeSel] || '')" @update:model-value="setFrameShape(freeSel, $event)" />
                  <button type="button" class="em-more" @click="applyShapeAll(selFrame)"><UIcon name="i-lucide-copy-check" /><span>Pakai bentuk ini untuk semua frame</span></button>
                </div>
              </template>
              <div class="em-field-lbl">Foto galeri</div>
              <p class="em-hint">Ketuk kotak untuk memilih foto. Pakai panah untuk mengubah urutan.</p>
            <div class="em-slots">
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
            </template>

            <!-- PETA LOKASI (user & desainer): alamat dan/atau titik lokasi -->
            <template v-else-if="editingType === 'map'">
              <MapPicker v-model:coords="draft.mapCoords" @found="onMapFound" />
              <input v-model="draft.mapName" class="em-input" placeholder="Nama tempat, mis. Gedung Serbaguna Mawar" maxlength="80" />
              <textarea v-model="draft.mapAddress" class="em-text" rows="3" maxlength="200" placeholder="Alamat lengkap (dipakai untuk mencari lokasi di peta)" />
              <label class="em-field">
                <span class="em-field-lbl">Titik koordinat (terisi otomatis dari peta di atas)</span>
                <input v-model="draft.mapCoords" class="em-input" placeholder="-3.4412, 114.8302" maxlength="300" inputmode="text" />
              </label>
              <p v-if="mapCoordsState === 'ok'" class="em-hint">Titik dikenali, pin peta akan tepat di titik ini.</p>
              <p v-else-if="mapCoordsState === 'bad'" class="em-hint" style="color:#b42318">Format titik belum dikenali. Pakai koordinat seperti -3.4412, 114.8302 (di Google Maps: tekan lama di peta lalu salin angkanya), atau tempel link Google Maps panjang yang berisi @lat,lng. Link pendek (maps.app.goo.gl) tidak bisa dibaca.</p>
              <p v-else class="em-hint">Kosongkan titik kalau cukup pakai alamat. Isi titik kalau alamat kurang akurat; pin akan mengikuti titik ini.</p>
              <div class="em-row">
                <label class="em-lbl">Zoom <input v-model.number="draft.mapZoom" type="range" min="10" max="19" step="1" class="em-range" /> {{ draft.mapZoom }}</label>
                <label class="em-lbl em-right">Tinggi peta <input v-model.number="draft.mapH" type="number" min="120" max="420" class="em-num" /> px</label>
              </div>
              <label class="em-lbl"><input v-model="draft.mapCaption" type="checkbox" /> Tampilkan nama tempat &amp; alamat di bawah peta</label>
              <label class="em-lbl"><input v-model="draft.mapLink" type="checkbox" /> Tampilkan tombol arah ke Google Maps</label>
              <input v-if="draft.mapLink" v-model="draft.mapLinkLabel" class="em-input" placeholder="Teks tombol" maxlength="30" />
              <div class="em-row">
                <label class="em-lbl">Warna teks <ColorField v-model="draft.color" default-value="#000000" /></label>
                <label class="em-lbl em-right">Warna tombol <ColorField v-model="draft.bg" default-value="#b76b78" /></label>
              </div>
              <div v-if="designer" class="em-row">
                <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
                <span class="em-right em-move">
                  <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                  <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
                </span>
              </div>
            </template>
  
            <!-- KARTU GIFT (user & desainer) -->
            <template v-else-if="editingType === 'giftcard'">
              <input v-model="draft.gcBank" class="em-input" placeholder="Nama bank / e-wallet, mis. BANK BCA" maxlength="40" />
              <input v-model="draft.gcNumber" class="em-input" placeholder="Nomor rekening" maxlength="40" inputmode="numeric" />
              <input v-model="draft.gcHolder" class="em-input" placeholder="Atas nama" maxlength="60" />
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
            </template>
  
            <!-- MODE USER: hanya mengganti data -->
            <template v-else-if="!designer">
              <template v-if="editingType === 'text'">
                <TextToolSheet v-if="compactText" v-model:tool="tool" :draft="draft" :designer="designer" :locked="editLocked" :bound="!!editBound" @move="moveEl" />
                <template v-else>
                <p v-if="editLocked" class="em-hint">Isi teks ini gabungan beberapa data (mis. nama &amp; tanggal), ubah isinya lewat form Data undangan. Tampilan (font, ukuran, warna, rata) tetap bisa diatur di bawah.</p>
                <textarea v-else v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
                <p v-if="editBound" class="em-hint">Perubahan ini ikut memperbarui data undangan.</p>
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
              <template v-else-if="editingType === 'image'">
                <div class="em-bigpv" :class="{ empty: !draft.src }" :style="bigPvBox">
                  <PageGallery v-if="draft.look" :el="lookPreviewEl" editable fill />
                  <img v-else-if="draft.src" :src="safeUrl(draft.src)" class="em-bigpv-img" :style="bigPvImgStyle" alt="" />
                  <span v-else class="em-pv-empty">Belum ada foto</span>
                </div>
                <div class="em-row em-center">
                  <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Foto" : "Pilih dari Media" }}</button>
                  <button v-if="draft.src" type="button" class="em-tog" title="Hapus foto" @click="draft.src = ''"><UIcon name="i-lucide-x" /></button>
                </div>
                <div class="em-field-lbl">Bentuk / frame foto</div>
                <GalleryFramePicker v-model="draft.look" :photo="safeUrl(draft.src)" allow-none :none-frame="baseFrame" />
              </template>
              <template v-else-if="editingType === 'button'">
                <input v-model="draft.label" class="em-input" placeholder="Teks tombol" maxlength="40" />
                <input v-if="editIg" v-model="draft.url" type="text" class="em-input" placeholder="Username Instagram, mis. @namakamu" maxlength="60" />
                <input v-else-if="draft.action === 'link'" v-model="draft.url" type="url" class="em-input" placeholder="Link, mis. https://maps.app.goo.gl/…" />
                <input v-if="draft.action === 'wa'" v-model="draft.url" type="tel" class="em-input" placeholder="Nomor WhatsApp, mis. 0812xxxx" />
              </template>
            </template>
  
            <!-- MODE DESAINER -->
            <template v-else>
            <!-- TEKS -->
            <template v-if="editingType === 'text'">
              <TextToolSheet v-if="compactText" v-model:tool="tool" :draft="draft" :designer="designer" :locked="editLocked" :bound="!!editBound" @move="moveEl" />
              <template v-else>
              <textarea v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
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
  
            <!-- FOTO -->
            <template v-else-if="editingType === 'image'">
              <div class="em-bigpv" :class="{ empty: !draft.src }" :style="bigPvBox">
                <PageGallery v-if="draft.look" :el="lookPreviewEl" editable fill />
                <img v-else-if="draft.src" :src="safeUrl(draft.src)" class="em-bigpv-img" :style="bigPvImgStyle" alt="" />
                <span v-else class="em-pv-empty">Belum ada foto</span>
              </div>
              <div class="em-row em-center">
                <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Foto" : "Pilih dari Media" }}</button>
                <button v-if="draft.src" type="button" class="em-tog" title="Hapus foto" @click="draft.src = ''"><UIcon name="i-lucide-x" /></button>
              </div>
              <div class="em-field-lbl">Bentuk / frame foto</div>
              <GalleryFramePicker v-model="draft.look" :photo="safeUrl(draft.src)" allow-none :none-frame="baseFrame" />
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
            </template>
  
            <!-- TOMBOL -->
            <template v-else-if="editingType === 'button'">
              <input v-model="draft.label" class="em-input" placeholder="Teks tombol" maxlength="40" />
              <select v-if="!editIg" v-model="draft.action" class="em-select"><option v-for="a in BTN_ACTIONS" :key="a.value" :value="a.value">{{ a.label }}</option></select>
              <input v-if="editIg" v-model="draft.url" type="text" class="em-input" placeholder="Username Instagram, mis. @namakamu" maxlength="60" />
              <input v-else-if="draft.action === 'link'" v-model="draft.url" type="url" class="em-input" placeholder="https://maps.app.goo.gl/…" />
              <input v-if="draft.action === 'wa'" v-model="draft.url" type="tel" class="em-input" placeholder="Nomor WhatsApp, mis. 0812xxxx" />
              <div class="em-row">
                <label class="em-lbl">Warna tombol <ColorField v-model="draft.bg" default-value="#b76b78" /></label>
                <label class="em-lbl em-right">Warna teks <ColorField v-model="draft.color" default-value="#000000" /></label>
              </div>
              <div class="em-row">
                <FontField v-model="draft.font" :preview-text="draft.label" :size="Number(draft.size) || 18" :color="draft.color" />
                <label class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="10" max="30" class="em-num" /></label>
              </div>
            </template>
  
            <!-- DEKORASI -->
            <template v-else>
              <div class="em-row">
                <button type="button" class="em-media" @click="pickMedia('src')"><UIcon name="i-lucide-images" /> {{ draft.src ? "Ganti Gambar" : "Pilih dari Media" }}</button>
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
            </template>
  
            <!-- ANIMASI MASUK + URUTAN (semua elemen) -->
            <div v-if="!compactText" class="em-sep" />
            <div v-if="!compactText" class="em-anim">
              <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Gerakan saat muncul</div>
              <p class="em-sub">Efek saat bagian ini muncul di undangan.</p>
              <label class="em-field">
                <span class="em-field-lbl">Jenis gerakan</span>
                <select v-model="draft.anim" class="em-select"><option v-for="a in ENTRANCES" :key="a.value" :value="a.value">{{ a.label }}</option></select>
              </label>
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
              <div class="em-preview">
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
            </div>
            <div v-if="editingType !== 'layer' && !compactText" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </template>
  
            <!-- ANIMASI (animate.css) untuk mode user & RSVP -->
            <template v-if="!compactText && (editingType === 'rsvp' || isBoxType || !designer)">
              <div class="em-sep" />
              <div class="em-anim">
                <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Gerakan saat muncul</div>
                <p class="em-sub">{{ editingType === 'gallery-slot' ? 'Animasi foto galeri: foto muncul bergantian dengan efek ini (berlaku untuk semua foto di galeri).' : 'Efek saat bagian ini muncul di undangan. Sudah terisi animasi bawaan tema, boleh dibiarkan.' }}</p>
                <label class="em-field">
                  <span class="em-field-lbl">Jenis gerakan</span>
                  <select v-model="draft.anim" class="em-select"><option v-for="a in ENTRANCES" :key="a.value" :value="a.value">{{ a.label }}</option></select>
                </label>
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
                <div class="em-preview">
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
              </div>
            </template>

            <!-- PENGATURAN LANJUTAN GALERI (tertutup secara default) -->
            <template v-if="editingType === 'gallery-slot' || (editingType === 'gallery' && !gFree)">
              <div class="em-sep" />
              <button type="button" class="em-adv" :aria-expanded="advOpen" @click="advOpen = !advOpen">
                <UIcon name="i-lucide-sliders-horizontal" /><span>Pengaturan lanjutan</span><UIcon name="i-lucide-chevron-down" class="em-adv-chev" :class="{ open: advOpen }" />
              </button>
              <div v-if="advOpen" class="em-adv-body">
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
          <div class="em-foot">
            <button v-if="editingType !== 'gallery-slot'" type="button" class="em-del" :class="{ danger: !designer }" @click="del">Hapus {{ ({ text: "teks", image: "foto", button: "tombol", layer: "dekorasi", rsvp: "RSVP", countdown: "hitung mundur", giftcard: "kartu gift", gallery: "galeri", map: "peta" })[editingType] || "elemen" }} ini</button>
            <button v-if="!designer || editingType === 'gallery-slot' || compactText" type="button" class="em-del" @click="modalOpen = false">Batal</button>
            <button type="button" class="em-save" @click="save">Simpan</button>
          </div>
        </template>
      </UModal>
    <MediaPicker v-model:open="pickerOpen" :multiple="pickerMulti" :max="pickerMax" @select="onPicked" @select-many="onPickedMany" />
  </div>
</template>

<style scoped>
.em-fontrow { flex-wrap: nowrap; }
.em-fontrow :deep(.ff) { width: 100%; }
.pem-root { display: contents; }
.em-lbl-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.em-reset { display: inline-flex; align-items: center; gap: 5px; border: 1px solid #fca5a5; background: #fff5f5; color: #b42318; border-radius: 999px; padding: 4px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer; }
.em-reset:hover { background: #fee2e2; }
.em-range { width: 90px; accent-color: #7ecec4; vertical-align: middle; }
.em-body { display: flex; flex-direction: column; gap: 14px; padding: 4px 2px; color: #1a2e45; }
.em-text { width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; font-size: 14px; line-height: 1.5; resize: vertical; color: #1a2e45; background: #fff; }
.em-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.em-tog { min-width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #cbd5e1; border-radius: 8px; color: #1a2e45; background: #fff; flex-shrink: 0; font-size: 13px; }
.em-tog.wide { flex: 1; padding: 0 10px; }
.em-tog.on { background: #7ecec4; border-color: #7ecec4; color: #1a2e45; }
.em-select { flex: 1; min-width: 0; height: 36px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 14px; background: #fff; color: #1a2e45; }
/* dropdown di kolom (em-body) jangan ikut flex:1 vertikal; penuh lebar, teks panjang dipotong rapi */
.em-body > .em-select { flex: none; width: 100%; max-width: 100%; text-overflow: ellipsis; }
@media (max-width: 640px) { .em-select, .em-input { font-size: 16px; } }
.em-input { width: 100%; height: 38px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 12px; font-size: 14px; background: #fff; color: #1a2e45; }
.em-media { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 14px; border-radius: 10px; background: #7ecec4; color: #1a2e45; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.em-bigpv { display: flex; align-items: center; justify-content: center; margin-bottom: 4px; }
.em-bigpv.empty { background: #f1f5f9; border-radius: 14px; }
.em-center { justify-content: center; }
.em-thumb { width: 44px; height: 44px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: repeating-conic-gradient(#eef0f3 0% 25%, #fff 0% 50%) 50% / 10px 10px; }
.em-hint { font-size: 12px; color: #64748b; margin: -6px 0 0; }
.em-demo { display: inline-flex; align-items: center; gap: 8px; }
.em-demo-box { display: inline-block; font-size: 12px; font-weight: 600; color: #fff; background: #b76b78; border-radius: 999px; padding: 6px 12px; }
.em-anim { display: flex; flex-direction: column; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.em-anim-title { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; color: #1a2e45; }
.em-sub { margin: -8px 0 0; font-size: 12px; color: #64748b; }
.em-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.em-field-lbl { font-size: 13px; font-weight: 600; color: #1a2e45; }
.em-field .em-select { flex: none; width: 100%; }
.em-anim-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.em-unit { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #64748b; }
.em-unit .em-num { flex: 1; min-width: 0; width: 100%; }
.em-note { font-size: 11px; line-height: 1.3; color: #64748b; }
.em-preview { display: flex; flex-direction: column; gap: 10px; padding-top: 10px; border-top: 1px dashed #cbd5e1; }
.em-preview-stage { min-height: 120px; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 12px; border-radius: 10px; background: #fff; border: 1px solid #e2e8f0; }
.em-preview-stage.dark { background: #475569; border-color: #475569; }
/* HP/tablet: gerakan langsung terlihat di halaman → kotak pratinjau di panel tidak perlu */
@media (max-width: 1023px) { .em-preview { display: none; } }
.em-pv { max-width: 100%; display: flex; justify-content: center; }
.em-pv-img { display: block; }
.em-crop { position: relative; margin: 0 auto; overflow: hidden; border-radius: 14px; background: #e2e8f0; border: 1px solid #e2e8f0; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.em-crop:active { cursor: grabbing; }
.em-crop img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
.em-crop-hint { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; background: rgba(15, 23, 42, .65); color: #fff; font-size: 11px; font-weight: 600; white-space: nowrap; pointer-events: none; }
.em-zoom { display: flex; align-items: center; justify-content: center; gap: 10px; }
.em-zoom-b { width: 34px; height: 34px; border-radius: 999px; border: 1.5px solid #cbd5e1; background: #fff; color: #1a2e45; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.em-zoom-b:disabled { opacity: .35; cursor: default; }
.em-zoom-v { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #1a2e45; min-width: 150px; justify-content: center; }
.em-crop-reset { align-self: center; }
.em-pv-gal { display: block; width: 84px; zoom: 1.7; pointer-events: none; }
.em-more { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px; border: 1.5px solid #7ecec4; border-radius: 12px; background: #e6f4f1; color: #0f766e; font-size: 13px; font-weight: 600; text-align: left; cursor: pointer; }
.em-more span { flex: 1; }
.em-more:disabled { opacity: .45; cursor: default; }
.em-pv-empty { font-size: 12px; color: #64748b; }
.em-pv-text { display: block; max-width: 100%; white-space: pre-wrap; word-break: break-word; line-height: 1.3; }
.em-pv-btn { display: inline-block; padding: 8px 18px; border-radius: 999px; font-weight: 600; max-width: 100%; word-break: break-word; }
.em-play { display: inline-flex; justify-content: center; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 10px; background: #7ecec4; color: #1a2e45; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.em-gs-top { display: flex; flex-direction: column; align-items: stretch; gap: 10px; }
.em-gs-thumb { width: 100%; aspect-ratio: 4 / 3; max-height: 280px; border-radius: 14px; overflow: hidden; background: #e2e8f0; color: #64748b; font-size: 12px; display: flex; align-items: center; justify-content: center; text-align: center; border: 1px solid #e2e8f0; }
.em-gs-thumb img { width: 100%; height: 100%; object-fit: cover; }
.em-gs-act { display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.em-gs-del { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #b91c1c; }
.em-slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.em-slot { position: relative; }
.em-slot-mv { position: absolute; left: 5px; bottom: 5px; display: inline-flex; gap: 4px; }
.em-slot-mv button { width: 26px; height: 26px; border-radius: 8px; background: rgba(255, 255, 255, .92); color: #1a2e45; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 1px 3px rgba(0, 0, 0, .3); }
.em-slot-mv button:disabled { opacity: .35; }
.em-pos { display: grid; grid-template-columns: repeat(3, 44px); gap: 8px; padding: 10px; border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; width: max-content; }
.em-pos-b { width: 44px; height: 44px; border-radius: 10px; border: 1.5px solid #cbd5e1; background: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: border-color .15s, background .15s; }
.em-pos-b span { width: 10px; height: 10px; border-radius: 999px; background: #94a3b8; }
.em-pos-b.on { border-color: #7ecec4; background: #7ecec4; }
.em-pos-b.on span { background: #1a2e45; }
.em-focus { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.em-focus .em-lbl { display: grid; grid-template-columns: 78px 1fr; align-items: center; gap: 10px; font-size: 13px; color: #475569; }
.em-range-w { width: 100%; min-width: 0; height: 22px; }
.em-gs-reset { align-self: flex-start; color: #0f766e; font-weight: 600; }
.em-slot-btn { width: 100%; aspect-ratio: 1; border: 1.5px dashed #94a3b8; border-radius: 12px; background: #f1f5f9; color: #64748b; font-size: 26px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.em-slot-btn img { width: 100%; height: 100%; object-fit: cover; }
.em-slot-x { position: absolute; top: 5px; right: 5px; width: 26px; height: 26px; border-radius: 999px; background: rgba(15, 23, 42, .75); color: #fff; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; }
.em-sep { height: 1px; background: #e2e8f0; }
.em-lbl { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.em-right { margin-left: auto; }
.em-color { width: 28px; height: 28px; padding: 0; border: 1px solid #cbd5e1; border-radius: 999px; background: none; cursor: pointer; }
.em-num { width: 72px; height: 34px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 8px; font-size: 14px; color: #1a2e45; background: #fff; }
.em-move { display: inline-flex; gap: 6px; }
.em-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; width: 100%; }
.em-del.danger { background: #fee2e2; color: #b42318; }
.em-del { height: 40px; padding: 0 16px; border-radius: 10px; background: #cbd5e1; color: #1a2e45; font-weight: 600; font-size: 14px; }
.em-save { height: 40px; padding: 0 20px; border-radius: 10px; background: #7ecec4; color: #1a2e45; font-weight: 700; font-size: 14px; }
/* ── galeri: ramah sentuh (HP) & pengaturan lanjutan ── */
.em-adv { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 48px; padding: 0 14px; border: 1.5px solid #cbd5e1; border-radius: 12px; background: #fff; color: #1a2e45; font-size: 14px; font-weight: 600; cursor: pointer; }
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
</style>
