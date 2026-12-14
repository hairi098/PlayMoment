<script setup>
// components/editor/tools/GiftEditOverlay.vue
// Edit KARTU GIFT langsung di halaman — tiap bagian kartu = elemen sendiri (seperti elemen lain):
//   bank · nomor · atas nama (teks) · logo (foto) · chip  → ketuk = terpilih, bingkai + tombol ✥, bisa DIGESER & DIPUTAR sendiri-sendiri, alat edit sesuai jenisnya
//   TEKS diedit seperti teks di halaman lain (alat Teks → ketik langsung di halaman); LOGO seperti foto di halaman lain (Ganti · Crop · Bentuk · Ukuran)
//   ketuk bagian kartu lain (latar) → kartu terpilih: Rekening · Logo · Gaya · Animasi
// Pindah bagian cukup dengan mengetuk bagian lain di halaman. Posisi & putaran tiap bagian disimpan di el.parts[bagian] = { dx, dy, rot }.
// Modal hanya untuk Media & Crop. Semua langsung ke data (simpan otomatis).
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { PAGE_STAGE, safeUrl } from "~/utils/page-defaults";
import ElementEditShell from "~/components/editor/tools/ElementEditShell.vue";
import GiftToolSheet from "~/components/editor/tools/GiftToolSheet.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // kartu gift yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) },
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height },
  giftPart: { type: String, default: "" } // bagian yang diketuk saat membuka: "gift:logo" | "gift:chip" | "gift:bank" | "gift:number" | "gift:holder" | ""
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

const TEXTS = ["bank", "number", "holder"];
const PARTS = [...TEXTS, "logo", "chip"];
const sel = ref(""); // "" = kartu · bank · number · holder · logo · chip
const tool = ref("");
const picked = ref(true);
const typing = ref(false); // true = sedang mengetik langsung di halaman (keyboard muncul, bar alat disembunyikan) — sama seperti teks di halaman lain
const hasLogo = () => !!safeUrl(props.el.logo);

function select(p) {
  const part = String(p || "").replace(/^gift:/, "");
  if (typing.value) { typing.value = false; document.activeElement?.blur?.(); }
  sel.value = PARTS.includes(part) ? part : "";
  tool.value = part === "logo" ? (hasLogo() ? "" : "logo") : part === "chip" ? "cukuran" : "";
  picked.value = true;
}
function startTyping() {
  if (!TEXTS.includes(sel.value)) return;
  tool.value = "";
  picked.value = true;
  typing.value = true;
}
function stopTyping() { typing.value = false; document.activeElement?.blur?.(); }
watch(() => props.giftPart, (v) => { if (v) select(v); }, { immediate: true });
if (!props.giftPart && !String(props.el.number ?? "").trim()) select("number"); // rekening kosong → langsung isi nomor
watch(() => props.el, () => { sel.value = ""; tool.value = ""; typing.value = false; });
watch(tool, (v) => { if (v === "isi") startTyping(); else if (v) picked.value = true; }); // alat "Teks" = langsung mengetik di halaman

// keyboard ditutup (tombol back / ketuk di luar) → kembali ke bar alat
function onFocusOut(e) { if (typing.value && e.target?.isContentEditable) typing.value = false; }
onMounted(() => document.addEventListener("focusout", onFocusOut));
onBeforeUnmount(() => document.removeEventListener("focusout", onFocusOut));

// ketukan / geseran bagian kartu di halaman → pindah bagian; lainnya diteruskan apa adanya
function onEdit(id, part) {
  const pre = `${props.el.id}:`;
  let p = null;
  if (String(id).startsWith(pre)) p = String(id).slice(pre.length);
  else if (id === props.el.id && (!part || String(part).startsWith("gift:"))) p = String(part || "").replace(/^gift:/, "");
  if (p === null) return emit("edit", id, part);
  const name = PARTS.includes(p) ? p : "";
  if (name === sel.value) { picked.value = true; return; } // bagian yang sama (mis. ketukan di dalam teks yang sedang diketik): jangan reset
  select(name);
}
const partId = computed(() => (sel.value ? `${props.el.id}:${sel.value}` : ""));

