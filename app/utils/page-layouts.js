// utils/page-layouts.js
// Katalog layout untuk fitur "Tambah Halaman": user memilih layout (per kategori) → halaman baru
// langsung terisi contoh teks & slot foto dengan tampilan tema (latar, panel, dekorasi).
// Tiap layout = fungsi build() yang membuat halaman BARU (id unik) setiap dipanggil.
// Menambah layout baru cukup menambah satu objek di LAYOUTS di bawah.
import {
  PAGE_FONTS, DEFAULT_TEXT, THEME_FILES, themeAsset, softDecorLayers, newPageId,
  newTextElement, newImageElement, newButtonElement, newRsvpElement, blankPage
} from "~/utils/page-defaults";

const DARK = "#4a3a3a";
const ACCENT = "#b76b78";
const SCRIPT = PAGE_FONTS[0].value; // Great Vibes
const DISPLAY = PAGE_FONTS[1].value; // Cormorant Garamond
const SANS = PAGE_FONTS[7].value; // Work Sans

const T = (text, o = {}) => newTextElement({ text, font: SANS, color: DARK, ...o });
const N = (text, o = {}) => T(text, { font: DISPLAY, size: 32, color: ACCENT, ...o });
const PHOTO = (o = {}) => newImageElement({ shape: "oval", w: 170, h: 220, frame: "none", ...o });
const BTN = (label, o = {}) => newButtonElement({ label, action: "link", bg: ACCENT, mt: 14, ...o });

const BASE = {
  bgColor: "#efe6d8",
  bgImage: themeAsset(THEME_FILES.bgPage),
  panel: { shape: "arch", color: "#fff1db", alpha: 0.3, border: ACCENT, borderW: 1.5 },
  decor: null // null = semua dekorasi tema, [] = tanpa dekorasi
};
const page = (name, icon, elements, design = {}) => {
  const d = { ...BASE, ...design };
  return {
    id: newPageId(),
    name,
    icon,
    visible: true,
    bg: { color: d.bgColor, image: d.bgImage },
    panel: { ...d.panel },
    elements: [...elements, ...softDecorLayers(d.decor)]
  };
};
const NO_PANEL = { shape: "none", color: "#ffffff", alpha: 1, border: "", borderW: 2 };

const D = DEFAULT_TEXT;

// Urutan kategori = urutan chip filter di modal.
export const LAYOUT_CATEGORIES = [
  "Opening", "Quotes", "Love Story", "Mempelai", "Acara", "Maps", "Rundown",
  "Gallery", "Gift", "Dresscode", "Protokol", "RSVP", "Thanks"
];

