<template>
  <div class="pes-wrap">
    <!-- Toast -->
    <Transition name="fade">
      <div v-if="toastMsg" class="adm-toast">{{ toastMsg }}</div>
    </Transition>

    <!-- Ringkasan -->
    <div class="ps-stats">
      <button
        v-for="k in ringkas"
        :key="k.key"
        type="button"
        class="adm-card ps-stat"
        :class="{ on: cepat === k.key, warn: k.key === 'telat' && k.n }"
        :aria-pressed="cepat === k.key"
        @click="pilihCepat(k.key)"
      >
        <span class="ps-stat-l">{{ k.label }}</span>
        <strong>{{ k.n }}</strong>
        <span class="ps-stat-s">{{ rupiah(k.total) }}</span>
      </button>
    </div>

    <div class="adm-card ps-card">
      <!-- Tab status -->
      <div class="ps-tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          :class="{ on: filterStatus === t.key }"
          @click="
            filterStatus = t.key;
            cepat = '';
          "
        >
          {{ t.label }} <b>{{ t.num }}</b>
        </button>
      </div>

      <!-- Filter -->
      <div class="ps-filter">
        <div class="ps-search">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            class="adm-input ps-cari"
            v-model="search"
            placeholder="Cari nama, email, HP, atau invoice"
          />
        </div>
        <select class="adm-select" v-model="filterPaket" aria-label="Paket">
          <option v-for="p in paketFilterOptions" :key="p || 'all'" :value="p">
            {{ p || "Semua paket" }}
          </option>
        </select>
        <select class="adm-select" v-model.number="hari" aria-label="Periode">
          <option :value="0">Semua waktu</option>
          <option :value="1">24 jam terakhir</option>
          <option :value="7">7 hari terakhir</option>
          <option :value="30">30 hari terakhir</option>
        </select>
        <select class="adm-select" v-model="urut" aria-label="Urutan">
          <option value="baru">Terbaru</option>
          <option value="lama">Terlama</option>
          <option value="besar">Total terbesar</option>
        </select>
        <div class="ps-tools">
          <button
            type="button"
            class="adm-btn adm-btn-outline adm-btn-sm"
            :disabled="!filtered.length"
            @click="unduh(filtered)"
          >
            Unduh CSV
          </button>
          <button
            type="button"
            class="adm-btn adm-btn-outline adm-btn-sm"
            :disabled="!filtered.length || modePilih"
            @click="modePilih = true"
          >
            Pilih
          </button>
        </div>
      </div>

      <!-- Aksi massal -->
      <div v-if="modePilih" class="ps-bulk">
        <label
          ><input
            type="checkbox"
            :checked="semuaDipilih"
            :disabled="!paginated.length"
            @change="pilihHalaman($event.target.checked)"
          />
          Pilih halaman ini</label
        >
        <template v-if="dipilih.length">
          <b>{{ dipilih.length }} dipilih</b>
          <button type="button" class="ps-link" @click="unduh(dipilih)">
            Unduh CSV
          </button>
          <button
            v-if="dipilih.some(isAwaiting)"
            type="button"
            class="ps-link ps-merah"
            :disabled="massal"
            @click="tolakMassal"
          >
            {{ massal ? "Memproses…" : "Tolak yang menunggu" }}
          </button>
          <button
            type="button"
            class="ps-link ps-merah"
            :disabled="massal"
            @click="hapusMassal"
          >
            {{ massal ? "Memproses…" : "Hapus" }}
          </button>
        </template>
        <button
          type="button"
          class="ps-link ps-batal"
          :disabled="massal"
          @click="selesaiPilih"
        >
          Selesai
        </button>
      </div>

      <!-- Daftar -->
      <div class="ps-row ps-head" aria-hidden="true">
        <span class="c-who">Pembeli</span><span class="c-inv">Invoice</span
        ><span class="c-waktu">Waktu</span
        ><span class="c-total ps-total">Total</span
        ><span class="c-status">Status</span><span class="c-aksi"></span>
      </div>
      <!-- Data hanya ada di browser: render di client supaya tidak bentrok saat hydration -->
      <ClientOnly>
        <ul class="ps-list">
          <li
            v-for="p in paginated"
            :key="p.id"
            class="ps-row"
            :class="{ sel: centang.includes(p.id) }"
            @click="klikBaris(p)"
          >
            <div class="ps-banner" :class="kelasPaket(p.paket)">
              <b>Paket {{ p.paket }}</b>
              <span>{{ infoPaket(p.paket) }}</span>
            </div>
            <div class="ps-who c-who">
              <input
                v-if="modePilih"
                type="checkbox"
                v-model="centang"
                :value="p.id"
                :aria-label="'Pilih pesanan ' + p.nama"
                @click.stop
              />
              <span class="ps-avatar" aria-hidden="true">{{
                inisial(p.nama)
              }}</span>
              <div>
                <p>
                  {{ p.nama }}
                  <span v-if="riwayat(p).length" class="ps-ulang"
                    >{{ riwayat(p).length + 1 }} pesanan</span
                  >
                </p>
                <small>{{ p.email }}</small>
              </div>
            </div>
            <div class="c-inv">
              <p class="ps-kode">{{ p.invoiceCode || "#" + p.id }}</p>
            </div>
            <div class="c-waktu">
              <small>{{ formatWaktu(p.tanggal) }}</small>
              <small v-if="isAwaiting(p) && lama(p)" class="ps-wait"
                >Menunggu {{ lama(p) }}</small
              >
            </div>
            <p class="ps-total c-total">{{ rupiah(p.total) }}</p>
            <div class="c-status">
              <span class="ps-badge" :class="'st-' + nada(p.status)">{{
                statusLabel[p.status] || p.status
              }}</span>
            </div>
            <div class="ps-aksi c-aksi" @click.stop>
              <button
                v-if="isAwaiting(p)"
                type="button"
                class="adm-btn adm-btn-teal adm-btn-sm"
                @click="bukaKonfirmasi(p)"
              >
                Konfirmasi
              </button>
              <button
                type="button"
                class="adm-btn adm-btn-outline adm-btn-sm"
                @click="lihat(p)"
              >
                Detail
              </button>
            </div>
          </li>
        </ul>
        <div key="kosong" v-if="!paginated.length" class="ps-kosong">
          <strong>Tidak ada pesanan yang cocok</strong>
          <span>Coba ubah kata pencarian atau filter di atas.</span>
        </div>
      </ClientOnly>

      <div class="ps-page">
        <span>{{ filtered.length }} pesanan · {{ rupiah(jumlah) }}</span>
        <div class="ps-pager">
          <button
            class="adm-btn adm-btn-outline adm-btn-sm"
            :disabled="page <= 1"
            @click="page--"
          >
            ‹ Sebelumnya
          </button>
          <span>{{ page }} / {{ totalPages }}</span>
          <button
            class="adm-btn adm-btn-outline adm-btn-sm"
            :disabled="page >= totalPages"
            @click="page++"
          >
            Berikutnya ›
          </button>
        </div>
      </div>
    </div>

    <!-- Detail -->
    <Transition name="fade">
      <div
        v-if="selectedPesanan"
        class="dr-back"
        @click.self="selectedPesanan = null"
      >
        <div
          class="dr"
          role="dialog"
          aria-modal="true"
          aria-label="Detail pesanan"
        >
          <header class="dr-head">
            <div>
              <h3>
                {{
                  selectedPesanan.invoiceCode ||
                  "Pesanan #" + selectedPesanan.id
                }}
              </h3>
              <small>{{ formatWaktu(selectedPesanan.tanggal) }}</small>
            </div>
            <span
              class="ps-badge"
              :class="'st-' + nada(selectedPesanan.status)"
              >{{
                statusLabel[selectedPesanan.status] || selectedPesanan.status
              }}</span
            >
            <button
              type="button"
              class="dr-x"
              aria-label="Pesanan sebelumnya"
              :disabled="posisi <= 0"
              @click="geser(-1)"
            >
              ‹
            </button>
            <button
              type="button"
              class="dr-x"
              aria-label="Pesanan berikutnya"
              :disabled="posisi < 0 || posisi >= filtered.length - 1"
              @click="geser(1)"
            >
              ›
            </button>
            <button
              type="button"
              class="dr-x"
              aria-label="Tutup"
              @click="selectedPesanan = null"
            >
              ✕
            </button>
          </header>
          <div class="ps-banner" :class="kelasPaket(selectedPesanan.paket)">
            <b>Paket {{ selectedPesanan.paket }}</b>
            <span>{{ infoPaket(selectedPesanan.paket) }}</span>
          </div>

          <div class="dr-body">
            <ol class="dr-alur">
              <li class="ok">
                Pesanan dibuat<small>{{
                  formatWaktu(selectedPesanan.tanggal)
                }}</small>
              </li>
              <li v-if="selectedPesanan.status === 'batal'" class="batal">
                Dibatalkan
              </li>
              <li v-else-if="isAwaiting(selectedPesanan)">
                Menunggu konfirmasi<small>{{ lama(selectedPesanan) }}</small>
              </li>
              <li v-else class="ok">
                {{
                  statusLabel[selectedPesanan.status] || selectedPesanan.status
                }}<small v-if="selectedPesanan.confirmedAt">{{
                  formatWaktu(selectedPesanan.confirmedAt)
                }}</small>
              </li>
            </ol>
            <section>
              <h4>Pembeli</h4>
              <p class="dr-nama">{{ selectedPesanan.nama }}</p>
              <small>{{ selectedPesanan.email }}</small>
              <small>{{ selectedPesanan.hp || "Nomor HP belum ada" }}</small>
              <div class="dr-row-btn">
                <a
                  v-if="nomorWa(selectedPesanan)"
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  :href="linkWa(selectedPesanan)"
                  target="_blank"
                  rel="noopener"
                  >WhatsApp</a
                >
                <a
                  v-if="selectedPesanan.email"
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  :href="'mailto:' + selectedPesanan.email"
                  >Email</a
                >
                <button
                  v-if="selectedPesanan.invoiceCode"
                  type="button"
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  @click="salin(selectedPesanan)"
                >
                  Salin link invoice
                </button>
              </div>
            </section>

            <section v-if="nomorWa(selectedPesanan)">
              <h4>Pesan cepat WhatsApp</h4>
              <select
                v-model="jenisPesan"
                class="adm-select dr-full"
                aria-label="Jenis pesan"
              >
                <option value="info">Info pesanan</option>
                <option value="tagih">Pengingat pembayaran</option>
                <option value="terima">Ucapan terima kasih</option>
              </select>
              <textarea
                v-model="isiPesan"
                class="adm-textarea dr-full"
                rows="3"
                aria-label="Isi pesan"
              />
              <a
                class="adm-btn adm-btn-teal adm-btn-sm"
                :href="`https://wa.me/${nomorWa(selectedPesanan)}?text=${encodeURIComponent(isiPesan)}`"
                target="_blank"
                rel="noopener"
                >Kirim lewat WhatsApp</a
              >
            </section>

            <section v-if="riwayat(selectedPesanan).length">
              <h4>Pesanan lain dari email ini</h4>
              <button
                v-for="o in riwayat(selectedPesanan)"
                :key="o.id"
                type="button"
                class="ps-link dr-riwayat"
                @click="lihat(o)"
              >
                {{ o.invoiceCode || "#" + o.id }}, {{ rupiah(o.total) }},
                {{ statusLabel[o.status] || o.status }}
              </button>
            </section>

            <section>
              <h4>Rincian pembayaran</h4>
              <dl>
                <div>
                  <dt>Paket {{ selectedPesanan.paket }}</dt>
                  <dd>{{ rupiah(selectedPesanan.harga) }}</dd>
                </div>
                <div v-if="Number(selectedPesanan.diskon)">
                  <dt>Diskon</dt>
                  <dd>- {{ rupiah(selectedPesanan.diskon) }}</dd>
                </div>
                <div v-if="Number(selectedPesanan.kodeUnik)">
                  <dt>Kode unik</dt>
                  <dd>{{ selectedPesanan.kodeUnik }}</dd>
                </div>
                <div class="dr-total">
                  <dt>Total</dt>
                  <dd>{{ rupiah(selectedPesanan.total) }}</dd>
                </div>
                <div>
                  <dt>Kuota undangan</dt>
                  <dd>
                    {{ getKuotaUndangan(selectedPesanan.paket) }} undangan
                  </dd>
                </div>
                <div>
                  <dt>Credit paket</dt>
                  <dd>{{ getInitialCredits(selectedPesanan.paket) }} credit</dd>
                </div>
                <div v-if="selectedPesanan.confirmedAt">
                  <dt>Dikonfirmasi</dt>
                  <dd>{{ formatWaktu(selectedPesanan.confirmedAt) }}</dd>
                </div>
              </dl>
            </section>

            <section
              v-if="selectedPesanan.catatan || selectedPesanan.catatanAdmin"
            >
              <h4>Catatan</h4>
              <p v-if="selectedPesanan.catatan" class="dr-note">
                Pembeli: {{ selectedPesanan.catatan }}
              </p>
              <p v-if="selectedPesanan.catatanAdmin" class="dr-note">
                Admin: {{ selectedPesanan.catatanAdmin }}
              </p>
            </section>
          </div>

          <button
            type="button"
            class="dr-hapus"
            @click="hapus(selectedPesanan)"
          >
            Hapus pesanan
          </button>
          <footer v-if="isAwaiting(selectedPesanan)" class="dr-foot">
            <button
              type="button"
              class="adm-btn adm-btn-danger"
              @click="tolak(selectedPesanan)"
            >
              Tolak
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-teal"
              @click="bukaKonfirmasi(selectedPesanan)"
            >
              Konfirmasi pembayaran
            </button>
          </footer>
        </div>
      </div>
    </Transition>

    <!-- Konfirmasi (mengambang, gaya sama dengan Detail) -->
    <Transition name="fade">
      <div v-if="confirmTarget" class="dr-back" @click.self="tutupKonfirmasi">
        <div
          class="dr"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi pembayaran"
        >
          <header class="dr-head">
            <div>
              <h3>Konfirmasi pembayaran</h3>
              <small>{{
                confirmTarget.invoiceCode || "Pesanan #" + confirmTarget.id
              }}</small>
            </div>
            <button
              type="button"
              class="dr-x"
              aria-label="Tutup"
              @click="tutupKonfirmasi"
            >
              ✕
            </button>
          </header>
          <div class="ps-banner" :class="kelasPaket(confirmTarget.paket)">
            <b>Paket {{ confirmTarget.paket }}</b>
            <span>{{ infoPaket(confirmTarget.paket) }}</span>
          </div>

          <div class="dr-body">
            <section>
              <div class="cf-buyer">
                <span class="ps-avatar lg" aria-hidden="true">{{
                  inisial(confirmTarget.nama)
                }}</span>
                <div>
                  <p class="dr-nama">{{ confirmTarget.nama }}</p>
                  <small>{{ confirmTarget.email }}</small>
                </div>
                <div class="cf-total">
                  <small>Total dibayar</small>
                  <strong>{{ rupiah(confirmTarget.total) }}</strong>
                </div>
              </div>
              <p class="cf-info">
                Setelah dikonfirmasi, customer bisa langsung login dan membuat
                undangan.
              </p>
            </section>

            <section>
              <h4>Paket {{ confirmTarget.paket }}</h4>
              <div class="cf-grid">
                <div>
                  <small>Kuota undangan</small><strong>{{ kuota }}</strong>
                </div>
                <div>
                  <small>Credit / undangan</small><strong>{{ biaya }}</strong>
                </div>
                <div>
                  <small>Credit default</small
                  ><strong>{{ defaultCredits }}</strong>
                </div>
              </div>

              <div class="adm-field cf-field">
                <label class="adm-label" for="cf-credit"
                  >Credit yang diberikan</label
                >
                <input
                  id="cf-credit"
                  class="adm-input"
                  v-model.number="confirmCredits"
                  type="number"
                  min="0"
                  inputmode="numeric"
                />
                <div class="cf-hint">
                  <span
                    >Setara <b>{{ setara }}</b> undangan</span
                  >
                  <button
                    v-if="Number(confirmCredits) !== defaultCredits"
                    type="button"
                    class="ps-link"
                    @click="confirmCredits = defaultCredits"
                  >
                    Pakai default ({{ defaultCredits }})
                  </button>
                </div>
              </div>
            </section>

            <section>
              <div class="adm-field cf-field">
                <label class="adm-label" for="cf-pass"
                  >Password login
                  <span class="cf-opt">(kosong = otomatis)</span></label
                >
                <input
                  id="cf-pass"
                  class="adm-input"
                  v-model="confirmPassword"
                  type="text"
                  placeholder="12345678"
                />
              </div>
              <div class="adm-field cf-field">
                <label class="adm-label" for="cf-note"
                  >Catatan admin <span class="cf-opt">(opsional)</span></label
                >
                <textarea
                  id="cf-note"
                  class="adm-textarea"
                  v-model="confirmCatatan"
                  rows="2"
                />
              </div>
              <p v-if="confirmError" class="cf-error">{{ confirmError }}</p>
            </section>
          </div>

          <footer class="dr-foot">
            <button
              type="button"
              class="adm-btn adm-btn-outline"
              @click="tutupKonfirmasi"
            >
              Batal
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-teal"
              :disabled="confirmLoading"
              @click="jalankanKonfirmasi"
            >
              {{ confirmLoading ? "Memproses…" : "Ya, konfirmasi" }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>

    <!-- Dialog umum: tolak / hapus (mengambang, menggantikan prompt & confirm bawaan browser) -->
    <Transition name="fade">
      <div v-if="dlg" class="dr-back dr-top" @click.self="dlg = null">
        <div
          class="dr dr-sm"
          role="alertdialog"
          aria-modal="true"
          :aria-label="dlg.judul"
        >
          <header class="dr-head">
            <h3>{{ dlg.judul }}</h3>
            <button
              type="button"
              class="dr-x"
              aria-label="Tutup"
              @click="dlg = null"
            >
              ✕
            </button>
          </header>
          <div class="dr-pad">
            <p class="dr-msg">{{ dlg.pesan }}</p>
            <template v-if="dlg.pakaiAlasan">
              <label class="adm-label" for="dlg-alasan"
                >Alasan <span class="cf-opt">(opsional)</span></label
              >
              <textarea
                id="dlg-alasan"
                class="adm-textarea dr-full"
                v-model="dlg.alasan"
                rows="3"
              />
            </template>
          </div>
          <footer class="dr-foot">
            <button
              type="button"
              class="adm-btn adm-btn-outline"
              :disabled="dlg.loading"
              @click="dlg = null"
            >
              Batal
            </button>
            <button
              type="button"
              class="adm-btn"
              :class="dlg.danger ? 'adm-btn-danger' : 'adm-btn-teal'"
              :disabled="dlg.loading"
              @click="dlgOk"
            >
              {{ dlg.loading ? "Memproses…" : dlg.tombol }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { formatWaktu, keTanggal } from "~/utils/waktu";
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { getAdminPaketFilterOptions, getPackageDays } from "~/config/paket";
import {
  getCreditCost,
  getKuotaUndangan,
  getInitialCredits,
  kunciPaket,
} from "~/config/kredit";

definePageMeta({
  layout: "admin",
  title: "Kelola Pesanan",
  subtitle: "Konfirmasi dan pantau pesanan",
});

const paketFilterOptions = getAdminPaketFilterOptions();
const accountStore = useAccountStore();

const route = useRoute();
const search = ref(String(route.query.q || ""));
watch(
  () => route.query.q,
  (v) => {
    search.value = String(v || "");
  },
);
const filterStatus = ref("");
const filterPaket = ref("");
const page = ref(1);
const perPage = 10;
const idDetail = ref(null);
// Diambil dari store supaya isi modal selalu data terbaru
const selectedPesanan = computed({
  get: () => accountStore.orders.find((p) => p.id === idDetail.value) || null,
  set: (v) => {
    idDetail.value = v?.id ?? null;
  },
});
const confirmTarget = ref(null);
const confirmCredits = ref(0);
const confirmCatatan = ref("");
const confirmPassword = ref("");
const confirmError = ref("");
const confirmLoading = ref(false);
const toastMsg = ref("");

const statusLabel = {
  menunggu_konfirmasi: "Menunggu",
  pending: "Menunggu",
  dikonfirmasi: "Dikonfirmasi",
  batal: "Dibatalkan",
  proses: "Diproses",
  selesai: "Selesai",
};
const isAwaiting = (p) =>
  p?.status === "menunggu_konfirmasi" || p?.status === "pending";
// Warna badge status
const nada = (s) =>
  s === "menunggu_konfirmasi" || s === "pending"
    ? "warn"
    : s === "dikonfirmasi" || s === "selesai"
      ? "ok"
      : s === "batal"
        ? "bad"
        : "info";
const inisial = (n) => (String(n || "?").trim()[0] || "?").toUpperCase();

// Warna banner pembeda paket (lihat .pk-* di style)
const kelasPaket = (nama) => "pk-" + (kunciPaket(nama) || "lain");
const infoPaket = (nama) =>
  kunciPaket(nama)
    ? `${getKuotaUndangan(nama)} undangan, ${getPackageDays(kunciPaket(nama))} hari`
    : "";

// Credit & kuota undangan paket yang sedang dikonfirmasi
const kuota = computed(() =>
  confirmTarget.value ? getKuotaUndangan(confirmTarget.value.paket) : 0,
);
const biaya = computed(() =>
  confirmTarget.value ? getCreditCost(confirmTarget.value.paket) : 0,
);
const defaultCredits = computed(() =>
  confirmTarget.value ? getInitialCredits(confirmTarget.value.paket) : 0,
);
const setara = computed(() =>
  biaya.value > 0
    ? Math.floor((Number(confirmCredits.value) || 0) / biaya.value)
    : 0,
);

const hari = ref(0);
const urut = ref("baru");
const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const waktu = (p) => keTanggal(p.tanggal)?.getTime() || 0;
const tabs = computed(() =>
  [
    { key: "", label: "Semua" },
    { key: "menunggu_konfirmasi", label: "Menunggu" },
    { key: "dikonfirmasi", label: "Dikonfirmasi" },
    { key: "batal", label: "Dibatalkan" },
  ].map((t) => ({
    ...t,
    num: accountStore.orders.filter((p) => cocokStatus(p, t.key)).length,
  })),
);
const cocokStatus = (p, k) =>
  !k || (k === "menunggu_konfirmasi" ? isAwaiting(p) : p.status === k);

const cepat = ref("");
const cocokCepat = (p, k) => {
  if (k === "tunggu") return isAwaiting(p);
  if (k === "telat")
    return isAwaiting(p) && !!waktu(p) && Date.now() - waktu(p) >= 864e5;
  return new Date(waktu(p)).toDateString() === new Date().toDateString();
};
const ringkas = computed(() =>
  [
    ["tunggu", "Perlu dikonfirmasi"],
    ["telat", "Menunggu lebih dari 24 jam"],
    ["baru", "Pesanan masuk hari ini"],
  ].map(([key, label]) => {
    const l = accountStore.orders.filter((p) => cocokCepat(p, key));
    return {
      key,
      label,
      n: l.length,
      total: l.reduce((t, p) => t + Number(p.total || 0), 0),
    };
  }),
);
// Kartu ringkasan mengosongkan filter lain agar angkanya sama dengan daftar
const pilihCepat = (k) => {
  cepat.value = cepat.value === k ? "" : k;
  filterStatus.value = "";
  filterPaket.value = "";
  search.value = "";
  hari.value = 0;
};
const filtered = computed(() => {
  const k = search.value.trim().toLowerCase();
  const batas = hari.value ? Date.now() - hari.value * 864e5 : 0;
  return accountStore.orders
    .filter(
      (p) =>
        cocokStatus(p, filterStatus.value) &&
        (!filterPaket.value || p.paket === filterPaket.value) &&
        (!batas || waktu(p) >= batas) &&
        (!cepat.value || cocokCepat(p, cepat.value)) &&
        (!k ||
          [p.nama, p.email, p.hp, p.invoiceCode].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(k),
          )),
    )
    .sort((a, b) =>
      urut.value === "besar"
        ? Number(b.total) - Number(a.total)
        : urut.value === "lama"
          ? waktu(a) - waktu(b)
          : waktu(b) - waktu(a),
    );
});
const jumlah = computed(() =>
  filtered.value.reduce((t, p) => t + Number(p.total || 0), 0),
);
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage)),
);
const paginated = computed(() =>
  filtered.value.slice((page.value - 1) * perPage, page.value * perPage),
);
watch([search, filterStatus, filterPaket, hari, urut, cepat], () => {
  page.value = 1;
  centang.value = [];
});

