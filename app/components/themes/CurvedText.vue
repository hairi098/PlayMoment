<script setup>
// components/themes/CurvedText.vue
// Teks LENGKUNG (SVG textPath). Dipakai di editor (preview) dan di undangan tamu untuk elemen yang punya `curve` ≠ 0.
// curve: -100..100 → positif = melengkung ke atas (seperti pelangi), negatif = ke bawah (seperti senyum).
// Lebar mengikuti wadah (100%), ukuran font = el.size (px), efek teks ikut lewat fxSvg().
import { ref, computed, onMounted, onBeforeUnmount, useId } from "vue";
import { fxSvg } from "~/utils/text-fx";

const props = defineProps({
  el: { type: Object, required: true }, // { text, font, size, color, bold, italic, align, fx..., curve }
  text: { type: String, default: null }, // opsional: timpa teks (mis. hasil ganti token {nama})
});
const uid = String(useId() || "ct").replace(/[^a-zA-Z0-9_-]/g, "");
const wrap = ref(null);
const W = ref(300);
let ro = null;
const measure = () => {
  const w = wrap.value?.clientWidth;
  if (w) W.value = w;
};
onMounted(() => {
  measure();
  if (typeof ResizeObserver !== "undefined" && wrap.value) {
    ro = new ResizeObserver(measure);
    ro.observe(wrap.value);
  }
});
onBeforeUnmount(() => ro?.disconnect());

const size = computed(() => Number(props.el.size) || 16);
const lines = computed(() =>
  String(props.text ?? props.el.text ?? "").split("\n"),
);
const c = computed(() =>
  Math.max(-100, Math.min(100, Number(props.el.curve) || 0)),
);
const sag = computed(() => (Math.abs(c.value) / 100) * W.value * 0.3); // tinggi lengkungan
const lh = computed(() => size.value * 1.25);
const topY = computed(() => size.value * 0.3 + size.value * 0.9);
const R = computed(() =>
  sag.value < 0.5
    ? 1e6
    : ((W.value * W.value) / 4 + sag.value ** 2) / (2 * sag.value),
);
const H = computed(
  () =>
    topY.value +
    sag.value +
    size.value * 0.35 +
    (lines.value.length - 1) * lh.value,
);
const pathD = (k) => {
  const y = (c.value > 0 ? topY.value + sag.value : topY.value) + k * lh.value;
  return `M 0 ${y.toFixed(2)} A ${R.value.toFixed(2)} ${R.value.toFixed(2)} 0 0 ${c.value > 0 ? 1 : 0} ${W.value} ${y.toFixed(2)}`;
};
const align = computed(() => props.el.align || "center");
const anchor = computed(() =>
  align.value === "left" ? "start" : align.value === "right" ? "end" : "middle",
);
const offset = computed(() =>
  align.value === "left" ? "0%" : align.value === "right" ? "100%" : "50%",
);
const svgStyle = computed(() => {
  const fx = fxSvg(props.el);
  return {
    display: "block",
    overflow: "visible",
    fontSize: size.value + "px",
    filter: fx.filter,
  };
});
const textStyle = computed(() => {
  const fx = fxSvg(props.el);
  return {
    fontFamily: props.el.font || undefined,
    fontWeight: props.el.bold ? 700 : 400,
    fontStyle: props.el.italic ? "italic" : "normal",
    fill: fx.fill,
    stroke: fx.stroke,
    strokeWidth: fx.strokeWidth,
    paintOrder: fx.paintOrder,
    strokeLinejoin: fx.strokeLinejoin,
  };
});
</script>

<template>
  <div ref="wrap" class="ct">
    <svg
      :width="W"
      :height="H"
      :viewBox="`0 0 ${W} ${H}`"
      :style="svgStyle"
      role="img"
      :aria-label="lines.join(' ')"
    >
      <defs>
        <path
          v-for="(_, k) in lines"
          :id="`${uid}-${k}`"
          :key="`p${k}`"
          :d="pathD(k)"
          fill="none"
        />
      </defs>
      <text v-for="(ln, k) in lines" :key="k" :style="textStyle">
        <textPath
          :href="`#${uid}-${k}`"
          :startOffset="offset"
          :text-anchor="anchor"
        >
          {{ ln }}
        </textPath>
      </text>
    </svg>
  </div>
</template>

<style scoped>
.ct {
  width: 100%;
  max-width: 100%;
}
</style>
