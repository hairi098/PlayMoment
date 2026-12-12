// composables/useTapOutside.js
// Overlay edit elemen (teks, foto, tombol, galeri): ketuk di LUAR elemen yang sedang diedit (latar halaman, panel, dekorasi, area abu-abu)
// hanya MEMBATALKAN PILIHAN elemen — overlay (halaman + bar) tetap terbuka; keluar lewat "Selesai" / tombol Back. Perubahan tersimpan otomatis.
// Tidak dihitung "di luar": elemen halaman mana pun (ketuk elemen lain = pindah edit ke elemen itu), bingkai/tombol Duplikat·Hapus·Geser·Ubah ukuran,
// dan bar alat (di luar kanvas). Geseran/seretan tidak ikut dihitung karena klik setelah seret sudah ditahan oleh ElementHandles.
import { onMounted, onBeforeUnmount } from "vue";

export function useTapOutside(canvasRef, onOutside, { ignore = "" } = {}) {
  function onClick(e) {
    const t = e.target;
    if (!(t instanceof Element) || e.defaultPrevented) return;
    if (t.closest("[data-eid]")) return; // elemen halaman → ditangani PageStage
    if (t.closest(".eh-root")) return; // bingkai & tombol elemen terpilih
    if (ignore && t.closest(ignore)) return;
    onOutside();
  }
  onMounted(() => canvasRef.value?.addEventListener("click", onClick));
  onBeforeUnmount(() => canvasRef.value?.removeEventListener("click", onClick));
}
