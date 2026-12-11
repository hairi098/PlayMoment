<script setup>
// components/themes/PageGiftCard.vue
// Kartu gift bergaya kartu bank premium (chip emas, logo, nomor rekening, atas nama).
// Semua teks & logo bisa diedit lewat modal editor. Tamu bisa menyalin nomor rekening dengan satu ketukan.
import { computed, ref, onBeforeUnmount } from "vue";
import { safeUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false }
});

// text = warna teks, bg = latar kartu, tag = warna label "Salin"
const STYLES = {
  silver: { text: "#1f2937", bg: "linear-gradient(135deg,#ffffff 0%,#eceef1 30%,#c9ced4 62%,#f5f6f7 100%)", tag: "#475569" },
  gold: { text: "#3b2a0a", bg: "linear-gradient(135deg,#f8ebbd 0%,#dcb860 32%,#f4de9f 62%,#b8903d 100%)", tag: "#5b4210" },
  dark: { text: "#f8fafc", bg: "linear-gradient(135deg,#334155 0%,#1e293b 45%,#0b1220 100%)", tag: "#cbd5e1" },
  rose: { text: "#4a1d2a", bg: "linear-gradient(135deg,#fde4ea 0%,#efb0bf 40%,#f9d3dc 70%,#e29bad 100%)", tag: "#7a2f45" }
};
const st = computed(() => STYLES[props.el.style] || STYLES.silver);

const cardStyle = computed(() => ({ background: st.value.bg, color: st.value.text }));
const logo = computed(() => safeUrl(props.el.logo));

const copied = ref(false);
let t = null;
async function copy() {
  if (props.editable) return;
  const text = String(props.el.number ?? "").replace(/\s+/g, "");
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // cadangan untuk browser yang menolak Clipboard API
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch { /* abaikan */ }
    ta.remove();
  }
  copied.value = true;
  clearTimeout(t);
  t = setTimeout(() => { copied.value = false; }, 1800);
}
onBeforeUnmount(() => clearTimeout(t));
</script>

<template>
  <div class="gc-card" :class="{ editable }" :style="cardStyle">
    <div class="gc-shine" aria-hidden="true" />
    <div class="gc-bank">{{ el.bank }}</div>
    <div class="gc-top">
      <span class="gc-chip" aria-hidden="true"><i /><i /><i /><i /></span>
      <span class="gc-logo">
        <img v-if="logo" :src="logo" alt="" draggable="false" @error="$event.target.style.display = 'none'" />
        <b v-else>{{ el.bank }}</b>
      </span>
    </div>
    <div class="gc-number">{{ el.number }}</div>
    <div class="gc-foot">
      <span class="gc-holder">{{ el.holder }}</span>
      <button v-if="el.showCopy !== false && !editable" type="button" class="gc-copy" :style="{ color: st.tag, borderColor: st.tag }" @click.stop="copy">
        {{ copied ? "Tersalin ✓" : "Salin" }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.gc-card { position: relative; overflow: hidden; width: 100%; box-sizing: border-box; border-radius: 18px; padding: 14px 16px 14px; text-align: left; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.5); font-family: 'Work Sans', sans-serif; }
.gc-card.editable { pointer-events: none; }
.gc-shine { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.45) 46%, rgba(255, 255, 255, 0) 60%); }
.gc-bank { position: relative; font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; font-family: 'Courier New', ui-monospace, monospace; }
.gc-top { position: relative; display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
.gc-chip { position: relative; width: 46px; height: 34px; border-radius: 7px; background: linear-gradient(135deg, #f1d98a 0%, #c9993a 45%, #f4df9a 70%, #b98a2c 100%); box-shadow: inset 0 0 0 1px rgba(120, 80, 10, 0.45); display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 0; overflow: hidden; }
.gc-chip i { border: 0 solid rgba(120, 80, 10, 0.4); border-width: 0 1px 1px 0; }
.gc-chip i:nth-child(2n) { border-right-width: 0; }
.gc-chip i:nth-child(n + 3) { border-bottom-width: 0; }
.gc-logo { display: flex; align-items: center; justify-content: center; min-width: 72px; max-width: 46%; height: 42px; padding: 4px 10px; box-sizing: border-box; border-radius: 8px; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2); }
.gc-logo img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.gc-logo b { font-size: 13px; color: #1f2937; text-align: center; line-height: 1.1; word-break: break-word; }
.gc-number { position: relative; margin-top: 12px; font-size: 18px; font-weight: 700; letter-spacing: 0.04em; word-break: break-all; }
.gc-foot { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; }
.gc-holder { font-size: 12px; font-family: 'Courier New', ui-monospace, monospace; min-width: 0; word-break: break-word; }
.gc-copy { flex-shrink: 0; font: 600 11px 'Work Sans', sans-serif; background: rgba(255, 255, 255, 0.55); border: 1px solid; border-radius: 999px; padding: 4px 11px; cursor: pointer; }
</style>
