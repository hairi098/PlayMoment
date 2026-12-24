<script setup>
// components/editor/ButtonTargetField.vue
// Pilihan + isian TUJUAN tombol (Lanjut / Maps / Instagram / WhatsApp / Simpan Tanggal / Link).
// Props: draft (objek reaktif: action, url, sdTitle, sdStart, sdEnd, sdPlace, sdNote — ditulis langsung), locked (tujuan terikat data undangan → jenis tidak bisa diganti).
// Pilihan jenis = kisi kartu 3 kolom (tidak ada geser samping / teks terpotong); isian menyesuaikan jenis, lengkap dengan petunjuk & peringatan format.
import { computed } from "vue";
import { BTN_TARGETS, TOGGLE_MAX } from "~/utils/page-defaults";

const props = defineProps({
  draft: { type: Object, required: true },
  locked: { type: Boolean, default: false },
  compact: { type: Boolean, default: false }, // panel "Edit tombol": isian polos di atas, pilihan 3 kolom, keterangan paling bawah
});

const INFO = {
  next: {
    title: "Buka halaman berikutnya",
    hint: "Tombol membawa tamu ke halaman selanjutnya. Tidak ada yang perlu diisi.",
  },
  maps: {
    title: "Link Google Maps",
    hint: "Tempel link lokasi dari Google Maps (tombol Bagikan → Salin link).",
    ph: "https://maps.app.goo.gl/…",
    icon: "i-lucide-map-pin",
    type: "url",
  },
  ig: {
    title: "Akun Instagram",
    hint: "Cukup username, atau tempel link profilnya.",
    ph: "username",
    icon: "i-lucide-at-sign",
    type: "text",
  },
  wa: {
    title: "Nomor WhatsApp",
    hint: "Tamu akan diarahkan ke chat dengan nomor ini. Awali dengan 08… atau 62…",
    ph: "mis. 0812xxxx",
    icon: "i-lucide-phone",
    type: "tel",
  },
  link: {
    title: "Alamat link",
    hint: "Hanya link yang diawali http:// atau https://.",
    ph: "https://…",
    icon: "i-lucide-link",
    type: "url",
  },
  savedate: {
    title: "Detail acara",
    hint: "Tamu menyimpan acara ini ke Google Kalender dengan satu ketukan.",
  },
  toggle: {
    title: "Tampilkan / sembunyikan isi",
    hint: "Isi di bawah tombol tersembunyi sampai tamu mengetuk tombol ini. Ketuk lagi untuk menyembunyikan. Di editor semuanya tetap tampil supaya bisa diedit.",
  },
};

const info = computed(() => INFO[props.draft.action] || INFO.next);
const showUrl = computed(() =>
  ["maps", "ig", "wa", "link"].includes(props.draft.action),
);

