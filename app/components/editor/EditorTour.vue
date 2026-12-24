<script setup>
// components/editor/EditorTour.vue
// Tutorial interaktif ala "product tour": layar digelapkan, objek yang dijelaskan disorot, layar otomatis
// digulir ke objek tersebut, dan penjelasan muncul di dekatnya. Lanjut / Kembali / Lewati.
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
  topic: { type: Object, default: null }, // topik yang sedang diputar (null = tidak tampil)
  type: { type: String, default: "page" }, // "page" | "scroll" → menyaring langkah
});
const emit = defineEmits(["close", "done"]);

const steps = computed(() =>
  (props.topic?.steps || []).filter((s) => !s.only || s.only === props.type),
);
const idx = ref(0);
const rect = ref(null); // posisi objek sorotan (px viewport) atau null = kartu di tengah
const cardEl = ref(null);
const cardPos = ref({ top: 0, left: 0 });
let raf = 0;
let alive = false;

const step = computed(() => steps.value[idx.value] || null);
const isLast = computed(() => idx.value >= steps.value.length - 1);

const PAD = 8;
const find = (sel) => {
  if (!sel || typeof document === "undefined") return null;
  // ambil yang sedang tampil (tombol yang sama ada di topbar dan sidebar)
  const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
};

async function goTo(i) {
  idx.value = Math.max(0, Math.min(i, steps.value.length - 1));
  const s = step.value;
  if (!s) return;
  if (s.ensure) {
    window.dispatchEvent(new CustomEvent("pm-tour", { detail: s.ensure }));
    await nextTick();
    await new Promise((r) => setTimeout(r, 120));
  }
  const el = find(s.target);
  if (el)
    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "nearest",
    }); // layar langsung menuju objek
}

// Loop ringan: ikuti posisi objek selama gulir halus / resize, lalu tempatkan kartu penjelasan
function tick() {
  if (!alive) return;
  const s = step.value;
  const el = s ? find(s.target) : null;
  if (el) {
    const r = el.getBoundingClientRect();
    rect.value = {
      top: r.top - PAD,
      left: r.left - PAD,
      width: r.width + PAD * 2,
      height: r.height + PAD * 2,
    };
  } else {
    rect.value = null;
  }
  placeCard();
  raf = requestAnimationFrame(tick);
}

function placeCard() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cw = Math.min(340, vw - 24);
  const ch = cardEl.value?.offsetHeight || 190;
  if (!rect.value) {
    cardPos.value = {
      top: Math.max(12, (vh - ch) / 2),
      left: (vw - cw) / 2,
      width: cw,
    };
    return;
  }
  const r = rect.value;
  const below = vh - (r.top + r.height);
  const above = r.top;
  let top;
  if (below >= ch + 16) top = r.top + r.height + 14;
  else if (above >= ch + 16) top = r.top - ch - 14;
  else top = Math.max(12, vh - ch - 12); // objek besar: kartu menempel di bawah layar
  let left = r.left + r.width / 2 - cw / 2;
  left = Math.max(12, Math.min(left, vw - cw - 12));
  cardPos.value = { top, left, width: cw };
}

function next() {
  if (isLast.value) finish();
  else goTo(idx.value + 1);
}
function prev() {
  if (idx.value > 0) goTo(idx.value - 1);
}
function skip() {
  emit("close", { finished: false });
}
function finish() {
  emit("done");
  emit("close", { finished: true });
}
function onKey(e) {
  if (e.key === "Escape") skip();
  else if (e.key === "ArrowRight" || e.key === "Enter") next();
  else if (e.key === "ArrowLeft") prev();
}