const centang = ref([]);
const massal = ref(false);
const modePilih = ref(false);
const selesaiPilih = () => {
  modePilih.value = false;
  centang.value = [];
};
const dipilih = computed(() =>
  filtered.value.filter((p) => centang.value.includes(p.id)),
);
const semuaDipilih = computed(
  () =>
    !!paginated.value.length &&
    paginated.value.every((p) => centang.value.includes(p.id)),
);
const pilihHalaman = (on) => {
  const ids = paginated.value.map((p) => p.id);
  centang.value = on
    ? [...new Set([...centang.value, ...ids])]
    : centang.value.filter((i) => !ids.includes(i));
};

// ---- Dialog umum (pengganti prompt/confirm bawaan browser) ----
const dlg = ref(null);
const tanya = (o) => {
  dlg.value = {
    alasan: "",
    loading: false,
    danger: true,
    pakaiAlasan: false,
    ...o,
  };
};
const dlgOk = async () => {
  const d = dlg.value;
  if (!d || d.loading) return;
  d.loading = true;
  try {
    await d.jalan(d.alasan);
  } finally {
    dlg.value = null;
  }
};
let toastTimer;
const beriTahu = (t, ms = 2500) => {
  clearTimeout(toastTimer);
  toastMsg.value = t;
  toastTimer = setTimeout(() => {
    toastMsg.value = "";
  }, ms);
};

