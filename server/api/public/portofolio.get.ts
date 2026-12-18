/**
 * GET /api/public/portofolio?page=1&limit=8&kategori=Wedding
 * Portofolio di halaman Tentang. Admin memilih undangan mana yang tampil (tabel `portofolio`);
 * nama, foto, dan tanggal selalu diambil LANGSUNG dari undangan itu, jadi ikut berubah saat
 * customer mengedit undangannya (tidak ada salinan data).
 * Hanya undangan yang online dan bukan draft/nonaktif yang ditampilkan.
 */
import { PORTO_KATEGORI } from "~/config/portofolio";

const BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

function bulanTahun(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${BULAN[+m[2] - 1] || ""} ${m[1]}`.trim();
  m = s.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (m) {
    const i = BULAN.findIndex((b) => b.toLowerCase().startsWith(m![2].slice(0, 3)));
    if (i >= 0) return `${BULAN[i]} ${m[3]}`;
  }
  return s;
}

// Hanya URL/path gambar yang wajar; data: URL dibatasi ukurannya agar daftar tetap ringan
function okImg(v: unknown, allowLocalAssets = true): string {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/")) return !allowLocalAssets && s.startsWith("/assets") ? "" : s;
  if (/^data:image\//i.test(s) && s.length < 300_000) return s;
  return "";
}

export default defineEventHandler(async (event) => {
  const q = getQuery(event);
  const page = Math.max(1, parseInt(String(q.page || "1")) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(String(q.limit || "8")) || 8));
  const kategori = String(q.kategori || "").trim();
  const empty = { items: [] as any[], hasMore: false };

  if (kategori && !PORTO_KATEGORI.includes(kategori)) return empty;

  const serviceKey = getSupabaseServiceKey(event);
  if (!serviceKey) return empty;
  const db = createSupabaseAdmin(serviceKey);

  let query = db
    .from("portofolio")
    .select("invitation_id, kategori, created_at", { count: "exact" })
    .order("created_at", { ascending: false });
  if (kategori) query = query.eq("kategori", kategori);
  const from = (page - 1) * limit;
  const { data: rows, count, error } = await query.range(from, from + limit - 1);
  if (error || !rows?.length) return empty; // tabel belum dibuat / belum ada yang dipilih

  const ids = rows.map((r: any) => r.invitation_id);
  const { data: invs } = await db
    .from("invitations")
    .select(
      "id, slug, judul, foto, tanggal_acara, status, undangan_aktif, " +
        "nama:editor_data->undangan->>judulPengaturan, " +
        "thumb:editor_data->undangan->>thumbnailWa, " +
        "couple:editor_data->undangan->>fotoCouple, " +
        "tgl:editor_data->undangan->>tglAcaraUtama",
    )
    .in("id", ids);
  const byId = new Map((invs || []).map((i: any) => [String(i.id), i]));

  const items = rows
    .map((r: any) => {
      const i: any = byId.get(String(r.invitation_id));
      if (!i || !i.slug) return null;
      if (i.undangan_aktif === false || i.status === "draft" || i.status === "nonaktif") return null;
      return {
        id: String(i.id),
        slug: i.slug,
        nama_klien: i.nama || i.judul || "Undangan",
        kategori: r.kategori,
        tanggal: bulanTahun(i.tgl || i.tanggal_acara),
        foto_url: okImg(i.thumb) || okImg(i.couple, false) || okImg(i.foto) || "",
        link_undangan: `/preview/${i.slug}`,
      };
    })
    .filter(Boolean);

  setHeader(event, "Cache-Control", "public, max-age=30, s-maxage=60");
  return { items, hasMore: (count ?? 0) > page * limit };
});
