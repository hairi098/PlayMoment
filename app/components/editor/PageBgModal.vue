<script setup>
// components/editor/PageBgModal.vue
// Modal "Background RSVP": Bg Utama (bawaan halaman) + Bg Custom (upload/pilih dari Media). Tiap halaman bisa beda.
import { safeUrl, PAGE_STAGE } from "~/utils/page-defaults";
import { useUndanganStore } from "~/stores/useUndanganStore";
import PageStage from "~/components/themes/PageStage.vue";
import PageBgSlides from "~/components/themes/PageBgSlides.vue";

const open = defineModel("open", { type: Boolean, default: false });
const applyAll = defineModel("applyAll", { type: Boolean, default: false });
// fx = true → tampilkan overlay gelap/terang + slideshow (khusus editor tipe page). Editor lain: hanya Bg Utama/Custom + centang semua halaman.
const props = defineProps({
  page: { type: Object, default: null },
  fx: { type: Boolean, default: false },
  hideApplyAll: { type: Boolean, default: false },
  showSave: { type: Boolean, default: false },
});
const emit = defineEmits([
  "pick-custom",
  "use-main",
  "use-custom",
  "remove-custom",
  "set-fx",
  "pick-slide",
  "remove-slide",
  "save",
  "set-panel",
]);

// Pratinjau = render HALAMAN ASLI (teks & foto sebenarnya + bg, overlay, slideshow), bukan tiruan. Halaman tanpa elemen → tiruan sederhana.
const store = useUndanganStore();
const PV_W = 180;
const realPage = computed(() =>
  Array.isArray(props.page?.elements) && props.page.elements.length
    ? props.page
    : null,
);
const pvScale = PV_W / PAGE_STAGE.width;

const FX_OPTIONS = [
  { v: "fade", label: "Memudar" },
  { v: "slide-left", label: "Geser kiri" },
  { v: "slide-up", label: "Geser atas" },
  { v: "zoom", label: "Zoom" },
  { v: "kenburns", label: "Zoom pelan" },
];
const slides = computed(() =>
  Array.isArray(bg.value.slides) ? bg.value.slides : [],
);
const slideOn = computed(() => !!bg.value.slideOn && slides.value.length > 0);
const slideFx = computed(() => bg.value.slideFx || "fade");
const slideSec = computed(() => Number(bg.value.slideSec) || 5);
// overlay: mode gelap / terang / tanpa, intensitas 0–80%
const ovAlpha = computed(() => Number(bg.value.overlayAlpha) || 0);
const ovMode = computed(() =>
  ovAlpha.value <= 0
    ? "none"
    : bg.value.overlayColor === "#ffffff"
      ? "light"
      : "dark",
);
function setOverlay(mode) {
  if (mode === "none") emit("set-fx", { overlayAlpha: 0 });
  else
    emit("set-fx", {
      overlayColor: mode === "light" ? "#ffffff" : "#000000",
      overlayAlpha: ovAlpha.value > 0 ? ovAlpha.value : 0.35,
    });
}
const ovStyle = computed(() =>
  ovAlpha.value > 0
    ? {
        background:
          bg.value.overlayColor === "#ffffff"
            ? `rgba(255,255,255,${ovAlpha.value})`
            : `rgba(0,0,0,${ovAlpha.value})`,
      }
    : null,
);
// Pratinjau langsung: foto aktif + slideshow (beranimasi) + overlay, persis seperti yang akan tampil
const previewBase = computed(() =>
  activeCustom.value ? customUrl.value : mainUrl.value,
);
const previewStyle = computed(() => ({
  backgroundColor: bg.value.color || "#fffaf7",
  backgroundImage: previewBase.value ? `url("${previewBase.value}")` : "none",
}));
const previewSlides = computed(() => (slideOn.value ? slides.value : []));
const previewKey = computed(
  () => `${slideFx.value}|${slideSec.value}|${previewSlides.value.join(",")}`,
);

const bg = computed(() => props.page?.bg || {});
const mainUrl = computed(() =>
  safeUrl(bg.value.main !== undefined ? bg.value.main : bg.value.image),
);
const customUrl = computed(() => safeUrl(bg.value.custom));
const activeCustom = computed(
  () => !!customUrl.value && bg.value.image === bg.value.custom,
);
const activeMain = computed(() => !activeCustom.value);
const title = computed(() => `Background ${props.page?.name || ""}`.trim());

