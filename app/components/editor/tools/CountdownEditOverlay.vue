<script setup>
// components/editor/tools/CountdownEditOverlay.vue
// Edit HITUNG MUNDUR langsung di halaman: bar alat Waktu · Font · Ukuran · Warna · Animasi. Tanggal kosong → langsung ke alat Waktu.
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { PAGE_STAGE } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import CountdownToolSheet from "~/components/editor/tools/CountdownToolSheet.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // countdown yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const firstTool = () => (String(props.el.target || "").trim() ? "" : "waktu");
const tool = ref(firstTool());
const picked = ref(true);
watch(() => props.el, (_n, old) => { finish(old); tool.value = firstTool(); });
watch(tool, (v) => { if (v) picked.value = true; });

function finish(e = props.el) {
  if (e && !String(e.tz || "").trim()) e.tz = "WIB";
}
onBeforeUnmount(() => finish());
function deselect() { document.activeElement?.blur?.(); finish(); }
function done() { document.activeElement?.blur?.(); finish(); emit("close"); }
const tick = computed(() => `${tool.value}`);
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Hitung Mundur" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight" :tick="tick"
    @close="emit('close')" @edit="(id, part) => emit('edit', id, part)" @delete="emit('delete')" @duplicate="emit('duplicate')" @deselect="deselect" @done="done">
    <template #sheet>
      <CountdownToolSheet v-model:tool="tool" :el="el" :designer="designer" />
    </template>
  </ElementEditShell>
</template>
