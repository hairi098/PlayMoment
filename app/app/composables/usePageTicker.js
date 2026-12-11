// composables/usePageTicker.js
// Satu jam bersama (1 detik sekali) untuk semua countdown di halaman → thumbnail/halaman banyak pun hanya satu timer.
// Nilai 0 sampai komponen terpasang di browser (aman untuk SSR, tidak ada beda tampilan server vs browser).
import { ref, onMounted, onBeforeUnmount } from "vue";

const now = ref(0);
let timer = null;
let subs = 0;

export function usePageTicker() {
  let on = false;
  onMounted(() => {
    on = true;
    subs += 1;
    now.value = Date.now();
    if (!timer) timer = setInterval(() => { now.value = Date.now(); }, 1000);
  });
  onBeforeUnmount(() => {
    if (!on) return;
    subs -= 1;
    if (subs <= 0) { clearInterval(timer); timer = null; subs = 0; }
  });
  return now;
}
