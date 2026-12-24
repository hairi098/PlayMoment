/** Hitung diskon dari konfigurasi promo. */
export function calculatePromoDiscount(promo, subtotal) {
  const base = Math.max(0, Number(subtotal) || 0)
  if (!promo?.active) return 0

  let diskon = 0
  if (promo.type === 'percent') {
    diskon = Math.floor((base * Number(promo.value || 0)) / 100)
    if (promo.maxDiskon) {
      diskon = Math.min(diskon, Number(promo.maxDiskon))
    }
  } else {
    diskon = Number(promo.value || 0)
  }

  return Math.min(Math.max(0, diskon), base)
}

/** Promo sudah lewat masa berlaku? `validUntil` = "YYYY-MM-DD", berlaku sampai akhir hari itu (waktu setempat). */
export function isPromoExpired(promo, now = Date.now()) {
  const v = promo?.validUntil
  if (!v) return false
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v))
  if (!m) return false
  const end = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999).getTime()
  return now > end
}

/** "31 Des 2026" */
export function formatPromoDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''))
  if (!m) return ''
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
