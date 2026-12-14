<script setup>
// components/themes/InlineText.vue
// Teks yang diketik langsung di halaman (tanpa modal), seperti Canva: ketuk teks → keyboard muncul → ketik.
// Langsung mengubah el.text di store (ikut simpan otomatis). Dipakai PageStage saat prop `inline` = id elemen ini.
import { ref, watch, nextTick, onMounted } from "vue";
import { isGuestText, guestSample, guestText } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  guestMode: { type: Boolean, default: false }, // true = teks {{nama_tamu}} diedit seperti teks biasa (yang diubah hanya teks contohnya; variabel tetap)
  typing: { type: Boolean, default: true }, // false = teks hanya terpilih (keyboard belum muncul); true = mode mengetik
  model: { type: Object, default: null } // { get, set } → mengedit nilai lain (mis. teks tombol = el.label) alih-alih el.text
});
const emit = defineEmits(["activate"]);
const root = ref(null);

// "plaintext-only" belum didukung semua browser (mis. Firefox lama) → cadangan: contenteditable biasa + tempel sebagai teks polos
const PLAIN = (() => {
  if (typeof document === "undefined") return true;
  const d = document.createElement("div");
  try { d.contentEditable = "plaintext-only"; } catch { return false; }
  return d.contentEditable === "plaintext-only";
})();

function focusEnd() {
  const r = root.value;
  if (!r) return;
  r.focus({ preventScroll: true });
  const sel = window.getSelection?.();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(r);
  range.collapse(false); // kursor di akhir teks
  sel.removeAllRanges();
  sel.addRange(range);
}

onMounted(() => {
  if (!root.value) return;
  root.value.textContent = (props.model ? props.model.get() : props.guestMode && isGuestText(props.el.text) ? guestSample(props.el.text) : props.el.text) || "";
  if (props.typing) focusEnd();
});
// tombol "Edit" / ketuk 2× → typing true → baru fokus (keyboard muncul); typing false → tutup keyboard
// cadangan: normalnya fokus/keyboard diatur langsung di handler ketukan lewat utils/inline-kb.js (wajib untuk iOS)
watch(() => props.typing, (v) => {
  if (v && document.activeElement !== root.value) nextTick(focusEnd);
  else if (!v) root.value?.blur();
}, { flush: "post" });

// ketuk saat belum mengetik = ketukan ke-2 pada teks yang sudah terpilih → mulai mengetik
function onTap() {
  if (!props.typing) emit("activate");
}

function onInput(e) {
  const v = e.target.innerText.replace(/\u00A0/g, " ");
  if (props.model) { props.model.set(v.replace(/\n+/g, " ")); return; } // teks tombol: satu baris
  props.el.text = props.guestMode && isGuestText(props.el.text) ? guestText(v) : v; // nama tamu: variabel tetap, hanya teks contoh yang berubah
}
function onPaste(e) {
  if (PLAIN) return;
  e.preventDefault();
  const t = e.clipboardData?.getData("text/plain") || "";
  document.execCommand("insertText", false, t);
}
</script>

<template>
  <div ref="root" class="ps-inline" :contenteditable="PLAIN ? 'plaintext-only' : 'true'" :inputmode="typing ? 'text' : 'none'" :class="{ idle: !typing }" spellcheck="false" role="textbox" aria-multiline="true" aria-label="Edit teks" @input="onInput" @paste="onPaste" @click.stop="onTap" />
</template>

<style scoped>
.ps-inline { min-height: 1.5em; white-space: pre-wrap; word-break: break-word; outline: 2px solid #7c3aed; outline-offset: 4px; border-radius: 4px; caret-color: #7c3aed; cursor: text; -webkit-user-select: text; user-select: text; }
.ps-inline.idle { cursor: pointer; caret-color: transparent; -webkit-tap-highlight-color: transparent; }
</style>
