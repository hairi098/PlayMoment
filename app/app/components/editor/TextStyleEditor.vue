<script setup>
// components/editor/TextStyleEditor.vue
// Editor teks LENGKAP untuk elemen bawaan Tema 1 (cover, judul galeri, dst) — memakai modal yang SAMA dengan "Tambah Halaman":
// isi teks, font, ukuran, warna, bold, italic, rata, jarak atas, dan animasi masuk (animate.css).
// Teks disimpan lewat callback `commit` milik pemanggil; gaya & animasi disimpan di store.sectionContents.elStyles[spec]
// (hanya properti yang diubah) dan dipasang ke elemen oleh Tema1 (applyStyle) — berlaku juga di preview & undangan tamu.
import { ref, reactive, watch, nextTick } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import PageElementEditModal from "~/components/editor/PageElementEditModal.vue";
import { FX_KEYS, cssColorToHex, textColorOf } from "~/utils/text-fx";

const store = useUndanganStore();
const modal = ref(null);
const page = reactive({ elements: [] });
const ID = "txt";
let cur = null; // { spec, text, init, commit, remove }
let armed = false;

const STYLE_KEYS = ["bg", "font", "size", "color", "bold", "italic", "align", "mt", "anim", "delay", "dur", ...FX_KEYS]; // + efek teks & lengkung

// warna bawaan elemen → hex (aman untuk oklch/color-mix/dll, tidak lagi jatuh ke hitam)
const toHex = (c) => cssColorToHex(c, "#000000");

// Nilai awal = tampilan elemen saat ini (computed style), ditimpa gaya tersimpan kalau ada
function initialStyle(dom, saved, host) {
  const cs = dom ? getComputedStyle(dom) : null;
  const align = cs?.textAlign === "end" || cs?.textAlign === "right" ? "right" : cs?.textAlign === "center" ? "center" : "left";
  const base = {
    font: cs?.fontFamily || "",
    size: cs ? Math.round(parseFloat(cs.fontSize) || 16) : 16,
    color: dom ? textColorOf(dom) : "#000000",
    bold: cs ? (parseInt(cs.fontWeight, 10) || 400) >= 600 : false,
    italic: cs?.fontStyle === "italic",
    align,
    mt: 0, anim: "", delay: 0, dur: 1.4,
    ...(host ? { bg: cssColorToHex(getComputedStyle(host).backgroundColor, "#96483e") } : {}),
    fx: "", fxI: 50, fxOff: 50, fxDir: 45, fxBlur: 50, fxTh: 50, fxR: 50, fxSp: 50, fxCol: "", curve: 0
  };
  return { ...base, ...(saved || {}) };
}

function open(payload) {
  const saved = (store.sectionContents?.elStyles || {})[payload.spec];
  const st = initialStyle(payload.dom, saved, payload.host);
  armed = false;
  cur = { spec: payload.spec, text: payload.value ?? "", init: { ...st }, base: { ...st }, savedKeys: new Set(Object.keys(saved || {})), commit: payload.commit, remove: payload.remove };
  page.elements = [{ id: ID, type: "text", text: cur.text, isBtn: !!payload.host, ...st }];
  nextTick(() => {
    armed = true;
    modal.value?.openEdit(ID);
  });
}

watch(() => page.elements, () => {
  if (!armed || !cur) return;
  const el = page.elements.find((e) => e.id === ID);
  if (!el) { // tombol "Delete Element" → elemen disembunyikan (bisa dikembalikan lewat tombol "Dihapus")
    cur.remove?.();
    cur = null;
    return;
  }
  if (el.text !== cur.text) { cur.commit?.(el.text); cur.text = el.text; }
  const diff = {};
  STYLE_KEYS.forEach((k) => { if (el[k] !== cur.init[k] && el[k] !== undefined) diff[k] = el[k]; });
  if (Object.keys(diff).length) {
    const sc = store.sectionContents;
    if (!sc.elStyles) sc.elStyles = {};
    const entry = { ...(sc.elStyles[cur.spec] || {}) };
    Object.entries(diff).forEach(([k, v]) => {
      if (v === cur.base[k] && !cur.savedKeys.has(k)) delete entry[k]; // kembali ke tampilan bawaan (mis. batal edit) → tidak perlu disimpan
      else entry[k] = v;
    });
    if (Object.keys(entry).length) sc.elStyles[cur.spec] = entry; else delete sc.elStyles[cur.spec];
    STYLE_KEYS.forEach((k) => { if (k in diff) cur.init[k] = diff[k]; });
  }
}, { deep: true });

defineExpose({ open });
</script>

<template>
  <PageElementEditModal ref="modal" :page="page" designer />
</template>
