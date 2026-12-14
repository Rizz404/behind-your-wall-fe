# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Satu admin (pemilik proyek). Ia memantau beberapa website yang sudah memasang tracker, dan membuka dashboard sesekali untuk mengecek trafik, menyelidiki visitor tertentu, dan memblokir IP yang bermasalah. Belum ada peran lain. Backend sudah menyiapkan tabel `admins` untuk kemungkinan multi-admin nanti, tetapi fitur itu belum dibangun.

## Product Purpose

Behind Your Wall adalah dashboard admin untuk API "Fingerprint & IP Tracker" (repo terpisah `behind-your-wall`, NestJS + Prisma + PostgreSQL). Dashboard punya dua pekerjaan yang sama pentingnya:

1. **Analytics trafik**: siapa yang berkunjung, dari negara mana, dan berapa banyak (total visitors, total visits, tren 30 hari, negara teratas).
2. **Identifikasi dan blokir**: mengenali visitor yang sama lintas IP dan sesi lewat browser fingerprint, membaca riwayat kunjungannya, lalu memblokir IP yang bermasalah (permanen atau sampai tanggal tertentu).

Dashboard berhasil kalau admin bisa menjawab "siapa yang datang dan apakah ada yang perlu diblokir" dengan cepat, tanpa membuka database.

## Positioning

Visitor diidentifikasi dengan browser fingerprint (FingerprintJS + canvas/WebGL/audio hash + UA Client Hints), bukan hanya IP atau cookie. Karena itu satu visitor tetap dikenali walau IP-nya berganti. Datanya diperkaya dengan geolokasi IP, timezone, dan (kalau diaktifkan) koordinat HTML5 Geolocation. Pelacakan dan blokir ada di satu tempat: tracker yang sama yang mencatat visitor juga bisa mengalihkan IP yang diblokir ke `/blocked`.

## Operating Context

- Alur setup: login → buat Site (domain) → dapat API key → salin embed snippet `<script src=".../static/widget.js" data-site-key=...>` → tempel di website target.
- Opsi snippet yang sifatnya opt-in: `data-block-redirect`, `data-geo`, `data-geo-trigger` (CSS selector).
- Alur harian: buka Analytics → telusuri Visitors (filter country/tanggal) → buka Visitor Detail (fingerprint components, 50 visit log terakhir) → kalau perlu, tambahkan IP ke Blocklist.
- Backend production berjalan di Plesk (relay.fts-tech.co.id). Frontend di-deploy ke Vercel (`vercel.json` dengan rewrite SPA). Dev lokal memakai API di `http://localhost:3100`.

## Capabilities and Constraints

- Stack: Vue 3 + TypeScript + Vite, PrimeVue 4 (preset Aura), Tailwind CSS v4 (`tailwindcss-primeui`), Pinia, vee-validate + zod, Chart.js lewat vue-chartjs, dayjs.
- Auth: satu akun admin, JWT Bearer di localStorage. Respons 401 memaksa logout dan redirect ke login.
- Endpoint API memakai prefix `/v1`: auth, sites, visitors (list, summary, detail), blocklist, analytics/overview.
- Site hanya bisa dinonaktifkan, tidak bisa dihapus atau diedit. Blocklist berbasis IP (IPv4/IPv6), bukan fingerprint.
- Bahasa UI: bahasa Indonesia untuk kalimat dan pesan; label teknis tetap dalam bahasa Inggris (Visitors, Blocklist, Fingerprint ID, ISP).
- Selector dark mode `.app-dark` sudah dikonfigurasi, tetapi belum ada toggle-nya.

## Brand Commitments

- Nama produk: "Behind Your Wall".
- Nada bahasa: santai dan langsung, dengan sapaan "kamu".

## Evidence on Hand

- Tidak ada pengguna eksternal, testimoni, atau metrik publik. Jangan mengarang klaim seperti itu.
- Dokumentasi backend: `../behind-your-wall/README.md`, `plan.md`, `INTEGRATION_GUIDE.md`.

## Product Principles

1. Jawaban lebih dulu dari dekorasi: angka, siapa, dan dari mana harus terbaca sekilas.
2. Data mentah tetap bisa dijangkau. Hash, JSON fingerprint, dan IP lengkap tersedia untuk investigasi tanpa memenuhi tampilan utama.
3. Aksi yang destruktif (blokir, nonaktifkan site, hapus blokir) selalu jelas akibatnya dan harus dikonfirmasi.
4. Setiap layar menunjukkan langkah berikutnya, termasuk saat data kosong atau gagal dimuat.
5. Pemakainya satu orang, jadi kesederhanaan lebih penting daripada fitur kolaborasi atau pengaturan peran.

## Accessibility & Inclusion

Tidak ada kebutuhan khusus dari pengguna. Targetnya WCAG 2.2 AA sebagai standar dasar: bisa dipakai penuh dengan keyboard, label form terhubung ke kolomnya, dan kontras teks minimal 4.5:1.
