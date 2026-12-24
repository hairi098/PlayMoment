<script setup>
import HistoryBar from "~/components/editor/HistoryBar.vue";
// components/editor/ModalHeadOverlay.vue
// Layar edit HEADER modal Tema 1 — gayanya sama dengan edit teks biasa (InlineTextOverlay): halaman di atas, bar alat di bawah.
//  • Tab "Judul"  : ketuk judul → langsung ketik; alat Edit · Font · Ukuran · Warna · Gaya · Efek · Animasi (sama dengan teks lain).
//                   Teks → sectionContents[section][titleKey]; gaya → sectionContents.elStyles["sec.<section>.<titleKey>"] (dipasang Tema1 lewat applyStyle).
//  • Tab "Header" : Latar (warna header) · Berlaku (Modal ini / Semua modal) · Reset.
//                   "Modal ini" → sectionContents[section].modalStyle.head ; "Semua modal" → store.customColors.popup (Custom Heading Modal).
// Data dari SectionTemplate lewat provide("pageModalHead") = { section, titleKey, def, title, bg, color, body, page, stageH, data }.
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useElementSize } from "@vueuse/core";
import { PAGE_STAGE } from "~/utils/page-defaults";
import { FX_KEYS, cssColorToHex, textColorOf } from "~/utils/text-fx";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { useBackClose } from "~/composables/useBackClose";
import PageStage from "~/components/themes/PageStage.vue";
import TextToolSheet from "~/components/editor/TextToolSheet.vue";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";

const props = defineProps({ head: { type: Object, required: true } });
const emit = defineEmits(["close"]);
const store = useUndanganStore();
useBackClose(computed(() => true), () => emit("close"));

const SPEC = `sec.${props.head.section}.${props.head.titleKey}`;
const STYLE_KEYS = ["font", "size", "color", "bold", "italic", "align", "anim", "delay", "dur", ...FX_KEYS];

// ── ruang di atas keyboard ──
const vv = ref({ top: 0, height: 0 });
function syncVV() {
  const v = window.visualViewport;
  vv.value = v ? { top: v.offsetTop, height: v.height } : { top: 0, height: window.innerHeight };
}
syncVV();
onMounted(() => { window.visualViewport?.addEventListener("resize", syncVV); window.visualViewport?.addEventListener("scroll", syncVV); });
onBeforeUnmount(() => { window.visualViewport?.removeEventListener("resize", syncVV); window.visualViewport?.removeEventListener("scroll", syncVV); });
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── draft judul: nilai awal = tampilan judul asli di modal (computed style), ditimpa gaya tersimpan ──
function findDom() {
  return [...document.querySelectorAll("[data-vedit]")].find((e) => e.__editSpec === SPEC) || null;
}
function baseStyle(dom) {
  const cs = dom ? getComputedStyle(dom) : null;
  const align = cs?.textAlign === "end" || cs?.textAlign === "right" ? "right" : cs?.textAlign === "center" ? "center" : "left";
  return {
    font: cs?.fontFamily || "",
    size: cs ? Math.round(parseFloat(cs.fontSize) || 17) : 17,
    color: dom ? textColorOf(dom, props.head.color) : props.head.color,
    bold: cs ? (parseInt(cs.fontWeight, 10) || 400) >= 600 : true,
    italic: cs?.fontStyle === "italic",
    align, mt: 0, anim: "", delay: 0, dur: 1.4,
    fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0
  };
}
const saved = (store.sectionContents?.elStyles || {})[SPEC];
const base = baseStyle(findDom());
const init = { ...base, ...(saved || {}) };
const savedKeys = new Set(Object.keys(saved || {}));
const cur = { ...init };
const draft = reactive({ id: "mh", type: "text", text: props.head.title, ...init });
let lastText = draft.text;

