<script setup>
// components/editor/tools/RsvpEditOverlay.vue
// Edit RSVP langsung di halaman: bar alat Teks · Tampilan · Opsi · (desainer: Warna) · Animasi.
// Isian teks (keyboard) dibuka di MODAL (RsvpTextModal): ketuk "Teks" / "Ubah teks" → modal. Tidak ada teks yang diketik langsung di halaman / bar alat,
// jadi keyboard tidak menutup halaman yang sedang diedit.
// Sebelum selesai / pindah: teks tombol kosong → "Kirim RSVP"; mode "tombol dulu" tanpa teks pembuka → "Konfirmasi Kehadiran".
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { PAGE_STAGE } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import RsvpToolSheet from "~/components/editor/tools/RsvpToolSheet.vue";
import RsvpTextModal from "~/components/editor/RsvpTextModal.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // RSVP yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height },
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const tool = ref("");
const picked = ref(true);
watch(
  () => props.el,
  (_n, old) => {
    finish(old);
    tool.value = "";
  },
);
const textOpen = ref(false);
watch(tool, (v) => {
  if (v) picked.value = true;
  if (v === "teks") textOpen.value = true;
}); // pilih "Teks" → langsung modal isian

function finish(e = props.el) {
  if (!e) return;
  if (!String(e.label ?? "").trim()) e.label = "Kirim RSVP";
  if ((e.display || e.disPlay) === "button" && !String(e.openLabel ?? "").trim())
    e.openLabel = "Konfirmasi Kehadiran";
}
onBeforeUnmount(() => finish());
function deselect() {
  document.activeElement?.blur?.();
  finish();
}
function done() {
  document.activeElement?.blur?.();
  finish();
  emit("close");
}
const tick = computed(() => `${tool.value}`);
</script>

<template>
  <ElementEditShell
    v-model:picked="picked"
    name="RSVP"
    :page="page"
    :el="el"
    :data="data"
    :designer="designer"
    :stage-height="stageHeight"
    :tick="tick"
    @close="emit('close')"
    @edit="(id, part) => emit('edit', id, part)"
    @delete="emit('delete')"
    @duplicate="emit('duplicate')"
    @deselect="deselect"
    @done="done"
  >
    <template #sheet>
      <RsvpToolSheet
        v-model:tool="tool"
        :el="el"
        :designer="designer"
        @text="textOpen = true"
      />
    </template>
    <RsvpTextModal v-model:open="textOpen" :el="el" />
  </ElementEditShell>
</template>
