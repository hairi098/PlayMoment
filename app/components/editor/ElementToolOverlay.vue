<script setup>
// components/editor/ElementToolOverlay.vue
// Edit TOMBOL, FOTO, COUNTDOWN, PETA & RSVP langsung di halaman, tampilannya sama dengan edit teks (InlineTextOverlay) di HP & tablet:
//  • halaman asli ditampilkan UTUH di atas bar alat (tidak terpotong), elemen terpilih diberi bingkai + Duplikat · Hapus · ✥ Geser
//  • bar alat di bawah (ElementToolSheet): Tombol = Teks · Tujuan · Font · Ukuran · Warna · Animasi, Foto = Foto · Bentuk · Animasi,
//    Countdown = Waktu · Font · Ukuran · Warna · Animasi, Peta = Lokasi · Tampilan · Animasi, RSVP = Teks · Tampilan · Opsi · Animasi
//  • modal hanya untuk fitur berat: Media (foto), pemilih titik peta, dan pengisian tujuan tombol
//  • teks tombol diketik langsung di halaman (seperti elemen teks): ketuk "Teks" → keyboard muncul, bar alat disembunyikan, centang = tutup keyboard
//  • semua perubahan langsung ke data (simpan otomatis) — tidak ada tombol Simpan / Batal; centang di kanan atas = selesai
//  • tombol Back HP menutup mode ini; Media dibuka dari sini (di atas halaman), foto terpilih langsung tampil
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useElementSize } from "@vueuse/core";
import { PAGE_STAGE, safeUrl, igUser } from "~/utils/page-defaults";
import { useBackClose } from "~/composables/useBackClose";
import { useTapOutside } from "~/composables/useTapOutside";
import PageStage from "~/components/themes/PageStage.vue";
import ElementToolSheet from "~/components/editor/ElementToolSheet.vue";
import ElementHandles from "~/components/editor/ElementHandles.vue";
import MediaPicker from "~/components/editor/MediaPicker.vue";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";
import MapPickModal from "~/components/editor/MapPickModal.vue";
import ButtonTargetModal from "~/components/editor/ButtonTargetModal.vue";
import { openKeyboard, closeKeyboard } from "~/utils/inline-kb";

const props = defineProps({
  page: { type: Object, required: true },
  el: { type: Object, required: true }, // tombol / foto / countdown / peta / RSVP yang sedang diedit (objek reaktif di store)
  data: { type: Object, default: () => ({}) }, // store.undangan
  designer: { type: Boolean, default: false },
  stageHeight: { type: Number, default: PAGE_STAGE.height } // samakan dengan tampilan normal supaya panel lengkung tidak berubah jadi kotak
});
const emit = defineEmits(["close", "edit", "delete", "duplicate"]);

useBackClose(computed(() => true), () => emit("close"));

const KINDS = ["image", "button", "countdown", "map", "rsvp"];
const kind = computed(() => (KINDS.includes(props.el.type) ? props.el.type : "button"));
const NAMES = { button: "Tombol", image: "Foto", countdown: "Hitung Mundur", map: "Peta Lokasi", rsvp: "RSVP" };

// ── ruang yang tersedia di atas keyboard (kolom teks tombol / link bisa memunculkan keyboard) ──
const vv = ref({ top: 0, height: 0 });
function syncVV() {
  const v = window.visualViewport;
  vv.value = v ? { top: v.offsetTop, height: v.height } : { top: 0, height: window.innerHeight };
}
syncVV();
onMounted(() => {
  window.visualViewport?.addEventListener("resize", syncVV);
  window.visualViewport?.addEventListener("scroll", syncVV);
  normalizeIg();
});
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", syncVV);
  window.visualViewport?.removeEventListener("scroll", syncVV);
});
const ovStyle = computed(() => ({ top: `${vv.value.top}px`, height: `${vv.value.height}px` }));

// ── skala halaman: selalu muat UTUH di area atas ──
const canvasBox = ref(null);
const { width: cw, height: ch } = useElementSize(canvasBox);
const mT = ref(0);
const pageH = computed(() => Math.max(mT.value, props.stageHeight, 1));
const scale = computed(() => (!cw.value || !ch.value ? 0.5 : Math.max(0.2, Math.min((cw.value - 24) / PAGE_STAGE.width, (ch.value - 24) / pageH.value))));

