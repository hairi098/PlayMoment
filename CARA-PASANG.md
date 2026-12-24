# Views undangan + kode per tamu

1. Supabase → SQL Editor → jalankan `invitation_opens.sql`.
2. Salin folder `app/` dan `server/` ke project (3 file app, 2 file server baru).
3. Deploy.

## Cara kerjanya

- Tiap tamu otomatis diberi kode unik 6 karakter (disimpan di data tamu). Link personal jadi
  `https://Playmoment.id/<slug>?to=Nama&k=KODE`. Tamu lama dapat kode saat halaman Kirim dibuka.
  Kode ikut tersimpan saat editor menyimpan; kalau link disalin lalu editor ditutup tanpa menyimpan,
  kode itu tidak dikenal server dan tercatat sebagai "tanpa kode".
- Link yang SUDAH terkirim sebelum update (tanpa `&k=`) tetap jalan, hanya dihitung sebagai "tanpa kode".
  Kirim ulang bila ingin terlacak per tamu.
- Halaman tamu memanggil `POST /api/public/invitation/<slug>/view`. Dihitung 1x per tab/sesi.
  Tidak dihitung: bot pratinjau (WhatsApp dll.), pratinjau di editor (iframe), dan pemilik/admin yang sedang login.
- `invitations.views` sebelumnya tidak pernah bertambah; sekarang bertambah dari endpoint ini.
- Panel user → Undangan Saya → angka Views di kartu → daftar tamu yang sudah membuka
  (nama, kode, jumlah buka, terakhir dibuka, link personal + tombol salin).
- Endpoint `POST /api/invitations/opens` hanya untuk pemilik undangan atau admin.
