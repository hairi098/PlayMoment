<template>
  <div class="ba-wrap">
    <p class="adm-page-desc">
      Buat akun customer secara manual, lengkap dengan paket, credit, dan
      kredensial yang siap dikirim.
    </p>

    <div class="ba-grid">
      <!-- ═══ Kiri: form atau hasil ═══ -->
      <div class="ba-main">
        <!-- Berhasil -->
        <div v-if="created" class="adm-card ba-done">
          <div class="ba-done-head">
            <span class="ba-done-ico"><UIcon name="i-lucide-check" /></span>
            <div>
              <h2 class="ba-done-t">Akun berhasil dibuat</h2>
              <p class="ba-sub">
                Kirim data login ini ke customer. Password hanya tampil di sini.
              </p>
            </div>
          </div>
          <dl class="ba-cred">
            <div>
              <dt>Nama</dt>
              <dd>{{ created.nama }}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                {{ created.email
                }}<button
                  class="ba-cp"
                  aria-label="Salin email"
                  @click="copy(created.email, 'Email')"
                >
                  <UIcon name="i-lucide-copy" />
                </button>
              </dd>
            </div>
            <div>
              <dt>Password</dt>
              <dd class="ba-mono">
                {{ created.password
                }}<button
                  class="ba-cp"
                  aria-label="Salin password"
                  @click="copy(created.password, 'Password')"
                >
                  <UIcon name="i-lucide-copy" />
                </button>
              </dd>
            </div>
            <div>
              <dt>Paket</dt>
              <dd>{{ created.paket }} · {{ created.credits }} credit</dd>
            </div>
            <div>
              <dt>Masa aktif</dt>
              <dd>sampai {{ created.expiry }}</dd>
            </div>
          </dl>
          <p
            v-if="created.invoiceMsg"
            class="ba-inv"
            :class="{ ok: created.invoiceOk }"
          >
            <UIcon
              :name="
                created.invoiceOk ? 'i-lucide-link' : 'i-lucide-circle-alert'
              "
            />
            {{ created.invoiceMsg }}
          </p>
          <div class="ba-done-acts">
            <button
              class="adm-btn adm-btn-outline"
              @click="copy(credText(created), 'Data login')"
            >
              <UIcon name="i-lucide-clipboard-copy" /> Salin semua
            </button>
            <a
              v-if="waLink(created)"
              class="adm-btn ba-wa"
              :href="waLink(created)"
              target="_blank"
              rel="noopener"
              ><UIcon name="i-lucide-send" /> Kirim via WhatsApp</a
            >
            <button
              class="adm-btn adm-btn-primary ba-again"
              @click="created = null"
            >
              <UIcon name="i-lucide-user-plus" /> Buat akun lagi
            </button>
          </div>
        </div>

        <!-- Form -->
        <form v-else class="ba-form" novalidate @submit.prevent="submit">
          <section class="adm-card">
            <header class="ba-sec-head">
              <span class="ba-step">1</span>
              <div>
                <h2 class="ba-sec-t">Informasi pribadi</h2>
                <p class="ba-sub">Data kontak customer.</p>
              </div>
            </header>
            <div class="adm-card-body ba-fields">
              <div class="adm-field ba-span">
                <label class="adm-label" for="ba-nama"
                  >Nama lengkap <b class="ba-req">*</b></label
                >
                <input
                  id="ba-nama"
                  v-model="form.nama"
                  class="adm-input"
                  :class="{ bad: errors.nama }"
                  placeholder="Nama lengkap"
                  autocomplete="off"
                  @input="errors.nama = ''"
                />
                <p v-if="errors.nama" class="ba-err">{{ errors.nama }}</p>
              </div>
              <div class="adm-field">
                <label class="adm-label" for="ba-email"
                  >Email <b class="ba-req">*</b></label
                >
                <input
                  id="ba-email"
                  v-model="form.email"
                  type="email"
                  class="adm-input"
                  :class="{ bad: errors.email || emailTaken }"
                  placeholder="email@contoh.com"
                  autocomplete="off"
                  inputmode="email"
                  @input="errors.email = ''"
                />
                <p v-if="errors.email || emailTaken" class="ba-err">
                  {{ errors.email || "Email ini sudah dipakai customer lain." }}
                </p>
                <p v-else-if="emailOk" class="ba-ok">
                  <UIcon name="i-lucide-check" /> Email tersedia
                </p>
              </div>
              <div class="adm-field">
                <label class="adm-label" for="ba-hp"
                  >No. HP / WhatsApp <b class="ba-req">*</b></label
                >
                <input
                  id="ba-hp"
                  v-model="form.hp"
                  class="adm-input"
                  :class="{ bad: errors.hp }"
                  placeholder="0812 3456 7890"
                  autocomplete="off"
                  inputmode="tel"
                  @input="errors.hp = ''"
                />
                <p v-if="errors.hp" class="ba-err">{{ errors.hp }}</p>
              </div>
            </div>
          </section>

          <section class="adm-card">
            <header class="ba-sec-head">
              <span class="ba-step">2</span>
              <div>
                <h2 class="ba-sec-t">Keamanan akun</h2>
                <p class="ba-sub">
                  Buat sendiri atau gunakan password acak yang aman.
                </p>
              </div>
            </header>
            <div class="adm-card-body ba-fields">
              <div class="adm-field">
                <label class="adm-label" for="ba-pw"
                  >Password <b class="ba-req">*</b></label
                >
                <div class="ba-pw">
                  <input
                    id="ba-pw"
                    v-model="form.password"
                    :type="showPass ? 'text' : 'password'"
                    class="adm-input"
                    :class="{ bad: errors.password }"
                    placeholder="Minimal 8 karakter"
                    autocomplete="new-password"
                    @input="errors.password = ''"
                  />
                  <button
                    type="button"
                    class="ba-eye"
                    :aria-label="showPass ? 'Sembunyikan' : 'Tampilkan'"
                    @click="showPass = !showPass"
                  >
                    <UIcon
                      :name="showPass ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                    />
                  </button>
                </div>
                <div class="ba-meter" :data-lv="strength.lv" aria-hidden="true">
                  <i /><i /><i /><i />
                </div>
                <p class="ba-hint">
                  {{
                    form.password
                      ? "Kekuatan: " + strength.label
                      : "Gunakan huruf besar, kecil, angka, dan simbol."
                  }}
                </p>
                <p v-if="errors.password" class="ba-err">
                  {{ errors.password }}
                </p>
              </div>
              <div class="adm-field">
                <label class="adm-label" for="ba-pw2"
                  >Konfirmasi password <b class="ba-req">*</b></label
                >
                <div class="ba-pw">
                  <input
                    id="ba-pw2"
                    v-model="form.konfirmasi"
                    :type="showPass ? 'text' : 'password'"
                    class="adm-input"
                    :class="{ bad: errors.konfirmasi }"
                    placeholder="Ulangi password"
                    autocomplete="new-password"
                    @input="errors.konfirmasi = ''"
                  />
                </div>
                <p v-if="errors.konfirmasi" class="ba-err">
                  {{ errors.konfirmasi }}
                </p>
                <p
                  v-else-if="
                    form.konfirmasi && form.konfirmasi === form.password
                  "
                  class="ba-ok"
                >
                  <UIcon name="i-lucide-check" /> Password cocok
                </p>
              </div>
              <div class="ba-span">
                <button
                  type="button"
                  class="adm-btn adm-btn-outline adm-btn-sm"
                  @click="generatePw"
                >
                  <UIcon name="i-lucide-wand-sparkles" /> Buat password acak
                </button>
              </div>
            </div>
          </section>

          <section class="adm-card">
            <header class="ba-sec-head">
              <span class="ba-step">3</span>
              <div>
                <h2 class="ba-sec-t">Paket &amp; credit</h2>
                <p class="ba-sub">
                  Pilih paket, credit awal mengikuti paket dan bisa diubah.
                </p>
              </div>
            </header>
            <div class="adm-card-body">
              <div class="ba-paket" role="radiogroup" aria-label="Paket">
                <button
                  v-for="p in paketOptions"
                  :key="p.nama"
                  type="button"
                  role="radio"
                  :aria-checked="form.paket === p.nama"
                  class="ba-pk"
                  :class="{ on: form.paket === p.nama }"
                  @click="form.paket = p.nama"
                >
                  <span class="ba-pk-tick"
                    ><UIcon name="i-lucide-check"
                  /></span>
                  <span class="ba-pk-n">{{ p.nama }}</span>
                  <span class="ba-pk-h">{{ p.harga }}</span>
                  <span class="ba-pk-m">{{ p.masaLabel }}</span>
                  <span class="ba-pk-c"
                    >{{ getPackageCredits(p.nama) }} credit</span
                  >
                </button>
              </div>

              <div class="ba-fields ba-mt">
                <div class="adm-field">
                  <label class="adm-label" for="ba-cr">Credit awal</label>
                  <div class="ba-step-in">
                    <button
                      type="button"
                      aria-label="Kurangi"
                      :disabled="form.credits <= 0"
                      @click="form.credits = Math.max(0, form.credits - 1)"
                    >
                      <UIcon name="i-lucide-minus" />
                    </button>
                    <input
                      id="ba-cr"
                      v-model.number="form.credits"
                      type="number"
                      min="0"
                      inputmode="numeric"
                    />
                    <button
                      type="button"
                      aria-label="Tambah"
                      @click="form.credits++"
                    >
                      <UIcon name="i-lucide-plus" />
                    </button>
                  </div>
                  <p class="ba-hint">
                    Bawaan {{ form.paket }}: {{ defaultCredits }} credit ·
                    {{ getCreditCost(form.paket) }} credit/undangan
                    <button
                      v-if="form.credits !== defaultCredits"
                      type="button"
                      class="ba-link"
                      @click="form.credits = defaultCredits"
                    >
                      Kembalikan
                    </button>
                  </p>
                </div>
                <div class="adm-field">
                  <span class="adm-label">Status awal</span>
                  <div class="ba-seg">
                    <button
                      type="button"
                      :class="{ on: form.status === 'aktif' }"
                      @click="form.status = 'aktif'"
                    >
                      Aktif
                    </button>
                    <button
                      type="button"
                      :class="{ on: form.status === 'nonaktif' }"
                      @click="form.status = 'nonaktif'"
                    >
                      Nonaktif
                    </button>
                  </div>
                </div>
                <div class="adm-field ba-span">
                  <label class="adm-label" for="ba-inv"
                    >Kode invoice <span class="ba-opt">(opsional)</span></label
                  >
                  <input
                    id="ba-inv"
                    v-model="form.invoiceCode"
                    class="adm-input ba-mono"
                    placeholder="Tautkan pesanan yang sudah ada, mis. ABC123"
                    autocomplete="off"
                    @input="
                      form.invoiceCode = form.invoiceCode
                        .toUpperCase()
                        .replace(/\s/g, '')
                    "
                  />
                </div>
              </div>
            </div>
          </section>

          <div class="ba-actions">
            <button
              class="adm-btn adm-btn-outline"
              type="button"
              :disabled="loading"
              @click="resetForm"
            >
              Reset
            </button>
            <button
              class="adm-btn adm-btn-primary"
              type="submit"
              :disabled="loading || emailTaken"
            >
              <span v-if="loading" class="ba-spin" />
              {{ loading ? "Menyimpan…" : "Buat Akun" }}
            </button>
          </div>
        </form>
      </div>

      <!-- ═══ Kanan: ringkasan & akun terbaru ═══ -->
      <aside class="ba-side">
        <div class="adm-card ba-sum">
          <div class="adm-card-head">
            <h3 class="adm-card-title">Ringkasan</h3>
          </div>
          <div class="adm-card-body">
            <div class="ba-sum-who">
              <span class="ba-av">{{
                (form.nama || "?").trim()[0]?.toUpperCase() || "?"
              }}</span>
              <div class="ba-sum-n">
                <p class="ba-sum-name">{{ form.nama || "Nama customer" }}</p>
                <p class="ba-sub">{{ form.email || "email@contoh.com" }}</p>
              </div>
            </div>
            <dl class="ba-sum-l">
              <div>
                <dt>Paket</dt>
                <dd>{{ form.paket }}</dd>
              </div>
              <div>
                <dt>Credit awal</dt>
                <dd>{{ form.credits || 0 }}</dd>
              </div>
              <div>
                <dt>Masa aktif</dt>
                <dd>{{ expiryLabel }}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span
                    class="adm-badge"
                    :class="
                      form.status === 'aktif' ? 'bs-aktif' : 'bs-nonaktif'
                    "
                    >{{ form.status === "aktif" ? "Aktif" : "Nonaktif" }}</span
                  >
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-head">
            <h3 class="adm-card-title">Akun terbaru</h3>
            <span class="ba-sub"
              >{{ accountStore.customers.length }} total</span
            >
          </div>
          <div class="adm-card-body ba-recent-b">
            <p v-if="!akunBaru.length" class="ba-empty">Belum ada akun.</p>
            <ul v-else class="ba-recent">
              <li v-for="c in akunBaru" :key="c.id">
                <span
                  class="ba-av ba-av-s"
                  :style="{
                    background: (c.color || '#7ecec4') + '30',
                    color: '#1a2e45',
                  }"
                  >{{ (c.nama || "?")[0] }}</span
                >
                <div class="ba-r-n">
                  <p class="ba-r-name">{{ c.nama }}</p>
                  <p class="ba-sub">{{ c.email }}</p>
                </div>
                <div class="ba-r-r">
                  <span class="ba-pill">{{ c.paket }}</span
                  ><span class="ba-sub">{{ ago(c.tglDaftar) }}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>

    <Transition name="fade"
      ><div v-if="toast" class="ba-toast" role="status">
        <UIcon name="i-lucide-circle-check" /> {{ toast }}
      </div></Transition
    >
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import {
  getAdminPaketCards,
  getCreditCost,
  getPackageCredits,
} from "~/config/paket";

