<script setup>
// components/editor/PageElementEditModal.vue
// Modal edit elemen yang SAMA dengan editor "Tambah Halaman" (PageEditor): teks (font, ukuran, warna, bold, italic, rata, jarak/posisi),
// foto (bentuk, ukuran, bingkai), tombol, RSVP, countdown, kartu gift, galeri, peta + ANIMASI (animate.css).
// Dipakai di modal Tema 1 (tap to open). Bekerja langsung pada objek `page` (halaman polos dari template).
import { ref, reactive, computed, watch, nextTick } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import MapPicker from "~/components/editor/MapPicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import {
  PAGE_FONTS, IMAGE_SHAPES, ENTRANCES, LOOPS, BTN_ACTIONS, COUNTDOWN_ZONES, GIFT_STYLES, GALLERY_PRESETS, GALLERY_FRAMES, galleryCount, safeUrl, igUser, tokenKey, hasToken, parseLatLng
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
  src: "", shape: "oval", w: 190, h: 250, frame: "ornate", frameUrl: "",
  label: "", action: "next", url: "", bg: "#96483e",
  lh: "left", lv: "top", x: 0, y: 0, lw: 50, rot: 0, flip: false, front: true, loop: "",
  doneText: "", showWishes: true, rsvpDisplay: "form", rsvpOpenLabel: "",
  cdTarget: "", cdTz: "WIB",
  look: "", gPreset: "mosaic6", gFrame: "round", gFrameOrig: "round", gFrames: [], gPhotos: [], gSlot: 0, gSlotSrc: "", gSlotFrame: "round", gApplyAll: false,
  gcBank: "", gcNumber: "", gcHolder: "", gcLogo: "", gcStyle: "silver", gcCopy: true,
  mapName: "", mapAddress: "", mapCoords: "", mapZoom: 16, mapH: 230, mapCaption: true, mapLink: true, mapLinkLabel: "Petunjuk Arah",
  anim: "", delay: 0, dur: 1
});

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
    Object.assign(draft, { gPreset: el.preset || "mosaic6", gFrame: el.frame || "round", gFrameOrig: el.frame || "round", gFrames: [...(el.frames || [])], gPhotos: [...(el.photos || [])] });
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
      font: el.font, size: el.size, color: el.color, bold: !!el.bold, italic: !!el.italic, align: el.align || "center"
    });
  }
  modalOpen.value = true;
}
const onAdd = (fn) => { const id = fn(current.value); if (id) openEdit(id); };

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Number(v) || d));
function save() {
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
      const n = galleryCount(el.preset);
      const photos = Array.from({ length: n }, (_, i) => String(el.photos?.[i] || ""));
      photos[draft.gSlot] = goodUrl(draft.gSlotSrc);
      if (draft.gApplyAll) updateElement(current.value, editingId.value, { photos, frame: draft.gSlotFrame, frames: [], ...animPatch });
      else {
        const frames = Array.from({ length: n }, (_, i) => el.frames?.[i] || "");
        frames[draft.gSlot] = draft.gSlotFrame === (el.frame || "round") ? "" : draft.gSlotFrame;
        updateElement(current.value, editingId.value, { photos, frames, ...animPatch });
      }
    }
    modalOpen.value = false;
    return;
  }
  if (t === "gallery") {
    const n = galleryCount(draft.gPreset);
    const photos = Array.from({ length: n }, (_, i) => goodUrl(draft.gPhotos?.[i]));
    // pilih bentuk di sini = berlaku untuk semua foto (bentuk khusus per foto direset); kalau bentuk tidak diubah, pilihan per foto dipertahankan
    const frames = draft.gFrame !== draft.gFrameOrig ? [] : (draft.gFrames || []).slice(0, n);
    const patch = { preset: draft.gPreset, frame: draft.gFrame, frames, photos, ...animPatch };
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
      const style = { font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align };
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
    patch = { text: draft.text, font: draft.font, size: clamp(draft.size, 8, 120, 16), color: draft.color, bold: draft.bold, italic: draft.italic, align: draft.align, ...common };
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
const galleryPresetOptions = computed(() => GALLERY_PRESETS.filter((g) => !g.hidden));
// Klik satu foto di galeri → modal khusus: ganti foto + pilih bentuk (bisa untuk foto ini saja atau semua foto)
function openSlotEdit({ id, slot }) {
  const el = page.value?.elements.find((e) => e.id === id);
  if (!el) return;
  editingId.value = id;
  editingType.value = "gallery-slot";
  editBound.value = ""; editLocked.value = false; editBindImg.value = ""; editBindUrl.value = ""; editIg.value = false;
  Object.assign(draft, { gSlot: slot, gSlotSrc: el.photos?.[slot] || "", gSlotFrame: el.frames?.[slot] || el.frame || "round", gApplyAll: false, anim: el.anim || "", delay: el.delay || 0, dur: el.dur || 1 });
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
const gSlots = computed(() => Array.from({ length: galleryCount(draft.gPreset) }, (_, i) => i));
function pickSlot(i) { draft.gSlot = i; pickMedia("gslot"); }
function clearSlot(i) { const a = [...(draft.gPhotos || [])]; a[i] = ""; draft.gPhotos = a; }
const previewBoxLabel = computed(() => (editingType.value === "countdown" ? "00 Hari • 00 Jam • 00 Menit" : (editingType.value === "gallery" || editingType.value === "gallery-slot") ? "Galeri foto" : editingType.value === "map" ? "Peta lokasi" : draft.gcBank || "Kartu Gift"));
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
  fontWeight: draft.bold ? 700 : 400, fontStyle: draft.italic ? "italic" : "normal", textAlign: draft.align || "center"
}));
const previewBtnStyle = computed(() => ({
  fontFamily: draft.font || undefined, fontSize: Math.min(Number(draft.size) || 14, 20) + "px", color: draft.color || "#fff", background: draft.bg || "#96483e"
}));

