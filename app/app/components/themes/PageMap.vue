<script setup>
// components/themes/PageMap.vue
// Peta lokasi untuk tema tipe "page": peta Google langsung tampil (embed, tanpa API key).
// Pin mengikuti titik koordinat (el.lat/el.lng) kalau diisi, kalau tidak peta mencari dari alamat.
// Di editor (editable) klik diteruskan ke pembungkus → buka pengaturan lokasi.
// Di tampilan tamu, peta "dikunci" dulu supaya geser halaman tidak tersangkut di peta; ketuk peta untuk mengaktifkannya.
import { computed, ref } from "vue";
import { mapEmbedUrl, mapOpenUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false },
  thumb: { type: Boolean, default: false } // true = gambar peta tiruan (dipakai di thumbnail pemilih layout, tanpa memuat iframe)
});

const src = computed(() => mapEmbedUrl(props.el));
const href = computed(() => mapOpenUrl(props.el));
const height = computed(() => Math.min(420, Math.max(120, Number(props.el.h) || 230)));
const live = computed(() => !!src.value && !props.thumb);

const unlocked = ref(false);
const rootStyle = computed(() => ({ fontFamily: props.el.font, color: props.el.color || "#4a3a3a" }));
const btnStyle = computed(() => ({
  background: props.el.bg || "#b76b78", fontFamily: props.el.linkFont || props.el.font,
  fontSize: (Number(props.el.linkSize) || 13.5) + "px", color: props.el.linkColor || "#fff",
  fontWeight: props.el.linkBold ? 700 : 600, fontStyle: props.el.linkItalic ? "italic" : "normal"
}));
// gaya teks nama tempat & alamat (diatur lewat editor teks: capFont, capSize, capColor, capBold, capItalic, capAlign)
const capSize = computed(() => Math.min(60, Math.max(8, Number(props.el.capSize) || 15)));
const capStyle = computed(() => ({
  fontFamily: props.el.capFont || undefined, color: props.el.capColor || undefined,
  textAlign: props.el.capAlign || "center", fontStyle: props.el.capItalic ? "italic" : "normal"
}));
const nameStyle = computed(() => ({ fontSize: capSize.value + "px", fontWeight: props.el.capBold ? 700 : 600 }));
const addrStyle = computed(() => ({ fontSize: Math.round(capSize.value * 0.83 * 10) / 10 + "px", fontWeight: props.el.capBold ? 700 : 400 }));
</script>

<template>
  <div class="pm-root" :class="{ editable }" :style="rootStyle">
    <div class="pm-frame" :style="{ height: height + 'px' }">
      <iframe
        v-if="live"
        class="pm-iframe"
        :src="src"
        title="Peta lokasi acara"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen
      />
      <div v-else class="pm-fake" :class="{ empty: !src && !thumb }">
        <svg v-if="src || thumb" class="pm-fake-svg" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="300" height="200" fill="#e9eef0" />
          <path d="M-10 150 L120 90 L310 130" stroke="#fff" stroke-width="12" fill="none" />
          <path d="M70 -10 L110 210" stroke="#fff" stroke-width="9" fill="none" />
          <path d="M200 -10 L240 210" stroke="#fff" stroke-width="7" fill="none" />
          <rect x="130" y="20" width="60" height="40" rx="6" fill="#cfe3cf" />
          <path d="M150 62c0-11 8-18 16-18s16 7 16 18c0 12-16 28-16 28s-16-16-16-28z" fill="#d1495b" transform="translate(-16 12)" />
          <circle cx="150" cy="86" r="5" fill="#fff" />
        </svg>
        <span v-if="!src && !thumb" class="pm-empty">Isi alamat atau titik lokasi untuk menampilkan peta</span>
      </div>
      <!-- kunci sentuhan di tampilan tamu: ketuk sekali untuk menggeser/zoom peta -->
      <button
        v-if="live && !editable && !unlocked"
        type="button"
        class="pm-shield"
        aria-label="Aktifkan peta"
        @click="unlocked = true"
      >
        <span class="pm-shield-tip">Ketuk untuk menggeser peta</span>
      </button>
    </div>

    <!-- Tombol "Atur Lokasi" tepat di bawah peta (khusus editor) -->
    <div v-if="editable && !thumb" class="pm-set" data-part="loc">Atur Lokasi</div>

    <!-- Nama tempat & alamat: diedit lewat editor teks sendiri (data-part="cap") -->
    <div v-if="el.caption !== false && (el.name || el.address || (editable && !thumb))" class="pm-cap" data-part="cap" :style="capStyle">
      <template v-if="el.name || el.address">
        <div v-if="el.name" class="pm-name" :style="nameStyle">{{ el.name }}</div>
        <div v-if="el.address" class="pm-addr" :style="addrStyle">{{ el.address }}</div>
      </template>
      <div v-else class="pm-addr">Ketuk untuk isi nama tempat &amp; alamat</div>
    </div>

    <!-- Tombol petunjuk arah: diedit lewat editor teks sendiri (data-part="btn") -->
    <a
      v-if="el.link !== false && href && !editable && !thumb"
      class="pm-link"
      :href="href"
      target="_blank"
      rel="noopener noreferrer"
      :style="btnStyle"
    >{{ el.linkLabel || "Petunjuk Arah" }}</a>
    <span v-else-if="el.link !== false && (editable || thumb)" class="pm-link" data-part="btn" :style="btnStyle">{{ el.linkLabel || "Petunjuk Arah" }}</span>
  </div>
</template>

<style scoped>
.pm-root { width: 100%; text-align: center; }
.pm-root.editable { pointer-events: none; }
.pm-root.editable .pm-set, .pm-root.editable .pm-cap, .pm-root.editable .pm-link { pointer-events: auto; cursor: pointer; }
.pm-root.editable .pm-cap { outline: 1.5px dashed transparent; outline-offset: 3px; border-radius: 6px; }
.pm-root.editable .pm-cap:hover { outline-color: #ff5a00; }
.pm-frame { position: relative; width: 100%; border-radius: 14px; overflow: hidden; background: #e9eef0; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12); }
.pm-iframe { width: 100%; height: 100%; border: 0; display: block; }
.pm-fake { width: 100%; height: 100%; position: relative; }
.pm-fake.empty { display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(45deg, #eef1f3, #eef1f3 10px, #e6eaed 10px, #e6eaed 20px); }
.pm-fake-svg { width: 100%; height: 100%; display: block; }
.pm-empty { font: 600 12.5px sans-serif; color: rgba(0, 0, 0, 0.5); padding: 0 18px; }
.pm-shield { position: absolute; inset: 0; width: 100%; border: 0; padding: 0; background: transparent; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; }
.pm-shield-tip { margin-bottom: 8px; font: 600 11px sans-serif; color: #fff; background: rgba(0, 0, 0, 0.55); border-radius: 999px; padding: 4px 10px; }
.pm-cap { margin-top: 10px; line-height: 1.45; }
.pm-name { font-size: 15px; font-weight: 700; }
.pm-addr { font-size: 12.5px; opacity: 0.9; white-space: pre-wrap; word-break: break-word; }
.pm-link { display: inline-block; margin-top: 12px; padding: 9px 24px; border-radius: 999px; color: #fff; font-size: 13.5px; font-weight: 600; text-decoration: none; }
.pm-set { margin: 10px 0 0; text-align: center; font: 600 12px sans-serif; color: #fff; background: #ff5a00; border-radius: 7px; padding: 9px 12px; }
</style>
