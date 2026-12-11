<script setup>
// components/editor/InlineTextOverlay.vue
// Edit teks langsung ala Canva (dipakai editor Tema 1 & Tema 2):
//  • halaman asli ditampilkan di atas keyboard (diperbesar sampai terbaca; kalau lebih tinggi dari ruang yang ada, bisa digeser & otomatis
//    menggulir ke teks yang sedang diketik), tanpa animasi supaya langsung bisa mengetik
//  • bar pengaturan menempel di bawah/atas keyboard: edit, font, ukuran, tebal, miring, rata, warna, urungkan, lainnya; tombol selesai di pojok kanan atas
//  • perubahan langsung ke data (simpan otomatis) + status simpan nyata
//  • tombol Back HP menutup mode ini
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useElementSize } from "@vueuse/core";
import { PAGE_STAGE, PAGE_FONTS } from "~/utils/page-defaults";
import { useBackClose } from "~/composables/useBackClose";
import PageStage from "~/components/themes/PageStage.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // elemen teks yang sedang diketik (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false }
});
const emit = defineEmits(["close", "more", "edit", "delete"]);

useBackClose(computed(() => true), () => emit("close"));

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
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── skala halaman: muat seluruhnya kalau cukup besar (>= 0.6), kalau tidak → 0.6 dan bisa digeser ──
const canvasBox = ref(null);
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const MIN_SCALE = 0.6;
const fitScale = computed(() => (!cw.value || !ch.value ? 0.5 : Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24) / Math.max(mT.value, 1))));
const widthScale = computed(() => (cw.value ? (cw.value - 24) / PAGE_STAGE.width : 0.5));
const scale = computed(() => Math.max(0.25, Math.max(fitScale.value, Math.min(MIN_SCALE, widthScale.value))));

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
watch([ch, scale, mT], revealSoon);

// ── mode: ketuk 1× = teks terpilih + bar bawah (tanpa keyboard); tombol "Edit" / ketuk teks lagi = keyboard muncul ──
const typing = ref(false);
function startTyping() { typing.value = true; fontOpen.value = false; colorOpen.value = false; }
function toggleTyping() { typing.value = !typing.value; if (typing.value) { fontOpen.value = false; colorOpen.value = false; } }
watch(() => props.el.id, () => { typing.value = false; }); // pindah ke teks lain → hanya terpilih, keyboard belum muncul

