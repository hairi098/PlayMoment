<template>
  <div class="pg">
    <!-- ===== SAMBUTAN ===== -->
    <section class="welcome">
      <div class="welcome-text">
        <p class="eyebrow">{{ greeting }}</p>
        <h2 class="welcome-title">Halo, {{ firstName }} 👋</h2>
        <p class="welcome-sub">{{ welcomeSub }}</p>
      </div>
      <button
        class="btn btn-primary welcome-cta"
        type="button"
        @click="goCreate()"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          width="16"
          height="16"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Buat Undangan
      </button>
    </section>

    <!-- ===== PERINGATAN MASA AKTIF / PAKET ===== -->
    <section
      v-if="notice"
      class="alert"
      :class="'alert-' + notice.tone"
      role="status"
    >
      <p class="alert-text">{{ notice.text }}</p>
      <NuxtLink :to="notice.to" class="btn btn-soft alert-cta">{{
        notice.cta
      }}</NuxtLink>
    </section>

    <!-- ===== BANNER UPGRADE ===== -->
    <section class="upg" aria-label="Promo paket">
      <div class="upg-body">
        <h3 class="upg-title">{{ promo.title }}</h3>
        <p class="upg-sub">{{ promo.sub }}</p>
      </div>
      <button class="btn upg-cta" type="button" @click="promo.action()">
        {{ promo.cta }}
      </button>
    </section>

    <!-- ===== STATISTIK ===== -->
    <section class="stats" aria-label="Ringkasan">
      <div v-for="s in stats" :key="s.label" class="stat">
        <span class="stat-ico" v-html="s.svg"></span>
        <div class="stat-body">
          <p class="stat-num">{{ s.value }}</p>
          <p class="stat-label">{{ s.label }}</p>
        </div>
      </div>
    </section>

    <div class="cols">
      <div class="col-main">
        <!-- ===== COUNTDOWN MASA AKTIF ===== -->
        <section
          v-if="hasPackage && expiry"
          class="card cd"
          :class="{
            'cd-warn': !isExpired && daysLeft <= 3,
            'cd-danger': isExpired,
          }"
        >
          <div class="cd-head">
            <div>
              <p class="eyebrow">Masa aktif paket {{ paketEntry.adminName }}</p>
              <p class="cd-sub">
                {{
                  isExpired
                    ? "Paketmu sudah berakhir"
                    : "Berlaku sampai " + expiryText
                }}
              </p>
            </div>
            <span class="cd-live" v-if="!isExpired"><i></i>Live</span>
          </div>
          <div class="cd-grid" role="timer" aria-live="off">
            <div v-for="u in countdown" :key="u.label" class="cd-box">
              <strong>{{ u.value }}</strong>
              <span>{{ u.label }}</span>
            </div>
          </div>
          <div
            class="progress"
            :class="{ warn: !isExpired && daysLeft <= 3, danger: isExpired }"
          >
            <span :style="{ width: lifePct + '%' }"></span>
          </div>
          <button
            class="btn btn-primary btn-block cd-btn"
            type="button"
            @click="checkoutPaket(paketEntry.id)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="16"
              height="16"
            >
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10" />
            </svg>
            {{
              isExpired ? "Perpanjang paket sekarang" : "Perpanjang masa aktif"
            }}
          </button>
        </section>

        <!-- ===== LANGKAH MEMULAI ===== -->
        <section v-if="!allDone" class="card">
          <div class="card-head">
            <h3 class="card-title">Langkah memulai</h3>
            <span class="card-meta"
              >{{ doneCount }}/{{ steps.length }} selesai</span
            >
          </div>
          <div
            class="progress"
            role="progressbar"
            :aria-valuenow="doneCount"
            aria-valuemin="0"
            :aria-valuemax="steps.length"
          >
            <span
              :style="{ width: (doneCount / steps.length) * 100 + '%' }"
            ></span>
          </div>
          <ol class="steps">
            <li
              v-for="(st, i) in steps"
              :key="st.label"
              class="step"
              :class="{ done: st.done }"
            >
              <span class="step-dot">
                <svg
                  v-if="st.done"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="12"
                  height="12"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <template v-else>{{ i + 1 }}</template>
              </span>
              <div class="step-text">
                <p class="step-label">{{ st.label }}</p>
                <p class="step-hint">{{ st.hint }}</p>
              </div>
              <button
                v-if="!st.done && st.action"
                type="button"
                class="btn btn-ghost step-btn"
                @click="st.action()"
              >
                {{ st.cta }}
              </button>
            </li>
          </ol>
        </section>

        <!-- ===== UNDANGAN TERBARU ===== -->
        <section class="card">
          <div class="card-head">
            <h3 class="card-title">Undangan terbaru</h3>
            <NuxtLink v-if="invitations.length" to="/undangan" class="link"
              >Lihat semua</NuxtLink
            >
          </div>

          <div v-if="!invitations.length" class="empty">
            <div class="empty-ico">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="26"
                height="26"
              >
                <path
                  d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
                />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <p class="empty-title">Belum ada undangan</p>
            <p class="empty-sub">
              Pilih tema, isi data mempelai, lalu bagikan ke tamu. Mulai dari
              sini ya.
            </p>
            <button class="btn btn-primary" type="button" @click="goCreate()">
              Buat undangan pertama
            </button>
          </div>

          <ul v-else class="inv-list">
            <li v-for="inv in recent" :key="inv.id" class="inv">
              <div class="inv-thumb">
                <img
                  v-if="inv.cover"
                  :src="inv.cover"
                  :alt="inv.title"
                  loading="lazy"
                />
                <div
                  v-else
                  class="inv-thumb-ph"
                  :style="{
                    background:
                      inv.thumbBg || inv.themeColor || 'var(--pm-teal)',
                  }"
                >
                  {{ inv.initial }}
                </div>
                <span
                  v-if="inv.countdownText"
                  class="inv-chip"
                  :class="{ 'inv-chip-done': inv.isPast }"
                  >{{ inv.countdownText }}</span
                >
              </div>

              <div class="inv-main">
                <div class="inv-top">
                  <p class="inv-title">{{ inv.title }}</p>
                  <span class="badge" :class="'badge-' + inv.status">{{
                    statusLabel(inv.status)
                  }}</span>
                </div>
                <p class="inv-meta">
                  <span v-if="inv.dateText" class="inv-meta-item">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      width="13"
                      height="13"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {{ inv.dateText }}
                  </span>
                  <span
                    v-if="inv.dibuatText"
                    class="inv-meta-item"
                    title="Tanggal dibuat"
                    >Dibuat {{ inv.dibuatText }}</span
                  >
                  <span v-if="inv.tema" class="inv-meta-item">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      width="13"
                      height="13"
                    >
                      <circle cx="13.5" cy="6.5" r="2.5" />
                      <circle cx="19" cy="13" r="2.5" />
                      <circle cx="6" cy="12" r="2.5" />
                      <path
                        d="M12 22a10 10 0 1 1 10-10c0 3-2 3-4 3h-2a2 2 0 0 0-1 3.7c.6.5.5 1.3-.2 2A9 9 0 0 1 12 22z"
                      />
                    </svg>
                    {{ inv.tema }}
                  </span>
                </p>

                <div class="inv-stats">
                  <span title="Total tamu"
                    ><b>{{ inv.tamu }}</b> tamu</span
                  >
                  <span title="Konfirmasi hadir"
                    ><b>{{ inv.hadir }}</b> hadir</span
                  >
                  <span title="Ucapan & doa"
                    ><b>{{ inv.ucapan }}</b> ucapan</span
                  >
                  <span v-if="inv.views" title="Dilihat"
                    ><b>{{ inv.views }}</b> dilihat</span
                  >
                </div>

                <div
                  v-if="inv.tamu"
                  class="inv-rsvp"
                  :title="inv.rsvpPct + '% tamu sudah konfirmasi hadir'"
                >
                  <div class="progress">
                    <span :style="{ width: inv.rsvpPct + '%' }"></span>
                  </div>
                  <small>{{ inv.rsvpPct }}% hadir</small>
                </div>
                <p v-else class="inv-hint">
                  Belum ada tamu — tambahkan lalu kirim lewat WhatsApp.
                </p>

                <div class="inv-actions">
                  <button
                    type="button"
                    class="btn btn-primary"
                    @click="goTo(`/edit-undangan/${inv.editorId || inv.slug}`)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="btn btn-ghost"
                    @click="
                      goTo(`/edit-undangan/${inv.editorId || inv.slug}/kirim`)
                    "
                  >
                    Kirim
                  </button>
                  <button
                    type="button"
                    class="btn btn-ghost"
                    @click="goTo(`/preview/${inv.slug}`)"
                  >
                    Lihat
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <!-- ===== SISI KANAN ===== -->
      <aside class="col-side">
        <section class="card paket">
          <p class="eyebrow">Paket kamu</p>
          <template v-if="hasPackage">
            <div class="paket-row">
              <p class="paket-name">{{ paketEntry.adminName }}</p>
              <span
                class="badge"
                :class="isExpired ? 'badge-kadaluarsa' : 'badge-aktif'"
              >
                {{ isExpired ? "Berakhir" : "Aktif" }}
              </span>
            </div>

            <template v-if="expiry">
              <p class="paket-date">Berlaku sampai {{ expiryText }}</p>
              <div
                class="progress"
                :class="{
                  warn: !isExpired && daysLeft <= 3,
                  danger: isExpired,
                }"
              >
                <span :style="{ width: lifePct + '%' }"></span>
              </div>
              <p class="paket-left">
                {{
                  isExpired
                    ? "Masa aktif sudah habis"
                    : daysLeft + " hari tersisa"
                }}
              </p>
            </template>
            <p v-else class="paket-date">Masa aktif belum diatur oleh admin.</p>

            <div class="quota">
              <span>Kuota undangan</span>
              <strong>{{ quotaText }}</strong>
            </div>

            <button
              class="btn btn-primary btn-block"
              type="button"
              @click="checkoutPaket(paketEntry.id)"
            >
              {{ isExpired ? "Perpanjang paket" : "Perpanjang masa aktif" }}
            </button>
          </template>
          <template v-else>
            <p class="paket-name paket-empty">Belum ada paket aktif</p>
            <p class="paket-date">
              Pilih paket untuk mulai membuat undangan digitalmu.
            </p>
            <NuxtLink to="/paket" class="btn btn-primary btn-block"
              >Lihat paket</NuxtLink
            >
          </template>
        </section>

        <section class="card help">
          <p class="help-title">Butuh bantuan?</p>
          <p class="help-sub">
            Lihat panduan singkat atau hubungi admin kalau ada yang bingung.
          </p>
          <div class="help-actions">
            <NuxtLink to="/tutorial" class="btn btn-ghost">Tutorial</NuxtLink>
            <NuxtLink to="/bantuan" class="btn btn-ghost"
              >Hubungi admin</NuxtLink
            >
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { acaraInfo, tanggalAcaraDate, tglPendek } from "~/utils/waktu";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";
import { useCreateInvitation } from "~/composables/useCreateInvitation";
import {
  PAKET_CATALOG,
  getPaketByAdminName,
  buildCheckoutQuery,
  formatRupiahLabel,
} from "~/config/paket";
import { formatKuotaUndangan } from "~/utils/customer-quota";

