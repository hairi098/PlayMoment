<script setup>
// components/editor/tools/MapEditOverlay.vue
// Edit PETA langsung di halaman: bar alat Lokasi · Bentuk · Ukuran · Animasi. Modal hanya untuk pemilih titik di peta (butuh layar luas).
// Peta tanpa titik & alamat → langsung ke alat Lokasi.
import { ref, computed, watch } from "vue";
import { PAGE_STAGE } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import MapToolSheet from "~/components/editor/tools/MapToolSheet.vue";
import MapPickModal from "~/components/editor/MapPickModal.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // peta yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const hasMapPoint = (e) => e.lat !== "" && e.lng !== "" && e.lat != null && e.lng != null && Number.isFinite(Number(e.lat)) && Number.isFinite(Number(e.lng));
const firstTool = () => (!hasMapPoint(props.el) && !String(props.el.address || "").trim() ? "lokasi" : "");
const tool = ref(firstTool());
const picked = ref(true);
watch(() => props.el, () => { tool.value = firstTool(); });
watch(tool, (v) => { if (v) picked.value = true; });

const mapOpen = ref(false);
function deselect() { document.activeElement?.blur?.(); }
function done() { document.activeElement?.blur?.(); emit("close"); }
const tick = computed(() => `${tool.value}`);
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Peta Lokasi" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight" :tick="tick"
    @close="emit('close')" @edit="(id, part) => emit('edit', id, part)" @delete="emit('delete')" @duplicate="emit('duplicate')" @deselect="deselect" @done="done">
    <template #sheet>
      <MapToolSheet v-model:tool="tool" :el="el" :designer="designer" @map="mapOpen = true" />
    </template>
    <MapPickModal v-model:open="mapOpen" :el="el" />
  </ElementEditShell>
</template>
