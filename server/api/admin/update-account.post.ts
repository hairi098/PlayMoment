/**
 * POST /api/admin/update-account
 * Admin yang sedang login mengubah nama / No. HP / email / password akunnya sendiri.
 * Wajib header Authorization: Bearer <token dari /api/auth/login>.
 *
 * Body (semua opsional):
 *   { nama, hp, email, passwordSaatIni, passwordLama, passwordBaru }
 *   - ganti email    → wajib passwordSaatIni
 *   - ganti password → wajib passwordLama + passwordBaru
 * Respons sukses: { ok: true, user: { name, email, hp }, token? }
 *   token baru dikirim kalau email/password berubah (token lama memuat email lama).
 * Respons gagal : status 401/404/409/422/429/503 + { ok:false, message }
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COMMON = [
  "12345678", "123456789", "admin123", "admin1234",
  "password", "password123", "qwerty123", "11111111",
];

// Batasi tebakan password: 5 gagal / 15 menit per admin (memori proses; cukup untuk satu instance)
const attempts = new Map<string, { n: number; until: number }>();
const MAX_FAIL = 5;
const WINDOW_MS = 15 * 60 * 1000;

function locked(key: string) {
  const a = attempts.get(key);
  if (!a) return false;
  if (a.until < Date.now()) { attempts.delete(key); return false; }
  return a.n >= MAX_FAIL;
}
function noteFail(key: string) {
  const a = attempts.get(key);
  if (!a || a.until < Date.now()) attempts.set(key, { n: 1, until: Date.now() + WINDOW_MS });
  else a.n += 1;
}

export default defineEventHandler(async (event) => {
  const fail = (status: number, message: string) => {
    setResponseStatus(event, status);
    return { ok: false, message };
  };

  const session = getSession(event);
  if (!session || session.role !== "admin") {
    return fail(401, "Sesi login berakhir. Silakan login ulang.");
  }

  const serviceKey = getSupabaseServiceKey(event);
  if (!serviceKey) return fail(500, "Konfigurasi server belum lengkap. Hubungi admin.");
  const db = createSupabaseAdmin(serviceKey);

  const { count, error: countErr } = await countAdminAccounts(db);
  if (countErr) {
    return fail(503, "Tabel admin_accounts belum dibuat. Jalankan admin_accounts.sql di Supabase.");
  }

  const sessionEmail = normEmail(session.email);
  let row = await findAdminByEmail(db, sessionEmail);
  if (!row && count === 0) row = await bootstrapAdminFromConfig(db, sessionEmail);
  if (!row) return fail(401, "Sesi login berakhir. Silakan login ulang.");

  const body = ((await readBody(event)) || {}) as Record<string, any>;
  const patch: Record<string, any> = {};

  // ── Nama ──
  if (body.nama !== undefined) {
    const nama = String(body.nama).trim();
    if (nama.length < 2 || nama.length > 80) return fail(422, "Nama harus 2–80 karakter.");
    if (nama !== row.name) patch.name = nama;
  }

  // ── No. HP ──
  if (body.hp !== undefined) {
    const hp = String(body.hp).replace(/[^\d+]/g, "");
    if (hp && !/^\+?\d{8,15}$/.test(hp)) return fail(422, "No. HP harus 8–15 digit.");
    if (hp !== (row.hp || "")) patch.hp = hp;
  }

  // ── Email ──
  if (body.email !== undefined) {
    const email = normEmail(body.email);
    if (!EMAIL_RE.test(email) || email.length > 120) return fail(422, "Format email tidak valid.");
    if (email !== row.email) {
      if (locked(row.id)) return fail(429, "Terlalu banyak percobaan. Coba lagi dalam 15 menit.");
      if (!verifyPassword(String(body.passwordSaatIni || ""), row.password_hash)) {
        noteFail(row.id);
        return fail(401, "Password saat ini salah.");
      }
      const { data: taken } = await db
        .from("admin_accounts").select("id").eq("email", email).neq("id", row.id).maybeSingle();
      if (taken) return fail(409, "Email sudah dipakai akun lain.");
      const { data: cust } = await db
        .from("customers").select("id").ilike("email", email.replace(/[\\%_]/g, (c) => `\\${c}`)).limit(1);
      if (cust?.length) return fail(409, "Email sudah dipakai akun lain.");
      patch.email = email;
    }
  }

  // ── Password ──
  if (body.passwordBaru !== undefined) {
    const lama = String(body.passwordLama || "");
    const baru = String(body.passwordBaru);
    if (locked(row.id)) return fail(429, "Terlalu banyak percobaan. Coba lagi dalam 15 menit.");
    if (!verifyPassword(lama, row.password_hash)) {
      noteFail(row.id);
      return fail(401, "Password saat ini salah.");
    }
    if (baru.length < 8 || baru.length > 100) return fail(422, "Password baru minimal 8 karakter.");
    if (COMMON.includes(baru.toLowerCase())) return fail(422, "Password terlalu mudah ditebak.");
    if (baru === lama) return fail(422, "Password baru harus berbeda dari yang lama.");
    patch.password_hash = hashPassword(baru);
  }

  let current = row;
  if (Object.keys(patch).length) {
    patch.updated_at = new Date().toISOString();
    const { data, error } = await db
      .from("admin_accounts").update(patch).eq("id", row.id).select().single();
    if (error || !data) return fail(500, "Gagal menyimpan ke database.");
    current = data as typeof row;
    attempts.delete(row.id);
  }

  // Token baru bila email/password berubah, supaya sesi ini tetap valid dengan email terbaru
  const credsChanged = !!(patch.email || patch.password_hash);
  const token = credsChanged
    ? signSession({ role: "admin", email: normEmail(current.email) }, event)
    : null;

  return {
    ok: true,
    user: { name: current.name, email: current.email, hp: current.hp || "" },
    ...(token ? { token } : {}),
  };
});
