// config/editor-tours.js
// Topik tutorial interaktif di editor undangan. Tiap langkah menyorot satu objek di layar (selector CSS)
// lalu layar otomatis digulir ke objek itu dan penjelasan muncul di dekatnya.
//   target : selector CSS objek yang disorot (kosong = kartu di tengah layar)
//   only   : "page" | "scroll" → langkah hanya untuk tipe editor tertentu (page = tema halaman, scroll = tap to open)
//   ensure : "open-first-page" → buka panel edit halaman pertama dulu supaya objeknya ada
// types   : tipe editor yang memakai topik ini.

export const TOUR_TOPICS = [
  {
    key: "mulai",
    title: "Cara membuat undangan",
    desc: "Langkah dasar dari awal sampai undangan siap dikirim.",
    icon: "i-lucide-rocket",
    types: ["page", "scroll"],
    auto: true, // diputar otomatis saat pertama kali masuk editor
    steps: [
      { title: "Selamat datang! 👋", text: "Kami pandu singkat cara membuat undanganmu. Cukup ikuti langkahnya — bisa dilewati kapan saja, dan dibuka lagi lewat menu Tutorial." },
      { target: '[data-tour="shortcuts"]', title: "Menu pintasan", text: "Di sini ada Pengaturan, Musik, RSVP, Preview, dan Kirim — semua alat penting undanganmu ada dalam satu tempat." },
      { only: "page", target: ".pe-item", title: "Undangan = kumpulan halaman", text: "Setiap baris adalah satu halaman undangan (Opening, Mempelai, Acara, dst.). Tamu akan menggesernya satu per satu." },
      { only: "page", target: ".pe-item .pe-edit", title: "Klik Edit untuk membuka halaman", text: "Ketuk tombol Edit untuk membuka halaman itu. Halaman lain otomatis menutup supaya layar tetap rapi." },
      { only: "page", ensure: "open-first-page", target: ".pe-stage-wrap", title: "Ketuk objek untuk mengubahnya", text: "Ini tampilan halamanmu. Ketuk teks, foto, atau tombol di dalamnya untuk mengganti isinya — nama, tanggal, foto, dan lainnya." },
      { only: "scroll", target: '[data-tour="sections"], .ep-acc-head', title: "Edit isi undangan", text: "Ketuk objek di tampilan undangan (atau barisnya di daftar). Isinya terbuka persis seperti yang dilihat tamu — ketuk teks atau foto di dalamnya untuk mengubah." },
      { only: "scroll", target: ".ep-acc-head .ep-toggle", title: "Tampilkan / sembunyikan", text: "Matikan saklar ini kalau bagian tersebut tidak ingin ditampilkan ke tamu." },
      { target: '[data-tour="sc-preview"]', title: "Cek hasilnya dulu", text: "Tekan Preview untuk melihat undanganmu persis seperti yang akan dilihat tamu." },
      { target: ".ep-share-btn", title: "Siap? Kirim!", text: "Kalau sudah puas, tekan ikon kirim ini untuk membagikan link undangan ke tamu. Selesai! 🎉" }
    ]
  },
  {
    key: "halaman",
    title: "Mengatur halaman",
    desc: "Tambah, urutkan, sembunyikan, salin, atau hapus halaman.",
    icon: "i-lucide-layers",
    types: ["page"],
    steps: [
      { target: ".pe-addpage", title: "Tambah halaman baru", text: "Pilih layout siap pakai (Quotes, Galeri, Gift, dll.). Halaman baru langsung muncul setelah halaman yang sedang dibuka." },
      { target: ".pe-item .pe-handle", title: "Ubah urutan", text: "Tahan dan geser ikon ini ke atas atau ke bawah untuk memindahkan halaman." },
      { target: ".pe-item .pe-tog", title: "Sembunyikan halaman", text: "Matikan saklar ini untuk menyembunyikan halaman dari tamu tanpa menghapusnya." },
      { ensure: "open-first-page", target: ".pe-toolbar", title: "Nama, ikon, salin & hapus", text: "Ganti judul dan ikon halaman, ubah background, salin halaman, atau hapus kalau tidak dipakai." }
    ]
  },
  {
    key: "background",
    title: "Mengganti background",
    desc: "Pakai background bawaan atau unggah gambarmu sendiri.",
    icon: "i-lucide-image",
    types: ["page"],
    steps: [
      { ensure: "open-first-page", target: '.pe-toolbar .pe-ico[aria-label="Background halaman"]', title: "Background halaman", text: "Ketuk ikon gambar ini untuk memilih background: pakai yang utama, unggah foto sendiri, atau kembali ke bawaan." },
      { target: ".pe-stage-wrap", title: "Lihat hasilnya langsung", text: "Perubahan background langsung terlihat di sini, jadi kamu bisa mencoba sampai cocok." }
    ]
  },
  {
    key: "musik-rsvp",
    title: "Musik & RSVP",
    desc: "Pasang lagu latar dan atur konfirmasi kehadiran tamu.",
    icon: "i-lucide-music",
    types: ["page", "scroll"],
    steps: [
      { target: '[data-tour="sc-musik"]', title: "Musik undangan", text: "Pilih lagu latar dari daftar atau unggah sendiri. Tombol musik otomatis muncul di undanganmu." },
      { target: '[data-tour="sc-rsvp"]', title: "RSVP tamu", text: "Lihat dan atur konfirmasi kehadiran serta ucapan dari tamu di sini." }
    ]
  },
  {
    key: "kirim",
    title: "Preview & kirim undangan",
    desc: "Cek tampilan lalu bagikan link ke tamu.",
    icon: "i-lucide-send",
    types: ["page", "scroll"],
    steps: [
      { target: '[data-tour="sc-preview"]', title: "Preview", text: "Buka undanganmu di tab baru, persis seperti yang dilihat tamu. Cek dulu sebelum dikirim." },
      { target: '[data-tour="sc-kirim"]', title: "Menu Kirim", text: "Buka halaman kirim untuk membuat link khusus per tamu dan membagikannya lewat WhatsApp." },
      { target: ".ep-share-btn", title: "Pintasan kirim", text: "Ikon ini selalu ada di atas, jadi kamu bisa langsung ke halaman kirim kapan saja." }
    ]
  },
  {
    key: "section",
    title: "Mengatur bagian undangan",
    desc: "Edit, tampilkan, dan urutkan bagian undangan.",
    icon: "i-lucide-layout-list",
    types: ["scroll"],
    steps: [
      { target: '[data-tour="sections"], .ep-acc-head', title: "Edit", text: "Ketuk objek atau bagian untuk membuka isinya, lalu ketuk teks atau foto yang mau diubah." },
      { target: ".ep-acc-head .ep-toggle", title: "Aktif / nonaktif", text: "Gunakan saklar untuk menampilkan atau menyembunyikan bagian dari undangan." },
      { target: ".ep-acc-head", title: "Seret untuk mengurutkan", text: "Tahan dan seret baris ke posisi lain untuk mengubah urutan tampil di undangan." },
      { target: ".ve-btn", title: "Tampilan visual & daftar", text: "Pindah antara tampilan visual (langsung menyentuh objek di undangan) dan tampilan daftar (bagian disusun berurutan). Layar otomatis kembali ke atas setiap kali kamu pindah." },
      { target: ".ep-colors-card", title: "Custom warna", text: "Sesuaikan warna tombol, efek, heading, dan garis tepi sesuai selera. Buka topik \"Custom warna undangan\" untuk penjelasan lengkapnya." }
    ]
  },
  {
    key: "warna",
    title: "Custom warna undangan",
    desc: "Atur warna tombol, heading modal, efek, dan garis tepi.",
    icon: "i-lucide-palette",
    types: ["scroll"],
    steps: [
      { target: ".ep-colors-card", title: "Custom Colors Undangan", text: "Di kartu ini kamu mengganti empat warna utama undangan. Ketuk salah satu kotak untuk membuka pemilih warna, lalu pilih warna yang kamu suka." },
      { target: ".ep-colors-grid .ep-color-item:nth-child(1)", title: "Warna Tombol", text: "Warna tombol di undangan, misalnya tombol \"Buka Undangan\", \"Lihat Lokasi\", dan \"Kirim RSVP\"." },
      { target: ".ep-colors-grid .ep-color-item:nth-child(2)", title: "Custom Heading Modal", text: "Warna judul pada jendela pop-up (modal) di undangan, seperti pop-up detail acara, kado, atau ucapan." },
      { target: ".ep-colors-grid .ep-color-item:nth-child(3)", title: "Warna Efek", text: "Warna efek dan hiasan yang bergerak atau menyala di undangan, seperti efek saat hover atau ketuk dan aksen animasi." },
      { target: ".ep-colors-grid .ep-color-item:nth-child(4)", title: "Custom Border", text: "Warna garis tepi (border) pada kartu, kotak, dan bingkai di undangan." },
      { target: ".ep-save-btn", title: "Simpan perubahan", text: "Warna belum tersimpan sebelum kamu menekan tombol ini. Setelah muncul tulisan \"Warna berhasil disimpan!\", buka Preview untuk melihat hasilnya." }
    ]
  }
];

export const TOUR_SEEN_KEY = (type) => `pm_editor_tour_seen_${type}`;
export const topicsFor = (type) => TOUR_TOPICS.filter((t) => t.types.includes(type));
