// composables/useBackClose.js
// Tombol Back (HP/browser) menutup overlay yang sedang terbuka (mis. edit teks langsung) — bukan pindah halaman.
// Saat overlay dibuka → dorong 1 entri riwayat; Back → overlay tutup; ditutup lewat tombol → entri riwayat dikembalikan.
//
// PENTING (bug "tiba-tiba keluar editor saat pindah elemen"): pindah elemen beda tipe = overlay lama dilepas lalu overlay baru dipasang
// dalam satu ketukan. history.back() itu asinkron, jadi popstate-nya bisa mengenai overlay BARU dan menutupnya. Karena itu seluruh overlay
// berbagi satu penghitung: entri riwayat dirapikan SETELAH semuanya selesai dipasang/dilepas (bukan saat tiap overlay dilepas),
// dan popstate hasil rapi-rapi itu diabaikan.
import { watch, onBeforeUnmount } from "vue";

const stack = []; // overlay yang sedang terbuka (paling atas = terakhir)
let entries = 0; // jumlah entri riwayat yang kita dorong
let skip = 0; // jumlah popstate buatan kita sendiri yang harus diabaikan
let listening = false;
let settleT = null;

function onPop() {
  if (skip > 0) { skip--; return; } // popstate dari rapi-rapi riwayat kita sendiri
  if (entries > 0) entries--;
  stack[stack.length - 1]?.close(); // Back dari pengguna → tutup overlay paling atas
}

function enter(entry) {
  if (!listening) { window.addEventListener("popstate", onPop); listening = true; }
  stack.push(entry);
  history.pushState({ ...(history.state || {}), txEdit: 1 }, "");
  entries++;
}

function leave(entry) {
  const i = stack.indexOf(entry);
  if (i >= 0) stack.splice(i, 1);
  clearTimeout(settleT);
  // tunda: kalau overlay lain dipasang di ketukan yang sama (pindah elemen), jumlah entri dihitung ulang setelahnya
  settleT = setTimeout(() => {
    const extra = entries - stack.length;
    if (extra <= 0) return;
    entries -= extra;
    skip++;
    history.go(-extra);
  }, 0);
}

export function useBackClose(isOpen, close) {
  const entry = { close };
  let open = false;
  watch(isOpen, (v) => {
    if (typeof window === "undefined") return;
    if (v && !open) { open = true; enter(entry); }
    else if (!v && open) { open = false; leave(entry); }
  }, { immediate: true });
  onBeforeUnmount(() => { if (open) { open = false; leave(entry); } });
}
