// Ubah waktu database (UTC) menjadi Date; null bila tidak terbaca
export const keTanggal = (v) => {
  if (!v) return null
  let s = String(v)
  if (/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(s)) s = s.replace(' ', 'T') + 'Z'
  const d = new Date(s)
  return isNaN(d) ? null : d
}
// Waktu ditampilkan sesuai zona waktu perangkat admin
export const formatWaktu = (v) => {
  const d = keTanggal(v)
  if (!d) return v || '-'
  const opt = { day: 'numeric', month: 'short', year: 'numeric' }
  if (String(v).length > 10) Object.assign(opt, { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
  return d.toLocaleString('id-ID', opt)
}

// ── Tanggal acara (kolom tanggal_acara / "Tgl Acara Utama" di editor) ──
const _HARI = 86400000
const _BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember']
// Terima "2026-12-20", "20 Desember 2026", atau format tanggal lain yang bisa dibaca Date
export const tanggalAcaraDate = (v) => {
  if (!v) return null
  const s = String(v).trim()
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return new Date(+m[1], +m[2] - 1, +m[3])
  m = s.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/)
  if (m) { const mi = _BULAN.findIndex(b => b.startsWith(m[2].slice(0, 3))); if (mi >= 0) return new Date(+m[3], mi, +m[1]) }
  return keTanggal(s)
}
const _awalHari = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
// → { state: none|past|soon|future, days, text, badge }
export const acaraInfo = (raw) => {
  const d = tanggalAcaraDate(raw)
  if (!d) return { state: 'none', days: null, text: raw ? String(raw) : 'Belum diatur', badge: '' }
  const days = Math.round((_awalHari(d) - _awalHari(new Date())) / _HARI)
  const text = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  if (days < 0) return { state: 'past', days, text, badge: 'Sudah lewat' }
  if (days === 0) return { state: 'soon', days, text, badge: 'Hari ini' }
  if (days <= 7) return { state: 'soon', days, text, badge: `H-${days}` }
  return { state: 'future', days, text, badge: `H-${days}` }
}
// Tanggal pendek, mis. "18 Des 2026"; "—" bila kosong
export const tglPendek = (v) => { const d = keTanggal(v); return d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—' }