const tolakMassal = () => {
  const target = dipilih.value.filter(isAwaiting);
  tanya({
    judul: `Tolak ${target.length} pesanan`,
    pesan: `${target.length} pesanan yang masih menunggu akan ditolak.`,
    tombol: "Tolak pesanan",
    pakaiAlasan: true,
    jalan: async (alasan) => {
      massal.value = true;
      let gagal = 0;
      for (const p of target)
        if (!(await accountStore.rejectOrder(p.id, alasan)).ok) gagal++;
      massal.value = false;
      centang.value = [];
      beriTahu(
        `${target.length - gagal} pesanan ditolak${gagal ? `, ${gagal} gagal` : ""}.`,
      );
    },
  });
};

const hapusMassal = () => {
  const ids = dipilih.value.map((p) => p.id);
  const sudah = dipilih.value.filter(
    (p) => !isAwaiting(p) && p.status !== "batal",
  ).length;
  tanya({
    judul: `Hapus ${ids.length} pesanan`,
    pesan: `Pesanan akan dihapus permanen.${sudah ? ` ${sudah} di antaranya sudah diproses atau dikonfirmasi.` : ""}`,
    tombol: "Hapus permanen",
    jalan: async () => {
      massal.value = true;
      for (const id of ids) await accountStore.deleteOrder(id);
      // deleteOrder tidak mengembalikan hasil: yang masih ada di store berarti gagal
      const gagal = accountStore.orders.filter((p) =>
        ids.includes(p.id),
      ).length;
      massal.value = false;
      selesaiPilih();
      beriTahu(
        `${ids.length - gagal} pesanan dihapus${gagal ? `, ${gagal} gagal` : ""}.`,
      );
    },
  });
};
const riwayat = (p) =>
  p.email
    ? accountStore.orders.filter((o) => o.id !== p.id && o.email === p.email)
    : [];
