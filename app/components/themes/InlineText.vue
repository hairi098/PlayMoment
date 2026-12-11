<script setup>
// components/themes/InlineText.vue
// Teks yang diketik langsung di halaman (tanpa modal), seperti Canva: ketuk teks → keyboard muncul → ketik.
// Langsung mengubah el.text di store (ikut simpan otomatis). Dipakai PageStage saat prop `inline` = id elemen ini.
import { ref, onMounted } from "vue";

const props = defineProps({ el: { type: Object, required: true } });
const root = ref(null);

// "plaintext-only" belum didukung semua browser (mis. Firefox lama) → cadangan: contenteditable biasa + tempel sebagai teks polos
const PLAIN = (() => {
  if (typeof document === "undefined") return true;
  const d = document.createElement("div");
  try { d.contentEditable = "plaintext-only"; } catch { return false; }
  return d.contentEditable === "plaintext-only";
})();

onMounted(() => {
  const r = root.value;
  if (!r) return;
  r.textContent = props.el.text || "";
  r.focus({ preventScroll: true });
  const sel = window.getSelection?.();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(r);
  range.collapse(false); // kursor di akhir teks
  sel.removeAllRanges();
  sel.addRange(range);
});

function onInput(e) {
  props.el.text = e.target.innerText.replace(/\u00A0/g, " ");
}
function onPaste(e) {
  if (PLAIN) return;
  e.preventDefault();
  const t = e.clipboardData?.getData("text/plain") || "";
  document.execCommand("insertText", false, t);
}
</script>

<template>
  <div ref="root" class="ps-inline" :contenteditable="PLAIN ? 'plaintext-only' : 'true'" spellcheck="false" role="textbox" aria-multiline="true" aria-label="Edit teks" @input="onInput" @paste="onPaste" @click.stop />
</template>

<style scoped>
.ps-inline { min-height: 1.5em; white-space: pre-wrap; word-break: break-word; outline: 2px solid #7c3aed; outline-offset: 4px; border-radius: 4px; caret-color: #7c3aed; cursor: text; -webkit-user-select: text; user-select: text; }
</style>
