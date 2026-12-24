// Jendela samping editor: tetap terbuka saat tombol ⋯ toolbar dipakai, dan ditutup saat memilih menu lain dari ⋯.
import { onMounted, onBeforeUnmount } from "vue";

const CLOSE = "efb:close-windows";
export const closeSideWindows = () => window.dispatchEvent(new Event(CLOSE));

export function useSideWindow(open) {
  const close = () => { open.value = false; };
  onMounted(() => window.addEventListener(CLOSE, close));
  onBeforeUnmount(() => window.removeEventListener(CLOSE, close));
  const stay = (e) => {
    if (e.target?.closest?.(".efb-more, .efb-rest")) e.preventDefault();
  };
  return { onInteractOutside: stay };
}
