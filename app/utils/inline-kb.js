// utils/inline-kb.js
// Buka/tutup keyboard HP untuk teks yang sedang diedit langsung di halaman (.ps-inline).
// PENTING: harus dipanggil LANGSUNG di dalam handler ketukan (tanpa await / nextTick / watch) — iOS Safari hanya memunculkan
// keyboard kalau focus() terjadi dalam rangkaian ketukan yang sama. Selama belum mengetik, elemen memakai inputmode="none"
// (bisa terpilih tapi keyboard tidak muncul); saat mengetik inputmode="text".
function node() {
  return typeof document === "undefined" ? null : document.querySelector(".ps-inline");
}
export function openKeyboard() {
  const n = node();
  if (!n) return;
  n.setAttribute("inputmode", "text");
  n.blur(); // fokus ulang supaya keyboard menyesuaikan inputmode baru
  n.focus({ preventScroll: true });
  const sel = window.getSelection?.();
  if (!sel) return;
  const r = document.createRange();
  r.selectNodeContents(n);
  r.collapse(false); // kursor di akhir teks
  sel.removeAllRanges();
  sel.addRange(r);
}
export function closeKeyboard() {
  const n = node();
  if (!n) return;
  n.setAttribute("inputmode", "none");
  n.blur();
}
