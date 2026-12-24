<script setup>
// components/editor/PhotoCropModal.vue
// Modal Crop Foto (gaya editor foto): kotak crop dengan gagang di sudut & sisi, garis bantu 3×3, Luruskan,
// Putar 90°, Balik, dan Rasio aspek. Dipakai SEMUA foto di editor (galeri maupun di luar galeri).
// Hasil: foto baru (di-render di kanvas) → diunggah ke Media (foto-assets) → emit "done" dengan URL barunya.
// Foto aslinya tetap ada di Media, jadi bisa di-crop ulang dari asli kapan saja.
import { ref, reactive, computed, watch, onBeforeUnmount } from "vue";
import { supabase } from "~/lib/supabase";
import { useUndanganStore } from "~/stores/useUndanganStore";
import {
  rectInside,
  approachRect,
  moveRect,
  fitRectInside,
  maxRectFor,
  resizeRect,
  outputSize,
  drawCrop,
  ratioLabel,
} from "~/utils/photo-crop";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({
  src: { type: String, default: "" }, // URL foto yang di-crop
  ratio: { type: Number, default: 0 }, // > 0: rasio frame (w/h) → jadi kunci awal; bisa diganti ke Bebas / rasio lain
  title: { type: String, default: "Crop Foto" },
});
const emit = defineEmits(["done"]);

const store = useUndanganStore();
const PAD = 22; // jarak foto ke tepi area kerja (px layar)
const MAX_SIDE = 2400; // sisi terpanjang hasil crop
const MAX_MB = 5;

// ── status ──
const loading = ref(false);
const saving = ref(false);
const loadErr = ref("");
const err = ref("");
const busy = computed(() => loading.value || saving.value);

// ── foto ──
const imgEl = ref(null); // HTMLImageElement (untuk digambar ke kanvas)
const imgUrl = ref(""); // URL yang ditampilkan (blob → tidak pernah "tainted")
const nat = reactive({ w: 0, h: 0 });
let objUrl = "";
let outType = "image/jpeg";

// ── transformasi ──
const q = ref(0); // putaran 90° (0..3)
const flipX = ref(false);
const flipY = ref(false);
const angle = ref(0); // Luruskan, -45..45
const lock = ref(0); // rasio terkunci (w/h), 0 = bebas
const lockKey = ref("free");
const rect = reactive({ x: 0, y: 0, w: 0, h: 0 }); // satuan piksel dasar, titik asal = tengah foto

const bw = computed(() => (q.value % 2 ? nat.h : nat.w));
const bh = computed(() => (q.value % 2 ? nat.w : nat.h));

// ── area kerja ──
const stageEl = ref(null);
const stage = reactive({ w: 0, h: 0 });
let ro = null;
function measure() {
  const el = stageEl.value;
  if (!el) return;
  stage.w = el.clientWidth;
  stage.h = el.clientHeight;
}
watch(stageEl, (el) => {
  ro?.disconnect();
  ro = null;
  if (!el) return;
  measure();
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(measure);
    ro.observe(el);
  }
});
const ready = computed(
  () => !!imgEl.value && nat.w > 0 && stage.w > 0 && !loadErr.value,
);
const s = computed(() => {
  if (!bw.value || !bh.value || !stage.w || !stage.h) return 1;
  return Math.max(
    0.005,
    Math.min((stage.w - PAD * 2) / bw.value, (stage.h - PAD * 2) / bh.value),
  );
});

const imgStyle = computed(() => {
  const w = nat.w * s.value,
    h = nat.h * s.value;
  return {
    width: `${w}px`,
    height: `${h}px`,
    marginLeft: `${-w / 2}px`,
    marginTop: `${-h / 2}px`,
    transform: `rotate(${angle.value}deg) scale(${flipX.value ? -1 : 1}, ${flipY.value ? -1 : 1}) rotate(${q.value * 90}deg)`,
  };
});
const boxStyle = computed(() => ({
  left: `${stage.w / 2 + rect.x * s.value}px`,
  top: `${stage.h / 2 + rect.y * s.value}px`,
  width: `${rect.w * s.value}px`,
  height: `${rect.h * s.value}px`,
}));
const sizeLabel = computed(
  () => `${Math.round(rect.w)} × ${Math.round(rect.h)}`,
);
const badge = computed(() => ratioLabel(lock.value));
const angleLabel = computed(() =>
  (Math.round(angle.value * 10) / 10).toString().replace(".", ","),
);