function writeTitle(v) {
  if (!store.sectionContents) return;
  if (!store.sectionContents[props.head.section]) store.sectionContents[props.head.section] = {};
  const n = store.sectionContents[props.head.section];
  const t = String(v || "").replace(/\n+/g, " ");
  if (t.trim()) n[props.head.titleKey] = t; else delete n[props.head.titleKey]; // kosong = judul bawaan
}
watch(draft, () => {
  if (draft.text !== lastText) { writeTitle(draft.text); lastText = draft.text; }
  const diff = {};
  STYLE_KEYS.forEach((k) => { if (draft[k] !== cur[k] && draft[k] !== undefined) diff[k] = draft[k]; });
  if (!Object.keys(diff).length) return;
  const sc = store.sectionContents;
  if (!sc.elStyles) sc.elStyles = {};
  const entry = { ...(sc.elStyles[SPEC] || {}) };
  Object.entries(diff).forEach(([k, v]) => {
    if (v === base[k] && !savedKeys.has(k)) delete entry[k]; // kembali ke tampilan bawaan → tidak perlu disimpan
    else entry[k] = v;
  });
  if (Object.keys(entry).length) sc.elStyles[SPEC] = entry; else delete sc.elStyles[SPEC];
  STYLE_KEYS.forEach((k) => { if (k in diff) cur[k] = diff[k]; });
}, { deep: true });

// ── pratinjau: halaman utuh di bawah header (header setinggi isinya) ──
const canvasBox = ref(null);
const { width: cw, height: ch } = useElementSize(canvasBox);
const headBox = ref(null);
const { height: hh } = useElementSize(headBox);
const mT = ref(0);
const pageH = computed(() => Math.max(mT.value, props.head.stageH || 1, 1));
const headH = computed(() => Math.max(hh.value, 44));
const scale = computed(() => (!cw.value || !ch.value ? 0.5 : Math.max(0.2, Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24 - headH.value) / pageH.value))));
const titleStyle = computed(() => ({
  fontFamily: draft.font || undefined,
  fontSize: `${Math.max(11, (Number(draft.size) || 17) * Math.min(1, scale.value + 0.1))}px`,
  color: draft.color,
  fontWeight: draft.bold ? 800 : 400,
  fontStyle: draft.italic ? "italic" : "normal",
  textAlign: draft.align || "left"
}));

// ── animasi judul: bawaan TANPA animasi; begitu user memilih animasi, judul langsung bergerak (pratinjau) ──
const animCls = computed(() => (draft.anim && /^[A-Za-z]{2,32}$/.test(draft.anim) ? ["animate__animated", `animate__${draft.anim}`] : []));
const animVars = computed(() => (draft.anim ? { "--animate-duration": `${Number(draft.dur) || 1.4}s`, animationDelay: `${Number(draft.delay) || 0}s` } : {}));
function replayTitle() {
  const n = titleEl.value;
  if (!n || !draft.anim) return;
  n.style.animationName = "none"; void n.offsetWidth; n.style.animationName = ""; // mulai ulang dari awal
}
const onAnimPicked = () => nextTick(() => nextTick(replayTitle)); // dikirim AnimPicker saat animasi dipilih
let replayT = null;
watch(() => [draft.dur, draft.delay], () => { clearTimeout(replayT); replayT = setTimeout(replayTitle, 250); }); // ubah durasi/delay → putar ulang
onMounted(() => window.addEventListener("pm-anim-picked", onAnimPicked));
onBeforeUnmount(() => { window.removeEventListener("pm-anim-picked", onAnimPicked); clearTimeout(replayT); });

// ── mengetik judul langsung di header (keyboard dibuka di dalam ketukan supaya jalan di iOS) ──
const titleEl = ref(null);
const tab = ref("judul"); // judul | header
const tool = ref("");
const typing = computed(() => tab.value === "judul" && tool.value === "edit");
function focusEnd() {
  const r = titleEl.value;
  if (!r) return;
  r.setAttribute("inputmode", "text");
  r.blur();
  r.focus({ preventScroll: true });
  const sel = window.getSelection?.();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(r);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}
