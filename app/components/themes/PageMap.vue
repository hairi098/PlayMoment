<script setup>
// components/themes/PageMap.vue
// Peta lokasi untuk tema tipe "page": peta Google langsung tampil (embed, tanpa API key). HANYA petanya.
// Nama tempat/alamat = elemen Teks, tombol petunjuk arah = elemen Tombol (aksi "maps"), keduanya terpisah dan diedit seperti elemen lain.
// Pin mengikuti titik koordinat (el.lat/el.lng) kalau diisi, kalau tidak peta mencari dari alamat.
// Di editor (editable) klik diteruskan ke pembungkus → buka pengaturan peta.
// Di tampilan tamu, peta "dikunci" dulu supaya geser halaman tidak tersangkut di peta; ketuk peta untuk mengaktifkannya.
import { computed, ref } from "vue";
import { mapEmbedUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false },
  thumb: { type: Boolean, default: false }, // true = gambar peta tiruan (dipakai di thumbnail pemilih layout, tanpa memuat iframe)
});

const src = computed(() => mapEmbedUrl(props.el));
const height = computed(() =>
  Math.min(900, Math.max(60, Number(props.el.h) || 230)),
);
const live = computed(() => !!src.value && !props.thumb);
const unlocked = ref(false);
// Bentuk bingkai: kotak / membulat / lengkung / oval / lingkaran (lingkaran selalu sama lebar & tinggi)
const RADIUS = {
  rect: "14px",
  rounded: "36px",
  arch: "999px 999px 0 0",
  oval: "50%",
  circle: "50%",
};
const frameStyle = computed(() => {
  const shape = RADIUS[props.el.shape] ? props.el.shape : "rect";
  const h = height.value;
  return {
    borderRadius: RADIUS[shape],
    ...(shape === "circle"
      ? { width: `min(100%, ${h}px)`, aspectRatio: "1 / 1", margin: "0 auto" }
      : { height: h + "px" }),
  };
});
</script>

<template>
  <div class="pm-root" :class="{ editable }">
    <div class="pm-frame" :style="frameStyle">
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
        <svg
          v-if="src || thumb"
          class="pm-fake-svg"
          viewBox="0 0 300 200"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="300" height="200" fill="#e9eef0" />
          <path
            d="M-10 150 L120 90 L310 130"
            stroke="#fff"
            stroke-width="12"
            fill="none"
          />
          <path
            d="M70 -10 L110 210"
            stroke="#fff"
            stroke-width="9"
            fill="none"
          />
          <path
            d="M200 -10 L240 210"
            stroke="#fff"
            stroke-width="7"
            fill="none"
          />
          <rect x="130" y="20" width="60" height="40" rx="6" fill="#cfe3cf" />
          <path
            d="M150 62c0-11 8-18 16-18s16 7 16 18c0 12-16 28-16 28s-16-16-16-28z"
            fill="#d1495b"
            transform="translate(-16 12)"
          />
          <circle cx="150" cy="86" r="5" fill="#fff" />
        </svg>
        <span v-if="!src && !thumb" class="pm-empty"
          >Isi alamat atau titik lokasi untuk menampilkan peta</span
        >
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
  </div>
</template>

<style scoped>
.pm-root {
  width: 100%;
}
.pm-root.editable {
  pointer-events: none;
}
.pm-frame {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: #e9eef0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.pm-iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.pm-fake {
  width: 100%;
  height: 100%;
  position: relative;
}
.pm-fake.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-linear-gradient(
    45deg,
    #eef1f3,
    #eef1f3 10px,
    #e6eaed 10px,
    #e6eaed 20px
  );
}
.pm-fake-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.pm-empty {
  font: 600 12.5px sans-serif;
  color: rgba(0, 0, 0, 0.5);
  padding: 0 18px;
}
.pm-shield {
  position: absolute;
  inset: 0;
  width: 100%;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.pm-shield-tip {
  margin-bottom: 8px;
  font: 600 11px sans-serif;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  border-radius: 999px;
  padding: 4px 10px;
}
</style>