definePageMeta({
  layout: "customer",
  title: "Dashboard",
  subtitle: "Ringkasan akun dan undanganmu",
});

const accountStore = useAccountStore();
const { user } = useCustomerIdentity();
const { goCreate, quota } = useCreateInvitation();

const firstName = computed(
  () =>
    String(user.value?.name || "")
      .trim()
      .split(/\s+/)[0] || "Sobat",
);

// ===== SAPAAN BERDASARKAN JAM =====
const now = ref(Date.now());
const greeting = computed(() => {
  const h = new Date(now.value).getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
});

// ===== PAKET & MASA AKTIF =====
// Paket dianggap ada hanya kalau namanya dikenali di katalog (bukan "Belum ada paket")
const paketEntry = computed(() => getPaketByAdminName(user.value.paket));
const hasPackage = computed(() => !!paketEntry.value);

// Tidak ada lagi tanggal palsu "sekarang + 29 hari": kalau admin belum mengisi, tampilkan apa adanya
const expiry = computed(() => {
  const raw = user.value.expiryDate;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
});
const msLeft = computed(() =>
  expiry.value ? expiry.value.getTime() - now.value : null,
);
const isExpired = computed(
  () => hasPackage.value && msLeft.value !== null && msLeft.value <= 0,
);
const daysLeft = computed(() =>
  msLeft.value === null
    ? null
    : Math.max(0, Math.ceil(msLeft.value / 86400000)),
);
const expiryText = computed(() =>
  expiry.value
    ? expiry.value.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-",
);
const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
// Hitung mundur live (tick tiap detik)
const countdown = computed(() => {
  const ms = Math.max(0, msLeft.value ?? 0);
  const total = Math.floor(ms / 1000);
  return [
    { label: "Hari", value: pad(Math.floor(total / 86400)) },
    { label: "Jam", value: pad(Math.floor((total % 86400) / 3600)) },
    { label: "Menit", value: pad(Math.floor((total % 3600) / 60)) },
    { label: "Detik", value: pad(total % 60) },
  ];
});
const lifePct = computed(() => {
  if (!expiry.value || !paketEntry.value?.durationDays) return 0;
  const total = paketEntry.value.durationDays * 86400000;
  return Math.min(
    100,
    Math.max(0, Math.round(((msLeft.value ?? 0) / total) * 100)),
  );
});

