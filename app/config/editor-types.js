// config/editor-types.js
// Tipe editor per tema:
//  - "visual" : tampil seperti preview (Cover + Isi Undangan); klik objek → modal SAMA seperti preview, teks di dalamnya bisa diedit langsung (Tema 1)
//  - "scroll" : daftar section accordion, isi tampil langsung & bisa diedit di tempat (Tema 1 & lainnya)
//  - "page"   : canvas per halaman, teks diedit langsung (Nuxt UI Editor) ala Satu Momen
export const EDITOR_TYPE_BY_THEME = {
  "tema-1": "visual",
  "tema-2": "page"
};

export function getEditorType(temaSlug) {
  return EDITOR_TYPE_BY_THEME[temaSlug] || "scroll";
}

export function isPageTheme(temaSlug) {
  return getEditorType(temaSlug) === "page";
}

// Fitur yang dibedakan per tipe editor (Editor 1 = "visual"/"scroll", Editor 2 = "page").
//  - animAutoDefaults : memilih animasi otomatis mengisi "Mulai" & "Lama" bawaan yang profesional
//  - fullTextEditor   : ketuk teks → editor desain LENGKAP (font, warna, efek, animasi, dst). Mati = form isi teks sederhana
//  - visualMode       : tampilan visual (mockup HP, ketuk objek) tersedia. Mati = hanya tampilan DAFTAR section
//  - animLiveApply    : animasi di panel teks (HP) langsung diterapkan ke elemen saat dipilih
// Mau menyalakan fitur di editor lain? Cukup ubah true/false di sini.
export const EDITOR_FEATURES = {
  page: { fullTextEditor: true, animAutoDefaults: true, animLiveApply: true },
  visual: { visualMode: false, fullTextEditor: true, animAutoDefaults: true, animLiveApply: true }, // Tema 1: editing SAMA dengan Editor 2 (tanpa tambah halaman/elemen), tampilan daftar saja
  scroll: { fullTextEditor: false, animAutoDefaults: false, animLiveApply: false }
};

export function editorFeatures(temaSlug) {
  return EDITOR_FEATURES[getEditorType(temaSlug)] || EDITOR_FEATURES.scroll;
}