definePageMeta({
  layout: "admin",
  title: "Buat Akun Customer",
  subtitle: "Buat akun customer secara manual",
});

const accountStore = useAccountStore();
const paketOptions = getAdminPaketCards();

const showPass = ref(false);
const loading = ref(false);
const created = ref(null);
const toast = ref("");
let tT = null;
onBeforeUnmount(() => clearTimeout(tT));
const say = (m) => {
  toast.value = m;
  clearTimeout(tT);
  tT = setTimeout(() => {
    toast.value = "";
  }, 2500);
};

const blank = () => ({
  nama: "",
  email: "",
  hp: "",
  password: "",
  konfirmasi: "",
  paket: "Premium",
  credits: getPackageCredits("Premium"),
  status: "aktif",
  invoiceCode: "",
});
const form = ref(blank());
const errors = ref({
  nama: "",
  email: "",
  hp: "",
  password: "",
  konfirmasi: "",
});
const defaultCredits = computed(() => getPackageCredits(form.value.paket));
watch(
  () => form.value.paket,
  (p) => {
    form.value.credits = getPackageCredits(p);
  },
);

// ── Email: cek duplikat langsung ──
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailValid = computed(() => emailRe.test(form.value.email.trim()));
const emailTaken = computed(
  () => emailValid.value && !!accountStore.getCustomerByEmail(form.value.email),
);
const emailOk = computed(() => emailValid.value && !emailTaken.value);

