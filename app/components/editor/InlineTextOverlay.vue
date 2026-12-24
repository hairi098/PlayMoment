<script setup>
import HistoryBar from "~/components/editor/HistoryBar.vue";
// components/editor/InlineTextOverlay.vue
// Edit teks langsung ala Canva (dipakai editor Tema 1 & Tema 2):
//  • halaman asli ditampilkan di atas keyboard (diperbesar sampai terbaca; kalau lebih tinggi dari ruang yang ada, bisa digeser & otomatis
//    menggulir ke teks yang sedang diketik), tanpa animasi supaya langsung bisa mengetik
//  • bar alat di bawah sama seperti elemen lain (TextToolSheet): Edit · Font · Ukuran · Warna · Gaya · Efek · Animasi; tombol selesai di pojok kanan atas
//  • perubahan langsung ke data (simpan otomatis)
//  • tombol Back HP menutup mode ini
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount, inject } from "vue";
import { useElementSize } from "@vueuse/core";
import { usePinchZoom } from "~/composables/usePinchZoom";
import { PAGE_STAGE, isGuestText } from "~/utils/page-defaults";
import { useBackClose } from "~/composables/useBackClose";
import { useTapOutside } from "~/composables/useTapOutside";
import PageStage from "~/components/themes/PageStage.vue";
import TextToolSheet from "~/components/editor/TextToolSheet.vue";
import ElementHandles from "~/components/editor/ElementHandles.vue";
import { openKeyboard, closeKeyboard } from "~/utils/inline-kb";
import ModalHeadBar from "~/components/editor/ModalHeadBar.vue";
import { useAnimReplay } from "~/utils/anim-replay";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // elemen teks yang sedang diketik (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height } // tinggi acuan halaman: samakan dengan tampilan normalnya supaya panel lengkung tidak berubah jadi kotak
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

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
onMounted(() => {
  window.visualViewport?.addEventListener("resize", syncVV);
  window.visualViewport?.addEventListener("scroll", syncVV);
  setTimeout(reveal, 80);
});
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", syncVV);
  window.visualViewport?.removeEventListener("scroll", syncVV);
  clearTimeout(revealT);
});
const isGuest = computed(() => !props.designer && isGuestText(props.el.text)); // nama tamu: diedit seperti teks biasa, variabelnya tetap
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── skala halaman: muat seluruhnya kalau cukup besar (>= 0.6), kalau tidak → 0.6 dan bisa digeser ──
const canvasBox = ref(null);
useAnimReplay(() => canvasBox.value, () => props.el.id); // ganti animasi → teks langsung bergerak di halaman
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const pageH = computed(() => Math.max(mT.value, props.stageHeight, 1));
// selalu muat UTUH di area atas (tidak terpotong, tidak perlu digulir)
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
watch([ch, fitScale, mT], revealSoon); // zoom cubit tidak memicu gulir otomatis

// ── alat bawah = sama seperti elemen lain (TextToolSheet): Edit · Font · Ukuran · Warna · Gaya · Efek · Animasi ──
// ketuk teks 1× = terpilih, bar alat tampil tanpa keyboard. "Edit" (atau ketuk teks terpilih lagi) = keyboard muncul.
// Pilih alat lain = keyboard menutup & panel alat terbuka.
const tool = ref("");
const typing = computed(() => tool.value === "edit");
watch(typing, (v) => {
  if (v) zoomText.value = true;
  else if (zoomText.value) { zoomText.value = false; resetZoom(); }
  revealSoon(); setTimeout(reveal, 400); // setelah keyboard selesai naik, pastikan teks ada di tengah kanvas
});
watch(tool, (v) => { if (v) picked.value = true; }); // ketuk alat di bar = teks terpilih lagi
function startTyping() { tool.value = "edit"; openKeyboard(); } // dipanggil dari ketukan → keyboard harus dibuka langsung (iOS)
// ketukan pada deretan alat: "Edit" membuka keyboard, alat lain menutupnya (sinkron di dalam ketukan, bukan lewat watch)
function onSheetClick(e) {
  const b = e.target.closest?.("[data-tool]");
  if (!b) return;
  if (b.dataset.tool === "edit") openKeyboard(); else closeKeyboard();
}
// picked=false: ketuk area kosong = hanya membatalkan pilihan teks, mode edit (halaman + bar) tetap terbuka. Keluar lewat "Selesai" / Back.
const picked = ref(true);
watch(() => props.el.id, () => { tool.value = ""; picked.value = true; }); // pindah ke teks lain → hanya terpilih, keyboard belum muncul
function onStageEdit(id, part) { if (id === props.el.id) picked.value = true; emit("edit", id, part); }
function keepFocus(e) { if (!e.target.closest?.("input, textarea, select")) e.preventDefault(); }
function done() {
  if (typing.value) { tool.value = ""; closeKeyboard(); return; } // sedang mengetik: tutup keyboard dulu (nav muncul lagi)
  document.activeElement?.blur?.();
  emit("close");
}

// ── geser elemen: ditulis ke data sekali saat jari dilepas (lihat ElementHandles) ──
function onMove({ id, dx, dy }) {
  const t = !id || id === props.el.id ? props.el : props.page.elements?.find((e) => e.id === id);
  if (t) { t.dx = dx; t.dy = dy; }
}
// ketuk di luar teks (latar halaman, area kosong) = batalkan pilihan teks saja (keyboard ditutup), tetap di mode edit
function outside() { if (typing.value) tool.value = ""; closeKeyboard(); document.activeElement?.blur?.(); picked.value = false; emit("close"); } // tutup semuanya
useTapOutside(canvasBox, outside, { ignore: props.designer ? ".ps-layer" : "" });
const handleTick = computed(() => `${props.el.text}|${props.el.size}|${props.el.font}|${props.el.bold}|${tool.value}|${scale.value}`);
</script>