// ── pilihan rasio ──
const RATIOS = computed(() => [
  ...(props.ratio > 0
    ? [{ k: "frame", label: "Sesuai frame", r: clampRatio(props.ratio) }]
    : []),
  { k: "free", label: "Bebas", r: 0 },
  { k: "orig", label: "Asli", r: -1 },
  { k: "1:1", label: "Persegi", r: 1 },
  { k: "9:16", label: "9 : 16", r: 9 / 16 },
  { k: "16:9", label: "16 : 9", r: 16 / 9 },
  { k: "3:4", label: "3 : 4", r: 3 / 4 },
  { k: "4:3", label: "4 : 3", r: 4 / 3 },
  { k: "2:3", label: "2 : 3", r: 2 / 3 },
  { k: "3:2", label: "3 : 2", r: 3 / 2 },
  { k: "4:5", label: "4 : 5", r: 4 / 5 },
]);
function clampRatio(r) {
  return Math.min(5, Math.max(0.2, Number(r) || 1));
}
function shapeStyle(o) {
  const r = o.r === -1 ? (bw.value && bh.value ? bw.value / bh.value : 1) : o.r;
  if (!r) return { width: "22px", height: "16px", borderStyle: "dashed" };
  const L = 22;
  return r >= 1
    ? { width: `${L}px`, height: `${Math.max(6, L / r)}px` }
    : { width: `${Math.max(6, L * r)}px`, height: `${L}px` };
}
const isOn = (o) => lockKey.value === o.k;

function fullRect() {
  return maxRectFor(lock.value, bw.value, bh.value, angle.value);
}
function setRect(r) {
  Object.assign(rect, r);
}

function pickRatio(o) {
  if (busy.value) return;
  lockKey.value = o.k;
  if (o.r === 0) {
    lock.value = 0;
    return;
  }
  if (o.r === -1) {
    lock.value = bw.value / bh.value;
    setRect(fullRect());
    return;
  }
  lock.value = o.r;
  applyRatio();
}
// ganti rasio tapi pertahankan luas & titik tengah kotak sebisanya
function applyRatio() {
  const r = lock.value;
  if (!r) return;
  const area = Math.max(rect.w * rect.h, 1);
  const cx = rect.x + rect.w / 2,
    cy = rect.y + rect.h / 2;
  const w = Math.sqrt(area * r),
    h = w / r;
  setRect(
    fitRectInside(
      { x: cx - w / 2, y: cy - h / 2, w, h },
      bw.value,
      bh.value,
      angle.value,
    ),
  );
}
function swapRatio() {
  if (busy.value || !lock.value) return;
  lock.value = 1 / lock.value;
  applyRatio();
}

// ── Luruskan / Putar / Balik ──
function onAngle(v) {
  if (busy.value) return;
  const a = Math.min(45, Math.max(-45, Number(v) || 0));
  angle.value = Math.round(a * 2) / 2;
  setRect(fitRectInside({ ...rect }, bw.value, bh.value, angle.value));
}
function rotate(dir) {
  if (busy.value) return;
  q.value = (q.value + dir + 4) % 4;
  if (lockKey.value === "orig") lock.value = bw.value / bh.value;
  setRect(fullRect());
}
function flip(axis) {
  if (busy.value) return;
  if (axis === "x") flipX.value = !flipX.value;
  else flipY.value = !flipY.value;
}
function resetAll() {
  if (busy.value) return;
  q.value = 0;
  flipX.value = false;
  flipY.value = false;
  angle.value = 0;
  initLock();
  setRect(fullRect());
}
function initLock() {
  if (props.ratio > 0) {
    lock.value = clampRatio(props.ratio);
    lockKey.value = "frame";
  } else {
    lock.value = 0;
    lockKey.value = "free";
  }
}

// ── geser & ubah ukuran kotak crop ──
const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
let drag = null;
function startDrag(e, mode) {
  if (busy.value || !ready.value) return;
  e.preventDefault();
  drag = {
    mode,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    r0: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
    last: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
  };
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    /* abaikan */
  }
}
function onDragMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = (e.clientX - drag.x) / s.value,
    dy = (e.clientY - drag.y) / s.value;
  let next;
  if (drag.mode === "move") {
    next = moveRect(
      drag.last,
      { x: drag.r0.x + dx, y: drag.r0.y + dy, w: drag.r0.w, h: drag.r0.h },
      bw.value,
      bh.value,
      angle.value,
    );
  } else {
    const cand = resizeRect(
      drag.r0,
      drag.mode,
      dx,
      dy,
      lock.value,
      28 / s.value,
    );
    next = approachRect(drag.last, cand, bw.value, bh.value, angle.value);
  }
  drag.last = next;
  setRect(next);
}
function endDrag(e) {
  if (drag && e.pointerId === drag.id) drag = null;
}