// ── Password ──
const strength = computed(() => {
  const p = form.value.password;
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  const lv = p ? Math.max(1, s) : 0;
  return { lv, label: ["", "Lemah", "Cukup", "Baik", "Kuat"][lv] };
});
function generatePw() {
  const set = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
  const buf = new Uint32Array(12);
  crypto.getRandomValues(buf);
  let pw = Array.from(buf, (n) => set[n % set.length]).join("");
  if (!/\d/.test(pw)) pw = pw.slice(0, -1) + "7";
  form.value.password = pw;
  form.value.konfirmasi = pw;
  errors.value.password = "";
  errors.value.konfirmasi = "";
  showPass.value = true;
}

// ── Masa aktif ──
const fmtDate = (d) =>
  d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const expiryOf = (paket) => {
  const hari = paketOptions.find((p) => p.nama === paket)?.hari;
  if (!hari) return "-";
  const d = new Date();
  d.setDate(d.getDate() + Number(hari));
  return fmtDate(d);
};
const expiryLabel = computed(() => expiryOf(form.value.paket));

// ── Akun terbaru ──
const akunBaru = computed(() =>
  [...accountStore.customers]
    .sort((a, b) => new Date(b.tglDaftar || 0) - new Date(a.tglDaftar || 0))
    .slice(0, 5),
);
const ago = (v) => {
  const t = v ? new Date(v).getTime() : 0;
  if (!t) return "";
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} mnt lalu`;
  if (m < 1440) return `${Math.floor(m / 60)} jam lalu`;
  return `${Math.floor(m / 1440)} hari lalu`;
};

function resetForm() {
  form.value = blank();
  errors.value = { nama: "", email: "", hp: "", password: "", konfirmasi: "" };
  showPass.value = false;
}

function validate() {
  const e = { nama: "", email: "", hp: "", password: "", konfirmasi: "" };
  const f = form.value;
  if (!f.nama.trim()) e.nama = "Nama wajib diisi.";
  if (!f.email.trim()) e.email = "Email wajib diisi.";
  else if (!emailValid.value) e.email = "Format email tidak valid.";
  const digits = f.hp.replace(/\D/g, "");
  if (!f.hp.trim()) e.hp = "No. HP wajib diisi.";
  else if (digits.length < 9 || digits.length > 15)
    e.hp = "No. HP harus 9–15 digit.";
  if (!f.password) e.password = "Password wajib diisi.";
  else if (f.password.length < 8) e.password = "Minimal 8 karakter.";
  if (f.password !== f.konfirmasi) e.konfirmasi = "Password tidak cocok.";
  errors.value = e;
  return !Object.values(e).some(Boolean);
}

async function submit() {
  if (!validate()) return;
  if (emailTaken.value) return;
  loading.value = true;
  try {
    const f = form.value;
    const credits = Math.max(0, Math.trunc(Number(f.credits) || 0));
    const customer = await accountStore.addCustomer(
      {
        nama: f.nama.trim(),
        email: f.email.trim(),
        hp: f.hp.trim(),
        paket: f.paket,
        credits,
        password: f.password,
        status: f.status,
      },
      { notify: true },
    );
    if (!customer) {
      errors.value.email =
        "Akun gagal dibuat. Periksa koneksi, lalu coba lagi.";
      return;
    }
    let invoiceMsg = "",
      invoiceOk = false;
    const code = f.invoiceCode?.trim();
    if (code) {
      const linked = await accountStore.linkOrderToCustomerByInvoice(
        code,
        customer.id,
      );
      invoiceOk = !!linked.ok;
      invoiceMsg = linked.ok
        ? `Invoice ${code} ditautkan ke akun ini.`
        : linked.message;
    }
    created.value = {
      nama: f.nama.trim(),
      email: f.email.trim().toLowerCase(),
      password: f.password,
      hp: f.hp,
      paket: f.paket,
      credits,
      expiry: expiryOf(f.paket),
      invoiceMsg,
      invoiceOk,
    };
    resetForm();
  } finally {
    loading.value = false;
  }
}

// ── Kirim kredensial ──
const loginUrl = () =>
  typeof location !== "undefined" ? location.origin + "/login" : "/login";
const credText = (c) =>
  `Halo ${c.nama}, akun Anda sudah aktif.\n\nLogin: ${loginUrl()}\nEmail: ${c.email}\nPassword: ${c.password}\nPaket: ${c.paket} (${c.credits} credit)\nAktif sampai: ${c.expiry}\n\nDemi keamanan, mohon ganti password setelah login pertama.`;
const waNumber = (hp) => {
  const d = String(hp || "").replace(/\D/g, "");
  if (d.length < 9) return "";
  return d.startsWith("0")
    ? "62" + d.slice(1)
    : d.startsWith("62")
      ? d
      : d.startsWith("8")
        ? "62" + d
        : d;
};
const waLink = (c) => {
  const n = waNumber(c.hp);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(credText(c))}` : "";
};
async function copy(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    say(`${label} disalin`);
  } catch {
    say("Gagal menyalin");
  }
}
</script>

