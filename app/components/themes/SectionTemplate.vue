<script setup>
// components/themes/SectionTemplate.vue
// Isi modal Tema 1 (tap to open): SELALU dirender dari TEMPLATE editor "Tambah Halaman" — polos, tanpa desain, animasi tetap jalan.
// Belum pilih template (layout bawaan lama) → otomatis memakai template bawaan section (lihat section-templates.js),
// jadi tidak ada lagi isi modal yang hanya bisa diedit teksnya saja.
// Halaman tersimpan di store.sectionContents[section].tpl.page (ikut simpan otomatis).
// Mode editor: klik elemen APA PUN (teks, foto, tombol, RSVP, countdown, gift, galeri, peta) → modal edit yang sama
// dengan editor "Tambah Halaman" (font, ukuran, warna, bold, italic, posisi/jarak, animasi, dst).
// Tampilan tamu: kalau halaman belum pernah tersimpan, dibuat sementara dari template bawaan + data undangan (tidak menulis ke store).
import {
  ref,
  reactive,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  provide,
} from "vue";
import { useElementSize, useElementVisibility } from "@vueuse/core";
import { useUndanganStore } from "~/stores/useUndanganStore";
import {
  PAGE_STAGE,
  PAGE_FONT_URL,
  galleryN,
  galleryCount,
  galleryFreeRects,
  freeNextRect,
  gridToFree,
  galleryRatio,
  safeUrl,
  GALLERY_MAX,
  newElId,
  newTextElement,
  newImageElement,
  newButtonElement,
  newMapElement,
  newCountdownElement,
  newRsvpElement,
  newBoxElement,
  giftKindElements,
} from "~/utils/page-defaults";
import { giftBlockElements } from "~/utils/page-layouts";
import { isCurved } from "~/utils/text-fx";
import {
  templatesFor,
  plainPage,
  effectiveLayout,
  quoteElements,
  hasQuoteElements,
} from "~/utils/section-templates";
import ModalHeadBar from "~/components/editor/ModalHeadBar.vue";
import PageStage from "~/components/themes/PageStage.vue";
import { holdSpace } from "~/utils/hold-space";
import InlineTextOverlay from "~/components/editor/InlineTextOverlay.vue";
import ElementToolOverlay from "~/components/editor/ElementToolOverlay.vue";
import GalleryToolOverlay from "~/components/editor/GalleryToolOverlay.vue";
import ElementHandles from "~/components/editor/ElementHandles.vue";
import { registerAdder, unregisterAdder } from "~/composables/useSectionAdd";
import { useSheetTop } from "~/composables/useSheetTop";
import PageElementEditModal from "~/components/editor/PageElementEditModal.vue";

const props = defineProps({
  section: { type: String, required: true },
  editable: { type: Boolean, default: false },
  hideReset: { type: Boolean, default: false },
  showHead: { type: Boolean, default: false },
}); // showHead: tampilkan bar judul modal (ketuk → edit judul & warna header) di atas halaman
const emit = defineEmits(["action", "bg", "layout"]); // tombol "next" (mis. Buka Undangan di cover) diteruskan ke induk
useHead({ link: [{ rel: "stylesheet", href: PAGE_FONT_URL }] });

const store = useUndanganStore();
const node = computed(() => store.sectionContents?.[props.section] || null);
const layoutKey = computed(() =>
  effectiveLayout(props.section, node.value?.layout),
);
const stored = computed(() => {
  const t = node.value?.tpl;
  return t?.page && t.key === layoutKey.value ? t.page : null;
});

function build(key) {
  const t = templatesFor(props.section).find((x) => x.key === key);
  return t
    ? plainPage(
        t,
        props.section,
        store.undangan,
        node.value,
        props.section === "mempelai" ? quoteElements(store) : null,
      )
    : null;
}

// Mode editor: pastikan halaman template tersimpan di store (supaya semua perubahan elemen ikut tersimpan)
function ensure() {
  if (!props.editable || !store.sectionContents || stored.value) return;
  const key = layoutKey.value;
  const pg = build(key);
  if (!pg) return;
  if (!store.sectionContents[props.section])
    store.sectionContents[props.section] = {};
  const n = store.sectionContents[props.section];
  n.tpl = { key, page: pg };
  n.layout = key;
}
watch([() => props.editable, layoutKey, stored], ensure, { immediate: true });

// Galeri lama menyimpan foto contoh (/assets/invitations/gallery*) seolah foto asli → kosongkan (atau pakai foto unggahan sendiri),
// supaya slot galeri tampil kosong dengan tombol "+" seperti di editor Tema 2.
const SAMPLE_PHOTO = /^\/assets\/invitations\/gallery\d/;
function cleanSamples() {
  if (!props.editable || props.section !== "galeri" || !stored.value) return;
  const own = Array.isArray(store.undangan?.galeri)
    ? store.undangan.galeri
    : [];
  (stored.value.elements || [])
    .filter((e) => e.type === "gallery" && Array.isArray(e.photos))
    .forEach((e) => {
      if (!e.photos.some((p) => SAMPLE_PHOTO.test(String(p || "")))) return;
      e.photos = e.photos.map((p, i) =>
        SAMPLE_PHOTO.test(String(p || ""))
          ? (typeof own[i] === "string" && own[i].trim()) || ""
          : p,
      );
    });
}
watch([() => props.editable, stored], cleanSamples, { immediate: true });

// Sinkron dengan data foto galeri Tema 1 (store.undangan.galeri, dipakai bagian lain & form lama):
//  • foto yang diisi/diganti di elemen galeri ikut ditulis ke store.undangan.galeri;
//  • foto di store.undangan.galeri yang belum ada di elemen (slot kosong) dimasukkan ke elemen.
const galEl = () =>
  (stored.value?.elements || []).find((e) => e.type === "gallery") || null;
function pullGallery() {
  if (!props.editable || props.section !== "galeri") return;
  const e = galEl();
  const own = Array.isArray(store.undangan?.galeri)
    ? store.undangan.galeri
    : [];
  if (!e || !Array.isArray(e.photos)) return;
  if (
    !e.photos.some(
      (p, i) =>
        !String(p || "").trim() && typeof own[i] === "string" && own[i].trim(),
    )
  )
    return;
  e.photos = e.photos.map((p, i) =>
    String(p || "").trim()
      ? p
      : (typeof own[i] === "string" && own[i].trim()) || "",
  );
}
watch([() => props.editable, stored], pullGallery, { immediate: true });
watch(
  () =>
    props.editable && props.section === "galeri"
      ? (galEl()?.photos || []).join("|")
      : "",
  () => {
    const e = galEl();
    if (!e || !Array.isArray(e.photos) || !store.undangan) return;
    const next = e.photos.map((p) => (typeof p === "string" ? p : ""));
    const cur = Array.isArray(store.undangan.galeri)
      ? store.undangan.galeri
      : [];
    if (next.join("|") !== cur.join("|")) store.undangan.galeri = next;
  },
);

