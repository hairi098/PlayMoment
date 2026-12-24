<template>
  <div class="pg">
    <!-- ===== NAV LOADING OVERLAY ===== -->
    <Transition name="nav-loading">
      <div v-if="navLoading" class="nav-loading-overlay">
        <div class="nav-loading-box">
          <div class="nav-loading-logo-wrap">
            <svg
              class="nav-spin-ring"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="rgba(255,255,255,0.25)"
                stroke-width="5"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#fff"
                stroke-width="5"
                stroke-linecap="round"
                stroke-dasharray="80 196"
                stroke-dashoffset="0"
              />
            </svg>
            <img
              src="/Playmoment/logo-white.png"
              alt="PlayMoment"
              class="nav-loading-logo"
            />
          </div>
          <p class="nav-loading-title">{{ navLoadingText }}</p>
          <p class="nav-loading-sub">Mohon tunggu sebentar...</p>
        </div>
      </div>
    </Transition>
    <!-- ===== SIDEBAR (desktop only) ===== -->
    <div class="pg-body">
      <!-- ===== TOOLBAR ===== -->
      <div class="toolbar">
        <div class="toolbar-row">
          <!-- Search -->
          <div class="search-wrap">
            <svg
              class="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="16"
              height="16"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              class="search-input"
              v-model="searchQuery"
              placeholder="Cari undangan..."
            />
          </div>
          <!-- Filter Status -->
          <select class="filter-select" v-model="filterStatus">
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="draft">Draft</option>
            <option value="kadaluarsa">Kadaluarsa</option>
          </select>
        </div>

        <!-- Tombol Buat Undangan — full width -->
        <button class="btn-buat-undangan" @click="router.push('/tema')">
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
          <span>Buat Undangan Baru</span>
        </button>
      </div>

      <!-- ===== SUMMARY STRIP ===== -->
      <div class="summary-strip">
        <div v-for="(s, i) in summaryStats" :key="i" class="summary-item">
          <span class="summary-num">{{ s.value }}</span>
          <span class="summary-label">{{ s.label }}</span>
        </div>
      </div>

      <!-- ===== SKELETON LOADING ===== -->
      <div v-if="isLoading" class="invitation-list">
        <div v-for="i in 2" :key="i" class="skeleton-card">
          <div class="skeleton-thumb"></div>
          <div class="skeleton-body">
            <div class="skeleton-line w70"></div>
            <div class="skeleton-line w40"></div>
            <div class="skeleton-line w55"></div>
            <div class="skeleton-line w80 mt8"></div>
          </div>
          <div class="skeleton-actions"></div>
        </div>
      </div>

      <!-- ===== EMPTY STATE ===== -->
      <div v-else-if="filteredInvitations.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#7ecec4"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            width="48"
            height="48"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <polyline points="3,5 12,13 21,5" />
          </svg>
        </div>
        <p class="empty-title">Belum ada undangan</p>
        <p class="empty-sub">
          Mulai buat undangan digital pertama Anda sekarang
        </p>
        <button class="btn-buat-undangan" @click="router.push('/tema')">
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
          <span>Buat Undangan Pertama</span>
        </button>
      </div>

      <!-- ===== DAFTAR UNDANGAN ===== -->
      <div v-else class="invitation-list">
        <article
          v-for="inv in filteredInvitations"
          :key="inv.id"
          class="invitation-card"
        >
          <!-- Thumbnail -->
          <div class="card-thumb">
            <img
              v-if="inv.foto"
              :src="inv.foto"
              :alt="inv.judul"
              class="card-thumb-img"
              loading="lazy"
            />
            <div
              v-else
              class="card-thumb-placeholder"
              :style="{
                background: inv.thumbBg || inv.themeColor || '#7ecec4',
              }"
            >
              <span class="card-thumb-initial">{{
                getInitials(inv.judul)
              }}</span>
            </div>
            <span class="card-theme-label">{{ getThemeLabel(inv.tema) }}</span>
          </div>

          <div class="card-content">
            <div class="card-body">
              <div class="card-header-row">
                <h3 class="card-title">{{ inv.judul }}</h3>
                <span class="card-status" :class="'status-' + inv.status">{{
                  statusLabel(inv.status)
                }}</span>
              </div>
              <p v-if="inv.mempelai" class="card-mempelai">
                {{ inv.mempelai }}
              </p>

              <dl class="card-stats">
                <div class="card-stat card-stat-date">
                  <dt>Tanggal acara</dt>
                  <dd class="acara-dd">
                    <span
                      >{{ inv.acara.text
                      }}<template v-if="inv.waktuAcara">
                        · {{ inv.waktuAcara }}</template
                      ></span
                    >
                    <em
                      v-if="inv.acara.badge"
                      class="acara-badge"
                      :class="'ab-' + inv.acara.state"
                      >{{ inv.acara.badge }}</em
                    >
                  </dd>
                </div>
                <div class="card-stat card-stat-created">
                  <dt>Dibuat</dt>
                  <dd>{{ inv.dibuat }}</dd>
                </div>
                <div class="card-stat">
                  <dt>Tamu</dt>
                  <dd>{{ inv.tamu }}</dd>
                </div>
                <div class="card-stat">
                  <dt>Hadir</dt>
                  <dd>{{ inv.hadir }}</dd>
                </div>
                <div class="card-stat">
                  <dt>Ucapan</dt>
                  <dd>{{ inv.ucapan }}</dd>
                </div>
                <div class="card-stat card-stat-views">
                  <dt>Views</dt>
                  <dd>
                    <button
                      type="button"
                      class="views-btn"
                      title="Lihat siapa yang sudah membuka"
                      :aria-label="`${inv.views || 0} views, lihat tamu yang sudah membuka`"
                      @click.stop="openViews(inv)"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        width="14"
                        height="14"
                      >
                        <path
                          d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      {{ inv.views || 0 }}
                    </button>
                  </dd>
                </div>
              </dl>

              <div class="card-link-row">
                <span class="card-link-text">{{ inv.link }}</span>
                <button
                  type="button"
                  class="btn-copy"
                  :class="{ copied: copiedId === inv.id }"
                  @click.stop="
                    copiedId = inv.id;
                    copyLink(inv.link);
                  "
                >
                  <svg
                    v-if="copiedId !== inv.id"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    width="13"
                    height="13"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path
                      d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                    />
                  </svg>
                  <svg
                    v-else
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    width="13"
                    height="13"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {{ copiedId === inv.id ? "Disalin" : "Salin" }}
                </button>
              </div>
            </div>

            <!-- Aksi -->
            <div class="card-footer">
              <button
                type="button"
                class="btn-act btn-act-primary"
                @click="handleEdit(inv)"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <path
                    d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                  />
                  <path
                    d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                  />
                </svg>
                Edit
              </button>
              <button type="button" class="btn-act" @click="handleKirim(inv)">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Kirim
              </button>
              <button type="button" class="btn-act" @click="handleLihat(inv)">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Lihat
              </button>
              <button
                type="button"
                class="btn-act btn-act-danger"
                title="Hapus undangan"
                aria-label="Hapus undangan"
                @click="handleHapus(inv)"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path
                    d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                  />
                </svg>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
    <!-- ===== MODAL VIEWS (tamu yang sudah membuka) ===== -->
    <Transition name="modal">
      <div v-if="viewsTarget" class="modal-overlay" @click="closeViews">
        <div
          class="views-box"
          role="dialog"
          aria-modal="true"
          aria-label="Views undangan"
          @click.stop
        >
          <div class="views-head">
            <div class="views-head-txt">
              <h3 class="views-title">Views undangan</h3>
              <p class="views-sub">{{ viewsTarget.judul }}</p>
            </div>
            <button
              type="button"
              class="views-close"
              aria-label="Tutup"
              @click="closeViews"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                width="18"
                height="18"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="views-sum">
            <div>
              <b>{{ viewsData ? viewsData.views : viewsTarget.views || 0 }}</b
              ><span>Total views</span>
            </div>
            <div>
              <b>{{ viewsData ? viewsData.opens.length : "–" }}</b
              ><span>Tamu membuka</span>
            </div>
            <div>
              <b>{{ viewsData ? viewsData.anonim : "–" }}</b
              ><span>Tanpa kode</span>
            </div>
          </div>

          <div class="views-body">
            <p v-if="viewsLoading" class="views-state">Memuat…</p>
            <p v-else-if="viewsError" class="views-state views-err">
              {{ viewsError }}
            </p>
            <template v-else-if="viewsData">
              <p v-if="viewsData.tableMissing" class="views-state views-err">
                Pencatatan per tamu belum aktif di server. Hubungi admin.
              </p>
              <p v-else-if="!viewsData.opens.length" class="views-state">
                Belum ada tamu yang membuka link pribadinya. Kirim undangan dari
                tombol <b>Kirim</b>; setiap tamu mendapat kode berbeda.
              </p>
              <ul v-else class="views-list">
                <li
                  v-for="o in viewsData.opens"
                  :key="o.kode"
                  class="views-item"
                >
                  <div class="views-item-top">
                    <span class="views-name">{{ o.nama || "Tamu" }}</span>
                    <span class="views-kode" title="Kode undangan tamu">{{
                      o.kode
                    }}</span>
                  </div>
                  <p class="views-meta">
                    Dibuka {{ o.open_count }}× · terakhir
                    {{ formatWaktu(o.last_opened_at) }}
                  </p>
                  <div class="card-link-row">
                    <span class="card-link-text">{{
                      linkTamu(viewsTarget, o)
                    }}</span>
                    <button
                      type="button"
                      class="btn-copy"
                      :class="{ copied: copiedKode === o.kode }"
                      @click="salinLinkTamu(viewsTarget, o)"
                    >
                      {{ copiedKode === o.kode ? "Disalin" : "Salin" }}
                    </button>
                  </div>
                </li>
              </ul>
            </template>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ===== MODAL KONFIRMASI HAPUS ===== -->
    <Transition name="modal">
      <div v-if="hapusTarget" class="modal-overlay" @click="hapusTarget = null">
        <div class="modal-box" @click.stop>
          <div class="modal-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e53e3e"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="32"
              height="32"
            >
              <polyline points="3 6 5 6 21 6" />
              <path
                d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              />
            </svg>
          </div>
          <h3 class="modal-title">Hapus Undangan?</h3>
          <p class="modal-desc">
            Undangan <strong>{{ hapusTarget?.judul }}</strong> akan dihapus
            permanen dan tidak bisa dikembalikan.
            <template v-if="hapusTarget?.customerId">
              Credit <strong>{{ getCreditCost(hapusTarget.paket) }}</strong>
              akan dikembalikan ke saldo kamu.
            </template>
          </p>
          <div class="modal-actions">
            <button class="btn-modal-cancel" @click="hapusTarget = null">
              Batal
            </button>
            <button class="btn-modal-confirm" @click="konfirmasiHapus">
              Ya, Hapus
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "customer",
  title: "Undangan Saya",
  subtitle: "Kelola semua undangan Anda di sini",
});
import { ref, computed, onMounted } from "vue";
const router = useRouter();
import { useAccountStore } from "~/stores/useAccountStore";
import { getThemeLabel } from "~/config/themes";
import { getCreditCost } from "~/config/paket";
import { acaraInfo, tglPendek } from "~/utils/waktu";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";

