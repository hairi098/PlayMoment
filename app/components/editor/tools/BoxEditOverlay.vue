<script setup>
// components/editor/tools/BoxEditOverlay.vue
// Edit KOTAK (bingkai garis) langsung di halaman: bar alat Isi · Garis · Latar · Bentuk.
// Kotak hanya bingkai: isinya elemen biasa di bawahnya, diedit dengan editornya sendiri (teks, foto, tombol).
import { ref, computed, watch } from "vue";
import { PAGE_STAGE, boxSpan } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import BoxToolSheet from "~/components/editor/tools/BoxToolSheet.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // kotak yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const tool = ref("");
const picked = ref(true);
watch(() => props.el, () => { tool.value = ""; });
watch(tool, (v) => { if (v) picked.value = true; });

// elemen yang bisa dibungkus = elemen di bawah kotak ini sampai kotak berikutnya / akhir halaman (dekorasi tidak dihitung)
const room = computed(() => {
  const els = props.page.elements || [];
  const at = els.findIndex((e) => e.id === props.el.id);
  let n = 0;
  for (let i = at + 1; i < els.length; i += 1) {
    if (els[i].type === "box") break;
    if (els[i].type !== "layer") n += 1;
  }
  return n;
});
watch(room, (n) => { if (boxSpan(props.el) > n) props.el.span = n; }); // elemen di bawah berkurang → isi kotak ikut menyusut

function deselect() { document.activeElement?.blur?.(); }
function done() { document.activeElement?.blur?.(); emit("close"); }
const tick = computed(() => `${tool.value}|${props.el.span}|${props.el.border}|${props.el.pad}|${props.el.radius}`);
</script>

<template>
  <ElementEditShell v-model:picked="picked" name="Kotak" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight" :tick="tick"
    @close="emit('close')" @edit="(id, part) => emit('edit', id, part)" @delete="emit('delete')" @duplicate="emit('duplicate')" @deselect="deselect" @done="done">
    <template #sheet>
      <BoxToolSheet v-model:tool="tool" :el="el" :room="room" :designer="designer" />
    </template>
  </ElementEditShell>
</template>
