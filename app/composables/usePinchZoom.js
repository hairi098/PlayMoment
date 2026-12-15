import { ref, watch, nextTick, onBeforeUnmount } from "vue";

// Zoom cubit (2 jari) KHUSUS kanvas halaman di layar edit — bar atas & panel alat bawah tidak ikut ter-zoom.
// Dua jari = zoom + geser kanvas (kanvas overflow:auto, titik di antara jari tetap di tempatnya).
// Satu jari tetap dipakai halaman (ketuk / geser elemen), jadi tidak bentrok dengan pengeditan.
export function usePinchZoom(elRef, { min = 1, max = 4 } = {}) {
  const zoom = ref(1);
  const pts = new Map();
  let g = null;
  let bound = null;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pair = () => { const [a, b] = [...pts.values()]; return [a, b]; };

  function begin(el) {
    const [a, b] = pair();
    const r = el.getBoundingClientRect();
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    g = { d: Math.max(dist(a, b), 1), z: zoom.value, fx: el.scrollLeft + mx - r.left, fy: el.scrollTop + my - r.top };
  }
  function onDown(e) {
    const el = elRef.value;
    if (!el || e.pointerType === "mouse") return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { begin(el); e.stopPropagation(); }
    else if (pts.size > 2) e.stopPropagation();
  }
  function onMove(e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size < 2 || !g) return;
    e.stopPropagation(); e.preventDefault(); // dua jari = zoom, jari pertama tidak ikut menggeser elemen
    const el = elRef.value;
    if (!el) return;
    const [a, b] = pair();
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const z = Math.min(max, Math.max(min, g.z * dist(a, b) / g.d));
    const ratio = z / g.z, gg = g, r = el.getBoundingClientRect();
    zoom.value = z;
    nextTick(() => { el.scrollLeft = gg.fx * ratio - (mx - r.left); el.scrollTop = gg.fy * ratio - (my - r.top); });
  }
  function onUp(e) {
    pts.delete(e.pointerId);
    if (pts.size < 2) g = null;
  }
  function bind(el) {
    el.addEventListener("pointerdown", onDown, true);
    el.addEventListener("pointermove", onMove, true);
    el.addEventListener("pointerup", onUp, true);
    el.addEventListener("pointercancel", onUp, true);
    bound = el;
  }
  function unbind() {
    if (!bound) return;
    bound.removeEventListener("pointerdown", onDown, true);
    bound.removeEventListener("pointermove", onMove, true);
    bound.removeEventListener("pointerup", onUp, true);
    bound.removeEventListener("pointercancel", onUp, true);
    bound = null;
  }
  watch(elRef, (el) => { unbind(); if (el) bind(el); }, { immediate: true, flush: "post" });
  onBeforeUnmount(unbind);

  function reset() {
    zoom.value = 1;
    pts.clear(); g = null;
    const el = elRef.value;
    if (el) nextTick(() => { el.scrollLeft = 0; el.scrollTop = 0; });
  }
  return { zoom, reset };
}