// ===== DRAWER =====
const drawerOpen = ref(false);
const accountStore = useAccountStore();
const isLoading = ref(true);

onMounted(async () => {
  await accountStore.loadAll();
  const invs = accountStore.customerInvitations;
  await Promise.all(
    invs
      .filter((inv) => !inv.editorData && inv.editorId)
      .map((inv) => accountStore.loadInvitationEditorData(inv.editorId)),
  );
  isLoading.value = false;
});

// ===== DROPDOWN =====
const dropdownOpen = ref(false);
const toggleDropdown = () => (dropdownOpen.value = !dropdownOpen.value);
const closeDropdown = () => (dropdownOpen.value = false);

const handleEditProfile = () => {
  closeDropdown();
  router.push("/pengaturan");
};
const handleTutorial = () => {
  closeDropdown();
  router.push("/tutorial");
};
// handleLogoutSynced dipakai oleh tombol logout

// ===== USER DATA (sinkron dari store) =====
const { user, logoutAndRedirect } = useCustomerIdentity();
const handleLogoutSynced = async () => {
  closeDropdown();
  drawerOpen.value = false;
  await logoutAndRedirect("/login");
};

// ===== SEARCH & FILTER =====
const searchQuery = ref("");
const filterStatus = ref("semua");

// ===== COPY LINK =====
const copiedId = ref(null);
const copyLink = (link) => {
  navigator.clipboard.writeText(link).catch(() => {});
  setTimeout(() => {
    copiedId.value = null;
  }, 2000);
};

