<script setup>
// components/editor/MapPicker.vue
// Pemilih titik lokasi seperti "Edit Lokasi" di Satu Momen: peta interaktif (Leaflet) + kotak cari.
//  - ketuk peta / geser pin  → titik lokasi berubah
//  - kotak cari: nama tempat, alamat, atau koordinat ("-3.4412, 114.8302" / link Google Maps panjang)
//  - tombol "Lokasi saya": browser meminta izin lokasi ke pengguna (hanya jalan di https / localhost)
// Ramah scroll: di layar sentuh peta "terkunci" dulu (satu jari = scroll panel seperti biasa, ketuk = pasang pin).
// Tombol "Geser peta" membuka kuncinya. Di desktop, zoom roda mouse butuh Ctrl/⌘ supaya scroll panel tidak tersangkut di peta.
// Leaflet dimuat dari cdnjs saat dibutuhkan (tidak perlu npm install). Pencarian memakai Nominatim (OpenStreetMap):
// hanya dipanggil saat tombol cari / Enter ditekan (kebijakan penggunaan: tanpa autocomplete).
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { parseLatLng } from "~/utils/page-defaults";

const coords = defineModel("coords", { type: String, default: "" }); // "lat, lng" (kosong = belum ada titik)
const emit = defineEmits(["found"]); // hasil cari membawa nama/alamat tempat → induk boleh mengisi kolom alamat

const LEAFLET_VER = "1.9.4";
const LEAFLET_CSS = `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${LEAFLET_VER}/leaflet.min.css`;
const LEAFLET_JS = `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${LEAFLET_VER}/leaflet.min.js`;

let leafletPromise = null;
function loadLeaflet() {
  if (typeof window === "undefined")
    return Promise.reject(new Error("client only"));
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[data-leaflet]`)) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = LEAFLET_CSS;
      css.setAttribute("data-leaflet", "1");
      document.head.appendChild(css);
    }
    const s = document.createElement("script");
    s.src = LEAFLET_JS;
    s.async = true;
    s.onload = () =>
      window.L ? resolve(window.L) : reject(new Error("Leaflet gagal dimuat"));
    s.onerror = () => {
      leafletPromise = null;
      reject(new Error("Leaflet gagal dimuat"));
    };
    document.head.appendChild(s);
  });
  return leafletPromise;
}

const box = ref(null);
const query = ref("");
const busy = ref(false);
const msg = ref("");
const msgBad = ref(false);
const ready = ref(false);
const coarse =
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(pointer: coarse)").matches; // HP / tablet
const moveMode = ref(!coarse); // true = peta boleh digeser/dizoom bebas; di HP default false (terkunci)
const wheelTip = ref(false);
let wheelTimer = null;

let L = null;
let map = null;
let marker = null;
let selfWrite = false; // true saat perubahan coords berasal dari peta ini sendiri (supaya tidak memantul)

const fmt = (n) => Number(n).toFixed(6);
const pinHtml =
  '<svg width="34" height="46" viewBox="0 0 34 46" xmlns="http://www.w3.org/2000/svg"><path d="M17 0C7.6 0 0 7.4 0 16.6 0 29 17 46 17 46s17-17 17-29.4C34 7.4 26.4 0 17 0z" fill="#e53935"/><circle cx="17" cy="16.5" r="6.5" fill="#fff"/></svg>';

function setNote(text, bad = false) {
  msg.value = text;
  msgBad.value = bad;
}

// buka/kunci geser peta (satu jari)
function applyMoveMode() {
  if (!map) return;
  const on = moveMode.value;
  [map.dragging, map.touchZoom, map.doubleClickZoom].forEach((h) =>
    on ? h.enable() : h.disable(),
  );
}
function toggleMove() {
  moveMode.value = !moveMode.value;
  applyMoveMode();
}
watch(moveMode, applyMoveMode);
// zoom roda mouse hanya dengan Ctrl/⌘ (kalau tidak, roda dipakai untuk scroll panel)
function onWheel(e) {
  if (!map) return;
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    map.setZoom(
      Math.max(2, Math.min(19, map.getZoom() + (e.deltaY < 0 ? 1 : -1))),
    );
    return;
  }
  wheelTip.value = true;
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => {
    wheelTip.value = false;
  }, 1400);
}

function putPoint(lat, lng, { zoom, fly = false } = {}) {
  if (!map) return;
  const ll = [lat, lng];
  if (!marker) {
    marker = L.marker(ll, {
      draggable: true,
      icon: L.divIcon({
        html: pinHtml,
        className: "mp-pin",
        iconSize: [34, 46],
        iconAnchor: [17, 46],
      }),
    }).addTo(map);
    marker.on("dragend", () => {
      const p = marker.getLatLng();
      commit(p.lat, p.lng);
    });
  } else marker.setLatLng(ll);
  if (fly) map.setView(ll, zoom || Math.max(map.getZoom(), 16));
}
function commit(lat, lng) {
  selfWrite = true;
  coords.value = `${fmt(lat)}, ${fmt(lng)}`;
  nextTick(() => {
    selfWrite = false;
  });
}

async function search() {
  const q = query.value.trim();
  if (!q) return;
  setNote("");
  // koordinat / link Google Maps panjang → langsung dipakai, tanpa internet
  const pt = parseLatLng(q);
  if (pt) {
    putPoint(pt.lat, pt.lng, { fly: true });
    commit(pt.lat, pt.lng);
    setNote("Titik dipakai dari koordinat.");
    return;
  }
  busy.value = true;
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=id&q=${encodeURIComponent(q)}`,
      { headers: { Accept: "application/json" } },
    );
    if (!r.ok) throw new Error("http");
    const list = await r.json();
    const hit = Array.isArray(list) ? list[0] : null;
    const lat = Number(hit?.lat);
    const lng = Number(hit?.lon);
    if (!hit || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setNote(
        "Tempat tidak ditemukan. Coba tulis lebih lengkap, atau ketuk langsung di peta.",
        true,
      );
      return;
    }
    putPoint(lat, lng, { fly: true, zoom: 17 });
    commit(lat, lng);
    emit("found", {
      name: String(hit.name || ""),
      address: String(hit.display_name || ""),
    });
    setNote("Lokasi ditemukan. Geser pin kalau kurang pas.");
  } catch {
    setNote(
      "Pencarian gagal. Periksa koneksi, atau ketuk langsung di peta.",
      true,
    );
  } finally {
    busy.value = false;
  }
}