// Tampilan tamu tanpa halaman tersimpan → halaman sementara (dihitung ulang hanya bila data berubah)
const fallback = computed(() => (stored.value ? null : build(layoutKey.value)));
// Mempelai: quote/ayat sekarang elemen teks di halaman. Halaman lama yang belum punya (dan belum pernah diberi) → ditambahkan sekali di paling atas.
const needsQuotes = (pg) =>
  props.section === "mempelai" &&
  !!pg &&
  !node.value?.quoteSeeded &&
  !hasQuoteElements(pg);
function seedQuotes() {
  if (props.section !== "mempelai" || !props.editable || !stored.value) return;
  const n = store.sectionContents?.[props.section];
  if (!n || n.quoteSeeded) return;
  if (!hasQuoteElements(stored.value))
    stored.value.elements.unshift(...quoteElements(store));
  n.quoteSeeded = true; // sudah dibawa ke halaman; kalau user menghapusnya, tidak dimunculkan lagi
}
watch([() => props.editable, stored], seedQuotes, {
  immediate: true,
  flush: "post",
});
const page = computed(() => {
  const pg = stored.value || fallback.value;
  // tampilan tamu (tanpa menulis ke store): salinan dangkal dengan quote di paling atas
  if (!props.editable && stored.value && needsQuotes(pg))
    return { ...pg, elements: [...quoteElements(store), ...pg.elements] };
  return pg;
});

// ── Cover: halaman setinggi cover penuh + background cover tampil di belakangnya (saat mengedit), background bisa diganti dari bar edit ──
const isCover = props.section === "opening";
const stageH = isCover ? PAGE_STAGE.height : 1;
const coverBg = computed(() => {
  const b = store.sectionContents?.bgCustom || {};
  return {
    color: "transparent",
    image: (b.active && b.custom) || store.undangan?.fotoCouple || "",
    overlayColor: b.overlayColor,
    overlayAlpha: b.overlayAlpha,
    slideOn: b.slideOn,
    slides: b.slides || [],
    slideFx: b.slideFx,
    slideSec: b.slideSec,
  };
});
// Halaman yang digambar: untuk cover di mode editor diberi background cover. (Tampilan tamu: background digambar Tema 1 sendiri.)
// Perubahan elemen tetap ke objek asli (`page`); ini hanya salinan dangkal untuk tampilan.
const viewPage = computed(() => {
  const p = page.value;
  if (!p || !isCover || !props.editable) return p;
  return { ...p, bg: { ...(p.bg || {}), ...coverBg.value } };
});
// tombol "Background" di bar atas editor (teks, foto, tombol, dst): tutup editor elemen lalu minta induk membuka modal Background
function openBgFromEditor() {
  tedit.value = null;
  oedit.value = null;
  gedit.value = null;
  arrange.value = null;
  sel.value = "";
  emit("bg");
}
provide("pageBgAction", isCover && props.editable ? openBgFromEditor : null);
// tombol "Layout" di bar atas editor (teks, foto, tombol, dst) — tetap ada di mode edit: tutup editor elemen lalu minta induk membuka modal Pilih Layout
function openLayoutFromEditor() {
  tedit.value = null;
  oedit.value = null;
  gedit.value = null;
  arrange.value = null;
  sel.value = "";
  emit("layout");
}
provide("pageLayoutAction", props.editable ? openLayoutFromEditor : null);

// Header modal (judul + warna per modal) ikut tampil di layar edit teks/foto/tombol/galeri (lihat ModalHeadBar). Cover & section tanpa modal = null.
const MODAL_TITLE = {
  galeri: ["judul", "Gallery"],
  mempelai: ["judulModal", "Profil Mempelai"],
  acara: ["judulModal", "Acara"],
  lovestory: ["judul", "Love Story"],
  rsvp: ["judul", "Konfirmasi Kehadiran"],
  gift: ["judul", "Amplop Digital"],
  dresscode: ["judul", "Dress Code"],
  maps: ["judul", "Lokasi Acara"],
  rundown: ["judul", "Rundown Acara"],
  contact: ["judul", "Informasi Kontak"],
};
const modalHead = computed(() => {
  const m = MODAL_TITLE[props.section];
  if (!m || !props.editable) return null;
  const n = store.sectionContents?.[props.section] || {};
  const ms = n.modalStyle || {};
  return {
    section: props.section,
    titleKey: m[0],
    def: m[1],
    title: n[m[0]] || m[1],
    bg: ms.head || store.customColors?.popup || "#1a2e45",
    color: ms.judul || "#ffffff",
    body: ms.bg || "#ffffff",
    page: viewPage.value,
    stageH,
    data: store.undangan,
  };
});
provide("pageModalHead", modalHead);

const box = ref(null);
const { width } = useElementSize(box);
const baseScale = computed(() =>
  width.value ? width.value / PAGE_STAGE.width : 1,
);
const measured = ref(0);
// panel edit elemen terbuka (HP): halaman mengecil utuh di atas panel (tidak terpotong)
const scale = computed(() => {
  const base = baseScale.value;
  if (
    !sheetOpen.value ||
    !sheetTop.value ||
    typeof window === "undefined" ||
    window.innerWidth >= 1024
  )
    return base;
  const avail = sheetTop.value - 72;
  if (avail < 140) return base;
  const H = Math.max(measured.value, PAGE_STAGE.height) || 1;
  return Math.max(0.3, Math.min(base, avail / H));
});
const wrapH = computed(() => Math.max(measured.value, 1) * scale.value);

const editor = ref(null);

// ── Reset layout (mode editor): tata letak, susunan & bentuk foto kembali ke bawaan template. ──
// Foto dan teks yang sudah diisi dibawa ke halaman baru (foto galeri menurut urutannya; teks/foto lain hanya bila jumlah elemennya sama).
// Setelah reset ada tombol "Urungkan" supaya kalau salah pencet bisa dikembalikan lagi.
const confirmReset = ref(false);
const undoSnap = ref("");
watch(layoutKey, () => {
  confirmReset.value = false;
  undoSnap.value = "";
});
const ofType = (pg, type) =>
  (pg?.elements || []).filter((e) => e.type === type);
