<template>
  <div class="pg">
    <div class="pg-body">
      <div class="card">
        <!-- AVATAR INISIAL -->
        <div class="photo-section">
          <div class="photo-wrap">
            <div class="avatar-initials">
              {{ getInitials(user.name) }}
            </div>
          </div>
        </div>

        <!-- PAKET AKTIF (read-only) -->
        <div class="paket-info">
          <div class="paket-info-left">
            <span class="paket-label">Paket Aktif</span>
            <span class="paket-expiry">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="12"
                height="12"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Berlaku s.d. {{ user.paketExpiry }}
            </span>
          </div>
          <span class="paket-badge">{{ user.paket }}</span>
        </div>

        <div class="divider"></div>

        <!-- FORM FIELDS -->
        <div class="form-stack">
          <div class="form-group">
            <label class="form-label">Nama <span class="req">*</span></label>
            <input
              type="text"
              class="form-input"
              v-model="form.name"
              placeholder="Masukkan nama lengkap"
            />
          </div>

          <div class="form-group">
            <label class="form-label"
              >WhatsApp Aktif <span class="req">*</span></label
            >
            <input
              type="tel"
              class="form-input"
              v-model="form.whatsapp"
              placeholder="Contoh: 081234567890"
            />
          </div>

          <div class="form-group">
            <label class="form-label"
              >E-Mail Aktif <span class="req">*</span></label
            >
            <input
              type="email"
              class="form-input"
              v-model="form.email"
              placeholder="Masukkan email"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <div class="input-wrap">
              <input
                :type="showPass ? 'text' : 'password'"
                class="form-input has-toggle"
                v-model="form.password"
                placeholder="••••••••"
              />
              <button
                class="eye-btn"
                @click="showPass = !showPass"
                type="button"
              >
                <svg
                  v-if="!showPass"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="16"
                  height="16"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="16"
                  height="16"
                >
                  <path
                    d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                  />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              </button>
            </div>
            <p class="field-hint">
              Kosongkan Password jika tidak ingin merubahnya
            </p>
          </div>
        </div>

        <p v-if="saveError" class="msg-error">⚠ {{ saveError }}</p>
        <p v-if="saveSuccess" class="msg-success">
          ✓ Profil berhasil diperbarui!
        </p>
        <button class="btn-update" @click="saveForm" :disabled="isSaving">
          {{ isSaving ? "Menyimpan..." : "Update Profile" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "customer",
  title: "Pengaturan",
  subtitle: "Kelola informasi akun Anda",
});
import { ref, watch } from "vue";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";

const drawerOpen = ref(false);
const dropdownOpen = ref(false);
const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value;
};
const closeDropdown = () => {
  dropdownOpen.value = false;
};

const handleEditProfile = () => {
  closeDropdown();
  navigateTo("/pengaturan");
};
const handleTutorial = () => {
  closeDropdown();
  navigateTo("/tutorial");
};
const handleLogout = () => {
  closeDropdown();
  return logoutAndRedirect("/login");
};

const { user, customerSource, accountStore, logoutAndRedirect } =
  useCustomerIdentity();

