---
name: Behind Your Wall
description: Dashboard admin untuk memantau visitor berbasis fingerprint dan memblokir IP.
colors:
  sentinel-green: "#10b981"
  sentinel-green-deep: "#047857"
  sentinel-green-light: "#6ee7b7"
  sentinel-wash: "#ecfdf5"
  alarm-red: "#dc2626"
  alarm-red-light: "#f87171"
  canvas-slate: "#f8fafc"
  panel-white: "#ffffff"
  subtle-slate: "#f1f5f9"
  line-slate: "#e2e8f0"
  ink-slate: "#0f172a"
  ink-soft-slate: "#334155"
  ink-muted-slate: "#475569"
  canvas-night: "#09090b"
  panel-night: "#18181b"
  subtle-night: "#27272a"
  line-night: "#3f3f46"
  ink-night: "#ffffff"
  ink-muted-night: "#a1a1aa"
typography:
  headline:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  metric:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: "tnum"
  title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  data-mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.sentinel-green}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-danger:
    backgroundColor: "{colors.alarm-red}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-secondary-outlined:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-muted-slate}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  panel:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-slate}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-slate}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  nav-item-active:
    backgroundColor: "{colors.sentinel-wash}"
    textColor: "{colors.sentinel-green-deep}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# Design System: Behind Your Wall

## Overview

**Creative North Star: "The Quiet Watchtower"**

Behind Your Wall adalah menara pengawas yang tenang. Admin naik ke sana sesekali untuk melihat siapa yang datang, lalu turun lagi. Antarmukanya tidak berteriak: permukaannya netral, datanya padat, dan hampir semua elemen berwarna abu-abu slate. Warna muncul hanya saat ada artinya. Hijau menandai aksi utama, lokasi sekarang, dan status aktif. Merah menandai blokir dan aksi yang tidak bisa dibatalkan.

Sistem ini dibangun di atas PrimeVue preset Aura tanpa modifikasi, dan Tailwind dipakai untuk tata letak. Kepribadiannya datang dari ketepatan, bukan hiasan: angka memakai digit tabular, data teknis (IP, fingerprint, hash, kode embed) memakai monospace, dan setiap layar punya state loading, kosong, dan error yang lengkap. Mode terang dan gelap punya bobot yang sama. Pilihan awal mengikuti preferensi sistem, dan pilihan admin disimpan.

**Key Characteristics:**
- Netral lebih dulu: slate di mode terang, zinc di mode gelap.
- Satu aksen (Sentinel Green) dan satu peringatan (Alarm Red), masing-masing dengan arti yang tetap.
- Datar: kedalaman dibentuk dari border tipis dan perbedaan warna permukaan, bukan bayangan.
- Padat data: tabel boleh lebar dan di-scroll ke samping, tetapi teks tidak pernah dibungkus per kata.
- Data teknis selalu monospace; angka selalu tabular.

## Colors

Palet tenang dari slate dan zinc, dengan satu hijau penjaga dan satu merah tanda bahaya.

