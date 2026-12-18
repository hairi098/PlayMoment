// composables/useAdminAccount.js
// Ubah nama / email / password akun admin lewat server (POST /api/admin/update-account).
// Setelah sukses, sesi (accountStore.currentUser) diperbarui sehingga sidebar, topbar
// dan dropdown profil di layout admin langsung menampilkan data terbaru.
import { computed } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { useAdminSettings } from "~/composables/useAdminSettings";
import { normalizeEmail } from "~/utils/auth-credentials";

export const ADMIN_ACCOUNT_ENDPOINT = "/api/admin/update-account";
const NO_SERVER_MSG =
  "Server belum mendukung ubah akun admin. Pasang endpoint dari folder _server-contoh (lihat CATATAN-SERVER.md).";

export function useAdminAccount() {
  const accountStore = useAccountStore();
  const { settings, update } = useAdminSettings();
  const user = computed(() => accountStore.currentUser);

  const post = (body) =>
    $fetch(ADMIN_ACCOUNT_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${user.value?.sessionToken || ""}` },
      body,
    });

  const unsupported = (err) => [404, 405, 501].includes(err?.statusCode || err?.response?.status);
  const messageOf = (err) =>
    err?.data?.message || err?.data?.statusMessage || err?.statusMessage ||
    (typeof navigator !== "undefined" && navigator.onLine === false ? "Tidak ada koneksi internet." : err?.message) ||
    "Gagal menyimpan. Coba lagi.";

  // Terapkan hasil server ke sesi yang sedang berjalan
  function applyServerUser(res, fallback) {
    const u = res?.user || {};
    accountStore.setCurrentUser({
      ...accountStore.currentUser,
      name: u.name || fallback.nama,
      email: u.email || fallback.email,
      sessionToken: res?.token || accountStore.currentUser?.sessionToken,
    });
    update("profil", { hp: String(u.hp ?? fallback.hp ?? "") });
  }

  /**
   * @returns {{ok:boolean, server?:boolean, message?:string}}
   * server=false → hanya tersimpan di perangkat ini (server belum mendukung; hanya nama & HP yang boleh).
   */
  async function updateProfile({ nama, email, hp, passwordSaatIni }) {
    const emailChanged = normalizeEmail(email) !== normalizeEmail(user.value?.email);
    try {
      const res = await post({ nama, email: normalizeEmail(email), hp, passwordSaatIni: emailChanged ? passwordSaatIni : undefined });
      applyServerUser(res, { nama, email: normalizeEmail(email), hp });
      return { ok: true, server: true };
    } catch (err) {
      if (!unsupported(err)) return { ok: false, message: messageOf(err) };
      if (emailChanged) return { ok: false, message: NO_SERVER_MSG };
      // Fallback aman: nama & HP disimpan lokal supaya tampilan tetap konsisten di perangkat ini
      accountStore.setCurrentUser({ ...accountStore.currentUser, name: nama });
      update("profil", { hp });
      return { ok: true, server: false };
    }
  }

  async function changePassword({ lama, baru }) {
    try {
      const res = await post({ passwordLama: lama, passwordBaru: baru });
      if (res?.token) accountStore.setCurrentUser({ ...accountStore.currentUser, sessionToken: res.token });
      return { ok: true };
    } catch (err) {
      return { ok: false, message: unsupported(err) ? NO_SERVER_MSG : messageOf(err) };
    }
  }

  return { user, settings, updateProfile, changePassword };
}
