<script setup>
// components/themes/SectionQuotes.vue
// Quotes / ayat: tampil PALING ATAS isi modal Mempelai, polos (tanpa kotak, tanpa toggle).
// Dipakai di undangan (Tema1) dan di panel Mempelai pada daftar editor.
// Mode editable: ketuk teks → emit "edit" { key: "text" | "source", value }; induk yang membuka form edit & menyimpan.
import { computed } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";

const props = defineProps({ editable: { type: Boolean, default: false } });
const emit = defineEmits(["edit"]);
const store = useUndanganStore();

const DEF_TEXT =
  "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.";
const DEF_SOURCE = "QS. Ar-Rum: 21";

const q = computed(() => store.sectionContents?.quotes || {});
const text = computed(() => [q.value.text, q.value.text2].filter(Boolean).join(" ") || DEF_TEXT);
const source = computed(() => q.value.source || DEF_SOURCE);
const active = computed(() => store.sectionStates?.quotes?.active !== false);
const showText = computed(() => store.sectionStates?.quotes?.fields?.quotesText !== false);
const showSource = computed(() => store.sectionStates?.quotes?.fields?.quotesSource !== false);

function edit(key, value) {
  if (props.editable) emit("edit", { key, value });
}
</script>

<template>
  <div v-if="active && (showText || showSource)" class="sq-wrap">
    <p v-if="showText" class="sq-text" :class="{ 'sq-edit': editable }" @click.stop.prevent="edit('text', text)">"{{ text }}"</p>
    <p v-if="showSource" class="sq-source" :class="{ 'sq-edit': editable }" @click.stop.prevent="edit('source', source)">— {{ source }}</p>
  </div>
</template>

<style scoped>
.sq-wrap { padding: 4px 8px 10px; }
.sq-text { font-size: 12px; color: #475569; text-align: center; font-style: italic; line-height: 1.6; margin: 0 0 6px; }
.sq-source { font-size: 11px; color: #94a3b8; text-align: center; font-style: italic; margin: 0; }
.sq-edit { cursor: pointer; border-radius: 6px; outline: 1.5px dashed rgba(126, 206, 196, 0.55); outline-offset: 3px; }
</style>
