-- Jalankan sekali di Supabase (SQL Editor) sebelum memakai fitur iklan promo.
alter table public.promos
  add column if not exists tampil_iklan boolean not null default false,
  add column if not exists berlaku_sampai date;