<style scoped>
.ba-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ba-wrap .adm-page-desc {
  margin: 0;
}
.ba-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}
@media (min-width: 1100px) {
  .ba-grid {
    grid-template-columns: minmax(0, 1fr) 320px;
  }
  .ba-side {
    position: sticky;
    top: calc(var(--pm-topbar-total) + 16px);
  }
}
.ba-main,
.ba-form,
.ba-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.ba-sub {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}
.ba-req {
  color: #ef4444;
}
.ba-opt {
  font-weight: 500;
  color: #9ca3af;
}
.ba-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* Section */
.ba-sec-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #e8edf3;
}
.ba-step {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: #1a2e45;
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ba-sec-t {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #1a2e45;
}
.ba-fields {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 20px;
}
.ba-sec-head + .adm-card-body.ba-fields {
  padding: 20px;
}
@media (min-width: 640px) {
  .ba-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.ba-span {
  grid-column: 1 / -1;
}
.ba-mt {
  padding: 20px 0 0;
}
.adm-input.bad {
  border-color: #f87171;
  background: #fff8f8;
}
.ba-err {
  margin: 4px 0 0;
  font-size: 12px;
  font-weight: 600;
  color: #b91c1c;
}
.ba-ok {
  margin: 4px 0 0;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #166534;
}
.ba-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #6b7280;
}
.ba-link {
  border: 0;
  background: none;
  padding: 0 0 0 6px;
  color: #0f766e;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* Password */
.ba-pw {
  position: relative;
}
.ba-pw .adm-input {
  padding-right: 42px;
}
.ba-eye {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  font-size: 17px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ba-eye:hover {
  background: #eef2f6;
}
.ba-meter {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin-top: 8px;
}
.ba-meter i {
  height: 4px;
  border-radius: 4px;
  background: #e5eaf0;
  transition: background 0.2s;
}
.ba-meter[data-lv="1"] i:nth-child(-n + 1) {
  background: #ef4444;
}
.ba-meter[data-lv="2"] i:nth-child(-n + 2) {
  background: #f59e0b;
}
.ba-meter[data-lv="3"] i:nth-child(-n + 3) {
  background: #84cc16;
}
.ba-meter[data-lv="4"] i {
  background: #16a34a;
}

/* Paket */
.ba-paket {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.ba-pk {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 14px;
  border: 2px solid #e8edf3;
  border-radius: 14px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  font: inherit;
  transition:
    border-color 0.15s,
    background 0.15s,
    box-shadow 0.15s;
}
.ba-pk:hover {
  border-color: #9fd5ce;
}
.ba-pk.on {
  border-color: #1a2e45;
  background: #f6f9fb;
  box-shadow: 0 0 0 3px rgba(26, 46, 69, 0.08);
}
.ba-pk-tick {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #1a2e45;
  color: #fff;
  font-size: 12px;
  display: none;
  align-items: center;
  justify-content: center;
}
.ba-pk.on .ba-pk-tick {
  display: inline-flex;
}
.ba-pk-n {
  font-size: 14px;
  font-weight: 800;
  color: #1a2e45;
}
.ba-pk-h {
  font-size: 13px;
  font-weight: 800;
  color: #0f766e;
}
.ba-pk-m {
  font-size: 11.5px;
  color: #9ca3af;
}
.ba-pk-c {
  margin-top: 4px;
  padding: 2px 8px;
  border-radius: 20px;
  background: #eef7f6;
  color: #0f766e;
  font-size: 11px;
  font-weight: 700;
}
.ba-step-in {
  display: flex;
  align-items: stretch;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #f9fafb;
}
.ba-step-in button {
  width: 42px;
  border: 0;
  background: #eef2f6;
  color: #1a2e45;
  cursor: pointer;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ba-step-in button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.ba-step-in input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  text-align: center;
  font: inherit;
  font-size: 14px;
  font-weight: 800;
  color: #1a2e45;
  outline: none;
  padding: 9px 0;
  -moz-appearance: textfield;
}
.ba-step-in input::-webkit-outer-spin-button,
.ba-step-in input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.ba-seg {
  display: flex;
  padding: 3px;
  gap: 2px;
  background: #eef2f6;
  border-radius: 10px;
}
.ba-seg button {
  flex: 1;
  min-height: 38px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
}
.ba-seg button.on {
  background: #fff;
  color: #1a2e45;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

.ba-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.ba-spin {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: sp 0.7s linear infinite;
}
@keyframes sp {
  to {
    transform: rotate(360deg);
  }
}

/* Berhasil */
.ba-done {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ba-done-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ba-done-ico {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: rgba(104, 211, 145, 0.2);
  color: #166534;
  font-size: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ba-done-t {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: #1a2e45;
}
.ba-cred {
  margin: 0;
  border: 1.5px solid #e8edf3;
  border-radius: 14px;
  overflow: hidden;
}
.ba-cred > div {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  border-bottom: 1px solid #f1f4f8;
}
.ba-cred > div:last-child {
  border-bottom: 0;
}
.ba-cred dt {
  width: 92px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.ba-cred dd {
  margin: 0;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
  color: #1a2e45;
  overflow-wrap: anywhere;
}
.ba-cp {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  flex-shrink: 0;
}
.ba-cp:hover {
  background: #eef2f6;
  color: #1a2e45;
}
.ba-inv {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #b45309;
}
.ba-inv.ok {
  color: #166534;
}
.ba-done-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.ba-wa {
  background: #16a34a;
  color: #fff;
  text-decoration: none;
}
.ba-again {
  margin-left: auto;
}

/* Samping */
.ba-sum-who {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.ba-av {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #7ecec4;
  color: #1a2e45;
  font-size: 18px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ba-av-s {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  font-size: 14px;
}
.ba-sum-n {
  min-width: 0;
}
.ba-sum-name {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: #1a2e45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ba-sum-n .ba-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ba-sum-l {
  margin: 0;
}
.ba-sum-l > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px solid #f1f4f8;
  font-size: 13px;
}
.ba-sum-l dt {
  color: #6b7280;
  font-weight: 600;
}
.ba-sum-l dd {
  margin: 0;
  font-weight: 800;
  color: #1a2e45;
  text-align: right;
}
.ba-recent-b {
  padding: 6px 16px 10px;
}
.ba-recent {
  list-style: none;
  margin: 0;
  padding: 0;
}
.ba-recent li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f3f5f8;
}
.ba-recent li:last-child {
  border-bottom: 0;
}
.ba-r-n {
  flex: 1;
  min-width: 0;
}
.ba-r-name {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1a2e45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ba-r-n .ba-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ba-r-r {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}
.ba-pill {
  padding: 1px 9px;
  border-radius: 20px;
  background: rgba(126, 206, 196, 0.2);
  color: #1a2e45;
  font-size: 11px;
  font-weight: 700;
}
.ba-empty {
  margin: 0;
  padding: 18px 0;
  text-align: center;
  font-size: 13px;
  color: #9ca3af;
}
.ba-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 9999;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 12px;
  background: #1a2e45;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .ba-sec-head {
    padding: 14px;
  }
  .ba-fields {
    padding: 14px;
    gap: 14px;
  }
  .ba-mt {
    padding: 16px 0 0;
  }
  .ba-actions {
    position: sticky;
    bottom: 0;
    z-index: 5;
    margin: 0 -12px;
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
    background: rgba(255, 255, 255, 0.96);
    border-top: 1px solid #e8edf3;
    backdrop-filter: blur(6px);
  }
  .ba-actions .adm-btn {
    flex: 1;
    justify-content: center;
  }
  .ba-done {
    padding: 16px;
  }
  .ba-cred > div {
    flex-wrap: wrap;
    gap: 4px 12px;
    padding: 10px 14px;
  }
  .ba-cred dt {
    width: 100%;
  }
  .ba-done-acts .adm-btn {
    flex: 1 1 100%;
    justify-content: center;
  }
  .ba-again {
    margin-left: 0;
  }
}
</style>
