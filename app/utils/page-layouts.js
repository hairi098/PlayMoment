// utils/page-layouts.js
// Katalog layout "Tambah Halaman" — meniru kategori & variasi layout referensi (Opening, Quotes, Love Story,
// Mempelai, Acara, Maps, Rundown, Gallery, Gift, dst). Foto sementara memakai placeholder "No Image".
// Tiap layout = build() yang membuat halaman BARU (id unik). Tambah layout = tambah satu baris L(...) di bawah.
import {
  PAGE_FONTS,
  DEFAULT_TEXT,
  THEME_PANEL,
  staggerAnim,
  THEME_FILES,
  themeAsset,
  softDecorLayers,
  newPageId,
  newTextElement,
  newImageElement,
  newButtonElement,
  newInstagramElement,
  newRsvpElement,
  newCountdownElement,
  newGiftCardElement,
  newBoxElement,
  newGalleryElement,
  newMapElement,
  newMapButtonElement,
  blankPage,
} from "~/utils/page-defaults";

const DARK = "#4a3a3a";
const ACCENT = "#b76b78";
const SCRIPT = PAGE_FONTS[0].value; // Great Vibes
const DISPlay = PAGE_FONTS[1].value; // Cormorant Garamond
const SANS = PAGE_FONTS[7].value; // Work Sans
const D = DEFAULT_TEXT;

// Placeholder foto (SVG inline, tanpa file/jaringan)
// File ada di public/images/no-image.svg (path biasa, supaya selalu lolos validasi URL foto)
export const NO_IMAGE = "/images/no-image.svg";

const T = (text, o = {}) =>
  newTextElement({ text, font: SANS, color: DARK, ...o });
const N = (text, o = {}) =>
  T(text, { font: DISPlay, size: 32, color: ACCENT, ...o });
const S = (text, o = {}) =>
  T(text, { font: SCRIPT, size: 40, color: ACCENT, ...o });
// Frame "ornate" (emas, tebal) dimatikan supaya tampilan bersih/profesional. Ganti nilai ini kalau ada frame tipis lain di page-defaults.
const PHOTO_FRAME = "none";
const PHOTO = (o = {}) => {
  const e = newImageElement({
    shape: "oval",
    w: 170,
    h: 220,
    frame: "none",
    src: NO_IMAGE,
    ...o,
  });
  if (e.frame === "ornate") e.frame = PHOTO_FRAME;
  return e;
};
const IG = (bind, o = {}) =>
  newInstagramElement({ bindUrl: bind, bg: ACCENT, mt: 10, ...o }); // tersembunyi di undangan kalau IG belum diisi
const BTN = (label, o = {}) =>
  newButtonElement({ label, action: "link", bg: ACCENT, mt: 14, ...o });

// Panel (lengkung) = bawaan tema (THEME_PANEL di page-defaults). Semua template mengikuti tema:
// tema punya panel → semua template punya; tema tanpa panel (shape "none") → semua template tanpa panel.
const NO_PANEL = {
  shape: "none",
  color: "#ffffff",
  alpha: 1,
  border: "",
  borderW: 2,
};
const BASE = {
  bgColor: "#efe6d8",
  bgImage: themeAsset(THEME_FILES.bgPage),
  decor: null, // null = semua dekorasi tema, [] = tanpa dekorasi
};
const page = (name, icon, elements, design = {}) => {
  const d = { ...BASE, ...design };
  return {
    id: newPageId(),
    name,
    icon,
    visible: true,
    bg: { color: d.bgColor, image: d.bgImage },
    panel:
      THEME_PANEL.shape === "none"
        ? { ...NO_PANEL }
        : { ...THEME_PANEL, ...(d.square ? { square: true } : {}) }, // ikut tema; halaman Gift: persegi
    elements: [...staggerAnim(elements), ...softDecorLayers(d.decor)],
  };
};
const COVER = { bgImage: themeAsset(THEME_FILES.bgCover) };

export const LAYOUT_CATEGORIES = [
  "Opening",
  "Quotes",
  "Salam",
  "Mengundang",
  "Profil",
  "Mempelai",
  "Love Story",
  "Acara",
  "Maps",
  "Rundown",
  "Gallery",
  "Video",
  "Live",
  "Gift",
  "Contact",
  "Dresscode",
  "Protokol",
  "Adab",
  "Filter",
  "RSVP",
  "Thanks",
];

export const LAYOUTS = [];
const counter = {};
// L(kategori, label, namaHalaman, ikon, () => elemen[], desain?) — key otomatis "<kategori>-<n>"
function L(category, label, name, icon, els, design) {
  const n = (counter[category] = (counter[category] || 0) + 1);
  LAYOUTS.push({
    key: `${category.toLowerCase().replace(/\s+/g, "")}-${n}`,
    category,
    label,
    solo: name === "Mempelai Wanita" || name === "Mempelai Pria", // layout 1 mempelai saja → tidak dipakai di modal Tema 1 (selalu pria + wanita)
    build: () =>
      page(
        name,
        icon,
        els(),
        design || (category === "Gift" ? { square: true } : undefined),
      ),
  });
}

// ───────── Opening (15) ─────────
const SHAPES = [
  ["oval", "Oval"],
  ["arch", "Lengkung"],
  ["rect", "Kotak"],
];
L(
  "Opening",
  "Cover Klasik",
  "Opening",
  "mail-open",
  () => [
    T(D.weddingSub, { size: 14.4 }),
    N(D.nama1, { size: 60, mt: 14 }),
    T(D.weddingAmpersand, { font: SCRIPT, size: 24, color: ACCENT }),
    N(D.nama2, { size: 60 }),
    T(D.kepadaYth, { size: 14, mt: 28 }),
    T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 18,
    }),
  ],
  COVER,
);
SHAPES.forEach(([shape, nm]) =>
  L(
    "Opening",
    `Cover Foto ${nm}`,
    "Opening",
    "mail-open",
    () => [
      T(D.weddingSub, { size: 14, mt: 10 }),
      PHOTO({ shape, w: 200, h: 260, frame: "ornate", mt: 14 }),
      N(`${D.nama1} & ${D.nama2}`, { size: 38, mt: 16 }),
      T(D.tanggalAkad, { size: 13.5, mt: 4 }),
      T(D.kepadaYth, { size: 13, mt: 18 }),
      T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4 }),
      newButtonElement({
        label: D.openingBtnText,
        action: "next",
        bg: ACCENT,
        mt: 16,
      }),
    ],
    COVER,
  ),
);
L(
  "Opening",
  "Cover Script",
  "Opening",
  "mail-open",
  () => [
    T("The Wedding of", { font: DISPlay, size: 20, mt: 20 }),
    S(D.nama1, { size: 64, mt: 10 }),
    S("&", { size: 36 }),
    S(D.nama2, { size: 64 }),
    T(D.tanggalAkad, { size: 14, mt: 18 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 20,
    }),
  ],
  COVER,
);
L(
  "Opening",
  "Cover Tamu",
  "Opening",
  "mail-open",
  () => [
    PHOTO({ w: 220, h: 150, shape: "rect", frame: "ornate" }),
    N(`${D.nama1} & ${D.nama2}`, { size: 36, mt: 16 }),
    T("Kepada Yth. Bapak/Ibu/Saudara/i", { size: 12.5, mt: 24 }),
    T("{{nama_tamu}}", { size: 18, bold: true, color: ACCENT, mt: 4 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 18,
    }),
  ],
  COVER,
);
L(
  "Opening",
  "Cover Polos",
  "Opening",
  "mail-open",
  () => [
    T("SAVE THE DATE", { size: 13, color: ACCENT, bold: true, mt: 30 }),
    T(D.nama1, { font: DISPlay, size: 54 }),
    T("&", { font: SCRIPT, size: 30, color: ACCENT }),
    T(D.nama2, { font: DISPlay, size: 54 }),
    T(D.tanggalAkad, { size: 14, mt: 14 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 22,
    }),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Foto Penuh",
  "Opening",
  "mail-open",
  () => [
    PHOTO({ w: 240, h: 320, shape: "arch" }),
    N(`${D.nama1} & ${D.nama2}`, { size: 34, mt: 14 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 14,
    }),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Undangan",
  "Opening",
  "mail-open",
  () => [
    T("Undangan Pernikahan", { font: DISPlay, size: 22, mt: 20 }),
    PHOTO({ w: 150, h: 150, shape: "oval", frame: "ornate", mt: 14 }),
    S(`${D.nama1} & ${D.nama2}`, { size: 44, mt: 14 }),
    T(D.kepadaYth, { size: 13, mt: 16 }),
    T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4 }),
    newButtonElement({
      label: D.openingBtnText,
      action: "next",
      bg: ACCENT,
      mt: 16,
    }),
  ],
  COVER,
);

// ── Helper layout tambahan (mengikuti referensi) ──
const UP = (s) => String(s || "").toUpperCase();
const INI = (s) =>
  String(s || "")
    .trim()
    .charAt(0)
    .toUpperCase() || "A";
const KEPADA = (o = {}) => [
  T(D.kepadaYth, { size: 13, mt: 18, ...o }),
  T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4 }),
];
const OPEN_BTN = (o = {}) =>
  newButtonElement({
    label: D.openingBtnText,
    action: "next",
    bg: ACCENT,
    mt: 16,
    ...o,
  });
// Countdown ASLI (menghitung mundur ke tanggal acara; diatur lewat "Atur Countdown" di editor).
const COUNTDOWN = (o = {}) => newCountdownElement({ bg: ACCENT, mt: 16, ...o });
// Kartu gift premium (chip, logo bank, nomor rekening, atas nama) — semua bisa diedit.
const GC = (o = {}) => newGiftCardElement({ mt: 14, ...o });
const OUTLINE = () => ({ ...NO_PANEL }); // dulu panel garis tepi lengkung; sekarang tanpa panel (panel = bawaan tema)

