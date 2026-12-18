/**
 * POST /api/invitations/opens
 * Pemilik undangan (atau admin) melihat tamu mana yang sudah membuka link-nya.
 * Header: Authorization: Bearer <token>
 * Body  : { invitationId }
 * Respons: { ok, views, anonim, opens: [{ kode, nama, open_count, first_opened_at, last_opened_at }] }
 *   anonim = total views yang tidak memakai kode tamu (link umum / kode tidak dikenal).
 */
export default defineEventHandler(async (event) => {
  const fail = (status: number, message: string) => {
    setResponseStatus(event, status);
    return { ok: false, message };
  };

  const session = getSession(event);
  if (!session) return fail(401, "Sesi login berakhir. Silakan login ulang.");

  const body = ((await readBody(event)) || {}) as Record<string, any>;
  const invitationId = body.invitationId;
  if (invitationId === undefined || invitationId === null || invitationId === "") {
    return fail(400, "invitationId wajib diisi.");
  }

  const serviceKey = getSupabaseServiceKey(event);
  if (!serviceKey) return fail(500, "Konfigurasi server belum lengkap. Hubungi admin.");
  const db = createSupabaseAdmin(serviceKey);

  const { data: inv } = await db
    .from("invitations")
    .select("id, customer_id, views")
    .eq("id", invitationId)
    .maybeSingle();
  if (!inv) return fail(404, "Undangan tidak ditemukan.");

  if (session.role !== "admin" && String(inv.customer_id) !== String(session.id)) {
    return fail(403, "Akses ditolak.");
  }

  const views = Number(inv.views) || 0;
  const { data: rows, error } = await db
    .from("invitation_opens")
    .select("kode, nama, open_count, first_opened_at, last_opened_at")
    .eq("invitation_id", String(inv.id))
    .order("last_opened_at", { ascending: false })
    .limit(1000);

  if (error) {
    // Tabel belum dibuat → tetap tampilkan total views
    return { ok: true, views, anonim: views, opens: [], tableMissing: true };
  }

  const coded = (rows || []).reduce((a: number, r: any) => a + (Number(r.open_count) || 0), 0);
  return { ok: true, views, anonim: Math.max(0, views - coded), opens: rows || [] };
});
