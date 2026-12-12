<script setup>
// components/editor/ElementToolSheet.vue
// Toolbar bawah ala Canva untuk TOMBOL, FOTO, COUNTDOWN, PETA & RSVP (padanan TextToolSheet): panel alat di atas, deretan tombol alat (geser horizontal) di bawah.
// Semua perubahan langsung ditulis ke elemen (`el`) / data undangan (`data`) → halaman ikut berubah seketika, tanpa Simpan/Batal.
//  Tombol    : Teks · Tujuan · Font · Ukuran · Warna · Animasi
//  Foto      : Ganti · Bentuk · (desainer: Ukuran · Bingkai) · Animasi
//  Countdown : Waktu · Font · Ukuran · Warna · Animasi
//  Peta      : Lokasi · Tampilan · Animasi   (memilih titik di peta = satu-satunya yang membuka modal, lewat `map`)
//  RSVP      : Teks · Tampilan · Opsi · (desainer: Warna) · Animasi
import { computed, ref, watch, nextTick } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import FontField from "~/components/editor/FontField.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPicker from "~/components/editor/AnimPicker.vue";
import ButtonTargetField from "~/components/editor/ButtonTargetField.vue";
import GalleryFramePicker from "~/components/editor/GalleryFramePicker.vue";
import PageGallery from "~/components/themes/PageGallery.vue";
import { IMAGE_SHAPES, COUNTDOWN_ZONES, safeUrl, tokenKey, parseLatLng } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true }, // elemen tombol / foto / countdown / peta / RSVP (objek reaktif di store)
  data: { type: Object, default: () => ({}) }, // store.undangan → untuk teks / link / foto yang terhubung ke data undangan
  kind: { type: String, default: "button" }, // button | image | countdown | map | rsvp
  designer: { type: Boolean, default: false }
});
const emit = defineEmits(["pick", "crop", "map"]); // pick(target): minta induk membuka Media ("src" | "frame"); map: buka pemilih titik di peta (modal)
const store = useUndanganStore();
const tool = defineModel("tool", { type: String, default: "" });

const isBtn = computed(() => props.kind === "button");
const BTN_SWATCHES = ["#96483e", "#b76b78", "#c9a24d", "#d4a373", "#2f6f5e", "#1e3a5f", "#3d2b1f", "#000000", "#ffffff", "#f5e6d3"];
const BTN_SIZES = [12, 14, 16, 18, 22, 26];
const CD_SIZES = [14, 18, 20, 24, 30, 36];
const ANIM_TOOL = { k: "anim", label: "Animasi", icon: "i-lucide-play" };