const quotaText = computed(() =>
  formatKuotaUndangan(quota.value.used, quota.value.max),
);
const checkoutPaket = (id) =>
  navigateTo({ path: "/checkout", query: buildCheckoutQuery(id) });

// ===== BANNER UPGRADE: tawarkan paket tepat di atas paket sekarang =====
const upgrade = computed(() => {
  const cur = paketEntry.value;
  if (!cur) return null;
  const idx = PAKET_CATALOG.findIndex((p) => p.id === cur.id);
  const next = PAKET_CATALOG[idx + 1];
  if (!next) return null;
  const perks = [];
  if (next.durationDays > cur.durationDays)
    perks.push(`Masa aktif ${next.durationDays} hari`);
  if (next.maxUndangan > cur.maxUndangan)
    perks.push(`Kuota ${next.maxUndangan} undangan`);
  next.features.forEach((f) => {
    if (
      !/^semua fitur/i.test(f) &&
      !/^masa aktif/i.test(f) &&
      !cur.features.includes(f)
    )
      perks.push(f);
  });
  return {
    paket: next,
    perks: perks.slice(0, 4),
    price: formatRupiahLabel(next.priceIdr),
  };
});

// Banner selalu tampil, teks singkat tanpa detail paket
const promo = computed(() => {
  if (upgrade.value) {
    return {
      title: "Butuh fitur yang lebih lengkap?",
      sub: "Upgrade paket agar undanganmu lebih leluasa.",
      cta: "Upgrade paket",
      action: () => checkoutPaket(upgrade.value.paket.id),
    };
  }
  if (!hasPackage.value) {
    return {
      title: "Mulai buat undangan digitalmu",
      sub: "Pilih paket yang sesuai kebutuhanmu.",
      cta: "Pilih paket",
      action: () => navigateTo("/paket"),
    };
  }
  return {
    title: "Perpanjang masa aktif paketmu",
    sub: "Agar semua undanganmu tetap bisa dibuka tamu.",
    cta: "Perpanjang",
    action: () => checkoutPaket(paketEntry.value.id),
  };
});