// ── muat foto ──
function cleanup() {
  if (objUrl) {
    URL.revokeObjectURL(objUrl);
    objUrl = "";
  }
  imgEl.value = null;
  imgUrl.value = "";
  nat.w = 0;
  nat.h = 0;
  drag = null;
}
function guessType(blobType, url) {
  const t = String(blobType || "").toLowerCase();
  if (t.includes("png") || /\.png(\?|#|$)/i.test(url)) return "image/png";
  if (t.includes("webp") || /\.webp(\?|#|$)/i.test(url)) return "image/webp";
  return "image/jpeg";
}
async function load() {
  cleanup();
  loading.value = true;
  saving.value = false;
  loadErr.value = "";
  err.value = "";
  q.value = 0;
  flipX.value = false;
  flipY.value = false;
  angle.value = 0;
  initLock();
  const url = String(props.src || "").trim();
  if (!url) {
    loadErr.value = "Foto tidak ditemukan.";
    loading.value = false;
    return;
  }
  try {
    let blobType = "";
    try {
      const res = await fetch(url, { mode: "cors" });
      if (!res.ok) throw new Error("fetch");
      const blob = await res.blob();
      blobType = blob.type;
      objUrl = URL.createObjectURL(blob);
    } catch {
      objUrl = "";
    }
    const im = new Image();
    if (!objUrl) im.crossOrigin = "anonymous";
    await new Promise((resolve, reject) => {
      im.onload = resolve;
      im.onerror = reject;
      im.src = objUrl || url;
    });
    outType = guessType(blobType, url);
    imgEl.value = im;
    imgUrl.value = objUrl || url;
    nat.w = im.naturalWidth;
    nat.h = im.naturalHeight;
    if (!nat.w || !nat.h) throw new Error("size");
    setRect(fullRect());
  } catch {
    cleanup();
    loadErr.value =
      "Foto tidak bisa dimuat untuk di-crop. Coba upload ulang foto ini ke Media.";
  } finally {
    loading.value = false;
  }
}
watch(
  open,
  (v) => {
    if (v) load();
    else cleanup();
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  ro?.disconnect();
  cleanup();
});

// ── terapkan: render → unggah ke Media → kabari induk ──
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
function toBlob(cv, type, quality) {
  return new Promise((resolve) => cv.toBlob(resolve, type, quality));
}
async function apply() {
  if (!ready.value || busy.value) return;
  saving.value = true;
  err.value = "";
  try {
    const r = { x: rect.x, y: rect.y, w: rect.w, h: rect.h };
    const { cw, ch } = outputSize(r, MAX_SIDE);
    const cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    const ctx = cv.getContext("2d");
    if (outType === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cw, ch);
    }
    drawCrop(ctx, imgEl.value, nat, {
      rect: r,
      angle: angle.value,
      flipX: flipX.value,
      flipY: flipY.value,
      q: q.value,
      cw,
      ch,
    });
    let type = outType;
    let blob = await toBlob(cv, type, 0.92);
    if (blob && blob.size > MAX_MB * 1024 * 1024) {
      type = "image/jpeg";
      blob = await toBlob(cv, type, 0.88);
    }
    if (!blob) throw new Error("encode");
    const path = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}_crop.${EXT[type] || "jpg"}`;
    const { error } = await supabase.storage
      .from("foto-assets")
      .upload(path, blob, { upsert: false, contentType: type });
    if (error) throw error;
    const url = supabase.storage.from("foto-assets").getPublicUrl(path)
      .data.publicUrl;
    const orig =
      (store.undangan.mediaGallery || []).find((m) => m.url === props.src)
        ?.name || "foto";
    store.undangan.mediaGallery = [
      { url, name: `Crop - ${orig}`.slice(0, 80) },
      ...(store.undangan.mediaGallery || []),
    ];
    emit("done", url);
    open.value = false;
  } catch (e) {
    err.value =
      e?.name === "SecurityError"
        ? "Foto ini tidak bisa diproses di browser. Coba upload ulang ke Media."
        : "Gagal menyimpan hasil crop, coba lagi.";
  } finally {
    saving.value = false;
  }
}

const modalUi = {
  overlay: "z-[100020]", // di atas Media & modal edit
  content:
    "pc-dialog z-[100021] w-[calc(100vw-16px)] max-w-[980px] mx-auto my-auto max-h-[96dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  header: "!px-4 !py-3",
  body: "!p-3 sm:!p-4",
  footer: "!px-3 sm:!px-4 !py-3",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
};
</script>

<template>
  <UModal v-model:open="open" :title="title" :dismissible="false" :ui="modalUi">
    <template #body>
      <div class="pc">
        <div ref="stageEl" class="pc-stage" @contextmenu.prevent>
          <div v-if="loading" class="pc-msg">
            <UIcon name="i-lucide-loader" class="pc-spin" /> Memuat foto…
          </div>
          <div v-else-if="loadErr" class="pc-msg err">{{ loadErr }}</div>
          <template v-else-if="ready">
            <div class="pc-img" :style="imgStyle">
              <img :src="imgUrl" alt="" draggable="false" />
            </div>
            <div
              class="pc-box"
              :style="boxStyle"
              @pointerdown="startDrag($event, 'move')"
              @pointermove="onDragMove"
              @pointerup="endDrag"
              @pointercancel="endDrag"
            >
              <span class="pc-g gv1" /><span class="pc-g gv2" /><span
                class="pc-g gh1"
              /><span class="pc-g gh2" />
              <span v-if="badge" class="pc-badge">{{ badge }}</span>
              <span class="pc-size">{{ sizeLabel }}</span>
              <span
                v-for="h in HANDLES"
                :key="h"
                class="pc-h"
                :class="'h-' + h"
                @pointerdown.stop="startDrag($event, h)"
                @pointermove="onDragMove"
                @pointerup="endDrag"
                @pointercancel="endDrag"
                ><i
              /></span>
            </div>
          </template>
        </div>

        <div class="pc-panel">
          <section class="pc-sec">
            <div class="pc-sec-h">
              <span>Luruskan</span><b>{{ angleLabel }}°</b>
            </div>
            <input
              type="range"
              class="pc-range"
              min="-45"
              max="45"
              step="0.5"
              :value="angle"
              :disabled="busy || !ready"
              aria-label="Luruskan foto"
              @input="onAngle($event.target.value)"
              @dblclick="onAngle(0)"
            />
          </section>

          <section class="pc-sec">
            <div class="pc-sec-h"><span>Putar posisi</span></div>
            <div class="pc-tools">
              <button
                type="button"
                :disabled="busy || !ready"
                title="Putar ke kiri 90°"
                @click="rotate(-1)"
              >
                <UIcon name="i-lucide-rotate-ccw" /><em>Putar kiri</em>
              </button>
              <button
                type="button"
                :disabled="busy || !ready"
                title="Putar ke kanan 90°"
                @click="rotate(1)"
              >
                <UIcon name="i-lucide-rotate-cw" /><em>Putar kanan</em>
              </button>
              <button
                type="button"
                :disabled="busy || !ready"
                :class="{ on: flipX }"
                title="Balik horizontal"
                @click="flip('x')"
              >
                <UIcon name="i-lucide-flip-horizontal" /><em>Balik datar</em>
              </button>
              <button
                type="button"
                :disabled="busy || !ready"
                :class="{ on: flipY }"
                title="Balik vertikal"
                @click="flip('y')"
              >
                <UIcon name="i-lucide-flip-vertical" /><em>Balik tegak</em>
              </button>
            </div>
          </section>

          <section class="pc-sec">
            <div class="pc-sec-h">
              <span>Rasio aspek</span>
              <button
                v-if="lock && Math.abs(lock - 1) > 0.001"
                type="button"
                class="pc-swap"
                :disabled="busy"
                title="Tukar potret / lanskap"
                @click="swapRatio"
              >
                <UIcon name="i-lucide-arrow-left-right" /> Tukar
              </button>
            </div>
            <div class="pc-ratios" role="radiogroup" aria-label="Rasio aspek">
              <button
                v-for="o in RATIOS"
                :key="o.k"
                type="button"
                class="pc-r"
                :class="{ on: isOn(o) }"
                role="radio"
                :aria-checked="isOn(o)"
                :disabled="busy || !ready"
                @click="pickRatio(o)"
              >
                <span class="pc-rs" :style="shapeStyle(o)" />
                <em>{{ o.label }}</em>
              </button>
            </div>
          </section>
          <p class="pc-tip">
            Geser kotak untuk memindahkan, tarik sudut atau sisi untuk mengubah
            ukuran.
          </p>
          <p v-if="err" class="pc-err">{{ err }}</p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="pc-foot">
        <button
          type="button"
          class="pc-reset"
          :disabled="busy || !ready"
          @click="resetAll"
        >
          <UIcon name="i-lucide-rotate-ccw" /> Atur ulang
        </button>
        <span class="pc-sp" />
        <button
          type="button"
          class="pc-cancel"
          :disabled="saving"
          @click="open = false"
        >
          Batal
        </button>
        <button
          type="button"
          class="pc-ok"
          :disabled="busy || !ready"
          @click="apply"
        >
          <UIcon
            :name="saving ? 'i-lucide-loader' : 'i-lucide-check'"
            :class="{ 'pc-spin': saving }"
          />
          {{ saving ? "Menyimpan…" : "Terapkan" }}
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.pc {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
}
.pc-stage {
  position: relative;
  height: clamp(250px, 44dvh, 520px);
  border-radius: 12px;
  background: #171a21;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.pc-msg {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  text-align: center;
  color: #cbd5e1;
  font-size: 13px;
}
.pc-msg.err {
  color: #fca5a5;
}
.pc-img {
  position: absolute;
  left: 50%;
  top: 50%;
  pointer-events: none;
  will-change: transform;
}
.pc-img img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  pointer-events: none;
  user-select: none;
}

.pc-box {
  position: absolute;
  box-shadow: 0 0 0 100vmax rgba(10, 12, 18, 0.62);
  outline: 1px solid rgba(255, 255, 255, 0.92);
  cursor: move;
  touch-action: none;
}
.pc-g {
  position: absolute;
  background: rgba(255, 255, 255, 0.45);
  pointer-events: none;
}
.gv1,
.gv2 {
  top: 0;
  bottom: 0;
  width: 1px;
}
.gh1,
.gh2 {
  left: 0;
  right: 0;
  height: 1px;
}
.gv1 {
  left: 33.333%;
}
.gv2 {
  left: 66.666%;
}
.gh1 {
  top: 33.333%;
}
.gh2 {
  top: 66.666%;
}
.pc-badge,
.pc-size {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(15, 17, 24, 0.78);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  letter-spacing: 0.02em;
}
.pc-badge {
  top: 8px;
}
.pc-size {
  bottom: 8px;
}

.pc-h {
  position: absolute;
  width: 44px;
  height: 44px;
  z-index: 2;
  touch-action: none;
}
.pc-h i {
  position: absolute;
  pointer-events: none;
  background: #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
}
.h-nw,
.h-ne,
.h-sw,
.h-se {
  transform: translate(-50%, -50%);
}
.h-nw {
  left: 0;
  top: 0;
  cursor: nwse-resize;
}
.h-se {
  left: 100%;
  top: 100%;
  cursor: nwse-resize;
}
.h-ne {
  left: 100%;
  top: 0;
  cursor: nesw-resize;
}
.h-sw {
  left: 0;
  top: 100%;
  cursor: nesw-resize;
}
.h-nw i,
.h-ne i,
.h-sw i,
.h-se i {
  width: 20px;
  height: 20px;
  background: transparent;
  box-shadow: none;
  border: 0 solid #fff;
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, 0.45));
}
.h-nw i {
  left: calc(50% - 2px);
  top: calc(50% - 2px);
  border-left-width: 4px;
  border-top-width: 4px;
  border-top-left-radius: 2px;
}
.h-ne i {
  right: calc(50% - 2px);
  top: calc(50% - 2px);
  border-right-width: 4px;
  border-top-width: 4px;
  border-top-right-radius: 2px;
}
.h-sw i {
  left: calc(50% - 2px);
  bottom: calc(50% - 2px);
  border-left-width: 4px;
  border-bottom-width: 4px;
  border-bottom-left-radius: 2px;
}
.h-se i {
  right: calc(50% - 2px);
  bottom: calc(50% - 2px);
  border-right-width: 4px;
  border-bottom-width: 4px;
  border-bottom-right-radius: 2px;
}
.h-n,
.h-s {
  left: 50%;
  width: max(30px, calc(100% - 76px));
  height: 30px;
  transform: translate(-50%, -50%);
  cursor: ns-resize;
}
.h-n {
  top: 0;
}
.h-s {
  top: 100%;
}
.h-w,
.h-e {
  top: 50%;
  width: 30px;
  height: max(30px, calc(100% - 76px));
  transform: translate(-50%, -50%);
  cursor: ew-resize;
}
.h-w {
  left: 0;
}
.h-e {
  left: 100%;
}
.h-n i,
.h-s i {
  left: 50%;
  top: 50%;
  width: 30px;
  height: 4px;
  border-radius: 2px;
  transform: translate(-50%, -50%);
}
.h-w i,
.h-e i {
  left: 50%;
  top: 50%;
  width: 4px;
  height: 30px;
  border-radius: 2px;
  transform: translate(-50%, -50%);
}

.pc-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.pc-sec {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pc-sec-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: #004835;
}
.pc-sec-h b {
  font-weight: 600;
  color: #475569;
  font-variant-numeric: tabular-nums;
}
.pc-range {
  width: 100%;
  accent-color: #1fa89a;
  height: 28px;
}
.pc-tools {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.pc-tools button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 52px;
  padding: 6px 2px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #004835;
  font-size: 18px;
  -webkit-tap-highlight-color: transparent;
}
.pc-tools button em {
  font-style: normal;
  font-size: 10.5px;
  color: #475569;
  font-weight: 600;
}
.pc-tools button:hover:not(:disabled) {
  background: #eef2f7;
}
.pc-tools button.on {
  background: #e6f6f3;
  border-color: #a8dccb;
}
.pc-swap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #004835;
  font-size: 11.5px;
  font-weight: 600;
}
.pc-ratios {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.pc-r {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 58px;
  padding: 6px 2px;
  border-radius: 10px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  color: #004835;
  -webkit-tap-highlight-color: transparent;
}
.pc-r em {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 600;
  color: #475569;
  text-align: center;
  line-height: 1.15;
}
.pc-r:hover:not(:disabled) {
  background: #eef2f7;
}
.pc-r.on {
  border-color: #a8dccb;
  background: #e6f6f3;
}
.pc-r.on em {
  color: #004835;
}
.pc-rs {
  display: block;
  border: 2px solid #64748b;
  border-radius: 3px;
  box-sizing: border-box;
}
.pc-r.on .pc-rs {
  border-color: #1fa89a;
}
.pc-tip {
  margin: 0;
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.4;
}
.pc-err {
  margin: 0;
  font-size: 12px;
  color: #dc2626;
}
button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.pc-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}
.pc-sp {
  flex: 1;
}
.pc-reset {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 12px;
  border-radius: 10px;
  background: transparent;
  color: #475569;
  font-weight: 600;
  font-size: 13.5px;
}
.pc-cancel {
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  background: #e2e8f0;
  color: #004835;
  font-weight: 600;
  font-size: 14px;
}
.pc-ok {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 20px;
  border-radius: 10px;
  background: #00664b;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
}
.pc-spin {
  animation: pc-spin 1s linear infinite;
}
@keyframes pc-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (min-width: 760px) {
  .pc {
    flex-direction: row;
    gap: 16px;
  }
  .pc-stage {
    flex: 1 1 auto;
    height: clamp(320px, 64dvh, 580px);
    min-width: 0;
  }
  .pc-panel {
    flex: 0 0 300px;
    max-height: clamp(320px, 64dvh, 580px);
    overflow-y: auto;
    padding-right: 4px;
  }
}
</style>

<style>
/* Jendela crop selalu lebar & di tengah: tidak ikut aturan "panel menempel di kiri" milik editor */
@media (min-width: 768px) {
  html body [role="dialog"][role="dialog"].pc-dialog[data-state][data-state] {
    position: fixed !important;
    left: 50% !important;
    right: auto !important;
    top: 50% !important;
    bottom: auto !important;
    translate: -50% -50% !important;
    transform: none !important;
    margin: 0 !important;
    width: min(980px, calc(100vw - 48px)) !important;
    max-width: min(980px, calc(100vw - 48px)) !important;
    height: auto !important;
    max-height: calc(100dvh - 32px) !important;
    border-radius: 16px !important;
    box-shadow: 0 24px 70px rgba(15, 23, 42, 0.35) !important;
    z-index: 100021 !important;
    animation: none !important;
  }
  html body div.fixed.inset-0[data-state][data-state][class*="z-[100020]"]:has(~ .pc-dialog) {
    background: rgba(15, 23, 42, 0.55) !important;
  }
}
</style>
