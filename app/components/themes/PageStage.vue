<script setup>
// components/themes/PageStage.vue
// Render satu halaman: latar + dekorasi (layer) + panel (lengkung) + elemen (teks, foto berbingkai, tombol).
// Dipakai bersama oleh editor & tampilan tamu supaya hasilnya identik. Teks dirender sebagai teks biasa (aman, tanpa v-html).
import { computed, ref, reactive, onMounted, onBeforeUnmount } from "vue";
import {
  PAGE_STAGE,
  applyTokens,
  safeUrl,
  hexA,
  buttonHref,
  ANIM_NAME,
  CUSTOM_LOOPS,
  splitLegacyMaps,
  splitLegacyGiftBoxes,
  groupFlow,
  tokenKey,
} from "~/utils/page-defaults";
import PageRsvp from "~/components/themes/PageRsvp.vue";
import PageCountdown from "~/components/themes/PageCountdown.vue";
import PageGiftCard from "~/components/themes/PageGiftCard.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import PageMap from "~/components/themes/PageMap.vue";
import PageBgSlides from "~/components/themes/PageBgSlides.vue";
import CurvedText from "~/components/themes/CurvedText.vue";
import InlineText from "~/components/themes/InlineText.vue";
import { fxStyle, isCurved } from "~/utils/text-fx";
import { filterCss } from "~/utils/photo-filters";
import { ensureFontValue } from "~/utils/page-fonts";

const props = defineProps({
  page: { type: Object, required: true },
  scale: { type: Number, default: 1 },
  height: { type: Number, default: PAGE_STAGE.height }, // tinggi logis (px sebelum di-scale)
  guest: { type: String, default: "" },
  data: { type: Object, default: () => ({}) }, // data undangan (store.undangan) → untuk token & foto/link terikat
  editable: { type: Boolean, default: false },
  arrange: { type: Object, default: null },
  still: { type: Boolean, default: false }, // true = semua animasi dihentikan (dipakai saat mengetik teks langsung: tidak perlu menunggu animasi/delay)
  typing: { type: Boolean, default: true }, // dipakai bersama `inline`: false = teks terpilih tapi keyboard belum muncul
  inline: { type: String, default: "" }, // id elemen teks yang sedang diketik langsung di halaman (tanpa modal)
  giftParts: { type: Boolean, default: false }, // true = tiap bagian kartu gift (bank · chip · logo · nomor · atas nama) bisa dipilih & digeser sendiri-sendiri (editor gift)
  thumb: { type: Boolean, default: false }, // true = tampilan mini (pemilih layout): peta digambar tiruan, tanpa iframe
  designer: { type: Boolean, default: false }, // true = dekorasi bisa diklik/digeser (mode desainer tema)
  grow: { type: Boolean, default: false }, // true = tinggi mengikuti isi (dipakai tampilan tamu mode scroll)
  active: { type: Boolean, default: true }, // false = animasi masuk ditahan (mulai saat halaman terlihat di layar)
  demo: { type: Boolean, default: false }, // true = preview tema → galeri kosong memakai foto contoh
});
const emit = defineEmits([
  "edit",
  "edit-slot",
  "gallery-rects",
  "gallery-act",
  "gallery-crop",
  "gallery-cropmode",
  "measure",
  "action",
  "layer-move",
  "inline-activate",
]);

// Mode editor & mode scroll tamu (grow): tinggi halaman mengikuti isi (otomatis memanjang), minimal = `height`.
// Dengan begitu isi tidak pernah terpotong dan tidak ada scroll di dalam scroll.
const auto = computed(() => props.editable || props.grow);
const rootEl = ref(null);
let ro = null;
onMounted(() => {
  if (!auto.value || typeof ResizeObserver === "undefined") return;
  ro = new ResizeObserver(
    () => rootEl.value && emit("measure", rootEl.value.offsetHeight),
  );
  ro.observe(rootEl.value);
  emit("measure", rootEl.value.offsetHeight);
});
onBeforeUnmount(() => ro?.disconnect());

// Tinggi isi (elemen-elemen) — dipakai untuk menentukan bentuk panel: muat di kapsul atau tidak.
const innerEl = ref(null);
const innerH = ref(0);
let roInner = null;
onMounted(() => {
  if (!innerEl.value) return;
  innerH.value = innerEl.value.offsetHeight;
  if (typeof ResizeObserver === "undefined") return;
  roInner = new ResizeObserver(() => {
    innerH.value = innerEl.value?.offsetHeight || 0;
  });
  roInner.observe(innerEl.value);
});
onBeforeUnmount(() => roInner?.disconnect());

// Petunjuk untuk user: elemen yang bisa diedit (garis biru) berkedip 5 detik saat halaman ini pertama kali terlihat di editor.
const hint = ref(false);
const seen = ref(false);
let hintIo = null;
let hintTimer = null;
function startHint() {
  seen.value = true;
  hint.value = true;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hint.value = false;
  }, 5000);
}
onMounted(() => {
  if (!props.editable) return;
  if (typeof IntersectionObserver === "undefined") return startHint();
  hintIo = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        startHint();
        hintIo?.disconnect();
        hintIo = null;
      }
    },
    { threshold: 0.2 },
  );
  hintIo.observe(rootEl.value);
});
onBeforeUnmount(() => {
  hintIo?.disconnect();
  clearTimeout(hintTimer);
});