// Peringatan hanya muncul kalau memang perlu tindakan (tidak lagi iklan upgrade permanen)
const notice = computed(() => {
  if (!hasPackage.value) {
    return {
      tone: "info",
      text: "Kamu belum punya paket. Pilih paket untuk mulai membuat undangan.",
      cta: "Lihat paket",
      to: "/paket",
    };
  }
  if (isExpired.value) {
    return {
      tone: "danger",
      text: "Masa aktif paketmu sudah berakhir. Perpanjang agar undanganmu tetap bisa dibuka tamu.",
      cta: "Perpanjang",
      to: "/paket",
    };
  }
  if (daysLeft.value !== null && daysLeft.value <= 3) {
    return {
      tone: "warn",
      text: `Masa aktif paketmu tinggal ${daysLeft.value} hari. Perpanjang supaya undangan tidak terputus.`,
      cta: "Perpanjang",
      to: "/paket",
    };
  }
  return null;
});

// ===== DATA UNDANGAN & TAMU =====
const invitations = computed(() => accountStore.customerInvitations);
const dayMs = 86400000;
const recent = computed(() =>
  invitations.value.slice(0, 3).map((inv) => {
    const g = guestsOf(inv);
    const tamu = g ? g.length : Number(inv.tamu) || 0;
    const hadir = g ? g.filter((t) => t.hadir === true).length : 0;
    const ucapan = g
      ? g.filter((t) => t.ucapan && String(t.ucapan).trim()).length
      : Number(inv.ucapan) || 0;
    const title =
      inv.editorData?.undangan?.judulPengaturan || inv.judul || "Tanpa judul";
    const cover =
      inv.editorData?.undangan?.thumbnailWa ||
      inv.editorData?.undangan?.fotoCouple ||
      inv.foto ||
      "";

    let countdownText = "",
      isPast = false;
    // Tgl Acara Utama dari editor (paling baru); kolom database sebagai cadangan
    const tglRaw = inv.editorData?.undangan?.tglAcaraUtama || inv.tanggalAcara;
    const d = tanggalAcaraDate(tglRaw);
    if (d && !Number.isNaN(d.getTime())) {
      const startOf = (x) =>
        new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round(
        (startOf(d) - startOf(new Date(now.value))) / dayMs,
      );
      if (diff > 0) countdownText = `H-${diff}`;
      else if (diff === 0) countdownText = "Hari ini 🎉";
      else {
        countdownText = "Selesai";
        isPast = true;
      }
    }
    return {
      ...inv,
      title,
      cover,
      initial: (String(inv.monogram || title).trim()[0] || "U").toUpperCase(),
      tamu,
      hadir,
      ucapan,
      tema: inv.tema || "",
      dateText: tglRaw ? acaraInfo(tglRaw).text : formatDate(inv.tanggalAcara),
      dibuatText: inv.createdAt ? tglPendek(inv.createdAt) : "",
      countdownText,
      isPast,
      rsvpPct: tamu ? Math.round((hadir / tamu) * 100) : 0,
    };
  }),
);

