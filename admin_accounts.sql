-- Tabel akun admin (jalankan di Supabase → SQL Editor)
create table if not exists public.admin_accounts (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  name          text not null default 'Admin',
  hp            text not null default '',
  password_hash text not null,           -- format "scrypt$salt$hash" (lihat update-account.post.js)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.admin_accounts enable row level security;   -- tanpa policy = hanya service key yang bisa akses