// Lengkungan di belakang isi: bentuk kapsul (lengkung atas DAN bawah), tidak menyentuh tepi bawah & samping halaman.
const PANEL_TOP = 40;
const PANEL_BOTTOM = 40;
const PANEL_SIDE = 20;
const hasPanel = computed(() => props.page.panel?.shape === "arch");
// Animasi teks & elemen juga diputar di editor (kecuali tampilan mini). Dekorasi & panel tetap diam di editor.
const animate = computed(() => !(props.editable && props.thumb));
const canAnim = (el) =>
  !props.editable ||
  (!props.thumb && el !== props.page.panel && el.type !== "layer");
// di editor, animasi masuk mulai saat halaman terlihat di layar
const running = computed(() => (props.editable ? seen.value : props.active));

// Peta lama (peta + teks + tombol dalam satu elemen) dipecah di memori untuk tampilan tamu; di editor datanya sudah dimigrasi
const flowEls = computed(() =>
  (props.editable
    ? props.page.elements
    : splitLegacyGiftBoxes(splitLegacyMaps(props.page.elements))
  ).filter((e) => e.type !== "layer"),
);
// Blok urutan isi: elemen biasa = 1 blok; Kotak + elemen yang dibungkusnya = 1 blok (satu bingkai). Lihat groupFlow().
const blocks = computed(() => groupFlow(flowEls.value));
// Tombol beraksi "toggle": blok di bawahnya tersembunyi sampai tamu mengetuknya (di editor semua blok tampil supaya bisa diedit).
const openBy = reactive({});
const blockShown = (b) =>
  props.editable
    ? true
    : (!!b.box ? b.els.length > 0 : true) && (!b.hideBy || !!openBy[b.hideBy]);
// Urutan tumpukan TETAP (tidak bisa tertukar): dekorasi paling belakang → panel → isi yang bisa diedit paling depan.
// Properti `front` pada data lama diabaikan.
const layers = computed(() =>
  props.page.elements.filter((e) => e.type === "layer"),
);

const stageStyle = computed(() => {
  const img = safeUrl(props.page.bg?.image);
  return {
    ...(auto.value
      ? { minHeight: `${props.height}px` }
      : { height: `${props.height}px` }),
    transform: `scale(${props.scale})`,
    backgroundColor: props.page.bg?.color || "#fff",
    backgroundImage: img ? `url("${img}")` : "none",
  };
});

// ── latar slideshow + overlay (gelap/terang) — diatur dari modal Background ──
const bgSlides = computed(() =>
  props.thumb || !props.page.bg?.slideOn
    ? []
    : (props.page.bg?.slides || []).filter((u) => safeUrl(u)),
);
const bgOverlay = computed(() => {
  const b = props.page.bg || {};
  const a = Number(b.overlayAlpha) || 0;
  return a > 0
    ? {
        background: hexA(
          b.overlayColor === "#ffffff" ? "#ffffff" : "#000000",
          Math.min(0.85, a),
        ),
      }
    : null;
});

// Isi muat di dalam kapsul (tinggi halaman dasar) → panel berbentuk kapsul/lengkung penuh.
// Isi lebih tinggi dari itu (keluar dari kapsul) → panel jadi kotak dengan sudut sedikit melengkung & memanjang mengikuti isi.
const BOX_RADIUS = 28;
const PANEL_PAD = 34; // jarak isi ke tepi panel (atas/bawah)
// panel.lock = true → selalu kapsul/lengkung penuh (tidak pernah berubah jadi kotak), dipakai halaman Salam.
const contentFits = computed(
  () =>
    !!props.page.panel?.lock ||
    innerH.value <= props.height - PANEL_TOP - PANEL_BOTTOM - PANEL_PAD * 2 + 2,
);
// Bentuk panel (dipilih di modal Background → "Latar lengkung"):
//   capsule = lengkung penuh (bawaan) · gate = lengkung atas saja · rounded = persegi sudut membulat · square = persegi · angled = sudut dipotong
// Data lama tanpa `form`: panel.square → rounded, selain itu capsule.
const PANEL_FORMS = ["capsule", "gate", "rounded", "square", "angled"];
const ANGLE = 34; // ukuran potongan sudut untuk bentuk "angled"
const panelForm = computed(() => {
  const p = props.page.panel || {};
  return PANEL_FORMS.includes(p.form)
    ? p.form
    : p.square
      ? "rounded"
      : "capsule";
});
const panelBW = computed(() => {
  const p = props.page.panel || {};
  return p.border ? Number(p.borderW) || 2 : 0;
});
// poligon segi delapan (sudut dipotong); `i` = jarak dari tepi, `c` = ukuran potongan
function octagon(i, c) {
  const R = (n) => `calc(100% - ${n}px)`;
  return [
    [`${i + c}px`, `${i}px`],
    [R(i + c), `${i}px`],
    [R(i), `${i + c}px`],
    [R(i), R(i + c)],
    [R(i + c), R(i)],
    [`${i + c}px`, R(i)],
    [`${i}px`, R(i + c)],
    [`${i}px`, `${i + c}px`],
  ];
}
const pts = (a) => a.map(([x, y]) => `${x} ${y}`).join(", ");
const panelStyle = computed(() => {
  const p = props.page.panel || {};
  const w = PAGE_STAGE.width - PANEL_SIDE * 2;
  const f = panelForm.value;
  const half = contentFits.value ? w / 2 : BOX_RADIUS; // lengkung penuh bila isi muat, kalau tidak jadi kotak sudut membulat
  const radius = {
    capsule: `${half}px`,
    gate: `${half}px ${half}px 0 0`,
    rounded: `${BOX_RADIUS}px`,
    square: "0",
    angled: "0",
  }[f];
  const angled = f === "angled";
  return {
    left: `${PANEL_SIDE}px`,
    right: `${PANEL_SIDE}px`,
    top: `${PANEL_TOP}px`,
    bottom: `${PANEL_BOTTOM}px`,
    background: hexA(p.color || "#ffffff", p.alpha ?? 1),
    borderRadius: radius,
    border:
      !angled && p.border
        ? `${Number(p.borderW) || 2}px solid ${p.border}`
        : "none",
    ...(angled ? { clipPath: `polygon(${pts(octagon(0, ANGLE))})` } : {}),
    boxSizing: "border-box",
    transition: "border-radius .35s ease",
  };
});
// bentuk "angled": garis tepi digambar sebagai cincin (clip-path tidak bisa diberi border biasa)
const panelRing = computed(() => {
  const p = props.page.panel || {};
  if (panelForm.value !== "angled" || !p.border) return null;
  const bw = panelBW.value;
  const outer = octagon(0, ANGLE);
  const inner = octagon(bw, Math.max(0, ANGLE - bw * 0.586));
  return {
    background: p.border,
    clipPath: `polygon(evenodd, ${pts([...outer, outer[0], ...inner, inner[0], outer[0]])})`,
  };
});
const flowStyle = computed(() =>
  hasPanel.value
    ? {
        padding: `${PANEL_TOP + PANEL_PAD}px 34px ${PANEL_BOTTOM + PANEL_PAD}px`,
      }
    : { padding: "32px 30px" },
);