const guestsOf = (inv) =>
  Array.isArray(inv.editorData?.daftarTamu) ? inv.editorData.daftarTamu : null;

const totals = computed(() => {
  let tamu = 0,
    hadir = 0,
    ucapan = 0,
    terkirim = 0;
  for (const inv of invitations.value) {
    const g = guestsOf(inv);
    if (g) {
      tamu += g.length;
      hadir += g.filter((t) => t.hadir === true).length;
      ucapan += g.filter((t) => t.ucapan && String(t.ucapan).trim()).length;
      terkirim += g.filter((t) => t.terkirim).length;
    } else {
      // editor_data belum termuat → pakai angka ringkas dari database
      tamu += Number(inv.tamu) || 0;
      ucapan += Number(inv.ucapan) || 0;
    }
  }
  return { tamu, hadir, ucapan, terkirim };
});

const ico = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" width="22" height="22">${inner}</svg>`;
const stats = computed(() => [
  {
    label: "Undangan dibuat",
    value: invitations.value.length,
    svg: ico(
      '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3,5 12,13 21,5"/>',
    ),
  },
  {
    label: "Total tamu",
    value: totals.value.tamu,
    svg: ico(
      '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    ),
  },
  {
    label: "Konfirmasi hadir",
    value: totals.value.hadir,
    svg: ico(
      '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    ),
  },
  {
    label: "Ucapan & doa",
    value: totals.value.ucapan,
    svg: ico(
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    ),
  },
]);

// ===== LANGKAH MEMULAI (otomatis tercentang dari data asli) =====
const firstInv = computed(() => invitations.value[0]);
const goTo = (path) => navigateTo(path);
const steps = computed(() => [
  {
    label: "Pilih paket",
    hint: "Tentukan paket sesuai kebutuhanmu.",
    done: hasPackage.value,
    cta: "Pilih paket",
    action: () => navigateTo("/paket"),
  },
  {
    label: "Buat undangan pertama",
    hint: "Pilih tema lalu isi data mempelai.",
    done: invitations.value.length > 0,
    cta: "Buat sekarang",
    action: () => goCreate(),
  },
  {
    label: "Tambah daftar tamu",
    hint: "Masukkan nama & nomor WhatsApp tamu.",
    done: totals.value.tamu > 0,
    cta: "Tambah tamu",
    action: firstInv.value
      ? () =>
          goTo(
            `/edit-undangan/${firstInv.value.editorId || firstInv.value.slug}/kirim`,
          )
      : null,
  },
  {
    label: "Kirim ke tamu",
    hint: "Bagikan link undangan lewat WhatsApp.",
    done: totals.value.terkirim > 0,
    cta: "Kirim",
    action: firstInv.value
      ? () =>
          goTo(
            `/edit-undangan/${firstInv.value.editorId || firstInv.value.slug}/kirim`,
          )
      : null,
  },
]);
const doneCount = computed(() => steps.value.filter((s) => s.done).length);
const allDone = computed(() => doneCount.value === steps.value.length);

const welcomeSub = computed(() => {
  if (!hasPackage.value)
    return "Pilih paket dulu, lalu kamu bisa langsung membuat undangan.";
  if (!invitations.value.length)
    return "Yuk buat undangan digital pertamamu — cuma beberapa menit.";
  return `Kamu punya ${invitations.value.length} undangan. Kelola tamu dan pantau konfirmasi di sini.`;
});

// ===== FORMAT =====
const statusLabel = (s) =>
  ({
    aktif: "Aktif",
    draft: "Draft",
    nonaktif: "Nonaktif",
    kadaluarsa: "Kadaluarsa",
  })[s] ||
  s ||
  "Draft";
const formatDate = (v) => {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// ===== LIFECYCLE =====
let timer = null;
onMounted(() => {
  // Countdown berjalan tiap detik
  timer = setInterval(() => (now.value = Date.now()), 1000);
  // Muat editor_data agar jumlah tamu, hadir & ucapan akurat
  accountStore.customerInvitations
    .filter((inv) => !inv.editorData && inv.editorId)
    .forEach((inv) => accountStore.loadInvitationEditorData(inv.editorId));
});
onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.pg {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ---------- Tombol ---------- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
  transition:
    background 0.15s,
    border-color 0.15s;
}
.btn-primary {
  background: var(--pm-primary);
  color: #fff;
}
.btn-primary:hover {
  background: var(--pm-primary-dark);
}
.btn-ghost {
  background: #fff;
  color: var(--pm-ink-soft);
  border-color: var(--pm-line);
}
.btn-ghost:hover {
  background: var(--pm-bg);
  color: var(--pm-ink);
}
.btn-soft {
  background: #fff;
  color: var(--pm-ink);
  border-color: var(--pm-line);
}
.btn-block {
  width: 100%;
}

/* ---------- Kartu ---------- */
.card {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
  padding: 18px;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--pm-ink);
}
.card-meta {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--pm-muted);
}
.link {
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-primary-dark);
  text-decoration: none;
}
.link:hover {
  text-decoration: underline;
}
.eyebrow {
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--pm-primary-dark);
}