// INISIAL NAMA
function getInitials(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// FORM
const showPass = ref(false);
const isSaving = ref(false);
const saveError = ref("");
const saveSuccess = ref(false);

const notify = useNotify();

const form = ref({
  name: user.value.name,
  whatsapp: customerSource.value?.hp || "",
  email: user.value.email,
  password: "",
});

watch(
  () => [user.value?.name, user.value?.email, customerSource.value?.hp],
  () => {
    // refresh isi form kalau user berubah (mis. setelah login)
    form.value.name = user.value.name;
    form.value.email = user.value.email;
    form.value.whatsapp = customerSource.value?.hp || "";
  },
  { immediate: true },
);

const saveForm = async () => {
  saveError.value = "";
  saveSuccess.value = false;

  const customerId = customerSource.value?.id;
  if (!customerId) {
    saveError.value = "ID customer tidak ditemukan. Coba login ulang.";
    return;
  }

  if (!form.value.name.trim()) {
    saveError.value = "Nama tidak boleh kosong.";
    return;
  }
  if (!form.value.email.trim()) {
    saveError.value = "Email tidak boleh kosong.";
    return;
  }

  isSaving.value = true;

  try {
    // Simpan lewat server (butuh login, hanya bisa mengubah akun sendiri)
    const res = await $fetch("/api/auth/update-profile", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accountStore.currentUser?.sessionToken || ""}`,
      },
      body: {
        nama: form.value.name,
        email: form.value.email,
        hp: form.value.whatsapp,
        password: form.value.password,
      },
    });

    // Sinkronisasi store & sesi supaya tampilan langsung terupdate
    const customer = accountStore.customers.find((c) => c.id === customerId);
    if (customer) {
      customer.nama = res.user.name;
      customer.email = res.user.email;
      customer.hp = res.user.hp;
    }
    accountStore.setCurrentUser({
      ...accountStore.currentUser,
      name: res.user.name,
      email: res.user.email,
      hp: res.user.hp,
      sessionToken: res.token || accountStore.currentUser?.sessionToken,
    });
    form.value.whatsapp = res.user.hp === "-" ? "" : res.user.hp;
    notify.success("Profil berhasil disimpan");

    // Reset password field setelah berhasil
    form.value.password = "";
    saveSuccess.value = true;
    setTimeout(() => {
      saveSuccess.value = false;
    }, 3000);
  } catch (err) {
    saveError.value =
      err?.data?.message || err?.message || "Gagal menyimpan. Coba lagi.";
    notify.error("Profil gagal disimpan", { description: saveError.value });
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
* {
  box-sizing: border-box;
}

/* TOPBAR */

/* DROPDOWN */

/* SCROLL BODY */

/* CARD */
.card {
  background: #fff;
  border: 1.5px solid #e2f4f2;
  border-radius: 18px;
  padding: 24px 18px;
  box-shadow: 0 2px 10px rgba(26, 46, 69, 0.05);
}

/* AVATAR INISIAL */
.photo-section {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}
.photo-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.avatar-initials {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: #7ecec4;
  border: 4px solid #7ecec4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 900;
  color: var(--pm-ink);
  letter-spacing: 1px;
  text-transform: uppercase;
}

/* PAKET INFO */
.paket-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fffe;
  border: 1.5px solid #e2f4f2;
  border-left: 4px solid #7ecec4;
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 18px;
}
.paket-info-left {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.paket-label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}
.paket-expiry {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--pm-ink);
}
.paket-badge {
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  font-size: 11px;
  font-weight: 700;
  border-radius: 20px;
  padding: 4px 14px;
  white-space: nowrap;
}
.divider {
  height: 1px;
  background: #f0f4f8;
  margin-bottom: 18px;
}

/* FORM */
.form-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 22px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.form-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-ink);
}
.req {
  color: #e53e3e;
}
.form-input {
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid #d1e9e7;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--pm-ink);
  font-family: inherit;
  background: #f0f7f6;
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}
.form-input:focus {
  border-color: #7ecec4;
  box-shadow: 0 0 0 3px rgba(126, 206, 196, 0.15);
}
.form-input.has-toggle {
  padding-right: 44px;
}

.input-wrap {
  position: relative;
}
.eye-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  padding: 4px;
  display: flex;
  align-items: center;
  min-width: 32px;
  min-height: 32px;
  justify-content: center;
  transition: color 0.15s;
}
.eye-btn:hover {
  color: var(--pm-ink);
}
.field-hint {
  font-size: 11px;
  color: #9ca3af;
  margin: 0;
  font-weight: 500;
}

/* BTN UPDATE */
.btn-update {
  width: 100%;
  padding: 14px;
  background: #7ecec4;
  border: none;
  border-radius: 50px;
  font-size: 15px;
  font-weight: 800;
  color: var(--pm-ink);
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.2s,
    transform 0.2s;
  min-height: 48px;
}
.btn-update:hover {
  background: #7ecec4;
  transform: translateY(-2px);
  filter: brightness(0.94);
}
.btn-update:active {
  transform: scale(0.98);
}
.btn-update:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* FEEDBACK MESSAGES */
.msg-error {
  font-size: 13px;
  font-weight: 600;
  color: #e53e3e;
  background: #fff5f5;
  border: 1px solid #feb2b2;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 12px;
  margin-top: -6px;
}
.msg-success {
  font-size: 13px;
  font-weight: 600;
  color: var(--pm-ink);
  background: #f0fdf9;
  border: 1px solid #b2f0e8;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 12px;
  margin-top: -6px;
}

/* DRAWER */

/* HELPERS */

@media (min-width: 640px) {
  .card {
    padding: 24px;
  }
}

/* Jarak antar blok konten (dulu di .scroll-body) */
.pg-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  width: 100%;
  margin: 0 auto;
}
</style>