function blurTitle() { titleEl.value?.setAttribute("inputmode", "none"); titleEl.value?.blur(); }
function startTyping() { tab.value = "judul"; tool.value = "edit"; focusEnd(); }
function onTitleTap() { if (!typing.value) startTyping(); }
function onSheetClick(e) {
  const b = e.target.closest?.("[data-tool]");
  if (!b || tab.value !== "judul") return;
  if (b.dataset.tool === "edit") focusEnd(); else blurTitle();
}
function keepFocus(e) { if (!e.target.closest?.("input, textarea, select")) e.preventDefault(); }
function onInput(e) { draft.text = e.target.innerText.replace(/\u00A0/g, " ").replace(/\n+/g, " "); }
function onPaste(e) {
  e.preventDefault();
  const t = (e.clipboardData?.getData("text/plain") || "").replace(/\n+/g, " ");
  document.execCommand("insertText", false, t);
}
onMounted(() => { if (titleEl.value) titleEl.value.textContent = draft.text || ""; });
function done() {
  if (typing.value) { tool.value = ""; blurTitle(); return; } // sedang mengetik: tutup keyboard dulu
  document.activeElement?.blur?.();
  emit("close");
}
function setTab(t) { tab.value = t; if (t !== "judul") { tool.value = ""; blurTitle(); } }

// ── tab Header ──
const HTOOLS = [
  { k: "latar", label: "Latar", icon: "i-lucide-paint-bucket" },
  { k: "berlaku", label: "Berlaku", icon: "i-lucide-layers" },
  { k: "reset", label: "Reset", icon: "i-lucide-rotate-ccw" }
];
const htool = ref("latar");
const scope = ref("modal"); // modal | semua
const ms = computed(() => store.sectionContents?.[props.head.section]?.modalStyle || {});
const dirty = computed(() => !!ms.value.head);
function ensureNode() {
  if (!store.sectionContents) return null;
  if (!store.sectionContents[props.head.section]) store.sectionContents[props.head.section] = {};
  return store.sectionContents[props.head.section];
}
const bgModel = computed({
  get: () => props.head.bg,
  set: (v) => {
    if (!v) return;
    if (scope.value === "semua") {
      if (!store.customColors) return;
      store.customColors.popup = v;
      const n = store.sectionContents?.[props.head.section];
      if (n?.modalStyle?.head) { // modal ini ikut warna semua modal
        const { head, ...rest } = n.modalStyle;
        if (Object.keys(rest).length) n.modalStyle = rest; else delete n.modalStyle;
      }
    } else {
      const n = ensureNode();
      if (n) n.modalStyle = { ...(n.modalStyle || {}), head: v };
    }
  }
});
watch(htool, (v) => {
  if (v !== "reset") return;
  const n = store.sectionContents?.[props.head.section];
  if (n?.modalStyle) {
    const { head, ...rest } = n.modalStyle;
    if (Object.keys(rest).length) n.modalStyle = rest; else delete n.modalStyle;
  }
  nextTick(() => { htool.value = "latar"; });
});
</script>

