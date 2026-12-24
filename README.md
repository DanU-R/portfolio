# Danu Ranggana — Portofolio Web Developer

Portofolio pribadi lulusan S1 Teknik Informatika dari Pemalang, Jawa Tengah. Situs statis satu halaman ini memperkenalkan profil, karya, teknologi, pengalaman, pendidikan, sertifikasi, dan kontak.

## Karya pilihan

| Proyek | Ringkasan | Teknologi | Akses |
|---|---|---|---|
| Temanten | Aplikasi undangan pernikahan digital dengan tema, editor, tautan tamu, dan RSVP | Next.js 14, TypeScript, PostgreSQL, Drizzle ORM | Repositori privat; demo melalui kontak |
| RuangASN | Persiapan ASN: formasi, latihan SKD/SKB, simulasi CAT 110 soal, dan latihan psikotes | JavaScript, Vite, PostgreSQL, Prisma ORM | [Website](https://ruangasn.danur.web.id/); repositori privat |

Temanten masih dalam pengembangan; ilustrasi pada kartunya bukan tangkapan layar aplikasi. Gambar RuangASN adalah tangkapan layar beranda publik.

## Menjalankan secara lokal

Tidak ada build step atau instalasi dependensi aplikasi. Dari direktori repo:

```sh
python -m http.server 8000
```

Buka `http://localhost:8000/`. Situs produksi yang digunakan adalah [portofolio.danur.web.id](https://portofolio.danur.web.id/).

## Fitur

- Halaman responsif dengan tema gelap, navigasi dock, dan indikator posisi.
- Efek visual dekoratif; gerakan dikurangi pada perangkat sentuh atau jika pengguna memilih *reduced motion*.
- Tombol **Download CV** memanggil `window.print()`. CSS khusus cetak menyajikan CV berformat A4 dengan kontak, profil, pendidikan/pengalaman, proyek, dan teknologi. Pengguna memilih Save as PDF dari dialog browser.
- Tautan kontak tersedia tanpa perlu formulir atau login.

## Teknologi dan dependensi

HTML, CSS, JavaScript. Google Fonts memasok Archivo Black, Outfit, dan JetBrains Mono; CSS memiliki fallback font lokal. Ikon berupa web component Iconify (`iconify-icon` versi 1.0.7) dari CDN, yang dapat mengambil data ikon dari API Iconify. Keduanya merupakan dependensi eksternal visual, bukan dependensi build; teks, navigasi, kartu, dan fungsi cetak tidak bergantung pada keberhasilan ikon. Aset gambar proyek, favicon, dan gambar OG berada di repo.

## Struktur

```text
index.html                 Konten, metadata, header CV
styles.css                 Desain, responsif, reduced motion, cetak A4
script.js                  Navigasi, efek dekoratif, print
assets/ruangasn-home.jpg   Tangkapan layar publik RuangASN
assets/hero-bg.webp        Aset visual tersimpan
og-image.jpg               Gambar pratinjau berbagi
favicon.svg                Ikon situs
prd.md                     Persyaratan produk dan konten
todo.md                    Catatan perubahan dan QA
```