// ── animasi masuk (animate.css) ──
// Class: animate__animated + animate__<nama>. Delay & durasi dipasang inline (durasi lewat --animate-duration).
const animCls = (el) =>
  el.anim && canAnim(el) && ANIM_NAME.test(el.anim)
    ? ["animate__animated", `animate__${el.anim}`]
    : [];
function animStyle(el) {
  if (!el.anim || !canAnim(el)) return {};
  return {
    animationDelay: `${Number(el.delay) || 0}s`,
    "--animate-duration": `${Number(el.dur) || 1.4}s`,
    animationPlayState: running.value ? "running" : "paused", // ditahan sampai halaman terlihat
  };
}

// ── ukuran kotak elemen (diatur lewat titik sudut & garis tepi di ElementHandles) ──
// bw = lebar (px), bh = tinggi (px). Kosong / 0 = otomatis (ikut isi). Foto memakai w/h sendiri, peta memakai h sendiri untuk tinggi petanya.
// Lebar dipusatkan lewat margin-left persen supaya tetap di tengah walau lebih lebar dari area isi (margin:auto akan merapat ke kiri).
const bwOf = (el) => (Number(el.bw) > 0 ? Number(el.bw) : 0);
const bhOf = (el) => (Number(el.bh) > 0 ? Number(el.bh) : 0);
const widthStyle = (el) =>
  bwOf(el)
    ? {
        width: `${bwOf(el)}px`,
        maxWidth: "none",
        boxSizing: "border-box",
        marginLeft: `calc((100% - ${bwOf(el)}px) / 2)`,
      }
    : {};