// ── kontrol ──
const fontOpen = ref(false);
const colorOpen = ref(false);
const refocus = () => nextTick(() => { if (typing.value) document.querySelector(".ps-inline")?.focus({ preventScroll: true }); });
const fontLabel = computed(() => PAGE_FONTS.find((f) => f.value === props.el.font)?.label || "Font");
function setFont(v) { props.el.font = v; refocus(); }
function bumpSize(d) { props.el.size = Math.min(120, Math.max(8, (Number(props.el.size) || 16) + d)); }
function toggle(k) { props.el[k] = !props.el[k]; }
const ALIGNS = ["left", "center", "right"];
const ALIGN_ICON = { left: "i-lucide-align-left", center: "i-lucide-align-center", right: "i-lucide-align-right" };
function cycleAlign() { props.el.align = ALIGNS[(ALIGNS.indexOf(props.el.align || "center") + 1) % 3]; }
const SWATCHES = ["#000000", "#ffffff", "#1a2e45", "#96483e", "#b76b78", "#c9a24a", "#0f766e", "#2563eb", "#7c3aed", "#dc2626"];
function setColor(c) { props.el.color = c; }
const colorHex = computed(() => (/^#[0-9a-f]{6}$/i.test(props.el.color || "") ? props.el.color : "#000000"));
function undo() { if (typing.value) document.execCommand("undo"); }
function togglePanel(which) {
  fontOpen.value = which === "font" ? !fontOpen.value : false;
  colorOpen.value = which === "color" ? !colorOpen.value : false;
}
function done() { document.activeElement?.blur?.(); emit("close"); }

// ── tombol hapus berkotak di samping elemen (posisi elemen belum bisa diubah) ──
const wrapBox = ref(null);
const delPos = ref(null);
function placeDel() {
  const box = wrapBox.value, t = box?.querySelector(".ps-inline");
  if (!box || !t) { delPos.value = null; return; }
  const br = box.getBoundingClientRect(), r = t.getBoundingClientRect();
  const S = 40, G = 10;
  let y = r.top - br.top - S - G; // di atas elemen, rata kanan
  if (y < 4) y = r.bottom - br.top + G; // tidak muat di atas → di bawah
  let x = r.right - br.left - S;
  x = Math.min(Math.max(4, x), Math.max(4, br.width - S - 4));
  y = Math.min(Math.max(4, y), Math.max(4, br.height - S - 4));
  delPos.value = { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
}
let delT = null;
const placeDelSoon = () => { clearTimeout(delT); delT = setTimeout(placeDel, 90); };
watch([cw, ch, scale, mT, typing, () => props.el.id, () => props.el.text, () => props.el.size, () => props.el.font, () => props.el.bold, () => props.el.align], placeDelSoon);
onMounted(placeDelSoon);
onBeforeUnmount(() => clearTimeout(delT));
</script>

<template>
  <Teleport to="body">
    <div class="tx-ov" :style="ovStyle" @input.capture="revealSoon">
      <div class="tx-top" @mousedown.prevent>
        <button type="button" class="tx-done" aria-label="Selesai" @click="done"><UIcon name="i-lucide-check" /></button>
      </div>

      <div ref="canvasBox" class="tx-canvas" @click.self="done">
        <div ref="wrapBox" class="tx-stagewrap" :style="{ width: PAGE_STAGE.width * scale + 'px', height: Math.max(mT, 1) * scale + 'px' }">
          <PageStage :page="page" :scale="scale" :height="1" :data="data" :designer="designer" editable still active :inline="el.id" :typing="typing" @inline-activate="startTyping" @edit="(id, part) => emit('edit', id, part)" @measure="mT = $event" />
          <button v-if="delPos" type="button" class="tx-del" :style="delPos" aria-label="Hapus teks" title="Hapus teks" @mousedown.prevent @click.stop="emit('delete')"><UIcon name="i-lucide-trash-2" /></button>
        </div>
      </div>

      <div v-if="fontOpen" class="tx-strip" @mousedown.prevent>
        <button v-for="f in PAGE_FONTS" :key="f.value" type="button" :class="{ on: el.font === f.value }" :style="{ fontFamily: f.value }" @click="setFont(f.value)">{{ f.label }}</button>
      </div>
      <div v-if="colorOpen" class="tx-strip tx-swatches" @mousedown.prevent>
        <button v-for="c in SWATCHES" :key="c" type="button" class="tx-sw" :class="{ on: (el.color || '').toLowerCase() === c }" :style="{ background: c }" :aria-label="`Warna ${c}`" @click="setColor(c)" />
        <label class="tx-sw tx-sw-custom" aria-label="Warna lain">
          <UIcon name="i-lucide-pipette" />
          <input type="color" :value="colorHex" @input="setColor($event.target.value)" @change="refocus" />
        </label>
      </div>

      <div class="tx-navrow" @mousedown.prevent>
        <div class="tx-nav" role="toolbar" aria-label="Pengaturan teks">
          <button type="button" class="tx-btn tx-edit" :class="{ on: typing }" aria-label="Edit teks (tampilkan keyboard)" @click="toggleTyping"><UIcon name="i-lucide-keyboard" /><span>Edit</span></button>
          <button type="button" class="tx-btn" :class="{ on: fontOpen }" @click="togglePanel('font')"><span class="tx-font">{{ fontLabel }}</span></button>
          <div class="tx-size">
            <button type="button" aria-label="Kecilkan" :disabled="(el.size || 16) <= 8" @click="bumpSize(-1)"><UIcon name="i-lucide-minus" /></button>
            <span>{{ Math.round(el.size || 16) }} pt</span>
            <button type="button" aria-label="Besarkan" :disabled="(el.size || 16) >= 120" @click="bumpSize(1)"><UIcon name="i-lucide-plus" /></button>
          </div>
          <button type="button" class="tx-btn tx-b" :class="{ on: el.bold }" aria-label="Tebal" @click="toggle('bold')">B</button>
          <button type="button" class="tx-btn tx-i" :class="{ on: el.italic }" aria-label="Miring" @click="toggle('italic')">I</button>
          <button type="button" class="tx-btn" aria-label="Rata teks" @click="cycleAlign"><UIcon :name="ALIGN_ICON[el.align || 'center']" /></button>
          <button type="button" class="tx-btn tx-color" :class="{ on: colorOpen }" aria-label="Warna teks" @click="togglePanel('color')"><span>A</span><i :style="{ background: colorHex }" /></button>
          <button type="button" class="tx-btn" aria-label="Urungkan" @click="undo"><UIcon name="i-lucide-undo-2" /></button>
          <button type="button" class="tx-btn" aria-label="Pengaturan lainnya (efek, animasi, jarak)" @click="emit('more')"><UIcon name="i-lucide-sliders-horizontal" /></button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tx-ov { position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.tx-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: flex-end; padding: 6px 10px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.tx-canvas { flex: 1 1 auto; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.tx-stagewrap { position: relative; flex-shrink: 0; margin: auto; box-shadow: 0 6px 24px rgba(15, 23, 42, .22); background: #fff; }
.tx-strip { display: flex; gap: 6px; overflow-x: auto; padding: 8px 10px; background: #fff; border-top: 1px solid #e2e8f0; scrollbar-width: none; align-items: center; }
.tx-strip::-webkit-scrollbar { display: none; }
.tx-strip button { flex: 0 0 auto; height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #e2e8f0; background: #fff; color: #1a2e45; font-size: 16px; white-space: nowrap; }
.tx-strip button.on { background: #1a2e45; color: #fff; border-color: #1a2e45; }
.tx-swatches { gap: 10px; }
.tx-strip .tx-sw { width: 40px; height: 40px; padding: 0; border-radius: 50%; border: 2px solid #e2e8f0; position: relative; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; }
.tx-strip .tx-sw.on { border-color: #7c3aed; box-shadow: 0 0 0 2px #fff inset; }
.tx-sw-custom { background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #a855f7, #f43f5e); color: #fff; font-size: 18px; cursor: pointer; }
.tx-sw-custom input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
.tx-navrow { display: flex; align-items: center; gap: 4px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px)); background: #fff; border-top: 1px solid #e2e8f0; }
.tx-nav { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 2px; overflow-x: auto; scrollbar-width: none; -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 20px), transparent 100%); mask-image: linear-gradient(90deg, #000 calc(100% - 20px), transparent 100%); padding-right: 16px; }
.tx-nav::-webkit-scrollbar { display: none; }
.tx-btn { position: relative; flex: 0 0 auto; min-width: 44px; height: 44px; padding: 0 10px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; background: transparent; color: #1a2e45; font-size: 18px; -webkit-tap-highlight-color: transparent; }
.tx-btn.on { background: #ede9fe; color: #6d28d9; }
.tx-btn:active { background: #e2e8f0; }
.tx-btn.tx-edit { gap: 6px; font-size: 18px; background: var(--pm-teal, #7ecec4); color: var(--pm-teal-dark, #1a2e45); padding: 0 14px; margin-right: 4px; }
.tx-btn.tx-edit.on { background: var(--pm-teal-dark, #1a2e45); color: var(--pm-teal, #7ecec4); }
.tx-edit span { font-size: 14px; font-weight: 700; }
.tx-font { font-size: 14px; font-weight: 600; max-width: 96px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tx-b { font-weight: 800; font-size: 20px; }
.tx-i { font-style: italic; font-family: Georgia, serif; font-size: 20px; }
.tx-size { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 2px; margin: 0 2px; background: #f1f5f9; border-radius: 12px; }
.tx-size span { min-width: 46px; text-align: center; font-size: 13px; font-weight: 700; color: #1a2e45; }
.tx-size button { width: 36px; height: 44px; display: inline-flex; align-items: center; justify-content: center; color: #1a2e45; font-size: 16px; }
.tx-size button:disabled { opacity: .3; }
.tx-color { flex-direction: column; gap: 2px; }
.tx-color span { font-weight: 800; font-size: 18px; line-height: 1; }
.tx-color i { display: block; width: 20px; height: 4px; border-radius: 2px; border: 1px solid rgba(0, 0, 0, .15); }
.tx-done { flex: 0 0 auto; width: 42px; height: 42px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #1a2e45; border: 0; color: #fff; font-size: 22px; box-shadow: 0 2px 8px rgba(15, 23, 42, .18); }
.tx-del { position: absolute; z-index: 5; width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; background: #fff; border: 1px solid #e2e8f0; color: #dc2626; font-size: 19px; box-shadow: 0 4px 14px rgba(15, 23, 42, .22); -webkit-tap-highlight-color: transparent; }
.tx-del:active { background: #fef2f2; transform: scale(.95); }
</style>
