# PRD — Portfolio Website Danu Ranggana

**Doc ID:** PRD-PORTFOLIO-001
**Versi:** 3.0
**Status:** Folded Exhibition — kandidat redesign
**Pembaruan:** 24 Desember 2026

## 1. Tujuan

Portofolio satu halaman yang kredibel, responsif, dan dapat dicetak sebagai CV A4 untuk recruiter, HR, atau pewawancara teknis. Pertahankan identitas Danu Ranggana; gaya visual Folded Exhibition berupa galeri ruang indigo dengan lampu hangat, plakat dinding dengan lampu, instalasi batu berputar dengan dua muka tetap, dan satu proyek aktif; perubahan proyek mengikuti aplikasi yang benar-benar digunakan. Tidak perlu akun, database, framework frontend, atau proses build untuk situs portofolio ini.

## 2. Konten yang dipertahankan

- **Profil:** Danu Ranggana, lulusan S1 Teknik Informatika, Institut Widya Pratama Pekalongan (2021–2025), domisili Pemalang, Jawa Tengah. Terbuka untuk posisi web developer, fullstack engineer, dan kolaborasi digital.
- **Pengalaman:** magang pengolahan data dan IT support di BPS Kabupaten Pemalang, Maret–Juni 2024. Tampilkan tugas yang sudah terdokumentasi, tanpa metrik atau klaim jabatan yang tidak terverifikasi.
- **Teknologi:** Laravel/PHP, JavaScript, Next.js, MySQL/PostgreSQL, Python, Tailwind CSS, Git/GitHub, Linux, REST API, Docker, Vite, Bootstrap, Node.js, Excel/data, Hermes AI Agent, Alpine.js.
- **Sertifikasi:** CCNA v7 (Cisco Networking Academy), BNSP TKJ (Badan Nasional Sertifikasi Profesi).
- **Kontak:** email, LinkedIn, GitHub, WhatsApp, telepon, dan lokasi mengikuti konten profil yang sudah ada. Jangan gantikan dengan data contoh.

## 3. Karya pilihan (tepat dua)

| Nama | Deskripsi | Stack | Akses |
| --- | --- | --- | --- |
| Temanten | Platform undangan pernikahan digital dengan tema, editor undangan, tautan tamu, dan pengelolaan RSVP; masih dalam pengembangan | Next.js 14, TypeScript, PostgreSQL, Drizzle ORM | Repositori privat; tombol Request Demo menuju kontak. Jangan menyatakan sudah live atau menyertakan domain yang belum diverifikasi. Mockup ilustrasi diberi label jelas. |
| RuangASN | Platform persiapan seleksi ASN: formasi, latihan SKD/SKB, CAT 110 soal, Pusat Latihan Psikotes | JavaScript, Vite, PostgreSQL, Prisma ORM | [ruangasn.danur.web.id](https://ruangasn.danur.web.id/), repositori privat. Gunakan tangkapan layar aktual beranda publik tanpa data akun. |

Jangan menambahkan karya lain tanpa arahan pemilik. Hindari klaim pembayaran aktif, fungsi/fitur produksi yang belum terbukti, atau link ke repositori privat.

## 4. Pengalaman pengguna dan kriteria penerimaan

| Prioritas | Kriteria |
| --- | --- |
| P0 | Konten profil, dua panel proyek, akses kontak, pendidikan, sertifikasi lengkap dan akurat. |
| P0 | Navigasi utama dan pemilih panel bekerja pada desktop, mobile dan dengan keyboard; fokus terlihat, posisi bagian ditandai dengan `aria-current`, dan tidak menutupi konten penting. |
| P0 | Tombol CV / Cetak membuka print dialog; CV berformat A4 dengan header/kontak, pengalaman dan pendidikan, dua proyek serta teknologi. Target satu halaman yang terbaca, bebas dekorasi animasi. |
| P0 | Halaman dapat dibaca pada 320–1440 px tanpa overflow horizontal dan tidak ada judul atau elemen dekoratif menutupi CTA. |
| P1 | Instalasi dua muka yang terhubung kaku berputar pada satu poros dengan alas tetap; pemilih proyek melalui tombol, keyboard, drag atau swipe. Plakat identitas melekat di dinding dengan lampu terpisah dan sorot hangat. Mobile mempertahankan bentuk ringkas, reduced motion meniadakan animasi. Jangan mengunci scroll. |
| P1 | Gambar proyek memiliki alternatif teks. Ikon dekoratif disembunyikan dari pembaca layar; fungsi utama tetap bekerja bila sumber ikon/font gagal. |
| P1 | Metadata berbagi dan tautan canonical menggunakan alamat portofolio sebenarnya; aset lokal berada di repo. |

## 5. Teknis

- HTML/CSS/JavaScript statis; host statis, tanpa server aplikasi atau build.
- Font Google Fonts (DM Sans, Playfair Display) merupakan dependensi eksternal visual; SVG ikon dan ilustrasi dibuat lokal. Sediakan teks dan fallback font; jangan mengklaim seluruh situs offline tanpa eksternal.
- Gunakan `window.print()` dan `@media print` untuk CV, bukan unduhan PDF palsu.
- Situs produksi: `https://portofolio.danur.web.id/`.
- Perubahan produksi hanya melalui commit yang disetujui pemilik; jangan ubah repositori Temanten/RuangASN saat memperbarui halaman portofolio.

## 6. Rencana QA

Buka halaman melalui server statis lokal; uji viewport desktop 1440 px dan mobile 390/320 px, klik semua anchor, cek tautan karya dan kontak, perpindahan panel, swipe, navigasi keyboard, reduced motion, fallback aset eksternal dan tanpa JavaScript. Cetak dari browser dan periksa jumlah halaman, ukuran A4, teks serta tampilan PDF. Verifikasi situs publik setelah penayangan hanya bila rilis disetujui.
