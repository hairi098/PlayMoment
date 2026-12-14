<script setup>
// components/editor/tools/PhotoEditOverlay.vue
// Edit FOTO langsung di halaman: bar alat Ganti · Bentuk · (desainer: Ukuran · Bingkai) · Animasi.
// Modal hanya untuk Media (pilih foto / bingkai ornamen) dan Crop Foto. Semua perubahan langsung ke data (simpan otomatis).
import { ref, computed, watch } from "vue";
import { PAGE_STAGE, safeUrl } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import PhotoToolSheet from "~/components/editor/tools/PhotoToolSheet.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // foto yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const hasPhoto = () => !!safeUrl(props.el.bind ? props.data[props.el.bind] : props.el.src);
const tool = ref(hasPhoto() ? "" : "foto"); // foto kosong → langsung ke alat Foto
const picked = ref(true);
watch(() => props.el, () => { tool.value = hasPhoto() ? "" : "foto"; });
watch(tool, (v) => { if (v) picked.value = true; }); // ketuk alat di bar = elemen terpilih lagi

// ── Media: foto terpilih langsung tampil di halaman ──
const pickerOpen = ref(false);
const pickerTarget = ref("src");
function onPick(target) { pickerTarget.value = target === "frame" ? "frame" : "src"; pickerOpen.value = true; }
function onPicked(url) {
  const u = safeUrl(url) ? String(url).trim() : "";
  if (pickerTarget.value === "frame") props.el.frameUrl = u;
  else if (props.el.bind) props.data[props.el.bind] = u;
  else props.el.src = u;
}

// ── Crop foto: hasil crop menggantikan foto elemen ini; rasio awal = rasio kotak foto ──
const cropOpen = ref(false);
const cropSrc = computed(() => safeUrl(props.el.bind ? props.data[props.el.bind] : props.el.src) || "");
const cropRatio = computed(() => {
  if (props.el.shape === "circle") return 1;
  const w = Number(props.el.w) || 190, h = Number(props.el.h) || 250;
  return Math.min(5, Math.max(0.2, w / h));
});
function onCropped(url) {
  if (props.el.bind) props.data[props.el.bind] = url;
  else props.el.src = url;
}

const tick = computed(() => `${tool.value}|${props.el.bind ? props.data[props.el.bind] : ""}|${props.el.frameUrl}`);
function deselect() { document.activeElement?.blur?.(); }
function done() { document.activeElement?.blur?.(); emit("close"); }
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Foto" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight" :tick="tick"
    @close="emit('close')" @edit="(id, part) => emit('edit', id, part)" @delete="emit('delete')" @duplicate="emit('duplicate')" @deselect="deselect" @done="done">
    <template #sheet>
      <PhotoToolSheet v-model:tool="tool" :el="el" :data="data" :designer="designer" @pick="onPick" @crop="cropOpen = true" />
    </template>
    <MediaPicker v-model:open="pickerOpen" @select="onPicked" />
    <PhotoCropModal v-model:open="cropOpen" :src="cropSrc" :ratio="cropRatio" @done="onCropped" />
  </ElementEditShell>
</template>
