<script setup>
// components/themes/InlineText.vue
// Teks yang diketik langsung di halaman (tanpa modal), seperti Canva: ketuk teks → keyboard muncul → ketik.
// Langsung mengubah el.text di store (ikut simpan otomatis). Dipakai PageStage saat prop `inline` = id elemen ini.
import { ref, onMounted } from "vue";

const props = defineProps({ el: { type: Object, required: true } });
const root = ref(null);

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
</script>

<template>
  <div ref="root" class="ps-inline" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-multiline="true" aria-label="Edit teks" @input="onInput" @click.stop />
</template>

<style scoped>
.ps-inline { min-height: 1.5em; white-space: pre-wrap; word-break: break-word; outline: 2px solid #7c3aed; outline-offset: 4px; border-radius: 4px; caret-color: #7c3aed; cursor: text; -webkit-user-select: text; user-select: text; }
</style>
