<script setup>
import { useSideWindow } from "~/utils/side-window";
// components/editor/TextEffectModal.vue
// Jendela "Efek teks" bergaya brand sendiri: tanpa preview (hasilnya langsung terlihat di canvas), setiap ketukan langsung diterapkan.
import { computed, watch } from "vue";
import ColorField from "~/components/editor/ColorField.vue";
import {
  FX_LIST,
  FX_PARAMS,
  FX_KEYS,
  fxMeta,
  fxDefaults,
  fxStyle,
  isCurved,
} from "~/utils/text-fx";
import { loadFont } from "~/utils/page-fonts";

const open = defineModel("open", { type: Boolean, default: false });
const windowEvents = useSideWindow(open);
// `el` = draft milik modal edit (reactive): text, font, size, color, bold, italic, align + kunci efek (fx, fxI, …, curve)
const props = defineProps({ el: { type: Object, required: true } });

watch(open, (v) => v && loadFont("Playfair Display"), { immediate: true });

const meta = computed(() => fxMeta(props.el.fx));
const ptype = computed(() =>
  (meta.value?.params || []).map((k) => ({ k, ...FX_PARAMS[k] })),
);
const num = (p) => {
  const v = props.el[p.f];
  return Number.isFinite(Number(v)) && v !== "" && v != null
    ? Number(v)
    : (meta.value?.def?.[p.f] ?? p.def);
};
const setP = (p, v) => {
  props.el[p.f] = Number(v);
};
const colorDefault = computed(() =>
  meta.value?.col === "text"
    ? props.el.color || "#000000"
    : meta.value?.col || "#000000",
);

function pick(key) {
  if (!key || props.el.fx === key) {
    props.el.fx = "";
    return;
  } // "Polos" atau ketuk lagi = lepas efek
  Object.assign(props.el, { fx: key, ...fxDefaults(key) });
}
function pickShape(curved) {
  props.el.curve = curved ? (isCurved(props.el) ? props.el.curve : 50) : 0;
}

// contoh di kartu memakai "Aa" dengan hijau brand, bukan warna teks pengguna
const tiles = [{ key: "", label: "Polos" }, ...FX_LIST];
const cardStyle = (key) => ({
  color: "#004835",
  ...(key ? fxStyle({ fx: key, color: "#004835", align: "center" }) : {}),
});
</script>

<template>
  <UModal
    v-model:open="open"
    :modal="false"
    :content="windowEvents"
    title="Efek teks"
    :ui="{
      overlay: '!z-[100030] efb-side-ov',
      content:
        'efb-side-modal !z-[100031] w-[calc(100vw-32px)] max-w-[420px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      title: '!text-sm !leading-8 !font-bold !text-[#004835] dark:!text-[#004835]',
      header: '!min-h-0 !py-3 !px-4',
      close: '!top-3 !end-2.5',
    }"
  >
    <template #body>
      <div class="fx">
        <div class="fx-h">Gaya</div>
        <div class="fx-grid">
          <button
            v-for="f in tiles"
            :key="f.key || 'polos'"
            type="button"
            class="fx-card"
            :class="{ on: (el.fx || '') === f.key }"
            :aria-pressed="(el.fx || '') === f.key"
            @click="pick(f.key)"
          >
            <span class="fx-ag"><span :style="cardStyle(f.key)">Aa</span></span>
            <span class="fx-lbl">{{ f.label }}</span>
          </button>
        </div>

        <div v-if="meta" class="fx-ctl">
          <label v-for="p in ptype" :key="p.k" class="fx-sl">
            <span class="fx-sl-l">{{ p.label }}</span>
            <input
              type="range"
              :min="p.min"
              :max="p.max"
              :value="num(p)"
              @input="setP(p, $event.target.value)"
            />
            <span class="fx-sl-v">{{ num(p) }}{{ p.unit || "" }}</span>
          </label>
          <div v-if="meta.col" class="fx-sl">
            <span class="fx-sl-l">Warna efek</span>
            <ColorField
              v-model="el.fxCol"
              :default-value="colorDefault"
              title="Warna efek"
            />
          </div>
        </div>

        <div class="fx-h">Susunan</div>
        <div class="fx-seg">
          <button type="button" :class="{ on: !isCurved(el) }" @click="pickShape(false)">Lurus</button>
          <button type="button" :class="{ on: isCurved(el) }" @click="pickShape(true)">Lengkung</button>
        </div>
        <label v-if="isCurved(el)" class="fx-sl fx-ctl">
          <span class="fx-sl-l">Lengkungan</span>
          <input
            type="range"
            min="-100"
            max="100"
            :value="el.curve"
            @input="el.curve = Number($event.target.value) || 0"
          />
          <span class="fx-sl-v">{{ el.curve }}</span>
        </label>
        <p v-if="isCurved(el) && el.fx === 'bg'" class="fx-hint">
          Efek “Latar belakang” tidak tampil pada teks lengkung.
        </p>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.fx { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fx-h { display: flex; align-items: center; gap: 10px; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #00664b; }
.fx-h::after { content: ""; flex: 1; height: 1px; background: #a8dccb; }
.fx-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.fx-card { display: flex; flex-direction: column; min-width: 0; padding: 0; overflow: hidden; border: 1.5px solid #a8dccb; border-radius: 18px 4px 18px 4px; background: #fff; cursor: pointer; }
.fx-card:hover { border-color: #007a5a; }
.fx-ag { display: flex; align-items: center; justify-content: center; height: 62px; overflow: hidden; background: #f3faf8; font: italic 600 25px/1.3 "Playfair Display", Georgia, serif; }
.fx-lbl { padding: 6px 4px; font-size: 12px; font-weight: 600; color: #004835; }
.fx-card.on { border-color: #004835; box-shadow: 0 0 0 2px #004835; }
.fx-card.on .fx-lbl { background: #004835; color: #fff; }
.fx-seg { display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: #e6f4f1; }
.fx-seg button { flex: 1; height: 34px; border: 0; border-radius: 999px; background: transparent; font-size: 13px; font-weight: 700; color: #004835; cursor: pointer; }
.fx-seg button.on { background: #004835; color: #fff; }
.fx-ctl { display: flex; flex-direction: column; gap: 10px; padding: 10px 12px; border: 1px solid #a8dccb; border-radius: 12px; background: #f3faf8; }
.fx-sl { display: grid; grid-template-columns: 84px 1fr 42px; align-items: center; gap: 8px; font-size: 12.5px; color: #475569; }
.fx-sl-l { font-weight: 600; }
.fx-sl-v { text-align: right; font: 600 12px/1 ui-monospace, monospace; color: #004835; }
.fx-sl input[type="range"] { width: 100%; accent-color: #007a5a; }
.fx-hint { margin: 0; font-size: 12px; color: #b45309; }
</style>

<style src="./side-window.css"></style>
