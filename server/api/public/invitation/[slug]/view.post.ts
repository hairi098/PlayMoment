/**
 * POST /api/public/invitation/:slug/view
 * Dipanggil halaman undangan publik saat tamu membuka link.
 * Body: { kode?: string }   // kode unik per tamu dari link ?k=...
 *
 *  - Selalu menambah invitations.views (total).
 *  - Kalau kode cocok dengan salah satu tamu di editor_data.daftarTamu → catat per tamu
 *    di tabel invitation_opens (jumlah buka, pertama & terakhir dibuka). Nama diambil dari
 *    data tamu di server, bukan dari klien, jadi kode palsu tidak membuat baris baru.
 *  - Bot/pratinjau link (WhatsApp, Telegram, dll.) tidak dihitung.
 */
const BOT_UA =
  /bot|crawler|spider|whatsapp|facebookexternalhit|telegram|slack|discord|curl|wget|python-requests|node-fetch|headless/i;
const KODE_RE = /^[a-z0-9]{4,12}$/;

// Redam spam dari IP yang sama (memori proses): 1 hitungan / 20 detik per slug+kode
const recent = new Map<string, number>();
const THROTTLE_MS = 20_000;

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  if (!slug) return { ok: false };

  if (BOT_UA.test(getHeader(event, "user-agent") || "")) {
    return { ok: true, counted: false };
  }

  const body = ((await readBody(event)) || {}) as Record<string, any>;
  const kodeRaw = String(body.kode || "").trim().toLowerCase();
  const kode = KODE_RE.test(kodeRaw) ? kodeRaw : "";

  const ip = getRequestIP(event, { xForwardedFor: true }) || "ip";
  const tkey = `${ip}|${slug}|${kode}`;
  const now = Date.now();
  if ((recent.get(tkey) || 0) > now - THROTTLE_MS) return { ok: true, counted: false };
  recent.set(tkey, now);
  if (recent.size > 5000) {
    for (const [k, t] of recent) if (t < now - THROTTLE_MS) recent.delete(k);
  }

  const serviceKey = getSupabaseServiceKey(event);
  if (!serviceKey) return { ok: false };
  const db = createSupabaseAdmin(serviceKey);

  const { data: inv } = await db
    .from("invitations")
    .select("id, views, undangan_aktif, editor_data")
    .eq("slug", slug)
    .maybeSingle();
  if (!inv || inv.undangan_aktif === false) return { ok: true, counted: false };

  // Total views
  const { error: vErr } = await db
    .from("invitations")
    .update({ views: (Number(inv.views) || 0) + 1 })
    .eq("id", inv.id);
  if (vErr) console.warn("[view] update views gagal:", vErr.message);

  // Per tamu
  if (kode) {
    const ed = typeof inv.editor_data === "object" && inv.editor_data ? (inv.editor_data as any) : {};
    const guest = (Array.isArray(ed.daftarTamu) ? ed.daftarTamu : []).find(
      (t: any) => String(t?.kode || "").toLowerCase() === kode,
    );
    if (guest) {
      const nowIso = new Date().toISOString();
      const invId = String(inv.id);
      const { data: ex, error: eErr } = await db
        .from("invitation_opens")
        .select("id, open_count")
        .eq("invitation_id", invId)
        .eq("kode", kode)
        .maybeSingle();
      if (eErr) {
        console.warn("[view] invitation_opens belum siap:", eErr.message);
      } else if (ex) {
        await db
          .from("invitation_opens")
          .update({
            open_count: (Number(ex.open_count) || 0) + 1,
            last_opened_at: nowIso,
            nama: String(guest.nama || "").slice(0, 80),
          })
          .eq("id", ex.id);
      } else {
        await db.from("invitation_opens").insert({
          invitation_id: invId,
          kode,
          nama: String(guest.nama || "").slice(0, 80),
          open_count: 1,
          first_opened_at: nowIso,
          last_opened_at: nowIso,
        });
      }
    }
  }

  return { ok: true, counted: true };
});
