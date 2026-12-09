<script setup>
// components/editor/TextEffectModal.vue
// Modal "Efek" teks (ala Canva): 9 efek (Lepas, Bersinar, Echo, Kerangka, Latar belakang, Splice, Berongga, Neon, Glitch) + "Bentuk" (lengkung).
// Mengubah objek `el` (draft modal edit) secara LIVE; X / klik luar = kembalikan seperti saat dibuka, "Selesai" = simpan.
import { ref, reactive, computed, watch } from "vue";
import ColorField from "~/components/editor/ColorField.vue";
import CurvedText from "~/components/themes/CurvedText.vue";
import { FX_LIST, FX_PARAMS, FX_KEYS, fxMeta, fxDefaults, fxStyle, isCurved } from "~/utils/text-fx";

const open = defineModel("open", { type: Boolean, default: false });
// `el` = draft milik modal edit (reactive): text, font, size, color, bold, italic, align + kunci efek (fx, fxI, …, curve)
const props = defineProps({ el: { type: Object, required: true } });

let snap = null;
let saved = false;
watch(open, (v) => {
  if (v) { snap = Object.fromEntries(FX_KEYS.map((k) => [k, props.el[k]])); saved = false; return; }
  if (!saved && snap) Object.assign(props.el, snap); // ditutup tanpa "Selesai" → batal
});

const meta = computed(() => fxMeta(props.el.fx));
const ptype = computed(() => (meta.value?.params || []).map((k) => ({ k, ...FX_PARAMS[k] })));
const num = (p) => {
  const v = props.el[p.f];
  return Number.isFinite(Number(v)) && v !== "" && v != null ? Number(v) : (meta.value?.def?.[p.f] ?? p.def);
};
const setP = (p, v) => { props.el[p.f] = Number(v); };
const colorDefault = computed(() => (meta.value?.col === "text" ? props.el.color || "#000000" : meta.value?.col || "#000000"));

function pick(key) {
  if (props.el.fx === key) { props.el.fx = ""; return; } // ketuk lagi = lepas efek
  Object.assign(props.el, { fx: key, ...fxDefaults(key) });
}
function pickShape(curved) {
  props.el.curve = curved ? (isCurved(props.el) ? props.el.curve : 50) : 0;
}
function reset() { Object.assign(props.el, { fx: "", curve: 0 }); }
function done() { saved = true; open.value = false; }

// ── preview ──
const lum = computed(() => {
  const t = String(props.el.color || "").replace("#", "");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(t)) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
});
const stageBg = computed(() => (lum.value > 0.7 || props.el.fx === "neon" ? "#1e293b" : "#f8fafc"));
const pvEl = computed(() => ({ ...props.el, size: Math.min(Number(props.el.size) || 16, 36) }));
const pvText = computed(() => String(props.el.text || "").trim() || "Contoh teks");
const pvStyle = computed(() => ({
  fontFamily: props.el.font || undefined, fontSize: pvEl.value.size + "px", color: props.el.color || "#000",
  fontWeight: props.el.bold ? 700 : 400, fontStyle: props.el.italic ? "italic" : "normal", textAlign: props.el.align || "center",
  whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.25, ...fxStyle(props.el)
}));

// kartu "Ag" memakai warna ungu tetap seperti contoh Canva, bukan warna teks pengguna
const cardStyle = (key) => ({ fontWeight: 700, color: "#7c3aed", ...fxStyle({ fx: key, color: "#7c3aed", align: "center" }) });
const bentukStyle = { fontWeight: 700, color: "#7c3aed" };
</script>

