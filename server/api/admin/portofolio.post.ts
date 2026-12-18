/**
 * POST /api/admin/portofolio   (khusus admin; header Authorization: Bearer <token>)
 *   { action: "list" }                                   → { ok, items: [{ invitation_id, kategori }] }
 *   { action: "set", invitationId, aktif, kategori? }    → tampilkan / sembunyikan undangan di portofolio
 */
import { PORTO_KATEGORI } from "~/config/portofolio";

export default defineEventHandler(async (event) => {
  const fail = (status: number, message: string) => {
    setResponseStatus(event, status);
    return { ok: false, message };
  };

  const session = getSession(event);
  if (!session || session.role !== "admin") return fail(403, "Akses ditolak.");

  const serviceKey = getSupabaseServiceKey(event);
  if (!serviceKey) return fail(500, "Konfigurasi server belum lengkap.");
  const db = createSupabaseAdmin(serviceKey);

  const body = ((await readBody(event)) || {}) as Record<string, any>;

  if (body.action === "list") {
    const { data, error } = await db.from("portofolio").select("invitation_id, kategori");
    if (error) return { ok: true, items: [], tableMissing: true };
    return { ok: true, items: data || [] };
  }

  if (body.action === "set") {
    const id = body.invitationId;
    if (id === undefined || id === null || id === "") return fail(400, "invitationId wajib diisi.");
    const invId = String(id);

    if (!body.aktif) {
      const { error } = await db.from("portofolio").delete().eq("invitation_id", invId);
      if (error) return fail(503, "Tabel portofolio belum dibuat. Jalankan portofolio.sql di Supabase.");
      return { ok: true };
    }

    const kategori = String(body.kategori || "Wedding");
    if (!PORTO_KATEGORI.includes(kategori)) return fail(422, "Kategori tidak dikenal.");
    const { data: inv } = await db.from("invitations").select("id").eq("id", id).maybeSingle();
    if (!inv) return fail(404, "Undangan tidak ditemukan.");

    const { error } = await db
      .from("portofolio")
      .upsert({ invitation_id: invId, kategori }, { onConflict: "invitation_id" });
    if (error) return fail(503, "Tabel portofolio belum dibuat. Jalankan portofolio.sql di Supabase.");
    return { ok: true };
  }

  return fail(400, "Aksi tidak dikenal.");
});
