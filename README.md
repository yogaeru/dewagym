# Dewa Gym - Fullstack Website & Management System (Versi 3)

Website fullstack dan sistem manajemen kebugaran modern untuk **Dewa Gym**, menggantikan buku fisik untuk pencatatan anggota, pengecekan keaktifan, kasir POS, pembukuan kas, serta manajemen promosi dan wajah publik gym di internet.

Dibangun berdasarkan dokumen spesifikasi kebutuhan **PRD Versi 3**.

---

## 🛠️ Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (React 19, Server Functions, SSR, Nitro Engine)
- **Database**: MariaDB 12 / 10.11+ LTS via [Drizzle ORM](https://orm.drizzle.team) & `mysql2`
- **Styling**: Tailwind CSS v4 & Lucide React Icons
- **Autentikasi**: JWT (Jose) dengan HTTP-Only Cookie dan Password Hash Bcrypt
- **Fitur Khusus**: QR Code Generator (`qrcode`), Kamera Scanner Absensi (`html5-qrcode`), Visualisasi Chart Kasir, Efek Confetti
- **DevOps**: Docker / Podman compose, Volume persisten database, Skrip backup & restore otomatis

---

## 👥 3 Area Utama & Hak Akses

| Area | Pengguna | Fitur Utama |
|---|---|---|
| **Situs Publik** | Siapa saja (Tanpa Login) | Beranda hero, paket harga live-sync kasir, promo aktif, foto fasilitas & galeri, panduan cara pakai alat, peraturan gym, kontak WhatsApp, formulir minat calon member. |
| **Area Member** | Member (Login) | Kartu anggota digital (ID, QR code), status masa aktif besar (Hijau/Kuning/Merah) + sisa hari, scan absensi kamera HP, promo khusus untuknya, riwayat kunjungan & pembayaran, ubah password. |
| **Dashboard Staf / Kasir** | Staf & Kasir (Login) | Check-in cepat (nama/HP/QR), validasi masa aktif (pemblokiran otomatis jika kedaluwarsa), Kasir POS dengan kalkulasi promo otomatis, pencatatan pengeluaran operasional, data member baru, layar kiosk QR absensi. |
| **Dashboard Admin** | Pemilik Gym (Login) | Ringkasan metrik eksekutif, grafik tren omzet 7 hari, pembuat aturan promo fleksibel (%/Rp/harga tetap), laporan keuangan harian/bulanan dengan ekspor CSV, pengawasan tunggakan utang, CMS pengaturan konten situs publik, CRM formulir minat, audit log. |

---

## 🔑 Akun Uji Coba Cepat (Seeded Accounts)

Sistem telah dilengkapi dengan data realistis siap pakai:

| Peran | Nama | Nomor WhatsApp | Password | Keterangan Status |
|---|---|---|---|---|
| **Admin** | Hendra Dewa (Pemilik) | `081234567890` | `admin123` | Akses penuh seluruh sistem, promo, laporan, CMS |
| **Staf** | Rian Frontdesk (Kasir) | `081234567891` | `staff123` | Akses check-in, kasir POS, member, pengeluaran |
| **Member 1** | Budi Pratama | `081234567892` | `member123` | **Hijau (Aktif)** — masa aktif tersisa 25 hari |
| **Member 2** | Siti Rahma | `081234567893` | `member123` | **Kuning (Hampir Habis)** — sisa 3 hari |
| **Member 3** | Joko Susanto | `081234567894` | `member123` | **Merah (Kedaluwarsa)** — habis 5 hari lalu |
| **Member 4** | Dewi Lestari | `081234567895` | `member123` | **Hijau (Aktif)** — Paket 3 Bulan |

> 💡 *Pada halaman login (`/masuk`), tersedia tombol pintas 1-klik untuk langsung mengisi kredensial uji coba.*

---

## 🚀 Panduan Menjalankan Aplikasi

### 1. Menjalankan secara Lokal

1. **Pastikan Dependencies Terpasang**:
   ```bash
   npm install
   ```

2. **Jalankan MariaDB Lokal**:
   ```bash
   npm run db:start
   ```
   *Skrip ini otomatis menginisialisasi direktori `.mariadb_data` dan menjalankan daemon MariaDB.*

3. **Migrasi Tabel & Seed Data**:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan Server Development**:
   ```bash
   npm run dev
   ```
   Buka browser di: **`http://localhost:3000`**

5. **Build & Start Production**:
   ```bash
   npm run build
   npm run start
   ```

6. **Validasi Kode**:
   ```bash
   npm run lint
   npm exec tsc -- --noEmit
   ```
   `npm run lint` menjalankan Oxlint pada source di `src/`.

---

### 2. Menjalankan dengan Docker / Podman Compose

Tersedia konfigurasi kontainer `app` dan `db` (MariaDB 10.11+ LTS) dengan volume data persisten:

```bash
# Menjalankan seluruh sistem
docker compose up -d --build

# Melihat status kontainer
docker compose ps

# Membuka log aplikasi
docker compose logs -f app
```

Aplikasi dapat langsung diakses di port `3000`.

---

## 💾 Skrip Backup & Restore Database Terjadwal

Sesuai spesifikasi PRD Section 4 & 5.6:

### 1. Menjalankan Backup
```bash
./scripts/backup.sh
# Atau: npm run db:backup
```
- Membuat file SQL dump terkompresi `gzip` di folder `backups/dewagym_backup_YYYYMMDD_HHMMSS.sql.gz`.
- Otomatis menghapus backup lama di atas 14 hari (rotasi otomatis).
- Dapat dipasang pada Cron job server (misal setiap jam 02.00 dini hari):
  ```cron
  0 2 * * * /path/to/dewagym_3/scripts/backup.sh >> /var/log/dewagym_backup.log 2>&1
  ```

### 2. Menjalankan Restore
```bash
./scripts/restore.sh backups/dewagym_backup_20261108_012445.sql.gz
```

---

## 🌟 Rincian Fitur Utama Berdasarkan PRD

### 1. Situs Publik (PRD 5.0)
- **Beranda (`/`)**: Branding Dewa Gym, highlight fasilitas, banner promo hari ini, tombol konsultasi WhatsApp, jam operasional, dan lokasi.
- **Paket & Harga (`/paket`)**: Sinkron langsung dengan data kasir. Saat ada promo aktif, harga lama otomatis dicoret dan harga promo ditampilkan.
- **Promo (`/promo`)**: Daftar promo umum yang berlaku hari ini.
- **Panduan Alat Gym (`/panduan-alat`)**: Dibuka untuk publik tanpa login, lengkap dengan instruksi langkah posisi tubuh yang benar, target otot, dan tautan video tutorial.
- **Fasilitas & Galeri (`/fasilitas`)**: Foto-foto free weights area, smith machine, kardio, dan loker.
- **Peraturan Gym (`/peraturan`)**: Tata tertib masuk gym, alas kaki, handuk, dan aturan membanting beban. Teks dapat diedit oleh admin via CMS.
- **Kontak & Form Minat (`/kontak`)**: Jam buka, Google Maps, WhatsApp resmi, dan formulir minat calon member.

### 2. Area Member (PRD 5.9)
- **Kartu Digital (`/member`)**: Kartu anggota visual dengan gradien emas, nama, ID anggota, status masa aktif besar, sisa hari, dan QR identitas.
- **Scan Absensi Mandiri (`/member/absen`)**: Memakai kamera HP untuk memindai kode QR berputar di meja kasir. Otomatis menolak jika masa aktif habis dan mencegah absensi ganda pada hari yang sama.
- **Promo Untukku (`/member/promo`)**: Promo publik dan promo khusus yang ditargetkan untuk member tersebut.
- **Riwayat (`/member/riwayat`)**: Log seluruh kunjungan gym dan struk riwayat pembayaran kasir.
- **Profil (`/member/profil`)**: Penggantian kata sandi mandiri.

### 3. Front Desk Kasir & Check-in (PRD 5.2, 5.3, 5.8)
- **Pencarian & Validasi Keaktifan (`/checkin`)**: Pencarian cepat nama/HP/barcode. Indikator besar **Hijau = Aktif**, **Kuning = Hampir Habis (<=7 hari)**, **Merah = Kedaluwarsa**. Tombol 1-klik catat kehadiran. Jika kedaluwarsa, tombol perpanjang langsung tersedia. Admin memiliki tombol pengecualian izin sementara dengan alasan tercatat dan opsi tunggakan.
- **Kasir POS (`/kasir`)**: Pemilihan member atau pengunjung umum, keranjang belanja (paket, loker, sandal, suplemen), kalkulasi promo otomatis, metode pembayaran (Tunai, Transfer, QRIS), fitur "Tandai Utang/Tunggakan", dan cetak struk digital.
- **Data Member (`/member-list`)**: Tabel seluruh anggota dengan filter status keaktifan & tunggakan, serta modal pendaftaran member baru (perhitungan tanggal kedaluwarsa otomatis).
- **Pengeluaran Harian (`/pengeluaran`)**: Formulir cepat pencatatan biaya operasional (listrik, perawatan alat, suplemen restock, gaji).
- **Layar Kiosk Absensi QR (`/absensi-qr`)**: Layar monitor/tablet meja depan dengan QR raksasa yang berganti token setiap 30–45 detik untuk mencegah kecurangan. Dilengkapi daftar live kehadiran hari ini yang terupdate secara real-time.

### 4. Dashboard Pemilik / Admin (PRD 5.4, 5.6, 5.0)
- **Dashboard Utama (`/admin`)**: Kartu ringkasan omzet, laba bersih, kunjungan hari ini, member aktif, grafik batang tren arus kas 7 hari, panel peringatan 7 hari sebelum kedaluwarsa dengan tombol WhatsApp reminder, dan panel promo aktif.
- **Manajemen Diskon & Promo (`/admin/promo`)**: Pembuatan aturan promo fleksibel (persen %, potongan nominal Rp, atau harga promo tetap seperti Rp 130.000 menjadi Rp 120.000 dari wawancara PRD), hari tertentu (Senin–Minggu), rentang tanggal, target (semua member atau member tertentu), saklar tampil di situs publik, dan pratinjau teks otomatis.
- **Laporan & Tunggakan (`/admin/laporan`)**: Filter rentang tanggal, rekap pemasukan/pengeluaran/laba/diskon, daftar tunggakan belum lunas dengan tombol "Tandai Lunas", dan tombol ekspor laporan ke CSV.
- **Pengaturan CMS & CRM (`/admin/pengaturan`)**: Form pengubah konten beranda, jam buka, kontak, dan peraturan gym tanpa bantuan developer, daftar harga paket & produk, tabel CRM formulir minat (status BARU / DIHUBUNGI), dan audit log sistem.
