// utils/section-templates.js
// Katalog template halaman (utils/page-layouts.js) dipakai juga di modal Tema 1 (tap to open) — POLOS, tanpa desain:
// tanpa latar, tanpa panel/lengkung, tanpa dekorasi (animasi elemen tetap ada). Teks default diganti data undangan yang sudah diisi.
import { LAYOUTS } from "~/utils/page-layouts";
import { DEFAULT_TEXT } from "~/utils/page-defaults";

// Section modal Tema 1 → kategori template di editor Tambah Halaman
export const SECTION_CATEGORIES = {
  mempelai: ["Mempelai", "Profil"],
  galeri: ["Gallery"],
  acara: ["Acara"],
  lovestory: ["Love Story"],
  rsvp: ["RSVP"],
  gift: ["Gift"],
  dresscode: ["Dresscode"],
  maps: ["Maps"],
  rundown: ["Rundown"],
  contact: ["Contact"]
};

export const TPL_PREFIX = "tpl-";
export const isTplKey = (k) => typeof k === "string" && k.startsWith(TPL_PREFIX);

// Daftar template per section (key = "tpl-<key layout>")
export function templatesFor(section) {
  const cats = SECTION_CATEGORIES[section] || [];
  // layout 1 mempelai (wanita saja / pria saja) tidak ditawarkan: modal Mempelai selalu menampilkan pasangan
  return LAYOUTS.filter((l) => cats.includes(l.category) && !l.solo).map((l) => ({
    key: TPL_PREFIX + l.key, label: l.label, category: l.category, build: l.build
  }));
}

// Template bawaan tiap modal Tema 1 (dipakai saat user belum memilih template): isi modal SELALU dirender dari template,
// jadi semua elemen bisa diklik & diedit dengan editor yang sama (font, ukuran, warna, bold, italic, posisi, animasi, dst).
const DEFAULT_TPL_LABEL = {
  mempelai: "Dua Mempelai",
  galeri: "Mosaik",
  acara: "Akad & Resepsi",
  lovestory: "Kisah Cinta",
  rsvp: "Konfirmasi Kehadiran",
  gift: "Amplop Digital",
  dresscode: "Dress Code",
  maps: "Peta Langsung",
  rundown: "Susunan Acara",
  contact: "Kontak"
};

// Key template bawaan untuk satu section ("" kalau section tidak punya template)
export function defaultTemplateKey(section) {
  const list = templatesFor(section);
  if (!list.length) return "";
  return (list.find((t) => t.label === DEFAULT_TPL_LABEL[section]) || list[0]).key;
}

// Layout efektif: pilihan user kalau sudah template, kalau belum (bawaan lama) → template bawaan section
export function effectiveLayout(section, stored) {
  if (isTplKey(stored) && templatesFor(section).some((t) => t.key === stored)) return stored;
  return defaultTemplateKey(section) || stored || "default";
}

// Foto yang otomatis terisi dari data undangan (kalau sudah diisi)
const PHOTO_BINDS = {
  mempelai: ["fotoBride", "fotoGroom"],
  dresscode: ["dresscodeImage"],
  contact: ["fotoContact"]
};

// teks default → nama field (hanya yang unik)
let REV = null;
function rev() {
  if (REV) return REV;
  REV = {};
  const seen = {};
  Object.entries(DEFAULT_TEXT).forEach(([k, v]) => {
    if (typeof v !== "string" || v.length < 3 || k.endsWith("Url")) return;
    seen[v] = (seen[v] || 0) + 1;
    REV[v] = k;
  });
  Object.keys(seen).forEach((v) => { if (seen[v] > 1) delete REV[v]; });
  return REV;
}

// Template → halaman polos (tanpa latar/panel/dekorasi; animasi masuk animate.css TETAP dipertahankan), teks & foto terisi dari data undangan
export function plainPage(tpl, section, data = {}, content = null) {
  const p = tpl.build();
  p.bg = { color: "transparent", image: "" };
  p.panel = { shape: "none", color: "#ffffff", alpha: 1, border: "", borderW: 2 };
  p.elements = (p.elements || []).filter((e) => e.type !== "layer");
  const map = rev();
  const binds = [...(PHOTO_BINDS[section] || [])];
  p.elements.forEach((e) => {
    if (e.type === "text" && typeof e.text === "string") {
      const key = map[e.text];
      const v = key ? data?.[key] : "";
      if (v !== undefined && v !== null && String(v).trim() !== "") e.text = String(v);
    } else if (e.type === "image" && binds.length) {
      const b = binds.shift();
      if (data?.[b]) { e.bind = b; }
    }
  });
  seedFromContent(p, section, content, data);
  return p;
}

// Isi lama (store.sectionContents[section]) ikut terbawa ke template, supaya undangan yang sudah diisi tidak kembali ke contoh.
// Rundown: teks pertama = judul, sisanya berpasangan (jam, kegiatan) → diganti item rundown yang sudah ada.
// Foto bawaan galeri (dipakai kalau slot belum diisi, sama seperti tampilan galeri sebelumnya)
const DEFAULT_GALERI = [
  "/assets/invitations/gallery1.png", "/assets/invitations/gallery2.jpeg", "/assets/invitations/gallery3.jpeg", "/assets/invitations/gallery4.jpeg",
  "/assets/invitations/gallery5.jpeg", "/assets/invitations/gallery6.jpeg", "/assets/invitations/gallery7.jpeg", "/assets/invitations/gallery8.jpeg"
];

function seedFromContent(p, section, content, data) {
  // Galeri: foto yang sudah diunggah (store.undangan.galeri) ikut masuk ke elemen galeri; slot kosong → foto bawaan
  if (section === "galeri") {
    const own = Array.isArray(data?.galeri) ? data.galeri : [];
    p.elements.filter((e) => e.type === "gallery").forEach((e) => {
      e.photos = (e.photos || []).map((_, i) => (typeof own[i] === "string" && own[i].trim()) || DEFAULT_GALERI[i] || "");
    });
    return;
  }
  if (!content || section !== "rundown" || !Array.isArray(content.items) || !content.items.length) return;
  const texts = p.elements.filter((e) => e.type === "text");
  const rows = texts.slice(1);
  content.items.forEach((it, i) => {
    const t = rows[i * 2];
    const a = rows[i * 2 + 1];
    if (!t || !a) return;
    if (it?.waktu) t.text = String(it.waktu);
    if (it?.kegiatan) a.text = String(it.kegiatan);
  });
}