// ── alat: ketuk alat = buka panel, ketuk lagi = tutup panel (halaman jadi lebih besar). Foto kosong → langsung ke alat Foto ──
const hasPhoto = () => !!safeUrl(props.el.bind ? props.data[props.el.bind] : props.el.src);
const hasMapPoint = (e) => e.lat !== "" && e.lng !== "" && e.lat != null && e.lng != null && Number.isFinite(Number(e.lat)) && Number.isFinite(Number(e.lng));
// panel langsung terbuka hanya kalau ada yang wajib diisi: foto kosong → Foto, tanggal countdown kosong → Waktu, peta tanpa titik & alamat → Lokasi
const firstTool = () => {
  const e = props.el;
  if (e.type === "image" && !hasPhoto()) return "foto";
  if (e.type === "countdown" && !String(e.target || "").trim()) return "waktu";
  if (e.type === "map" && !hasMapPoint(e) && !String(e.address || "").trim()) return "lokasi";
  return "";
};
const tool = ref(firstTool());
// Tombol: alat "Teks" = mengetik langsung di halaman (keyboard muncul, bar alat disembunyikan sampai centang ditekan)
const typing = computed(() => kind.value === "button" && tool.value === "teks");
function startTyping() { tool.value = "teks"; openKeyboard(); } // dipanggil dari ketukan → keyboard harus dibuka langsung (iOS)
// ketukan pada deretan alat: "Teks" membuka keyboard, alat lain menutupnya (sinkron di dalam ketukan, bukan lewat watch)
function onSheetClick(e) {
  if (kind.value !== "button") return;
  const b = e.target.closest?.("[data-tool]");
  if (!b) return;
  if (b.dataset.tool === "teks") openKeyboard(); else closeKeyboard();
}
function keepFocus(e) { if (kind.value === "button" && !e.target.closest?.("input, textarea, select")) e.preventDefault(); }
// picked=false: ketuk area kosong = hanya membatalkan pilihan elemen, mode edit (halaman + bar) tetap terbuka. Keluar lewat "Selesai" / Back.
const picked = ref(true);
watch(() => props.el, (_n, old) => { finish(old); tool.value = firstTool(); picked.value = true; });
watch(tool, (v) => { if (v) picked.value = true; }); // ketuk alat di bar = elemen terpilih lagi
function onStageEdit(id, part) { if (id === props.el.id) picked.value = true; emit("edit", id, part); } // pindah ke elemen lain (ketuk di halaman) → rapikan yang lama, mulai dari awal

// ── Media: dibuka dari sini; foto terpilih langsung tampil di halaman ──
const pickerOpen = ref(false);
const pickerTarget = ref("src");
function onPick(target) { pickerTarget.value = target === "frame" ? "frame" : "src"; pickerOpen.value = true; }
function onPicked(url) {
  const u = safeUrl(url) ? String(url).trim() : "";
  if (pickerTarget.value === "frame") props.el.frameUrl = u;
  else if (props.el.bind) props.data[props.el.bind] = u;
  else props.el.src = u;
}

// ── Peta: pemilih titik dibuka dari sini (modal, karena butuh layar luas) ──
const mapOpen = ref(false);
// ── Tombol: tujuan diisi lewat modal ──
const targetOpen = ref(false);

// ── Crop foto (modal): hasil crop menggantikan foto elemen ini; rasio awal = rasio kotak foto ──
const cropOpen = ref(false);
const cropSrc = computed(() => safeUrl(props.el.bind ? props.data[props.el.bind] : props.el.src) || "");
const cropRatio = computed(() => {
  if (props.el.shape === "circle") return 1;
  const w = Number(props.el.w) || 190, h = Number(props.el.h) || 250;
  return Math.min(5, Math.max(0.2, w / h));
});
function onCropped(url) {
  if (props.el.bind) props.data[props.el.bind] = url;
  else props.el.src = url;
}

// ── rapikan isian sebelum selesai / pindah: nama Instagram → username, teks tombol kosong → "Tombol" ──
function normalizeIg(e = props.el) {
  if (e.type !== "button" || !e.ig) return;
  if (e.bindUrl) { const cur = String(props.data[e.bindUrl] ?? ""); const n = igUser(cur); if (n !== cur) props.data[e.bindUrl] = n; }
  else { const cur = String(e.url ?? ""); const n = igUser(cur); if (n !== cur) e.url = n; }
}
function finish(e = props.el) {
  if (!e) return;
  normalizeIg(e);
  if (e.type === "button" && !String(e.label ?? "").trim()) e.label = "Tombol";
  if (e.type === "rsvp") {
    if (!String(e.label ?? "").trim()) e.label = "Kirim RSVP";
    if (e.display === "button" && !String(e.openLabel ?? "").trim()) e.openLabel = "Konfirmasi Kehadiran";
  }
  if (e.type === "countdown" && !String(e.tz || "").trim()) e.tz = "WIB";
}
function done() {
  if (typing.value) { tool.value = ""; closeKeyboard(); return; } // sedang mengetik: tutup keyboard dulu (bar alat muncul lagi)
  document.activeElement?.blur?.();
  finish();
  emit("close");
}
onBeforeUnmount(finish);
// ketuk di luar elemen (latar halaman, area kosong) = batalkan pilihan elemen saja (tetap di mode edit)
function deselect() { if (typing.value) tool.value = ""; closeKeyboard(); document.activeElement?.blur?.(); finish(); picked.value = false; } // bar alat TETAP, hanya bingkai elemen yang hilang
useTapOutside(canvasBox, deselect, { ignore: props.designer ? ".ps-layer" : "" });