const BTN_TOOLS = [
  { k: "teks", label: "Teks", icon: "i-lucide-type" },
  { k: "tujuan", label: "Tujuan", icon: "i-lucide-link" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  ANIM_TOOL
];
const CD_TOOLS = [
  { k: "waktu", label: "Waktu", icon: "i-lucide-calendar-clock" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  ANIM_TOOL
];
const MAP_TOOLS = [
  { k: "lokasi", label: "Lokasi", icon: "i-lucide-map-pin" },
  { k: "tampilan", label: "Tampilan", icon: "i-lucide-layout-panel-top" },
  ANIM_TOOL
];
const tools = computed(() => {
  if (isBtn.value) return BTN_TOOLS;
  if (props.kind === "countdown") return CD_TOOLS;
  if (props.kind === "map") return MAP_TOOLS;
  if (props.kind === "rsvp") {
    return [
      { k: "teks", label: "Teks", icon: "i-lucide-type" },
      { k: "tampilan", label: "Tampilan", icon: "i-lucide-layout-panel-top" },
      { k: "opsi", label: "Opsi", icon: "i-lucide-sliders-horizontal" },
      ...(props.designer ? [{ k: "warna", label: "Warna", icon: "i-lucide-palette" }] : []),
      ANIM_TOOL
    ];
  }
  return [
    { k: "foto", label: "Ganti", icon: "i-lucide-images" },
    { k: "bentuk", label: "Bentuk", icon: "i-lucide-shapes" },
    ...(props.designer ? [{ k: "ukuran", label: "Ukuran", icon: "i-lucide-scaling" }, { k: "bingkai", label: "Bingkai", icon: "i-lucide-frame" }] : []),
    ANIM_TOOL
  ];
});
const BAR_LABEL = { button: "Alat edit tombol", image: "Alat edit foto", countdown: "Alat edit hitung mundur", map: "Alat edit peta", rsvp: "Alat edit RSVP" };

const clamp = (v, a, b, d) => Math.min(b, Math.max(a, Math.round(Number(v) || d)));

// ───────── TOMBOL ─────────
// Teks tombol terhubung data (mis. {{nama1}}) → ikut memperbarui data undangan (hanya mode user, sama seperti teks).
const labelKey = computed(() => {
  if (props.designer) return "";
  const k = tokenKey(props.el.label);
  return k && k !== "nama_tamu" ? k : "";
});
const label = computed({
  get: () => (labelKey.value ? String(props.data[labelKey.value] ?? "") : String(props.el.label ?? "")),
  set: (v) => {
    const s = String(v ?? "").slice(0, 40);
    if (labelKey.value) props.data[labelKey.value] = s;
    else props.el.label = s;
  }
});
const bindUrl = computed(() => props.el.bindUrl || "");
// "draft" tiruan untuk ButtonTargetField: membaca/menulis langsung ke elemen (Instagram = action link + penanda ig)
const target = {
  get action() { return props.el.ig ? "ig" : props.el.action || "next"; },
  set action(k) {
    if (bindUrl.value) return; // tujuan terikat tema → jenis tidak diubah
    if (k === "ig") { props.el.action = "link"; props.el.ig = true; } else { props.el.action = k; props.el.ig = false; }
  },
  get url() { return bindUrl.value ? String(props.data[bindUrl.value] ?? "") : String(props.el.url ?? ""); },
  set url(v) { if (bindUrl.value) props.data[bindUrl.value] = v; else props.el.url = v; }
};
for (const k of ["sdTitle", "sdStart", "sdEnd", "sdPlace", "sdNote"]) {
  Object.defineProperty(target, k, { get: () => props.el[k] || "", set: (v) => { props.el[k] = v; }, enumerable: true });
}
const bsize = computed({
  get: () => Number(props.el.size) || 16,
  set: (v) => { props.el.size = clamp(v, 10, 40, 16); }
});
const stepB = (d) => { bsize.value = bsize.value + d; };

// ───────── COUNTDOWN ─────────
const tz = computed({ get: () => props.el.tz || "WIB", set: (v) => { props.el.tz = v; } });
const cdSize = computed({
  get: () => Number(props.el.size) || 20,
  set: (v) => { props.el.size = clamp(v, 10, 48, 20); }
});
const stepCd = (d) => { cdSize.value = cdSize.value + d; };

// ───────── PETA ─────────
const hasPoint = computed(() => {
  const { lat, lng } = props.el;
  return lat !== "" && lng !== "" && lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
});
const pointText = () => (hasPoint.value ? `${props.el.lat}, ${props.el.lng}` : "");
const coordsText = ref(pointText());
let typing = false;
watch(() => [props.el.lat, props.el.lng], () => { if (!typing) coordsText.value = pointText(); }); // titik berubah dari modal peta → kolom ikut
watch(() => props.el.id, () => { coordsText.value = pointText(); });
const coordsState = computed(() => {
  const raw = coordsText.value.trim();
  if (!raw) return "empty";
  return parseLatLng(raw) ? "ok" : "bad";
});
// Kolom kosong = peta mencari dari alamat. Format tidak dikenali = titik lama dipertahankan (sama seperti sebelumnya).
function onCoords(v) {
  typing = true;
  coordsText.value = v;
  const raw = v.trim();
  if (!raw) { props.el.lat = ""; props.el.lng = ""; }
  else {
    const p = parseLatLng(raw);
    if (p) { props.el.lat = p.lat; props.el.lng = p.lng; }
  }
  nextTick(() => { typing = false; });
}
const mapZoom = computed({ get: () => Number(props.el.zoom) || 16, set: (v) => { props.el.zoom = clamp(v, 5, 19, 16); } });
const mapH = computed({ get: () => Number(props.el.h) || 230, set: (v) => { props.el.h = clamp(v, 60, 900, 230); } });
const mapCaption = computed({ get: () => props.el.caption !== false, set: (v) => { props.el.caption = !!v; } });
const mapLink = computed({ get: () => props.el.link !== false, set: (v) => { props.el.link = !!v; } });

// ───────── RSVP ─────────
const rsvpDisplay = computed({ get: () => (props.el.display === "button" ? "button" : "form"), set: (v) => { props.el.display = v; } });
const showWishes = computed({ get: () => props.el.showWishes !== false, set: (v) => { props.el.showWishes = !!v; } });
const rsvpAktif = computed({ get: () => store.rsvpAktif !== false, set: (v) => store.setRsvpAktif(!!v) });

// ───────── FOTO ─────────
const bindImg = computed(() => props.el.bind || "");
const src = computed(() => (bindImg.value ? String(props.data[bindImg.value] ?? "") : String(props.el.src ?? "")));
const photo = computed(() => safeUrl(src.value));
function clearPhoto() { if (bindImg.value) props.data[bindImg.value] = ""; else props.el.src = ""; }
const look = computed({ get: () => props.el.look || "", set: (v) => { props.el.look = v; } });
const baseFrame = computed(() => (props.el.shape === "arch" ? "arch" : props.el.shape === "rect" ? "rect" : "oval"));
const shape = computed({ get: () => props.el.shape || "oval", set: (v) => { props.el.shape = v; } });
const frameGold = computed({ get: () => (props.el.frame || "ornate") === "ornate", set: (v) => { props.el.frame = v ? "ornate" : "none"; } });
const w = computed({ get: () => Number(props.el.w) || 190, set: (v) => { props.el.w = clamp(v, 60, 300, 190); } });
const h = computed({ get: () => Number(props.el.h) || 250, set: (v) => { props.el.h = clamp(v, 60, 400, 250); } });
// foto yang tampil (bentuk bebas dipilih lewat "Bentuk") — kotak contoh di panel Foto
const previewFrame = computed(() => (look.value ? { preset: "single", frame: look.value, frames: [], photos: [photo.value] } : null));
const previewShape = computed(() => {
  const r = shape.value === "circle" ? 1 : w.value / h.value;
  if (look.value) return { aspectRatio: String(r) }; // bentuk pilihan (frame) digambar oleh PageGallery
  return { aspectRatio: String(r), borderRadius: shape.value === "arch" ? "999px 999px 0 0" : shape.value === "rect" ? "10px" : "50%" };
});
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- ═════════ TOMBOL ═════════ -->
      <template v-if="isBtn">
        <!-- TEKS -->
        <template v-if="tool === 'teks'">
          <input v-model="label" type="text" class="ts-input" placeholder="Teks tombol" maxlength="40" aria-label="Teks tombol" />
          <p v-if="labelKey" class="ts-hint">Perubahan ini ikut memperbarui data undangan.</p>
        </template>

        <!-- TUJUAN -->
        <ButtonTargetField v-else-if="tool === 'tujuan'" :draft="target" :locked="!!bindUrl" />

        <!-- FONT -->
        <FontField v-else-if="tool === 'font'" v-model="el.font" :preview-text="el.label" :size="bsize" :color="el.color" />

        <!-- UKURAN -->
        <template v-else-if="tool === 'ukuran'">
          <div class="ts-size">
            <button type="button" class="ts-step" aria-label="Perkecil" @click="stepB(-1)">−</button>
            <input v-model.number="bsize" type="range" min="10" max="40" step="1" class="ts-range" aria-label="Ukuran teks tombol" />
            <button type="button" class="ts-step" aria-label="Perbesar" @click="stepB(1)">+</button>
            <span class="ts-val"><input v-model.number="bsize" type="number" min="10" max="40" class="ts-num" /> px</span>
          </div>
          <div class="ts-chips">
            <button v-for="s in BTN_SIZES" :key="s" type="button" class="ts-chip" :class="{ on: bsize === s }" @click="bsize = s">{{ s }}</button>
          </div>
        </template>

        <!-- WARNA -->
        <template v-else-if="tool === 'warna'">
          <ColorSwatches v-model="el.bg" label="Warna tombol" title="Pilih Warna Tombol" default-value="#96483e" :swatches="BTN_SWATCHES" />
          <ColorSwatches v-model="el.color" label="Warna teks tombol" title="Pilih Warna Teks Tombol" default-value="#ffffff" />
        </template>
      </template>

      <!-- ═════════ COUNTDOWN ═════════ -->
      <template v-else-if="kind === 'countdown'">
        <!-- WAKTU -->
        <template v-if="tool === 'waktu'">
          <label class="ts-field">
            <span class="ts-lbl">Tanggal &amp; jam acara</span>
            <input v-model="el.target" type="datetime-local" class="ts-input" aria-label="Tanggal dan jam acara" />
          </label>
          <label class="ts-field">
            <span class="ts-lbl">Zona waktu</span>
            <select v-model="tz" class="ts-select" aria-label="Zona waktu"><option v-for="z in COUNTDOWN_ZONES" :key="z.value" :value="z.value">{{ z.label }}</option></select>
          </label>
          <p class="ts-hint">Hitung mundur berjalan sampai waktu ini, sama di semua HP tamu. Setelah lewat, semua angka menjadi 00.</p>
        </template>

        <!-- FONT -->
        <FontField v-else-if="tool === 'font'" v-model="el.font" preview-text="12 : 30" :size="cdSize" :color="el.color || '#ffffff'" />

        <!-- UKURAN -->
        <template v-else-if="tool === 'ukuran'">
          <div class="ts-size">
            <button type="button" class="ts-step" aria-label="Perkecil" @click="stepCd(-1)">−</button>
            <input v-model.number="cdSize" type="range" min="10" max="48" step="1" class="ts-range" aria-label="Ukuran angka" />
            <button type="button" class="ts-step" aria-label="Perbesar" @click="stepCd(1)">+</button>
            <span class="ts-val"><input v-model.number="cdSize" type="number" min="10" max="48" class="ts-num" /> px</span>
          </div>
          <div class="ts-chips">
            <button v-for="s in CD_SIZES" :key="s" type="button" class="ts-chip" :class="{ on: cdSize === s }" @click="cdSize = s">{{ s }}</button>
          </div>
        </template>

        <!-- WARNA -->
        <template v-else-if="tool === 'warna'">
          <ColorSwatches v-model="el.bg" label="Warna kotak" title="Pilih Warna Kotak" default-value="#b76b78" :swatches="BTN_SWATCHES" />
          <ColorSwatches v-model="el.color" label="Warna angka" title="Pilih Warna Angka" default-value="#ffffff" />
        </template>
      </template>

      <!-- ═════════ PETA ═════════ -->
      <template v-else-if="kind === 'map'">
        <!-- LOKASI -->
        <template v-if="tool === 'lokasi'">
          <div class="ts-loc">
            <span class="ts-pin" :class="{ on: hasPoint }"><UIcon name="i-lucide-map-pin" /></span>
            <span class="ts-loc-txt">
              <b>{{ hasPoint ? "Titik lokasi sudah dipasang" : "Belum ada titik lokasi" }}</b>
              <small>{{ hasPoint ? coordsText : el.address ? "Peta mencari dari alamat" : "Cari tempat atau ketuk peta untuk memasang pin" }}</small>
            </span>
          </div>
          <button type="button" class="ts-main" @click="emit('map')"><UIcon name="i-lucide-map" /> {{ hasPoint ? "Ubah di peta" : "Pilih di peta" }}</button>
          <label class="ts-field">
            <span class="ts-lbl">Koordinat (boleh diisi manual)</span>
            <input :value="coordsText" type="text" class="ts-input" placeholder="-3.4412, 114.8302" maxlength="300" inputmode="text" aria-label="Titik koordinat" @input="onCoords($event.target.value)" />
          </label>
          <p v-if="coordsState === 'bad'" class="ts-hint bad">Format belum dikenali. Pakai koordinat seperti -3.4412, 114.8302, atau tempel link Google Maps panjang yang berisi @lat,lng. Link pendek (maps.app.goo.gl) tidak bisa dibaca.</p>
          <p v-else-if="coordsState === 'ok'" class="ts-hint">Titik dikenali, pin peta akan tepat di titik ini.</p>
          <p v-else class="ts-hint">Kosongkan titik kalau cukup pakai alamat. Isi titik kalau alamat kurang akurat; pin akan mengikuti titik ini.</p>
        </template>

        <!-- TAMPILAN -->
        <template v-else-if="tool === 'tampilan'">
          <div class="ts-size">
            <span class="ts-lbl w">Zoom</span>
            <input v-model.number="mapZoom" type="range" min="10" max="19" step="1" class="ts-range" aria-label="Zoom peta" />
            <span class="ts-val">{{ mapZoom }}</span>
          </div>
          <div class="ts-size">
            <span class="ts-lbl w">Tinggi</span>
            <input v-model.number="mapH" type="range" min="120" max="600" step="5" class="ts-range" aria-label="Tinggi peta" />
            <span class="ts-val"><input v-model.number="mapH" type="number" min="60" max="900" class="ts-num" /> px</span>
          </div>
          <div class="ts-row">
            <span class="ts-rowtxt"><b>Nama tempat &amp; alamat</b><small>Tampil di bawah peta</small></span>
            <span class="ts-gap" />
            <button type="button" class="ts-switch" :class="{ on: mapCaption }" role="switch" :aria-checked="mapCaption" aria-label="Tampilkan nama tempat dan alamat" @click="mapCaption = !mapCaption"><i /></button>
          </div>
          <div class="ts-row">
            <span class="ts-rowtxt"><b>Tombol arah</b><small>Buka rute di Google Maps</small></span>
            <span class="ts-gap" />
            <button type="button" class="ts-switch" :class="{ on: mapLink }" role="switch" :aria-checked="mapLink" aria-label="Tampilkan tombol arah" @click="mapLink = !mapLink"><i /></button>
          </div>
          <p class="ts-hint">Teks nama tempat, alamat, dan tombol arah diedit dengan mengetuknya langsung di halaman.</p>
        </template>
      </template>

      <!-- ═════════ RSVP ═════════ -->
      <template v-else-if="kind === 'rsvp'">
        <!-- TEKS -->
        <template v-if="tool === 'teks'">
          <label class="ts-field">
            <span class="ts-lbl">Teks tombol kirim</span>
            <input v-model="el.label" type="text" class="ts-input" placeholder="Kirim RSVP" maxlength="30" aria-label="Teks tombol kirim" />
          </label>
          <label class="ts-field">
            <span class="ts-lbl">Pesan setelah terkirim</span>
            <input v-model="el.doneText" type="text" class="ts-input" placeholder="Pesan untuk tamu setelah mengirim" maxlength="120" aria-label="Pesan setelah terkirim" />
          </label>
        </template>

        <!-- TAMPILAN -->
        <template v-else-if="tool === 'tampilan'">
          <div class="ts-opts" role="radiogroup" aria-label="Tampilan RSVP">
            <button type="button" role="radio" class="ts-opt" :class="{ on: rsvpDisplay === 'form' }" :aria-checked="rsvpDisplay === 'form'" @click="rsvpDisplay = 'form'">
              <b>Form langsung tampil</b><small>Tamu langsung mengisi di halaman</small>
            </button>
            <button type="button" role="radio" class="ts-opt" :class="{ on: rsvpDisplay === 'button' }" :aria-checked="rsvpDisplay === 'button'" @click="rsvpDisplay = 'button'">
              <b>Tombol dulu</b><small>Form muncul setelah tombol diketuk</small>
            </button>
          </div>
          <label v-if="rsvpDisplay === 'button'" class="ts-field">
            <span class="ts-lbl">Teks tombol pembuka</span>
            <input v-model="el.openLabel" type="text" class="ts-input" placeholder="Konfirmasi Kehadiran" maxlength="40" aria-label="Teks tombol pembuka" />
          </label>
        </template>

        <!-- OPSI -->
        <template v-else-if="tool === 'opsi'">
          <div class="ts-row">
            <span class="ts-rowtxt"><b>Daftar ucapan tamu</b><small>Tampilkan ucapan yang sudah masuk</small></span>
            <span class="ts-gap" />
            <button type="button" class="ts-switch" :class="{ on: showWishes }" role="switch" :aria-checked="showWishes" aria-label="Tampilkan daftar ucapan tamu" @click="showWishes = !showWishes"><i /></button>
          </div>
          <div class="ts-row">
            <span class="ts-rowtxt"><b>RSVP aktif</b><small>Nonaktif = halaman RSVP disembunyikan dari tamu</small></span>
            <span class="ts-gap" />
            <button type="button" class="ts-switch" :class="{ on: rsvpAktif }" role="switch" :aria-checked="rsvpAktif" aria-label="RSVP aktif" @click="rsvpAktif = !rsvpAktif"><i /></button>
          </div>
          <p class="ts-hint">Kolom isian (nama, kehadiran, jumlah, ucapan) mengikuti pengaturan RSVP undangan. Jawaban tamu masuk ke daftar tamu.</p>
        </template>

        <!-- WARNA (desainer) -->
        <template v-else-if="tool === 'warna'">
          <ColorSwatches v-model="el.bg" label="Warna tombol" title="Pilih Warna Tombol" default-value="#b76b78" :swatches="BTN_SWATCHES" />
          <ColorSwatches v-model="el.color" label="Warna teks tombol" title="Pilih Warna Teks Tombol" default-value="#000000" />
        </template>
      </template>

      <!-- ═════════ FOTO ═════════ -->
      <template v-else-if="kind === 'image'">
        <!-- FOTO -->
        <template v-if="tool === 'foto'">
          <div class="ts-photo">
            <span class="ts-thumb" :class="{ empty: !photo, framed: !!look }" :style="previewShape">
              <PageGallery v-if="look && photo" :el="previewFrame" editable fill />
              <img v-else-if="photo" :src="photo" alt="" />
              <UIcon v-else name="i-lucide-image" />
            </span>
            <div class="ts-photo-act">
              <button type="button" class="ts-main" @click="emit('pick', 'src')"><UIcon name="i-lucide-images" /> {{ photo ? "Ganti foto" : "Pilih dari Media" }}</button>
              <button v-if="photo" type="button" class="ts-ghost" @click="emit('crop')"><UIcon name="i-lucide-crop" /> Crop foto</button>
              <button v-if="photo" type="button" class="ts-ghost" @click="clearPhoto"><UIcon name="i-lucide-trash-2" /> Hapus foto</button>
            </div>
          </div>
        </template>

        <!-- BENTUK -->
        <template v-else-if="tool === 'bentuk'">
          <GalleryFramePicker v-model="look" :photo="photo" allow-none :none-frame="baseFrame" />
        </template>

        <!-- UKURAN (desainer) -->
        <template v-else-if="tool === 'ukuran'">
          <div class="ts-size">
            <span class="ts-lbl w">Lebar</span>
            <input v-model.number="w" type="range" min="60" max="300" step="1" class="ts-range" aria-label="Lebar foto" />
            <span class="ts-val"><input v-model.number="w" type="number" min="60" max="300" class="ts-num" /> px</span>
          </div>
          <div class="ts-size" :class="{ off: shape === 'circle' }">
            <span class="ts-lbl w">Tinggi</span>
            <input v-model.number="h" type="range" min="60" max="400" step="1" class="ts-range" aria-label="Tinggi foto" :disabled="shape === 'circle'" />
            <span class="ts-val"><input v-model.number="h" type="number" min="60" max="400" class="ts-num" :disabled="shape === 'circle'" /> px</span>
          </div>
          <p v-if="shape === 'circle'" class="ts-hint">Bentuk lingkaran selalu sama lebar dan tinggi.</p>
        </template>

        <!-- BINGKAI (desainer) -->
        <template v-else-if="tool === 'bingkai'">
          <div class="ts-chips" role="radiogroup" aria-label="Bentuk dasar foto">
            <button v-for="s in IMAGE_SHAPES" :key="s.value" type="button" role="radio" class="ts-chip wide" :class="{ on: shape === s.value }" :aria-checked="shape === s.value" @click="shape = s.value">{{ s.label }}</button>
          </div>
          <div class="ts-row">
            <span class="ts-lbl">Bingkai emas</span>
            <span class="ts-gap" />
            <button type="button" class="ts-switch" :class="{ on: frameGold }" role="switch" :aria-checked="frameGold" aria-label="Bingkai emas" @click="frameGold = !frameGold"><i /></button>
          </div>
          <div class="ts-photo-act row">
            <button type="button" class="ts-main" @click="emit('pick', 'frame')"><UIcon name="i-lucide-frame" /> {{ el.frameUrl ? "Ganti bingkai ornamen" : "Bingkai ornamen (Media)" }}</button>
            <button v-if="el.frameUrl" type="button" class="ts-ghost" @click="el.frameUrl = ''"><UIcon name="i-lucide-x" /> Hapus</button>
          </div>
        </template>
      </template>

      <!-- ANIMASI (semua jenis) -->
      <template v-if="tool === 'anim'">
        <AnimPicker v-model="el.anim" :dur="Number(el.dur) || 1" />
        <div class="ts-two">
          <label class="ts-field">
            <span class="ts-lbl">Mulai setelah (detik)</span>
            <input v-model.number="el.delay" type="number" min="0" max="10" step="0.1" class="ts-num wide" />
          </label>
          <label class="ts-field">
            <span class="ts-lbl">Lama (detik)</span>
            <input v-model.number="el.dur" type="number" min="0.2" max="5" step="0.1" class="ts-num wide" />
          </label>
        </div>
      </template>
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" :label="BAR_LABEL[kind] || 'Alat edit'" />
  </div>
</template>

<style scoped>
.ts { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.ts-panel { display: flex; flex-direction: column; gap: 12px; min-height: 84px; max-height: 26dvh; overflow-y: auto; padding: 2px; }
.ts-input { width: 100%; box-sizing: border-box; height: 44px; border: 1px solid #cbd5e1; border-radius: 12px; padding: 0 12px; font-size: 16px; color: #1a2e45; background: #fff; }
.ts-hint { margin: 0; font-size: 12px; line-height: 1.45; color: #64748b; }
.ts-select { width: 100%; box-sizing: border-box; height: 44px; border: 1px solid #cbd5e1; border-radius: 12px; padding: 0 10px; font-size: 16px; color: #1a2e45; background: #fff; }
.ts-hint.bad { color: #b42318; }
.ts-rowtxt { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.ts-rowtxt b { font-size: 14px; font-weight: 600; color: #1a2e45; }
.ts-rowtxt small { font-size: 12px; line-height: 1.35; color: #64748b; }
.ts-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ts-opt { min-height: 56px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; padding: 8px 12px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ts-opt b { font-size: 13px; font-weight: 700; color: #1a2e45; }
.ts-opt small { font-size: 11.5px; line-height: 1.3; color: #64748b; }
.ts-opt.on { background: #ccfbf1; border-color: #0f766e; }
.ts-opt.on b { color: #0f766e; }
.ts-loc { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
.ts-pin { flex: none; width: 38px; height: 38px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #e2e8f0; color: #64748b; font-size: 20px; }
.ts-pin.on { background: #ccfbf1; color: #0f766e; }
.ts-loc-txt { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.ts-loc-txt b { font-size: 14px; font-weight: 700; color: #1a2e45; }
.ts-loc-txt small { font-size: 12px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-lbl { font-size: 12px; font-weight: 600; color: #64748b; }
.ts-lbl.w { flex: none; width: 48px; }
.ts-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ts-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ts-num { height: 40px; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 16px; color: #1a2e45; background: #fff; min-width: 0; width: 70px; text-align: center; }
.ts-num.wide { width: 100%; }
.ts-size { display: flex; align-items: center; gap: 10px; }
.ts-size.off { opacity: .45; }
.ts-range { flex: 1; min-width: 0; height: 32px; accent-color: #0f766e; }
.ts-step { flex: none; width: 40px; height: 40px; min-height: 44px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; font-size: 22px; line-height: 1; color: #1a2e45; cursor: pointer; }
.ts-step:active { background: #f1f5f9; }
.ts-val { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: #64748b; }
.ts-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ts-chip { min-width: 44px; height: 34px; padding: 0 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; font-size: 14px; font-weight: 600; color: #1a2e45; cursor: pointer; }
.ts-chip.wide { height: 38px; padding: 0 14px; font-size: 13px; }
.ts-chip.on { background: #ccfbf1; border-color: #0f766e; color: #0f766e; }
.ts-row { display: flex; align-items: center; gap: 8px; }
.ts-gap { flex: 1; }

/* foto: kotak contoh + tombol ganti / hapus */
.ts-photo { display: flex; align-items: center; gap: 14px; }
.ts-thumb { flex: none; height: 84px; max-width: 120px; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; background: #f1f5f9; border: 1px solid #e2e8f0; color: #94a3b8; font-size: 26px; }
.ts-thumb.framed { background: transparent; border: 0; overflow: visible; }
.ts-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ts-photo-act { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.ts-photo-act.row { flex-direction: row; flex: none; }
.ts-main { min-height: 44px; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 14px; border-radius: 12px; border: 0; background: #ccfbf1; color: #0f766e; font-size: 14px; font-weight: 700; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ts-main:active { background: #99f6e4; }
.ts-ghost { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 14px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ts-ghost:active { background: #f1f5f9; }
.ts-switch { flex: none; width: 50px; height: 30px; border-radius: 999px; border: 0; background: #cbd5e1; padding: 3px; display: inline-flex; align-items: center; transition: background-color .2s; cursor: pointer; }
.ts-switch i { width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(15, 23, 42, .3); transition: transform .2s; }
.ts-switch.on { background: #0f766e; }
.ts-switch.on i { transform: translateX(20px); }
@media (prefers-reduced-motion: reduce) { .ts-switch, .ts-switch i { transition: none; } }
</style>