const posisi = computed(() =>
  filtered.value.findIndex((p) => p.id === idDetail.value),
);
const geser = (n) => {
  const p = filtered.value[posisi.value + n];
  if (posisi.value >= 0 && p) lihat(p);
};
const jenisPesan = ref("info");
const isiPesan = ref("");
watch([idDetail, jenisPesan], () => {
  const p = selectedPesanan.value;
  if (!p) return;
  const kode = p.invoiceCode || "#" + p.id;
  isiPesan.value = {
    info: `Halo ${p.nama}, kami dari admin terkait pesanan ${kode} paket ${p.paket} senilai ${rupiah(p.total)}.`,
    tagih: `Halo ${p.nama}, pesanan ${kode} senilai ${rupiah(p.total)} masih menunggu pembayaran. Jika sudah transfer, mohon kirim buktinya ya.`,
    terima: `Halo ${p.nama}, terima kasih sudah memesan paket ${p.paket} (${kode}).`,
  }[jenisPesan.value];
});
const tombol = (e) => {
  if (e.key === "Escape") {
    // Tutup yang paling atas dulu
    if (dlg.value) {
      if (!dlg.value.loading) dlg.value = null;
      return;
    }
    if (confirmTarget.value) {
      tutupKonfirmasi();
      return;
    }
    if (idDetail.value) idDetail.value = null;
    return;
  }
  if (!idDetail.value || confirmTarget.value || dlg.value) return;
  if (!e.target.closest?.("input, textarea, select")) {
    if (e.key === "ArrowLeft") geser(-1);
    if (e.key === "ArrowRight") geser(1);
  }
};
onMounted(() => window.addEventListener("keydown", tombol));
onBeforeUnmount(() => window.removeEventListener("keydown", tombol));
watch(totalPages, (n) => {
  if (page.value > n) page.value = n;
});

