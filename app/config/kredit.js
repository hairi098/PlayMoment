import { getPaketById } from "./paket";

// Aturan credit & kuota undangan per paket.
//
// Credit itu mata uang umum PlayMoment. Undangan cuma SALAH SATU tempat memakainya.
// Nanti kalau ada fitur lain yang makan credit, cukup tambah satu entri di BIAYA_CREDIT
// tanpa mengubah logika lain.

// Angkanya TIDAK ditulis di sini. Kuota, biaya, dan credit awal diatur di config/paket.js.

// Biaya fitur selain undangan, contoh: fotoTambahan: { basic: 5, premium: 4, prioritas: 3 }
export const BIAYA_CREDIT = {};

// "Paket Premium", "premium", "PREMIUM" -> 'premium'
export const kunciPaket = (nama) => {
  const n = String(nama || "").toLowerCase();
  if (n.includes("prioritas")) return "prioritas";
  if (n.includes("premium")) return "premium";
  if (n.includes("basic")) return "basic";
  return "";
};

const entriPaket = (nama) => getPaketById(kunciPaket(nama));

// Jumlah undangan yang didapat dari paket
export const getKuotaUndangan = (paket) => entriPaket(paket)?.maxUndangan ?? 0;

// Credit yang terpotong per pemakaian fitur (default: per undangan)
export const getCreditCost = (paket, fitur = "undangan") =>
  fitur === "undangan"
    ? (entriPaket(paket)?.creditPerUndangan ?? 0)
    : (BIAYA_CREDIT[fitur]?.[kunciPaket(paket)] ?? 0);

// Credit awal saat pesanan dikonfirmasi (Basic 30, Premium 40, Prioritas 50)
export const getInitialCredits = (paket) =>
  entriPaket(paket)?.creditPoints ?? 0;
