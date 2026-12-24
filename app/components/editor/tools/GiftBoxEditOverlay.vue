<script setup>
// components/editor/tools/GiftBoxEditOverlay.vue
// Edit GIFT bentuk kotak (rekening + alamat) langsung di halaman: bar alat Rekening · Alamat · Tampilan · Font · Ukuran · Warna · Animasi.
// Logo bank dipilih dari Media (per rekening). Semua langsung ke data (simpan otomatis). Sebelum selesai / pindah: teks kosong dikembalikan ke bawaan.
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { PAGE_STAGE, safeUrl } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import GiftBoxToolSheet from "~/components/editor/tools/GiftBoxToolSheet.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // gift kotak yang sedang diedit (objek reaktif di store)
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
watch(tool, (v) => {
  if (v) picked.value = true;
});

function finish(e = props.el) {
  if (!e) return;
  if ((e.display || e.disPlay) === "button" && !String(e.openLabel ?? "").trim())
    e.openLabel = "Kirim Hadiah";
  if (!String(e.addrTitle ?? "").trim()) e.addrTitle = "Kirim Kado";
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

// ── Media: logo bank per rekening ──
const pickerOpen = ref(false);
const pickIdx = ref(-1);
function openPick(i) {
  pickIdx.value = i;
  pickerOpen.value = true;
}
function onPicked(url) {
  const a = props.el.accounts?.[pickIdx.value];
  if (a) a.logo = safeUrl(url) ? String(url).trim() : "";
}

const tick = computed(
  () =>
    `${tool.value}|${props.el.display}|${props.el.addrOn}|${props.el.addrText}|${props.el.size}|${props.el.shade}|${JSON.stringify(props.el.accounts)}`,
);
</script>

<template>
  <ElementEditShell
    v-model:picked="picked"
    name="Rekening & Alamat"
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
      <GiftBoxToolSheet
        v-model:tool="tool"
        :el="el"
        :designer="designer"
        @pick="openPick"
      />
    </template>
    <MediaPicker v-model:open="pickerOpen" @select="onPicked" />
  </ElementEditShell>
</template>
