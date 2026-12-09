<script setup>
// components/themes/PageBgSlides.vue
// Latar berupa slideshow foto otomatis + overlay gelap/terang. Dipakai PageStage (editor & tampilan tamu).
// Animasi: fade (memudar), slide-left (geser kiri), slide-up (geser atas), zoom, kenburns (zoom pelan).
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
import { safeUrl } from "~/utils/page-defaults";

const props = defineProps({
  slides: { type: Array, default: () => [] },
  fx: { type: String, default: "fade" },
  seconds: { type: Number, default: 5 },
  active: { type: Boolean, default: true }
});

const FX = ["fade", "slide-left", "slide-up", "zoom", "kenburns"];
const list = computed(() => (props.slides || []).map(safeUrl).filter(Boolean));
const fxName = computed(() => (FX.includes(props.fx) ? props.fx : "fade"));
const sec = computed(() => Math.min(10, Math.max(2, Number(props.seconds) || 5)));

const cur = ref(0);
const prev = ref(-1);
let timer = null;

function stop() { clearInterval(timer); timer = null; }
function start() {
  stop();
  if (!props.active || list.value.length < 2) return;
  timer = setInterval(() => {
    prev.value = cur.value;
    cur.value = (cur.value + 1) % list.value.length;
  }, sec.value * 1000);
}
const bgOf = (u) => ({ backgroundImage: `url("${u}")` });
function stateOf(i) { return i === cur.value ? "cur" : i === prev.value ? "prev" : "wait"; }

watch(() => [list.value.length, sec.value, props.active], () => {
  if (cur.value >= list.value.length) { cur.value = 0; prev.value = -1; }
  start();
});
onMounted(start);
onBeforeUnmount(stop);
</script>

<template>
  <div class="pbs" :class="`fx-${fxName}`" :style="{ '--pbs-sec': sec + 's' }" aria-hidden="true">
    <div v-for="(u, i) in list" :key="u + i" class="pbs-slide" :class="stateOf(i)" :style="bgOf(u)" />
  </div>
</template>

<style scoped>
.pbs { position: absolute; inset: 0; overflow: hidden; z-index: 0; pointer-events: none; }
.pbs-slide { position: absolute; inset: 0; background-size: cover; background-position: center; will-change: opacity, transform; }
.pbs-slide.cur { z-index: 2; }
.pbs-slide.prev { z-index: 1; }
.pbs-slide.wait { z-index: 0; transition: none !important; }

/* memudar */
.fx-fade .pbs-slide { transition: opacity 1.4s ease; }
.fx-fade .pbs-slide.wait { opacity: 0; }

/* geser kiri */
.fx-slide-left .pbs-slide { transition: transform .9s cubic-bezier(.65, 0, .35, 1); }
.fx-slide-left .pbs-slide.wait { transform: translateX(100%); }
.fx-slide-left .pbs-slide.prev { transform: translateX(-100%); }

/* geser atas */
.fx-slide-up .pbs-slide { transition: transform .9s cubic-bezier(.65, 0, .35, 1); }
.fx-slide-up .pbs-slide.wait { transform: translateY(100%); }
.fx-slide-up .pbs-slide.prev { transform: translateY(-100%); }

/* zoom masuk */
.fx-zoom .pbs-slide { transition: opacity 1.2s ease, transform 1.4s ease; }
.fx-zoom .pbs-slide.wait { opacity: 0; transform: scale(1.25); }

/* ken burns: memudar + zoom pelan selama foto tampil */
.fx-kenburns .pbs-slide { transition: opacity 1.4s ease; }
.fx-kenburns .pbs-slide.wait { opacity: 0; }
.fx-kenburns .pbs-slide.cur, .fx-kenburns .pbs-slide.prev { animation: pbs-kb calc(var(--pbs-sec) + 2s) linear forwards; }
@keyframes pbs-kb { from { transform: scale(1); } to { transform: scale(1.14); } }

@media (prefers-reduced-motion: reduce) {
  .pbs-slide { transition: opacity .4s ease !important; animation: none !important; transform: none !important; }
  .pbs-slide.wait { opacity: 0; }
}
</style>