const lama = (p) => {
  const w = waktu(p);
  if (!w) return "";
  const jam = Math.floor((Date.now() - w) / 36e5);
  return jam < 1
    ? "kurang dari 1 jam"
    : jam < 24
      ? jam + " jam"
      : Math.floor(jam / 24) + " hari";
};
const nomorWa = (p) => {
  let n = String(p.hp || "").replace(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  return n.length >= 9 ? n : "";
};
const linkWa = (p) =>
  `https://wa.me/${nomorWa(p)}?text=${encodeURIComponent(`Halo ${p.nama}, kami dari admin terkait pesanan ${p.invoiceCode || "#" + p.id} paket ${p.paket} senilai ${rupiah(p.total)}.`)}`;
const salin = async (p) => {
  try {
    await navigator.clipboard.writeText(
      `${location.origin}/invoice/${p.invoiceCode}`,
    );
    beriTahu("Link invoice disalin.");
  } catch {
    beriTahu("Gagal menyalin link.");
  }
};
const unduh = (data) => {
  const sel = (v) =>
    `"${String(v ?? "")
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""')}"`;
  const baris = [
    ["Invoice", "Nama", "Email", "HP", "Paket", "Total", "Status", "Waktu"],
    ...data.map((p) => [
      p.invoiceCode,
      p.nama,
      p.email,
      p.hp,
      p.paket,
      p.total,
      statusLabel[p.status] || p.status,
      formatWaktu(p.tanggal),
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + baris.map((r) => r.map(sel).join(",")).join("\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "pesanan.csv";
  a.click();
  URL.revokeObjectURL(url);
};

const klikBaris = (p) => {
  if (!modePilih.value) return lihat(p);
  centang.value = centang.value.includes(p.id)
    ? centang.value.filter((i) => i !== p.id)
    : [...centang.value, p.id];
};
const lihat = (p) => {
  selectedPesanan.value = p;
};
const bukaKonfirmasi = (p) => {
  confirmTarget.value = p;
  // Default credit sesuai paket (config/paket.js), admin bisa mengubahnya
  confirmCredits.value = getInitialCredits(p.paket);
  confirmCatatan.value = "";
  confirmPassword.value = "";
  confirmError.value = "";
  selectedPesanan.value = null;
};
const tutupKonfirmasi = () => {
  if (confirmLoading.value) return;
  confirmTarget.value = null;
  confirmError.value = "";
};
const jalankanKonfirmasi = async () => {
  if (confirmLoading.value) return;
  const credits = Math.trunc(Number(confirmCredits.value));
  if (!Number.isFinite(credits) || credits < 0) {
    confirmError.value = "Credit tidak boleh minus.";
    return;
  }
  confirmLoading.value = true;
  let result;
  try {
    result = await accountStore.confirmOrder(confirmTarget.value.id, {
      credits,
      catatanAdmin: confirmCatatan.value.trim(),
      password: confirmPassword.value.trim(),
    });
  } catch (err) {
    result = {
      ok: false,
      message: err?.message || "Gagal mengonfirmasi. Coba lagi.",
    };
  } finally {
    confirmLoading.value = false;
  }
  if (!result.ok) {
    confirmError.value = result.message;
    return;
  }
  const id = confirmTarget.value.id;
  confirmTarget.value = null;
  confirmError.value = "";
  beriTahu(
    `Pesanan #${id} dikonfirmasi. Login: ${result.order?.email} / ${result.loginPassword}`,
    7000,
  );
};
const tolak = (p) => {
  tanya({
    judul: `Tolak ${p.invoiceCode || "pesanan #" + p.id}`,
    pesan: `Pesanan dari ${p.nama} akan ditolak.`,
    tombol: "Tolak pesanan",
    pakaiAlasan: true,
    jalan: async (alasan) => {
      const result = await accountStore.rejectOrder(p.id, alasan);
      if (!result.ok) {
        beriTahu(result.message || "Gagal menolak pesanan.", 4000);
        return;
      }
      if (idDetail.value === p.id) idDetail.value = null;
      beriTahu(`Pesanan #${p.id} ditolak.`, 3000);
    },
  });
};
const hapus = (p) => {
  tanya({
    judul: `Hapus ${p.invoiceCode || "pesanan #" + p.id}`,
    pesan: "Pesanan akan dihapus permanen dan tidak bisa dikembalikan.",
    tombol: "Hapus permanen",
    jalan: async () => {
      await accountStore.deleteOrder(p.id);
      if (idDetail.value === p.id) idDetail.value = null;
    },
  });
};
</script>

<style scoped>
.pes-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
.pes-wrap > * {
  min-width: 0;
}
.pes-wrap *,
.dr-back * {
  box-sizing: border-box;
}

/* Ringkasan */
.ps-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.ps-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 16px 18px;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.ps-stat:hover {
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
}
.ps-stat-l {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--pm-muted);
}
.ps-stat strong {
  font-size: 26px;
  line-height: 1.1;
  color: var(--pm-ink);
  font-variant-numeric: tabular-nums;
}
.ps-stat-s {
  font-size: 12.5px;
  color: var(--pm-muted);
  font-variant-numeric: tabular-nums;
}
.ps-stat.warn strong {
  color: var(--pm-warn);
}
.ps-stat.on {
  outline: 2px solid var(--pm-primary);
  outline-offset: -1px;
}

/* Kartu daftar */
.ps-card {
  overflow: hidden;
  padding: 0;
  container-type: inline-size;
}
.ps-tabs {
  display: flex;
  gap: 2px;
  overflow-x: auto;
  padding: 0 12px;
  border-bottom: 1px solid var(--pm-line);
}
.ps-tabs button {
  white-space: nowrap;
  padding: 14px 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--pm-muted);
  cursor: pointer;
}
.ps-tabs button:hover {
  color: var(--pm-ink);
}
.ps-tabs button.on {
  color: var(--pm-ink);
  border-bottom-color: var(--pm-primary);
}
.ps-tabs b {
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 99px;
  background: var(--pm-bg);
  font-size: 11.5px;
  font-weight: 700;
}

.ps-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
}
.ps-filter .adm-select {
  width: auto;
  flex: 1 1 130px;
  max-width: 170px;
}
.ps-search {
  position: relative;
  flex: 1 1 240px;
}
.ps-search svg {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--pm-muted);
  pointer-events: none;
}
.ps-search .ps-cari {
  width: 100%;
  padding-left: 34px;
}
.ps-tools {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.ps-bulk,
.ps-page {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  font-size: 13px;
  border-top: 1px solid var(--pm-line-soft);
}
.ps-bulk {
  background: var(--pm-bg);
}
.ps-bulk label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ps-batal {
  margin-left: auto;
  color: var(--pm-muted);
}
.ps-page {
  justify-content: space-between;
  color: var(--pm-muted);
}
.ps-pager {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ps-link {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-primary-dark);
  cursor: pointer;
}
.ps-link:disabled {
  opacity: 0.5;
  cursor: default;
}
.ps-merah {
  color: var(--pm-danger);
}

.ps-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.ps-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: "banner banner" "who status" "inv total" "waktu waktu" "aksi aksi";
  gap: 8px 16px;
  align-items: center;
  padding: 0 16px 14px;
  border-top: 1px solid var(--pm-line-soft);
}
.c-who {
  grid-area: who;
}
.c-inv {
  grid-area: inv;
}
.c-waktu {
  grid-area: waktu;
}
.c-total {
  grid-area: total;
}
.c-status {
  grid-area: status;
  justify-self: end;
}
.c-aksi {
  grid-area: aksi;
}
.ps-list .ps-row {
  cursor: pointer;
  transition: background 0.12s;
}
.ps-list .ps-row:hover,
.ps-list .ps-row.sel {
  background: var(--pm-bg);
}
.ps-row p {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.ps-row small {
  display: block;
  font-size: 12.5px;
  color: var(--pm-muted);
  overflow-wrap: anywhere;
}
.ps-who {
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
}
.ps-who > div {
  min-width: 0;
}
.ps-avatar {
  flex: none;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: color-mix(in srgb, var(--pm-primary) 18%, transparent);
  color: var(--pm-primary-dark);
  font-size: 14px;
  font-weight: 800;
}
.ps-avatar.lg {
  width: 44px;
  height: 44px;
  font-size: 16px;
}
.ps-kode {
  font-variant-numeric: tabular-nums;
}
.ps-total {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.ps-row .ps-wait {
  color: var(--pm-warn);
  font-weight: 700;
}
.ps-ulang {
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 99px;
  background: var(--pm-bg);
  font-size: 11px;
  font-weight: 700;
  color: var(--pm-primary-dark);
}
.ps-aksi {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.ps-head {
  display: none;
  padding-top: 10px;
  padding-bottom: 10px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--pm-muted);
  background: var(--pm-bg);
}
.ps-kosong {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 44px 16px;
  text-align: center;
  color: var(--pm-muted);
  border-top: 1px solid var(--pm-line-soft);
  font-size: 13px;
}
.ps-kosong strong {
  font-size: 14px;
  color: var(--pm-ink);
}

/* Banner paket */
.ps-banner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 2px 12px;
  padding: 7px 16px;
  font-size: 12.5px;
  color: #fff;
  background: var(--pk, #475569);
}
.ps-banner b {
  font-weight: 800;
  text-transform: capitalize;
}
.ps-row > .ps-banner {
  grid-area: banner;
  margin: 0 -16px 4px;
}
.dr > .ps-banner {
  flex: none;
  padding-left: 20px;
  padding-right: 20px;
}
.pk-basic {
  --pk: #0f766e;
}
.pk-premium {
  --pk: #6b21a8;
}
.pk-prioritas {
  --pk: #b45309;
}

/* Badge status */
.ps-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  background: var(--pm-bg);
  color: var(--pm-ink-soft);
}
.ps-badge::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.ps-badge.st-warn {
  color: var(--pm-warn);
  background: color-mix(in srgb, var(--pm-warn) 12%, transparent);
}
.ps-badge.st-ok {
  color: var(--pm-ok, #15803d);
  background: color-mix(in srgb, var(--pm-ok, #15803d) 12%, transparent);
}
.ps-badge.st-bad {
  color: var(--pm-danger);
  background: color-mix(in srgb, var(--pm-danger) 12%, transparent);
}
.ps-badge.st-info {
  color: var(--pm-primary-dark);
  background: color-mix(in srgb, var(--pm-primary) 18%, transparent);
}

/* Ikut lebar kartu (bukan lebar layar) supaya kolom tidak gepeng karena sidebar */
@container (min-width:940px) {
  .ps-row {
    grid-template-columns:
      minmax(0, 1.7fr) minmax(0, 1fr) minmax(0, 1.1fr)
      120px 120px 190px;
    grid-template-areas: "banner banner banner banner banner banner" "who inv waktu total status aksi";
  }
  .ps-head {
    display: grid;
    grid-template-areas: "who inv waktu total status aksi";
    padding: 10px 16px;
  }
  .ps-head .c-status {
    justify-self: start;
  }
  .c-status {
    justify-self: start;
  }
}

/* Modal mengambang (Detail, Konfirmasi, Dialog) */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.fade-enter-active .dr,
.fade-leave-active .dr {
  transition: transform 0.2s;
}
.fade-enter-from .dr,
.fade-leave-to .dr {
  transform: translateY(10px) scale(0.98);
}
.dr-back {
  position: fixed;
  inset: 0;
  z-index: 900;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.dr-back.dr-top {
  z-index: 950;
}
.dr {
  width: 100%;
  max-width: 520px;
  max-height: calc(100dvh - 48px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.35);
  background: var(--pm-surface);
  color: var(--pm-ink);
}
.dr.dr-sm {
  max-width: 420px;
}
.dr-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--pm-line);
}
.dr-head > div,
.dr-head > h3 {
  flex: 1;
  min-width: 0;
}
.dr-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  overflow-wrap: anywhere;
}
.dr small {
  display: block;
  font-size: 12.5px;
  color: var(--pm-muted);
  overflow-wrap: anywhere;
}
.dr-x {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 10px;
  background: var(--pm-bg);
  cursor: pointer;
}
.dr-x:disabled {
  opacity: 0.35;
  cursor: default;
}
.dr-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.dr-pad {
  padding: 18px 20px;
}
.dr-msg {
  margin: 0 0 12px;
  font-size: 13.5px;
  color: var(--pm-ink-soft);
}
.dr section {
  padding: 16px 20px;
  border-bottom: 1px solid var(--pm-line-soft);
}
.dr h4 {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 800;
  color: var(--pm-muted);
  text-transform: capitalize;
}
.dr-nama {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
}
.dr-row-btn {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}
.dr dl {
  margin: 0;
}
.dr dl > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  font-size: 13.5px;
}
.dr dt {
  color: var(--pm-ink-soft);
}
.dr dd {
  margin: 0;
  font-weight: 700;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.dr dl > .dr-total {
  border-top: 1px dashed var(--pm-line);
  border-bottom: 1px dashed var(--pm-line);
  padding: 10px 0;
  font-size: 16px;
  font-weight: 800;
}
.dr-note {
  margin: 0 0 6px;
  font-size: 13.5px;
  white-space: pre-line;
}
.dr-foot {
  display: flex;
  gap: 8px;
  padding: 14px 20px calc(14px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--pm-line);
}
.dr-foot .adm-btn {
  flex: 1;
  justify-content: center;
}
.dr-full {
  width: 100%;
  margin-bottom: 8px;
}
.dr-riwayat {
  display: block;
  padding: 4px 0;
  text-align: left;
}
.dr-alur {
  display: flex;
  gap: 12px;
  list-style: none;
  margin: 0;
  padding: 14px 20px;
  border-bottom: 1px solid var(--pm-line-soft);
}
.dr-alur li {
  flex: 1;
  border-top: 4px solid var(--pm-warn);
  padding-top: 8px;
  font-size: 13px;
  font-weight: 700;
}
.dr-alur li.ok {
  border-color: var(--pm-primary);
}
.dr-alur li.batal {
  border-color: var(--pm-danger);
}
.dr-hapus {
  border: 0;
  border-top: 1px solid var(--pm-line-soft);
  background: none;
  padding: 10px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-danger);
  cursor: pointer;
}

/* Isi modal konfirmasi */
.cf-buyer {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cf-buyer > div:nth-child(2) {
  flex: 1;
  min-width: 0;
}
.cf-total {
  text-align: right;
}
.cf-total strong {
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}
.cf-info {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--pm-bg);
  font-size: 12.5px;
  color: var(--pm-ink-soft);
}
.cf-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}
.cf-grid > div {
  padding: 10px 12px;
  border: 1px solid var(--pm-line);
  border-radius: 10px;
}
.cf-grid strong {
  display: block;
  margin-top: 2px;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}
.cf-field {
  margin-bottom: 12px;
}
.cf-field:last-child {
  margin-bottom: 0;
}
.cf-hint {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--pm-muted);
}
.cf-opt {
  font-weight: 500;
  color: var(--pm-muted);
}
.cf-error {
  margin: 10px 0 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--pm-danger);
}