// ── geser elemen: ditulis ke data sekali saat jari dilepas (lihat ElementHandles) ──
function onMove({ id, dx, dy }) {
  const t = !id || id === props.el.id ? props.el : props.page.elements?.find((e) => e.id === id);
  if (t) { t.dx = dx; t.dy = dy; }
}
const handleTick = computed(() => {
  const e = props.el;
  return `${e.label}|${e.size}|${e.font}|${e.src}|${e.look}|${e.shape}|${e.w}|${e.h}|${e.frame}|${e.display}|${e.openLabel}|${e.showWishes}|${e.target}|${typing.value}|${e.zoom}|${e.lat}|${e.lng}|${tool.value}|${scale.value}`;
});
</script>

<template>
  <Teleport to="body">
    <div class="eo-ov" :style="ovStyle">
      <div class="eo-top" @mousedown.prevent>
        <span class="eo-name">{{ NAMES[kind] }}</span>
        <button type="button" class="eo-done" aria-label="Selesai" @click="done"><UIcon name="i-lucide-check" /><span>Selesai</span></button>
      </div>

      <div ref="canvasBox" class="eo-canvas">
        <div class="eo-stagewrap" :style="{ width: PAGE_STAGE.width * scale + 'px', height: pageH * scale + 'px', touchAction: typing ? undefined : 'none' }">
          <div class="eo-clip"><PageStage :page="page" :scale="scale" :height="stageHeight" :data="data" :designer="designer" editable still active :inline="kind === 'button' && picked ? el.id : ''" :typing="typing" @inline-activate="startTyping" @edit="onStageEdit" @measure="mT = $event" /></div>
          <ElementHandles v-if="picked" :id="el.id" :el="el" :transform="!typing" :scale="scale" :tick="handleTick" :body-drag="!typing" :any-drag="!typing" @select="(id) => emit('edit', id)" @move="onMove" @duplicate="emit('duplicate')" @delete="emit('delete')" />
        </div>
      </div>

      <div v-show="!typing" class="eo-sheet" @mousedown="keepFocus" @click.capture="onSheetClick"> <!-- keyboard muncul → bar alat disembunyikan; centang di kanan atas menutup keyboard -->
        <ElementToolSheet v-model:tool="tool" :el="el" :data="data" :kind="kind" :designer="designer" @pick="onPick" @crop="cropOpen = true" @map="mapOpen = true" @target="targetOpen = true" />
      </div>
    </div>
    <MediaPicker v-model:open="pickerOpen" @select="onPicked" />
    <PhotoCropModal v-model:open="cropOpen" :src="cropSrc" :ratio="cropRatio" @done="onCropped" />
    <MapPickModal v-if="kind === 'map'" v-model:open="mapOpen" :el="el" />
    <ButtonTargetModal v-if="kind === 'button'" v-model:open="targetOpen" :el="el" :data="data" />
  </Teleport>
</template>

<style scoped>
.eo-ov { position: fixed; left: 0; right: 0; z-index: 100005; display: flex; flex-direction: column; background: #eef0f4; overscroll-behavior: contain; }
.eo-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 6px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.eo-name { font-size: 15px; font-weight: 700; color: #1a2e45; letter-spacing: .01em; }
.eo-canvas { flex: 1 1 auto; min-height: 0; display: flex; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.eo-stagewrap { touch-action: none; position: relative; flex-shrink: 0; margin: auto; border-radius: 16px; box-shadow: 0 6px 24px rgba(15, 23, 42, .18); background: #fff; }
.eo-clip { position: absolute; inset: 0; border-radius: 16px; overflow: hidden; }
.eo-sheet { flex: 0 1 auto; background: #fff; border-top: 1px solid #e2e8f0; padding: 4px 10px calc(4px + env(safe-area-inset-bottom, 0px)); max-height: 46%; overflow-y: auto; }
.eo-done { flex: 0 0 auto; height: 38px; padding: 0 16px 0 12px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; background: #0f766e; border: 0; color: #fff; font-size: 14px; font-weight: 700; -webkit-tap-highlight-color: transparent; }
.eo-done:active { background: #115e59; }
.eo-done :deep(svg) { width: 18px; height: 18px; }
</style>
