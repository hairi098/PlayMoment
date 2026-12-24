<script setup>
import HistoryBar from "~/components/editor/HistoryBar.vue";
// components/editor/tools/ElementEditShell.vue
// KERANGKA BERSAMA layar edit elemen (foto / tombol / countdown / peta / RSVP): halaman asli UTUH di atas, bingkai + Duplikat · Hapus · ✥ Geser,
// judul + tombol "Selesai" di atas, dan tempat bar alat di bawah (slot "sheet"). Isi alat & aturan tiap jenis ada di editornya masing-masing
// (PhotoEditOverlay, ButtonEditOverlay, CountdownEditOverlay, MapEditOverlay, RsvpEditOverlay) — shell ini TIDAK tahu jenis elemen.
import { ref, computed, watch, onMounted, onBeforeUnmount, inject } from "vue";
import { useElementSize } from "@vueuse/core";
import { usePinchZoom } from "~/composables/usePinchZoom";
import { PAGE_STAGE } from "~/utils/page-defaults";
import { useBackClose } from "~/composables/useBackClose";
import { useTapOutside } from "~/composables/useTapOutside";
import PageStage from "~/components/themes/PageStage.vue";
import ElementHandles from "~/components/editor/ElementHandles.vue";
import ModalHeadBar from "~/components/editor/ModalHeadBar.vue";
import { useAnimReplay } from "~/utils/anim-replay";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true },
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height }, // samakan dengan tampilan normal supaya panel lengkung tidak berubah jadi kotak
  name: { type: String, default: "" }, // judul di atas (mis. "Foto")
  typing: { type: Boolean, default: false }, // true = sedang mengetik langsung di halaman (bar alat disembunyikan, geser/ubah ukuran dimatikan)
  inlineId: { type: String, default: "" }, // id elemen yang boleh diketik langsung di halaman (tombol)
  partId: { type: String, default: "" }, // bagian elemen yang terpilih (mis. "<idKartu>:logo"): bingkai & geser berlaku untuk bagian itu saja
  parts: { type: Boolean, default: false }, // true = bagian-bagian di dalam elemen (kartu gift) bisa dipilih & digeser sendiri
  partEl: { type: Object, default: null }, // "wakil elemen" untuk bagian terpilih: ElementHandles memperlakukannya seperti elemen biasa (putar, ubah ukuran), hasilnya ditulis ke bagian itu
  tick: { type: String, default: "" } // tambahan penanda dari editor (alat aktif dsb.) agar bingkai mengukur ulang
});
const emit = defineEmits(["close", "edit", "delete", "duplicate", "done", "deselect", "inline-activate", "sheetdown", "sheetclick"]);
// picked=false: ketuk area kosong = hanya membatalkan pilihan elemen, mode edit (halaman + bar) tetap terbuka. Keluar lewat "Selesai" / Back.
const picked = defineModel("picked", { type: Boolean, default: true });

useBackClose(computed(() => true), () => emit("close"));
const layoutAction = inject("pageLayoutAction", null); // tombol "Layout" di bar atas (tetap ada di mode edit)
const bgAction = inject("pageBgAction", null); // diberikan SectionTemplate (cover): tombol "Background" di bar atas
const modalHead = inject("pageModalHead", null); // header modal Tema 1 (dari SectionTemplate); null = tidak ada
const headH = computed(() => (modalHead?.value ? 44 : 0));