L(
  "Opening",
  "Cover Foto Bulat",
  "Opening",
  "mail-open",
  () => [
    T("Wedding Invitation", { size: 12, mt: 24 }),
    T(`${D.nama1} & ${D.nama2}`, {
      font: DISPlay,
      size: 28,
      bold: true,
      color: DARK,
      mt: 6,
    }),
    PHOTO({ w: 170, h: 170, shape: "oval", frame: "ornate", mt: 18 }),
    ...KEPADA({ mt: 24 }),
    OPEN_BTN(),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Lengkung Nama",
  "Opening",
  "mail-open",
  () => [
    T("THE WEDDING OF", { size: 11, bold: true, mt: 20 }),
    PHOTO({ w: 170, h: 210, shape: "arch", frame: "ornate", mt: 12 }),
    N(`${D.nama1} & ${D.nama2}`, { size: 30, bold: true, color: DARK, mt: 14 }),
    ...KEPADA(),
    OPEN_BTN(),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Oval Garis",
  "Opening",
  "mail-open",
  () => [
    T("YOU ARE INVITED TO THE WEDDING OF", { size: 10.5, bold: true, mt: 40 }),
    T(UP(D.nama1), { font: DISPlay, size: 44, color: DARK, mt: 16 }),
    T("&", { font: SCRIPT, size: 30, color: ACCENT }),
    T(UP(D.nama2), { font: DISPlay, size: 44, color: DARK }),
    T(D.tanggalAkad, { size: 12, mt: 12 }),
    ...KEPADA({ mt: 30 }),
    OPEN_BTN(),
  ],
  { ...COVER, panel: OUTLINE(1.5) },
);
L(
  "Opening",
  "Cover Dear Friend",
  "Opening",
  "mail-open",
  () => [
    T("Dear,", { font: DISPlay, size: 15, mt: 20 }),
    S("{{nama_tamu}}", { size: 40, mt: 2 }),
    PHOTO({ w: 220, h: 170, shape: "rect", frame: "ornate", mt: 14 }),
    T("You are invited to celebrate the wedding of", { size: 11.5, mt: 14 }),
    S(`${D.nama1} & ${D.nama2}`, { size: 36, mt: 6 }),
    OPEN_BTN({ mt: 18 }),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Nama Besar",
  "Opening",
  "mail-open",
  () => [
    PHOTO({ w: 120, h: 120, shape: "oval", frame: "ornate", mt: 20 }),
    T(UP(D.nama1), {
      font: DISPlay,
      size: 42,
      bold: true,
      color: DARK,
      mt: 16,
    }),
    T("dan", { size: 13, mt: 2 }),
    T(UP(D.nama2), { font: DISPlay, size: 42, bold: true, color: DARK, mt: 2 }),
    ...KEPADA({ mt: 26 }),
    OPEN_BTN(),
  ],
  { ...COVER, panel: NO_PANEL },
);
L(
  "Opening",
  "Cover Monogram",
  "Opening",
  "mail-open",
  () => [
    T(INI(D.nama1), {
      font: DISPlay,
      size: 64,
      bold: true,
      color: DARK,
      mt: 24,
    }),
    T(D.nama1, { size: 11 }),
    T("&", { font: SCRIPT, size: 30, color: ACCENT, mt: 2 }),
    T(INI(D.nama2), { font: DISPlay, size: 64, bold: true, color: DARK }),
    T(D.nama2, { size: 11 }),
    ...KEPADA({ mt: 26 }),
    T("di Tempat", { size: 12, mt: 2 }),
    OPEN_BTN(),
  ],
  { ...COVER, panel: NO_PANEL },
);

// ───────── Quotes (12) ─────────
L("Quotes", "Kutipan + Foto", "Quotes", "quote", () => [
  PHOTO({ w: 190, h: 250, frame: "ornate" }),
  T(D.quotesText, { size: 13.5, mt: 18 }),
  T(D.quotesSource, { size: 17, mt: 14 }),
]);
L(
  "Quotes",
  "Kutipan Teks",
  "Quotes",
  "quote",
  () => [
    T("“", { font: SCRIPT, size: 64, color: ACCENT, mt: 40 }),
    T(D.quotesText, { size: 15 }),
    T(D.quotesSource, { font: DISPlay, size: 20, color: ACCENT, mt: 18 }),
  ],
  { panel: NO_PANEL },
);
L("Quotes", "Kutipan Foto Atas", "Quotes", "quote", () => [
  PHOTO({ w: 230, h: 150, shape: "rect" }),
  T("“", { font: SCRIPT, size: 48, color: ACCENT, mt: 10 }),
  T(D.quotesText, { size: 13.5 }),
  T(D.quotesSource, { font: DISPlay, size: 18, color: ACCENT, mt: 12 }),
]);
L("Quotes", "Kutipan Lengkung", "Quotes", "quote", () => [
  PHOTO({ w: 180, h: 240, shape: "arch" }),
  N("Ayat Cinta", { size: 28, mt: 14 }),
  T(D.quotesText, { size: 13, mt: 8 }),
  T(D.quotesSource, { size: 15, mt: 10 }),
]);
L("Quotes", "Kutipan Judul", "Quotes", "quote", () => [
  N("Dengan Penuh Cinta", { size: 32, mt: 24 }),
  T(D.quotesText, { size: 14, mt: 14 }),
  T(D.quotesSource, { size: 16, bold: true, color: ACCENT, mt: 14 }),
]);
L("Quotes", "Kutipan Bulat", "Quotes", "quote", () => [
  PHOTO({ w: 170, h: 170, shape: "oval", frame: "ornate" }),
  T(D.quotesText, { size: 13.5, mt: 18 }),
  T(D.quotesSource, { font: DISPlay, size: 18, color: ACCENT, mt: 12 }),
]);

L(
  "Quotes",
  "Kutipan Foto Penuh",
  "Quotes",
  "quote",
  () => [
    PHOTO({ w: 250, h: 240, shape: "rect" }),
    T("THE WEDDING", {
      font: DISPlay,
      size: 26,
      bold: true,
      color: DARK,
      mt: 14,
    }),
    T(D.tanggalAkad, { size: 13, bold: true, mt: 4 }),
    T(D.quotesText, { size: 11.5, mt: 12 }),
    T(D.quotesSource, { size: 13, bold: true, mt: 8 }),
  ],
  { panel: NO_PANEL },
);
L("Quotes", "Kutipan Script Lengkung", "Quotes", "quote", () => [
  S(`${D.nama1} & ${D.nama2}`, { size: 38, mt: 20 }),
  T(D.quotesSource, { size: 12, bold: true, mt: 10 }),
  T(D.quotesText, { size: 12.5, mt: 8 }),
]);
L("Quotes", "Kutipan Kartu", "Quotes", "quote", () => [
  T(D.quotesSource, { size: 14, bold: true, mt: 20 }),
  T(D.quotesText, { size: 13, mt: 10 }),
]);
L(
  "Quotes",
  "Kutipan Foto Kotak",
  "Quotes",
  "quote",
  () => [
    PHOTO({ w: 220, h: 260, shape: "rect" }),
    T(D.quotesText, { size: 12.5, mt: 16 }),
    T(D.quotesSource, { size: 13, bold: true, mt: 8 }),
  ],
  { panel: NO_PANEL },
);
L(
  "Quotes",
  "Kutipan Monogram",
  "Quotes",
  "quote",
  () => [
    T(`${INI(D.nama1)}${INI(D.nama2)}`, {
      font: DISPlay,
      size: 88,
      color: DARK,
      mt: 20,
    }),
    T(D.quotesText, { size: 12.5, mt: 14 }),
    T(D.quotesSource, { size: 13, bold: true, mt: 8 }),
  ],
  { panel: NO_PANEL },
);
L(
  "Quotes",
  "Kutipan Lengkung Foto",
  "Quotes",
  "quote",
  () => [
    PHOTO({ w: 200, h: 250, shape: "arch" }),
    T(D.quotesText, { size: 12.5, mt: 16 }),
    T(D.quotesSource, { size: 13, bold: true, mt: 8 }),
  ],
  { panel: NO_PANEL },
);

// ───────── Salam (6) ─────────
L("Salam", "Salam Islami", "Salam", "hand-heart", () => [
  T("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", {
    font: DISPlay,
    size: 26,
    color: ACCENT,
    mt: 20,
  }),
  N("Assalamu’alaikum Wr. Wb.", { size: 28, mt: 16 }),
  T(
    "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.",
    { size: 13.5, mt: 12 },
  ),
]);
L("Salam", "Salam Foto", "Salam", "hand-heart", () => [
  PHOTO({ w: 190, h: 190, shape: "oval", frame: "ornate" }),
  N("Assalamu’alaikum", { size: 30, mt: 16 }),
  T(
    "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda ke acara pernikahan kami.",
    { size: 13.5, mt: 10 },
  ),
]);
L(
  "Salam",
  "Salam Umum",
  "Salam",
  "hand-heart",
  () => [
    S("Salam Hangat", { size: 46, mt: 20 }),
    T(
      "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia kami.",
      { size: 14, mt: 14 },
    ),
  ],
  { panel: NO_PANEL },
);

const SALAM_TXT =
  "Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i pada acara resepsi pernikahan anak kami.";
L(
  "Salam",
  "Salam Foto Lengkung Besar",
  "Salam",
  "hand-heart",
  () => [
    PHOTO({ w: 250, h: 300, shape: "arch" }),
    T("Assalamu’alaikum Wr. Wb.", {
      size: 14,
      bold: true,
      color: DARK,
      mt: 16,
    }),
    T(SALAM_TXT, { size: 12.5, mt: 8 }),
  ],
  { panel: NO_PANEL },
);
L(
  "Salam",
  "Salam Foto Kotak",
  "Salam",
  "hand-heart",
  () => [
    PHOTO({ w: 190, h: 190, shape: "rect", mt: 10 }),
    T("Bismillahirrahmanirrahim", { size: 11.5, mt: 16 }),
    T("Assalamu’alaikum Wr. Wb.", { size: 14, bold: true, color: DARK, mt: 4 }),
    T(SALAM_TXT, { size: 12.5, mt: 8 }),
  ],
  { panel: NO_PANEL },
);
L("Salam", "Salam Kartu Foto Oval", "Salam", "hand-heart", () => [
  PHOTO({ w: 150, h: 220, shape: "oval" }),
  T("Assalamu’alaikum Wr. Wb.", { size: 14, bold: true, color: DARK, mt: 14 }),
  T(SALAM_TXT, { size: 12.5, mt: 8 }),
]);

// ───────── Mengundang (2) ─────────
L("Mengundang", "Mengundang", "Mengundang", "mail", () => [
  N("Kami Mengundang", { size: 32, mt: 10 }),
  T(
    "Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara pernikahan kami.",
    { size: 13.5, mt: 12 },
  ),
  S(`${D.nama1} & ${D.nama2}`, { size: 42, mt: 18 }),
]);
L("Mengundang", "Mengundang Foto", "Mengundang", "mail", () => [
  PHOTO({ w: 200, h: 200, shape: "arch", frame: "ornate" }),
  N("Kami Mengundang", { size: 30, mt: 16 }),
  T(
    "Merupakan suatu kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.",
    { size: 13.5, mt: 8 },
  ),
]);

// ───────── Profil (3) ─────────
L("Profil", "Profil Pasangan", "Profil", "users", () => [
  PHOTO({ w: 230, h: 170, shape: "rect", frame: "ornate" }),
  S(`${D.nama1} & ${D.nama2}`, { size: 42, mt: 14 }),
  T("Dua hati yang dipertemukan dalam satu cinta.", { size: 13.5, mt: 8 }),
]);
L("Profil", "Profil Bulat", "Profil", "users", () => [
  PHOTO({ w: 180, h: 180, shape: "oval", frame: "ornate" }),
  N(D.nama1, { size: 36, mt: 14 }),
  T("Putra dari keluarga kami", { size: 13, mt: 4 }),
  T(D.weddingAmpersand, { font: SCRIPT, size: 28, color: ACCENT, mt: 8 }),
  N(D.nama2, { size: 36 }),
]);
L("Profil", "Profil Teks", "Profil", "users", () => [
  N("Tentang Kami", { size: 34, mt: 14 }),
  T("Tuliskan perkenalan singkat tentang kalian berdua di sini.", {
    size: 13.5,
    mt: 12,
  }),
]);

// ───────── Mempelai (15): dua, wanita, pria × bentuk foto ─────────
L("Mempelai", "Dua Mempelai", "Mempelai", "users", () => [
  PHOTO(),
  N(D.brideFull, { size: 30, mt: 12 }),
  T(D.brideOrangTua, { size: 13, mt: 4 }),
  IG("instagramBride", { mt: 8 }),
  T(D.weddingAmpersand, { font: SCRIPT, size: 26, color: ACCENT, mt: 10 }),
  PHOTO({ mt: 8 }),
  N(D.groomFull, { size: 30, mt: 12 }),
  T(D.groomOrangTua, { size: 13, mt: 4 }),
  IG("instagramGroom", { mt: 8 }),
]);
L("Mempelai", "Dua Mempelai Kecil", "Mempelai", "users", () => [
  PHOTO({ w: 130, h: 160, shape: "arch" }),
  N(D.brideFull, { size: 26, mt: 8 }),
  T(D.brideOrangTua, { size: 12 }),
  T("&", { font: SCRIPT, size: 24, color: ACCENT, mt: 6 }),
  PHOTO({ w: 130, h: 160, shape: "arch", mt: 6 }),
  N(D.groomFull, { size: 26, mt: 8 }),
  T(D.groomOrangTua, { size: 12 }),
]);
SHAPES.forEach(([shape, nm]) => {
  L("Mempelai", `Wanita ${nm}`, "Mempelai Wanita", "users", () => [
    PHOTO({ shape, w: 190, h: 250, frame: "ornate" }),
    N(D.brideFull, { size: 32, mt: 16 }),
    T(D.brideOrangTua, { size: 13.5, mt: 6 }),
  ]);
  L("Mempelai", `Pria ${nm}`, "Mempelai Pria", "users", () => [
    PHOTO({ shape, w: 190, h: 250, frame: "ornate" }),
    N(D.groomFull, { size: 32, mt: 16 }),
    T(D.groomOrangTua, { size: 13.5, mt: 6 }),
  ]);
});
L(
  "Mempelai",
  "Wanita Polos",
  "Mempelai Wanita",
  "users",
  () => [
    PHOTO({ w: 170, h: 170, shape: "oval" }),
    S(D.brideFull, { size: 40, mt: 14 }),
    T(D.brideOrangTua, { size: 13, mt: 6 }),
  ],
  { panel: NO_PANEL },
);
L(
  "Mempelai",
  "Pria Polos",
  "Mempelai Pria",
  "users",
  () => [
    PHOTO({ w: 170, h: 170, shape: "oval" }),
    S(D.groomFull, { size: 40, mt: 14 }),
    T(D.groomOrangTua, { size: 13, mt: 6 }),
  ],
  { panel: NO_PANEL },
);
L("Mempelai", "Wanita Judul", "Mempelai Wanita", "users", () => [
  T("Mempelai Wanita", { size: 13, color: ACCENT, bold: true, mt: 10 }),
  PHOTO({ w: 200, h: 200, shape: "rect", frame: "ornate", mt: 10 }),
  N(D.brideFull, { size: 30, mt: 14 }),
  T(D.brideOrangTua, { size: 13, mt: 6 }),
  IG("instagramBride"),
]);
L("Mempelai", "Pria Judul", "Mempelai Pria", "users", () => [
  T("Mempelai Pria", { size: 13, color: ACCENT, bold: true, mt: 10 }),
  PHOTO({ w: 200, h: 200, shape: "rect", frame: "ornate", mt: 10 }),
  N(D.groomFull, { size: 30, mt: 14 }),
  T(D.groomOrangTua, { size: 13, mt: 6 }),
  IG("instagramGroom"),
]);
L("Mempelai", "Pasangan 1 Foto", "Mempelai", "users", () => [
  PHOTO({ w: 230, h: 170, shape: "rect", frame: "ornate" }),
  N(D.brideFull, { size: 26, mt: 12 }),
  T(D.brideOrangTua, { size: 12 }),
  T("&", { font: SCRIPT, size: 24, color: ACCENT, mt: 4 }),
  N(D.groomFull, { size: 26 }),
  T(D.groomOrangTua, { size: 12 }),
]);
L(
  "Mempelai",
  "Pasangan Teks",
  "Mempelai",
  "users",
  () => [
    N(D.brideFull, { size: 32, mt: 20 }),
    T(D.brideOrangTua, { size: 13 }),
    T("&", { font: SCRIPT, size: 30, color: ACCENT, mt: 10 }),
    N(D.groomFull, { size: 32, mt: 10 }),
    T(D.groomOrangTua, { size: 13 }),
  ],
  { panel: NO_PANEL },
);
L("Mempelai", "Wanita Lengkung Besar", "Mempelai Wanita", "users", () => [
  PHOTO({ shape: "arch", w: 230, h: 300 }),
  N(D.brideFull, { size: 30, mt: 12 }),
  T(D.brideOrangTua, { size: 13, mt: 4 }),
  IG("instagramBride"),
]);
L("Mempelai", "Pria Lengkung Besar", "Mempelai Pria", "users", () => [
  PHOTO({ shape: "arch", w: 230, h: 300 }),
  N(D.groomFull, { size: 30, mt: 12 }),
  T(D.groomOrangTua, { size: 13, mt: 4 }),
  IG("instagramGroom"),
]);

// ───────── Mempelai: pasangan (wanita + pria dalam satu layout) — dipakai Tema 1 menggantikan layout 1 mempelai ─────────
SHAPES.forEach(([shape, nm]) =>
  L("Mempelai", `Pasangan ${nm}`, "Mempelai", "users", () => [
    PHOTO({ shape, w: 190, h: 250, frame: "ornate" }),
    N(D.brideFull, { size: 32, mt: 16 }),
    T(D.brideOrangTua, { size: 13.5, mt: 6 }),
    T(D.weddingAmpersand, { font: SCRIPT, size: 28, color: ACCENT, mt: 14 }),
    PHOTO({ shape, w: 190, h: 250, frame: "ornate", mt: 14 }),
    N(D.groomFull, { size: 32, mt: 16 }),
    T(D.groomOrangTua, { size: 13.5, mt: 6 }),
  ]),
);
L(
  "Mempelai",
  "Pasangan Polos",
  "Mempelai",
  "users",
  () => [
    PHOTO({ w: 170, h: 170, shape: "oval" }),
    S(D.brideFull, { size: 40, mt: 14 }),
    T(D.brideOrangTua, { size: 13, mt: 6 }),
    T(D.weddingAmpersand, { font: SCRIPT, size: 28, color: ACCENT, mt: 12 }),
    PHOTO({ w: 170, h: 170, shape: "oval", mt: 12 }),
    S(D.groomFull, { size: 40, mt: 14 }),
    T(D.groomOrangTua, { size: 13, mt: 6 }),
  ],
  { panel: NO_PANEL },
);
L("Mempelai", "Pasangan Judul", "Mempelai", "users", () => [
  T("Mempelai Wanita", { size: 13, color: ACCENT, bold: true, mt: 10 }),
  PHOTO({ w: 200, h: 200, shape: "rect", frame: "ornate", mt: 10 }),
  N(D.brideFull, { size: 30, mt: 14 }),
  T(D.brideOrangTua, { size: 13, mt: 6 }),
  IG("instagramBride"),
  T(D.weddingAmpersand, { font: SCRIPT, size: 28, color: ACCENT, mt: 14 }),
  T("Mempelai Pria", { size: 13, color: ACCENT, bold: true, mt: 10 }),
  PHOTO({ w: 200, h: 200, shape: "rect", frame: "ornate", mt: 10 }),
  N(D.groomFull, { size: 30, mt: 14 }),
  T(D.groomOrangTua, { size: 13, mt: 6 }),
  IG("instagramGroom"),
]);
L("Mempelai", "Pasangan Lengkung Besar", "Mempelai", "users", () => [
  PHOTO({ shape: "arch", w: 230, h: 300 }),
  N(D.brideFull, { size: 30, mt: 12 }),
  T(D.brideOrangTua, { size: 13, mt: 4 }),
  IG("instagramBride"),
  T(D.weddingAmpersand, { font: SCRIPT, size: 28, color: ACCENT, mt: 14 }),
  PHOTO({ shape: "arch", w: 230, h: 300, mt: 14 }),
  N(D.groomFull, { size: 30, mt: 12 }),
  T(D.groomOrangTua, { size: 13, mt: 4 }),
  IG("instagramGroom"),
]);

// ───────── Love Story (6) ─────────
L("Love Story", "Kisah Cinta", "Love Story", "book-open", () => [
  N("Kisah Kami", { size: 34 }),
  PHOTO({ w: 200, h: 140, shape: "rect", frame: "ornate", mt: 14 }),
  T("Pertama Bertemu", {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 16,
  }),
  T(
    "Tuliskan kisah singkat kalian di sini. Bagaimana pertama kali bertemu, saling mengenal, hingga memutuskan untuk melangkah bersama.",
    { size: 13.5, mt: 6 },
  ),
]);
L("Love Story", "Kisah Dua Babak", "Love Story", "book-open", () => [
  N("Perjalanan Cinta", { size: 30 }),
  T("2020", { font: DISPlay, size: 22, bold: true, color: ACCENT, mt: 14 }),
  T("Awal pertemuan kami.", { size: 13.5 }),
  T("2023", { font: DISPlay, size: 22, bold: true, color: ACCENT, mt: 12 }),
  T("Memutuskan untuk serius.", { size: 13.5 }),
  T("2026", { font: DISPlay, size: 22, bold: true, color: ACCENT, mt: 12 }),
  T("Melangkah ke pelaminan.", { size: 13.5 }),
]);
L("Love Story", "Kisah Foto Bulat", "Love Story", "book-open", () => [
  PHOTO({ w: 160, h: 160, shape: "oval", frame: "ornate" }),
  N("Awal Kisah", { size: 30, mt: 14 }),
  T("Ceritakan bagaimana kalian bertemu dan jatuh cinta.", {
    size: 13.5,
    mt: 8,
  }),
  PHOTO({ w: 160, h: 160, shape: "oval", frame: "ornate", mt: 18 }),
  N("Menuju Pelaminan", { size: 30, mt: 14 }),
  T("Ceritakan momen lamaran dan persiapan hari bahagia.", {
    size: 13.5,
    mt: 8,
  }),
]);

const LS = [
  [
    "First Meet (2013)",
    "Agustus 2013, kami pertama kali bertemu saat Ospek Perkuliahan.",
  ],
  [
    "Relationship (2016)",
    "25 Februari 2016, kami memutuskan untuk menjalin hubungan.",
  ],
  ["Engagement (2021)", "25 Februari 2021, kami mengikat janji lewat lamaran."],
  [
    "Married (2021)",
    "09 Oktober 2021, kami menyempurnakan ibadah dalam pernikahan.",
  ],
];
L(
  "Love Story",
  "Love Story Teks",
  "Love Story",
  "book-open",
  () => [
    T("LOVE STORY", { font: DISPlay, size: 28, color: DARK, mt: 14 }),
    ...LS.flatMap(([t, d], i) => [
      T(t, { size: 13, bold: true, color: DARK, mt: i ? 14 : 18 }),
      T(d, { size: 11.5, mt: 4 }),
    ]),
  ],
  { panel: NO_PANEL },
);
L("Love Story", "Love Story Foto", "Love Story", "book-open", () => [
  N("Our Love Story", { size: 28, color: DARK }),
  ...LS.flatMap(([t, d], i) => [
    PHOTO({ w: 110, h: 62, shape: "rect", mt: i ? 12 : 14 }),
    T(t, { size: 12.5, bold: true, color: DARK, mt: 6 }),
    T(d, { size: 11, mt: 2 }),
  ]),
]);
L(
  "Love Story",
  "Love Story Timeline",
  "Love Story",
  "book-open",
  () => [
    N("Our Love Story", { size: 28, color: DARK }),
    ...LS.flatMap(([t, d], i) => [
      ...(i ? [T("│", { size: 16, color: ACCENT, mt: 4 })] : []),
      T("●", { size: 12, color: ACCENT, mt: i ? 2 : 14 }),
      T(t, { size: 13, bold: true, color: DARK, mt: 2 }),
      T(d, { size: 11.5, mt: 2 }),
    ]),
  ],
  { panel: NO_PANEL },
);

// ───────── Acara (26) ─────────
const AKAD = () => [
  T(D.tanggalAkad, { size: 14, mt: 6 }),
  T(D.waktuAkad, { size: 14 }),
  T(D.lokasiAkad, { size: 14, bold: true, mt: 4 }),
  T(D.alamatAkad, { size: 13 }),
];
const RESEPSI = () => [
  T(D.tanggalResepsi, { size: 14, mt: 6 }),
  T(D.waktuResepsi, { size: 14 }),
  T(D.lokasiResepsi, { size: 14, bold: true, mt: 4 }),
  T(D.alamatResepsi, { size: 13 }),
];
L("Acara", "Akad & Resepsi", "Acara", "calendar-heart", () => [
  N("Akad Nikah", { size: 30 }),
  ...AKAD(),
  BTN("Lihat Lokasi", { bindUrl: "mapsAkad" }),
  N("Resepsi", { size: 30, mt: 28 }),
  ...RESEPSI(),
  BTN("Lihat Lokasi", { bindUrl: "mapsResepsi" }),
]);
L("Acara", "Satu Acara", "Acara", "calendar-heart", () => [
  N("Resepsi", { size: 36 }),
  T("Sabtu", { font: DISPlay, size: 22, mt: 14 }),
  T("19", { font: DISPlay, size: 72, color: ACCENT, bold: true }),
  T("Desember 2026", { font: DISPlay, size: 22 }),
  T(D.waktuResepsi, { size: 14, mt: 12 }),
  T(D.lokasiResepsi, { size: 14, bold: true, mt: 10 }),
  T(D.alamatResepsi, { size: 13 }),
]);
L("Acara", "Akad Saja", "Acara", "calendar-heart", () => [
  N("Akad Nikah", { size: 34 }),
  ...AKAD(),
  BTN("Lihat Lokasi", { bindUrl: "mapsAkad" }),
]);
L("Acara", "Resepsi Saja", "Acara", "calendar-heart", () => [
  N("Resepsi", { size: 34 }),
  ...RESEPSI(),
  BTN("Lihat Lokasi", { bindUrl: "mapsResepsi" }),
]);
L("Acara", "Acara Foto", "Acara", "calendar-heart", () => [
  PHOTO({ w: 230, h: 140, shape: "rect", frame: "ornate" }),
  N("Resepsi", { size: 30, mt: 14 }),
  ...RESEPSI(),
]);
L("Acara", "Acara Tanggal Besar", "Acara", "calendar-heart", () => [
  N("Save The Date", { size: 30 }),
  T("19", { font: DISPlay, size: 88, color: ACCENT, bold: true, mt: 6 }),
  T("Desember 2026", { font: DISPlay, size: 24 }),
  T("Sabtu • 10.00 WIB", { size: 14, mt: 10 }),
]);
L("Acara", "Acara Dua Kartu", "Acara", "calendar-heart", () => [
  T("Akad", { font: DISPlay, size: 26, bold: true, color: ACCENT }),
  T("08.00 WIB", { size: 14 }),
  T(D.lokasiAkad, { size: 13 }),
  T("•", { size: 20, color: ACCENT, mt: 12 }),
  T("Resepsi", { font: DISPlay, size: 26, bold: true, color: ACCENT, mt: 12 }),
  T("11.00 WIB", { size: 14 }),
  T(D.lokasiResepsi, { size: 13 }),
]);
L("Acara", "Acara Timeline", "Acara", "calendar-heart", () => [
  N("Waktu & Tempat", { size: 30 }),
  T("Sabtu, 19 Desember 2026", { size: 14, mt: 10 }),
  T("08.00", { font: DISPlay, size: 22, bold: true, color: ACCENT, mt: 14 }),
  T("Akad Nikah", { size: 14 }),
  T("11.00", { font: DISPlay, size: 22, bold: true, color: ACCENT, mt: 12 }),
  T("Resepsi", { size: 14 }),
]);
L(
  "Acara",
  "Acara Script",
  "Acara",
  "calendar-heart",
  () => [
    S("Hari Bahagia", { size: 46 }),
    T(D.tanggalResepsi, { font: DISPlay, size: 22, mt: 10 }),
    T(D.waktuResepsi, { size: 14 }),
    T(D.lokasiResepsi, { size: 14, bold: true, mt: 8 }),
    T(D.alamatResepsi, { size: 13 }),
  ],
  { panel: NO_PANEL },
);
L("Acara", "Acara Lengkung", "Acara", "calendar-heart", () => [
  PHOTO({ w: 190, h: 230, shape: "arch", frame: "ornate" }),
  N("Akad & Resepsi", { size: 28, mt: 14 }),
  T(D.tanggalAkad, { size: 14, mt: 6 }),
  T(D.lokasiResepsi, { size: 14, bold: true, mt: 4 }),
]);
L("Acara", "Acara Hitung Mundur", "Acara", "calendar-heart", () => [
  N("Menuju Hari Bahagia", { size: 28 }),
  T("19 Desember 2026", { font: DISPlay, size: 26, bold: true, mt: 10 }),
  COUNTDOWN({ mt: 14 }),
]);
L("Acara", "Acara Ringkas", "Acara", "calendar-heart", () => [
  N("Acara Pernikahan", { size: 30 }),
  T(D.tanggalAkad, { size: 14, mt: 12 }),
  T(D.waktuAkad, { size: 14 }),
  T(D.lokasiAkad, { size: 14, bold: true, mt: 6 }),
  BTN("Lihat Lokasi", { bindUrl: "mapsAkad" }),
]);

// ── Acara dengan countdown asli ──
L("Acara", "Hitung Mundur Kotak", "Acara", "calendar-heart", () => [
  T("yang InsyaAllah akan diselenggarakan pada:", { size: 13 }),
  S("Sabtu", { size: 46, mt: 6 }),
  T("19.12.26", { font: DISPlay, size: 44, bold: true, color: ACCENT }),
  T("Akad Nikah", { size: 13, bold: true, color: ACCENT, mt: 14 }),
  T(D.waktuAkad, { size: 13 }),
  T("Resepsi", { size: 13, bold: true, color: ACCENT, mt: 10 }),
  T(D.waktuResepsi, { size: 13 }),
  T("Bertempat di", { size: 11.5, italic: true, mt: 14 }),
  T(D.lokasiAkad, { size: 14, bold: true, color: ACCENT }),
  T(D.alamatAkad, { size: 12.5 }),
  COUNTDOWN({ mt: 16 }),
]);
L("Acara", "Hitung Mundur Polos", "Acara", "calendar-heart", () => [
  N("Menghitung Hari", { size: 32 }),
  T(D.tanggalAkad, { size: 14, mt: 8 }),
  COUNTDOWN({ mt: 18, size: 22 }),
  BTN("Lihat Lokasi", { bindUrl: "mapsAkad", mt: 16 }),
]);
L("Acara", "Hitung Mundur Foto", "Acara", "calendar-heart", () => [
  PHOTO({ w: 230, h: 140, shape: "rect", frame: "ornate" }),
  N("Save The Date", { size: 28, mt: 14 }),
  T(D.tanggalAkad, {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 6,
  }),
  T(D.waktuAkad, { size: 13 }),
  COUNTDOWN({ mt: 14 }),
]);
L("Acara", "Hitung Mundur Lengkung", "Acara", "calendar-heart", () => [
  PHOTO({ w: 180, h: 220, shape: "arch", frame: "ornate" }),
  N("Menuju Hari Bahagia", { size: 26, mt: 14 }),
  T(D.tanggalResepsi, { size: 13.5, mt: 4 }),
  COUNTDOWN({ mt: 12 }),
]);

L("Acara", "Acara Formal Hitung Mundur", "Acara", "calendar-heart", () => [
  T("Yang terhormat", { size: 11.5, mt: 8 }),
  T("Bapak/Ibu/Saudara/i beserta keluarga", { size: 11.5 }),
  T("Sabtu", { font: DISPlay, size: 28, color: DARK, mt: 14 }),
  T("19.12.26", { font: DISPlay, size: 44, bold: true, color: ACCENT }),
  T("Akad Nikah", { size: 12.5, bold: true, color: DARK, mt: 12 }),
  T(D.waktuAkad, { size: 12.5 }),
  T("Resepsi", { size: 12.5, bold: true, color: DARK, mt: 8 }),
  T(D.waktuResepsi, { size: 12.5 }),
  T(D.lokasiResepsi, { size: 13, bold: true, mt: 12 }),
  T(D.alamatResepsi, { size: 12 }),
  COUNTDOWN(),
]);
L("Acara", "Acara Foto Tanggal", "Acara", "calendar-heart", () => [
  PHOTO({ w: 230, h: 130, shape: "rect" }),
  N("Akad Nikah", { size: 28, color: DARK, mt: 12 }),
  T(D.tanggalAkad, {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 8,
  }),
  T(D.waktuAkad, { size: 13 }),
  T("Lokasi Acara", { size: 12, bold: true, color: DARK, mt: 12 }),
  T(D.lokasiAkad, { size: 13, bold: true }),
  T(D.alamatAkad, { size: 12 }),
  BTN("Link Google Maps", { bindUrl: "mapsAkad", mt: 10 }),
]);
L(
  "Acara",
  "Acara Bingkai Garis",
  "Acara",
  "calendar-heart",
  () => [
    T("AKAD NIKAH", {
      font: DISPlay,
      size: 28,
      bold: true,
      color: DARK,
      mt: 30,
    }),
    T("SABTU", { size: 12, bold: true, mt: 12 }),
    T("19", { font: DISPlay, size: 64, bold: true, color: DARK }),
    T("DESEMBER 2026", { size: 13, bold: true }),
    T(D.waktuAkad, { size: 12.5, mt: 10 }),
    T(D.lokasiAkad, { size: 13, bold: true, mt: 12 }),
    T(D.alamatAkad, { size: 12 }),
    BTN("Lihat Lokasi", { bindUrl: "mapsAkad", mt: 12 }),
  ],
  { panel: OUTLINE(2) },
);
L("Acara", "Acara Timeline Foto", "Acara", "calendar-heart", () => [
  N("Timeline & Location", { size: 26, color: DARK }),
  PHOTO({ w: 210, h: 90, shape: "rect", mt: 14 }),
  T("Akad Nikah", {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 8,
  }),
  T(`${D.tanggalAkad} • ${D.waktuAkad}`, { size: 12.5 }),
  T(D.lokasiAkad, { size: 12.5 }),
  BTN("Buka Google Maps", { bindUrl: "mapsAkad", mt: 8 }),
  PHOTO({ w: 210, h: 90, shape: "rect", mt: 16 }),
  T("Resepsi", { font: DISPlay, size: 20, bold: true, color: ACCENT, mt: 8 }),
  T(`${D.tanggalResepsi} • ${D.waktuResepsi}`, { size: 12.5 }),
  T(D.lokasiResepsi, { size: 12.5 }),
  BTN("Buka Google Maps", { bindUrl: "mapsResepsi", mt: 8 }),
]);
L("Acara", "Acara Peta Hitung Mundur", "Acara", "calendar-heart", () => [
  N("Waktu & Tempat", { size: 28, color: DARK }),
  T(D.tanggalResepsi, { size: 14, mt: 8 }),
  COUNTDOWN({ mt: 10 }),
  T(D.waktuResepsi, { size: 13, mt: 8 }),
  PHOTO({ w: 240, h: 120, shape: "rect", mt: 14 }),
  T(D.lokasiResepsi, { size: 14, bold: true, mt: 10 }),
  T(D.alamatResepsi, { size: 12.5 }),
  BTN("Buka Google Maps", { bindUrl: "mapsResepsi", mt: 10 }),
]);
L("Acara", "Acara Dua Sesi", "Acara", "calendar-heart", () => [
  PHOTO({ w: 230, h: 120, shape: "rect" }),
  N("Resepsi", { size: 28, color: DARK, mt: 12 }),
  T(D.tanggalResepsi, { size: 13.5, mt: 6 }),
  T("SESI 1", { size: 12, bold: true, color: ACCENT, mt: 12 }),
  T("08.00 s.d 11.00 WIB", { size: 13 }),
  T("SESI 2", { size: 12, bold: true, color: ACCENT, mt: 8 }),
  T("11.00 s.d 14.00 WIB", { size: 13 }),
  T(D.lokasiResepsi, { size: 13, bold: true, mt: 12 }),
  T(D.alamatResepsi, { size: 12 }),
]);
L("Acara", "Acara Kalender", "Acara", "calendar-heart", () => [
  T("SABTU", { size: 13, bold: true, color: DARK, mt: 10 }),
  T(UP(D.tanggalResepsi), { font: DISPlay, size: 20, bold: true, color: DARK }),
  T("Akad", { size: 12.5, bold: true, mt: 10 }),
  T(D.waktuAkad, { size: 12.5 }),
  T("Resepsi", { size: 12.5, bold: true, mt: 6 }),
  T(D.waktuResepsi, { size: 12.5 }),
  BTN("Add to Calendar", { bg: DARK, mt: 12 }),
  T(UP(D.lokasiResepsi), { size: 15, bold: true, color: DARK, mt: 26 }),
  T(D.alamatResepsi, { size: 12.5, mt: 4 }),
  BTN("Lihat Google Maps", { bindUrl: "mapsResepsi", mt: 12 }),
]);
L("Acara", "Acara Nama Event", "Acara", "calendar-heart", () => [
  N("Resepsi Pernikahan", { size: 28, color: DARK }),
  T(D.tanggalResepsi, { size: 14, mt: 6 }),
  COUNTDOWN({ mt: 10 }),
  N(D.lokasiResepsi, { size: 20, mt: 16 }),
  BTN("Buka Google Maps", { bindUrl: "mapsResepsi", mt: 8 }),
  T("Dress Code", { font: DISPlay, size: 18, bold: true, color: DARK, mt: 16 }),
  T("Earth Tone & Dusty Pink", { size: 12.5 }),
  PHOTO({ w: 56, h: 56, shape: "oval", mt: 10 }),
  PHOTO({ w: 56, h: 56, shape: "oval", mt: 6 }),
  PHOTO({ w: 56, h: 56, shape: "oval", mt: 6 }),
]);
L("Acara", "Acara Undangan Kartu", "Acara", "calendar-heart", () => [
  T("Assalamu’alaikum Wr. Wb.", { size: 13, bold: true, color: DARK, mt: 8 }),
  T(
    "Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami:",
    { size: 12, mt: 8 },
  ),
  T(D.tanggalResepsi, {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 16,
  }),
  T(D.waktuResepsi, { size: 13 }),
  T(D.lokasiResepsi, { size: 13, bold: true, mt: 8 }),
  T(D.alamatResepsi, { size: 12 }),
  T("Dress Code: Earth Tone", { size: 12, bold: true, color: DARK, mt: 10 }),
  COUNTDOWN(),
]);
L("Acara", "Acara Akad Foto Bulat", "Acara", "calendar-heart", () => [
  N("Akad Nikah", { size: 28, color: DARK }),
  PHOTO({ w: 130, h: 130, shape: "oval", mt: 12 }),
  T("SABTU", { size: 12, bold: true, mt: 12 }),
  T("22 JUNI 2026", { font: DISPlay, size: 24, bold: true, color: DARK }),
  T(D.waktuAkad, { size: 12.5, mt: 4 }),
  T(D.lokasiAkad, { size: 13, bold: true, mt: 10 }),
  T(D.alamatAkad, { size: 12 }),
  BTN("Lihat Google Maps", { bindUrl: "mapsAkad", mt: 12 }),
]);
L("Acara", "Acara Save The Date", "Acara", "calendar-heart", () => [
  S("Save the Date", { size: 38 }),
  T("DESEMBER", { font: DISPlay, size: 18, color: DARK, mt: 6 }),
  T("19", { font: DISPlay, size: 60, bold: true, color: ACCENT }),
  T("Akad Nikah  •  Resepsi", { size: 13, bold: true, mt: 4 }),
  PHOTO({ w: 230, h: 120, shape: "rect", mt: 12 }),
  T(
    "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda untuk hadir pada hari bahagia kami.",
    { size: 11.5, mt: 12 },
  ),
]);
L(
  "Acara",
  "Acara Akad Resepsi Hitung Mundur",
  "Acara",
  "calendar-heart",
  () => [
    N("Akad Nikah", { size: 28, color: DARK }),
    T(D.tanggalAkad, { size: 13, mt: 6 }),
    T(D.waktuAkad, { size: 13 }),
    N("Resepsi", { size: 28, color: DARK, mt: 16 }),
    T(D.tanggalResepsi, { size: 13, mt: 6 }),
    T(D.waktuResepsi, { size: 13 }),
    T(D.lokasiResepsi, { size: 13, bold: true, mt: 14 }),
    T(D.alamatResepsi, { size: 12 }),
    COUNTDOWN(),
  ],
);
L(
  "Acara",
  "Acara Monogram Foto",
  "Acara",
  "calendar-heart",
  () => [
    PHOTO({ w: 250, h: 170, shape: "rect" }),
    T(`${INI(D.nama1)}${INI(D.nama2)}`, {
      font: DISPlay,
      size: 44,
      color: DARK,
      mt: 12,
    }),
    S("Resepsi", { size: 34, mt: 4 }),
    T(D.tanggalResepsi, { size: 13, bold: true, mt: 6 }),
    T(D.waktuResepsi, { size: 12.5 }),
    T(D.alamatResepsi, { size: 12, mt: 6 }),
    BTN("Petunjuk Ke Lokasi", { bindUrl: "mapsResepsi", mt: 10 }),
  ],
  { panel: NO_PANEL },
);
L(
  "Acara",
  "Acara Dua Kartu Lengkung",
  "Acara",
  "calendar-heart",
  () => [
    S("Akad Nikah", { size: 34, mt: 16 }),
    T(UP(D.tanggalAkad), { size: 12, bold: true, mt: 4 }),
    T(UP(D.waktuAkad), { size: 11.5 }),
    T(UP(D.lokasiAkad), { size: 12, bold: true, mt: 6 }),
    T(D.alamatAkad, { size: 11.5 }),
    BTN("Petunjuk Lokasi", { bindUrl: "mapsAkad", mt: 8 }),
    S("Resepsi", { size: 34, mt: 18 }),
    T(UP(D.tanggalResepsi), { size: 12, bold: true, mt: 4 }),
    T(UP(D.waktuResepsi), { size: 11.5 }),
    T(UP(D.lokasiResepsi), { size: 12, bold: true, mt: 6 }),
    T(D.alamatResepsi, { size: 11.5 }),
    BTN("Petunjuk Lokasi", { bindUrl: "mapsResepsi", mt: 8 }),
  ],
  { panel: OUTLINE(1.5) },
);

// ───────── Maps: peta Google langsung tampil. Peta, nama tempat/alamat (Teks) dan tombol arah (Tombol) = elemen terpisah ─────────
const MAP_ADDR = "Tugu Monas, Jakarta";
const MAP = (o = {}) => newMapElement({ address: MAP_ADDR, mt: 14, ...o });
const MAPCAP = (name, addr) => [
  T(name, { size: 15, bold: true, mt: 10 }),
  T(addr, { size: 13, mt: 4 }),
];
const MAPBTN = (o = {}) =>
  newMapButtonElement({ url: MAP_ADDR, bg: ACCENT, ...o });
L("Maps", "Peta Langsung", "Lokasi", "map-pin", () => [
  N("Lokasi Acara", { size: 32 }),
  MAP({ mt: 16 }),
  ...MAPCAP(D.lokasiResepsi, D.alamatResepsi),
  MAPBTN(),
]);
L(
  "Maps",
  "Peta Besar",
  "Lokasi",
  "map-pin",
  () => [
    N("Lokasi Acara", { size: 30, mt: 6 }),
    MAP({ h: 340, mt: 14 }),
    ...MAPCAP(D.lokasiResepsi, D.alamatResepsi),
    MAPBTN(),
  ],
  { panel: NO_PANEL },
);
L(
  "Maps",
  "Peta Polos",
  "Lokasi",
  "map-pin",
  () => [MAP({ h: 420, mt: 0 }), MAPBTN()],
  { panel: NO_PANEL, decor: [] },
);
L("Maps", "Peta + Jadwal", "Lokasi", "map-pin", () => [
  N("Waktu & Tempat", { size: 28 }),
  T(D.tanggalResepsi, { size: 14, mt: 8 }),
  T(D.waktuResepsi, { size: 13.5 }),
  MAP({ h: 220, mt: 14 }),
  ...MAPCAP(D.lokasiResepsi, D.alamatResepsi),
  MAPBTN(),
]);
L("Maps", "Peta Dua Lokasi", "Lokasi", "map-pin", () => [
  N("Lokasi Acara", { size: 28 }),
  T("Akad Nikah", {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 10,
  }),
  MAP({ h: 150, mt: 8 }),
  ...MAPCAP(D.lokasiAkad, D.alamatAkad),
  T("Resepsi", { font: DISPlay, size: 20, bold: true, color: ACCENT, mt: 18 }),
  MAP({ h: 150, mt: 8 }),
  ...MAPCAP(D.lokasiResepsi, D.alamatResepsi),
]);

// ───────── Maps (3, versi tombol) ─────────
L("Maps", "Lokasi Acara", "Lokasi", "map-pin", () => [
  N("Lokasi Acara", { size: 34 }),
  T(D.lokasiResepsi, { size: 15, bold: true, mt: 14 }),
  T(D.alamatResepsi, { size: 13, mt: 4 }),
  BTN("Buka Google Maps", { bindUrl: "mapsResepsi", mt: 18 }),
]);
L("Maps", "Peta Foto", "Lokasi", "map-pin", () => [
  PHOTO({ w: 240, h: 170, shape: "rect", frame: "ornate" }),
  N("Lokasi", { size: 30, mt: 14 }),
  T(D.lokasiResepsi, { size: 14, bold: true, mt: 6 }),
  T(D.alamatResepsi, { size: 13 }),
  BTN("Buka Google Maps", { bindUrl: "mapsResepsi" }),
]);
L("Maps", "Dua Lokasi", "Lokasi", "map-pin", () => [
  N("Lokasi Acara", { size: 30 }),
  T("Akad Nikah", {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 12,
  }),
  T(D.lokasiAkad, { size: 13.5 }),
  BTN("Lihat Peta", { bindUrl: "mapsAkad", mt: 6 }),
  T("Resepsi", { font: DISPlay, size: 20, bold: true, color: ACCENT, mt: 18 }),
  T(D.lokasiResepsi, { size: 13.5 }),
  BTN("Lihat Peta", { bindUrl: "mapsResepsi", mt: 6 }),
]);

// ───────── Rundown (2) ─────────
const RD = [
  ["08.00", "Akad Nikah"],
  ["11.00", "Resepsi Dimulai"],
  ["12.30", "Makan Bersama"],
  ["14.00", "Acara Selesai"],
];
L("Rundown", "Susunan Acara", "Rundown", "clock", () => [
  N("Susunan Acara", { size: 32 }),
  ...RD.flatMap(([t, a], i) => [
    T(t, {
      font: DISPlay,
      size: 20,
      bold: true,
      color: ACCENT,
      mt: i ? 14 : 18,
    }),
    T(a, { size: 14 }),
  ]),
]);
L("Rundown", "Rundown Foto", "Rundown", "clock", () => [
  PHOTO({ w: 230, h: 120, shape: "rect" }),
  N("Rundown", { size: 30, mt: 12 }),
  ...RD.slice(0, 3).flatMap(([t, a], i) => [
    T(`${t} — ${a}`, { size: 14, mt: i ? 8 : 12 }),
  ]),
]);

// ───────── Gallery: susunan kolom siap pakai × macam-macam frame foto ─────────
// Bentuk foto bisa diganti nanti lewat pengaturan galeri (ganti foto) di editor.
const GAL = (preset, frame, title, design) => [preset, frame, title, design];
[
  GAL("grid9", "round", "Grid 3×3"),
  GAL("mosaic6", "round", "Mosaik"),
  GAL("mosaic6", "polaroid", "Mosaik Polaroid"),
  GAL("col2x3", "rect", "2 Kolom"),
  GAL("col2x3", "shadow", "2 Kolom Bayangan"),
  GAL("col2x2", "arch", "2 Kolom Lengkung"),
  GAL("masonry", "round", "Masonry"),
  GAL("masonry", "gold", "Masonry Emas"),
  GAL("hero4", "round", "1 Besar + 3"),
  GAL("hero5", "shadow", "1 Besar + 4"),
  GAL("wide3", "round", "Lebar + 3"),
  GAL("tallleft", "polaroid", "Tinggi Kiri Polaroid"),
  GAL("triptych", "arch", "3 Kolom Lengkung"),
  GAL("triptych", "oval", "3 Kolom Oval"),
  GAL("stack2", "round", "2 Foto Lebar"),
  GAL("stack3", "gold", "3 Foto Lebar Emas"),
  GAL("grid9", "polaroid", "Grid Polaroid", { panel: NO_PANEL }),
  GAL("col2x3", "oval", "2 Kolom Oval", { panel: NO_PANEL }),
  GAL("hero5", "tape", "1 Besar + 4 Selotip"),
  GAL("mosaic6", "double", "Mosaik Garis Ganda"),
  GAL("grid9", "squircle", "Grid Lembut"),
  GAL("masonry", "leaf", "Masonry Daun"),
  GAL("col2x2", "heart", "2 Kolom Hati", { panel: NO_PANEL }),
  GAL("triptych", "pill", "3 Kolom Kapsul"),
  GAL("col2x3", "hex", "2 Kolom Segi Enam"),
  GAL("col2x2", "blob", "2 Kolom Organik"),
].forEach(([preset, frame, title, design]) =>
  L(
    "Gallery",
    title,
    "Galeri",
    "images",
    () => [
      N("Galeri Foto", { size: 28 }),
      newGalleryElement({ preset, frame, mt: 16 }),
    ],
    design,
  ),
);

// ───────── Video (2) ─────────
L("Video", "Video Prewedding", "Video", "Play", () => [
  N("Video Kami", { size: 32 }),
  PHOTO({ w: 240, h: 150, shape: "rect", frame: "ornate", mt: 14 }),
  BTN("Putar Video", { mt: 14 }),
]);
L("Video", "Video Lengkung", "Video", "Play", () => [
  PHOTO({ w: 190, h: 250, shape: "arch", frame: "ornate" }),
  N("Cerita Kami", { size: 30, mt: 14 }),
  T("Tonton perjalanan cinta kami.", { size: 13.5, mt: 6 }),
  BTN("Putar Video"),
]);

// ───────── Live (2) ─────────
L("Live", "Live Streaming", "Live", "radio", () => [
  N("Live Streaming", { size: 32 }),
  T(
    "Bagi yang berhalangan hadir, saksikan acara kami secara langsung melalui:",
    { size: 13.5, mt: 10 },
  ),
  T("Sabtu, 19 Desember 2026 • 10.00 WIB", {
    size: 14,
    bold: true,
    color: ACCENT,
    mt: 12,
  }),
  BTN("Tonton Live", { mt: 16 }),
]);
L("Live", "Live Foto", "Live", "radio", () => [
  PHOTO({ w: 240, h: 150, shape: "rect", frame: "ornate" }),
  N("Siaran Langsung", { size: 28, mt: 14 }),
  T("Saksikan momen bahagia kami secara online.", { size: 13.5, mt: 6 }),
  BTN("Tonton Live"),
]);

// ───────── Gift (8) ─────────
L("Gift", "Amplop Digital", "Hadiah", "gift", () => [
  N("Amplop Digital", { size: 32 }),
  T(
    "Doa restu Anda adalah hadiah terindah bagi kami. Namun jika ingin memberikan tanda kasih, dapat melalui:",
    { size: 13.5, mt: 10 },
  ),
  GC({ bank: "BANK BCA", mt: 18 }),
]);
L("Gift", "Dua Rekening", "Hadiah", "gift", () => [
  N("Tanda Kasih", { size: 30 }),
  GC({
    bank: "BANK BCA",
    number: "1234567890",
    holder: "a.n. Nama Mempelai Pria",
    mt: 16,
  }),
  GC({
    bank: "BANK MANDIRI",
    number: "0987654321",
    holder: "a.n. Nama Mempelai Wanita",
    mt: 12,
  }),
]);
L("Gift", "Kartu Premium Konfirmasi", "Hadiah", "gift", () => [
  S("Wedding Gift", { size: 40 }),
  T(
    "Terima kasih telah menambah semangat kegembiraan pernikahan kami dengan kehadiran dan hadiah indah Anda.",
    { size: 13, mt: 8 },
  ),
  GC({ bank: "BANK BRI", number: "123456789", mt: 16 }),
  GC({ bank: "BANK BCA", number: "00078889999", mt: 12 }),
  newButtonElement({
    label: "Konfirmasi Bukti Trf",
    action: "wa",
    bg: ACCENT,
    mt: 16,
  }),
]);
L("Gift", "Kartu Emas", "Hadiah", "gift", () => [
  N("Wedding Gift", { size: 32 }),
  T(
    "Doa restu Anda adalah karunia terindah. Jika berkenan memberi tanda kasih:",
    { size: 13, mt: 8 },
  ),
  GC({ style: "gold", bank: "BANK BCA", mt: 16 }),
]);
L("Gift", "Kartu Hitam", "Hadiah", "gift", () => [
  N("Tanda Kasih", { size: 32 }),
  GC({ style: "dark", bank: "BANK MANDIRI", mt: 16 }),
  GC({
    style: "dark",
    bank: "DANA / OVO / GoPay",
    number: "081200000000",
    mt: 12,
  }),
  newButtonElement({
    label: "Konfirmasi Bukti Trf",
    action: "wa",
    bg: ACCENT,
    mt: 16,
  }),
]);
L("Gift", "Gift Foto", "Hadiah", "gift", () => [
  PHOTO({ w: 170, h: 170, shape: "oval", frame: "ornate" }),
  N("Kirim Hadiah", { size: 30, mt: 14 }),
  T("Terima kasih atas doa dan kado yang Anda berikan.", { size: 13.5, mt: 8 }),
]);
L("Gift", "Alamat Kado", "Hadiah", "gift", () => [
  N("Kirim Kado", { size: 32 }),
  T("Kado dapat dikirimkan ke alamat berikut:", { size: 13.5, mt: 10 }),
  T("Nama Penerima", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 14,
  }),
  T("Jl. Contoh No. 1, Kota, Provinsi", { size: 13.5 }),
  BTN("Salin Alamat"),
]);
L("Gift", "E-Wallet", "Hadiah", "gift", () => [
  N("Dompet Digital", { size: 30 }),
  T("DANA / OVO / GoPay", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 14,
  }),
  T("0812 0000 0000", { size: 18, bold: true, mt: 4 }),
  T("a.n. Nama Penerima", { size: 13.5 }),
]);
L("Gift", "QRIS", "Hadiah", "gift", () => [
  N("Scan QRIS", { size: 30 }),
  PHOTO({ w: 170, h: 170, shape: "rect", frame: "ornate", mt: 14 }),
  T("Scan kode QR untuk mengirim tanda kasih.", { size: 13.5, mt: 10 }),
]);
L(
  "Gift",
  "Gift Script",
  "Hadiah",
  "gift",
  () => [
    S("Tanda Kasih", { size: 46 }),
    T(
      "Kehadiran dan doa Anda adalah hadiah terindah. Jika berkenan, tanda kasih dapat disalurkan melalui:",
      { size: 13.5, mt: 10 },
    ),
    BTN("Lihat Rekening", { mt: 16 }),
  ],
  { panel: NO_PANEL },
);
L("Gift", "Gift Lengkung", "Hadiah", "gift", () => [
  PHOTO({ w: 180, h: 220, shape: "arch", frame: "ornate" }),
  N("Wedding Gift", { size: 28, mt: 14 }),
  BTN("Kirim Hadiah", { mt: 10 }),
]);

// Rekening & alamat dari elemen BIASA, mengikuti tampilan referensi: satu Kotak berisi tiap rekening sebagai baris (logo bank di kiri, nomor + bank & pemilik di kanan),
// lalu Kotak alamat kado. Warna garis & judul = warna aksen tema (ACCENT, sama dengan judul & tombol lain), bukan emas tetap.
// Semuanya elemen biasa yang berdiri sendiri (ketuk satu per satu di editor). Isi yang muncul setelah tombol diberi animasi tanpa jeda supaya tidak terasa lambat.
const REVEAL = { delay: 0 };
const REKENING = (bank, number, holder) => [
  PHOTO({
    shape: "rect",
    w: 84,
    h: 56,
    frame: "none",
    mt: 0,
    side: 2,
    anim: "fadeIn",
    ...REVEAL,
  }), // logo bank (ganti lewat editor foto); di kiri 2 teks di bawahnya
  T(number, {
    size: 18,
    bold: true,
    color: DARK,
    align: "left",
    mt: 0,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T(`${bank} : ${holder}`, {
    size: 13.5,
    color: DARK,
    align: "left",
    mt: 2,
    anim: "fadeInUp",
    ...REVEAL,
  }),
];
const BOX = (o = {}) =>
  newBoxElement({
    color: ACCENT,
    border: 1.5,
    radius: 18,
    pad: 16,
    mt: 16,
    ...o,
  });
const KOTAK_REKENING = () => [
  BOX({ span: 6 }),
  ...REKENING("BCA", "12345678", "Atas Nama Rekening"),
  ...REKENING("BNI", "12345678", "Atas Nama"),
];
const KOTAK_ALAMAT = () => [
  BOX({ span: 3 }),
  T("Kirim Kado", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 0,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T("Anda dapat mengirim kado ke:", {
    size: 13.5,
    mt: 8,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T("Jl. Contoh No. 1, Kota, Provinsi", {
    size: 13.5,
    mt: 2,
    anim: "fadeInUp",
    ...REVEAL,
  }),
];
L("Gift", "Rekening Kotak (Tombol)", "Hadiah", "gift", () => [
  S("Tanda Kasih", { size: 44 }),
  T(
    "Terima kasih telah menambah semangat kegembiraan pernikahan kami dengan kehadiran dan hadiah indah Anda.",
    { size: 13.5, mt: 8 },
  ),
  newButtonElement({
    label: "Kirim Hadiah",
    action: "toggle",
    toggleN: 2,
    bg: ACCENT,
    mt: 16,
  }), // ketuk → kotak rekening & kotak alamat muncul
  ...KOTAK_REKENING(),
  ...KOTAK_ALAMAT(),
]);
L("Gift", "Rekening Kotak", "Hadiah", "gift", () => [
  S("Tanda Kasih", { size: 44 }),
  T(
    "Terima kasih telah menambah semangat kegembiraan pernikahan kami dengan kehadiran dan hadiah indah Anda.",
    { size: 13.5, mt: 8 },
  ),
  ...KOTAK_REKENING(),
  ...KOTAK_ALAMAT(),
]);

// ── Variasi lain: rekening saja / alamat saja, langsung tampil / tombol dulu, dengan Kotak / tanpa Kotak ──
const INTRO = () => [
  S("Tanda Kasih", { size: 44 }),
  T(
    "Terima kasih telah menambah semangat kegembiraan pernikahan kami dengan kehadiran dan hadiah indah Anda.",
    { size: 13.5, mt: 8 },
  ),
];
const BUKA = (n, label = "Kirim Hadiah") =>
  newButtonElement({ label, action: "toggle", toggleN: n, bg: ACCENT, mt: 16 });
const AKUN_BOX = () => [
  BOX({ span: 6 }),
  ...REKENING("BCA", "12345678", "Atas Nama Rekening"),
  ...REKENING("BNI", "12345678", "Atas Nama"),
];
// tanpa Kotak: tiap rekening = logo di atas, nomor, bank & pemilik (semua rata tengah, berdiri sendiri)
const AKUN_POLOS = (bank, number, holder, mt = 16) => [
  PHOTO({
    shape: "rect",
    w: 110,
    h: 60,
    frame: "none",
    mt,
    anim: "fadeIn",
    ...REVEAL,
  }),
  T(number, {
    size: 18,
    bold: true,
    color: DARK,
    mt: 8,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T(`${bank} : ${holder}`, {
    size: 13.5,
    color: DARK,
    mt: 2,
    anim: "fadeInUp",
    ...REVEAL,
  }),
];
const ALAMAT_POLOS = () => [
  T("Kirim Kado", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 20,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T("Anda dapat mengirim kado ke:", {
    size: 13.5,
    mt: 6,
    anim: "fadeInUp",
    ...REVEAL,
  }),
  T("Jl. Contoh No. 1, Kota, Provinsi", {
    size: 13.5,
    mt: 2,
    anim: "fadeInUp",
    ...REVEAL,
  }),
];
L("Gift", "Rekening Saja (Kotak)", "Hadiah", "gift", () => [
  ...INTRO(),
  ...AKUN_BOX(),
]);
L("Gift", "Rekening Saja (Kotak, Tombol)", "Hadiah", "gift", () => [
  ...INTRO(),
  BUKA(1),
  ...AKUN_BOX(),
]);
L("Gift", "Alamat Kirim Kado (Kotak)", "Hadiah", "gift", () => [
  S("Kirim Kado", { size: 44 }),
  T(
    "Kehadiran Anda adalah hadiah terindah. Jika berkenan mengirim kado, silakan ke alamat berikut:",
    { size: 13.5, mt: 8 },
  ),
  ...KOTAK_ALAMAT(),
]);
L("Gift", "Alamat Kirim Kado (Kotak, Tombol)", "Hadiah", "gift", () => [
  S("Kirim Kado", { size: 44 }),
  T(
    "Kehadiran Anda adalah hadiah terindah. Jika berkenan mengirim kado, silakan ke alamat berikut:",
    { size: 13.5, mt: 8 },
  ),
  BUKA(1, "Lihat Alamat"),
  ...KOTAK_ALAMAT(),
]);
L("Gift", "Rekening & Alamat Tanpa Kotak", "Hadiah", "gift", () => [
  ...INTRO(),
  ...AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening"),
  ...AKUN_POLOS("BNI", "12345678", "Atas Nama"),
  ...ALAMAT_POLOS(),
]);
L("Gift", "Rekening & Alamat Tanpa Kotak (Tombol)", "Hadiah", "gift", () => [
  ...INTRO(),
  BUKA(9),
  ...AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening"),
  ...AKUN_POLOS("BNI", "12345678", "Atas Nama"),
  ...ALAMAT_POLOS(),
]);
L("Gift", "Rekening Saja Tanpa Kotak", "Hadiah", "gift", () => [
  ...INTRO(),
  ...AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening"),
  ...AKUN_POLOS("BNI", "12345678", "Atas Nama"),
]);
L("Gift", "Rekening Saja Tanpa Kotak (Tombol)", "Hadiah", "gift", () => [
  ...INTRO(),
  BUKA(6),
  ...AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening"),
  ...AKUN_POLOS("BNI", "12345678", "Atas Nama"),
]);

// ── Blok Gift TANPA KARTU untuk menu Tambah → Gift (isi saja, tanpa judul). Sama dengan template di "Tambah Halaman": Kotak / polos, langsung tampil / tombol dulu. ──
const AKUN_KOTAK_1 = () => [
  BOX({ span: 3 }),
  ...REKENING("BCA", "12345678", "Atas Nama Rekening"),
];
const AKUN_POLOS_1 = () =>
  AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening", 14);
const AKUN_POLOS_2 = () => [
  ...AKUN_POLOS("BCA", "12345678", "Atas Nama Rekening"),
  ...AKUN_POLOS("BNI", "12345678", "Atas Nama"),
];
export const GIFT_BLOCKS = [
  {
    value: "rek-kotak",
    label: "Rekening (Kotak)",
    desc: "Bingkai garis, 2 rekening",
    icon: "i-lucide-landmark",
    build: () => [...AKUN_BOX()],
  },
  {
    value: "rek-kotak-1",
    label: "1 Rekening (Kotak)",
    desc: "Bingkai garis, 1 rekening",
    icon: "i-lucide-square-dashed",
    build: () => [...AKUN_KOTAK_1()],
  },
  {
    value: "rek-kotak-btn",
    label: "Rekening (Kotak + Tombol)",
    desc: "Tampil setelah tombol diketuk",
    icon: "i-lucide-mouse-pointer-click",
    build: () => [BUKA(1), ...AKUN_BOX()],
  },
  {
    value: "rek-polos",
    label: "Rekening (Polos)",
    desc: "2 rekening tanpa bingkai",
    icon: "i-lucide-text",
    build: () => [...AKUN_POLOS_2()],
  },
  {
    value: "rek-polos-1",
    label: "1 Rekening (Polos)",
    desc: "Logo, nomor, atas nama",
    icon: "i-lucide-minus",
    build: () => [...AKUN_POLOS_1()],
  },
  {
    value: "rek-polos-btn",
    label: "Rekening (Polos + Tombol)",
    desc: "Tampil setelah tombol diketuk",
    icon: "i-lucide-mouse-pointer-click",
    build: () => [BUKA(6), ...AKUN_POLOS_2()],
  },
  {
    value: "alamat-kotak",
    label: "Alamat Kado (Kotak)",
    desc: "Bingkai garis + alamat",
    icon: "i-lucide-map-pinned",
    build: () => [...KOTAK_ALAMAT()],
  },
  {
    value: "alamat-btn",
    label: "Alamat Kado (Tombol)",
    desc: "Tampil setelah tombol diketuk",
    icon: "i-lucide-mouse-pointer-click",
    build: () => [BUKA(1, "Lihat Alamat"), ...KOTAK_ALAMAT()],
  },
  {
    value: "alamat-polos",
    label: "Alamat Kado (Polos)",
    desc: "Alamat tanpa bingkai",
    icon: "i-lucide-text",
    build: () => [...ALAMAT_POLOS()],
  },
];
// Halaman mini untuk thumbnail pemilih tipe gift: HANYA elemennya (polos putih, tinggi mengikuti isi).
export const giftPreviewPage = (elements) => {
  const pg = page("Gift", "gift", elements, { square: true, decor: [] });
  pg.bg = { color: "#ffffff", image: "" }; // thumbnail = elemennya saja: tanpa latar, panel, & dekorasi halaman
  pg.panel = { ...NO_PANEL };
  return pg;
};
// Elemen baru untuk satu blok (id selalu baru).
export const giftBlockElements = (value) =>
  GIFT_BLOCKS.find((b) => b.value === value)?.build() || [];

// Tipe Gift (dipilih di "Pilih Layout Halaman" saat kategori Gift): layout yang memakai elemen Kartu Gift = "Kartu Gift"; selebihnya (Kotak / teks biasa) = "Tanpa Kartu".
export const GIFT_TYPES = ["Kartu Gift", "Tanpa Kartu"];
LAYOUTS.filter((l) => l.category === "Gift").forEach((l) => {
  l.sub = l.build().elements.some((e) => e.type === "giftcard")
    ? GIFT_TYPES[0]
    : GIFT_TYPES[1];
});

// ───────── Contact (2) ─────────
L("Contact", "Kontak", "Kontak", "phone", () => [
  N("Hubungi Kami", { size: 32 }),
  T("Jika ada pertanyaan, silakan hubungi:", { size: 13.5, mt: 10 }),
  T("Nama Kontak", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 14,
  }),
  T("0812 0000 0000", { size: 15, bold: true }),
  newButtonElement({
    label: "Chat WhatsApp",
    action: "wa",
    bg: ACCENT,
    mt: 14,
  }),
]);
L("Contact", "Kontak Foto", "Kontak", "phone", () => [
  PHOTO({ w: 150, h: 150, shape: "oval", frame: "ornate" }),
  N("Narahubung", { size: 28, mt: 12 }),
  T("Nama Kontak • 0812 0000 0000", { size: 13.5, mt: 6 }),
  newButtonElement({
    label: "Chat WhatsApp",
    action: "wa",
    bg: ACCENT,
    mt: 12,
  }),
]);

// ───────── Dresscode (2) ─────────
L("Dresscode", "Dress Code", "Dress Code", "sparkles", () => [
  N("Dress Code", { size: 34 }),
  T("Kami mengundang Anda untuk berbusana dengan nuansa warna berikut:", {
    size: 13.5,
    mt: 10,
  }),
  T("Earth Tone & Dusty Pink", {
    font: DISPlay,
    size: 22,
    bold: true,
    color: ACCENT,
    mt: 16,
  }),
  T(
    "Mohon tidak mengenakan warna putih agar tidak serupa dengan busana mempelai.",
    { size: 13, mt: 12 },
  ),
]);
L("Dresscode", "Dress Code Foto", "Dress Code", "sparkles", () => [
  PHOTO({ w: 200, h: 200, shape: "rect", frame: "ornate" }),
  N("Dress Code", { size: 30, mt: 14 }),
  T("Earth Tone & Dusty Pink", {
    font: DISPlay,
    size: 20,
    bold: true,
    color: ACCENT,
    mt: 8,
  }),
]);

// ───────── Protokol (2) ─────────
L("Protokol", "Protokol Kesehatan", "Protokol", "info", () => [
  N("Protokol Acara", { size: 32 }),
  T("Demi kenyamanan bersama, mohon perhatikan hal berikut:", {
    size: 13.5,
    mt: 10,
  }),
  T("• Menggunakan masker bila sedang tidak sehat", { size: 13.5, mt: 16 }),
  T("• Mencuci tangan atau memakai hand sanitizer", { size: 13.5, mt: 6 }),
  T("• Menjaga jarak dan tidak berkerumun", { size: 13.5, mt: 6 }),
]);
L("Protokol", "Protokol Foto", "Protokol", "info", () => [
  PHOTO({ w: 160, h: 160, shape: "oval" }),
  N("Protokol", { size: 30, mt: 12 }),
  T("Mohon patuhi protokol kesehatan selama acara berlangsung.", {
    size: 13.5,
    mt: 8,
  }),
]);

// ───────── Adab (1) + Filter (1) ─────────
L("Adab", "Adab Menghadiri", "Adab", "heart-handshake", () => [
  N("Adab Menghadiri", { size: 30 }),
  T("• Hadir tepat waktu", { size: 13.5, mt: 14 }),
  T("• Berpakaian sopan", { size: 13.5, mt: 6 }),
  T("• Doakan kedua mempelai", { size: 13.5, mt: 6 }),
]);
L("Filter", "Filter Foto", "Filter", "camera", () => [
  N("Pasang Twibbon", { size: 30 }),
  PHOTO({ w: 190, h: 250, shape: "rect", frame: "ornate", mt: 14 }),
  BTN("Coba Filter", { mt: 14 }),
]);

// ───────── RSVP (6) ─────────
// Default: tombol dulu, form RSVP baru muncul setelah diklik (bisa diganti jadi "form langsung" di pengaturan RSVP).
const RS = (o = {}) =>
  newRsvpElement({ bg: ACCENT, color: DARK, mt: 14, display: "button", ...o });
L("RSVP", "Konfirmasi Kehadiran", "RSVP", "mail-check", () => [
  N("Konfirmasi Kehadiran", { size: 32 }),
  T("Mohon konfirmasi kehadiran Anda untuk membantu persiapan kami.", {
    size: 13.5,
    mt: 8,
  }),
  RS({ display: "form" }),
]);
L("RSVP", "RSVP Foto", "RSVP", "mail-check", () => [
  PHOTO({ w: 200, h: 130, shape: "rect", frame: "ornate" }),
  N("RSVP", { size: 32, mt: 12 }),
  RS({ mt: 10 }),
]);
L(
  "RSVP",
  "RSVP Script",
  "RSVP",
  "mail-check",
  () => [
    S("Will You Join Us?", { size: 40 }),
    T("Isi formulir berikut untuk konfirmasi kehadiran.", {
      size: 13.5,
      mt: 6,
    }),
    RS(),
  ],
  { panel: NO_PANEL },
);
L("RSVP", "RSVP Lengkung", "RSVP", "mail-check", () => [
  PHOTO({ w: 160, h: 200, shape: "arch", frame: "ornate" }),
  N("Konfirmasi", { size: 28, mt: 12 }),
  RS({ mt: 10 }),
]);
L("RSVP", "RSVP Ucapan", "RSVP", "mail-check", () => [
  N("Doa & Ucapan", { size: 30 }),
  T("Kirimkan doa dan ucapan terbaik untuk kami.", { size: 13.5, mt: 8 }),
  RS({ showWishes: true, display: "form" }),
]);
L("RSVP", "RSVP Hitung Mundur", "RSVP", "mail-check", () => [
  N("Sampai Jumpa!", { size: 30 }),
  COUNTDOWN({ mt: 12 }),
  T(
    "Mohon konfirmasi kehadiran Anda agar kami dapat mempersiapkan segalanya.",
    { size: 13.5, mt: 14 },
  ),
  RS({ mt: 12 }),
]);
L("RSVP", "RSVP Teks", "RSVP", "mail-check", () => [
  N("Kehadiran Anda", { size: 30, mt: 16 }),
  T("Sangat berarti bagi kami.", { size: 13.5, mt: 6 }),
  RS(),
]);

// ───────── Thanks (4) ─────────
L("Thanks", "Penutup", "Penutup", "sparkles", () => [
  T(D.penutupDesc, { size: 14 }),
  T(D.penutupHormat, { size: 13, mt: 24 }),
  N(`${D.nama1} ${D.penutupAmpersand} ${D.nama2}`, { size: 36, mt: 6 }),
]);
L("Thanks", "Terima Kasih + Foto", "Terima Kasih", "heart", () => [
  PHOTO({ w: 190, h: 250, frame: "ornate" }),
  N("Terima Kasih", { size: 38, mt: 16 }),
  T("Atas kehadiran dan doa restu Anda, kami ucapkan terima kasih.", {
    size: 13.5,
    mt: 8,
  }),
  N(`${D.nama1} ${D.penutupAmpersand} ${D.nama2}`, { size: 30, mt: 14 }),
]);
L(
  "Thanks",
  "Terima Kasih Script",
  "Terima Kasih",
  "heart",
  () => [
    S("Terima Kasih", { size: 56, mt: 20 }),
    T("Merupakan kebahagiaan bagi kami atas kehadiran dan doa restu Anda.", {
      size: 13.5,
      mt: 10,
    }),
    N(`${D.nama1} & ${D.nama2}`, { size: 30, mt: 16 }),
  ],
  { panel: NO_PANEL },
);
L("Thanks", "Terima Kasih Lengkung", "Terima Kasih", "heart", () => [
  PHOTO({ w: 200, h: 260, shape: "arch", frame: "ornate" }),
  N("Terima Kasih", { size: 32, mt: 14 }),
  N(`${D.nama1} & ${D.nama2}`, { size: 26, mt: 6 }),
]);

// Layout "Halaman Kosong" (selalu di awal daftar).
export const BLANK_LAYOUT = {
  key: "blank",
  category: "",
  label: "Halaman Kosong",
  build: () => blankPage("Halaman Baru"),
};
export const buildLayoutPage = (key) =>
  (LAYOUTS.find((l) => l.key === key) || BLANK_LAYOUT).build();
