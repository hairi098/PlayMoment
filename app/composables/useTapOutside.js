// composables/useTapOutside.js
// Overlay edit elemen (teks, foto, tombol, galeri): ketuk di LUAR elemen yang sedang diedit memanggil onOutside (menutup panel, toolbar, dan overlay).
// Tidak dihitung "di luar": elemen halaman, bingkai/tombol elemen terpilih, dan bar alat (di luar kanvas).
// Seretan yang dimulai dari elemen lalu dilepas di area kosong juga tidak dihitung.
import { onMounted, onBeforeUnmount } from "vue";

export function useTapOutside(canvasRef, onOutside, { ignore = "" } = {}) {
  let fromInside = false; // sentuhan dimulai di elemen / bingkainya
  const inside = (t) => t instanceof Element && !!t.closest("[data-eid], .eh-root");
  function onDown(e) { fromInside = inside(e.target); }
  function onClick(e) {
    if (fromInside) { fromInside = false; return; }
    const t = e.target;
    if (!(t instanceof Element) || e.defaultPrevented) return;
    if (t.closest("[data-eid]")) return; // elemen halaman → ditangani PageStage
    if (t.closest(".eh-root")) return; // bingkai & tombol elemen terpilih
    if (ignore && t.closest(ignore)) return;
    onOutside();
  }
  onMounted(() => { canvasRef.value?.addEventListener("pointerdown", onDown, true); canvasRef.value?.addEventListener("click", onClick); });
  onBeforeUnmount(() => { canvasRef.value?.removeEventListener("pointerdown", onDown, true); canvasRef.value?.removeEventListener("click", onClick); });
}
