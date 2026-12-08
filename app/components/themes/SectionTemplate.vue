<script setup>
// components/themes/SectionTemplate.vue
// Isi modal Tema 1 (tap to open): SELALU dirender dari TEMPLATE editor "Tambah Halaman" — polos, tanpa desain, animasi tetap jalan.
// Belum pilih template (layout bawaan lama) → otomatis memakai template bawaan section (lihat section-templates.js),
// jadi tidak ada lagi isi modal yang hanya bisa diedit teksnya saja.
// Halaman tersimpan di store.sectionContents[section].tpl.page (ikut simpan otomatis).
// Mode editor: klik elemen APA PUN (teks, foto, tombol, RSVP, countdown, gift, galeri, peta) → modal edit yang sama
// dengan editor "Tambah Halaman" (font, ukuran, warna, bold, italic, posisi/jarak, animasi, dst).
// Tampilan tamu: kalau halaman belum pernah tersimpan, dibuat sementara dari template bawaan + data undangan (tidak menulis ke store).
import { ref, computed, watch } from "vue";
import { useElementSize } from "@vueuse/core";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { PAGE_STAGE, PAGE_FONT_URL } from "~/utils/page-defaults";
import { templatesFor, plainPage, effectiveLayout } from "~/utils/section-templates";
import PageStage from "~/components/themes/PageStage.vue";
import PageElementEditModal from "~/components/editor/PageElementEditModal.vue";

const props = defineProps({ section: { type: String, required: true }, editable: { type: Boolean, default: false } });
useHead({ link: [{ rel: "stylesheet", href: PAGE_FONT_URL }] });

const store = useUndanganStore();
const node = computed(() => store.sectionContents?.[props.section] || null);
const layoutKey = computed(() => effectiveLayout(props.section, node.value?.layout));
const stored = computed(() => {
  const t = node.value?.tpl;
  return t?.page && t.key === layoutKey.value ? t.page : null;
});

function build(key) {
  const t = templatesFor(props.section).find((x) => x.key === key);
  return t ? plainPage(t, props.section, store.undangan, node.value) : null;
}

// Mode editor: pastikan halaman template tersimpan di store (supaya semua perubahan elemen ikut tersimpan)
function ensure() {
  if (!props.editable || !store.sectionContents || stored.value) return;
  const key = layoutKey.value;
  const pg = build(key);
  if (!pg) return;
  if (!store.sectionContents[props.section]) store.sectionContents[props.section] = {};
  const n = store.sectionContents[props.section];
  n.tpl = { key, page: pg };
  n.layout = key;
}
watch([() => props.editable, layoutKey, stored], ensure, { immediate: true });

// Tampilan tamu tanpa halaman tersimpan → halaman sementara (dihitung ulang hanya bila data berubah)
const fallback = computed(() => (stored.value ? null : build(layoutKey.value)));
const page = computed(() => stored.value || fallback.value);

const box = ref(null);
const { width } = useElementSize(box);
const scale = computed(() => (width.value ? width.value / PAGE_STAGE.width : 1));
const measured = ref(0);
const wrapH = computed(() => Math.max(measured.value, 1) * scale.value);

const editor = ref(null);
</script>

<template>
  <div v-if="page" ref="box" class="sec-tpl">
    <div class="sec-tpl-wrap" :style="{ height: wrapH + 'px' }">
      <PageStage
        :page="page" :scale="scale" :height="1" :data="store.undangan" :guest="store.undangan.namaTamu || ''"
        :editable="editable" :grow="!editable" active
        @edit="editor?.openEdit($event)" @edit-slot="editor?.openSlotEdit($event)" @measure="measured = $event"
      />
    </div>
    <PageElementEditModal v-if="editable" ref="editor" :page="page" designer />
  </div>
</template>

<style scoped>
.sec-tpl { width: 100%; }
.sec-tpl-wrap { position: relative; width: 100%; }
</style>