// ── Latar lengkung di belakang elemen (panel): aktif/tidak + bentuk + warna ──
// Bentuk disimpan di panel.form; data lama (panel.square) dianggap "rounded".
const PANEL_FORMS = [
  { v: "capsule", label: "Lengkung", css: { borderRadius: "999px" } },
  { v: "gate", label: "Gerbang", css: { borderRadius: "999px 999px 0 0" } },
  { v: "rounded", label: "Persegi membulat", css: { borderRadius: "9px" } },
  { v: "square", label: "Persegi", css: { borderRadius: "0" } },
  {
    v: "angled",
    label: "Bersudut",
    css: {
      clipPath:
        "polygon(22% 0, 78% 0, 100% 16%, 100% 84%, 78% 100%, 22% 100%, 0 84%, 0 16%)",
    },
  },
];
const panel = computed(() => props.page?.panel || {});
const panelOn = computed(() => panel.value.shape === "arch");
const panelForm = computed(() =>
  PANEL_FORMS.some((f) => f.v === panel.value.form)
    ? panel.value.form
    : panel.value.square
      ? "rounded"
      : "capsule",
);
const panelAlpha = computed(() => panel.value.alpha ?? 1);
function togglePanel() {
  emit(
    "set-panel",
    panelOn.value
      ? { shape: "none" }
      : { shape: "arch", form: panelForm.value },
  );
}
function pickForm(v) {
  emit("set-panel", { shape: "arch", form: v, square: false }); // square lama dimatikan agar `form` yang berlaku
}

const modalUi = {
  content:
    "w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
};
</script>

