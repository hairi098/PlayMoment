/**
 * Helper akun admin (tabel `admin_accounts` di Supabase).
 * Auto-import di server/*. Dipakai oleh /api/auth/login dan /api/admin/update-account.
 *
 * Aturan:
 *  - Selama tabel kosong / belum ada → login admin memakai ADMIN_USERS (perilaku lama, tidak berubah).
 *  - Begitu ada baris di tabel → tabel menjadi satu-satunya sumber akun admin.
 *  - Baris pertama dibuat otomatis (dari ADMIN_USERS) saat admin pertama kali menyimpan perubahan akun,
 *    jadi tidak perlu mengisi tabel secara manual.
 */
import { ADMIN_USERS } from "~/utils/auth-credentials";

export const normEmail = (e: unknown) => String(e || "").trim().toLowerCase();

export interface AdminRow {
  id: string;
  email: string;
  name: string;
  hp: string;
  password_hash: string;
}

/** Jumlah baris di admin_accounts. error terisi kalau tabel belum dibuat / tidak bisa diakses. */
export async function countAdminAccounts(db: any): Promise<{ count: number; error: any }> {
  const { count, error } = await db
    .from("admin_accounts")
    .select("id", { count: "exact", head: true });
  return { count: count ?? 0, error };
}

export async function findAdminByEmail(db: any, email: string): Promise<AdminRow | null> {
  const { data, error } = await db
    .from("admin_accounts")
    .select("*")
    .eq("email", normEmail(email))
    .maybeSingle();
  if (error) return null;
  return (data as AdminRow) || null;
}

/** Buat baris admin dari ADMIN_USERS (hanya kalau email cocok). Aman dipanggil bersamaan. */
export async function bootstrapAdminFromConfig(db: any, email: string): Promise<AdminRow | null> {
  const seed = (ADMIN_USERS as any[]).find((u) => normEmail(u.email) === normEmail(email));
  if (!seed) return null;
  const { data, error } = await db
    .from("admin_accounts")
    .insert({
      email: normEmail(seed.email),
      name: seed.name || "Admin",
      hp: "",
      password_hash: hashPassword(String(seed.password)),
    })
    .select()
    .single();
  if (error) return findAdminByEmail(db, email); // mungkin sudah dibuat request lain
  return data as AdminRow;
}

/** Bentuk objek user admin untuk respons login (sama seperti versi hardcoded sebelumnya). */
export function adminUserPayload(row: AdminRow) {
  return {
    role: "admin",
    name: row.name,
    email: row.email,
    hp: row.hp || "",
    paket: "Super Admin",
  };
}
