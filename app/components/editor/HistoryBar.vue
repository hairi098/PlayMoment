<script setup>
// components/editor/HistoryBar.vue
// Ikon polos teal tanpa kotak: [‹ Keluar] [↶ Urungkan] [↷ Ulangi]. Dipakai di topbar editor & semua layar edit.
// `back` = tampilkan tombol keluar (‹). Ketuk → emit("back"); induk yang menentukan (biasanya sama dengan Selesai).
import { usePageHistory } from "~/composables/usePageHistory";

defineProps({ back: { type: Boolean, default: false }, backLabel: { type: String, default: "Keluar" } });
const emit = defineEmits(["back", "change"]);
const { canUndo, canRedo, undo, redo } = usePageHistory();

function tap(fn) {
  if (navigator.vibrate) navigator.vibrate(6);
  if (fn() !== false) emit("change");
}
</script>

<template>
  <div class="hb" role="toolbar" aria-label="Riwayat desain" @mousedown.prevent>
    <button v-if="back" type="button" class="hb-btn" :aria-label="backLabel" :title="backLabel" @click="emit('back')">
      <UIcon name="i-lucide-chevron-left" />
    </button>
    <button type="button" class="hb-btn" aria-label="Urungkan" title="Urungkan" :disabled="!canUndo" @click="tap(undo)">
      <UIcon name="i-lucide-undo-2" />
    </button>
    <button type="button" class="hb-btn" aria-label="Ulangi" title="Ulangi" :disabled="!canRedo" @click="tap(redo)">
      <UIcon name="i-lucide-redo-2" />
    </button>
  </div>
</template>

<style scoped>
/* Brand PlayMoment: ikon teal polos, tanpa kotak/border/latar. */
.hb { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 0; height: 40px; background: none; border: 0; box-shadow: none; padding: 0; }
.hb-btn { width: 38px; height: 38px; border: 0; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: transparent; color: var(--pm-primary-dark, #00664b); -webkit-tap-highlight-color: transparent; transition: background-color .15s, color .15s, transform .15s; cursor: pointer; }
.hb-btn:hover:not(:disabled) { background: var(--pm-primary-soft, #f0fdfa); }
.hb-btn:active:not(:disabled) { background: #ccfbf1; transform: scale(.92); }
.hb-btn:focus-visible { outline: 2px solid var(--pm-primary, #007a5a); outline-offset: 1px; }
.hb-btn:disabled { color: #cbd5e1; cursor: default; }
.hb-btn :deep(svg), .hb-btn :deep([class*="i-lucide"]) { width: 22px; height: 22px; }
@media (prefers-reduced-motion: reduce) { .hb-btn { transition: none; } }
</style>