<template>
  <UModal v-model:open="open" :title="title" :ui="modalUi">
    <template #body>
      <div class="bgm-body">
        <p class="bgm-info">
          Kreasikan background undanganmu, setiap halaman bisa berbeda beda loh
          🥰<template v-if="!hideApplyAll">
            Centang “Terapkan ke semua halaman” kalau mau satu background untuk
            semuanya.</template
          >
        </p>
        <div v-if="fx" class="bgm-pv-wrap">
          <div class="bgm-pv-lbl">Pratinjau</div>
          <div
            v-if="realPage"
            class="bgm-pv bgm-pv-real"
            :style="{ width: PV_W + 'px' }"
          >
            <PageStage
              :key="previewKey + '|' + (bg.image || '')"
              :page="realPage"
              :scale="pvScale"
              :height="PAGE_STAGE.height"
              :data="store.undangan"
              :guest="store.undangan.namaTamu || ''"
              thumb
              still
              active
            />
            <span v-if="previewSlides.length > 1" class="bgm-pv-tag"
              >Slideshow ·
              {{ (FX_OPTIONS.find((o) => o.v === slideFx) || {}).label }}</span
            >
          </div>
          <div v-else class="bgm-pv" :style="previewStyle">
            <PageBgSlides
              v-if="previewSlides.length"
              :key="previewKey"
              :slides="previewSlides"
              :fx="slideFx"
              :seconds="slideSec"
            />
            <span v-if="ovStyle" class="bgm-ov" :style="ovStyle" />
            <div class="bgm-pv-txt">
              <small>The Wedding of</small>
              <b>Adam &amp; Hawa</b>
            </div>
            <span v-if="previewSlides.length > 1" class="bgm-pv-tag"
              >Slideshow ·
              {{ (FX_OPTIONS.find((o) => o.v === slideFx) || {}).label }}</span
            >
          </div>
        </div>
        <div class="bgm-cols">
          <!-- BG UTAMA -->
          <div class="bgm-col">
            <button
              type="button"
              class="bgm-card"
              :class="{ on: activeMain }"
              aria-label="Pakai Bg Utama"
              @click="emit('use-main')"
            >
              <img v-if="mainUrl" :src="mainUrl" alt="" class="bgm-img" />
              <span
                v-else
                class="bgm-empty"
                :style="{ background: bg.color || '#fffaf7' }"
                >Polos</span
              >
              <span v-if="ovStyle" class="bgm-ov" :style="ovStyle" />
              <span v-if="activeMain" class="bgm-check"
                ><UIcon name="i-lucide-check"
              /></span>
            </button>
            <span class="bgm-lbl">Bg Utama</span>
          </div>

          <!-- BG CUSTOM -->
          <div class="bgm-col">
            <div v-if="customUrl" class="bgm-wrap">
              <button
                type="button"
                class="bgm-card"
                :class="{ on: activeCustom }"
                aria-label="Pakai Bg Custom"
                @click="emit('use-custom')"
              >
                <img :src="customUrl" alt="" class="bgm-img" />
                <span v-if="ovStyle" class="bgm-ov" :style="ovStyle" />
                <span v-if="activeCustom" class="bgm-check"
                  ><UIcon name="i-lucide-check"
                /></span>
              </button>
              <button
                type="button"
                class="bgm-x"
                title="Hapus Bg Custom"
                aria-label="Hapus Bg Custom"
                @click="emit('remove-custom')"
              >
                <UIcon name="i-lucide-x" />
              </button>
              <button
                type="button"
                class="bgm-swap"
                title="Ganti Bg Custom"
                aria-label="Ganti Bg Custom"
                @click="emit('pick-custom')"
              >
                <UIcon name="i-lucide-image-up" />
              </button>
            </div>
            <button
              v-else
              type="button"
              class="bgm-card bgm-up"
              @click="emit('pick-custom')"
            >
              <UIcon name="i-lucide-cloud-upload" class="bgm-up-ico" />
              <span>Upload Background</span>
            </button>
            <span class="bgm-lbl">Bg Custom</span>
          </div>
        </div>

        <label v-if="!hideApplyAll" class="bgm-all">
          <input v-model="applyAll" type="checkbox" />
          <span>Terapkan ke semua halaman</span>
        </label>

        <template v-if="fx">
          <!-- LATAR LENGKUNG (panel di belakang elemen) -->
          <div class="bgm-sec">
            <div class="bgm-sec-h bgm-sec-h--row">
              <span class="bgm-sec-t"
                ><UIcon name="i-lucide-panel-top" /> Latar lengkung</span
              >
              <button
                type="button"
                class="bgm-sw"
                :class="{ on: panelOn }"
                role="switch"
                :aria-checked="panelOn"
                aria-label="Latar lengkung di belakang elemen"
                @click="togglePanel"
              >
                <span />
              </button>
            </div>
            <p class="bgm-hint">
              Panel berwarna di belakang teks &amp; foto. Pilih bentuknya sesuai
              selera.
            </p>
            <template v-if="panelOn">
              <div class="bgm-forms">
                <button
                  v-for="f in PANEL_FORMS"
                  :key="f.v"
                  type="button"
                  class="bgm-form"
                  :class="{ on: panelForm === f.v }"
                  :aria-pressed="panelForm === f.v"
                  @click="pickForm(f.v)"
                >
                  <span class="bgm-form-sh" :style="f.css" />
                  <span class="bgm-form-lbl">{{ f.label }}</span>
                </button>
              </div>
              <div class="bgm-prow">
                <label class="bgm-pcol" title="Warna panel">
                  <span>Warna</span>
                  <input
                    type="color"
                    :value="panel.color || '#ffffff'"
                    @input="emit('set-panel', { color: $event.target.value })"
                  />
                </label>
                <label class="bgm-pcol" title="Garis tepi panel">
                  <span>Garis tepi</span>
                  <input
                    type="color"
                    :value="panel.border || '#96483e'"
                    @input="emit('set-panel', { border: $event.target.value })"
                  />
                </label>
                <button
                  v-if="panel.border"
                  type="button"
                  class="bgm-pclr"
                  @click="emit('set-panel', { border: '' })"
                >
                  Tanpa garis
                </button>
              </div>
              <label class="bgm-range">
                <span>Transparansi</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  :value="panelAlpha"
                  @input="
                    emit('set-panel', { alpha: Number($event.target.value) })
                  "
                />
                <b>{{ Math.round(panelAlpha * 100) }}%</b>
              </label>
            </template>
          </div>

          <!-- OVERLAY -->
          <div class="bgm-sec">
            <div class="bgm-sec-h">
              <UIcon name="i-lucide-sun-moon" /> Overlay background
            </div>
            <div class="bgm-seg">
              <button
                type="button"
                :class="{ on: ovMode === 'none' }"
                @click="setOverlay('none')"
              >
                Tanpa
              </button>
              <button
                type="button"
                :class="{ on: ovMode === 'dark' }"
                @click="setOverlay('dark')"
              >
                Gelapkan
              </button>
              <button
                type="button"
                :class="{ on: ovMode === 'light' }"
                @click="setOverlay('light')"
              >
                Terangkan
              </button>
            </div>
            <label v-if="ovMode !== 'none'" class="bgm-range">
              <span>Intensitas</span>
              <input
                type="range"
                min="0.05"
                max="0.8"
                step="0.05"
                :value="ovAlpha"
                @input="
                  emit('set-fx', { overlayAlpha: Number($event.target.value) })
                "
              />
              <b>{{ Math.round(ovAlpha * 100) }}%</b>
            </label>
          </div>

          <!-- SLIDESHOW -->
          <div class="bgm-sec">
            <div class="bgm-sec-h">
              <UIcon name="i-lucide-images" /> Slideshow background
            </div>
            <p class="bgm-hint">
              Foto bergantian otomatis di belakang isi halaman (maks. 8 foto,
              minimal 2 agar bergerak).
            </p>
            <div class="bgm-slides">
              <div v-for="(u, i) in slides" :key="u + i" class="bgm-sl">
                <img :src="safeUrl(u)" alt="" />
                <button
                  type="button"
                  class="bgm-sl-x"
                  aria-label="Hapus foto slideshow"
                  @click="emit('remove-slide', i)"
                >
                  <UIcon name="i-lucide-x" />
                </button>
              </div>
              <button
                v-if="slides.length < 8"
                type="button"
                class="bgm-sl bgm-sl-add"
                @click="emit('pick-slide')"
              >
                <UIcon name="i-lucide-plus" />
                <span>Tambah foto</span>
              </button>
            </div>
            <template v-if="slides.length">
              <label class="bgm-tog">
                <input
                  type="checkbox"
                  :checked="slideOn"
                  @change="emit('set-fx', { slideOn: $event.target.checked })"
                />
                <span>Aktifkan slideshow</span>
              </label>
              <div v-if="slideOn" class="bgm-fxrow">
                <label class="bgm-fxlbl"
                  >Animasi
                  <select
                    class="bgm-sel"
                    :value="slideFx"
                    @change="emit('set-fx', { slideFx: $event.target.value })"
                  >
                    <option v-for="o in FX_OPTIONS" :key="o.v" :value="o.v">
                      {{ o.label }}
                    </option>
                  </select>
                </label>
                <label class="bgm-range">
                  <span>Jeda</span>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="1"
                    :value="slideSec"
                    @input="
                      emit('set-fx', { slideSec: Number($event.target.value) })
                    "
                  />
                  <b>{{ slideSec }} dtk</b>
                </label>
              </div>
            </template>
          </div>
        </template>
      </div>
    </template>
    <template #footer>
      <div class="bgm-foot">
        <template v-if="showSave">
          <button
            type="button"
            class="bgm-close bgm-close--ghost"
            @click="open = false"
          >
            Tutup
          </button>
          <button
            type="button"
            class="bgm-close bgm-save"
            @click="emit('save')"
          >
            Simpan
          </button>
        </template>
        <button v-else type="button" class="bgm-close" @click="open = false">
          Close
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.bgm-sec-h--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.bgm-sec-t {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.bgm-sw {
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: 999px;
  background: #94a3b8;
  flex-shrink: 0;
  transition: background 0.15s;
}
.bgm-sw span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: #fff;
  transition: transform 0.15s;
}
.bgm-sw.on {
  background: #a8dccb;
}
.bgm-sw.on span {
  transform: translateX(18px);
}
.bgm-forms {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.bgm-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px 2px 6px;
  border-radius: 10px;
  border: 2px solid #e2e8f0;
  background: #fff;
  min-width: 0;
}
.bgm-form.on {
  border-color: #a8dccb;
  background: #f0fbf9;
}
.bgm-form-sh {
  display: block;
  width: 28px;
  height: 38px;
  background: #cbd5e1;
}
.bgm-form.on .bgm-form-sh {
  background: #a8dccb;
}
.bgm-form-lbl {
  font-size: 10px;
  line-height: 1.15;
  color: #475569;
  text-align: center;
  font-weight: 600;
}
.bgm-prow {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.bgm-pcol {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #475569;
}
.bgm-pcol input[type="color"] {
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: none;
}
.bgm-pclr {
  font-size: 12px;
  color: #475569;
  text-decoration: underline;
}
.bgm-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
}
.bgm-info {
  margin: 0;
  padding: 12px 14px;
  border-radius: 10px;
  background: #dedcef;
  color: #3b3a63;
  font-size: 13px;
  line-height: 1.45;
}
.bgm-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.bgm-col {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.bgm-wrap {
  position: relative;
}
.bgm-card {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 9 / 16;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid transparent;
  background: #f1f1f1;
  padding: 0;
}
.bgm-card.on {
  border-color: #a8dccb;
}
.bgm-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.bgm-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #94a3b8;
  font-size: 12px;
}
.bgm-up {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1.5px dashed #c4c4c4;
  color: #9a9a9a;
  font-size: 12px;
  font-weight: 600;
}
.bgm-up-ico {
  font-size: 26px;
}
.bgm-check {
  position: absolute;
  top: 6px;
  left: 6px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: #a8dccb;
  color: #004835;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
.bgm-x,
.bgm-swap {
  position: absolute;
  top: 6px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #004835;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}
.bgm-x {
  right: 6px;
}
.bgm-swap {
  right: 38px;
}
.bgm-lbl {
  font-size: 12px;
  color: #475569;
}
.bgm-pv-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.bgm-pv-lbl {
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  align-self: flex-start;
}
.bgm-pv {
  position: relative;
  width: 150px;
  aspect-ratio: 9 / 16;
  border-radius: 16px;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.1);
  border: 1px solid #e2e8f0;
}
.bgm-pv-real {
  background: #fff;
  box-sizing: content-box;
}
.bgm-pv-txt {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 14%;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: #fff;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
  pointer-events: none;
}
.bgm-pv-txt small {
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.bgm-pv-txt b {
  font-size: 15px;
  font-weight: 700;
  font-family: Georgia, serif;
}
.bgm-pv-tag {
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.65);
  color: #fff;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}
.bgm-ov {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.bgm-all {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #004835;
  cursor: pointer;
}
.bgm-all input,
.bgm-tog input {
  width: 18px;
  height: 18px;
  accent-color: #a8dccb;
  flex-shrink: 0;
}
.bgm-sec {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
}
.bgm-sec-h {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: #004835;
}
.bgm-hint {
  margin: 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
}
.bgm-seg {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.bgm-seg button {
  height: 36px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #004835;
  font-size: 13px;
}
.bgm-seg button.on {
  background: #a8dccb;
  border-color: #a8dccb;
  color: #004835;
  font-weight: 600;
}
.bgm-range {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #475569;
}
.bgm-range input {
  flex: 1;
  min-width: 0;
  accent-color: #a8dccb;
}
.bgm-range b {
  min-width: 44px;
  text-align: right;
  color: #004835;
  font-weight: 600;
}
.bgm-slides {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.bgm-sl {
  position: relative;
  aspect-ratio: 9 / 16;
  border-radius: 8px;
  overflow: hidden;
  background: #e2e8f0;
  padding: 0;
}
.bgm-sl img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.bgm-sl-x {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.75);
  color: #fff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.bgm-sl-add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: 1.5px dashed #94a3b8;
  background: #fff;
  color: #64748b;
  font-size: 10px;
  font-weight: 600;
  text-align: center;
}
.bgm-tog {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #004835;
  cursor: pointer;
}
.bgm-fxrow {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.bgm-fxlbl {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: #475569;
}
.bgm-sel {
  height: 36px;
  min-width: 150px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 0 10px;
  font-size: 13px;
  background: #fff;
  color: #004835;
}
.bgm-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
}
.bgm-close {
  height: 40px;
  padding: 0 20px;
  border-radius: 10px;
  background: #a8dccb;
  color: #004835;
  font-weight: 700;
  font-size: 14px;
}
/* Warna tombol footer sengaja tetap (tidak mengikuti Custom Colors / warna brand / warna tombol tema) */
.bgm-close--ghost {
  background: #fff;
  color: #004835;
  border: 1px solid #cbd5e1;
}
.bgm-save {
  background: #a8dccb;
  color: #004835;
}
</style>
