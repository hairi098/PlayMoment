// utils/section-templates.js
// Katalog template halaman (utils/page-layouts.js) dipakai juga di modal Tema 1 (tap to open) — POLOS, tanpa desain:
// tanpa latar, tanpa panel/lengkung, tanpa dekorasi (animasi elemen tetap ada). Teks default diganti data undangan yang sudah diisi.
import { LAYOUTS } from "~/utils/page-layouts";
import { DEFAULT_TEXT, newTextElement } from "~/utils/page-defaults";

// Section modal Tema 1 → kategori template di editor Tambah Halaman
export const SECTION_CATEGORIES = {
  opening: ["Opening"],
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
  opening: "Cover Klasik",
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
  opening: ["fotoCouple"],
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

// ── Quotes / ayat di modal Mempelai: elemen teks biasa (id tetap) di paling atas halaman, diedit dengan editor teks yang sama ──
export const QUOTE_TEXT_ID = "mp-quote-text";
export const QUOTE_SRC_ID = "mp-quote-src";
const QUOTE_DEF_TEXT = "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.";
const QUOTE_DEF_SRC = "QS. Ar-Rum: 21";

// Elemen quote dari data lama (store.sectionContents.quotes) — section/field yang disembunyikan tidak dibuat. `store` = useUndanganStore()
export function quoteElements(store) {
  const q = store?.sectionContents?.quotes || {};
  const st = store?.sectionStates?.quotes;
  if (st?.active === false) return [];
  const text = [q.text, q.text2].filter(Boolean).join(" ") || QUOTE_DEF_TEXT;
  const src = q.source || QUOTE_DEF_SRC;
  const out = [];
  if (st?.fields?.quotesText !== false) out.push(newTextElement({ id: QUOTE_TEXT_ID, text: `\u201C${text}\u201D`, size: 13, italic: true, color: "#475569", mt: 4 }));
  if (st?.fields?.quotesSource !== false) out.push(newTextElement({ id: QUOTE_SRC_ID, text: `\u2014 ${src}`, size: 12, italic: true, color: "#94a3b8", mt: 4 }));
  return out;
}
export const hasQuoteElements = (page) => !!(page?.elements || []).some((e) => e.id === QUOTE_TEXT_ID || e.id === QUOTE_SRC_ID);

// Template → halaman polos (tanpa latar/panel/dekorasi; animasi masuk animate.css TETAP dipertahankan), teks & foto terisi dari data undangan
export function plainPage(tpl, section, data = {}, content = null, quotes = null) {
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
  if (section === "mempelai" && Array.isArray(quotes) && quotes.length) {
    const first = p.elements[0]; // elemen pertama template (foto) dijauhkan sedikit dari quote/ayat di atasnya
    if (first) first.mt = (Number(first.mt) || 0) + 14;
    p.elements.unshift(...quotes); // quote/ayat paling atas
  }
  return p;
}

// Isi lama (store.sectionContents[section]) ikut terbawa ke template, supaya undangan yang sudah diisi tidak kembali ke contoh.
// Rundown: teks pertama = judul, sisanya berpasangan (jam, kegiatan) → diganti item rundown yang sudah ada.
function seedFromContent(p, section, content, data) {
  // Galeri: foto yang sudah diunggah (store.undangan.galeri) ikut masuk ke elemen galeri.
  // Slot yang belum diisi dibiarkan KOSONG (tombol "+"), sama persis dengan editor Tema 2 — tidak lagi diisi foto contoh.
  if (section === "galeri") {
    const own = Array.isArray(data?.galeri) ? data.galeri : [];
    p.elements.filter((e) => e.type === "gallery").forEach((e) => {
      e.photos = (e.photos || []).map((_, i) => (typeof own[i] === "string" && own[i].trim()) || "");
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
