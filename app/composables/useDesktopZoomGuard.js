// composables/useDesktopZoomGuard.js
// Pelengkap useLockPageZoom (yang menangani layar sentuh): di desktop, cubit trackpad / Ctrl + roda mouse / Ctrl +, −, 0
// biasanya memperbesar SELURUH halaman sehingga topbar & rail ikut membesar. Di sini gestur itu dicegat dan dialihkan
// jadi zoom KANVAS lewat event "pm-canvas-zoom" ({ factor } | { step } | { reset }) yang didengarkan PageEditor.
import { onMounted, onBeforeUnmount, unref } from "vue";

export function useDesktopZoomGuard(enabled = true) {
  if (typeof window === "undefined") return;
  const on = () => unref(enabled) !== false;
  const send = (detail) => window.dispatchEvent(new CustomEvent("pm-canvas-zoom", { detail }));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const onWheel = (e) => {
    if (!on() || !e.ctrlKey) return;
    e.preventDefault(); // cubit trackpad desktop = wheel + ctrlKey
    send({ factor: Math.exp(-clamp(e.deltaY, -30, 30) * 0.01) });
  };
  const onKey = (e) => {
    if (!on() || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key === "+" || e.key === "=") { e.preventDefault(); send({ step: 1 }); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); send({ step: -1 }); }
    else if (e.key === "0") { e.preventDefault(); send({ reset: true }); }
  };
  onMounted(() => {
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey, true);
  });
  onBeforeUnmount(() => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey, true);
  });
}