const aligns = [
  { v: "left", icon: "i-lucide-align-left" },
  { v: "center", icon: "i-lucide-align-center" },
  { v: "right", icon: "i-lucide-align-right" }
];
const modalTitle = computed(() => ({ text: "Edit Teks", image: "Ganti Foto", button: "Edit Tombol", layer: "Edit Dekorasi", rsvp: "Pengaturan RSVP", countdown: "Atur Countdown", giftcard: "Edit Kartu Gift", gallery: "Edit Galeri", map: "Atur Lokasi Peta", "gallery-slot": "Edit Foto Galeri" }[editingType.value]));
const modalUi = {
  overlay: "z-[100010]",
  content: "z-[100011] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};


defineExpose({ openEdit, openSlotEdit });
</script>

<template>
  <div class="pem-root">
      <!-- MODAL EDIT ELEMEN -->
      <UModal v-model:open="modalOpen" :title="modalTitle" :ui="modalUi">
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
                  <label class="em-lbl">Warna tombol <input v-model="draft.bg" type="color" class="em-color" /></label>
                  <label class="em-lbl em-right">Warna teks <input v-model="draft.color" type="color" class="em-color" /></label>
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
                <label class="em-lbl">Warna kotak <input v-model="draft.bg" type="color" class="em-color" /></label>
                <label class="em-lbl em-right">Warna teks <input v-model="draft.color" type="color" class="em-color" /></label>
              </div>
              <div class="em-row">
                <select v-model="draft.font" class="em-select"><option v-for="f in PAGE_FONTS" :key="f.value" :value="f.value">{{ f.label }}</option></select>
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
  
            <!-- GALERI: EDIT SATU FOTO (klik foto di kanvas) -->
            <template v-else-if="editingType === 'gallery-slot'">
              <div class="em-gs-top">
                <div class="em-gs-thumb">
                  <img v-if="draft.gSlotSrc" :src="safeUrl(draft.gSlotSrc)" alt="" />
                  <span v-else>Belum ada foto</span>
                </div>
                <div class="em-gs-act">
                  <button type="button" class="em-media" @click="pickMedia('gslotone')"><UIcon name="i-lucide-images" /> {{ draft.gSlotSrc ? "Ganti Foto" : "Pilih Foto dari Media" }}</button>
                  <button v-if="draft.gSlotSrc" type="button" class="em-gs-del" @click="draft.gSlotSrc = ''"><UIcon name="i-lucide-trash-2" /> Hapus foto</button>
                </div>
              </div>
              <div class="em-field-lbl">Bentuk foto</div>
              <GalleryFramePicker v-model="draft.gSlotFrame" :photo="safeUrl(draft.gSlotSrc)" />
              <label class="em-lbl"><input v-model="draft.gApplyAll" type="checkbox" /> Pakai bentuk ini untuk semua foto di galeri</label>
            </template>
  
            <!-- GALERI (user & desainer): susunan kolom, bentuk semua foto -->
            <template v-else-if="editingType === 'gallery'">
              <label class="em-field">
                <span class="em-field-lbl">Susunan kolom</span>
                <select v-model="draft.gPreset" class="em-select"><option v-for="g in galleryPresetOptions" :key="g.value" :value="g.value">{{ g.label }}</option></select>
              </label>
              <div class="em-field-lbl">Bentuk semua foto</div>
              <GalleryFramePicker v-model="draft.gFrame" :photo="safeUrl(draft.gPhotos.find(Boolean) || '')" />
              <p class="em-hint">Tip: klik langsung satu foto di galeri untuk mengganti foto atau bentuknya satu per satu. Memilih bentuk di sini berlaku untuk semua foto.</p>
              <div class="em-slots">
                <div v-for="i in gSlots" :key="i" class="em-slot">
                  <button type="button" class="em-slot-btn" :aria-label="`Foto ${i + 1}`" @click="pickSlot(i)">
                    <img v-if="draft.gPhotos[i]" :src="safeUrl(draft.gPhotos[i])" alt="" />
                    <span v-else>+</span>
                  </button>
                  <button v-if="draft.gPhotos[i]" type="button" class="em-slot-x" title="Hapus foto" @click="clearSlot(i)"><UIcon name="i-lucide-x" /></button>
                </div>
              </div>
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
                <label class="em-lbl">Warna teks <input v-model="draft.color" type="color" class="em-color" /></label>
                <label class="em-lbl em-right">Warna tombol <input v-model="draft.bg" type="color" class="em-color" /></label>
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
                <p v-if="editLocked" class="em-hint">Isi teks ini gabungan beberapa data (mis. nama &amp; tanggal), ubah isinya lewat form Data undangan. Tampilan (font, ukuran, warna, rata) tetap bisa diatur di bawah.</p>
                <textarea v-else v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
                <p v-if="editBound" class="em-hint">Perubahan ini ikut memperbarui data undangan.</p>
                <div class="em-row">
                  <button type="button" class="em-tog" :class="{ on: draft.italic }" style="font-style: italic" aria-label="Miring" @click="draft.italic = !draft.italic">I</button>
                  <button type="button" class="em-tog" :class="{ on: draft.bold }" style="font-weight: 700" aria-label="Tebal" @click="draft.bold = !draft.bold">B</button>
                  <button v-for="a in aligns" :key="a.v" type="button" class="em-tog" :class="{ on: draft.align === a.v }" @click="draft.align = a.v"><UIcon :name="a.icon" /></button>
                  <select v-model="draft.font" class="em-select"><option v-for="f in PAGE_FONTS" :key="f.value" :value="f.value">{{ f.label }}</option></select>
                </div>
                <div class="em-row">
                  <label class="em-lbl">Warna Text <input v-model="draft.color" type="color" class="em-color" /></label>
                  <label class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="8" max="120" class="em-num" /> px</label>
                </div>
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
              <textarea v-model="draft.text" class="em-text" rows="5" placeholder="Ketik teks…" />
              <div class="em-row">
                <button type="button" class="em-tog" :class="{ on: draft.italic }" style="font-style: italic" @click="draft.italic = !draft.italic">I</button>
                <button type="button" class="em-tog" :class="{ on: draft.bold }" style="font-weight: 700" @click="draft.bold = !draft.bold">B</button>
                <button v-for="a in aligns" :key="a.v" type="button" class="em-tog" :class="{ on: draft.align === a.v }" @click="draft.align = a.v"><UIcon :name="a.icon" /></button>
                <select v-model="draft.font" class="em-select"><option v-for="f in PAGE_FONTS" :key="f.value" :value="f.value">{{ f.label }}</option></select>
              </div>
              <div class="em-row">
                <label class="em-lbl">Warna Text <input v-model="draft.color" type="color" class="em-color" /></label>
                <label class="em-lbl em-right">Ukuran <input v-model.number="draft.size" type="number" min="8" max="120" class="em-num" /> px</label>
              </div>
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
                <label class="em-lbl">Warna tombol <input v-model="draft.bg" type="color" class="em-color" /></label>
                <label class="em-lbl em-right">Warna teks <input v-model="draft.color" type="color" class="em-color" /></label>
              </div>
              <div class="em-row">
                <select v-model="draft.font" class="em-select"><option v-for="f in PAGE_FONTS" :key="f.value" :value="f.value">{{ f.label }}</option></select>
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
            <div class="em-sep" />
            <div class="em-anim">
              <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Animasi Masuk</div>
              <p class="em-sub">Efek saat bagian ini muncul di undangan.</p>
              <label class="em-field">
                <span class="em-field-lbl">Jenis animasi</span>
                <select v-model="draft.anim" class="em-select"><option v-for="a in ENTRANCES" :key="a.value" :value="a.value">{{ a.label }}</option></select>
              </label>
              <div class="em-anim-grid">
                <label class="em-field">
                  <span class="em-field-lbl">Mulai setelah</span>
                  <span class="em-unit"><input v-model.number="draft.delay" type="number" min="0" max="10" step="0.1" class="em-num" /><span>detik</span></span>
                  <small class="em-note">Jeda sebelum animasi mulai</small>
                </label>
                <label class="em-field">
                  <span class="em-field-lbl">Lama animasi</span>
                  <span class="em-unit"><input v-model.number="draft.dur" type="number" min="0.2" max="5" step="0.1" class="em-num" /><span>detik</span></span>
                  <small class="em-note">Makin besar, makin pelan</small>
                </label>
              </div>
              <div class="em-preview">
                <div class="em-preview-stage" :class="{ dark: previewDark }">
                  <div :key="demoKey" class="em-pv" :class="demoCls" :style="{ '--animate-duration': (draft.dur || 1) + 's' }">
                    <img v-if="isImgType && previewImgSrc" :src="previewImgSrc" class="em-pv-img" :style="previewImgStyle" alt="" />
                    <span v-else-if="isImgType" class="em-pv-empty">Belum ada foto</span>
                    <span v-else-if="isBoxType" class="em-pv-btn" style="background:#475569;color:#fff;font-size:13px">{{ previewBoxLabel }}</span>
                    <span v-else-if="isBtnType" class="em-pv-btn" :style="previewBtnStyle">{{ draft.label || "Tombol" }}</span>
                    <span v-else class="em-pv-text" :style="previewTextStyle">{{ draft.text || "Contoh teks" }}</span>
                  </div>
                </div>
                <button type="button" class="em-play" @click="demoKey++"><UIcon name="i-lucide-play" /> Lihat animasi</button>
              </div>
            </div>
            <div v-if="editingType !== 'layer'" class="em-row">
              <label class="em-lbl">Jarak atas <input v-model.number="draft.mt" type="number" min="0" max="300" class="em-num" /> px</label>
              <span class="em-right em-move">
                <button type="button" class="em-tog" title="Naikkan" @click="moveEl(-1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="em-tog" title="Turunkan" @click="moveEl(1)"><UIcon name="i-lucide-arrow-down" /></button>
              </span>
            </div>
            </template>
  
            <!-- ANIMASI (animate.css) untuk mode user & RSVP -->
            <template v-if="editingType === 'rsvp' || isBoxType || !designer">
              <div class="em-sep" />
              <div class="em-anim">
                <div class="em-anim-title"><UIcon name="i-lucide-sparkles" /> Animasi Masuk</div>
                <p class="em-sub">{{ editingType === 'gallery-slot' ? 'Animasi foto galeri: foto muncul bergantian dengan efek ini (berlaku untuk semua foto di galeri).' : 'Efek saat bagian ini muncul di undangan. Sudah terisi animasi bawaan tema, boleh dibiarkan.' }}</p>
                <label class="em-field">
                  <span class="em-field-lbl">Jenis animasi</span>
                  <select v-model="draft.anim" class="em-select"><option v-for="a in ENTRANCES" :key="a.value" :value="a.value">{{ a.label }}</option></select>
                </label>
                <div class="em-anim-grid">
                  <label class="em-field">
                    <span class="em-field-lbl">Mulai setelah</span>
                    <span class="em-unit"><input v-model.number="draft.delay" type="number" min="0" max="10" step="0.1" class="em-num" /><span>detik</span></span>
                    <small class="em-note">Jeda sebelum animasi mulai</small>
                  </label>
                  <label class="em-field">
                    <span class="em-field-lbl">Lama animasi</span>
                    <span class="em-unit"><input v-model.number="draft.dur" type="number" min="0.2" max="5" step="0.1" class="em-num" /><span>detik</span></span>
                    <small class="em-note">Makin besar, makin pelan</small>
                  </label>
                </div>
                <div class="em-preview">
                  <div class="em-preview-stage" :class="{ dark: previewDark }">
                    <div :key="demoKey" class="em-pv" :class="demoCls" :style="{ '--animate-duration': (draft.dur || 1) + 's' }">
                      <img v-if="isImgType && previewImgSrc" :src="previewImgSrc" class="em-pv-img" :style="previewImgStyle" alt="" />
                      <span v-else-if="isImgType" class="em-pv-empty">Belum ada foto</span>
                      <span v-else-if="isBoxType" class="em-pv-btn" style="background:#475569;color:#fff;font-size:13px">{{ previewBoxLabel }}</span>
                    <span v-else-if="isBtnType" class="em-pv-btn" :style="previewBtnStyle">{{ draft.label || "Tombol" }}</span>
                      <span v-else class="em-pv-text" :style="previewTextStyle">{{ draft.text || "Contoh teks" }}</span>
                    </div>
                  </div>
                  <button type="button" class="em-play" @click="demoKey++"><UIcon name="i-lucide-play" /> Lihat animasi</button>
                </div>
              </div>
            </template>
          </div>
        </template>
        <template #footer>
          <div class="em-foot">
            <button v-if="editingType !== 'gallery-slot'" type="button" class="em-del" :class="{ danger: !designer }" @click="del">{{ designer ? "Delete Element" : "Hapus" }}</button>
            <button v-if="!designer || editingType === 'gallery-slot'" type="button" class="em-del" @click="modalOpen = false">Batal</button>
            <button type="button" class="em-save" @click="save">Simpan</button>
          </div>
        </template>
      </UModal>
    <MediaPicker v-model:open="pickerOpen" @select="onPicked" />
  </div>
</template>

<style scoped>
.pem-root { display: contents; }
.em-range { width: 90px; accent-color: #0d9488; vertical-align: middle; }
.em-body { display: flex; flex-direction: column; gap: 14px; padding: 4px 2px; color: #1a2e45; }
.em-text { width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; font-size: 14px; line-height: 1.5; resize: vertical; color: #1a2e45; background: #fff; }
.em-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.em-tog { min-width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #cbd5e1; border-radius: 8px; color: #1a2e45; background: #fff; flex-shrink: 0; font-size: 13px; }
.em-tog.wide { flex: 1; padding: 0 10px; }
.em-tog.on { background: #0d9488; border-color: #0d9488; color: #fff; }
.em-select { flex: 1; min-width: 0; height: 36px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 14px; background: #fff; color: #1a2e45; }
/* dropdown di kolom (em-body) jangan ikut flex:1 vertikal; penuh lebar, teks panjang dipotong rapi */
.em-body > .em-select { flex: none; width: 100%; max-width: 100%; text-overflow: ellipsis; }
@media (max-width: 640px) { .em-select, .em-input { font-size: 16px; } }
.em-input { width: 100%; height: 38px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 12px; font-size: 14px; background: #fff; color: #1a2e45; }
.em-media { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 14px; border-radius: 10px; background: #0d9488; color: #fff; font-size: 13px; font-weight: 600; flex-shrink: 0; }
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
.em-pv { max-width: 100%; display: flex; justify-content: center; }
.em-pv-img { display: block; }
.em-pv-empty { font-size: 12px; color: #64748b; }
.em-pv-text { display: block; max-width: 100%; white-space: pre-wrap; word-break: break-word; line-height: 1.3; }
.em-pv-btn { display: inline-block; padding: 8px 18px; border-radius: 999px; font-weight: 600; max-width: 100%; word-break: break-word; }
.em-play { display: inline-flex; justify-content: center; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 10px; background: #0d9488; color: #fff; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.em-gs-top { display: flex; align-items: center; gap: 14px; }
.em-gs-thumb { width: 96px; height: 96px; flex-shrink: 0; border-radius: 12px; overflow: hidden; background: #e2e8f0; color: #64748b; font-size: 11px; display: flex; align-items: center; justify-content: center; text-align: center; }
.em-gs-thumb img { width: 100%; height: 100%; object-fit: cover; }
.em-gs-act { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.em-gs-del { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #b91c1c; }
.em-slots { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.em-slot { position: relative; }
.em-slot-btn { width: 100%; aspect-ratio: 1; border: 1px dashed #94a3b8; border-radius: 10px; background: #f1f5f9; color: #64748b; font-size: 22px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.em-slot-btn img { width: 100%; height: 100%; object-fit: cover; }
.em-slot-x { position: absolute; top: 3px; right: 3px; width: 22px; height: 22px; border-radius: 999px; background: rgba(15, 23, 42, .75); color: #fff; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; }
.em-sep { height: 1px; background: #e2e8f0; }
.em-lbl { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.em-right { margin-left: auto; }
.em-color { width: 28px; height: 28px; padding: 0; border: 1px solid #cbd5e1; border-radius: 999px; background: none; cursor: pointer; }
.em-num { width: 72px; height: 34px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 8px; font-size: 14px; color: #1a2e45; background: #fff; }
.em-move { display: inline-flex; gap: 6px; }
.em-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; width: 100%; }
.em-del.danger { background: #fee2e2; color: #b42318; }
.em-del { height: 40px; padding: 0 16px; border-radius: 10px; background: #cbd5e1; color: #1a2e45; font-weight: 600; font-size: 14px; }
.em-save { height: 40px; padding: 0 20px; border-radius: 10px; background: #0d9488; color: #fff; font-weight: 700; font-size: 14px; }
</style>
