// utils/anim-replay.js
// Putar ulang animasi masuk elemen LANGSUNG di halaman yang sedang tampil (dipakai Editor 1 & 2, termasuk overlay halaman
// yang tampil "still"). Elemen diberi class `pm-play` supaya lolos dari aturan `.ps-stage.still` (semua animasi dihentikan).
import { nextTick, onMounted, onBeforeUnmount } from "vue";

export function replayAnim(container, id) {
  const n = container && id ? container.querySelector(`[data-eid="${id}"]`) : null;
  if (!n) return false;
  const all = [n, ...n.querySelectorAll(".animate__animated")];
  n.classList.add("pm-play");
  for (const a of all) { a.style.animationName = "none"; void a.offsetWidth; a.style.animationName = ""; }
  return true;
}

// Dengarkan event "pm-anim-picked" (dikirim AnimPicker saat animasi dipilih) dan putar elemen `getId()` di dalam `getRoot()`.
export function useAnimReplay(getRoot, getId) {
  const on = () => nextTick(() => nextTick(() => replayAnim(getRoot(), getId())));
  onMounted(() => window.addEventListener("pm-anim-picked", on));
  onBeforeUnmount(() => window.removeEventListener("pm-anim-picked", on));
}
