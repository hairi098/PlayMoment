import { computed } from "vue";
import { getPaketByAdminName } from "~/config/paket";
import { useCustomerQuota } from "~/composables/useCustomerQuota";
import { useNotify } from "~/composables/useNotify";

/**
 * Satu pintu untuk tombol "Buat Undangan" (sidebar, bottom nav, dashboard, dll).
 * Cek paket & kuota DI DEPAN, supaya user tidak masuk ke halaman tema lalu gagal
 * diam-diam saat undangan disimpan (addInvitation mengembalikan null kalau kuota habis).
 */
export function useCreateInvitation() {
  const notify = useNotify();
  const { currentCustomer, quota } = useCustomerQuota();

  const hasPackage = computed(
    () => !!getPaketByAdminName(currentCustomer.value?.paket),
  );

  /** null = boleh buat; selain itu alasan kenapa belum bisa */
  const blockReason = computed(() => {
    if (!hasPackage.value) return "no-package";
    const c = currentCustomer.value;
    if (c?.status && c.status !== "aktif") return "inactive";
    if (quota.value.limitReached) return "limit";
    if ((quota.value.credits ?? 0) < (quota.value.cost ?? 1)) return "credit";
    return null;
  });

  const goCreate = () => {
    switch (blockReason.value) {
      case "no-package":
        notify.info("Pilih paket dulu ya", {
          id: "create-gate",
          description: "Paket dibutuhkan sebelum kamu bisa membuat undangan.",
        });
        return navigateTo("/paket");
      case "inactive":
        notify.warning("Akunmu belum aktif", {
          id: "create-gate",
          description: "Hubungi admin lewat menu Bantuan untuk mengaktifkan akun.",
        });
        return navigateTo("/bantuan");
      case "limit":
        notify.warning("Kuota undangan sudah penuh", {
          id: "create-gate",
          description: `Paketmu maksimal ${quota.value.max} undangan. Hapus undangan lama atau upgrade paket.`,
        });
        return navigateTo("/undangan");
      case "credit":
        notify.warning("Credit tidak cukup", {
          id: "create-gate",
          description: "Tambah credit atau perpanjang paket untuk membuat undangan baru.",
        });
        return navigateTo("/paket");
      default:
        return navigateTo("/tema");
    }
  };

  return { goCreate, blockReason, hasPackage, quota };
}
