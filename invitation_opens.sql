-- Catat tamu mana yang sudah membuka link undangannya (jalankan di Supabase → SQL Editor)
create table if not exists public.invitation_opens (
  id              uuid primary key default gen_random_uuid(),
  invitation_id   text not null,                 -- invitations.id (disimpan sebagai teks agar cocok dengan tipe apa pun)
  kode            text not null,                 -- kode unik per tamu (?k=...)
  nama            text not null default '',
  open_count      integer not null default 1,
  first_opened_at timestamptz not null default now(),
  last_opened_at  timestamptz not null default now(),
  unique (invitation_id, kode)
);
create index if not exists invitation_opens_inv_idx on public.invitation_opens (invitation_id, last_opened_at desc);
alter table public.invitation_opens enable row level security;  -- tanpa policy = hanya service key yang bisa akses
