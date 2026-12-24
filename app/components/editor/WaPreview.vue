<script setup>
// Preview tautan WhatsApp (foto + deskripsi), ditampilkan di layar Kirim.
import { ref } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import MediaPicker from "~/components/editor/MediaPicker.vue";

const store = useUndanganStore();
const pickerOpen = ref(false);
function onPicked(url) {
  store.undangan = { ...store.undangan, thumbnailWa: url };
}
</script>

<template>
  <section class="wp">
    <h3 class="wp-h">Tampilan di WhatsApp</h3>
          <!-- WA Preview — meniru bubble chat WhatsApp: kartu link (foto 1.91:1 + judul + deskripsi + domain) -->
          <div class="wa-chat">
          <div class="wa-out">
          <div class="wa-preview-card">
            <!-- Foto landscape full width -->
            <div
              class="wa-preview-img wa-preview-img-upload"
              title="Klik untuk ganti thumbnail"
              @click="pickerOpen = true"
            >
              <img
                v-if="store.undangan.thumbnailWa"
                :src="store.undangan.thumbnailWa"
                alt="thumbnail wa"
              />
              <div v-else class="wa-preview-placeholder">
                <svg
                  width="28"
                  height="28"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="#aaa"
                  stroke-width="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" fill="#aaa" stroke="none" />
                  <path d="m21 15-5-5L5 21" />
                </svg>
                <span>Upload foto thumbnail</span>
                <small>Rasio 1.91:1 (mis. 1200×630)</small>
              </div>
              <div class="wa-thumb-overlay">
                <svg
                  width="20"
                  height="20"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="white"
                  stroke-width="2.5"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>Ganti Foto</span>
              </div>
              <span v-if="store.undangan.thumbnailWa" class="wa-img-chip">Ganti foto</span>
            </div>
            <!-- Teks di bawah foto -->
            <div class="wa-preview-text">
              <strong>{{
                store.undangan.judulPengaturan ||
                store.undangan.judul ||
                "The Wedding Of Adam & Hawa"
              }}</strong>
              <p>
                {{
                  store.undangan.deskripsi ||
                  "Tanpa Mengurangi Rasa Hormat. Kami Bermaksud Mengundang Bapak/Ibu/Saudara/i, Pada Acara Pernikahan Kami."
                }}
              </p>
              <div class="wa-preview-domain">playmoment.id</div>
            </div>
          </div>
          <p class="wa-link-line">https://playmoment.id/{{ store.undangan.domain || "slug-undangan" }}</p>
          <span class="wa-time">10.41
            <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="#53bdeb" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6l3 3 6-7" /><path d="M6 8.5L7.5 9.5l6-7.5" /></svg>
          </span>
          </div>
          </div>
          <p class="wa-hint">Begini tampilan tautan saat dibagikan ke WhatsApp. Ketuk foto untuk menggantinya.</p>
    <label class="wp-label" for="wp-desc">Deskripsi singkat</label>
    <textarea id="wp-desc" v-model="store.undangan.deskripsi" class="wp-desc" rows="3" placeholder="Tanpa Mengurangi Rasa Hormat. Kami Bermaksud Mengundang..." />
    <MediaPicker v-model:open="pickerOpen" deletable @select="onPicked" />
  </section>
</template>

<style scoped>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
.wp { border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; background: #fff; }
.wp-h { margin-bottom: 10px; font-size: 14px; font-weight: 800; color: #004835; }
.wp-label { display: block; margin-bottom: 6px; font-size: 12px; font-weight: 700; color: #475569; }
.wp-desc { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-size: 13px; color: #004835; resize: vertical; outline: none; }
.wp-desc:focus { border-color: #a8dccb; box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.25); }
.wa-chat {
  background-color: #efeae2;
  background-image: radial-gradient(rgba(0, 0, 0, 0.035) 1px, transparent 1px);
  background-size: 14px 14px;
  border-radius: 14px;
  padding: 18px 14px 14px;
  margin-bottom: 8px;
  display: flex;
  justify-content: flex-end;
}
.wa-out {
  position: relative;
  width: min(100%, 320px);
  background: #d9fdd3;
  border-radius: 10px 10px 2px 10px;
  padding: 4px 4px 6px;
  box-shadow: 0 1px 1px rgba(11, 20, 26, 0.13);
}
.wa-out::after {
  content: "";
  position: absolute;
  right: -7px;
  bottom: 0;
  border-left: 8px solid #d9fdd3;
  border-top: 0 solid transparent;
  border-bottom: 9px solid transparent;
}
.wa-preview-card {
  display: flex;
  flex-direction: column;
  border-radius: 7px;
  overflow: hidden;
  background: rgba(11, 20, 26, 0.06);
}
.wa-preview-img {
  width: 100%;
  aspect-ratio: 1.91 / 1;
  background: #e9edef;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}
.wa-preview-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.wa-preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  color: #54656f;
  cursor: pointer;
  border: 1.5px dashed #aebac1;
  border-radius: 8px;
  padding: 12px 18px;
  text-align: center;
  transition: background 0.15s, border-color 0.15s;
}
.wa-preview-placeholder small {
  font-size: 10.5px;
  font-weight: 500;
  color: #667781;
}
.wa-preview-img:hover .wa-preview-placeholder {
  background: rgba(13, 148, 136, 0.08);
  border-color: #007a5a;
  color: #00664b;
}
.wa-img-chip {
  position: absolute;
  right: 8px;
  bottom: 8px;
  font-size: 10.5px;
  font-weight: 700;
  color: #fff;
  background: rgba(11, 20, 26, 0.6);
  padding: 3px 9px;
  border-radius: 99px;
  pointer-events: none;
}
.wa-preview-text {
  padding: 8px 10px 9px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.wa-preview-domain {
  font-size: 11.5px;
  color: #667781;
  margin-top: 2px;
}
.wa-preview-text strong {
  font-size: 13.5px;
  color: #111b21;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
}
.wa-preview-text p {
  font-size: 12.5px;
  color: #667781;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wa-hint {
  margin: 0 0 14px;
  font-size: 12px;
  color: #64748b;
}
.wa-link-line {
  margin: 5px 6px 0;
  font-size: 13px;
  color: #027eb5;
  text-decoration: underline;
  word-break: break-all;
  line-height: 1.35;
}
.wa-time {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 3px;
  margin: 1px 6px 0;
  font-size: 11px;
  color: #667781;
}
/* ── WA Thumbnail Upload Overlay ── */
.wa-preview-img-upload {
  overflow: hidden;
}
.wa-thumb-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.42);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.18s;
  border-radius: inherit;
}
.wa-thumb-overlay span {
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.3px;
}
.wa-preview-img-upload:hover .wa-thumb-overlay {
  opacity: 1;
}
</style>
