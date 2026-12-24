<script setup>
// components/themes/TemaPage.vue
// Tampilan tamu untuk tema tipe "page":
//  - Halaman pertama (Opening) = COVER yang menutupi undangan. Klik "Open Invitation" → cover naik pelan ke atas
//    dan isi undangan terlihat di bawahnya (cover tidak ikut jadi bagian scroll).
//  - Halaman lainnya ditumpuk ke bawah dan di-scroll (bukan per halaman).
//  - HP: tiap halaman minimal setinggi layar. Desktop / bingkai preview: ukuran disesuaikan tinggi layar supaya
//    COVER pas satu layar penuh (tanpa scroll); halaman isi tidak dipaksa full-layar, tingginya mengikuti isi.
import {
  ref,
  reactive,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { useElementSize } from "@vueuse/core";
import { useUndanganStore } from "~/stores/useUndanganStore";
import {
  PAGE_STAGE,
  PAGE_FONT_URL,
  ANIMATE_CSS_URL,
  safeUrl,
  pageIconName,
} from "~/utils/page-defaults";
import { useAssetStore } from "~/stores/useAssetStore";
import PageStage from "~/components/themes/PageStage.vue";
import { usePageEditor } from "~/composables/usePageEditor";

// dideklarasikan supaya tidak jatuh jadi atribut HTML di elemen root (dikirim oleh halaman preview)
const props = defineProps({
  previewMode: { type: Boolean, default: false },
  demoMode: { type: Boolean, default: false },
});

useHead({
  link: [
    { rel: "stylesheet", href: PAGE_FONT_URL },
    ...(ANIMATE_CSS_URL ? [{ rel: "stylesheet", href: ANIMATE_CSS_URL }] : []),
  ],
});

const store = useUndanganStore();
usePageEditor().ensurePages(false); // tema baru dipilih → langsung terisi default (tanpa mengubah data yang sudah ada)
// RSVP dimatikan (store.rsvpAktif = false) → halaman yang berisi form RSVP tidak ditampilkan ke tamu
const pages = computed(() =>
  (store.sectionContents.pages?.items ?? []).filter(
    (p) =>
      Array.isArray(p.elements) &&
      p.visible !== false &&
      (store.rsvpAktif !== false || !p.elements.some((e) => e.type === "rsvp")),
  ),
);
const guest = computed(() => store.undangan.namaTamu || "");

// ── cover (halaman pertama) & isi (sisanya) ──
// Cover hanya dipakai kalau ada >1 halaman dan halaman pertama punya tombol "buka halaman berikutnya"
// (kalau tidak, tamu tidak punya cara membukanya → langsung tampil semua).
const hasCover = computed(
  () =>
    pages.value.length > 1 &&
    pages.value[0].elements.some(
      (e) => e.type === "button" && e.action === "next",
    ),
);
const cover = computed(() => (hasCover.value ? pages.value[0] : null));
const rest = computed(() =>
  hasCover.value ? pages.value.slice(1) : pages.value,
);
const opened = ref(false); // klik tombol → true
const coverGone = ref(false); // setelah animasi selesai → cover dilepas dari layar
const isOpen = computed(() => opened.value || !hasCover.value);

// Tipe undangan: "scroll" (gulir ke bawah, default) | "swipe" (geser antar halaman + navigasi ikon di bawah)
const isSwipe = computed(() => store.sectionContents.pages?.mode === "swipe");
const NAV_H = 62; // tinggi bar navigasi bawah (px) pada tipe swipe
const activeIdx = ref(0);

// Klik "Buka Undangan" → layar penuh di semua device (Fullscreen API harus dipicu klik user). Berlaku juga di halaman preview tema;
// hanya dilewati kalau ditampilkan di dalam bingkai (demoMode).
// iPhone Safari tidak mendukung fullscreen untuk halaman web → otomatis diabaikan.
function enterFullscreen() {
  if (props.demoMode || typeof document === "undefined") return;
  const de = document.documentElement;
  const req = de.requestFullscreen || de.webkitRequestFullscreen;
  if (!req || document.fullscreenElement || document.webkitFullscreenElement)
    return;
  try {
    const r = req.call(de);
    r && r.catch && r.catch(() => {});
  } catch {
    /* tidak didukung → abaikan */
  }
}
function exitFullscreen() {
  if (typeof document === "undefined") return;
  const ex = document.exitFullscreen || document.webkitExitFullscreen;
  if ((document.fullscreenElement || document.webkitFullscreenElement) && ex) {
    try {
      const r = ex.call(document);
      r && r.catch && r.catch(() => {});
    } catch {
      /* abaikan */
    }
  }
}

function openInvitation() {
  if (opened.value) return;
  opened.value = true;
  PlayMusic(); // klik tombol = interaksi user → browser mengizinkan musik berbunyi
  enterFullscreen();
  scrollEl.value && (scrollEl.value.scrollTop = 0);
  setTimeout(() => {
    coverGone.value = true;
  }, 1100);
}

// ── musik latar (sistem musik yang sama dengan editor: store.undangan.musikUrl + store.musikAktif) ──
// Tombol musik tampil selama fitur Music aktif. Lagu dipilih di editor (Music → Pilih); tanpa lagu terpilih
// tombol tetap tampil: di preview tema memakai lagu pertama dari koleksi asset sebagai contoh.
const assetStore = useAssetStore();
const musicIsOn = ref(true); // keinginan tamu (tombol)
const isPlaying = ref(false); // benar-benar sedang berbunyi
const trackUrl = computed(
  () =>
    store.undangan.musikUrl ||
    (props.demoMode || props.previewMode
      ? assetStore.musikAsset?.[0]?.url || ""
      : ""),
);
const showMusicBtn = computed(() => store.musikAktif !== false);
const hasMusic = computed(() => showMusicBtn.value && !!trackUrl.value);
let bgAudio = null;
function loadMusic(url) {
  bgAudio?.pause();
  bgAudio = null;
  isPlaying.value = false;
  if (!url || typeof Audio === "undefined") return;
  bgAudio = new Audio(url);
  bgAudio.loop = true;
  bgAudio.volume = 0.5;
  bgAudio.addEventListener("Play", () => {
    isPlaying.value = true;
  });
  bgAudio.addEventListener("pause", () => {
    isPlaying.value = false;
  });
}
function PlayMusic() {
  if (bgAudio && hasMusic.value && musicIsOn.value)
    bgAudio.Play().catch(() => {});
}
function toggleMusic() {
  musicIsOn.value = !musicIsOn.value; // watcher di bawah yang memutar / menjeda
}
watch(trackUrl, (url) => {
  loadMusic(url);
  PlayMusic();
});
watch([musicIsOn, () => store.musikAktif], () => {
  if (!bgAudio) return;
  if (hasMusic.value && musicIsOn.value) bgAudio.Play().catch(() => {});
  else bgAudio.pause();
});
// Kalau tidak ada cover (tidak ada tombol buka), musik mulai di sentuhan/klik pertama tamu
function firstTouch() {
  PlayMusic();
}

// ── ukuran ──
// HP: penuh lebar (maks 480px). Desktop (≥768px) & bingkai HP preview: skala dibatasi juga oleh tinggi layar,
// jadi satu halaman 360×640 selalu muat di layar → cover tidak perlu di-scroll ke bawah.
const rootEl = ref(null);
const scrollEl = ref(null);
const { width: w, height: h } = useElementSize(rootEl);
const fitHeight = computed(() => props.demoMode || w.value >= 768);
const widthScale = computed(
  () => Math.min(w.value || PAGE_STAGE.width, 480) / PAGE_STAGE.width,
);
const viewH = computed(() =>
  Math.max(0, (h.value || PAGE_STAGE.height) - (isSwipe.value ? NAV_H : 0)),
);
const heightScale = computed(
  () => (viewH.value || PAGE_STAGE.height) / PAGE_STAGE.height,
);
const scale = computed(() =>
  fitHeight.value
    ? Math.min(widthScale.value, heightScale.value)
    : widthScale.value,
);
const colW = computed(() => PAGE_STAGE.width * scale.value);
// tombol musik sejajar dengan tepi kanan kolom undangan (di layar lebar kolom ada di tengah)
// ── watermark PlayMoment (diatur admin lewat store.showLogoWatermark / showMusikWatermark) ──
const showLogoWm = computed(() => store.showLogoWatermark !== false);
const showMusikWm = computed(
  () =>
    store.showMusikWatermark !== false &&
    store.musikAktif !== false &&
    !!store.undangan.musik,
);
const wmBottom = computed(() =>
  isSwipe.value && isOpen.value ? NAV_H + 8 : 8,
);
const musicRight = computed(
  () => Math.max(0, ((w.value || colW.value) - colW.value) / 2) + 12,
);
// Cover (dan semua halaman di HP): tinggi logis minimum = layar penuh.
// Halaman isi di desktop: tinggi minimum = proporsi desain (640) → tidak dipaksa full-layar, memanjang sesuai isi.
const minH = computed(() =>
  Math.max(PAGE_STAGE.height, (h.value || PAGE_STAGE.height) / scale.value),
);
// Halaman isi (HP & desktop): tidak dipaksa full-layar → tingginya mengikuti isi (min. proporsi desain), scroll bebas.
// Tipe swipe: tiap halaman minimal setinggi area di atas bar navigasi (satu layar per halaman).
const restMinH = computed(() =>
  isSwipe.value
    ? Math.max(PAGE_STAGE.height, viewH.value / scale.value)
    : PAGE_STAGE.height,
);
const measured = reactive({}); // id halaman → tinggi isi (logis)
const secH = (p, min) => Math.max(min, measured[p.id] || 0) * scale.value;
// Latar DI LUAR kolom undangan (sisi kiri/kanan di desktop) = warna polos default, bukan foto latar halaman.
// Foto latar hanya tampil di dalam kolom undangan. Ganti warnanya di sini kalau mau.
const OUTER_BG = "#e9e6e1";
// latar di dalam kolom undangan (warna + foto latar halaman)
const bgOf = (pg) => {
  const img = safeUrl(pg?.bg?.image);
  return {
    backgroundColor: pg?.bg?.color || "#fff",
    ...(img
      ? {
          backgroundImage: `url("${img}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : {}),
  };
};

// ── halaman yang sudah terlihat (memulai animasi) & halaman aktif (titik navigasi) ──
const seen = reactive({});
const secEls = {};
let io = null;
// animasi halaman isi baru jalan setelah undangan dibuka
const isActive = (p) =>
  cover.value && p.id === cover.value.id ? true : isOpen.value && !!seen[p.id];

function bindSection(el, id) {
  if (!el) {
    if (io && secEls[id]) io.unobserve(secEls[id]);
    delete secEls[id];
    return;
  }
  if (secEls[id] === el) return;
  secEls[id] = el;
  el.dataset.pid = id;
  io?.observe(el);
}

onMounted(() => {
  loadMusic(trackUrl.value);
  if (
    !store.undangan.musikUrl &&
    (props.demoMode || props.previewMode) &&
    !assetStore.musikAsset?.length
  )
    assetStore.loadAssets?.().catch(() => {});
  window.addEventListener("pointerdown", firstTouch, { once: true });
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) seen[e.target.dataset.pid] = true;
        }),
      { root: scrollEl.value, threshold: 0.15 },
    );
    Object.values(secEls).forEach((el) => io.observe(el));
  } else {
    pages.value.forEach((p) => {
      seen[p.id] = true;
    });
  }
  if (rest.value[0]) seen[rest.value[0].id] = true;
});
onBeforeUnmount(() => {
  cancelAnimationFrame(swipeRaf);
  exitFullscreen();
  io?.disconnect();
  window.removeEventListener("pointerdown", firstTouch);
  bgAudio?.pause();
  bgAudio = null;
});

function go(i) {
  const p = rest.value[i];
  const el = p && secEls[p.id];
  if (!el) return;
  if (isSwipe.value)
    scrollEl.value?.scrollTo({ left: el.offsetLeft, behavior: "smooth" });
  else scrollEl.value?.scrollTo({ top: el.offsetTop, behavior: "smooth" });
}
// swipe: hitung halaman aktif dari posisi geser (untuk menyorot ikon di bar bawah)
let swipeRaf = 0;
function onSwipeScroll() {
  if (!isSwipe.value || swipeRaf) return;
  swipeRaf = requestAnimationFrame(() => {
    swipeRaf = 0;
    const el = scrollEl.value;
    if (!el || !el.clientWidth) return;
    activeIdx.value = Math.min(
      rest.value.length - 1,
      Math.max(0, Math.round(el.scrollLeft / el.clientWidth)),
    );
  });
}
// Aksi tombol: buka undangan (di cover) / scroll ke halaman berikutnya / buka link / WhatsApp (href sudah disaring → hanya http(s))
function onAction({ action, href }, i, isCover = false) {
  if (action === "next") return isCover ? openInvitation() : go(i + 1);
  if (href) window.open(href, "_blank", "noopener,noreferrer");
}
</script>

<template>
  <div
    ref="rootEl"
    class="tp-root"
    :class="{ demo: demoMode }"
    :style="{ background: OUTER_BG }"
  >
    <!-- ISI UNDANGAN (di bawah cover) -->
    <div
      ref="scrollEl"
      class="tp-scroll"
      :class="{ locked: !isOpen, swipe: isSwipe }"
      :style="
        isSwipe
          ? { width: colW + 'px', height: `calc(100% - ${NAV_H}px)` }
          : null
      "
      @scroll.passive="onSwipeScroll"
    >
      <div
        class="tp-col tp-col-main"
        :class="{ 'tp-track': isSwipe }"
        :style="
          isSwipe
            ? null
            : {
                width: colW + 'px',
                backgroundColor: rest[rest.length - 1]?.bg?.color || '#fff',
              }
        "
      >
        <section
          v-for="(p, i) in rest"
          :key="p.id"
          :ref="(el) => bindSection(el, p.id)"
          class="tp-sec"
          :class="{ 'tp-slide': isSwipe }"
          :style="
            isSwipe
              ? null
              : {
                  height: secH(p, restMinH) + 'px',
                  background: p.bg?.color || '#fff',
                }
          "
        >
          <!-- swipe: tiap halaman bisa digulir ke bawah sendiri kalau isinya lebih tinggi dari layar -->
          <div
            v-if="isSwipe"
            class="tp-slide-in"
            :style="{
              height: secH(p, restMinH) + 'px',
              background: p.bg?.color || '#fff',
            }"
          >
            <PageStage
              :page="p"
              :scale="scale"
              :height="restMinH"
              :guest="guest"
              :data="store.undangan"
              :demo="demoMode || previewMode"
              grow
              :active="isActive(p)"
              @measure="measured[p.id] = $event"
              @action="onAction($event, i)"
            />
          </div>
          <PageStage
            v-else
            :page="p"
            :scale="scale"
            :height="restMinH"
            :guest="guest"
            :data="store.undangan"
            :demo="demoMode || previewMode"
            grow
            :active="isActive(p)"
            @measure="measured[p.id] = $event"
            @action="onAction($event, i)"
          />
        </section>
      </div>
    </div>

    <!-- NAVIGASI BAWAH (tipe swipe): tombol ikon per halaman, ikon dipilih di editor -->
    <nav
      v-if="isSwipe && isOpen && rest.length"
      class="tp-nav"
      :style="{ width: colW + 'px', height: NAV_H + 'px' }"
      aria-label="Navigasi halaman"
    >
      <button
        v-for="(p, i) in rest"
        :key="p.id"
        type="button"
        class="tp-nav-btn"
        :class="{ on: activeIdx === i }"
        :aria-label="p.name"
        :aria-current="activeIdx === i ? 'page' : undefined"
        @click.stop="go(i)"
      >
        <UIcon :name="`i-lucide-${pageIconName(p)}`" class="tp-nav-ico" />
        <span class="tp-nav-lbl">{{ p.name }}</span>
      </button>
    </nav>

    <!-- COVER: menutupi KOLOM undangan saja, naik pelan saat dibuka (latar luar di desktop tidak ikut bergerak) -->
    <div v-if="cover && !coverGone" class="tp-cover">
      <div
        class="tp-cover-panel"
        :class="{ open: opened }"
        :style="{ width: colW + 'px', ...bgOf(cover) }"
      >
        <div class="tp-cover-scroll">
          <div class="tp-col" :style="{ width: colW + 'px' }">
            <section
              class="tp-sec"
              :style="{
                height: secH(cover, minH) + 'px',
                background: cover.bg?.color || '#fff',
              }"
            >
              <PageStage
                :page="cover"
                :scale="scale"
                :height="minH"
                :guest="guest"
                :data="store.undangan"
                :demo="demoMode || previewMode"
                grow
                @measure="measured[cover.id] = $event"
                @action="onAction($event, 0, true)"
              />
            </section>
          </div>
        </div>
      </div>
    </div>

    <!-- WATERMARK (Editor 2): logo PlayMoment & nama musik, ikut toggle admin -->
    <div
      v-if="(showLogoWm || showMusikWm) && isOpen"
      class="tp-wm"
      :style="{ width: colW + 'px', bottom: wmBottom + 'px' }"
    >
      <span v-if="showMusikWm" class="tp-wm-pill"
        >♪ {{ store.undangan.musik }}</span
      >
      <a
        v-if="showLogoWm"
        class="tp-wm-pill"
        href="https://Playmoment.id"
        target="_blank"
        rel="noopener noreferrer"
        >Dibuat dengan PlayMoment</a
      >
    </div>

    <!-- TOMBOL MUSIK (di atas cover & isi) -->
    <button
      v-if="showMusicBtn"
      type="button"
      class="tp-music"
      :class="{ off: !musicIsOn, Playing: isPlaying && musicIsOn }"
      :style="{ right: musicRight + 'px' }"
      :aria-label="musicIsOn ? 'Matikan musik' : 'Nyalakan musik'"
      :title="musicIsOn ? 'Matikan musik' : 'Nyalakan musik'"
      @click.stop="toggleMusic"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
        <line
          v-if="!musicIsOn"
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          stroke-width="2.5"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.tp-root {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
}
.tp-root.demo {
  height: 100%;
} /* di dalam bingkai HP (preview-tema) */
.tp-scroll {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.tp-scroll.locked {
  overflow: hidden;
} /* sebelum dibuka, isi tidak bisa di-scroll */
.tp-scroll::-webkit-scrollbar,
.tp-cover-scroll::-webkit-scrollbar {
  display: none;
}
.tp-col {
  position: relative;
  margin: 0 auto;
}
.tp-sec {
  position: relative;
  overflow: hidden;
}

.tp-col-main {
  min-height: 100%;
}

/* ── tipe swipe: geser horizontal per halaman (scroll-snap), bar ikon di bawah ── */
.tp-scroll.swipe {
  margin: 0 auto;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
}
.tp-scroll.swipe.locked {
  overflow: hidden;
}
.tp-track {
  display: flex;
  width: auto;
  min-height: 0;
  height: 100%;
}
.tp-slide {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
}
.tp-slide::-webkit-scrollbar {
  display: none;
}
.tp-slide-in {
  position: relative;
  width: 100%;
  overflow: hidden;
}
.tp-nav {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 15;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 2px;
  padding: 6px 6px 8px;
  box-sizing: border-box;
  overflow-x: auto;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(6px);
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  scrollbar-width: none;
}
.tp-nav::-webkit-scrollbar {
  display: none;
}
.tp-nav-btn {
  flex: 1 0 auto;
  min-width: 52px;
  max-width: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 4px 6px;
  border-radius: 12px;
  color: #94a3b8;
  transition:
    color 0.2s,
    background 0.2s;
}
.tp-nav-btn.on {
  color: #b76b78;
  background: rgba(183, 107, 120, 0.12);
}
.tp-nav-ico {
  font-size: 22px;
}
.tp-nav-lbl {
  max-width: 100%;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* pembungkus cover: transparan & tidak menangkap klik; yang bergerak hanya panel selebar kolom undangan */
.tp-cover {
  position: absolute;
  inset: 0;
  z-index: 10;
  overflow: hidden;
  pointer-events: none;
}
.tp-cover-panel {
  position: relative;
  height: 100%;
  margin: 0 auto;
  pointer-events: auto;
  transform: translateY(0);
  transition: transform 1s cubic-bezier(0.7, 0, 0.2, 1);
  will-change: transform;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
}
.tp-cover-panel.open {
  transform: translateY(-100%);
  pointer-events: none;
}
.tp-cover-scroll {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
}

.tp-wm {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  z-index: 16;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  pointer-events: none;
}
.tp-wm-pill {
  pointer-events: auto;
  max-width: 90%;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.4;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tp-music {
  position: absolute;
  top: 14px;
  z-index: 20;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.85);
  color: #b76b78;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(4px);
  transition: transform 0.15s;
}
.tp-music:active {
  transform: scale(0.92);
}
.tp-music.Playing svg {
  animation: tp-spin 4s linear infinite;
}
.tp-music.off {
  color: #94a3b8;
}
@keyframes tp-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
