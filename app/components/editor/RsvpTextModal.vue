<script setup>
// components/editor/RsvpTextModal.vue
// Modal isian TEKS RSVP (teks tombol kirim · pesan setelah terkirim · teks tombol pembuka) — dibuka dari bar alat "Teks" / "Tampilan" (tools/RsvpToolSheet).
// Kenapa modal: kolom teks memunculkan keyboard; kalau diisi di bar alat bawah, halaman yang sedang diedit tertutup keyboard.
// Isian ditampung di salinan (draft); baru ditulis ke RSVP saat "Simpan". "Batal" / X / Back = tidak ada yang berubah.
//
// SOLUSI KEYBOARD: modal mengikuti visualViewport (area yang benar-benar kelihatan di atas keyboard): kartu ikut mengecil, isinya bisa
// di-scroll, tombol Simpan tetap terlihat, kolom yang sedang diketik otomatis digulir ke tengah. Kolom tidak fokus sendiri saat modal
// dibuka (keyboard baru muncul kalau kolom diketuk); Enter = tutup keyboard.
import { ref, reactive, computed, watch, onBeforeUnmount } from "vue";
import { useBackClose } from "~/composables/useBackClose";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({
  el: { type: Object, required: true }, // elemen RSVP (objek reaktif di store)
});

useBackClose(open, () => {
  open.value = false;
});

const draft = reactive({ label: "", doneText: "", openLabel: "" });
const isButton = computed(() => (props.el.display || props.el.disPlay) === "button");
const dirty = computed(
  () =>
    draft.label !== (props.el.label ?? "") ||
    draft.doneText !== (props.el.doneText ?? "") ||
    draft.openLabel !== (props.el.openLabel ?? ""),
);

function apply() {
  props.el.label = String(draft.label ?? "").trim() || "Kirim RSVP";
  props.el.doneText = draft.doneText;
  props.el.openLabel = isButton.value
    ? String(draft.openLabel ?? "").trim() || "Konfirmasi Kehadiran"
    : String(draft.openLabel ?? "").trim();
}
function blurNow() {
  document.activeElement?.blur?.();
}
function save() {
  blurNow();
  apply();
  open.value = false;
}
function cancel() {
  blurNow();
  open.value = false;
}
function onBackdrop() {
  if (!dirty.value) cancel();
} // ada isian belum disimpan → ketuk di luar tidak menutup (ketikan tidak hilang)
function onEnter(e) {
  e.target.blur();
} // Enter = selesai mengetik, keyboard menutup

// ── ruang yang kelihatan di atas keyboard ──
const vv = ref({
  top: 0,
  height: typeof window === "undefined" ? 0 : window.innerHeight,
});
function syncVV() {
  const v = window.visualViewport;
  vv.value = v
    ? { top: v.offsetTop, height: v.height }
    : { top: 0, height: window.innerHeight };
  if (window.innerHeight - (v?.height ?? window.innerHeight) > 140) reveal();
}
const ovStyle = computed(() => ({
  top: `${vv.value.top}px`,
  height: `${vv.value.height}px`,
}));
const bodyEl = ref(null);
let revealT = null;
function reveal() {
  clearTimeout(revealT);
  revealT = setTimeout(() => {
    const a = document.activeElement;
    if (a && bodyEl.value?.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName))
      a.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 120);
}
function onFocusIn(e) {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) reveal();
}