// ── ruang yang tersedia di atas keyboard ──
const vv = ref({ top: 0, height: 0 });
function syncVV() {
  const v = window.visualViewport;
  vv.value = v ? { top: v.offsetTop, height: v.height } : { top: 0, height: window.innerHeight };
}
syncVV();
onMounted(() => { window.visualViewport?.addEventListener("resize", syncVV); window.visualViewport?.addEventListener("scroll", syncVV); });
onBeforeUnmount(() => { window.visualViewport?.removeEventListener("resize", syncVV); window.visualViewport?.removeEventListener("scroll", syncVV); });
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── skala halaman: selalu muat UTUH di area atas ──
const canvasBox = ref(null);
useAnimReplay(() => canvasBox.value, () => props.el.id);
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const pageH = computed(() => Math.max(mT.value, props.stageHeight, 1));
const fitScale = computed(() => (!cw.value || !ch.value ? 0.5 : Math.max(0.2, Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24 - headH.value) / pageH.value))));
// zoom cubit hanya untuk kanvas halaman (bar atas & panel alat tidak ikut zoom); ganti elemen → kembali muat utuh
const { zoom: pinchK, reset: resetZoom } = usePinchZoom(canvasBox);
watch(() => props.el.id, resetZoom);
// halaman panjang + keyboard muncul: otomatis zoom ke lebar layar supaya teks yang diedit besar & terlihat; selesai mengetik → kembali muat utuh
const widthFit = computed(() => (cw.value ? Math.min(1.2, Math.max(0.2, (cw.value - 24) / PAGE_STAGE.width)) : 0));
const zoomText = ref(false);
const scale = computed(() => (zoomText.value ? Math.max(fitScale.value, widthFit.value) : fitScale.value) * pinchK.value);
// gulir ke teks yang sedang diketik (di dalam kanvas saja)
let revealT = null;
function reveal() {
  const c = canvasBox.value;
  const t = c?.querySelector(".ps-inline");
  if (!c || !t) return;
  const r = t.getBoundingClientRect(), cr = c.getBoundingClientRect();
  const dy = r.top + r.height / 2 - (cr.top + cr.height / 2);
  if (Math.abs(dy) > 4) c.scrollTop += dy;
}
const revealSoon = () => { clearTimeout(revealT); revealT = setTimeout(reveal, 60); };
watch(() => props.typing, (v) => {
  if (v) zoomText.value = true;
  else if (zoomText.value) { zoomText.value = false; resetZoom(); }
  revealSoon(); setTimeout(reveal, 400);
});
watch([ch, mT], () => { if (props.typing) revealSoon(); });

watch(() => props.el, () => { picked.value = true; }); // pindah ke elemen lain → terpilih lagi
function onStageEdit(id, part) { if (id === props.el.id) picked.value = true; emit("edit", id, part); }

function deselect() { emit("deselect"); picked.value = false; emit("done"); } // ketuk area kosong = tutup panel, toolbar, dan mode edit
useTapOutside(canvasBox, deselect, { ignore: props.designer ? ".ps-layer" : "" });

// ── geser elemen: ditulis ke data sekali saat jari dilepas (lihat ElementHandles) ──
function onMove({ id, dx, dy }) {
  const sid = String(id || "");
  const at = sid.indexOf(":");
  if (at > 0) { // bagian di dalam elemen (kartu gift): posisi disimpan di host.parts[bagian] = { dx, dy }
    const hid = sid.slice(0, at), key = sid.slice(at + 1);
    const host = hid === props.el.id ? props.el : props.page.elements?.find((e) => e.id === hid);
    if (host) host.parts = { ...(host.parts || {}), [key]: { ...(host.parts?.[key] || {}), dx, dy } };
    return;
  }
  const t = !id || id === props.el.id ? props.el : props.page.elements?.find((e) => e.id === id);
  if (t) { t.dx = dx; t.dy = dy; }
}
const handleTick = computed(() => {
  const e = props.el;
  return `${e.label}|${e.size}|${e.font}|${e.src}|${e.look}|${e.shape}|${e.w}|${e.h}|${e.bw}|${e.frame}|${e.display}|${e.openLabel}|${e.showWishes}|${e.target}|${e.zoom}|${e.lat}|${e.lng}|${props.tick}|${scale.value}`;
});
</script>

