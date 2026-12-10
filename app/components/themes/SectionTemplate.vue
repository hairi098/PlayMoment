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

// ── Reset layout (mode editor): tata letak, susunan & bentuk foto kembali ke bawaan template. ──
// Foto dan teks yang sudah diisi dibawa ke halaman baru (foto galeri menurut urutannya; teks/foto lain hanya bila jumlah elemennya sama).
// Setelah reset ada tombol "Urungkan" supaya kalau salah pencet bisa dikembalikan lagi.
const confirmReset = ref(false);
const undoSnap = ref("");
watch(layoutKey, () => { confirmReset.value = false; undoSnap.value = ""; });
const ofType = (pg, type) => (pg?.elements || []).filter((e) => e.type === type);
function carryContent(oldPage, newPage) {
  const oldG = ofType(oldPage, "gallery");
  ofType(newPage, "gallery").forEach((g, gi) => {
    const mine = (oldG[gi]?.photos || []).filter(Boolean);
    if (mine.length) g.photos = (g.photos || []).map((p, i) => mine[i] || p);
  });
  const oldT = ofType(oldPage, "text");
  const newT = ofType(newPage, "text");
  if (oldT.length === newT.length) newT.forEach((e, i) => { if (typeof oldT[i].text === "string") e.text = oldT[i].text; });
  const oldI = ofType(oldPage, "image");
  const newI = ofType(newPage, "image");
  if (oldI.length === newI.length) newI.forEach((e, i) => { if (!e.bind && oldI[i].src) e.src = oldI[i].src; });
}
function doReset() {
  const n = store.sectionContents?.[props.section];
  const fresh = build(layoutKey.value);
  if (!n || !fresh) { confirmReset.value = false; return; }
  const old = stored.value;
  undoSnap.value = old ? JSON.stringify(n.tpl) : "";
  if (old) carryContent(old, fresh);
  n.tpl = { key: layoutKey.value, page: fresh };
  n.layout = layoutKey.value;
  confirmReset.value = false;
}
function undoReset() {
  const n = store.sectionContents?.[props.section];
  if (!n || !undoSnap.value) return;
  n.tpl = JSON.parse(undoSnap.value);
  undoSnap.value = "";
}
</script>

<template>
  <div v-if="page" ref="box" class="sec-tpl">
    <div class="sec-tpl-wrap" :style="{ height: wrapH + 'px' }">
      <PageStage
        :page="page" :scale="scale" :height="1" :data="store.undangan" :guest="store.undangan.namaTamu || ''"
        :editable="editable" :grow="!editable" active
        @edit="(id, part) => editor?.openEdit(id, part)" @edit-slot="editor?.openSlotEdit($event)" @measure="measured = $event"
      />
    </div>
    <div v-if="editable" class="sec-tpl-reset">
      <template v-if="undoSnap">
        <span>Layout dikembalikan ke bawaan.</span>
        <button type="button" class="str-btn" @click="undoReset"><UIcon name="i-lucide-undo-2" /> Urungkan</button>
      </template>
      <template v-else-if="confirmReset">
        <span>Kembalikan tata letak ke bawaan template?</span>
        <button type="button" class="str-btn str-danger" @click="doReset">Ya, reset</button>
        <button type="button" class="str-btn" @click="confirmReset = false">Batal</button>
      </template>
      <button v-else type="button" class="str-btn" @click="confirmReset = true"><UIcon name="i-lucide-rotate-ccw" /> Reset layout</button>
    </div>
    <PageElementEditModal v-if="editable" ref="editor" :page="page" designer />
  </div>
</template>

<style scoped>
.sec-tpl { width: 100%; }
.sec-tpl-wrap { position: relative; width: 100%; }
.sec-tpl-reset { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; font-size: 12px; color: #475569; }
.str-btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #cfe9e5; background: #fff; color: #1a2e45; border-radius: 999px; padding: 7px 14px; font-size: 12px; font-weight: 700; cursor: pointer; }
.str-btn:hover { background: #f0faf9; border-color: #7ecec4; }
.str-danger { border-color: #fca5a5; background: #fff5f5; color: #b42318; }
.str-danger:hover { background: #fee2e2; border-color: #f87171; }
</style>