let prevOverflow = "";
watch(
  open,
  (v) => {
    if (typeof window === "undefined") return;
    if (v) {
      draft.label = props.el.label ?? "";
      draft.doneText = props.el.doneText ?? "";
      draft.openLabel = props.el.openLabel ?? "";
      syncVV();
      window.visualViewport?.addEventListener("resize", syncVV);
      window.visualViewport?.addEventListener("scroll", syncVV);
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    } else teardown();
  },
  { immediate: true },
);
function teardown() {
  window.visualViewport?.removeEventListener("resize", syncVV);
  window.visualViewport?.removeEventListener("scroll", syncVV);
  document.body.style.overflow = prevOverflow;
  clearTimeout(revealT);
}
onBeforeUnmount(() => {
  if (open.value) teardown();
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="rtm-ov"
      :style="ovStyle"
      @click.self="onBackdrop"
      @keydown.esc="cancel"
    >
      <section
        class="rtm-card"
        role="dialog"
        aria-modal="true"
        aria-label="Teks RSVP"
        @focusin="onFocusIn"
      >
        <header class="rtm-head">
          <h2 class="rtm-title">Teks RSVP</h2>
          <button
            type="button"
            class="rtm-x"
            aria-label="Tutup tanpa menyimpan"
            @click="cancel"
          >
            <UIcon name="i-lucide-x" />
          </button>
        </header>

        <div ref="bodyEl" class="rtm-body">
          <label class="rtm-field">
            <span class="rtm-lbl">Teks tombol kirim</span>
            <input
              v-model="draft.label"
              type="text"
              class="rtm-input"
              placeholder="Kirim RSVP"
              maxlength="30"
              enterkeyhint="done"
              autocomplete="off"
              aria-label="Teks tombol kirim"
              @keydown.enter.prevent="onEnter"
            />
          </label>
          <label class="rtm-field">
            <span class="rtm-lbl">Pesan setelah terkirim</span>
            <input
              v-model="draft.doneText"
              type="text"
              class="rtm-input"
              placeholder="Pesan untuk tamu setelah mengirim"
              maxlength="120"
              enterkeyhint="done"
              autocomplete="off"
              aria-label="Pesan setelah terkirim"
              @keydown.enter.prevent="onEnter"
            />
          </label>
          <label v-if="isButton" class="rtm-field">
            <span class="rtm-lbl">Teks tombol pembuka</span>
            <input
              v-model="draft.openLabel"
              type="text"
              class="rtm-input"
              placeholder="Konfirmasi Kehadiran"
              maxlength="40"
              enterkeyhint="done"
              autocomplete="off"
              aria-label="Teks tombol pembuka"
              @keydown.enter.prevent="onEnter"
            />
          </label>
        </div>

        <footer class="rtm-foot">
          <button type="button" class="rtm-cancel" @click="cancel">
            Batal
          </button>
          <button type="button" class="rtm-ok" @click="save">Simpan</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
/* di atas overlay edit elemen (100005), di bawah modal warna/animasi (100030) */
.rtm-ov {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 100012;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  box-sizing: border-box;
  background: rgba(15, 23, 42, 0.5);
  overscroll-behavior: contain;
}
.rtm-card {
  width: 100%;
  max-width: 460px;
  max-height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.3);
  overflow: hidden;
}
.rtm-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 8px 4px 18px;
}
.rtm-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #004835;
}
.rtm-x {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #475569;
  font-size: 20px;
  -webkit-tap-highlight-color: transparent;
}
.rtm-x:active {
  background: #f1f5f9;
}
.rtm-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 8px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.rtm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.rtm-lbl {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}
/* 16px supaya iOS tidak memperbesar halaman saat kolom difokus */
.rtm-input {
  width: 100%;
  box-sizing: border-box;
  height: 44px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 0 12px;
  font-size: 16px;
  color: #004835;
  background: #fff;
}
.rtm-input:focus {
  outline: none;
  border-color: #00664b;
  box-shadow: 0 0 0 3px rgba(0, 102, 75, 0.18);
}
.rtm-foot {
  flex: none;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid #e2e8f0;
  background: #fff;
}
.rtm-cancel {
  height: 44px;
  padding: 0 18px;
  border-radius: 12px;
  background: #e2e8f0;
  color: #004835;
  font-weight: 600;
  font-size: 14px;
}
.rtm-cancel:active {
  background: #cbd5e1;
}
.rtm-ok {
  height: 44px;
  padding: 0 22px;
  border-radius: 12px;
  background: #00664b;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
}
.rtm-ok:active {
  background: #004835;
}
@media (max-width: 480px) {
  .rtm-foot button {
    flex: 1;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .rtm-card {
    animation: rtm-pop 0.18s ease-out;
  }
}
@keyframes rtm-pop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
