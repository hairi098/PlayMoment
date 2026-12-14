<script setup>
// components/themes/GiftPartText.vue
// Satu baris teks kartu gift (bank · nomor · atas nama). Sama seperti teks di halaman lain: diketik LANGSUNG di halaman (tanpa kotak input terpisah).
// editing = true → baris ini jadi contenteditable + keyboard muncul. Gaya (font/ukuran/warna/posisi) datang dari induk lewat class & style.
import { ref, watch, nextTick } from "vue";

const props = defineProps({
  el: { type: Object, required: true }, // elemen kartu gift (objek reaktif di store)
  field: { type: String, required: true }, // bank | number | holder
  placeholder: { type: String, default: "" },
  editable: { type: Boolean, default: false },
  editing: { type: Boolean, default: false },
  eid: { type: String, default: undefined }, // "<idKartu>:<bagian>" (hanya saat bagian bisa dipilih)
  max: { type: Number, default: 60 }
});

const node = ref(null);
const value = () => String(props.el[props.field] ?? "");

function caretToEnd(n) {
  const r = document.createRange();
  r.selectNodeContents(n);
  r.collapse(false);
  const s = window.getSelection();
  s?.removeAllRanges();
  s?.addRange(r);
}
// saat mulai mengetik: isi awal ditulis SEKALI ke DOM (setelah itu DOM dipegang browser, supaya kursor tidak loncat), lalu fokus
watch(() => props.editing, async (on) => {
  if (!on) return;
  await nextTick();
  const n = node.value;
  if (!n) return;
  n.textContent = value();
  n.focus({ preventScroll: true });
  caretToEnd(n);
}, { immediate: true });

function onInput(e) {
  const n = e.target;
  let v = String(n.innerText || "").replace(/[\r\n]+/g, " ");
  if (v.length > props.max) { v = v.slice(0, props.max); n.textContent = v; caretToEnd(n); }
  props.el[props.field] = v;
}
function onPaste(e) { // tempel sebagai teks polos satu baris
  const t = String(e.clipboardData?.getData("text/plain") || "").replace(/[\r\n]+/g, " ");
  document.execCommand("insertText", false, t);
}
</script>

<template>
  <div v-if="editing" ref="node" class="ed typing" contenteditable="true" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="done"
    :inputmode="field === 'number' ? 'numeric' : undefined" :data-placeholder="placeholder" :data-gc="field" :data-eid="eid" data-etype="giftpart"
    @input="onInput" @paste.prevent="onPaste" @keydown.enter.prevent="$event.target.blur()" />
  <div v-else :class="{ ed: editable }" :data-gc="field" :data-eid="eid" data-etype="giftpart">{{ value() || (editable ? placeholder : "") }}</div>
</template>
