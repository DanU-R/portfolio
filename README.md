# Danu Ranggana — Portofolio Web Developer

Portofolio pribadi lulusan S1 Teknik Informatika dari Pemalang, Jawa Tengah. Situs statis satu halaman ini memperkenalkan profil, karya, teknologi, pengalaman, pendidikan, sertifikasi, dan kontak.

## Karya pilihan

| Proyek | Ringkasan | Teknologi | Akses |
|---|---|---|---|
| Temanten | Platform undangan digital: 20 tema interaktif, Studio editor, tautan tamu, RSVP, dashboard klien (beta publik) | Next.js 15, TypeScript, PostgreSQL, Drizzle ORM | [Website beta publik](https://temanten.web.id/); repositori privat |
| RuangASN | Persiapan ASN: formasi, latihan SKD/SKB, simulasi CAT 110 soal, dan latihan psikotes | JavaScript, Vite, PostgreSQL, Prisma ORM | [Website](https://ruangasn.danur.web.id/); repositori privat |

Kedua gambar proyek merupakan tangkapan layar beranda publik. Temanten sedang dalam beta publik; pembayaran masih simulasi.

## Menjalankan secara lokal

Tidak ada build step atau instalasi dependensi aplikasi. Dari direktori repo:

```sh
python -m http.server 8000
```

Buka `http://localhost:8000/`. Situs produksi yang digunakan adalah [portofolio.danur.web.id](https://portofolio.danur.web.id/).

## Fitur

- Controlled Chaos: gaya neon gelap eksperimental dari portofolio awal, dengan cursor responsif berlabel, kontrol magnetik visual, kabinet arcade dengan tiga mini-game, dan project switchboard sinkron dengan sapuan sinyal serta pengungkapan konten berlapis. Ukuran area proyek tetap stabil saat berganti karya. Panel Product Signal menampilkan metrik fitur aktual dan tautan uji produk (demo Grand Opera dan pusat psikotes).
- Perangkat sentuh menggunakan tombol dan swipe proyek; mini-game Bug Blaster, Stackfall (blok jatuh bergaya Tetris) dan Byte Snake mendukung keyboard atau touch, berjalan hanya ketika dimulai dan menyimpan rekor di perangkat. Cursor, efek magnetik dan gerak terus-menerus dinonaktifkan untuk perangkat sentuh atau preferensi reduced motion. Tanpa JavaScript, kedua karya tetap dapat dibaca dan tautan berfungsi.
- Tech Arsenal memakai circuit patchbay: 21 teknologi di 4 zona; hover, fokus, tap atau tombol panah menyalakan jalur dan menampilkan konteks singkat. Tautan proyek hanya tersedia untuk teknologi yang terkonfirmasi di proyek. Semua nama teknologi tetap terbaca tanpa JavaScript dan pada CV.
- Tombol **CV / Cetak** memanggil `window.print()`. CSS khusus cetak menyajikan CV berformat A4 dengan kontak, profil, pendidikan/pengalaman, proyek, dan teknologi. Pengguna memilih Save as PDF dari dialog browser.
- Tautan kontak tersedia tanpa perlu formulir atau login.

## Teknologi dan dependensi

HTML, CSS, JavaScript. Google Fonts memasok Archivo Black, Outfit, dan JetBrains Mono; CSS memiliki fallback font lokal. Sirkuit Tech Arsenal menggunakan SVG inline; mini-game dirender dengan Canvas dan tombol HTML; ikon dekoratif Iconify 1.0.7 dari CDN. Font dan ikon eksternal bukan dependensi build; teks, navigasi, proyek, dan fungsi cetak tetap bekerja dengan fallback. Aset gambar proyek, favicon, dan gambar OG berada di repo.

## Struktur

```text
index.html                 Konten, metadata, header CV
styles.css                 Desain, responsif, reduced motion, cetak A4
script.js                  Pointer field, selector proyek, gesture, navigasi, print
arcade.js                  Tiga mini-game dengan logika permainan mandiri
assets/ruangasn-home.jpg   Tangkapan layar publik RuangASN
assets/temanten-home.webp  Tangkapan layar publik Temanten (31 Desember 2026)
assets/archive-paper.webp / archive-cloth.webp  Aset konsep 06 sebelumnya (disimpan dalam riwayat)
assets/folded-gallery-room.webp / gallery-basalt.webp  Aset konsep sebelumnya (disimpan dalam riwayat)
assets/hero-bg.webp        Aset visual versi sebelumnya
og-image.jpg               Gambar pratinjau berbagi
favicon.svg                Ikon situs
prd.md                     Persyaratan produk dan konten
todo.md                    Catatan perubahan dan QA
```

## Pengujian game

Jalankan `node tests/arcade.test.cjs` untuk menguji logika falling-block, tabrakan Snake, dan Bug Blaster tanpa browser.