/* ---------- Sambutan ---------- */
.welcome {
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: linear-gradient(135deg, var(--pm-primary-soft), #fff);
  border: 1px solid var(--pm-line);
  border-radius: 18px;
  padding: 20px;
}
.welcome-title {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: var(--pm-ink);
}
.welcome-sub {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--pm-muted);
  line-height: 1.5;
}
.welcome-cta {
  align-self: stretch;
  padding: 12px 18px;
  font-size: 14.5px;
}

/* ---------- Peringatan ---------- */
.alert {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: stretch;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid var(--pm-line);
  background: #fff;
}
.alert-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--pm-ink-soft);
}
.alert-info {
  background: var(--pm-primary-soft);
  border-color: #ccfbf1;
}
.alert-warn {
  background: #fffbeb;
  border-color: #fde68a;
}
.alert-danger {
  background: #fef2f2;
  border-color: #fecaca;
}

/* ---------- Statistik ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
}
.stat-ico {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--pm-primary-soft);
  color: var(--pm-primary);
  flex-shrink: 0;
}
.stat-body {
  min-width: 0;
}
.stat-num {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.1;
  color: var(--pm-ink);
}
.stat-label {
  margin: 3px 0 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--pm-muted);
}

/* ---------- Kolom ---------- */
.cols {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.col-main,
.col-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* ---------- Progress ---------- */
.progress {
  height: 8px;
  border-radius: 999px;
  background: var(--pm-line-soft);
  overflow: hidden;
}
.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--pm-primary);
  transition: width 0.4s;
}
.progress.warn span {
  background: var(--pm-warn);
}
.progress.danger span {
  background: var(--pm-danger);
}