watch(
  () => props.topic,
  (t) => {
    if (typeof window === "undefined") return;
    if (t) {
      alive = true;
      idx.value = 0;
      window.addEventListener("keydown", onKey);
      goTo(0);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    } else {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  alive = false;
  if (typeof window === "undefined") return;
  cancelAnimationFrame(raf);
  window.removeEventListener("keydown", onKey);
});

const spotStyle = computed(() =>
  rect.value
    ? {
        top: `${rect.value.top}px`,
        left: `${rect.value.left}px`,
        width: `${rect.value.width}px`,
        height: `${rect.value.height}px`,
      }
    : { top: "50%", left: "50%", width: "0px", height: "0px" },
);
const cardStyle = computed(() => ({
  top: `${cardPos.value.top}px`,
  left: `${cardPos.value.left}px`,
  width: `${cardPos.value.width || 340}px`,
}));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="topic && step"
      class="tour-root"
      role="dialog"
      aria-modal="true"
      :aria-label="`Tutorial: ${topic.title}`"
    >
      <!-- penangkap klik: halaman di belakang tidak bisa diklik saat tutorial berjalan -->
      <div class="tour-block" @click.stop />
      <div class="tour-spot" :class="{ none: !rect }" :style="spotStyle" />
      <div ref="cardEl" class="tour-card" :style="cardStyle">
        <div class="tour-top">
          <span class="tour-topic">{{ topic.title }}</span>
          <button type="button" class="tour-skip" @click="skip">Lewati</button>
        </div>
        <h3 class="tour-title">{{ step.title }}</h3>
        <p class="tour-text">{{ step.text }}</p>
        <div class="tour-foot">
          <div class="tour-dots" aria-hidden="true">
            <span
              v-for="(s, i) in steps"
              :key="i"
              :class="{ on: i === idx, done: i < idx }"
            />
          </div>
          <div class="tour-btns">
            <button
              v-if="idx > 0"
              type="button"
              class="tour-btn ghost"
              @click="prev"
            >
              Kembali
            </button>
            <button type="button" class="tour-btn" @click="next">
              {{ isLast ? "Selesai" : "Lanjut" }}
            </button>
          </div>
        </div>
        <div class="tour-count">{{ idx + 1 }} / {{ steps.length }}</div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tour-root {
  position: fixed;
  inset: 0;
  z-index: 20000;
}
.tour-block {
  position: absolute;
  inset: 0;
}
/* sorotan: lubang terang, sisanya digelapkan lewat box-shadow raksasa */
.tour-spot {
  position: fixed;
  border-radius: 14px;
  box-shadow: 0 0 0 9999px rgba(10, 18, 30, 0.68);
  outline: 2px solid rgba(255, 255, 255, 0.9);
  pointer-events: none;
  transition:
    top 0.35s cubic-bezier(0.22, 0.61, 0.36, 1),
    left 0.35s cubic-bezier(0.22, 0.61, 0.36, 1),
    width 0.35s cubic-bezier(0.22, 0.61, 0.36, 1),
    height 0.35s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.tour-spot.none {
  outline: none;
  border-radius: 0;
}
.tour-card {
  position: fixed;
  box-sizing: border-box;
  background: #fff;
  border-radius: 16px;
  padding: 14px 16px 12px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
  color: #004835;
  transition:
    top 0.35s cubic-bezier(0.22, 0.61, 0.36, 1),
    left 0.35s cubic-bezier(0.22, 0.61, 0.36, 1);
  animation: tour-pop 0.25s ease-out;
}
@keyframes tour-pop {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.tour-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.tour-topic {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #a8dccb;
}
.tour-skip {
  border: none;
  background: none;
  font-size: 12px;
  color: #64748b;
  cursor: pointer;
  padding: 2px 4px;
}
.tour-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 4px;
}
.tour-text {
  font-size: 13.5px;
  line-height: 1.55;
  color: #475569;
  margin: 0 0 12px;
}
.tour-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.tour-dots {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  max-width: 110px;
}
.tour-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #cbd5e1;
}
.tour-dots span.done {
  background: #9fd8d0;
}
.tour-dots span.on {
  background: #004835;
  width: 16px;
  border-radius: 3px;
}
.tour-btns {
  display: flex;
  gap: 8px;
}
.tour-btn {
  border: none;
  border-radius: 10px;
  background: #004835;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 16px;
  cursor: pointer;
}
.tour-btn.ghost {
  background: #eef2f6;
  color: #004835;
}
.tour-count {
  position: absolute;
  top: -9px;
  right: 14px;
  background: #004835;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 999px;
  padding: 2px 8px;
}
@media (prefers-reduced-motion: reduce) {
  .tour-spot,
  .tour-card {
    transition: none;
    animation: none;
  }
}
</style>