function carryContent(oldPage, newPage) {
  const oldG = ofType(oldPage, "gallery");
  ofType(newPage, "gallery").forEach((g, gi) => {
    const mine = (oldG[gi]?.photos || []).filter(Boolean);
    if (mine.length) g.photos = (g.photos || []).map((p, i) => mine[i] || p);
  });
  const oldT = ofType(oldPage, "text");
  const newT = ofType(newPage, "text");
  if (oldT.length === newT.length)
    newT.forEach((e, i) => {
      if (typeof oldT[i].text === "string") e.text = oldT[i].text;
    });
  const oldI = ofType(oldPage, "image");
  const newI = ofType(newPage, "image");
  if (oldI.length === newI.length)
    newI.forEach((e, i) => {
      if (!e.bind && oldI[i].src) e.src = oldI[i].src;
    });
}
function doReset() {
  const n = store.sectionContents?.[props.section];
  const fresh = build(layoutKey.value);
  if (!n || !fresh) {
    confirmReset.value = false;
    return;
  }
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
const sheetOpen = computed(
  () =>
    !!props.editable &&
    !!editor.value?.modalOpen &&
    editor.value?.editingType !== "rsvp" &&
    editor.value?.editingType !== "gallery-slot" &&
    !arrange.value,
);
const sheetTop = useSheetTop(sheetOpen);
const modalOpen = computed(() => !!editor.value?.modalOpen);
const padTo = (a, n, v) =>
  Array.from({ length: n }, (_, i) => (a || [])[i] ?? v);
const elById = (id) => page.value?.elements?.find((e) => e.id === id);
function patchEl(id, patch) {
  const el = elById(id);
  if (el) Object.assign(el, patch);
}
const arrEl = computed(() => (arrange.value ? elById(arrange.value.id) : null));
// galeri bergrid → mode Bebas (letak tiap foto sama seperti sebelumnya)
function toFreeEl(el) {
  if (el.preset === "free") return el;
  const n = galleryCount(el.preset);
  patchEl(el.id, {
    preset: "free",
    photos: padTo(el.photos, n, ""),
    frames: padTo(el.frames, n, ""),
    focus: padTo(el.focus, n, ""),
    zoom: padTo(el.zoom, n, 0), fade: padTo(el.fade, n, 0), filters: padTo(el.filters, n, null), locks: padTo(el.locks, n, false), flips: padTo(el.flips, n, false), flipsV: padTo(el.flipsV, n, false),
    pos: gridToFree(el.preset),
  });
  return elById(el.id);
}
// tambah satu frame kosong; hasilnya nomor frame baru (-1 kalau sudah penuh)
function addFreeFrame(el0, anchor) {
  const el = toFreeEl(el0);
  if (!el) return -1;
  const n = (el.photos || []).length;
  if (n >= GALLERY_MAX) return -1;
  const rects = galleryFreeRects(el);
  patchEl(el.id, {
    photos: [...padTo(el.photos, n, ""), ""],
    frames: [...padTo(el.frames, n, ""), ""],
    focus: [...padTo(el.focus, n, ""), ""],
    zoom: [...padTo(el.zoom, n, 0), 0], fade: [...padTo(el.fade, n, 0), 0], filters: [...padTo(el.filters, n, null), null], locks: [...padTo(el.locks, n, false), false], flips: [...padTo(el.flips, n, false), false], flipsV: [...padTo(el.flipsV, n, false), false],
    pos: [...rects, freeNextRect(rects, anchor)],
  });
  return n;
}
function onSlot(ev) {
  if (!props.editable) return;
  if (isMobile() && elById(ev.id)) {
    // HP/tablet: ketuk foto galeri → overlay galeri (tanpa modal)
    tedit.value = null;
    oedit.value = null;
    sel.value = "";
    arrange.value = null;
    gedit.value = { id: ev.id, slot: ev.slot };
    return;
  }
  let el = elById(ev.id);
  if (!el) return;
  if (el.preset !== "free") {
    el = toFreeEl(el);
    if (!el) return;
  }
  const slotNo = ev.slot >= galleryN(el) ? addFreeFrame(el) : ev.slot; // bukan `sel`: akan menimpa ref `sel` di atas → cabang HP error "before initialization"
  if (slotNo < 0) return;
  const fresh = arrange.value?.id !== ev.id;
  if (!fresh) arrPush(); // sentuhan frame (mulai geser/ubah ukuran) → bisa diurungkan
  arrange.value = { id: ev.id, sel: slotNo };
  if (fresh || modalOpen.value)
    editor.value?.openSlotEdit({ id: ev.id, slot: slotNo }); // pertama kali: panel foto/bentuk/animasi langsung terbuka
}
// Teks diketik langsung di halaman (tanpa modal) ala Canva; elemen lain tetap lewat modal
const NON_TEXT = [
  "image",
  "countdown",
  "giftcard",
  "box",
  "map",
  "gallery",
  "rsvp",
  "button",
];
// Elemen non-teks di HP: ketuk 1× = terpilih (bisa digeser), "Edit" / ketuk lagi = modal edit
const SELECT_TYPES = [
  "image",
  "button",
  "map",
  "countdown",
  "giftcard",
  "gallery",
];
const SEL_NAMES = {
  image: "Foto",
  button: "Tombol",
  map: "Peta",
  countdown: "Hitung mundur",
  giftcard: "Kartu gift",
  box: "Kotak",
  gallery: "Galeri",
};
const sel = ref("");
const selEl = computed(() =>
  sel.value
    ? page.value?.elements?.find((e) => e.id === sel.value) || null
    : null,
);
const isMobile = () =>
  typeof window !== "undefined" && window.innerWidth < 1024;
const onAreaClick = (e) => {
  if (sel.value && !e.target.closest?.("[data-eid], .eh-root")) sel.value = "";
};
// Tombol, foto & peta di HP/tablet: dibuka di overlay yang gayanya sama dengan edit teks (halaman di atas, bar alat di bawah, langsung tersimpan).
// Desktop tetap memakai modal.
const gedit = ref(null); // { id, slot } galeri yang sedang dibuka di overlay
const gEl = computed(() =>
  gedit.value ? elById(gedit.value.id) || null : null,
);
const oedit = ref(null); // id tombol / foto yang sedang dibuka di overlay
const oEl = computed(() => (oedit.value ? elById(oedit.value) || null : null));
const OVERLAY_TYPES = [
  "image",
  "button",
  "countdown",
  "map",
  "rsvp",
  "giftcard",
  "box",
];
const ogift = ref(""); // bagian kartu gift yang diketuk ("gift:logo" | "gift:bank" | ...), diteruskan ke GiftEditOverlay
const isGiftPart = (el, part) =>
  el?.type === "giftcard" && String(part || "").startsWith("gift:");
function onEdit(id, part) {
  const el = elById(id);
  if (props.editable && el && !NON_TEXT.includes(el.type) && !isCurved(el)) {
    startText(id);
    return;
  }
  // foto, tombol, peta, countdown, RSVP, kartu gift: bar alat bawah (sama dengan editor lain) di HP/tablet; kotak di semua ukuran. Desktop tetap modal.
  const gp = isGiftPart(el, part) ? part : "";
  if (gp && !isMobile()) part = "";
  if (
    props.editable &&
    el &&
    (!part || gp) &&
    OVERLAY_TYPES.includes(el.type) &&
    (isMobile() || el.type === "box")
  ) {
    tedit.value = null;
    arrange.value = null;
    gedit.value = null;
    sel.value = "";
    ogift.value = gp;
    oedit.value = id;
    return;
  }
  if (props.editable && el && isMobile() && !part && el.type === "gallery") {
    // galeri di HP/tablet: overlay tanpa modal
    tedit.value = null;
    oedit.value = null;
    arrange.value = null;
    sel.value = "";
    gedit.value = { id, slot: 0 };
    return;
  }
  tedit.value = null;
  oedit.value = null;
  gedit.value = null;
  arrange.value = null;
  editor.value?.openEdit(id, part);
}
// tambah elemen (Teks / Foto / Tombol) langsung ke halaman ini — sama seperti di editor halaman
function addEl(make) {
  const pg = page.value;
  if (!pg?.elements) return;
  const el = make();
  pg.elements.push(el);
  nextTick(() => onEdit(el.id));
}
// "Tambah" di nav bawah editor (composables/useSectionAdd.js): hanya menambah ELEMEN ke halaman ini (tidak menambah halaman)
const boxVisible = useElementVisibility(box);
const MAKERS = {
  teks: () => newTextElement({ mt: 12 }),
  foto: () => newImageElement({ mt: 12, frame: "none", shape: "square" }),
  tombol: () => newButtonElement(),
  peta: () => newMapElement(),
  countdown: () => newCountdownElement(),
  rsvp: () => newRsvpElement(),
};
function addByKind(kind) {
  const pg = page.value;
  if (!props.editable || !pg?.elements) return false;
  if (kind === "rsvp") {
    // satu form RSVP per halaman → kalau sudah ada, langsung buka editornya
    const ex = pg.elements.find((e) => e.type === "rsvp");
    if (ex) {
      nextTick(() => onEdit(ex.id));
      return true;
    }
  }
  if (String(kind).startsWith("gift:")) {
    // Gift: "gift:bank" | "gift:ewallet" | "gift:qris" | "gift:blk:<nilai>" — elemen sama persis dengan editor Tema 2
    const gk = String(kind).slice(5);
    const els = gk.startsWith("blk:")
      ? giftBlockElements(gk.slice(4))
      : giftKindElements(gk);
    if (!els.length) return false;
    pg.elements.push(...els);
    const first = (
      els.find((e) => e.type !== "box" && e.type !== "button") || els[0]
    ).id; // buka editor elemen isi (bukan Kotak / tombol buka)
    nextTick(() => onEdit(first));
    return true;
  }
  if (kind === "kotak") {
    const el = newBoxElement({ span: 1 });
    pg.elements.push(el, newTextElement({ text: "Isi kotak", mt: 0 }));
    nextTick(() => onEdit(el.id));
    return true;
  }
  const make = MAKERS[kind];
  if (!make) return false;
  addEl(make);
  return true;
}
const adder = reactive({ visible: false, add: addByKind });
watch(
  [() => props.editable, boxVisible],
  () => {
    adder.visible = !!props.editable && !!boxVisible.value;
  },
  { immediate: true },
);
onMounted(() => registerAdder(adder));
onBeforeUnmount(() => unregisterAdder(adder));
const showAddNav = computed(() => false); // nav "Tambah" lama dipindah ke nav bawah editor
function onRects({ id, rects }) {
  patchEl(id, { pos: rects });
}
// crop foto langsung di frame (non-destruktif: fokus + zoom per foto)
function onCrop({ id, i, focus, zoom, start }) {
  if (start) return arrPush();
  const el = elById(id);
  if (!el) return;
  const n = galleryN(el),
    f = padTo(el.focus, n, ""),
    z = padTo(el.zoom, n, 0);
  f[i] = focus;
  z[i] = zoom;
  patchEl(id, { focus: f, zoom: z });
}
function onCropOpen({ id, slot }) {
  const el = elById(id);
  if (!el || !safeUrl(el.photos?.[slot])) return;
  arrange.value = { id, sel: slot, crop: true };
}
const arrPhoto = computed(() =>
  arrEl.value ? safeUrl(arrEl.value.photos?.[arrange.value.sel]) : "",
);
const arrCropZoom = computed(() =>
  Math.min(
    3,
    Math.max(1, Number(arrEl.value?.zoom?.[arrange.value?.sel]) || 1),
  ),
);
function arrCropSet(zoom) {
  const el = arrEl.value,
    i = arrange.value.sel;
  if (!el) return;
  const z = Math.min(3, Math.max(1, Number(zoom) || 1));
  onCrop({
    id: el.id,
    i,
    focus: String(el.focus?.[i] || ""),
    zoom: z > 1.001 ? Math.round(z * 100) / 100 : 0,
  });
}
function arrCropReset() {
  arrPush();
  const el = arrEl.value;
  if (el) onCrop({ id: el.id, i: arrange.value.sel, focus: "", zoom: 0 });
}
const arrRot = computed(() =>
  arrEl.value
    ? Number(galleryFreeRects(arrEl.value)[arrange.value.sel]?.rot) || 0
    : 0,
);
function arrStraighten() {
  const el = arrEl.value;
  if (!el) return;
  arrPush();
  patchEl(el.id, {
    pos: galleryFreeRects(el).map((r, k) =>
      k === arrange.value.sel ? { ...r, rot: 0 } : r,
    ),
  });
}
watch(
  () => arrange.value?.sel,
  () => {
    if (arrange.value?.crop) arrange.value = { ...arrange.value, crop: false };
  },
);
// riwayat (Urungkan)
const arrHist = ref([]);
const ARR_KEYS = ["photos", "frames", "focus", "zoom", "fade", "pos"];
const arrSnap = (el) =>
  JSON.stringify(
    Object.fromEntries(
      ARR_KEYS.map((k) => [
        k,
        k === "pos" ? galleryFreeRects(el) : el[k] || [],
      ]),
    ),
  );
function arrPush() {
  const el = arrEl.value;
  if (!el) return;
  const snap = arrSnap(el);
  if (arrHist.value.at(-1) !== snap)
    arrHist.value = [...arrHist.value.slice(-29), snap];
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
  arrange.value = {
    ...arrange.value,
    sel: Math.min(arrange.value.sel, data.photos.length - 1),
  };
}
watch(
  () => arrange.value?.id,
  () => {
    arrHist.value = [];
  },
);
const arrCanUndo = computed(
  () =>
    arrHist.value.length > 0 &&
    !!arrEl.value &&
    arrHist.value.some((h) => h !== arrSnap(arrEl.value)),
);
const arrN = computed(() => (arrEl.value ? galleryN(arrEl.value) : 0));
function arrAdd() {
  arrPush();
  const sel = addFreeFrame(arrEl.value, arrange.value.sel);
  if (sel >= 0) arrange.value = { ...arrange.value, sel };
}
function arrDup() {
  const el = arrEl.value,
    i = arrange.value.sel,
    n = galleryN(el);
  if (n >= GALLERY_MAX) return;
  arrPush();
  const rects = galleryFreeRects(el),
    src = rects[i];
  const copy = {
    x: Math.min(src.x + 5, 100 - src.w),
    y: src.y + 5,
    w: src.w,
    h: src.h,
    ...(typeof src.rot === "number" ? { rot: src.rot } : {}),
  };
  const add = (a, v) => [...padTo(a, n, v), padTo(a, n, v)[i]];
  patchEl(el.id, {
    photos: add(el.photos, ""),
    frames: add(el.frames, ""),
    focus: add(el.focus, ""),
    zoom: add(el.zoom, 0), fade: add(el.fade, 0), filters: add(el.filters, null), locks: add(el.locks, false), flips: add(el.flips, false), flipsV: add(el.flipsV, false),
    pos: [...rects, copy],
  });
  arrange.value = { ...arrange.value, sel: n };
}
// urutan = lapisan: nomor lebih besar tampil di atas
function arrOrder(d) {
  const el = arrEl.value,
    i = arrange.value.sel,
    n = galleryN(el),
    j = i + d;
  if (j < 0 || j >= n) return;
  arrPush();
  const sw = (a, v) => {
    const b = padTo(a, n, v);
    [b[i], b[j]] = [b[j], b[i]];
    return b;
  };
  patchEl(el.id, {
    photos: sw(el.photos, ""),
    frames: sw(el.frames, ""),
    focus: sw(el.focus, ""),
    zoom: sw(el.zoom, 0), fade: sw(el.fade, 0), filters: sw(el.filters, null), locks: sw(el.locks, false), flips: sw(el.flips, false), flipsV: sw(el.flipsV, false),
    pos: sw(galleryFreeRects(el), null),
  });
  arrange.value = { ...arrange.value, sel: j };
}
// rapikan: susun ulang semua frame jadi grid rata (2–3 kolom), urutan tetap
function arrTidy() {
  const el = arrEl.value,
    n = galleryN(el);
  arrPush();
  const cols = n <= 2 ? n : n === 4 ? 2 : 3,
    gap = 2,
    w = Math.round(((100 - gap * (cols - 1)) / cols) * 10) / 10;
  const pos = [];
  let y = 0;
  for (let r = 0; r * cols < n; r++) {
    let rowH = 0;
    const inRow = Math.min(cols, n - r * cols);
    const x0 =
      Math.round(((100 - (inRow * w + gap * (inRow - 1))) / 2) * 10) / 10;
    for (let c = 0; c < inRow; c++) {
      const i = r * cols + c;
      const ratio = galleryRatio((el.frames || [])[i] || el.frame || "round");
      const h = ratio ? (w * ratio[1]) / ratio[0] : w;
      rowH = Math.max(rowH, h);
      pos[i] = {
        x: Math.round((x0 + c * (w + gap)) * 10) / 10,
        y: Math.round(y * 10) / 10,
        w,
        h: Math.round(h * 10) / 10,
      };
    }
    y += rowH + gap;
  }
  patchEl(el.id, { pos });
}
function arrDel() {
  const el = arrEl.value,
    i = arrange.value.sel,
    n = galleryN(el);
  if (n <= 1) return;
  arrPush();
  const cut = (a, v) => padTo(a, n, v).filter((_, k) => k !== i);
  patchEl(el.id, {
    photos: cut(el.photos, ""),
    frames: cut(el.frames, ""),
    focus: cut(el.focus, ""),
    zoom: cut(el.zoom, 0), fade: cut(el.fade, 0), filters: cut(el.filters, null), locks: cut(el.locks, false), flips: cut(el.flips, false), flipsV: cut(el.flipsV, false),
    pos: galleryFreeRects(el).filter((_, k) => k !== i),
  });
  arrange.value = { id: el.id, sel: 0 };
}
// setelah frame dihapus (mis. dari panel foto), nomor frame terpilih tidak boleh melewati jumlah frame
watch(arrN, (c) => {
  if (arrange.value && c > 0 && arrange.value.sel >= c)
    arrange.value = { ...arrange.value, sel: c - 1 };
});
// ganti layout section → keluar dari mode atur susunan
watch(layoutKey, () => {
  arrange.value = null;
});
watch(
  () => props.editable,
  (v) => {
    if (!v) arrange.value = null;
  },
);

// ── Edit teks langsung (ala Canva): lihat InlineTextOverlay.vue ──
const tedit = ref(null); // id elemen teks yang sedang diketik
const tEl = computed(() => (tedit.value ? elById(tedit.value) : null));
function startText(id) {
  arrange.value = null;
  oedit.value = null;
  gedit.value = null;
  tedit.value = id;
}
function endText() {
  tedit.value = null;
}
function endGo() {
  gedit.value = null;
  arrange.value = null;
  sel.value = "";
}
function endOv() {
  oedit.value = null;
  ogift.value = "";
  sel.value = "";
}
function dupOv() {
  const n = dupEl(oedit.value);
  if (n) oedit.value = n;
}
function dupEl(id) {
  const pg = page.value;
  const at = pg?.elements?.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return "";
  const copy = JSON.parse(JSON.stringify(pg.elements[at]));
  copy.id = newElId();
  pg.elements.splice(at + 1, 0, copy);
  return copy.id;
}
function dupText() {
  const n = dupEl(tedit.value);
  if (n) tedit.value = n;
}
// penanda elemen terpilih (geser / duplikat / hapus) untuk elemen non-teks yang sedang dibuka di panel
const handleId = computed(() => {
  if (!props.editable || arrange.value) return "";
  if (editor.value?.modalOpen)
    return editor.value?.editingType !== "gallery-slot"
      ? editor.value?.editingId || ""
      : "";
  return !tEl.value && !oEl.value && !gEl.value && selEl.value
    ? selEl.value.id
    : "";
});
watch(
  () => editor.value?.modalOpen,
  (o) => {
    // panel ditutup → elemennya tetap terpilih
    if (o) return;
    const el = elById(editor.value?.editingId);
    sel.value = el && isMobile() && SELECT_TYPES.includes(el.type) ? el.id : "";
  },
);
const onHandleDup = () => {
  const n = dupEl(handleId.value);
  if (n && !editor.value?.modalOpen) sel.value = n;
};
const showSelBar = computed(
  () =>
    !!props.editable &&
    isMobile() &&
    !editor.value?.modalOpen &&
    !arrange.value &&
    !tEl.value &&
    !oEl.value &&
    !gEl.value &&
    !!selEl.value &&
    boxVisible.value,
);
const onHandleMove = ({ id, dx, dy }) => patchEl(id, { dx, dy });
// hapus elemen dengan notifikasi "Urungkan" (sama seperti editor Tema 2), tanpa dialog konfirmasi
const snack = ref(null); // { text, undo }
let snackT = null;
function delEl(id) {
  const pg = page.value;
  const at = pg?.elements?.findIndex((e) => e.id === id) ?? -1;
  if (at < 0) return;
  const gone = JSON.parse(JSON.stringify(pg.elements[at]));
  const nm =
    {
      text: "Teks",
      image: "Foto",
      button: "Tombol",
      rsvp: "RSVP",
      countdown: "Hitung mundur",
      giftcard: "Kartu gift",
      box: "Kotak",
      gallery: "Galeri",
      map: "Peta",
      layer: "Dekorasi",
    }[gone.type] || "Elemen";
  if (tedit.value === id) endText();
  if (oedit.value === id) oedit.value = null;
  if (gedit.value?.id === id) gedit.value = null;
  if (sel.value === id) sel.value = "";
  if (editor.value?.modalOpen) editor.value.modalOpen = false;
  const release = holdSpace(pg, [id]); // elemen lain tidak boleh bergeser (utils/hold-space.js)
  pg.elements = pg.elements.filter((e) => e.id !== id);
  clearTimeout(snackT);
  snack.value = {
    text: `${nm} dihapus`,
    undo: () => {
      if (!pg.elements.some((e) => e.id === id)) {
        pg.elements.splice(Math.min(at, pg.elements.length), 0, gone);
        release();
      }
      snack.value = null;
    },
  };
  snackT = setTimeout(() => {
    snack.value = null;
  }, 5000);
}
function delText() {
  delEl(tedit.value);
}
function moreText() {
  const id = tedit.value;
  endText();
  nextTick(() => editor.value?.openEdit(id));
}
watch(layoutKey, () => {
  endText();
  oedit.value = null;
  gedit.value = null;
});
// Animasi baru dipilih di panel alat (Editor 1) → elemen yang sedang dipilih/diedit langsung bergerak sesuai animasi itu
function onAnimPicked() {
  if (!props.editable) return;
  const id =
    (editor.value?.modalOpen ? editor.value?.editingId : "") ||
    oedit.value ||
    tedit.value ||
    gedit.value?.id ||
    sel.value;
  if (!id) return;
  nextTick(() =>
    nextTick(() => {
      const n = box.value?.querySelector(`[data-eid="${id}"]`);
      if (!n) return;
      for (const a of [n, ...n.querySelectorAll(".animate__animated")]) {
        a.style.animationName = "none";
        void a.offsetWidth;
        a.style.animationName = "";
      }
    }),
  );
}
onMounted(() => window.addEventListener("pm-anim-picked", onAnimPicked));
onBeforeUnmount(() =>
  window.removeEventListener("pm-anim-picked", onAnimPicked),
);

watch(
  () => props.editable,
  (v) => {
    if (!v) {
      endText();
      oedit.value = null;
      gedit.value = null;
    }
  },
);
</script>

<template>
  <div v-if="page" ref="box" class="sec-tpl" @click="onAreaClick">
    <ModalHeadBar v-if="showHead && modalHead" :head="modalHead" bleed />
    <div
      class="sec-tpl-wrap"
      :style="{
        height: wrapH + 'px',
        width: scale < baseScale ? PAGE_STAGE.width * scale + 'px' : null,
        margin: scale < baseScale ? '0 auto' : null,
      }"
    >
      <ElementHandles
        v-if="handleId"
        :id="handleId"
        :el="elById(handleId)"
        :scale="scale"
        :tick="`${measured}|${scale}`"
        @move="onHandleMove"
        @duplicate="onHandleDup"
        @delete="delEl(handleId)"
      />
      <PageStage
        :page="viewPage"
        :scale="scale"
        :height="stageH"
        :data="store.undangan"
        :guest="store.undangan.namaTamu || ''"
        :editable="editable"
        :grow="!editable"
        active
        :arrange="arrange"
        @action="emit('action', $event)"
        @edit="onEdit"
        @edit-slot="onSlot"
        @gallery-rects="onRects"
        @gallery-crop="onCrop"
        @gallery-cropmode="onCropOpen"
        @measure="measured = $event"
      />
    </div>
    <div v-if="editable && !hideReset" class="sec-tpl-reset">
      <template v-if="undoSnap">
        <span>Layout dikembalikan ke bawaan.</span>
        <button type="button" class="str-btn" @click="undoReset">
          <UIcon name="i-lucide-undo-2" /> Urungkan
        </button>
      </template>
      <template v-else-if="confirmReset">
        <span>Kembalikan tata letak ke bawaan template?</span>
        <button type="button" class="str-btn str-danger" @click="doReset">
          Ya, reset
        </button>
        <button type="button" class="str-btn" @click="confirmReset = false">
          Batal
        </button>
      </template>
      <button v-else type="button" class="str-btn" @click="confirmReset = true">
        <UIcon name="i-lucide-rotate-ccw" /> Reset layout
      </button>
    </div>
    <!-- EDIT TEKS LANGSUNG (ala Canva) -->
    <InlineTextOverlay
      v-if="editable && tEl"
      :page="viewPage"
      :el="tEl"
      :data="store.undangan"
      :stage-height="stageH"
      @close="endText"
      @delete="delText"
      @duplicate="dupText"
      @edit="onEdit"
    />
    <!-- EDIT TOMBOL & FOTO (HP/tablet): gaya yang sama dengan edit teks -->
    <ElementToolOverlay
      v-if="editable && oEl"
      :page="viewPage"
      :el="oEl"
      :gift-part="oEl.type === 'giftcard' ? ogift : undefined"
      :data="store.undangan"
      designer
      :stage-height="stageH"
      @close="endOv"
      @delete="delEl(oedit)"
      @duplicate="dupOv"
      @edit="onEdit"
    />
    <!-- EDIT GALERI (HP/tablet): tanpa modal -->
    <GalleryToolOverlay
      v-if="editable && gEl"
      :page="viewPage"
      :el="gEl"
      :data="store.undangan"
      designer
      :stage-height="stageH"
      :slot0="gedit.slot"
      @close="endGo"
      @delete="delEl(gedit.id)"
      @edit="onEdit"
    />
    <!-- ATUR SUSUNAN GALERI: toolbar ala Canva (sama dengan editor Tema 2) -->
    <Teleport to="body">
      <div
        v-if="editable && arrEl && !modalOpen"
        class="pe-arr"
        role="toolbar"
        aria-label="Atur susunan galeri"
      >
        <template v-if="arrange.crop">
          <div class="pe-arr-head">
            <span class="pe-arr-badge">Crop foto {{ arrange.sel + 1 }}</span>
            <span class="pe-arr-hint"
              >Geser foto untuk atur posisi · cubit atau pakai slider untuk
              zoom</span
            >
            <button
              type="button"
              class="pe-arr-ic"
              :disabled="!arrCanUndo"
              title="Urungkan"
              aria-label="Urungkan"
              @click="arrUndo"
            >
              <UIcon name="i-lucide-undo-2" />
            </button>
            <button
              type="button"
              class="pe-arr-done"
              @click="arrange = { ...arrange, crop: false }"
            >
              <UIcon name="i-lucide-check" /> Selesai
            </button>
          </div>
          <div class="pe-crop-row">
            <button
              type="button"
              class="pe-arr-ic"
              aria-label="Perkecil"
              :disabled="arrCropZoom <= 1"
              @click="
                arrPush();
                arrCropSet(arrCropZoom - 0.25);
              "
            >
              <UIcon name="i-lucide-zoom-out" />
            </button>
            <input
              type="range"
              class="pe-crop-range"
              min="1"
              max="3"
              step="0.01"
              :value="arrCropZoom"
              aria-label="Zoom foto"
              @pointerdown="arrPush"
              @input="arrCropSet($event.target.value)"
            />
            <button
              type="button"
              class="pe-arr-ic"
              aria-label="Perbesar"
              :disabled="arrCropZoom >= 3"
              @click="
                arrPush();
                arrCropSet(arrCropZoom + 0.25);
              "
            >
              <UIcon name="i-lucide-zoom-in" />
            </button>
            <span class="pe-crop-val"
              >{{ Math.round(arrCropZoom * 100) }}%</span
            >
          </div>
          <div class="pe-arr-tools">
            <button
              type="button"
              :disabled="arrCropZoom === 1 && !arrEl.focus?.[arrange.sel]"
              @click="arrCropReset"
            >
              <UIcon name="i-lucide-rotate-ccw" /><span>Atur ulang</span>
            </button>
            <button
              type="button"
              @click="
                editor?.openSlotEdit({ id: arrange.id, slot: arrange.sel })
              "
            >
              <UIcon name="i-lucide-image" /><span>Ganti foto</span>
            </button>
          </div>
        </template>
        <template v-else>
          <div class="pe-arr-head">
            <span class="pe-arr-badge"
              >Frame {{ arrange.sel + 1 }} / {{ arrN }}</span
            >
            <span class="pe-arr-hint"
              >Seret = pindah · titik = ukuran · <b>⟲</b> = putar · ketuk 2× =
              crop</span
            >
            <button
              type="button"
              class="pe-arr-ic"
              :disabled="!arrCanUndo"
              title="Urungkan"
              aria-label="Urungkan"
              @click="arrUndo"
            >
              <UIcon name="i-lucide-undo-2" />
            </button>
            <button type="button" class="pe-arr-done" @click="arrange = null">
              <UIcon name="i-lucide-check" /> Selesai
            </button>
          </div>
          <div class="pe-arr-tools">
            <button
              type="button"
              @click="
                editor?.openSlotEdit({ id: arrange.id, slot: arrange.sel })
              "
            >
              <UIcon name="i-lucide-image" /><span>Ganti foto</span>
            </button>
            <button
              type="button"
              :disabled="!arrPhoto"
              @click="arrange = { ...arrange, crop: true }"
            >
              <UIcon name="i-lucide-crop" /><span>Crop</span>
            </button>
            <button v-if="arrRot" type="button" @click="arrStraighten">
              <UIcon name="i-lucide-rotate-ccw" /><span>Luruskan</span>
            </button>
            <button
              type="button"
              :disabled="arrN >= GALLERY_MAX"
              @click="arrAdd"
            >
              <UIcon name="i-lucide-square-plus" /><span>Frame baru</span>
            </button>
            <button
              type="button"
              :disabled="arrN >= GALLERY_MAX"
              @click="arrDup"
            >
              <UIcon name="i-lucide-copy-plus" /><span>Duplikat</span>
            </button>
            <button
              type="button"
              :disabled="arrange.sel >= arrN - 1"
              @click="arrOrder(1)"
            >
              <UIcon name="i-lucide-bring-to-front" /><span>Ke depan</span>
            </button>
            <button
              type="button"
              :disabled="arrange.sel <= 0"
              @click="arrOrder(-1)"
            >
              <UIcon name="i-lucide-send-to-back" /><span>Ke belakang</span>
            </button>
            <button type="button" @click="arrTidy">
              <UIcon name="i-lucide-layout-grid" /><span>Rapikan</span>
            </button>
            <button type="button" @click="onEdit(arrange.id)">
              <UIcon name="i-lucide-sliders-horizontal" /><span>Lainnya</span>
            </button>
            <button
              type="button"
              class="danger"
              :disabled="arrN <= 1"
              @click="arrDel"
            >
              <UIcon name="i-lucide-trash-2" /><span>Hapus</span>
            </button>
          </div>
        </template>
      </div>
    </Teleport>
    <div
      v-if="showAddNav || showSelBar"
      class="st-addspace"
      aria-hidden="true"
    />
    <Teleport to="body">
      <div
        v-if="showSelBar"
        class="st-addnav st-selbar"
        role="toolbar"
        aria-label="Elemen terpilih"
      >
        <button
          type="button"
          class="st-selbar-edit"
          @click="editor?.openEdit(sel)"
        >
          <UIcon name="i-lucide-pencil-line" /><span
            >Edit {{ SEL_NAMES[selEl.type] || "elemen" }}</span
          >
        </button>
        <button
          type="button"
          class="st-selbar-x"
          aria-label="Batal pilih"
          @click="sel = ''"
        >
          <UIcon name="i-lucide-x" />
        </button>
      </div>
    </Teleport>
    <Teleport to="body">
      <Transition name="st-snack">
        <div v-if="snack" class="st-snack" role="status">
          <span>{{ snack.text }}</span
          ><button type="button" @click="snack.undo">Urungkan</button>
        </div>
      </Transition>
    </Teleport>
    <PageElementEditModal
      v-if="editable"
      ref="editor"
      :page="page"
      designer
      center-rsvp
    />
  </div>