/* ---------- Langkah ---------- */
.steps {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}
.step {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--pm-line-soft);
}
.step:first-child {
  border-top: none;
}
.step-dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 800;
  color: var(--pm-muted);
  background: #fff;
  border: 1.5px solid var(--pm-line);
}
.step.done .step-dot {
  background: var(--pm-primary);
  border-color: var(--pm-primary);
  color: #fff;
}
.step-text {
  flex: 1;
  min-width: 0;
}
.step-label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--pm-ink);
}
.step.done .step-label {
  color: var(--pm-muted);
  text-decoration: line-through;
}
.step-hint {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--pm-muted);
}
.step-btn {
  flex-shrink: 0;
  padding: 8px 12px;
  font-size: 12.5px;
}

/* ---------- Daftar undangan ---------- */
.inv-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.inv {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--pm-line);
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}
.inv:hover {
  border-color: #99f6e4;
  box-shadow: 0 6px 20px rgba(13, 148, 136, 0.1);
}
.inv-thumb {
  position: relative;
  height: 140px;
  background: var(--pm-primary-soft);
  flex-shrink: 0;
}
.inv-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.inv-thumb-ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 44px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.9);
}
.inv-chip {
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #fff;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(4px);
}
.inv-chip-done {
  background: rgba(100, 116, 139, 0.85);
}
.inv-main {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  min-width: 0;
  flex: 1;
}
.inv-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.inv-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--pm-ink);
  overflow-wrap: anywhere;
}
.inv-meta {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 12.5px;
  color: var(--pm-muted);
}
.inv-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.inv-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.inv-stats span {
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--pm-bg);
  font-size: 12px;
  color: var(--pm-muted);
}
.inv-stats b {
  color: var(--pm-ink);
  font-weight: 800;
}
.inv-rsvp {
  display: flex;
  align-items: center;
  gap: 10px;
}
.inv-rsvp .progress {
  flex: 1;
}
.inv-rsvp small {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--pm-muted);
  white-space: nowrap;
}
.inv-hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--pm-muted);
}
.inv-actions {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}
.inv-actions .btn {
  flex: 1;
  padding: 9px 10px;
  font-size: 12.5px;
}

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  background: var(--pm-line-soft);
  color: var(--pm-ink-soft);
}
.badge-aktif {
  background: #dcfce7;
  color: #166534;
}
.badge-draft {
  background: #f1f5f9;
  color: #475569;
}
.badge-nonaktif,
.badge-kadaluarsa {
  background: #fee2e2;
  color: #991b1b;
}