// "Wakil elemen" bagian terpilih → ElementHandles memperlakukan bagian kartu SAMA seperti teks / foto di halaman lain (handle putar, ubah ukuran, geser).
// Putaran & geseran ditulis ke el.parts[bagian]; ukuran teks / font / warna ke bankSize · numberFont · holderColor …; chip ke chipSize. Sisanya ditampung sementara.
const BASE = { bank: 13, number: 17, holder: 14 };
const partEl = computed(() => {
  const k = sel.value;
  if (!k) return null;
  const host = props.el;
  const isT = TEXTS.includes(k);
  const map = isT ? { size: `${k}Size`, font: `${k}Font`, color: `${k}Color` } : k === "chip" ? { w: "chipSize" } : {};
  const part = () => host.parts?.[k] || {};
  const POS = ["rot", "dx", "dy"];
  return new Proxy({}, {
    get(t, p) {
      if (p === "id") return `${host.id}:${k}`;
      if (p === "type") return isT ? "text" : "image";
      if (POS.includes(p)) return part()[p] ?? 0;
      if (isT && p === "size") return Number(host[`${k}Size`]) || BASE[k];
      if (p === "w" && k === "chip") return Number(host.chipSize) || 66;
      if (map[p]) return host[map[p]];
      return t[p];
    },
    set(t, p, v) {
      if (POS.includes(p)) host.parts = { ...(host.parts || {}), [k]: { ...part(), [p]: v } };
      else if (map[p]) host[map[p]] = v;
      else t[p] = v;
      return true;
    }
  });
});

// ── Media & Crop: logo bank ──
const pickerOpen = ref(false);
function onPicked(url) { props.el.logo = safeUrl(url) ? String(url).trim() : ""; }
const cropOpen = ref(false);
const cropSrc = computed(() => safeUrl(props.el.logo) || "");
const cropRatio = computed(() => (props.el.logoShape === "circle" ? 1 : 1.85));
function onCropped(url) { props.el.logo = url; }

const title = computed(() => (TEXTS.includes(sel.value) ? "Teks Gift" : sel.value === "logo" ? "Logo Gift" : sel.value === "chip" ? "Chip Gift" : "Kartu Gift"));
const tick = computed(() => `${sel.value}|${tool.value}|${typing.value}|${props.el.rot}|${props.el.bank}|${props.el.number}|${props.el.holder}|${props.el.logo}|${props.el.logoShape}|${props.el.logoSize}|${props.el.chipSize}|${props.el.style}|${props.el.showCopy}|${JSON.stringify(props.el.parts || {})}|${TEXTS.map((f) => `${props.el[f + "Font"]}${props.el[f + "Size"]}`).join("")}`);
function deselect() { document.activeElement?.blur?.(); }
function done() { // sedang mengetik → centang hanya menutup keyboard (kembali ke bar alat); selain itu menutup editor
  if (typing.value) return stopTyping();
  document.activeElement?.blur?.();
  emit("close");
}
</script>

<template>
  <ElementEditShell v-model:picked="picked" :name="title" :page="page" :el="el" :data="data" :designer="designer" :stage-height="stageHeight" :tick="tick" :part-id="partId" :part-el="partEl" parts :typing="typing" :inline-id="typing ? partId : ''"
    @close="emit('close')" @edit="onEdit" @delete="emit('delete')" @duplicate="emit('duplicate')" @deselect="deselect" @done="done">
    <template #sheet>
      <GiftToolSheet v-model:tool="tool" :sel="sel" :el="el" :designer="designer" @pick="pickerOpen = true" @crop="cropOpen = true" />
    </template>
    <MediaPicker v-model:open="pickerOpen" @select="onPicked" />
    <PhotoCropModal v-model:open="cropOpen" :src="cropSrc" :ratio="cropRatio" @done="onCropped" />
  </ElementEditShell>
</template>