<template>
  <Teleport to="body">
    <div class="eo-ov" :style="ovStyle" @gesturestart.prevent @gesturechange.prevent>
      <div class="eo-top" @mousedown.prevent @click.self="deselect">
        <HistoryBar back @back="emit('done')" />
        <span class="eo-sp" style="flex:1 1 auto" aria-hidden="true" />
        <span class="eo-acts">
          <button v-if="layoutAction" type="button" class="eo-bg eo-lay" :class="{ 'has-bg': bgAction }" aria-label="Pilih layout" @click="layoutAction()"><UIcon name="i-lucide-layout-template" /><span>Layout</span></button>
          <button v-if="bgAction" type="button" class="eo-bg" aria-label="Ganti background" @click="bgAction()"><UIcon name="i-lucide-image" /><span>Background</span></button>
          <button type="button" class="eo-done" aria-label="Selesai" @click="emit('done')"><UIcon name="i-lucide-check" /><span>Selesai</span></button>
        </span>
      </div>

      <div ref="canvasBox" class="eo-canvas">
        <div class="eo-col" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px' }">
        <ModalHeadBar v-if="modalHead" :head="modalHead" />
        <div class="eo-stagewrap" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px', height: pageH * scale + 'px', touchAction: typing ? undefined : 'none', background: modalHead?.body }">
          <div class="eo-clip"><PageStage :page="page" :scale="scale" :height="stageHeight" :data="data" :designer="designer" editable still active :inline="inlineId" :gift-parts="parts" :typing="typing" @inline-activate="emit('inline-activate')" @edit="onStageEdit" @measure="mT = $event" /></div>
          <ElementHandles v-if="picked" :id="partId || el.id" :el="partId ? partEl : el" :actions="!partId" :transform="!typing" :scale="scale" :tick="handleTick" :body-drag="!typing" :any-drag="!typing" @select="(id) => emit('edit', id)" @move="onMove" @duplicate="emit('duplicate')" @delete="emit('delete')" />
        </div>
        </div>
      </div>

      <div v-show="!typing" class="eo-sheet" @mousedown="emit('sheetdown', $event)" @click.capture="emit('sheetclick', $event)"> <!-- keyboard muncul → bar alat disembunyikan; centang di kanan atas menutup keyboard -->
        <slot name="sheet" />
      </div>
    </div>
    <slot />
  </Teleport>
</template>

<style scoped>
.eo-ov { touch-action: pan-x pan-y; position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.eo-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 6px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.eo-name { font-size: 15px; font-weight: 700; color: #004835; letter-spacing: .01em; }
.eo-canvas { touch-action: none; flex: 1 1 0; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.eo-stagewrap { touch-action: none; position: relative; flex-shrink: 0; margin: auto; border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); background: #fff; }
.eo-clip { position: absolute; inset: 0; border-radius: 16px; overflow: hidden; }
.eo-col { flex-shrink: 0; margin: auto; }
.eo-col.hd { border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); }
.eo-col .eo-stagewrap { margin: 0; }
.eo-stagewrap.hd { border-radius: 0 0 16px 16px; box-shadow: none; }
.eo-stagewrap.hd .eo-clip { border-radius: 0 0 16px 16px; }
/* bar alat = kartu mengambang, lengkung di SEMUA sudut (atas & bawah), tidak menempel ke tepi layar */
.eo-sheet { flex: 0 0 auto; position: relative; background: #fff; border: 0; border-radius: 24px; box-shadow: 0 4px 22px rgba(15, 23, 42, .14); margin: 0 8px calc(8px + env(safe-area-inset-bottom, 0px)); padding: 10px 12px; max-height: 46%; overflow-x: hidden; overflow-y: auto; }
.eo-done { flex: 0 0 auto; height: 38px; padding: 0 16px 0 12px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #00664b; border: 0; color: #fff; font-size: 14px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.eo-acts { display: inline-flex; align-items: center; gap: 8px; }
.eo-bg { height: 38px; padding: 0 14px 0 10px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #cbd5e1; color: #004835; font-size: 13px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.eo-bg :deep(svg), .eo-bg :deep(.iconify), .eo-bg :deep([class*="i-lucide"]) { width: 17px; height: 17px; flex: 0 0 17px; font-size: 17px; display: inline-block; } /* ikon selalu tampil, tidak ikut menyusut */
/* responsif: nama menyusut (satu baris, …) — tombol tidak pernah tergencet; layar sempit → Layout/Background jadi ikon saja */
.eo-top { gap: 8px; }
.eo-name { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.eo-name small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.eo-acts { flex: 0 0 auto; }
.eo-bg { flex: 0 0 auto; min-width: 38px; justify-content: center; }
@media (max-width: 480px) { .eo-bg { padding: 0; width: 38px; } .eo-bg span { display: none; } .eo-top { padding: 6px 10px; } .eo-acts { gap: 6px; }  }
.eo-done:active { background: #004835; }
.eo-done :deep(svg) { width: 18px; height: 18px; }
</style>