// peringatan format (tidak memblokir Simpan, hanya memberi tahu)
const warn = computed(() => {
  const v = String(props.draft.url ?? "").trim();
  if (!v) return "";
  const a = props.draft.action;
  if (a === "wa" && !/^\+?[\d\s\-()]{8,}$/.test(v))
    return "Nomor WhatsApp hanya berisi angka (minimal 8 digit).";
  if ((a === "maps" || a === "link") && !/^https?:\/\//i.test(v))
    return "Link harus diawali http:// atau https://";
  return "";
});
const needStart = computed(
  () => props.draft.action === "savedate" && !props.draft.sdStart,
);

function pick(v) {
  if (props.locked) return;
  props.draft.action = v;
}
</script>

<template>
  <div class="btf" :class="{ compact }">
    <p class="btf-lbl">Jenis tujuan</p>
    <div class="btf-grid" role="radiogroup" aria-label="Jenis tujuan tombol">
      <button
        v-for="t in BTN_TARGETS"
        :key="t.value"
        type="button"
        role="radio"
        class="btf-tile"
        :class="{ on: draft.action === t.value }"
        :aria-checked="draft.action === t.value"
        :disabled="locked && draft.action !== t.value"
        @click="pick(t.value)"
      >
        <UIcon :name="t.icon" class="btf-ico" />
        <span class="btf-name">{{ t.label }}</span>
      </button>
    </div>

    <p v-if="locked" class="btf-lock">
      <UIcon name="i-lucide-lock" /> Tujuan ini terhubung ke data undangan —
      jenisnya tetap, hanya isinya yang bisa diubah.
    </p>

    <div class="btf-card">
      <p class="btf-title">{{ info.title }}</p>

      <template v-if="showUrl">
        <label class="btf-field" :class="{ bad: warn }">
          <UIcon :name="info.icon" class="btf-fico" />
          <input
            v-model="draft.url"
            :type="info.type"
            :inputmode="draft.action === 'wa' ? 'tel' : undefined"
            :placeholder="info.ph"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
          />
        </label>
        <p v-if="warn" class="btf-warn">
          <UIcon name="i-lucide-circle-alert" /> {{ warn }}
        </p>
        <p v-else class="btf-hint">{{ info.hint }}</p>
      </template>

      <template v-else-if="draft.action === 'savedate'">
        <label class="btf-fl"
          >Nama acara
          <input
            v-model="draft.sdTitle"
            class="btf-in"
            type="text"
            placeholder="mis. Pernikahan Anindya & Raka"
          />
        </label>
        <div class="btf-two">
          <label class="btf-fl"
            >Mulai <b>*</b>
            <input
              v-model="draft.sdStart"
              class="btf-in"
              :class="{ bad: needStart }"
              type="datetime-local"
            />
          </label>
          <label class="btf-fl"
            >Selesai
            <input v-model="draft.sdEnd" class="btf-in" type="datetime-local" />
          </label>
        </div>
        <p v-if="needStart" class="btf-warn">
          <UIcon name="i-lucide-circle-alert" /> Waktu mulai wajib diisi agar
          tombol berfungsi.
        </p>
        <p v-else class="btf-hint">
          Selesai dikosongkan = otomatis 2 jam setelah mulai.
        </p>
        <label class="btf-fl"
          >Tempat
          <input
            v-model="draft.sdPlace"
            class="btf-in"
            type="text"
            placeholder="mis. Gedung Serbaguna, Banjarbaru"
          />
        </label>
        <label class="btf-fl"
          >Catatan
          <textarea
            v-model="draft.sdNote"
            class="btf-in"
            rows="2"
            placeholder="Opsional"
          ></textarea>
        </label>
      </template>

      <template v-else-if="draft.action === 'toggle'">
        <div class="btf-step">
          <button
            type="button"
            class="btf-stp"
            aria-label="Kurangi"
            @click="
              draft.toggleN = Math.max(1, (Number(draft.toggleN) || 1) - 1)
            "
          >
            −
          </button>
          <span class="btf-stpv"
            ><b>{{ Number(draft.toggleN) || 1 }}</b> blok di bawah tombol</span
          >
          <button
            type="button"
            class="btf-stp"
            aria-label="Tambah"
            @click="
              draft.toggleN = Math.min(
                TOGGLE_MAX,
                (Number(draft.toggleN) || 1) + 1,
              )
            "
          >
            +
          </button>
        </div>
        <p class="btf-hint">
          {{ info.hint }} Satu Kotak (beserta isinya) dihitung 1 blok; teks,
          foto, atau tombol lepas masing-masing 1 blok.
        </p>
      </template>

      <p v-else class="btf-hint">{{ info.hint }}</p>
    </div>
  </div>
</template>

<style scoped>
.btf {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
}
.btf-lbl {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.btf-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.btf-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 64px;
  padding: 8px 4px;
  border-radius: 12px;
  border: 1.5px solid #e2e8f0;
  background: #fff;
  color: #475569;
  transition:
    border-color 0.12s,
    background 0.12s,
    color 0.12s,
    box-shadow 0.12s;
}
.btf-tile:active {
  transform: scale(0.97);
}
.btf-tile.on {
  border-color: #00664b;
  background: #f0fdfa;
  color: #00664b;
  box-shadow: 0 0 0 3px rgba(0, 102, 75, 0.12);
}
.btf-tile:disabled {
  opacity: 0.4;
}
.btf-ico {
  width: 20px;
  height: 20px;
}
.btf-name {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.15;
  text-align: center;
}

.btf-lock {
  display: flex;
  gap: 6px;
  align-items: flex-start;
  margin: 0;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f1f5f9;
  color: #475569;
  font-size: 12px;
  line-height: 1.4;
}

.btf-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}
.btf-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #004835;
}
.btf-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: #64748b;
}
.btf-warn {
  display: flex;
  gap: 6px;
  align-items: flex-start;
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: #dc2626;
}

.btf-field {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  transition:
    border-color 0.12s,
    box-shadow 0.12s;
}
.btf-field:focus-within {
  border-color: #00664b;
  box-shadow: 0 0 0 3px rgba(0, 102, 75, 0.15);
}
.btf-field.bad {
  border-color: #ef4444;
}
.btf-field.bad:focus-within {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}
.btf-fico {
  flex: none;
  width: 18px;
  height: 18px;
  color: #94a3b8;
}
.btf-field input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 16px;
  color: #0f172a;
}
.btf-field input::placeholder,
.btf-in::placeholder {
  color: #94a3b8;
}

.btf-fl {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}
.btf-fl b {
  color: #dc2626;
}
.btf-in {
  width: 100%;
  min-height: 46px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  font-size: 16px;
  font-weight: 400;
  color: #0f172a;
  outline: 0;
  resize: none;
  transition:
    border-color 0.12s,
    box-shadow 0.12s;
}
.btf-in:focus {
  border-color: #00664b;
  box-shadow: 0 0 0 3px rgba(0, 102, 75, 0.15);
}
.btf-in.bad {
  border-color: #ef4444;
}
.btf-step {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.btf-stp {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  font-size: 22px;
  line-height: 1;
  color: #004835;
}
.btf-stp:active {
  background: #f1f5f9;
}
.btf-stpv {
  flex: 1;
  text-align: center;
  font-size: 14px;
  color: #004835;
}
.btf-two {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 380px) {
  .btf-two {
    grid-template-columns: 1fr;
  }
}

/* ringkas: isi kartu dilepas lalu diurutkan → judul + isian, pilihan jenis, keterangan */
.btf.compact { gap: 10px; }
.btf.compact .btf-card { display: contents; }
.btf.compact .btf-title { order: -3; margin: 0; font-size: 11px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; color: #64748b; }
.btf.compact .btf-card:not(:has(input)) .btf-title { display: none; } /* jenis tanpa isian: tidak perlu judul di atas */
.btf.compact .btf-field, .btf.compact .btf-fl, .btf.compact .btf-two, .btf.compact .btf-step, .btf.compact .btf-warn { order: -2; }
.btf.compact .btf-field { height: 42px; padding: 0 12px; border-width: 1px; border-radius: 10px; }
.btf.compact .btf-fico { display: none; }
.btf.compact .btf-field input, .btf.compact .btf-in { font-size: 14px; }
.btf.compact .btf-in { min-height: 42px; padding: 8px 12px; border-width: 1px; border-radius: 10px; }
.btf.compact .btf-two { grid-template-columns: 1fr; }
.btf.compact .btf-hint { order: 2; }
</style>
