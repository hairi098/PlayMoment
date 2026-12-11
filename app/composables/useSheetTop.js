// composables/useSheetTop.js
// Posisi atas panel edit bawah (sheet) di layar, dalam px dari atas viewport; 0 = panel tidak terbuka / belum terukur.
// Dipakai supaya halaman bisa dikecilkan UTUH (tidak terpotong) di area di atas panel saat sebuah elemen diedit.
import { ref, watch, onBeforeUnmount } from "vue";

export function useSheetTop(openRef) {
  const top = ref(0);
  let timer = null;
  const measure = () => {
    if (typeof document === "undefined") return;
    const all = document.querySelectorAll('[role="dialog"]');
    const p = all[all.length - 1]; // panel edit dibuka paling akhir
    const t = p ? Math.round(p.getBoundingClientRect().top) : 0;
    if (Math.abs(t - top.value) >= 4) top.value = t;
  };
  watch(openRef, (o) => {
    clearInterval(timer);
    if (o) { timer = setInterval(measure, 250); setTimeout(measure, 120); } // ikut berubah saat keyboard / tab panel berganti
    else top.value = 0;
  }, { immediate: true });
  onBeforeUnmount(() => clearInterval(timer));
  return top;
}