<template>
  <Teleport to="body">
    <div class="mh-ov" :style="ovStyle">
      <div class="mh-top" @mousedown.prevent>
        <HistoryBar back @back="done" />
        <span class="mh-sp" style="flex:1 1 auto" aria-hidden="true" />
        <button type="button" class="mh-done" aria-label="Selesai" @click="done"><UIcon name="i-lucide-check" /><span>Selesai</span></button>
      </div>

      <div ref="canvasBox" class="mh-canvas">
        <div class="mh-col" :style="{ width: PAGE_STAGE.width * scale + 'px' }">
          <div ref="headBox" class="mh-head" :style="{ background: head.bg }" @click="setTab('header')">
            <div ref="titleEl" class="mh-title" :style="[titleStyle, animVars]" contenteditable="plaintext-only" inputmode="none" spellcheck="false" role="textbox" aria-label="Judul modal" :class="[{ idle: !typing }, animCls]" @click.stop="onTitleTap" @input="onInput" @paste="onPaste" />
            <span class="mh-x" aria-hidden="true">✕</span>
          </div>
          <div class="mh-stage" :style="{ width: PAGE_STAGE.width * scale + 'px', height: pageH * scale + 'px', background: head.body }">
            <div class="mh-clip"><PageStage :page="head.page" :scale="scale" :height="head.stageH" :data="head.data" still active @measure="mT = $event" /></div>
          </div>
        </div>
      </div>

      <div v-show="!typing" class="mh-sheet" @mousedown="keepFocus" @click.capture="onSheetClick">
        <div class="mh-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="tab === 'judul'" :class="{ on: tab === 'judul' }" @click="setTab('judul')"><UIcon name="i-lucide-type" /> Judul</button>
          <button type="button" role="tab" :aria-selected="tab === 'header'" :class="{ on: tab === 'header' }" @click="setTab('header')"><UIcon name="i-lucide-panel-top" /> Header</button>
        </div>

        <TextToolSheet v-if="tab === 'judul'" v-model:tool="tool" :draft="draft" no-spacing inline />

        <div v-else class="mh-hd">
          <div v-if="htool === 'latar'" class="mh-pn">
            <ColorSwatches v-model="bgModel" label="Warna latar header" title="Pilih Warna Header" default-value="#1a2e45" />
            <p class="mh-hint">{{ scope === "semua" ? "Berlaku untuk SEMUA modal yang belum punya warna sendiri." : "Hanya berlaku untuk modal ini." }}</p>
          </div>
          <div v-else-if="htool === 'berlaku'" class="mh-pn">
            <div class="mh-seg" role="group" aria-label="Warna berlaku untuk">
              <button type="button" :class="{ on: scope === 'modal' }" @click="scope = 'modal'">Modal ini</button>
              <button type="button" :class="{ on: scope === 'semua' }" @click="scope = 'semua'">Semua modal</button>
            </div>
            <p class="mh-hint">Pilih dulu, lalu ubah warna di alat <b>Latar</b>. Warna "Modal ini" menimpa warna semua modal.<span v-if="dirty"> Modal ini sedang memakai warna sendiri.</span></p>
          </div>
          <EditToolBar v-model="htool" :tools="HTOOLS" label="Alat edit header" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.mh-ov { position: fixed; left: 0; right: 0; z-index: 100030; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.mh-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 6px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.mh-top { gap: 8px; }
.mh-name { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 700; color: #004835; letter-spacing: .01em; }
.mh-done { flex: 0 0 auto; height: 38px; padding: 0 16px 0 12px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #00664b; border: 0; color: #fff; font-size: 14px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.mh-done:active { background: #004835; }
.mh-done :deep(svg) { width: 18px; height: 18px; }
.mh-canvas { flex: 1 1 auto; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.mh-col { flex-shrink: 0; margin: auto; border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); }
.mh-head { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 14px; border-radius: 16px 16px 0 0; cursor: pointer; }
.mh-title { flex: 1 1 auto; min-width: 0; min-height: 1.4em; outline: 2px solid #a8dccb; outline-offset: 3px; border-radius: 4px; white-space: pre-wrap; word-break: break-word; caret-color: #a8dccb; cursor: text; -webkit-user-select: text; user-select: text; }
.mh-title.idle { caret-color: transparent; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.mh-x { flex: 0 0 auto; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: #fff; background: rgba(0, 0, 0, .22); border: 1.5px solid rgba(255, 255, 255, .45); }
.mh-stage { position: relative; border-radius: 0 0 16px 16px; }
.mh-clip { position: absolute; inset: 0; border-radius: 0 0 16px 16px; overflow: hidden; pointer-events: none; }
.mh-sheet { flex: 0 1 auto; background: #fff; border-radius: 24px; box-shadow: 0 4px 22px rgba(15, 23, 42, .14); margin: 0 8px calc(8px + env(safe-area-inset-bottom, 0px)); padding: 10px 12px; max-height: 46dvh; overflow-x: hidden; overflow-y: auto; }
.mh-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px; margin-bottom: 8px; border-radius: 999px; background: #eef2f6; }
.mh-tabs button { height: 34px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; font-weight: 700; color: #64748b; -webkit-tap-highlight-color: transparent; }
.mh-tabs button.on { background: #fff; color: #00664b; box-shadow: 0 1px 4px rgba(15, 23, 42, .15); }
.mh-hd { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.mh-pn { display: flex; flex-direction: column; gap: 12px; min-height: 84px; max-height: 26dvh; overflow-y: auto; padding: 2px; }
.mh-hint { margin: 0; font-size: 12px; line-height: 1.45; color: #64748b; }
.mh-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mh-seg button { min-height: 44px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; font-size: 14px; font-weight: 700; color: #004835; }
.mh-seg button.on { background: #ccfbf1; border-color: #00664b; color: #00664b; }
</style>
