// composables/useBackClose.js
// Tombol Back (HP/browser) menutup overlay yang sedang terbuka (mis. edit teks langsung) — bukan pindah halaman.
// Saat overlay dibuka → dorong 1 entri riwayat; Back → overlay tutup; ditutup lewat tombol → entri riwayat dikembalikan.
import { watch, onBeforeUnmount } from "vue";

export function useBackClose(isOpen, close) {
  let pushed = false;
  const onPop = () => {
    if (!pushed) return;
    pushed = false;
    window.removeEventListener("popstate", onPop);
    close();
  };
  watch(isOpen, (open) => {
    if (typeof window === "undefined") return;
    if (open && !pushed) {
      history.pushState({ ...(history.state || {}), txEdit: 1 }, "");
      pushed = true;
      window.addEventListener("popstate", onPop);
    } else if (!open && pushed) {
      pushed = false;
      window.removeEventListener("popstate", onPop);
      history.back();
    }
  }, { immediate: true });
  onBeforeUnmount(() => {
    window.removeEventListener("popstate", onPop);
    if (pushed) { pushed = false; history.back(); } // komponen dilepas saat overlay masih terbuka → rapikan riwayat
  });
}