<template>
  <UModal
    v-model:open="open"
    title="Efek"
    :ui="{
      overlay: '!z-[100030]',
      content: '!z-[100031] w-[calc(100vw-32px)] max-w-[420px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      title: '!text-[#1a2e45] dark:!text-[#1a2e45]'
    }"
  >
    <template #body>
      <div class="fx">
        <div class="fx-stage" :style="{ background: stageBg }">
          <CurvedText v-if="isCurved(el)" :el="pvEl" :text="pvText" />
          <div v-else :style="pvStyle">{{ pvText }}</div>
        </div>

        <div class="fx-scroll">
          <div class="fx-h">Efek</div>
          <div class="fx-grid">
            <button v-for="f in FX_LIST" :key="f.key" type="button" class="fx-card" :class="{ on: el.fx === f.key }" :aria-pressed="el.fx === f.key" @click="pick(f.key)">
              <span class="fx-ag"><span :style="cardStyle(f.key)">Ag</span></span>
              <span class="fx-lbl">{{ f.label }}</span>
            </button>
          </div>

          <div v-if="meta" class="fx-ctl">
            <label v-for="p in ptype" :key="p.k" class="fx-sl">
              <span class="fx-sl-l">{{ p.label }}</span>
              <input type="range" :min="p.min" :max="p.max" :value="num(p)" @input="setP(p, $event.target.value)" />
              <span class="fx-sl-v">{{ num(p) }}{{ p.unit || "" }}</span>
            </label>
            <div v-if="meta.col" class="fx-sl">
              <span class="fx-sl-l">Warna efek</span>
              <ColorField v-model="el.fxCol" :default-value="colorDefault" title="Warna efek" />
            </div>
          </div>

          <div class="fx-h">Bentuk</div>
          <div class="fx-grid">
            <button type="button" class="fx-card" :class="{ on: !isCurved(el) }" @click="pickShape(false)">
              <span class="fx-ag"><span :style="{ ...bentukStyle, fontSize: '22px', letterSpacing: '1px' }">ABCD</span></span>
              <span class="fx-lbl">Tidak ada</span>
            </button>
            <button type="button" class="fx-card" :class="{ on: isCurved(el) }" @click="pickShape(true)">
              <svg viewBox="0 0 100 44" width="84" height="38" class="fx-svg" aria-hidden="true">
                <path id="fx-arc" d="M 8 38 A 70 70 0 0 1 92 38" fill="none" />
                <text style="font: 700 20px sans-serif; fill: #7c3aed; letter-spacing: 1px"><textPath href="#fx-arc" startOffset="50%" text-anchor="middle">ABCD</textPath></text>
              </svg>
              <span class="fx-lbl">Lengkung</span>
            </button>
          </div>
          <label v-if="isCurved(el)" class="fx-sl fx-ctl">
            <span class="fx-sl-l">Lengkungan</span>
            <input type="range" min="-100" max="100" :value="el.curve" @input="el.curve = Number($event.target.value) || 0" />
            <span class="fx-sl-v">{{ el.curve }}</span>
          </label>
          <p v-if="isCurved(el) && el.fx === 'bg'" class="fx-hint">Efek “Latar belakang” tidak tampil pada teks lengkung.</p>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="fx-foot">
        <button type="button" class="fx-reset" @click="reset">Hapus Efek</button>
        <button type="button" class="fx-save" @click="done">Selesai</button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.fx { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fx-stage { border-radius: 12px; border: 1px solid #e2e8f0; padding: 18px 14px; min-height: 84px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.fx-stage > div { width: 100%; }
.fx-scroll { display: flex; flex-direction: column; gap: 10px; max-height: 46dvh; overflow-y: auto; overscroll-behavior: contain; padding: 2px; }
.fx-h { font-size: 15px; font-weight: 700; color: #1a2e45; margin-top: 2px; }
.fx-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 8px; }
.fx-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; border: 0; background: transparent; cursor: pointer; min-width: 0; }
.fx-ag, .fx-svg { display: flex; align-items: center; justify-content: center; width: 100%; aspect-ratio: 1; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; font-size: 34px; line-height: 1; overflow: hidden; }
.fx-svg { padding: 6px; }
.fx-card:hover .fx-ag, .fx-card:hover .fx-svg { border-color: #94a3b8; }
.fx-card.on .fx-ag, .fx-card.on .fx-svg { border-color: #475569; box-shadow: 0 0 0 2px rgba(71, 85, 105, .35); }
.fx-lbl { font-size: 12px; color: #1a2e45; text-align: center; line-height: 1.2; }
.fx-ctl { display: flex; flex-direction: column; gap: 10px; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.fx-sl { display: grid; grid-template-columns: 84px 1fr 42px; align-items: center; gap: 8px; font-size: 12.5px; color: #475569; }
.fx-sl-l { font-weight: 600; }
.fx-sl-v { text-align: right; font: 600 12px/1 ui-monospace, monospace; color: #1a2e45; }
.fx-sl input[type="range"] { width: 100%; accent-color: #0d9488; }
.fx-hint { margin: 0; font-size: 12px; color: #b45309; }
.fx-foot { display: flex; justify-content: flex-end; gap: 8px; width: 100%; }
.fx-reset { border: 0; background: #d1d5db; color: #1f2937; border-radius: 8px; padding: 10px 14px; font-size: 13px; font-weight: 600; cursor: pointer; }
.fx-save { border: 0; background: #0d9488; color: #fff; border-radius: 8px; padding: 10px 18px; font-size: 13px; font-weight: 700; cursor: pointer; }
.fx-save:hover { background: #0f766e; }
</style>
