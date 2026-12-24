<script setup>
// components/editor/tools/ButtonEditOverlay.vue
// Edit TOMBOL langsung di halaman: bar alat Edit · Font · Ukuran · Warna · Animasi.
//  • "Edit" = teks dan tujuan tombol dalam satu panel
//  • sebelum selesai / pindah: nama Instagram dirapikan jadi username, teks kosong → "Tombol"
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { PAGE_STAGE, igUser } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import ButtonToolSheet from "~/components/editor/tools/ButtonToolSheet.vue";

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
watch(tool, (v) => { if (v) picked.value = true; });
watch(() => props.el, (_n, old) => { finish(old); tool.value = ""; });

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
  document.activeElement?.blur?.();
  finish();
  emit("close");
}
function deselect() { document.activeElement?.blur?.(); finish(); }
function onEdit(id, part) { if (id === props.el.id) tool.value = "edit"; else emit("edit", id, part); }
const tick = computed(() => tool.value);
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Tombol" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight"
    :tick="tick"
    @close="emit('close')" @edit="onEdit" @delete="emit('delete')" @duplicate="emit('duplicate')"
    @deselect="deselect" @done="done">
    <template #sheet>
      <ButtonToolSheet v-model:tool="tool" :el="el" :data="data" :designer="designer" />
    </template>
  </ElementEditShell>
</template>
