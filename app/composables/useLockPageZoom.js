import { onMounted, onBeforeUnmount } from "vue";

// Kunci zoom bawaan browser (cubit 2 jari pada seluruh halaman) selama layar editor terbuka.
// Penyebab bar atas & nav bawah "rusak": saat browser memperbesar visual viewport, elemen
// sticky/fixed (topbar, bottom nav, overlay editor) tidak ikut ter-zoom sehingga bergeser / terpotong.
// Zoom khusus kanvas tetap jalan lewat usePinchZoom (pointer events), jadi tidak terpengaruh.
export function useLockPageZoom() {
  let meta = null;
  let metaCreated = false;
  let prevContent = "";
  const block = (e) => e.preventDefault();
  const blockMulti = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); };

  onMounted(() => {
    // iOS Safari mengabaikan user-scalable=no → cegat event gesture-nya
    document.addEventListener("gesturestart", block, { passive: false });
    document.addEventListener("gesturechange", block, { passive: false });
    document.addEventListener("gestureend", block, { passive: false });
    // Android / Chrome: cubit 2 jari di luar kanvas
    document.addEventListener("touchmove", blockMulti, { passive: false });

    meta = document.querySelector('meta[name="viewport"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "viewport"; meta.content = "width=device-width, initial-scale=1"; document.head.appendChild(meta); metaCreated = true; }
    prevContent = meta.getAttribute("content") || "";
    const base = prevContent.replace(/,?\s*(maximum-scale|minimum-scale|user-scalable)\s*=\s*[^,]+/gi, "");
    meta.setAttribute("content", `${base}, maximum-scale=1, user-scalable=no`);

    document.documentElement.classList.add("pe-nozoom"); // touch-action: pan-x pan-y (lihat CSS)
  });

  onBeforeUnmount(() => {
    document.removeEventListener("gesturestart", block);
    document.removeEventListener("gesturechange", block);
    document.removeEventListener("gestureend", block);
    document.removeEventListener("touchmove", blockMulti);
    if (meta) { if (metaCreated) meta.remove(); else meta.setAttribute("content", prevContent); }
    document.documentElement.classList.remove("pe-nozoom");
  });
}