// ── teks ──
// Teks tanpa lebar manual: kotaknya selebar isinya saja (bukan selebar halaman) → bingkai pilihan di editor pas dengan teksnya.
// Tampilan tamu sama saja: baris tetap pecah di lebar area isi (max-width 100%) dan posisinya mengikuti rata teks.
const hugStyle = (el) => ({
  width: "fit-content",
  maxWidth: "100%",
  minWidth: "1em",
  marginLeft: el.align === "left" ? "0" : "auto",
  marginRight: el.align === "right" ? "0" : "auto",
});
function textStyle(el) {
  ensureFontValue(el.font, !!el.bold); // muat Google Font pilihan (preview & tamu); aman dipanggil berulang / di server
  return {
    fontFamily: el.font,
    fontSize: `${el.size}px`,
    color: el.color,
    fontWeight: el.bold ? 700 : 400,
    fontStyle: el.italic ? "italic" : "normal",
    textAlign: el.align || "center",
    marginTop: `${el.mt || 0}px`,
    ...posStyle(el),
    ...(!bwOf(el) && !isCurved(el) ? hugStyle(el) : {}),
    ...widthStyle(el),
    ...(bhOf(el)
      ? {
          minHeight: `${bhOf(el)}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }
      : {}), // kotak lebih tinggi dari teks → teks di tengah
    ...(el.underline || el.strike ? { textDecoration: [el.underline && "underline", el.strike && "line-through"].filter(Boolean).join(" ") } : {}),
    ...(el.upper ? { textTransform: "uppercase" } : {}),
    ...(el.ls ? { letterSpacing: `${el.ls}px` } : {}),
    ...(el.lh ? { lineHeight: el.lh } : {}),
    ...(isCurved(el) ? {} : fxStyle(el)), // efek teks (Bersinar, Neon, Kerangka, …); teks lengkung memakai efek SVG di CurvedText
    ...textFade(el),
    ...animStyle(el),
  };
}
// Transparansi teks lewat filter: properti `opacity` tertimpa animasi masuk (fadeIn, zoomIn, dst.)
function textFade(el) {
  if (el.op == null || el.op >= 1) return {};
  const fx = isCurved(el) ? "" : fxStyle(el).filter || "";
  return { filter: `${fx} opacity(${el.op})`.trim() };
}

// ── Kotak: bingkai garis yang membungkus elemen-elemen di dalamnya (elemen tetap berdiri sendiri) ──
const boxStyle = (el) => {
  const bwLine = Math.max(0, Number(el.border) || 0);
  const a = Math.min(1, Math.max(0, Number(el.fillA) || 0));
  return {
    boxSizing: "border-box",
    marginTop: `${el.mt || 0}px`,
    padding:
      Number(el.tail) > 0
        ? `${Math.max(0, Number(el.pad) || 0)}px ${Math.max(0, Number(el.pad) || 0)}px ${Math.max(0, Number(el.pad) || 0) + Number(el.tail)}px`
        : `${Math.max(0, Number(el.pad) || 0)}px`, // tail = ruang bekas elemen terakhir yang dihapus (lihat utils/hold-space.js)
    border: bwLine ? `${bwLine}px solid ${el.color || "#c9a24d"}` : "none",
    borderRadius: `${Math.max(0, Number(el.radius) || 0)}px`,
    background: a > 0 ? hexA(el.fill || "#000000", a) : "transparent",
    ...(a > 0
      ? { backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)" }
      : {}),
    ...(editableMin(el) ? { minHeight: "28px" } : {}),
    ...posStyle(el),
    ...widthStyle(el),
  };
};
const gridStyle = (b) =>
  b.grid
    ? {
        display: "grid",
        gridTemplateColumns: "auto minmax(0, 1fr)",
        columnGap: "14px",
        alignItems: "center",
      }
    : null;
const editableMin = (el) =>
  props.editable && !blocks.value.some((b) => b.box === el && b.els.length);
// Foto di samping teks: kotak menjadi grid 2 kolom (foto | teks); elemen lain membentang penuh
const cellStyle = (b, el) => {
  if (!b.grid) return null;
  const c = b.cells[el.id];
  if (c?.lead)
    return { gridColumn: "1", gridRow: `span ${c.lead}`, alignSelf: "center" };
  if (c?.side) return { gridColumn: "2", minWidth: 0 };
  return { gridColumn: "1 / -1" };
};
// ketuk tepi / area kosong kotak (bukan isinya) → edit kotak
const onBoxTap = (b, e) => {
  if (props.editable && b.box && e.target === e.currentTarget)
    emit("edit", b.box.id);
};

// ── foto berbingkai ──
function radius(el, extra = 0) {
  const w = (Number(el.w) || 190) + extra;
  if (el.shape === "arch") return `${w / 2}px ${w / 2}px 0 0`;
  if (el.shape === "rect") return "10px";
  if (el.shape === "square") return "0";
  return "50%";
}
function imgBox(el) {
  const w = Number(el.w) || 190;
  return { w, h: el.shape === "circle" ? w : Number(el.h) || 250 };
}
const imageWrapStyle = (el) => ({
  marginTop: `${el.mt || 0}px`,
  display: "flex",
  justifyContent: "center",
  ...posStyle(el),
  ...animStyle(el),
});
function frameStyle(el) {
  const { w, h } = imgBox(el);
  const ornate = el.frame === "ornate" && !safeUrl(el.frameUrl) && !el.look;
  const pad = ornate ? 9 : 0;
  return {
    position: "relative",
    width: `${w + pad * 2}px`,
    height: `${h + pad * 2}px`,
    padding: `${pad}px`,
    boxSizing: "border-box",
    borderRadius: el.look ? "0" : radius(el, pad * 2),
    background: ornate
      ? "linear-gradient(135deg,#e9dcc0 0%,#b99a5b 28%,#f3ead3 52%,#a98547 78%,#e4d3a8 100%)"
      : "transparent",
    boxShadow: ornate
      ? "0 2px 8px rgba(80,60,20,.25), inset 0 0 0 2px rgba(255,255,255,.55)"
      : "none",
  };
}
const photoStyle = (el) => ({
  width: "100%",
  height: "100%",
  borderRadius: radius(el),
  overflow: "hidden",
  background: "rgba(0,0,0,.06)",
});

// ── tombol ──
// kartu gift boleh lebih sempit dari lebar penuh (el.w = persen) supaya tidak keluar dari lengkung panel
const giftWrapStyle = (el) => ({
  ...rsvpWrapStyle(el),
  ...(!bwOf(el) && Number(el.w) > 0 && Number(el.w) < 100
    ? { width: `${el.w}%`, marginLeft: "auto", marginRight: "auto" }
    : {}),
});
// Kartu gift: ketuk LOGO → "gift:logo", ketuk TEKS → "gift:bank|number|holder" (dibaca dari data-gc di PageGiftCard), selain itu → kartu.
function onGiftTap(el, e) {
  const t = e.target instanceof Element ? e.target : null;
  const part =
    t && !t.closest("button") ? t.closest("[data-gc]")?.dataset.gc || "" : "";
  emit("edit", el.id, part ? `gift:${part}` : undefined);
}
// posisi geser (ElementHandles): offset dx/dy dalam px koordinat halaman. Pakai properti `translate` (terpisah dari `transform` milik animasi masuk)
// efek foto/objek (non-teks): filter CSS → tidak tertimpa animasi masuk. Teks memakai opacity sendiri.
function lookStyle(el) {
  if ((el.type || "text") === "text" || el.type === "layer") return {};
  const out = [filterCss(el.fx)].filter(Boolean);
  if (el.op != null && el.op < 1) out.push(`opacity(${el.op})`);
  return out.length ? { filter: out.join(" ") } : {};
}
const posStyle = (el) => ({
  ...lookStyle(el),
  ...((el.flip || el.flipV) && el.type === "image" ? { scale: `${el.flip ? -1 : 1} ${el.flipV ? -1 : 1}` } : {}),
  ...(Number(el.dx) || Number(el.dy)
    ? { translate: `${Number(el.dx) || 0}px ${Number(el.dy) || 0}px` }
    : {}),
  ...(Number(el.rot) ? { rotate: `${Number(el.rot)}deg` } : {}), // diputar lewat ElementHandles (properti terpisah dari transform animasi)
});
const rsvpWrapStyle = (el) => ({
  marginTop: `${el.mt || 0}px`,
  ...posStyle(el),
  ...widthStyle(el),
  ...animStyle(el),
});
const btnWrapStyle = (el) => ({
  marginTop: `${el.mt || 0}px`,
  display: "flex",
  justifyContent: "center",
  ...posStyle(el),
  ...animStyle(el),
});
const btnStyle = (el) => ({
  ...(el.ig
    ? { display: "inline-flex", alignItems: "center", gap: "8px" }
    : {}),
  ...(bwOf(el) || bhOf(el)
    ? {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: el.ig ? "8px" : undefined,
        boxSizing: "border-box",
        maxWidth: "none",
        lineHeight: 1.2,
        textAlign: "center",
      }
    : {}),
  ...(bwOf(el) ? { width: `${bwOf(el)}px` } : {}),
  ...(bhOf(el) ? { height: `${bhOf(el)}px` } : {}),
  fontFamily: el.font,
  fontSize: `${el.size}px`,
  color: el.color,
  background: el.bg,
  padding: bhOf(el) ? "0 18px" : "10px 26px",
  borderRadius: "999px",
  fontWeight: 600,
  cursor: "pointer",
  border: "none",
});
// Teks tombol yang diketik langsung di halaman (InlineText): tombol dengan teks terhubung data ({{nama1}}) menulis ke data undangan
const btnLabelKey = (el) => {
  if (props.designer) return "";
  const k = tokenKey(el.label);
  return k && k !== "nama_tamu" ? k : "";
};
const btnModel = (el) => ({
  get: () => {
    const k = btnLabelKey(el);
    return k ? String(props.data?.[k] ?? "") : String(el.label ?? "");
  },
  set: (v) => {
    const s = String(v ?? "").slice(0, 40);
    const k = btnLabelKey(el);
    if (k) props.data[k] = s;
    else el.label = s;
  },
});
// saat diketik, tombol dirender sebagai <div> (isi contenteditable tidak bisa diedit di dalam <button>) dengan gaya yang sama
const btnInlineStyle = (el) => ({
  display: "inline-block",
  boxSizing: "border-box",
  lineHeight: "normal",
  textAlign: "center",
  ...btnStyle(el),
});
function onBtn(el) {
  if (props.editable) return emit("edit", el.id);
  if (el.action === "toggle") {
    openBy[el.id] = !openBy[el.id];
    return;
  } // tampil / sembunyi blok di bawah tombol (tanpa pindah halaman)
  emit("action", { action: el.action, href: buttonHref(el, props.data) });
}

// ── dekorasi (layer) ──
function layerStyle(el) {
  const st = { position: "absolute", width: `${Number(el.w) || 50}%` };
  const x = `${Number(el.x) || 0}%`;
  const y = `${Number(el.y) || 0}%`;
  const tf = [];
  if (el.h === "right") st.right = x;
  else if (el.h === "center") {
    st.left = `calc(50% + ${x})`;
    tf.push("translateX(-50%)");
  } else st.left = x;
  if (el.v === "bottom") st.bottom = y;
  else st.top = y;
  if (el.rot) tf.push(`rotate(${Number(el.rot)}deg)`);
  if (el.flip) tf.push("scaleX(-1)");
  if (tf.length) st.transform = tf.join(" ");
  st.transformOrigin = `${el.h === "right" ? "right" : el.h === "center" ? "center" : "left"} ${el.v === "bottom" ? "bottom" : "top"}`;
  return st;
}
// Gerak berulang: gerakan khusus tema (wave/float/fly) atau animate.css infinite (pulse, swing, dst.)
const isCustomLoop = (el) => CUSTOM_LOOPS.includes(el.loop);
const loopCls = (el) =>
  el.loop && canAnim(el) && !isCustomLoop(el) && ANIM_NAME.test(el.loop)
    ? ["animate__animated", `animate__${el.loop}`, "animate__infinite"]
    : [];
const loopStyle = (el) => {
  if (!el.loop || !canAnim(el)) return {};
  if (el.loop === "fly")
    return {
      animationName: "ps-fly",
      animationDuration: "15s",
      animationTimingFunction: "linear",
      animationIterationCount: "infinite",
    };
  if (isCustomLoop(el))
    return {
      animationName: `ps-${el.loop}`,
      animationDuration: `${Number(el.loopDur) || (el.loop === "float" ? 3.5 : 3)}s`,
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
      animationDirection: "alternate",
      transformOrigin: `${el.h === "right" ? "right" : "left"} ${el.v === "bottom" ? "bottom" : "top"}`,
    };
  return { "--animate-duration": "2.5s" };
};

// Seret dekorasi dengan mouse di editor (sentuhan tetap untuk scroll; atur lewat modal)
let drag = null;
function onLayerDown(el, e) {
  if (!props.designer || e.pointerType !== "mouse" || e.button !== 0) return;
  drag = {
    id: el.id,
    sx: e.clientX,
    sy: e.clientY,
    x: Number(el.x) || 0,
    y: Number(el.y) || 0,
    el,
    moved: false,
  };
  e.currentTarget.setPointerCapture?.(e.pointerId);
}
function onLayerMove(e) {
  if (!drag) return;
  const dx = e.clientX - drag.sx;
  const dy = e.clientY - drag.sy;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
  drag.moved = true;
  const H = rootEl.value?.offsetHeight || props.height;
  const pctX = (dx / props.scale / PAGE_STAGE.width) * 100;
  const pctY = (dy / props.scale / H) * 100;
  const x = drag.el.h === "right" ? drag.x - pctX : drag.x + pctX;
  const y = drag.el.v === "bottom" ? drag.y - pctY : drag.y + pctY;
  emit("layer-move", {
    id: drag.id,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  });
}
function onLayerUp(el) {
  const moved = drag?.moved;
  drag = null;
  if (!moved && props.designer) emit("edit", el.id);
}

const vars = computed(() => ({ ...props.data, nama_tamu: props.guest }));
const shown = (el) => applyTokens(el.text, vars.value);
const labelOf = (el) => applyTokens(el.label, vars.value);
// foto terikat ke field data (bind) atau src langsung (dekorasi tema)
// galeri hasil ubahan dari foto terikat data: foto pertama tetap mengikuti data undangan (di editor disamakan oleh PageEditor)
const boundGallery = (el) => {
  const url = !props.editable && el.bind ? safeUrl(props.data?.[el.bind]) : "";
  return url ? { ...el, photos: [url, ...(el.photos || []).slice(1)] } : el;
};
// foto biasa dengan gaya frame modern → dirender lewat komponen galeri 1 foto
const lookEl = (el) => ({
  preset: "single",
  frame: el.look,
  frames: [],
  photos: [safeUrl(el.bind ? props.data?.[el.bind] : el.src)],
});
const srcOf = (el) => safeUrl(el.bind ? props.data?.[el.bind] : el.src);
const hasSrc = (el) => !!srcOf(el);
// tombol link/WA tanpa tujuan tidak ditampilkan ke tamu
const showBtn = (el) =>
  props.editable ||
  el.action === "next" ||
  el.action === "toggle" ||
  !!buttonHref(el, props.data);
</script>

<template>
  <div
    ref="rootEl"
    class="ps-stage"
    :class="{ auto, hint, still }"
    :style="stageStyle"
  >
    <!-- LATAR: slideshow foto otomatis + overlay gelap/terang (di belakang dekorasi) -->
    <PageBgSlides
      v-if="bgSlides.length"
      :slides="bgSlides"
      :fx="page.bg?.slideFx"
      :seconds="page.bg?.slideSec"
      :active="active"
    />
    <div
      v-if="bgOverlay"
      class="ps-bgov"
      :style="bgOverlay"
      aria-hidden="true"
    />

    <!-- LAYER 1 (paling belakang): semua dekorasi -->
    <template v-for="el in layers" :key="el.id">
      <div
        v-if="hasSrc(el)"
        class="ps-layer"
        :class="{ editable: designer }"
        :style="layerStyle(el)"
        @pointerdown="onLayerDown(el, $event)"
        @pointermove="onLayerMove"
        @pointerup="onLayerUp(el)"
      >
        <div :class="animCls(el)" :style="animStyle(el)">
          <img
            :src="srcOf(el)"
            alt=""
            draggable="false"
            :class="loopCls(el)"
            :style="loopStyle(el)"
            @error="$event.target.style.visibility = 'hidden'"
          />
        </div>
      </div>
    </template>

    <!-- LAYER 2: panel lengkung -->
    <div
      v-if="hasPanel"
      class="ps-panel"
      :class="animCls(page.panel || {})"
      :style="{ ...panelStyle, ...animStyle(page.panel || {}) }"
    >
      <span v-if="panelRing" class="ps-panel-ring" :style="panelRing" />
    </div>

    <!-- Halaman kosong (khusus editor): petunjuk supaya user tahu harus menambah elemen -->
    <div
      v-if="editable && !thumb && !flowEls.length"
      class="ps-empty-hint"
      aria-hidden="true"
    >
      <span>Halaman masih kosong</span>
      <small
        >Tambahkan teks, foto, peta, atau countdown lewat tombol Tambah.</small
      >
    </div>

    <!-- LAYER 3 (paling depan): teks, foto, tombol -->
    <div class="ps-flow" :style="flowStyle">
      <div
        ref="innerEl"
        class="ps-inner"
        :style="
          Number(page.tail) > 0
            ? { paddingBottom: `${Number(page.tail)}px` }
            : null
        "
      >
        <!-- tail = ruang bekas elemen terakhir yang dihapus (hold-space.js) -->
        <template v-for="b in blocks" :key="b.box ? b.box.id : b.els[0].id">
          <div
            v-if="blockShown(b)"
            :class="b.box ? ['ps-kotak', { editable }] : 'ps-grp'"
            :data-eid="b.box ? b.box.id : null"
            :data-etype="b.box ? 'box' : null"
            :style="b.box ? { ...boxStyle(b.box), ...gridStyle(b) } : null"
            @click="onBoxTap(b, $event)"
          >
            <template v-for="el in b.els" :key="el.id">
              <div
                :class="b.grid ? 'ps-cell grid' : 'ps-cell'"
                :style="cellStyle(b, el)"
              >
                <div
                  v-if="el.type === 'image'"
                  class="ps-img"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="imageWrapStyle(el)"
                  @click="editable && emit('edit', el.id)"
                >
                  <div v-if="hasSrc(el) || editable" :style="frameStyle(el)">
                    <PageGallery
                      v-if="el.look"
                      :el="lookEl(el)"
                      :editable="editable"
                      fill
                    />
                    <div v-else :style="photoStyle(el)">
                      <img
                        v-if="hasSrc(el)"
                        :src="srcOf(el)"
                        alt=""
                        class="ps-photo"
                        draggable="false"
                      />
                      <div v-else class="ps-empty">+ Foto</div>
                    </div>
                    <img
                      v-if="safeUrl(el.frameUrl)"
                      :src="safeUrl(el.frameUrl)"
                      alt=""
                      class="ps-frame-img"
                      draggable="false"
                    />
                  </div>
                </div>
                <div
                  v-else-if="el.type === 'countdown'"
                  class="ps-box"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="rsvpWrapStyle(el)"
                  @click="editable && emit('edit', el.id)"
                >
                  <PageCountdown :el="el" :editable="editable" />
                </div>
                <div
                  v-else-if="el.type === 'giftcard'"
                  class="ps-box"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="giftWrapStyle(el)"
                  @click="editable && onGiftTap(el, $event)"
                >
                  <PageGiftCard
                    :el="el"
                    :editable="editable"
                    :parts="giftParts && editable"
                    :editing="editable ? inline : ''"
                  />
                </div>
                <div
                  v-else-if="el.type === 'map'"
                  class="ps-box"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="rsvpWrapStyle(el)"
                  @click="editable && emit('edit', el.id)"
                >
                  <PageMap :el="el" :editable="editable" :thumb="thumb" />
                </div>
                <div
                  v-else-if="el.type === 'gallery'"
                  class="ps-box"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }]"
                  :style="{ marginTop: `${el.mt || 0}px`, ...posStyle(el), ...widthStyle(el) }"
                  @click="editable && emit('edit', el.id)"
                >
                  <PageGallery
                    :el="boundGallery(el)"
                    :editable="editable"
                    :pick="editable"
                    :demo="demo"
                    :animate="animate"
                    :running="running"
                    :samples="data?.galeri"
                    :arrange="arrange?.id === el.id ? arrange.sel : -1"
                    :crop="
                      arrange?.id === el.id && arrange.crop ? arrange.sel : -1
                    "
                    @act="emit('gallery-act', { id: el.id, act: $event })"
                    :bar="!!arrange?.actions"
                    @rects="emit('gallery-rects', { id: el.id, rects: $event })"
                    @slot="emit('edit-slot', { id: el.id, slot: $event })"
                    @crop="emit('gallery-crop', { id: el.id, ...$event })"
                    @crop-open="
                      emit('gallery-cropmode', { id: el.id, slot: $event })
                    "
                  />
                </div>
                <div
                  v-else-if="el.type === 'rsvp'"
                  class="ps-rsvp"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="rsvpWrapStyle(el)"
                  @click="editable && emit('edit', el.id)"
                >
                  <PageRsvp :el="el" :editable="editable" :guest="guest" />
                </div>
                <div
                  v-else-if="el.type === 'button' && showBtn(el)"
                  class="ps-btnwrap"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="btnWrapStyle(el)"
                >
                  <div
                    v-if="editable && inline === el.id"
                    :style="btnInlineStyle(el)"
                  >
                    <InlineText
                      :el="el"
                      :model="btnModel(el)"
                      :typing="typing"
                      @activate="emit('inline-activate')"
                    />
                  </div>
                  <button
                    v-else
                    type="button"
                    :style="btnStyle(el)"
                    :aria-expanded="
                      el.action === 'toggle' ? !!openBy[el.id] : null
                    "
                    @click="onBtn(el)"
                  >
                    <svg
                      v-if="el.ig"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle
                        cx="17.5"
                        cy="6.5"
                        r="0.6"
                        fill="currentColor"
                      /></svg
                    >{{ labelOf(el) }}
                  </button>
                </div>
                <div
                  v-else-if="el.type !== 'button'"
                  class="ps-el"
                  :data-eid="el.id"
                  :data-etype="el.type"
                  :data-locked="el.locked ? '1' : null"
                  :class="[{ editable }, animCls(el)]"
                  :style="textStyle(el)"
                  @click="editable && emit('edit', el.id)"
                >
                  <InlineText
                    v-if="editable && inline === el.id"
                    :el="el"
                    :typing="typing"
                    :guest-mode="!designer"
                    @activate="emit('inline-activate')"
                  />
                  <CurvedText
                    v-else-if="isCurved(el)"
                    :el="el"
                    :text="shown(el) || ' '"
                  />
                  <template v-else>{{ shown(el) || "\u00A0" }}</template>
                </div>
              </div>
            </template>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ps-stage {
  position: absolute;
  top: 0;
  left: 0;
  width: 360px;
  transform-origin: top left;
  background-size: cover;
  background-position: center;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ps-bgov {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.ps-layer {
  z-index: 1;
}
.ps-panel {
  position: absolute;
  z-index: 2;
  pointer-events: none;
}
.ps-panel-ring {
  position: absolute;
  inset: 0;
  display: block;
}
.ps-flow {
  position: relative;
  z-index: 3;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  box-sizing: border-box;
  overflow-y: auto;
  display: flex;
  scrollbar-width: none;
  overscroll-behavior: contain;
}
.ps-flow::-webkit-scrollbar {
  display: none;
}
.ps-inner {
  margin: auto;
  width: 100%;
}
/* flow tidak menangkap klik di area kosong → dekorasi di belakangnya tetap bisa diklik/digeser (mode desainer) */
.ps-flow,
.ps-inner {
  pointer-events: none;
}
.ps-inner > *,
.ps-grp > *,
.ps-kotak,
.ps-kotak > *,
.ps-cell > * {
  pointer-events: auto;
}
.ps-grp,
.ps-cell:not(.grid) {
  display: contents;
}
.ps-cell.grid {
  min-width: 0;
}
.ps-kotak.editable {
  cursor: pointer;
  outline: 1px dashed transparent;
  outline-offset: 4px;
  transition: outline-color 0.15s;
}
.ps-kotak.editable:hover {
  outline-color: rgba(47, 198, 218, 0.9);
}
.ps-stage.auto .ps-flow {
  overflow: visible;
  min-height: auto;
}
.ps-el {
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.ps-el.editable,
.ps-img.editable,
.ps-btnwrap.editable,
.ps-rsvp.editable,
.ps-box.editable {
  cursor: pointer;
  border-radius: 4px;
  outline: 1px dashed transparent;
  outline-offset: 4px;
  transition: outline-color 0.15s;
}
.ps-el.editable:hover,
.ps-img.editable:hover,
.ps-btnwrap.editable:hover,
.ps-rsvp.editable:hover,
.ps-box.editable:hover {
  outline-color: rgba(47, 198, 218, 0.9);
}
/* 5 detik pertama (class .hint): garis tepi → elemen bisa diedit. Tanpa `animation` supaya animasi masuk tidak tertimpa/terulang */
.ps-stage.hint .ps-el.editable,
.ps-stage.hint .ps-img.editable,
.ps-stage.hint .ps-btnwrap.editable,
.ps-stage.hint .ps-rsvp.editable,
.ps-stage.hint .ps-layer.editable,
.ps-stage.hint .ps-box.editable,
.ps-stage.hint .ps-kotak.editable {
  outline-color: rgba(47, 198, 218, 0.9);
}
.ps-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.ps-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 600 13px sans-serif;
  color: rgba(0, 0, 0, 0.4);
}
.ps-frame-img {
  position: absolute;
  inset: -12%;
  width: 124%;
  height: 124%;
  max-width: none;
  object-fit: contain;
  pointer-events: none;
}
.ps-empty-hint {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 44px;
  text-align: center;
  pointer-events: none;
  color: rgba(0, 0, 0, 0.4);
  font: 700 15px sans-serif;
}
.ps-empty-hint small {
  font-weight: 500;
  font-size: 12.5px;
  line-height: 1.4;
}
.ps-layer {
  pointer-events: none;
}
.ps-layer img {
  width: 100%;
  height: auto;
  display: block;
}
.ps-layer.editable {
  pointer-events: auto;
  cursor: grab;
  touch-action: pan-y;
  outline: 1px dashed transparent;
  outline-offset: 2px;
}
.ps-layer.editable:hover {
  outline-color: rgba(47, 198, 218, 0.9);
}
</style>

<!-- Animasi masuk & loop standar memakai animate.css. Keyframes di bawah hanya gerakan khusus tema (wave/float/fly) — HARUS global (tanpa scoped) karena namanya dipasang lewat inline style -->
<style>
@keyframes ps-wave-left {
  from {
    transform: rotate(-2deg);
  }
  to {
    transform: rotate(5deg);
  }
}
@keyframes ps-wave-right {
  from {
    transform: rotate(2deg);
  }
  to {
    transform: rotate(-5deg);
  }
}
@keyframes ps-fly {
  from {
    transform: translate(-120%, -60px);
  }
  to {
    transform: translate(420px, 60px);
  }
}
@keyframes ps-float {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-8px);
  }
}
/* Animasi masuk dibuat HALUS: gerak pendek (bukan 100% lebar elemen seperti bawaan animate.css) + easing lembut */
@keyframes ps-in-left {
  from {
    opacity: 0;
    transform: translate3d(-34px, 0, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes ps-in-right {
  from {
    opacity: 0;
    transform: translate3d(34px, 0, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes ps-in-down {
  from {
    opacity: 0;
    transform: translate3d(0, -24px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes ps-in-up {
  from {
    opacity: 0;
    transform: translate3d(0, 24px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes ps-in-zoom {
  from {
    opacity: 0;
    transform: scale3d(0.9, 0.9, 1);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.ps-stage .animate__fadeInLeft {
  animation-name: ps-in-left;
}
.ps-stage .animate__fadeInRight {
  animation-name: ps-in-right;
}
.ps-stage .animate__fadeInDown {
  animation-name: ps-in-down;
}
.ps-stage .animate__fadeInUp {
  animation-name: ps-in-up;
}
.ps-stage .animate__zoomIn {
  animation-name: ps-in-zoom;
}
.ps-stage .animate__fadeIn,
.ps-stage .animate__fadeInLeft,
.ps-stage .animate__fadeInRight,
.ps-stage .animate__fadeInDown,
.ps-stage .animate__fadeInUp,
.ps-stage .animate__zoomIn {
  animation-timing-function: cubic-bezier(0.22, 0.61, 0.36, 1);
}
@media (prefers-reduced-motion: reduce) {
  .ps-stage * {
    animation: none !important;
  }
}
.ps-stage.still,
.ps-stage.still *:not(.pm-Play):not(.pm-Play *) {
  animation: none !important;
} /* .pm-Play = elemen yang animasinya sedang dipratinjau (lihat utils/anim-rePlay.js) */
</style>