function myLocation() {
  if (!navigator.geolocation) {
    setNote("Browser ini tidak mendukung lokasi.", true);
    return;
  }
  setNote("Meminta izin lokasi…");
  busy.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      busy.value = false;
      const { latitude: lat, longitude: lng } = pos.coords;
      putPoint(lat, lng, { fly: true, zoom: 17 });
      commit(lat, lng);
      setNote("Memakai lokasimu saat ini. Geser pin kalau perlu.");
    },
    (err) => {
      busy.value = false;
      setNote(
        err?.code === 1
          ? "Izin lokasi ditolak. Aktifkan izin lokasi di browser, atau cari/ketuk langsung di peta."
          : "Lokasi tidak bisa didapat. Cari tempatnya atau ketuk langsung di peta.",
        true,
      );
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
  );
}

onMounted(async () => {
  try {
    L = await loadLeaflet();
  } catch {
    setNote(
      "Peta tidak bisa dimuat (koneksi/CSP). Isi titik manual di kolom koordinat di bawah.",
      true,
    );
    return;
  }
  if (!box.value) return;
  const start = parseLatLng(coords.value);
  map = L.map(box.value, {
    center: start ? [start.lat, start.lng] : [-2.5, 118],
    zoom: start ? 16 : 5,
    zoomControl: true,
    scrollWheelZoom: false,
    dragging: moveMode.value,
    touchZoom: moveMode.value,
    doubleClickZoom: moveMode.value,
  });
  box.value.addEventListener("wheel", onWheel, { passive: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  map.on("click", (e) => {
    putPoint(e.latlng.lat, e.latlng.lng);
    commit(e.latlng.lat, e.latlng.lng);
    setNote("");
  });
  if (start) putPoint(start.lat, start.lng);
  ready.value = true;
  // modal baru selesai animasi buka → ukur ulang supaya tile tidak terpotong
  nextTick(() => {
    map?.invalidateSize();
    setTimeout(() => map?.invalidateSize(), 250);
  });
});

// titik diubah dari luar (mis. diketik manual di kolom koordinat) → pin ikut pindah
watch(coords, (v) => {
  if (selfWrite || !map) return;
  const pt = parseLatLng(v);
  if (pt) putPoint(pt.lat, pt.lng, { fly: true });
});

onBeforeUnmount(() => {
  box.value?.removeEventListener("wheel", onWheel);
  clearTimeout(wheelTimer);
  map?.remove();
  map = null;
  marker = null;
});
</script>

<template>
  <div class="mp-root">
    <form class="mp-search" @submit.prevent="search">
      <input
        v-model="query"
        class="mp-input"
        type="text"
        placeholder="Cari tempat, alamat atau koordinat"
        maxlength="200"
        aria-label="Cari lokasi"
        enterkeyhint="search"
      />
      <button
        type="submit"
        class="mp-go"
        :disabled="busy || !query.trim()"
        aria-label="Cari"
      >
        <UIcon name="i-lucide-search" />
      </button>
    </form>
    <div class="mp-wrap">
      <div
        ref="box"
        class="mp-map"
        :class="{ locked: !moveMode }"
        role="application"
        aria-label="Peta pemilih lokasi"
      >
        <div v-if="!ready" class="mp-loading">Memuat peta…</div>
      </div>
      <button
        v-if="ready && coarse"
        type="button"
        class="mp-move"
        :class="{ on: moveMode }"
        :aria-pressed="moveMode"
        @click="toggleMove"
      >
        <UIcon :name="moveMode ? 'i-lucide-check' : 'i-lucide-hand'" />
        {{ moveMode ? "Selesai geser" : "Geser peta" }}
      </button>
      <span v-if="wheelTip" class="mp-tip"
        >Tahan Ctrl (⌘ di Mac) + scroll untuk zoom peta</span
      >
    </div>
    <button type="button" class="mp-me" :disabled="busy" @click="myLocation">
      <UIcon name="i-lucide-locate-fixed" /> Gunakan lokasi saya
    </button>
    <p v-if="msg" class="mp-msg" :class="{ bad: msgBad }" role="status">
      {{ msg }}
    </p>
    <p v-else-if="coarse && !moveMode" class="mp-msg">
      Ketuk peta untuk memasang pin. Scroll panel dengan menggeser di peta. Mau
      menggeser peta? Tekan “Geser peta”.
    </p>
    <p v-else-if="coarse" class="mp-msg">
      Geser &amp; cubit peta sesukamu, ketuk untuk memasang pin. Tekan “Selesai
      geser” untuk scroll panel lagi.
    </p>
    <p v-else class="mp-msg">
      Klik peta atau seret pin untuk menentukan titik acara.
    </p>
  </div>
</template>

<style scoped>
.mp-root {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mp-wrap {
  position: relative;
}
.mp-map {
  position: relative;
  height: 230px;
  border-radius: 10px;
  overflow: hidden;
  background: #e9eef0;
  z-index: 0;
}
.mp-map.locked {
  box-shadow: inset 0 0 0 2px rgba(168, 220, 203, 0.55);
}
.mp-move {
  position: absolute;
  z-index: 500;
  top: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: rgba(255, 255, 255, 0.96);
  color: #004835;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
}
.mp-move.on {
  background: #004835;
  border-color: #004835;
  color: #fff;
}
.mp-tip {
  position: absolute;
  z-index: 500;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  max-width: calc(100% - 20px);
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  font: 600 11.5px sans-serif;
  text-align: center;
  pointer-events: none;
}
.mp-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 600 13px sans-serif;
  color: rgba(0, 0, 0, 0.5);
}
.mp-search {
  display: flex;
  align-items: center;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}
.mp-input {
  flex: 1;
  min-width: 0;
  height: 42px;
  border: 0;
  outline: 0;
  padding: 0 14px;
  font-size: 14px;
  color: #004835;
  background: transparent;
}
.mp-go {
  width: 44px;
  height: 42px;
  border: 0;
  background: transparent;
  color: #004835;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mp-go:disabled,
.mp-me:disabled {
  opacity: 0.5;
  cursor: default;
}
.mp-me {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid #a8dccb;
  background: #f0fdfa;
  color: #004835;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.mp-msg {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}
.mp-msg.bad {
  color: #b42318;
}
</style>

<style>
.mp-pin {
  background: transparent;
  border: 0;
  touch-action: none;
}
</style>
