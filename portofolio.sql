-- Daftar undangan yang ditampilkan di portofolio website (jalankan di Supabase → SQL Editor)
create table if not exists public.portofolio (
  id            uuid primary key default gen_random_uuid(),
  invitation_id text not null unique,          -- invitations.id (teks agar cocok dengan tipe apa pun)
  kategori      text not null default 'Wedding',
  created_at    timestamptz not null default now()
);
create index if not exists portofolio_kategori_idx on public.portofolio (kategori, created_at desc);
alter table public.portofolio enable row level security;  -- tanpa policy = hanya service key yang bisa akses