/* ---------- Banner upgrade ---------- */
.upg {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
  background: var(--pm-primary-dark);
  color: #fff;
  border-radius: 16px;
}
.upg-body {
  flex: 1;
  min-width: 0;
}
.upg-title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.4;
}
.upg-sub {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.85);
}
.upg-cta {
  background: #fff;
  color: var(--pm-primary-dark);
  flex-shrink: 0;
}
.upg-cta:hover {
  background: var(--pm-primary-soft);
}

/* ---------- Countdown masa aktif ---------- */
.cd {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.cd-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.cd-sub {
  margin: 0;
  font-size: 13px;
  color: var(--pm-muted);
}
.cd-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #166534;
  background: #dcfce7;
  padding: 3px 10px;
  border-radius: 999px;
}
.cd-live i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
  animation: cd-pulse 1.4s infinite;
}
@keyframes cd-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.25;
  }
}
.cd-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.cd-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 4px;
  border-radius: 12px;
  background: var(--pm-primary-soft);
  border: 1px solid #ccfbf1;
}
.cd-box strong {
  font-size: 28px;
  font-weight: 900;
  line-height: 1;
  color: var(--pm-primary-dark);
  font-variant-numeric: tabular-nums;
}
.cd-box span {
  font-size: 11px;
  font-weight: 700;
  color: var(--pm-muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.cd-btn {
  margin-top: 2px;
}
.cd-warn .cd-box {
  background: #fffbeb;
  border-color: #fde68a;
}
.cd-warn .cd-box strong {
  color: var(--pm-warn);
}
.cd-danger .cd-box {
  background: #fef2f2;
  border-color: #fecaca;
}
.cd-danger .cd-box strong {
  color: var(--pm-danger);
}

/* ---------- Kosong ---------- */
.empty {
  text-align: center;
  padding: 18px 8px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.empty-ico {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: var(--pm-primary-soft);
  color: var(--pm-primary);
  margin-bottom: 4px;
}
.empty-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--pm-ink);
}
.empty-sub {
  margin: 0 0 10px;
  max-width: 340px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--pm-muted);
}

/* ---------- Paket ---------- */
.paket-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.paket-name {
  margin: 0;
  font-size: 20px;
  font-weight: 900;
  color: var(--pm-ink);
}
.paket-empty {
  font-size: 17px;
  margin-bottom: 4px;
}
.paket-date {
  margin: 6px 0 12px;
  font-size: 13px;
  color: var(--pm-muted);
  line-height: 1.5;
}
.paket-left {
  margin: 8px 0 14px;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-ink-soft);
}
.quota {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 10px;
  background: var(--pm-bg);
  font-size: 13px;
  color: var(--pm-muted);
}
.quota strong {
  color: var(--pm-ink);
  font-weight: 800;
}

.help-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--pm-ink);
}
.help-sub {
  margin: 4px 0 12px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--pm-muted);
}
.help-actions {
  display: flex;
  gap: 8px;
}
.help-actions .btn {
  flex: 1;
}

/* ---------- Responsif ---------- */
@media (min-width: 640px) {
  .stats {
    grid-template-columns: repeat(4, 1fr);
  }
  .welcome {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 24px;
  }
  .welcome-cta {
    align-self: auto;
  }
  .alert {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  .inv {
    flex-direction: row;
  }
  .inv-thumb {
    width: 168px;
    height: auto;
    min-height: 168px;
  }
  .inv-actions .btn {
    flex: none;
    min-width: 72px;
  }
  .upg {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 20px 24px;
  }
  .cd-box strong {
    font-size: 34px;
  }
}
@media (min-width: 1024px) {
  .pg {
    gap: 20px;
  }
  .cols {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 20px;
    align-items: start;
  }
  .col-main,
  .col-side {
    gap: 20px;
  }
  .welcome-title {
    font-size: 26px;
  }
}
</style>