### Primary
- **Sentinel Green** (#10b981): tombol utama, item navigasi aktif, garis dan batang chart, focus ring. Di mode gelap chart memakai **Sentinel Green Light** (#6ee7b7 / emerald-300 sampai emerald-400) supaya kontras tetap terjaga.
- **Sentinel Green Deep** (#047857): teks link di mode terang (kontras ≥4.5:1 di atas putih), misalnya Fingerprint ID yang bisa diklik.
- **Sentinel Wash** (#ecfdf5): latar item navigasi aktif dan sorotan (`bg-highlight`). Di mode gelap Aura menggantinya dengan versi transparan.

### Secondary
- **Alarm Red** (#dc2626): tombol Block IP, Deactivate, Hapus, tag "Diblokir", dan teks error form. Di mode gelap memakai **Alarm Red Light** (#f87171).

### Neutral
- **Canvas Slate** (#f8fafc) / **Canvas Night** (#09090b): latar halaman.
- **Panel White** (#ffffff) / **Panel Night** (#18181b): sidebar, header, panel, tabel, kartu login.
- **Subtle Slate** (#f1f5f9) / **Subtle Night** (#27272a): hover pada navigasi dan latar blok kode.
- **Line Slate** (#e2e8f0) / **Line Night** (#3f3f46): semua border dan divider.
- **Ink Slate** (#0f172a) / **Ink Night** (#ffffff): judul, angka metrik, dan nilai data.
- **Ink Soft Slate** (#334155): label form.
- **Ink Muted Slate** (#475569) / **Ink Muted Night** (#a1a1aa): label `dt`, hint, teks empty state, dan nama pengguna di header.

### Named Rules
**The Semantic Token Rule.** Komponen tidak memakai angka skala secara langsung (`surface-600`, `bg-white`). Gunakan token tema: `bg-canvas`, `bg-panel`, `bg-subtle`, `border-line`, `text-ink`, `text-ink-soft`, `text-ink-muted`, `text-link`, `text-danger`, `bg-highlight`. Token ini didefinisikan di `src/style.css` dan otomatis berganti saat mode gelap aktif.

**The Two Signals Rule.** Hijau berarti "lanjut atau aktif", merah berarti "blokir atau hancurkan". Jangan pakai keduanya untuk dekorasi, dan jangan tambahkan warna aksen ketiga. Pengecualiannya hanya tag status bawaan Aura (info dan warn) di kolom Expires pada Blocklist.

## Typography

**Body Font:** system sans (`ui-sans-serif, system-ui`)
**Mono Font:** system monospace (`ui-monospace, Consolas`)

**Character:** satu keluarga font sans bawaan sistem untuk seluruh UI. Monospace hanya untuk data mesin, tidak pernah untuk hiasan.

### Hierarchy
- **Headline** (600, 1.25rem): judul halaman (`h1`), satu per layar.
- **Metric** (600, 1.875rem, tabular): angka ringkasan di Analytics.
- **Title** (600, 1rem): judul Panel dan Dialog (bawaan Aura).
- **Body** (400, 0.875rem): isi tabel, deskripsi, dan empty state.
- **Label** (500, 0.875rem): label form dan judul opsi toggle.
- **Data Mono** (400, 0.75rem): IP, fingerprint, hash, API key, kode embed, dan JSON mentah.

### Named Rules
**The Tabular Rule.** Setiap angka yang bisa dibandingkan (metrik, jumlah visit, tanggal, jam) memakai `tabular-nums`. DataTable sudah otomatis memakainya.

## Layout

Shell dua kolom: sidebar 240px (`md` ke atas) dan header 56px. Konten berada di `main` yang bisa di-scroll sendiri, dengan lebar maksimal 80rem (`max-w-7xl`) dan padding 16px (mobile) atau 24px (`sm` ke atas). Di bawah 768px, sidebar menjadi drawer off-canvas dengan overlay.

Jarak antar blok di halaman 16px (`gap-4`). Di dalam grup form jaraknya 4px antara label dan kolom, dan 16px antar kolom. Baris filter memakai `flex-wrap`: setiap kolom berlebar tetap di desktop dan penuh di mobile. Tabel tidak pernah memaksa teks dibungkus; kalau terlalu lebar, tabel di-scroll ke samping di dalam bingkainya sendiri.

Breakpoint mengikuti Tailwind: `sm` 640px, `md` 768px, `lg` 1024px.

## Elevation & Depth

Sistem ini datar. Kedalaman dibentuk dari perbedaan warna permukaan (canvas, lalu panel, lalu subtle) dan border tipis `line`. Bayangan hanya muncul di overlay bawaan PrimeVue (Dialog, Toast, popup DatePicker, Tooltip) dan di link "Lewati ke konten" saat difokus.

### Named Rules
**The Border-Not-Shadow Rule.** Panel, tabel, kartu metrik, dan kartu login memakai border 1px `line` tanpa bayangan. Jangan menggabungkan border dengan bayangan lembar lebar.

## Shapes

Radius kecil dan konsisten: 6px untuk kontrol (tombol, input, item navigasi, blok kode), 8px untuk wadah (panel, tabel, kartu metrik, kotak error), dan 12px hanya untuk kartu login. Tombol ikon tanpa teks memakai bentuk bulat (`rounded`) dari PrimeVue. Tag memakai radius bawaan Aura.

## Components

Tenang dan presisi: semua komponen memakai bentuk bawaan Aura apa adanya. Identitas produk datang dari aturan penggunaan, bukan dari gaya custom.

### Buttons
- **Shape:** sudut sedikit melengkung (6px); tombol yang hanya berisi ikon berbentuk bulat.
- **Primary:** Sentinel Green, untuk satu aksi utama per layar (New Site, Terapkan, Masuk, Buat site).
- **Danger:** Alarm Red. Versi solid untuk aksi utama halaman Blocklist dan tombol submit Block IP. Versi outlined atau text untuk aksi destruktif di baris tabel dan di header Visitor Detail.
- **Secondary outlined:** Batal, Reset, Logout, Coba lagi.
- **Text / icon:** salin, embed, toggle tema, dan navigasi kembali. Selalu punya `aria-label`, ditambah tooltip untuk ikon yang artinya kurang jelas.

### Tags
- Status site: `success` untuk Active, `secondary` untuk Inactive.
- Blocklist: `info` untuk Permanent, `warn` untuk blokir yang masih berlaku sampai tanggal tertentu, `secondary` dengan awalan "Expired ·" untuk yang sudah lewat.
- `danger` "Diblokir" muncul di samping IP yang sedang diblokir.

### Cards / Containers
- **Panel** PrimeVue (8px, border `line`, latar `panel`) untuk kelompok data di halaman detail.
- **Metric strip:** satu wadah dengan pemisah `divide-line`, bukan beberapa kartu terpisah.
- **LoadError:** kotak merah lembut dengan ikon, pesan, dan tombol "Coba lagi". Selalu dipakai saat data gagal dimuat, bukan hanya toast.

### Inputs / Fields
- Bawaan Aura: border `line`, radius 6px, focus ring Sentinel Green.
- Setiap kolom punya `<label for>`. Pesan error memakai `text-danger` dan terhubung lewat `aria-describedby`. Hint memakai `text-ink-muted`.
- Data teknis yang diketik (IP, CSS selector) memakai font monospace dengan `spellcheck="false"`.

### Navigation
- Sidebar: item 14px dengan berat 500, ikon `pi` di kiri. Item aktif memakai `bg-highlight` dan `aria-current="page"`. Hover memakai `bg-subtle`.
- Header: tombol menu (khusus mobile), toggle tema, nama pengguna, dan Logout.

### Data Table
- Bingkai 8px dengan border `line`, `striped-rows`, dan teks tidak dibungkus. Tabel di-scroll ke samping kalau terlalu lebar.
- Nilai kosong ditulis "—". URL panjang dipotong dengan `title` berisi teks lengkap.
- Empty state menjelaskan langkah berikutnya, dan kalau relevan menyertakan tombol atau link ke halaman terkait.

## Do's and Don'ts

### Do:
- **Do** memakai token semantik (`bg-panel`, `text-ink-muted`, `border-line`) supaya mode gelap otomatis benar.
- **Do** menyediakan state loading (Skeleton yang menyerupai bentuk konten), kosong, dan error (`LoadError`) di setiap layar yang memuat data.
- **Do** memakai `formatNumber` dan `formatDateTime` dari `src/utils/format.ts` untuk semua angka dan tanggal.
- **Do** meminta konfirmasi untuk aksi destruktif, dengan menyebut akibatnya ("Visitor dari IP ini bisa mengakses website lagi").
- **Do** memakai monospace untuk IP, fingerprint, hash, API key, dan kode.

### Don't:
- **Don't** memakai angka skala langsung (`text-surface-600`, `bg-white`, `text-red-600`) di komponen. Pengecualiannya hanya nuansa merah di `LoadError` yang sudah punya varian gelap sendiri.
- **Don't** menambahkan bayangan ke panel, tabel, atau kartu.
- **Don't** memakai hijau atau merah sebagai dekorasi, atau menambahkan warna aksen ketiga.
- **Don't** membiarkan tabel membungkus teks per kata. Pakai `[&_td]:whitespace-nowrap [&_th]:whitespace-nowrap` dan biarkan tabel di-scroll ke samping.
- **Don't** hanya menampilkan toast saat data gagal dimuat, karena halaman jadi kosong tanpa jalan keluar.
