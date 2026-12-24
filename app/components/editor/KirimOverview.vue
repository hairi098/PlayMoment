<script setup>
// components/editor/KirimOverview.vue
// Bagian atas layar Kirim (sebelum daftar tamu): judul, ringkasan RSVP, link undangan, template pesan.
// Dipakai bersama oleh modal Kirim di editor dan halaman /kirim.
import { ref, reactive, computed } from "vue";
import WaPreview from "~/components/editor/WaPreview.vue";

const props = defineProps({
  k: { type: Object, required: true }, // hasil useKirimUndangan()
  title: { type: String, default: "Undangan Digital" },
});

const kr = reactive(props.k);
const expanded = ref(false); // pratinjau pesan: ringkas / lengkap
const stats = computed(() => [
  { key: "hadir", label: "Hadir", val: kr.store.tamuHadir },
  { key: "tidak", label: "Tidak hadir", val: kr.store.tamuTidakHadir },
  { key: "belum", label: "Belum konfirmasi", val: kr.tamuBelum },
]);
</script>

<template>
  <div class="ko">
    <!-- Judul -->
    <header class="ko-hero">
      <div class="ko-hero-tx">
        <p class="ko-hero-t">{{ title }}</p>
        <p class="ko-hero-s">Bagikan undangan ke tamu lewat WhatsApp</p>
      </div>
    </header>

    <!-- Ringkasan RSVP -->
    <div
      class="ko-stats"
      role="group"
      aria-label="Ringkasan konfirmasi kehadiran"
    >
      <div v-for="s in stats" :key="s.key" class="ko-stat">
        <b :class="s.key">{{ s.val }}</b>
        <span>{{ s.label }}</span>
      </div>
    </div>

    <!-- Link & personalisasi -->
    <section class="ko-card">
      <h3 class="ko-h"><UIcon name="i-lucide-link" /> Link undangan</h3>
      <div class="ko-linkbox">
        <a
          :href="kr.undanganLink"
          target="_blank"
          rel="noopener"
          class="ko-link"
          :title="kr.undanganLink"
          >{{ kr.undanganLink }}</a
        >
        <button
          type="button"
          class="ko-copy"
          :class="{ done: kr.copied }"
          :aria-label="kr.copied ? 'Pesan tersalin' : 'Salin pesan dan link'"
          @click="kr.copyLink()"
        >
          <UIcon :name="kr.copied ? 'i-lucide-check' : 'i-lucide-copy'" />
        </button>
      </div>

      <label class="ko-label" for="ko-nama"
        >Nama tamu <span>(opsional)</span></label
      >
      <input
        id="ko-nama"
        v-model="kr.namaTamu"
        class="ko-input"
        type="text"
        placeholder="Contoh: Budi &amp; Keluarga"
        autocomplete="off"
      />
      <p class="ko-help">
        Dipakai untuk preview link dan pesan di bawah. Untuk tamu tertentu,
        tambahkan ke daftar tamu agar pesannya personal.
      </p>

      <div class="ko-row">
        <button type="button" class="ko-btn" @click="kr.copyLink()">
          <UIcon :name="kr.copied ? 'i-lucide-check' : 'i-lucide-copy'" />
          {{ kr.copied ? "Tersalin" : "Salin Pesan" }}
        </button>
        <button
          type="button"
          class="ko-btn ko-btn-primary"
          @click="kr.shareUndangan()"
        >
          <UIcon name="i-lucide-share-2" /> Bagikan
        </button>
      </div>
    </section>

    <WaPreview />

    <!-- Template pesan -->
    <section class="ko-card">
      <div class="ko-head">
        <h3 class="ko-h">
          <UIcon name="i-lucide-message-square-text" /> Pesan undangan
        </h3>
        <button type="button" class="ko-edit" @click="kr.openTemplateModal()">
          <UIcon name="i-lucide-pencil" /> Edit
        </button>
      </div>
      <div
        class="ko-preview"
        :class="{ clamp: !expanded }"
        v-html="kr.templatePreview"
      />
      <button
        type="button"
        class="ko-more"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? "Sembunyikan" : "Lihat selengkapnya" }}
        <UIcon
          :name="expanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
        />
      </button>
    </section>
  </div>
</template>

<style scoped>
.ko {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
  font-family: inherit;
}

.ko-hero {
  padding: 0 2px;
}
.ko-hero-tx {
  min-width: 0;
}
.ko-hero-t {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #004835;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ko-hero-s {
  margin: 2px 0 0;
  font-size: 12px;
  color: #64748b;
}

.ko-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
}
.ko-stat {
  padding: 12px 6px;
  text-align: center;
}
.ko-stat + .ko-stat {
  border-left: 1px solid #edf2f7;
}
.ko-stat b {
  display: block;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
}
.ko-stat b.hadir {
  color: #16a34a;
}
.ko-stat b.tidak {
  color: #dc2626;
}
.ko-stat b.belum {
  color: #d97706;
}
.ko-stat span {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.ko-card {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px;
  background: #fff;
}
.ko-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.ko-h {
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 800;
  color: #004835;
}
.ko-head .ko-h {
  margin: 0;
}
.ko-h :deep(svg),
.ko-h .iconify {
  color: #00664b;
}

.ko-linkbox {
  display: flex;
  align-items: stretch;
  margin-bottom: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  overflow: hidden;
}
.ko-link {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  font-size: 12.5px;
  font-weight: 600;
  color: #00664b;
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ko-copy {
  flex: 0 0 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-left: 1px solid #e2e8f0;
  background: #fff;
  color: #475569;
  font-size: 16px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ko-copy:active {
  background: #f1f5f9;
}
.ko-copy.done {
  color: #16a34a;
}

.ko-label {
  display: block;
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  color: #475569;
}
.ko-label span {
  font-weight: 500;
  color: #94a3b8;
}
.ko-input {
  width: 100%;
  box-sizing: border-box;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  font-size: 14px;
  font-family: inherit;
  color: #004835;
  outline: none;
}
.ko-input:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.25);
}
.ko-help {
  margin: 6px 0 14px;
  font-size: 11.5px;
  line-height: 1.55;
  color: #94a3b8;
}

.ko-row {
  display: flex;
  gap: 8px;
}
.ko-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  color: #004835;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}
.ko-btn:active {
  background: #f1f5f9;
}
.ko-btn-primary {
  background: #00664b;
  border-color: #00664b;
  color: #fff;
}
.ko-btn-primary:active {
  background: #004835;
}

.ko-edit {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 6px;
  border: 0;
  background: none;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  color: #00664b;
  cursor: pointer;
}
.ko-preview {
  position: relative;
  padding: 12px;
  border: 1px solid #edf2f7;
  border-radius: 10px;
  background: #f8fafc;
  font-size: 12.5px;
  line-height: 1.7;
  color: #374151;
  overflow: hidden;
}
.ko-preview.clamp {
  max-height: 9.5em;
}
.ko-preview.clamp::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3em;
  background: linear-gradient(to bottom, rgba(248, 250, 252, 0), #f8fafc);
  pointer-events: none;
}
.ko-more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  padding: 2px 0;
  border: 0;
  background: none;
  font-size: 12.5px;
  font-weight: 700;
  font-family: inherit;
  color: #00664b;
  cursor: pointer;
}
</style>