.adm-toast {
  z-index: 1000;
  white-space: normal;
  width: max-content;
  max-width: calc(100vw - 32px);
  text-align: center;
  overflow-wrap: anywhere;
}
.dr-body {
  overscroll-behavior: contain;
}

/* HP: ikut lebar kartu, jadi tetap jalan walau ada sidebar */
@container (max-width:600px) {
  .ps-filter {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 12px;
  }
  .ps-filter .adm-select {
    width: 100%;
    max-width: none;
    min-width: 0;
  }
  .ps-search,
  .ps-tools,
  .ps-filter .adm-select[aria-label="Urutan"] {
    grid-column: 1 / -1;
    min-width: 0;
  }
  .ps-tools {
    margin: 0;
  }
  .ps-tools .adm-btn {
    flex: 1;
    justify-content: center;
  }
  .ps-list .ps-row {
    border-top: 8px solid var(--pm-bg);
  }
  .ps-aksi .adm-btn {
    flex: 1;
    justify-content: center;
    min-height: 40px;
  }
  .ps-pager {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .ps-stats {
    gap: 8px;
  }
  .ps-stat {
    padding: 10px;
  }
  .ps-stat-l {
    font-size: 11.5px;
    line-height: 1.3;
    flex: 1;
  }
  .ps-stat strong {
    font-size: 22px;
  }
  .ps-stat-s {
    font-size: 11px;
    overflow-wrap: anywhere;
  }
  .adm-toast {
    bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  }
  .dr-x {
    width: 40px;
    height: 40px;
  }
}
@media (max-width: 480px) {
  .dr-back {
    padding: 8px;
  }
  .dr {
    max-height: calc(100dvh - 16px);
  }
  .dr-head {
    gap: 8px;
    padding: 12px 14px;
  }
  .dr-head > div {
    flex-basis: calc(100% - 48px);
  }
  .dr-head > .dr-x[aria-label="Tutup"] {
    order: -1;
    margin-left: auto;
  }
  .dr-head > div {
    order: -2;
  }
  .dr-head > .ps-badge {
    margin-right: auto;
  }
  .dr > .ps-banner {
    padding-left: 14px;
    padding-right: 14px;
  }
  .dr section,
  .dr-alur,
  .dr-foot {
    padding-left: 14px;
    padding-right: 14px;
  }
  .cf-buyer {
    flex-wrap: wrap;
  }
  .cf-total {
    width: 100%;
    text-align: left;
  }
  .cf-grid {
    gap: 6px;
  }
  .cf-grid > div {
    padding: 8px;
  }
}
</style>
