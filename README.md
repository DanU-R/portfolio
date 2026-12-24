# Danu Ranggana — Portofolio Web Developer

Portofolio pribadi lulusan S1 Teknik Informatika dari Pemalang, Jawa Tengah. Situs statis satu halaman ini memperkenalkan profil, karya, teknologi, pengalaman, pendidikan, sertifikasi, dan kontak.

## Karya pilihan

| Proyek | Ringkasan | Teknologi | Akses |
|---|---|---|---|
| Temanten | Aplikasi undangan pernikahan digital dengan tema, editor, tautan tamu, dan RSVP | Next.js 14, TypeScript, PostgreSQL, Drizzle ORM | Repositori privat; demo melalui kontak |
| RuangASN | Persiapan ASN: formasi, latihan SKD/SKB, simulasi CAT 110 soal, dan latihan psikotes | JavaScript, Vite, PostgreSQL, Prisma ORM | [Website](https://ruangasn.danur.web.id/); repositori privat |

Temanten masih dalam pengembangan; ilustrasi pada panel pameran bukan tangkapan layar aplikasi. Gambar RuangASN adalah tangkapan layar beranda publik.

## Menjalankan secara lokal

Tidak ada build step atau instalasi dependensi aplikasi. Dari direktori repo:

```sh
python -m http.server 8000
```

Buka `http://localhost:8000/`. Situs produksi yang digunakan adalah [portofolio.danur.web.id](https://portofolio.danur.web.id/).

## Fitur

- Folded Exhibition: pameran digital dengan plakat dinding yang disorot lampu dan instalasi batu 3D dua muka pada alas putar. Navigasi proyek melalui tombol, keyboard, drag atau swipe horizontal. Informasi detail mengikuti proyek aktif.
- Tata letak mobile menggunakan instalasi berukuran ringkas dengan muka aktif yang mudah dibaca; gerakan dikurangi jika pengguna memilih *reduced motion*. Tanpa JavaScript, kedua panel dan catatan proyek tetap dapat dibaca.
- Tombol **CV / Cetak** memanggil `window.print()`. CSS khusus cetak menyajikan CV berformat A4 dengan kontak, profil, pendidikan/pengalaman, proyek, dan teknologi. Pengguna memilih Save as PDF dari dialog browser.
- Tautan kontak tersedia tanpa perlu formulir atau login.

## Teknologi dan dependensi

HTML, CSS, JavaScript. Google Fonts memasok DM Sans dan Playfair Display; CSS memiliki fallback font lokal. Ikon dibuat dengan SVG inline. Font eksternal bukan dependensi build; teks, navigasi, panel, dan fungsi cetak tetap bekerja dengan fallback. Aset gambar proyek, favicon, dan gambar OG berada di repo.

## Struktur

```text
index.html                 Konten, metadata, header CV
styles.css                 Desain, responsif, reduced motion, cetak A4
script.js                  Navigasi panel, gesture, print
assets/ruangasn-home.jpg   Tangkapan layar publik RuangASN
assets/folded-gallery-room.webp  Latar galeri dekoratif original
assets/gallery-basalt.webp   Tekstur batu dekoratif original
assets/hero-bg.webp        Aset visual versi sebelumnya
og-image.jpg               Gambar pratinjau berbagi
favicon.svg                Ikon situs
prd.md                     Persyaratan produk dan konten
todo.md                    Catatan perubahan dan QA
```