// ===== HAPUS =====
const hapusTarget = ref(null);
const handleHapus = (inv) => {
  hapusTarget.value = inv;
};
const konfirmasiHapus = async () => {
  if (!hapusTarget.value) return;
  const target = hapusTarget.value;
  hapusTarget.value = null;
  await accountStore.deleteInvitation(target.id, { notify: true });
};

// ===== NAV LOADING =====
const navLoading = ref(false);
const navLoadingText = ref("Memuat halaman...");

function goTo(path, text = "Memuat halaman...") {
  navLoading.value = true;
  navLoadingText.value = text;
  router.push(path);
}

// ===== NAVIGASI =====
const handleLihat = (inv) => goTo(`/preview/${inv.slug}`, "Memuat undangan...");
const handleEdit = (inv) =>
  goTo(`/edit-undangan/${inv.editorId || inv.slug}`, "Memuat editor...");
const handleKirim = (inv) =>
  goTo(
    `/edit-undangan/${inv.editorId || inv.slug}/kirim`,
    "Memuat halaman kirim...",
  );

function getInitials(name) {
  if (!name) return "?";
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

const formatTanggal = (v) => {
  if (!v) return "Belum diatur";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// ===== STATUS LABEL =====
const statusLabel = (s) => {
  if (s === "aktif") return "Aktif";
  if (s === "draft") return "Draft";
  if (s === "nonaktif") return "Nonaktif";
  if (s === "kadaluarsa") return "Kadaluarsa";
  return s;
};

// ===== DATA UNDANGAN =====
const invitations = computed(() => accountStore.customerInvitations);

// ===== FILTER COMPUTED =====
const filteredInvitations = computed(() => {
  return invitations.value
    .filter((inv) => {
      const matchSearch =
        searchQuery.value.trim() === "" ||
        inv.judul.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        inv.customer.toLowerCase().includes(searchQuery.value.toLowerCase());
      const matchStatus =
        filterStatus.value === "semua" || inv.status === filterStatus.value;
      return matchSearch && matchStatus;
    })
    .map((inv) => ({
      ...inv,
      mempelai: inv.customer,
      // Tgl Acara Utama dari editor (paling baru); kolom database sebagai cadangan
      tanggal: inv.editorData?.undangan?.tglAcaraUtama || inv.tanggalAcara,
      acara: acaraInfo(
        inv.editorData?.undangan?.tglAcaraUtama || inv.tanggalAcara,
      ),
      waktuAcara: [
        inv.editorData?.undangan?.waktuAcaraUtama,
        inv.editorData?.undangan?.zonaWaktuAcara,
      ]
        .filter(Boolean)
        .join(" "),
      dibuat: tglPendek(inv.createdAt),
      judul: inv.editorData?.undangan?.judulPengaturan || inv.judul || "",
      // Foto: pakai thumbnailWa dari editorData, fallback ke fotoCouple, lalu kolom foto DB
      foto:
        inv.editorData?.undangan?.thumbnailWa ||
        inv.editorData?.undangan?.fotoCouple ||
        inv.foto ||
        "",
      hadir: Array.isArray(inv.editorData?.daftarTamu)
        ? inv.editorData.daftarTamu.filter((t) => t.hadir === true).length
        : 0,
      // Total semua tamu (hadir, tidak hadir, belum konfirmasi)
      tamu: Array.isArray(inv.editorData?.daftarTamu)
        ? inv.editorData.daftarTamu.length
        : (inv.tamu ?? 0),
      ucapan: Array.isArray(inv.editorData?.daftarTamu)
        ? inv.editorData.daftarTamu.filter(
            (t) => t.ucapan && String(t.ucapan).trim(),
          ).length
        : (inv.ucapan ?? 0),
    }));
});

// ===== VIEWS: tamu yang sudah membuka link =====
const viewsTarget = ref(null);
const viewsData = ref(null);
const viewsLoading = ref(false);
const viewsError = ref("");
const copiedKode = ref("");

const formatWaktu = (v) => {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Link personal tamu = link undangan + nama + kode uniknya
const linkTamu = (inv, o) => {
  const base =
    String(inv?.link || "").split("?")[0] ||
    `https://Playmoment.id/${inv?.slug || ""}`;
  return `${base}?to=${encodeURIComponent(o.nama || "")}&k=${encodeURIComponent(o.kode)}`;
};
const salinLinkTamu = (inv, o) => {
  navigator.clipboard.writeText(linkTamu(inv, o)).catch(() => {});
  copiedKode.value = o.kode;
  setTimeout(() => {
    if (copiedKode.value === o.kode) copiedKode.value = "";
  }, 2000);
};

const openViews = async (inv) => {
  viewsTarget.value = inv;
  viewsData.value = null;
  viewsError.value = "";
  viewsLoading.value = true;
  const target = inv;
  try {
    const res = await $fetch("/api/invitations/opens", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accountStore.currentUser?.sessionToken || ""}`,
      },
      body: { invitationId: inv.id },
    });
    if (viewsTarget.value === target) viewsData.value = res;
  } catch (err) {
    if (viewsTarget.value === target) {
      viewsError.value =
        err?.data?.message ||
        (err?.statusCode === 404 || err?.response?.status === 404
          ? "Server belum mendukung fitur views. Pasang endpoint terbaru."
          : "Gagal memuat data views. Coba lagi.");
    }
  } finally {
    if (viewsTarget.value === target) viewsLoading.value = false;
  }
};
const closeViews = () => {
  viewsTarget.value = null;
  viewsData.value = null;
};

// ===== SUMMARY STATS =====
const summaryStats = computed(() => [
  { label: "Total Undangan", value: invitations.value.length },
  {
    label: "Aktif",
    value: invitations.value.filter((i) => i.status === "aktif").length,
  },
  {
    label: "Draft",
    value: invitations.value.filter((i) => i.status === "draft").length,
  },
  {
    label: "Total Tamu",
    value: invitations.value.reduce((a, b) => a + b.tamu, 0),
  },
  {
    label: "Total Views",
    value: invitations.value.reduce((a, b) => a + (Number(b.views) || 0), 0),
  },
]);
</script>

<style scoped>
/* ===========================
   LAYOUT (sama persis dashboard)
=========================== */

/* ===========================
   TOPBAR
=========================== */

/* ===========================
   DROPDOWN
=========================== */

/* ===========================
   SCROLL BODY
=========================== */

/* ===========================
   TOOLBAR
=========================== */
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.toolbar-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.search-wrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 12px;
  color: var(--pm-muted);
  pointer-events: none;
}
.search-input {
  width: 100%;
  padding: 10px 14px 10px 36px;
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  font-size: 13.5px;
  color: var(--pm-ink);
  font-family: inherit;
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.search-input:focus {
  border-color: var(--pm-primary);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
}
.search-input::placeholder {
  color: #94a3b8;
}
.filter-select {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: var(--pm-ink-soft);
  font-weight: 600;
  outline: none;
  font-family: inherit;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 0.15s;
}
.filter-select:focus {
  border-color: var(--pm-primary);
}
.btn-buat-undangan {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  background: var(--pm-primary);
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 11px 18px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s;
}
.btn-buat-undangan:hover {
  background: var(--pm-primary-dark);
}

/* ===========================
   SUMMARY STRIP
=========================== */
.summary-strip {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
.summary-strip .summary-item:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}
.summary-item {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.summary-num {
  font-size: 24px;
  font-weight: 900;
  color: var(--pm-ink);
  line-height: 1.1;
}
.summary-label {
  font-size: 12px;
  color: var(--pm-muted);
  font-weight: 600;
}

/* ===========================
   EMPTY STATE
=========================== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 24px;
  gap: 10px;
  background: var(--pm-surface);
  border-radius: var(--pm-radius);
  border: 1px dashed #cbd5e1;
}
.empty-icon {
  width: 72px;
  height: 72px;
  background: var(--pm-primary-soft);
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}
.empty-title {
  font-size: 17px;
  font-weight: 800;
  color: var(--pm-ink);
  margin: 0;
}
.empty-sub {
  font-size: 13.5px;
  color: var(--pm-muted);
  margin: 0 0 8px;
  text-align: center;
}
.empty-state .btn-buat-undangan {
  width: auto;
}

/* ===========================
   INVITATION LIST
=========================== */
.invitation-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.invitation-card {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.invitation-card:hover {
  border-color: #cbd5e1;
  box-shadow:
    0 2px 4px rgba(15, 23, 42, 0.05),
    0 8px 24px rgba(15, 23, 42, 0.07);
}

/* Thumbnail */
.card-thumb {
  position: relative;
  height: 150px;
  overflow: hidden;
  background: var(--pm-primary-soft);
  flex-shrink: 0;
}
.card-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.card-thumb-placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
}
.card-thumb-initial {
  font-size: 36px;
  font-weight: 900;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.92);
}
.card-theme-label {
  position: absolute;
  left: 10px;
  bottom: 10px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: rgba(15, 23, 42, 0.6);
  padding: 4px 10px;
  border-radius: 6px;
  backdrop-filter: blur(4px);
}

/* Isi */
.card-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.card-body {
  padding: 16px 16px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.card-title {
  font-size: 15.5px;
  font-weight: 800;
  color: var(--pm-ink);
  margin: 0;
  flex: 1;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.card-status {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}
.status-aktif {
  background: #dcfce7;
  color: #166534;
}
.status-draft {
  background: #fef3c7;
  color: #92400e;
}
.status-kadaluarsa {
  background: #fee2e2;
  color: #991b1b;
}
.status-nonaktif {
  background: #f1f5f9;
  color: #64748b;
}
.card-mempelai {
  font-size: 13px;
  color: var(--pm-muted);
  margin: -6px 0 0;
}

/* Statistik */
.card-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  margin: 0;
  border: 1px solid var(--pm-line-soft);
  border-radius: 10px;
  background: var(--pm-bg);
}
.card-stat {
  padding: 10px 12px;
  min-width: 0;
}
.card-stat + .card-stat {
  border-left: 1px solid var(--pm-line);
}
.card-stat-date,
.card-stat-created {
  grid-column: span 2;
  border-bottom: 1px solid var(--pm-line);
}
.card-stat-created + .card-stat {
  border-left: none;
}
.acara-dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  font-size: 13px !important;
  line-height: 1.3;
}
.acara-badge {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 800;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--pm-line-soft);
  color: var(--pm-muted);
}
.acara-badge.ab-soon {
  background: #fef3c7;
  color: #b45309;
}
.acara-badge.ab-future {
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
}
.card-stat dt {
  font-size: 11px;
  font-weight: 600;
  color: var(--pm-muted);
  margin: 0 0 2px;
}
.card-stat dd {
  font-size: 14px;
  font-weight: 800;
  color: var(--pm-ink);
  margin: 0;
}

/* Link */
.card-link-row {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  padding: 5px 5px 5px 12px;
}
.card-link-text {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  color: var(--pm-ink-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.btn-copy {
  display: flex;
  align-items: center;
  gap: 5px;
  background: var(--pm-bg);
  color: var(--pm-ink-soft);
  border: 1px solid var(--pm-line);
  border-radius: 7px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 0.15s;
}
.btn-copy:hover {
  background: var(--pm-line-soft);
}
.btn-copy.copied {
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  border-color: #99f6e4;
}

/* Views */
.views-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px 2px 6px;
  margin: -2px 0 -2px -6px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: none;
  cursor: pointer;
  font: inherit;
  font-weight: 800;
  color: var(--pm-primary-dark);
  transition:
    background 0.15s,
    border-color 0.15s;
}
.views-btn:hover {
  background: var(--pm-primary-soft);
  border-color: #99f6e4;
}
.views-box {
  background: #fff;
  border-radius: 20px;
  width: 100%;
  max-width: 480px;
  max-height: min(86dvh, 640px);
  display: flex;
  flex-direction: column;
  box-shadow: 0 16px 64px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}
.views-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 18px 12px;
}
.views-head-txt {
  flex: 1;
  min-width: 0;
}
.views-title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: var(--pm-ink);
}
.views-sub {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--pm-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.views-close {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 10px;
  background: var(--pm-bg);
  color: var(--pm-ink-soft);
  cursor: pointer;
  flex-shrink: 0;
}
.views-close:hover {
  background: var(--pm-line);
}
.views-sum {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 0 18px;
  border: 1px solid var(--pm-line-soft);
  border-radius: 12px;
  background: var(--pm-bg);
}
.views-sum > div {
  padding: 10px 12px;
  min-width: 0;
}
.views-sum > div + div {
  border-left: 1px solid var(--pm-line);
}
.views-sum b {
  display: block;
  font-size: 18px;
  font-weight: 800;
  color: var(--pm-ink);
}
.views-sum span {
  font-size: 11px;
  font-weight: 600;
  color: var(--pm-muted);
}
.views-body {
  padding: 12px 18px 18px;
  overflow-y: auto;
  min-height: 0;
}
.views-state {
  margin: 18px 0;
  text-align: center;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--pm-muted);
}
.views-err {
  color: var(--pm-danger);
}
.views-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.views-item {
  border: 1px solid var(--pm-line);
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.views-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.views-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--pm-ink);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.views-kode {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  flex-shrink: 0;
}
.views-meta {
  margin: 0;
  font-size: 12px;
  color: var(--pm-muted);
}

/* Aksi */
.card-footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px 16px;
  border-top: 1px solid var(--pm-line-soft);
}
.btn-act {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--pm-line);
  background: var(--pm-surface);
  color: var(--pm-ink-soft);
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
}
.btn-act:hover {
  background: var(--pm-bg);
  color: var(--pm-ink);
}
.btn-act-primary {
  background: var(--pm-primary);
  border-color: var(--pm-primary);
  color: #fff;
}
.btn-act-primary:hover {
  background: var(--pm-primary-dark);
  border-color: var(--pm-primary-dark);
  color: #fff;
}
.btn-act-danger {
  flex: 0 0 auto;
  padding: 9px 11px;
  color: #94a3b8;
}
.btn-act-danger:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: var(--pm-danger);
}

/* ===========================
   MODAL KONFIRMASI HAPUS
=========================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-box {
  background: #fff;
  border-radius: 20px;
  padding: 32px 28px;
  max-width: 360px;
  width: 100%;
  text-align: center;
  box-shadow: 0 16px 64px rgba(0, 0, 0, 0.2);
}
.modal-icon {
  width: 64px;
  height: 64px;
  background: #fff5f5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.modal-title {
  font-size: 18px;
  font-weight: 800;
  color: var(--pm-ink);
  margin: 0 0 8px;
}
.modal-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 24px;
  line-height: 1.6;
}
.modal-actions {
  display: flex;
  gap: 10px;
}
.btn-modal-cancel {
  flex: 1;
  padding: 12px;
  background: #f0f4f8;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  color: var(--pm-ink);
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}
.btn-modal-cancel:hover {
  background: #e2e8f0;
}
.btn-modal-confirm {
  flex: 1;
  padding: 12px;
  background: #e53e3e;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}
.btn-modal-confirm:hover {
  background: #c53030;
}

/* ===========================
   MOBILE DRAWER
=========================== */

/* ===========================
   TRANSITIONS
=========================== */

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-active .modal-box,
.modal-leave-active .modal-box {
  transition:
    transform 0.2s,
    opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-box,
.modal-leave-to .modal-box {
  transform: scale(0.93);
  opacity: 0;
}

/* ===========================
   HELPERS
=========================== */

/* Override sidebar di drawer */

/* ===========================
   RESPONSIVE
=========================== */
@media (min-width: 640px) {
  .summary-strip {
    grid-template-columns: repeat(5, 1fr);
  }
  .summary-strip .summary-item:last-child:nth-child(odd) {
    grid-column: auto;
  }
  .invitation-card {
    flex-direction: row;
  }
  .card-thumb {
    width: 190px;
    height: auto;
    min-height: 100%;
  }
}
@media (min-width: 1024px) {
  .toolbar {
    flex-direction: row;
    align-items: center;
  }
  .toolbar-row {
    flex: 1;
  }
  .btn-buat-undangan {
    width: auto;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .invitation-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
  .invitation-card {
    flex-direction: column;
  }
  .card-thumb {
    width: auto;
    height: 170px;
    min-height: 0;
  }
}
@media (min-width: 1280px) {
  .invitation-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* ===========================
   SKELETON LOADING
=========================== */
@keyframes skeleton-shimmer {
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400px 0;
  }
}

.skeleton-card {
  background: var(--pm-surface);
  border-radius: var(--pm-radius);
  border: 1px solid var(--pm-line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.skeleton-thumb {
  height: 160px;
  background: linear-gradient(90deg, #e8f4f2 25%, #f0faf9 50%, #e8f4f2 75%);
  background-size: 800px 100%;
  animation: skeleton-shimmer 1.4s infinite;
}

.skeleton-body {
  padding: 16px 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-line {
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, #e8f4f2 25%, #f0faf9 50%, #e8f4f2 75%);
  background-size: 800px 100%;
  animation: skeleton-shimmer 1.4s infinite;
}

.skeleton-line.w40 {
  width: 40%;
}
.skeleton-line.w55 {
  width: 55%;
}
.skeleton-line.w70 {
  width: 70%;
}
.skeleton-line.w80 {
  width: 80%;
}
.skeleton-line.mt8 {
  margin-top: 4px;
}

.skeleton-actions {
  height: 44px;
  border-top: 1px solid #edf2f7;
  background: linear-gradient(90deg, #e8f4f2 25%, #f0faf9 50%, #e8f4f2 75%);
  background-size: 800px 100%;
  animation: skeleton-shimmer 1.4s infinite;
}

/* ===========================
   NAV LOADING OVERLAY
=========================== */
.nav-loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 60, 55, 0.55);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.nav-loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 40px 36px;
  text-align: center;
  background: #7ecec4;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  min-width: 260px;
  max-width: 320px;
}

.nav-loading-logo-wrap {
  width: 96px;
  height: 96px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.nav-spin-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: nav-ring-spin 1.1s linear infinite;
}

@keyframes nav-ring-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.nav-loading-logo {
  width: 58px;
  height: 58px;
  object-fit: contain;
  position: relative;
  z-index: 1;
}

.nav-loading-title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin: 0;
  letter-spacing: 0.2px;
  line-height: 1.4;
}

.nav-loading-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  line-height: 1.5;
}

.nav-loading-enter-active,
.nav-loading-leave-active {
  transition: opacity 0.35s ease;
}
.nav-loading-enter-from,
.nav-loading-leave-to {
  opacity: 0;
}
/* Jarak antar blok konten (dulu di .scroll-body) */

/* Jarak antar blok konten (dulu di .scroll-body) */
</style>