<template>
  <Teleport to="body">
    <div class="tx-ov" :style="ovStyle" @input.capture="revealSoon" @gesturestart.prevent @gesturechange.prevent>
      <div class="tx-top" @mousedown.prevent @click.self="outside">
        <HistoryBar back @back="done" />
        <span class="tx-sp" style="flex:1 1 auto" aria-hidden="true" />
        <span class="tx-acts">
          <button v-if="layoutAction" type="button" class="tx-bg tx-lay" :class="{ 'has-bg': bgAction }" aria-label="Pilih layout" @click="layoutAction()"><UIcon name="i-lucide-layout-template" /><span>Layout</span></button>
          <button v-if="bgAction" type="button" class="tx-bg" aria-label="Ganti background" @click="bgAction()"><UIcon name="i-lucide-image" /><span>Background</span></button>
          <button type="button" class="tx-done" aria-label="Selesai" @click="done"><UIcon name="i-lucide-check" /><span>Selesai</span></button>
        </span>
      </div>

      <div ref="canvasBox" class="tx-canvas">
        <div class="tx-col" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px' }">
        <ModalHeadBar v-if="modalHead" :head="modalHead" />
        <div class="tx-stagewrap" :class="{ hd: modalHead }" :style="{ width: PAGE_STAGE.width * scale + 'px', height: pageH * scale + 'px', touchAction: typing ? undefined : 'none', background: modalHead?.body }">
          <div class="tx-clip"><PageStage :page="page" :scale="scale" :height="stageHeight" :data="data" :designer="designer" editable still active :inline="picked ? el.id : ''" :typing="typing && picked" @inline-activate="startTyping" @edit="onStageEdit" @measure="mT = $event" /></div>
          <ElementHandles v-if="picked" :id="el.id" :el="el" :transform="!typing" :scale="scale" :tick="handleTick" :body-drag="!typing" :any-drag="!typing" @select="(id) => emit('edit', id)" @move="onMove" @duplicate="emit('duplicate')" @delete="emit('delete')" />
        </div>
        </div>
      </div>

      <div v-show="!typing" class="tx-sheet" @mousedown="keepFocus" @click.capture="onSheetClick"> <!-- keyboard muncul → nav disembunyikan; centang di kanan atas menutup keyboard -->
        <TextToolSheet v-model:tool="tool" :draft="el" :designer="designer" no-spacing inline />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tx-sub { display: block; font-size: 11px; font-weight: 500; color: #64748b; letter-spacing: 0; }
.tx-ov { touch-action: pan-x pan-y; position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.tx-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 6px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.tx-name { font-size: 15px; font-weight: 700; color: #004835; letter-spacing: .01em; }
.tx-canvas { touch-action: none; flex: 1 1 0; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.tx-stagewrap { position: relative; flex-shrink: 0; margin: auto; border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); background: #fff; }
.tx-clip { position: absolute; inset: 0; border-radius: 16px; overflow: hidden; }
.tx-col { flex-shrink: 0; margin: auto; }
.tx-col.hd { border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); }
.tx-col .tx-stagewrap { margin: 0; }
.tx-stagewrap.hd { border-radius: 0 0 16px 16px; box-shadow: none; }
.tx-stagewrap.hd .tx-clip { border-radius: 0 0 16px 16px; }
/* bar alat = kartu mengambang, lengkung di semua sudut, tanpa garis pemisah */
.tx-sheet { flex: 0 0 auto; background: #fff; border: 0; border-radius: 24px; box-shadow: 0 4px 22px rgba(15, 23, 42, .14); margin: 0 8px calc(8px + env(safe-area-inset-bottom, 0px)); padding: 10px 12px; max-height: 42dvh; overflow-x: hidden; overflow-y: auto; }
.tx-done { flex: 0 0 auto; height: 38px; padding: 0 16px 0 12px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #00664b; border: 0; color: #fff; font-size: 14px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.tx-acts { display: inline-flex; align-items: center; gap: 8px; }
.tx-bg { height: 38px; padding: 0 14px 0 10px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #cbd5e1; color: #004835; font-size: 13px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.tx-bg :deep(svg), .tx-bg :deep(.iconify), .tx-bg :deep([class*="i-lucide"]) { width: 17px; height: 17px; flex: 0 0 17px; font-size: 17px; display: inline-block; } /* ikon selalu tampil, tidak ikut menyusut */
/* responsif: nama menyusut (satu baris, …) — tombol tidak pernah tergencet; layar sempit → Layout/Background jadi ikon saja */
.tx-top { gap: 8px; }
.tx-name { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tx-name small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tx-acts { flex: 0 0 auto; }
.tx-bg { flex: 0 0 auto; min-width: 38px; justify-content: center; }
@media (max-width: 480px) { .tx-bg { padding: 0; width: 38px; } .tx-bg span { display: none; } .tx-top { padding: 6px 10px; } .tx-acts { gap: 6px; } .tx-sub { display: none; } }
.tx-done:active { background: #004835; }
.tx-done :deep(svg) { width: 18px; height: 18px; }
</style>