export const LAYOUTS = [
  // ── Opening ──
  {
    key: "opening-1", category: "Opening", label: "Cover Klasik",
    build: () => page("Opening", "mail-open", [
      T(D.weddingSub, { size: 14.4, anim: "fadeInDown", delay: 1.5, dur: 3 }),
      N(D.nama1, { size: 60, mt: 14, anim: "fadeInLeft", delay: 1.5, dur: 3 }),
      T(D.weddingAmpersand, { font: SCRIPT, size: 24, color: ACCENT, anim: "zoomIn", delay: 1.5, dur: 3 }),
      N(D.nama2, { size: 60, anim: "fadeInRight", delay: 1.5, dur: 3 }),
      T(D.kepadaYth, { size: 14, mt: 28, anim: "zoomIn", delay: 2, dur: 3 }),
      T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4, anim: "zoomIn", delay: 2, dur: 3 }),
      newButtonElement({ label: D.openingBtnText, action: "next", bg: ACCENT, mt: 18, anim: "fadeInUp", delay: 2, dur: 2 })
    ], { bgImage: themeAsset(THEME_FILES.bgCover) })
  },
  {
    key: "opening-2", category: "Opening", label: "Cover Foto",
    build: () => page("Opening", "mail-open", [
      T(D.weddingSub, { size: 14, mt: 10, anim: "fadeInDown" }),
      PHOTO({ bind: "fotoCouple", w: 200, h: 260, frame: "ornate", mt: 14, anim: "zoomIn" }),
      N(`${D.nama1} & ${D.nama2}`, { size: 38, mt: 16, anim: "fadeInUp" }),
      T(D.tanggalAkad, { size: 13.5, mt: 4 }),
      T(D.kepadaYth, { size: 13, mt: 18 }),
      T("{{nama_tamu}}", { size: 16, bold: true, color: ACCENT, mt: 4 }),
      newButtonElement({ label: D.openingBtnText, action: "next", bg: ACCENT, mt: 16 })
    ], { bgImage: themeAsset(THEME_FILES.bgCover) })
  },

  // ── Quotes ──
  {
    key: "quotes-1", category: "Quotes", label: "Kutipan + Foto",
    build: () => page("Quotes", "quote", [
      PHOTO({ bind: "fotoCouple", w: 190, h: 250, frame: "ornate" }),
      T(D.quotesText, { size: 13.5, mt: 18 }),
      T(D.quotesSource, { size: 17, mt: 14 })
    ])
  },
  {
    key: "quotes-2", category: "Quotes", label: "Kutipan Teks",
    build: () => page("Quotes", "quote", [
      T("“", { font: SCRIPT, size: 64, color: ACCENT, mt: 40 }),
      T(D.quotesText, { size: 15, mt: 0 }),
      T(D.quotesSource, { font: DISPLAY, size: 20, color: ACCENT, mt: 18 })
    ], { panel: NO_PANEL })
  },

  // ── Love Story ──
  {
    key: "lovestory-1", category: "Love Story", label: "Kisah Cinta",
    build: () => page("Love Story", "book-open", [
      N("Kisah Kami", { size: 34 }),
      PHOTO({ w: 200, h: 140, shape: "rect", frame: "ornate", mt: 14 }),
      T("Pertama Bertemu", { font: DISPLAY, size: 20, bold: true, color: ACCENT, mt: 16 }),
      T("Tuliskan kisah singkat kalian di sini. Bagaimana pertama kali bertemu, saling mengenal, hingga memutuskan untuk melangkah bersama.", { size: 13.5, mt: 6 })
    ])
  },

  // ── Mempelai ──
  {
    key: "mempelai-1", category: "Mempelai", label: "Dua Mempelai",
    build: () => page("Mempelai", "users", [
      PHOTO({ bind: "fotoBride" }),
      N(D.brideFull, { size: 30, mt: 12 }),
      T(D.brideOrangTua, { size: 13, mt: 4 }),
      T(D.weddingAmpersand, { font: SCRIPT, size: 26, color: ACCENT, mt: 10 }),
      PHOTO({ bind: "fotoGroom", mt: 8 }),
      N(D.groomFull, { size: 30, mt: 12 }),
      T(D.groomOrangTua, { size: 13, mt: 4 })
    ])
  },
  {
    key: "mempelai-2", category: "Mempelai", label: "Mempelai Wanita",
    build: () => page("Mempelai Wanita", "users", [
      PHOTO({ bind: "fotoBride", w: 190, h: 250, frame: "ornate" }),
      N(D.brideFull, { size: 32, mt: 16 }),
      T(D.brideOrangTua, { size: 13.5, mt: 6 })
    ])
  },
  {
    key: "mempelai-3", category: "Mempelai", label: "Mempelai Pria",
    build: () => page("Mempelai Pria", "users", [
      PHOTO({ bind: "fotoGroom", w: 190, h: 250, frame: "ornate" }),
      N(D.groomFull, { size: 32, mt: 16 }),
      T(D.groomOrangTua, { size: 13.5, mt: 6 })
    ])
  },

  // ── Acara ──
  {
    key: "acara-1", category: "Acara", label: "Akad & Resepsi",
    build: () => page("Acara", "calendar-heart", [
      N("Akad Nikah", { size: 30 }),
      T(D.tanggalAkad, { size: 14, mt: 6 }),
      T(D.waktuAkad, { size: 14 }),
      T(D.lokasiAkad, { size: 14, bold: true, mt: 4 }),
      T(D.alamatAkad, { size: 13 }),
      BTN("Lihat Lokasi", { bindUrl: "mapsAkad" }),
      N("Resepsi", { size: 30, mt: 28 }),
      T(D.tanggalResepsi, { size: 14, mt: 6 }),
      T(D.waktuResepsi, { size: 14 }),
      T(D.lokasiResepsi, { size: 14, bold: true, mt: 4 }),
      T(D.alamatResepsi, { size: 13 }),
      BTN("Lihat Lokasi", { bindUrl: "mapsResepsi" })
    ])
  },
  {
    key: "acara-2", category: "Acara", label: "Satu Acara",
    build: () => page("Acara", "calendar-heart", [
      N("Resepsi", { size: 36 }),
      T("Sabtu", { font: DISPLAY, size: 22, mt: 14 }),
      T("19", { font: DISPLAY, size: 72, color: ACCENT, bold: true }),
      T("Desember 2026", { font: DISPLAY, size: 22 }),
      T(D.waktuResepsi, { size: 14, mt: 12 }),
      T(D.lokasiResepsi, { size: 14, bold: true, mt: 10 }),
      T(D.alamatResepsi, { size: 13 })
    ])
  },

  // ── Maps ──
  {
    key: "maps-1", category: "Maps", label: "Lokasi Acara",
    build: () => page("Lokasi", "map-pin", [
      N("Lokasi Acara", { size: 34 }),
      T(D.lokasiResepsi, { size: 15, bold: true, mt: 14 }),
      T(D.alamatResepsi, { size: 13, mt: 4 }),
      BTN("Buka Google Maps", { bindUrl: "mapsResepsi", mt: 18 })
    ])
  },

  // ── Rundown ──
  {
    key: "rundown-1", category: "Rundown", label: "Susunan Acara",
    build: () => page("Rundown", "clock", [
      N("Susunan Acara", { size: 32 }),
      T("08.00", { font: DISPLAY, size: 20, bold: true, color: ACCENT, mt: 18 }),
      T("Akad Nikah", { size: 14 }),
      T("11.00", { font: DISPLAY, size: 20, bold: true, color: ACCENT, mt: 14 }),
      T("Resepsi Dimulai", { size: 14 }),
      T("12.30", { font: DISPLAY, size: 20, bold: true, color: ACCENT, mt: 14 }),
      T("Makan Bersama", { size: 14 }),
      T("14.00", { font: DISPLAY, size: 20, bold: true, color: ACCENT, mt: 14 }),
      T("Acara Selesai", { size: 14 })
    ])
  },

  // ── Gallery ──
  {
    key: "galeri-1", category: "Gallery", label: "Galeri 3 Foto",
    build: () => page("Galeri", "images", [
      N("Galeri Kami", { size: 32 }),
      PHOTO({ w: 220, h: 150, shape: "rect", mt: 14 }),
      PHOTO({ w: 220, h: 150, shape: "rect", mt: 10 }),
      PHOTO({ w: 220, h: 150, shape: "rect", mt: 10 })
    ])
  },
  {
    key: "galeri-2", category: "Gallery", label: "Galeri 2 Foto",
    build: () => page("Galeri", "images", [
      N("Momen Bahagia", { size: 32 }),
      PHOTO({ w: 200, h: 260, shape: "arch", frame: "ornate", mt: 14 }),
      PHOTO({ w: 200, h: 260, shape: "arch", frame: "ornate", mt: 14 })
    ])
  },

  // ── Gift ──
  {
    key: "gift-1", category: "Gift", label: "Amplop Digital",
    build: () => page("Hadiah", "gift", [
      N("Amplop Digital", { size: 32 }),
      T("Doa restu Anda adalah hadiah terindah bagi kami. Namun jika ingin memberikan tanda kasih, dapat melalui:", { size: 13.5, mt: 10 }),
      T("Nama Bank", { font: DISPLAY, size: 22, bold: true, color: ACCENT, mt: 20 }),
      T("0000 0000 0000", { size: 18, bold: true, mt: 4 }),
      T("a.n. Nama Penerima", { size: 13.5 })
    ])
  },

  // ── Dresscode ──
  {
    key: "dresscode-1", category: "Dresscode", label: "Dress Code",
    build: () => page("Dress Code", "sparkles", [
      N("Dress Code", { size: 34 }),
      T("Kami mengundang Anda untuk berbusana dengan nuansa warna berikut:", { size: 13.5, mt: 10 }),
      T("Earth Tone & Dusty Pink", { font: DISPLAY, size: 22, bold: true, color: ACCENT, mt: 16 }),
      T("Mohon tidak mengenakan warna putih agar tidak serupa dengan busana mempelai.", { size: 13, mt: 12 })
    ])
  },

  // ── Protokol ──
  {
    key: "protokol-1", category: "Protokol", label: "Protokol Kesehatan",
    build: () => page("Protokol", "info", [
      N("Protokol Acara", { size: 32 }),
      T("Demi kenyamanan bersama, mohon perhatikan hal berikut:", { size: 13.5, mt: 10 }),
      T("• Menggunakan masker bila sedang tidak sehat", { size: 13.5, mt: 16 }),
      T("• Mencuci tangan atau memakai hand sanitizer", { size: 13.5, mt: 6 }),
      T("• Menjaga jarak dan tidak berkerumun", { size: 13.5, mt: 6 })
    ])
  },

  // ── RSVP ──
  {
    key: "rsvp-1", category: "RSVP", label: "Konfirmasi Kehadiran",
    build: () => page("RSVP", "mail-check", [
      N("Konfirmasi Kehadiran", { size: 32, anim: "fadeInUp" }),
      T("Mohon konfirmasi kehadiran Anda untuk membantu persiapan kami.", { size: 13.5, mt: 8 }),
      newRsvpElement({ bg: ACCENT, color: DARK, mt: 14, anim: "fadeInUp", delay: 0.3 })
    ])
  },

  // ── Thanks ──
  {
    key: "thanks-1", category: "Thanks", label: "Penutup",
    build: () => page("Penutup", "sparkles", [
      T(D.penutupDesc, { size: 14 }),
      T(D.penutupHormat, { size: 13, mt: 24 }),
      N(`${D.nama1} ${D.penutupAmpersand} ${D.nama2}`, { size: 36, mt: 6 })
    ])
  },
  {
    key: "thanks-2", category: "Thanks", label: "Terima Kasih + Foto",
    build: () => page("Terima Kasih", "heart", [
      PHOTO({ bind: "fotoCouple", w: 190, h: 250, frame: "ornate" }),
      N("Terima Kasih", { size: 38, mt: 16 }),
      T("Atas kehadiran dan doa restu Anda, kami ucapkan terima kasih.", { size: 13.5, mt: 8 }),
      N(`${D.nama1} ${D.penutupAmpersand} ${D.nama2}`, { size: 30, mt: 14 })
    ])
  }
];

// Layout "Halaman Kosong" (selalu ada di awal daftar, tidak punya kategori).
export const BLANK_LAYOUT = { key: "blank", category: "", label: "Halaman Kosong", build: () => blankPage("Halaman Baru") };

export const buildLayoutPage = (key) => (LAYOUTS.find((l) => l.key === key) || BLANK_LAYOUT).build();
