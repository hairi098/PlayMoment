<script setup>
// components/editor/EditorTopBar.vue
// Topbar editor — komponen terpisah (fixed ke viewport, tidak ikut zoom kanvas).
// Desktop (≥1024px): kembali · logo · menu proyek · [undo/redo · Preview] · Publish. HP/tablet: kembali · judul · kirim.
import HistoryBar from "~/components/editor/HistoryBar.vue";
import logoEditor from "~/assets/images/logo-editor.png";

defineProps({
  menu: { type: Array, default: () => [] }, // [{ key, label }]
  title: { type: String, default: "" }, // judul pengaturan (tampil di HP)
  showHistory: { type: Boolean, default: false }, // undo/redo hanya untuk undangan bertipe halaman
});
const emit = defineEmits(["back", "menu", "preview", "publish"]);
</script>

<template>
  <header class="ep-topbar">
    <button type="button" class="ep-back-btn" aria-label="Kembali" @click="emit('back')">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m15 19-7-7 7-7" /></svg>
    </button>
    <div class="ep-tb-d ep-tb-brand"><img :src="logoEditor" alt="Velluna" /><span>Velluna</span></div>
    <h1 class="ep-topbar-title">{{ title || "— Belum ada judul pengaturan —" }}</h1>
    <div class="ep-tb-d ep-tb-actions">
      <button v-for="u in menu" :key="u.key" type="button" class="ep-tb-btn ep-tb-menu" :title="u.label" :aria-label="u.label" :data-tour="`sc-${u.key}`" @click="emit('menu', u.key)">{{ u.label }}</button>
    </div>
    <div class="ep-tb-d ep-tb-right">
      <HistoryBar v-if="showHistory" class="ep-tb-hist" />
      <button type="button" class="ep-tb-btn" @click="emit('preview')"><UIcon name="i-lucide-eye" /> Preview</button>
    </div>
    <button type="button" class="ep-share-btn" aria-label="Publish" @click="emit('publish')">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
    </button>
  </header>
</template>

<style scoped>
/* ── HP & tablet kecil: topbar menempel di atas halaman ── */
.ep-topbar { position: sticky; top: 0; z-index: 50; background: #fff; border-bottom: 1px solid #edf2f7; display: flex; align-items: center; gap: 10px; padding: 12px 16px; }
.ep-back-btn, .ep-share-btn { background: none; border: none; cursor: pointer; color: #004835; padding: 4px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: background 0.15s; flex-shrink: 0; }
.ep-back-btn:hover, .ep-share-btn:hover { background: #f0f4f8; }
.ep-share-btn { margin-left: auto; color: #a8dccb; }
.ep-topbar-title { font-size: 15px; font-weight: 700; color: #004835; flex: 1; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ep-tb-d { display: none; } /* elemen khusus desktop */

/* ── Desktop (≥1024px): bar tetap setinggi 52px, menempel ke viewport ── */
@media (min-width: 1024px) {
  .ep-topbar { position: fixed; top: 0; left: 0; right: 0; height: 52px; box-sizing: border-box; z-index: 60; padding: 0 16px; background: #fff; border-bottom: 1px solid #e6e9ee; box-shadow: none; gap: 10px; }
  .ep-back-btn { width: 32px; height: 32px; border-radius: 8px; color: #334155; }
  .ep-back-btn:hover { background: #f1f5f9; }
  .ep-topbar-title { display: none; }
  .ep-tb-d { display: flex; align-items: center; }
  .ep-tb-brand { gap: 8px; padding-right: 10px; color: #004835; font-size: 15px; font-weight: 700; letter-spacing: .01em; }
  .ep-tb-brand img { height: 22px; width: auto; filter: brightness(.55) saturate(2); }
  .ep-tb-actions { gap: 2px; }
  .ep-tb-right { margin-left: auto; gap: 2px; }
  .ep-tb-hist { --pm-primary-dark: #334155; --pm-primary-soft: #f1f5f9; margin-right: 6px; padding-right: 8px; border-right: 1px solid #e6e9ee; }
  .ep-tb-btn { height: 32px; padding: 0 10px; border-radius: 8px; border: 0; background: transparent; color: #334155; font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; transition: background .15s; }
  .ep-tb-btn .iconify, .ep-tb-btn svg { width: 16px; height: 16px; flex: none; }
  .ep-tb-btn:hover { background: #f1f5f9; color: #004835; }
  .ep-tb-menu { padding: 0 12px; }
  .ep-share-btn { margin-left: 6px; height: 32px; padding: 0 16px; border-radius: 8px; background: #004835; color: #fff; font-size: 13px; font-weight: 700; gap: 7px; box-shadow: none; }
  .ep-share-btn:hover { background: #00664b; }
  .ep-share-btn svg { width: 15px; height: 15px; }
  .ep-share-btn::after { content: "Publish"; }
}
</style>
