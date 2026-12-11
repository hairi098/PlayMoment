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
