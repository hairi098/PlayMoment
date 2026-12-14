<script setup>
// components/editor/tools/ButtonEditOverlay.vue
// Edit TOMBOL langsung di halaman: bar alat Teks · Tujuan · Font · Ukuran · Warna · Animasi.
//  • "Teks" = mengetik langsung di halaman (keyboard muncul, bar alat disembunyikan); centang di kanan atas = tutup keyboard
//  • "Tujuan" membuka modal pengisian tujuan (ButtonTargetModal)
//  • sebelum selesai / pindah: nama Instagram dirapikan jadi username, teks kosong → "Tombol"
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { PAGE_STAGE, igUser } from "~/utils/page-defaults";
import { openKeyboard, closeKeyboard } from "~/utils/inline-kb";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import ButtonToolSheet from "~/components/editor/tools/ButtonToolSheet.vue";
import ButtonTargetModal from "~/components/editor/ButtonTargetModal.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // tombol yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const tool = ref("");
const picked = ref(true);
const typing = computed(() => tool.value === "teks");
function startTyping() { tool.value = "teks"; openKeyboard(); } // dipanggil dari ketukan → keyboard harus dibuka langsung (iOS)
// ketukan pada deretan alat: "Teks" membuka keyboard, alat lain menutupnya (sinkron di dalam ketukan, bukan lewat watch)
function onSheetClick(e) {
  const b = e.target.closest?.("[data-tool]");
  if (!b) return;
  if (b.dataset.tool === "teks") openKeyboard(); else closeKeyboard();
}
function keepFocus(e) { if (!e.target.closest?.("input, textarea, select")) e.preventDefault(); }
watch(tool, (v) => { if (v) picked.value = true; });
watch(() => props.el, (_n, old) => { finish(old); tool.value = ""; });

const targetOpen = ref(false);

function normalizeIg(e = props.el) {
  if (e.type !== "button" || !e.ig) return;
  if (e.bindUrl) { const cur = String(props.data[e.bindUrl] ?? ""); const n = igUser(cur); if (n !== cur) props.data[e.bindUrl] = n; }
  else { const cur = String(e.url ?? ""); const n = igUser(cur); if (n !== cur) e.url = n; }
}
function finish(e = props.el) {
  if (!e) return;
  normalizeIg(e);
  if (e.type === "button" && !String(e.label ?? "").trim()) e.label = "Tombol";
}
onMounted(() => normalizeIg());
onBeforeUnmount(() => finish());

function done() {
  if (typing.value) { tool.value = ""; closeKeyboard(); return; } // sedang mengetik: tutup keyboard dulu (bar alat muncul lagi)
  document.activeElement?.blur?.();
  finish();
  emit("close");
}
function deselect() { if (typing.value) tool.value = ""; closeKeyboard(); document.activeElement?.blur?.(); finish(); }
const tick = computed(() => `${typing.value}|${tool.value}`);
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Tombol" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight"
    :typing="typing" :inline-id="picked ? el.id : ''" :tick="tick"
    @close="emit('close')" @edit="(id, part) => emit('edit', id, part)" @delete="emit('delete')" @duplicate="emit('duplicate')"
    @deselect="deselect" @done="done" @inline-activate="startTyping" @sheetdown="keepFocus" @sheetclick="onSheetClick">
    <template #sheet>
      <ButtonToolSheet v-model:tool="tool" :el="el" :data="data" :designer="designer" @target="targetOpen = true" />
    </template>
    <ButtonTargetModal v-model:open="targetOpen" :el="el" :data="data" />
  </ElementEditShell>
</template>