</template>

<style scoped>
.sec-tpl {
  width: 100%;
}
.sec-tpl-wrap {
  position: relative;
  width: 100%;
  scroll-margin-top: 64px;
}
.st-addspace {
  height: 84px;
}
.st-selbar {
  display: flex;
  gap: 8px;
  padding-top: 10px;
}
.st-selbar-edit {
  flex: 1;
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 14px;
  background: #7ecec4;
  color: #1a2e45;
  font-size: 15px;
  font-weight: 700;
  -webkit-tap-highlight-color: transparent;
}
.st-selbar-x {
  flex: 0 0 48px;
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 20px;
}
.st-addnav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100009;
  max-width: 640px;
  margin: 0 auto;
  padding: 0 10px calc(6px + env(safe-area-inset-bottom, 0px));
  background: #fff;
  border-radius: 18px 18px 0 0;
  box-shadow: 0 -8px 30px rgba(15, 23, 42, 0.12);
}
.st-snack {
  position: fixed;
  left: 50%;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 100020;
  display: flex;
  align-items: center;
  gap: 8px;
  width: max-content;
  max-width: calc(100vw - 32px);
  padding: 0 6px 0 16px;
  border-radius: 12px;
  background: #1f2937;
  color: #fff;
  font-size: 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
}
.st-snack button {
  min-height: 44px;
  padding: 0 10px;
  color: #67e8f9;
  font-weight: 700;
}
.st-snack-enter-active,
.st-snack-leave-active {
  transition:
    opacity 0.2s,
    translate 0.2s;
}
.st-snack-enter-from,
.st-snack-leave-to {
  opacity: 0;
  translate: 0 12px;
}
.sec-tpl-reset {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 10px;
  font-size: 12px;
  color: #475569;
}
.str-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #cfe9e5;
  background: #fff;
  color: #1a2e45;
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.str-btn:hover {
  background: #f0faf9;
  border-color: #7ecec4;
}
.str-danger {
  border-color: #fca5a5;
  background: #fff5f5;
  color: #b42318;
}
.str-danger:hover {
  background: #fee2e2;
  border-color: #f87171;
}

/* Toolbar atur susunan galeri (sama dengan editor Tema 2) */
.pe-arr {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100010;
  max-width: 640px;
  margin: 0 auto;
  background: #fff;
  border-radius: 18px 18px 0 0;
  box-shadow: 0 -8px 30px rgba(15, 23, 42, 0.18);
  padding: 10px 8px calc(6px + env(safe-area-inset-bottom, 0px));
}
.pe-arr-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px 8px;
}
.pe-arr-badge {
  flex-shrink: 0;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: #0f766e;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 26px;
}
.pe-arr-hint {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  line-height: 1.3;
  color: #64748b;
}
.pe-arr-hint b {
  color: #0f766e;
}
.pe-arr-ic {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #1a2e45;
  font-size: 18px;
}
.pe-arr-ic:disabled {
  opacity: 0.35;
}
.pe-arr-done {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border-radius: 12px;
  background: #1a2e45;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}
.pe-arr-tools {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;
  border-top: 1px solid #e2e8f0;
  padding-top: 8px;
  -webkit-mask-image: linear-gradient(
    90deg,
    #000 calc(100% - 24px),
    transparent 100%
  );
  mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%);
}
.pe-arr-tools::-webkit-scrollbar {
  display: none;
}
.pe-arr-tools button {
  flex: 1 0 auto;
  min-width: 66px;
  min-height: 52px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 4px;
  border-radius: 14px;
  background: transparent;
  color: #334155;
  font-size: 11px;
  font-weight: 600;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.15s,
    transform 0.15s;
}
.pe-arr-tools button :first-child {
  font-size: 22px;
}
.pe-arr-tools button:active:not(:disabled) {
  background: #ccfbf1;
  color: #0f766e;
  transform: scale(0.94);
}
.pe-arr-tools button:disabled {
  opacity: 0.35;
}
.pe-arr-tools button.danger {
  color: #b42318;
}
.pe-crop-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px 8px;
}
.pe-crop-range {
  flex: 1;
  min-width: 0;
  height: 40px;
  accent-color: #7c3aed;
  touch-action: pan-x;
}
.pe-crop-val {
  flex-shrink: 0;
  min-width: 44px;
  text-align: right;
  font-size: 12px;
  font-weight: 700;
  color: #1a2e45;
}
</style>
