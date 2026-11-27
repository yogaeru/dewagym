# PRD: Website Dewagym (Versi 3)

Status: Draft revisi. Cakupan diperluas dari dashboard saja menjadi website lengkap: situs publik, area member, dan dashboard admin/staf. Butir bertanda **\[Asumsi\]** belum terkonfirmasi wawancara.

## 1. Ringkasan Eksekutif

Website Dewagym menggantikan buku fisik untuk pendaftaran anggota, pengecekan keaktifan, pencatatan keuangan, dan promosi, sekaligus menjadi wajah gym di internet. Versi 3 memperluas cakupan dari dashboard saja menjadi tiga area:

| Area | Pengguna | Isi |
| --- | --- | --- |
| Situs publik | Siapa saja, tanpa login | Profil Dewagym, paket dan harga, promo, fasilitas, panduan alat, peraturan, kontak |
| Area member | Member (login) | Kartu digital, status masa aktif, scan absensi, promo, riwayat, profil |
| Dashboard admin/staf | Admin dan staf (login) | Member, check-in, kasir, keuangan, promo, absensi QR, laporan, pengaturan situs |

Wawancara hanya membahas kebutuhan operasional. Situs publik dan area member lengkap adalah tambahan dari tim pengembang, dengan pengelolaan konten yang tetap sederhana bagi admin.

## Hasil Wawancara dan Penyesuaian PRD

Wawancara mengonfirmasi kebutuhan inti (catatan member, masa aktif, kas manual, promo hari besar) dan menunjukkan bahwa pihak gym ingin sistem yang sederhana. Rekaman sebagian tidak jelas, jadi beberapa poin masih perlu dikonfirmasi.

| Temuan wawancara | Dampak pada PRD |
| --- | --- |
| Pendaftaran dan catatan member masih di buku manual; pemilik menyebut pencatatan member dan masa berlaku sebagai kebutuhan paling utama | Inti Fase 1: bagian 5.1 dan 5.2 |
| Staf mengecek masa aktif setiap orang masuk dan mengakui kekeliruan bisa terjadi | Indikator hijau/kuning/merah dan pencarian cepat di 5.2 |
| Pemasukan dan pengeluaran masih dicatat manual | Fase 1: bagian 5.3, cukup sederhana |
| Promo pada hari besar (17 Agustus, Sumpah Pemuda); harga member turun dari Rp130.000 menjadi Rp120.000 | Dicakup 5.4 lewat rentang tanggal dan harga promo tetap |
| Member baru paling sering bertanya cara pakai alat; tim juga memakai wawancara ini sebagai referensi pembuatan video | Panduan alat (5.5) dijadikan fitur Fase 1 dan dibuka publik tanpa login |
| Belum pernah ada orang masuk tanpa bayar | Fitur anti-kecurangan khusus tidak diprioritaskan; cukup aturan blokir di 5.2 |
| Pemilik meminta sistem sederhana dan tidak butuh proposal | Pengingat WhatsApp, ekspor laporan, dan audit log rinci dipindah ke Fase 2. Situs publik, area member, dan dashboard tetap Fase 1 sesuai arahan tim pengembang |

Poin yang belum jelas di rekaman dan perlu dikonfirmasi:

- Apakah ada alur "bayar harian dulu, baru perpanjang bulanan", dan apa maksud angka Rp200.000 yang disebut (harga paket tertentu?).
- Apakah member yang telat bayar boleh latihan, dan bagaimana tunggakan dicatat. Jawaban tidak terdengar jelas.
- Aturan sendal: PRD lama menganggapnya barang sewa; rekaman hanya menyebut sendal berkaitan dengan aturan masuk.
- Apakah diskon hari besar berlaku hanya untuk member bulanan atau juga pengunjung harian.

## 2. Tujuan dan Metrik Keberhasilan

| Tujuan | Metrik |
| :-- | :-- |
| Menggantikan buku anggota | 100% member aktif tercatat digital dalam 1 bulan setelah peluncuran |
| Cek keaktifan cepat | Hasil pencarian member tampil kurang dari 3 detik |
| Menggantikan buku kas | Rekap harian dan bulanan dapat dibuka tanpa hitung manual |
| Promo mudah diatur | Admin membuat diskon baru kurang dari 2 menit tanpa bantuan developer |

## 3. Peran Pengguna

| Peran | Hak akses |
| --- | --- |
| **PENGUNJUNG** (tanpa login) | Situs publik: beranda, paket dan harga, promo umum, fasilitas, panduan alat, peraturan, kontak |
| **MEMBER** | Semua yang dilihat pengunjung, ditambah area member: kartu digital, status masa aktif, scan absensi QR, promo untuknya, riwayat kunjungan dan pembayaran sendiri, ubah password. Hanya melihat data miliknya |
| **STAF** (kasir) | Daftar member, cek keaktifan, perpanjang, transaksi, catat pengeluaran, kelola sesi absensi. Tidak bisa membuat/mengubah promo, menghapus transaksi, atau mengubah pengaturan situs |
| **ADMIN** (pemilik) | Semua fitur: promo/diskon, laporan, paket, akun staf, konten situs publik, audit log |

## 4. Tech Stack

- TanStack Start (React, SSR, Server Functions)
- Drizzle ORM dengan MariaDB 10.11+
- Tailwind CSS dan Shadcn UI
- Autentikasi JWT (masa berlaku pendek, hash password argon2/bcrypt)
- Docker/Podman: kontainer `app` dan `db` dengan volume persisten untuk data MariaDB, plus skrip backup terjadwal

## 5. Fitur Fungsional

### 5.0 Situs Publik (fitur baru)

Situs publik dapat dibuka siapa saja tanpa login, ringan di HP, dan isinya diatur admin dari dashboard.

- **Beranda:** nama Dewagym, foto gym, ringkasan fasilitas, banner promo aktif, tombol hubungi lewat WhatsApp, dan tombol Masuk.
- **Paket dan harga:** diambil otomatis dari data paket di kasir, sehingga harga situs selalu sama dengan harga kasir. Saat promo aktif, harga promo tampil dan harga normal dicoret.
- **Promo:** daftar promo yang berlaku untuk umum atau semua member. Promo untuk member tertentu tidak ditampilkan di situs publik.
- **Fasilitas dan galeri:** foto ruangan dan alat.
- **Panduan alat:** daftar alat dan cara pakai (5.5), dapat dibuka tanpa login.
- **Peraturan gym:** halaman teks, misalnya aturan masuk dan perawatan alat. Wawancara menyebut peraturan akan disusun **\[Asumsi: isi dari pihak gym\]**.
- **Info dan kontak:** jam buka, alamat, peta, nomor WhatsApp.
- **Form minat:** calon member mengisi nama dan nomor HP, staf menghubungi kembali **\[Asumsi\]**. Pendaftaran dan pembayaran tetap dilakukan staf di gym.
- **Masuk:** satu halaman login untuk member, staf, dan admin; setelah login diarahkan sesuai peran.
- **Pengaturan situs (admin):** ubah teks beranda, foto, jam buka, kontak, dan peraturan tanpa bantuan developer.
- **Teknis:** halaman dirender di server (SSR) dengan judul, deskripsi, dan Open Graph dasar agar mudah ditemukan di Google dan terlihat baik saat dibagikan di WhatsApp.

### 5.1 Pendaftaran dan Data Member

- Form: nama, nomor HP, pilihan paket, tanggal mulai. Tanggal kedaluwarsa dihitung otomatis dari durasi paket.
- Kartu anggota digital berisi ID member dan QR code **\[Asumsi\]**.
- Edit data member dan riwayat perpanjangan.

### 5.2 Check-in dan Validasi Keaktifan

- Pencarian cepat berdasarkan nama, nomor HP, atau scan QR.
- Status ditampilkan besar: **Hijau = Aktif**, **Kuning = hampir habis (7 hari atau kurang)**, **Merah = Kedaluwarsa**.
- Aturan blokir: member kedaluwarsa tidak bisa check-in. Tombol "Perpanjang" langsung tersedia.
- Pengecualian: admin dapat memberi izin masuk sementara dengan alasan tercatat, dan otomatis masuk ke catatan tunggakan.
- Setiap check-in tersimpan di log kunjungan.
- Status aktif/kedaluwarsa dihitung dari `end_date`, bukan disimpan manual.

### 5.3 Kasir dan Keuangan

- Transaksi pemasukan: iuran harian/bulanan, loker, sendal, suplemen.
- Metode bayar: tunai, transfer, QRIS **\[Asumsi\]**.
- Pengeluaran harian dengan kategori (listrik, perawatan alat, gaji, dll.).
- Tunggakan: transaksi dapat berstatus LUNAS atau UTANG, dengan fitur "tandai lunas".
- Aturan perpanjangan: jika perpanjang saat masih aktif, masa baru dihitung dari `end_date` lama. Jika sudah kedaluwarsa, dihitung dari tanggal bayar **\[Asumsi, konfirmasi ke pihak gym\]**.
- Perubahan atau pembatalan transaksi hanya oleh admin dan tercatat di audit log.

### 5.4 Manajemen Diskon dan Promo (fitur baru)

Admin dapat membuat aturan diskon dengan parameter berikut:

Contoh dari wawancara: pada hari besar nasional seperti 17 Agustus dan Sumpah Pemuda, harga paket member turun dari Rp130.000 menjadi Rp120.000. Ini diatur lewat jenis "harga promo tetap", rentang tanggal, dan penerima "semua member". Diskon berdasarkan hari dalam seminggu adalah tambahan dari tim dan belum disebut dalam wawancara.

| Parameter | Pilihan |
| :-- | :-- |
| Nama promo | Teks bebas, misal "Diskon Kemerdekaan" atau "Selasa Hemat" |
| Jenis potongan | Persentase (%) atau nominal (Rp), atau harga promo tetap (misal Rp130.000 menjadi Rp120.000) |
| Berlaku untuk | Paket tertentu, produk tertentu, atau semua |
| Penerima | **Semua member**, **member tertentu** (dipilih manual), atau **grup** seperti member baru atau member lama di atas 6 bulan **\[Asumsi\]** |
| Waktu berlaku | **Tanggal tertentu** (rentang mulai–selesai) dan/atau **hari tertentu dalam seminggu** (centang Senin–Minggu), opsional jam |
| Status | Aktif / Nonaktif / Terjadwal |
| Batas pemakaian | Opsional: maksimal pemakaian total atau per member |

Aturan sistem:

1. Saat kasir memproses transaksi, sistem mengecek otomatis promo yang cocok (member, paket, hari ini) dan menampilkan diskon di keranjang.
2. Jika beberapa promo cocok, berlaku promo dengan potongan terbesar. Promo tidak digabung (stacking) kecuali admin mengaktifkannya **\[Asumsi\]**.
3. Staf tidak dapat mengubah nilai diskon. Hanya admin yang bisa membuat, mengubah, atau menonaktifkan promo.
4. Diskon manual per transaksi (override) hanya admin, wajib mengisi alasan, dan tercatat di audit log.
5. Nominal asli, nominal diskon, dan promo yang dipakai tersimpan di transaksi supaya laporan akurat.
6. Promo yang sudah dipakai tidak dihapus, hanya dinonaktifkan.

### 5.5 Panduan Alat Gym

- Daftar alat dengan foto, deskripsi, dan tautan video. Dapat dilihat member dan publik.
- Admin mengelola konten.

### 5.6 Laporan

- Rekap pemasukan, pengeluaran, dan laba kotor harian/bulanan.
- Total diskon yang diberikan per promo.
- Daftar member yang akan kedaluwarsa (7 hari) dan yang sudah kedaluwarsa.
- Daftar tunggakan belum lunas.
- Ekspor ke CSV/PDF **\[Asumsi\]**.

### 5.7 Pengingat Perpanjangan (opsional, fase 2)

- Tombol "Kirim pengingat via WhatsApp" (tautan wa.me berisi pesan siap kirim), tanpa integrasi API di fase 1.

### 5.8 Absensi dengan QR Code (fitur baru)

Admin menampilkan QR code di dashboard, member memindainya dari HP, dan admin langsung melihat siapa saja yang sudah absen.

Alur:

1. Admin/staf membuka halaman Absensi dan menekan **Mulai Sesi**. Layar menampilkan QR besar (cocok untuk tablet atau monitor di meja depan).
2. Member login di portal, membuka **Scan Absensi**, lalu mengarahkan kamera ke QR.
3. Sistem memeriksa token QR, login member, dan masa aktif keanggotaan.
4. Jika aktif: kehadiran tercatat dan member melihat "Berhasil absen". Jika kedaluwarsa: ditolak dengan pesan untuk memperpanjang, dan percobaan itu muncul merah di dashboard.
5. Daftar kehadiran di dashboard bertambah otomatis tanpa muat ulang halaman **\[Asumsi\]**.

Aturan:

- QR berisi token acak yang berganti setiap 30–60 detik **\[Asumsi\]**, supaya foto QR tidak bisa dibagikan ke orang yang tidak berada di gym.
- Satu member hanya tercatat sekali per hari. Scan ulang menampilkan jam absen sebelumnya.
- Absensi manual oleh staf (5.2) tetap ada untuk member tanpa HP, ditandai metode MANUAL.
- Hanya admin/staf yang dapat memulai dan menghentikan sesi absensi.
- Staf membuatkan akun member saat pendaftaran, karena scan butuh login.
- Data baru: `qr_sessions` (id, token, started\_by, started\_at, expires\_at). Tabel `check_ins` mendapat kolom `method` (QR/MANUAL) dan `session_id`.

Kriteria penerimaan:

1. Member aktif yang scan QR valid tercatat dan muncul di daftar admin dalam 5 detik.
2. Member kedaluwarsa ditolak dan tidak tercatat sebagai hadir.
3. QR dengan token lama ditolak.
4. Scan kedua di hari yang sama tidak membuat data ganda.

Pertanyaan terbuka: aplikasi berjalan di server lokal, jadi HP member harus bisa membuka alamat aplikasi. Apakah lewat WiFi gym saja, atau perlu bisa diakses dari internet?

### 5.9 Area Member (fitur baru)

Member login dengan nomor HP dan password yang dibuatkan staf saat pendaftaran, lalu dapat:

- Melihat kartu digital (nama, ID, QR) dan status masa aktif beserta sisa hari.
- Memindai QR absensi (5.8).
- Melihat promo yang berlaku untuk dirinya.
- Melihat riwayat kunjungan dan pembayaran sendiri.
- Membuka panduan alat.
- Mengubah password. Jika lupa password, staf mengatur ulang.

Aturan: member hanya dapat melihat data miliknya; login dibatasi percobaan gagal berulang; sesi memakai JWT berumur pendek.

## 6. Spesifikasi Tampilan

### 6.0 Tampilan Situs Publik

Mobile-first, satu kolom di HP, tanpa sidebar. Menu atas: Beranda, Paket, Promo, Panduan Alat, Kontak, Masuk.

- **Beranda:** bagian pembuka dengan nama Dewagym dan satu tombol utama (hubungi WhatsApp), lalu paket dan harga, promo aktif, fasilitas, jam buka dan lokasi.
- **Paket:** kartu persegi per paket dengan harga dan durasi; harga promo tampil bila ada.
- **Promo:** daftar promo aktif dengan periode berlaku.
- **Panduan alat:** daftar alat, halaman detail berisi video dan langkah.
- **Peraturan:** halaman teks bacaan.
- **Kontak:** alamat, peta, jam buka, tombol WhatsApp, form minat.
- **Masuk:** form nomor HP dan password.

### 6.1 Tampilan Admin/Staf (Dashboard)

Layout: sidebar kiri (desktop) atau menu bawah (tablet/HP). Dirancang untuk kasir yang bekerja cepat.

**A. Login**

- Nomor HP dan password. Setelah login, diarahkan sesuai peran.

**B. Dashboard Utama**

- Kartu ringkasan: member aktif, check-in hari ini, pemasukan hari ini, pengeluaran hari ini.
- Panel "Segera Kedaluwarsa" (daftar 7 hari ke depan) dengan tombol Perpanjang.
- Panel "Promo Aktif Hari Ini".
- Grafik pemasukan 7/30 hari (admin saja).
- Tombol pintasan besar: **Check-in**, **Member Baru**, **Transaksi Baru**.

**C. Check-in**

- Kolom pencarian besar di tengah (nama/HP/scan QR).
- Hasil: foto/inisial, nama, paket, tanggal kedaluwarsa, lencana status berwarna besar.
- Jika aktif: tombol "Catat Kunjungan". Jika merah: pesan peringatan dan tombol "Perpanjang Sekarang". Admin melihat tambahan "Beri Izin Sementara".
- Jika ada promo yang cocok, muncul banner kecil "Member ini berhak diskon X hari ini".

**D. Data Member**

- Tabel: nama, HP, paket, kedaluwarsa, status, filter dan pencarian.
- Detail member: profil, kartu QR, riwayat perpanjangan, riwayat kunjungan, riwayat transaksi, tunggakan.
- Form tambah/edit member.

**E. Kasir / Transaksi**

- Pilih member (atau umum), tambah item (paket, loker, sendal, suplemen) ke keranjang.
- Diskon otomatis tampil per baris, lalu subtotal, diskon, total.
- Metode bayar, centang "Belum lunas" untuk tunggakan.
- Cetak/bagikan struk digital.

**F. Pengeluaran**

- Form cepat: tanggal, kategori, jumlah, catatan. Daftar harian di bawahnya.

**G. Promo & Diskon (admin)**

- Daftar promo dengan status dan periode, tombol Aktifkan/Nonaktifkan.
- Form promo: nama, jenis potongan, nilai, berlaku untuk, penerima (semua/pilih member/grup), pilihan hari (chip Sen–Min), rentang tanggal, jam opsional, batas pemakaian.
- Pratinjau: "Diskon 10% untuk paket Bulanan, setiap Selasa, untuk member terpilih (12 orang)".
- Tab riwayat pemakaian promo.

**H. Laporan (admin)**

- Filter tanggal, ringkasan pemasukan/pengeluaran/diskon, tabel rinci, tombol ekspor.

**I. Pengaturan (admin)**

- Paket keanggotaan, produk/layanan, akun staf, panduan alat, audit log.

**J. Absensi QR**

- Tombol **Mulai Sesi** / **Hentikan Sesi**.
- QR besar di tengah layar dengan hitung mundur pergantian token.
- Daftar kehadiran langsung: nama, jam, paket, metode (QR/Manual), dan penanda merah untuk percobaan member kedaluwarsa.
- Penghitung total hadir hari ini dan filter tanggal untuk melihat hari sebelumnya.

### 6.2 Tampilan Area Member

Mobile-first, sederhana.

Semua halaman di bawah termasuk Fase 1. Halaman **Scan Absensi** memakai kamera HP dan wajib login.

- **Login:** nomor HP dan password (atau tautan aktivasi dari staf).
- **Beranda:** kartu anggota digital (nama, ID, QR), status keaktifan besar, sisa hari, tombol "Cara Perpanjang" (info rekening/QRIS dan kontak gym).
- **Promo untukku:** daftar promo yang berlaku untuk member tersebut, lengkap dengan hari dan periodenya.
- **Panduan Alat:** daftar alat, detail dengan video/instruksi, pencarian.
- **Riwayat:** kunjungan terakhir dan pembayaran.
- **Profil:** ubah password dan nomor HP.

## 7. Model Data

| Entitas | Field utama | Catatan |
| :-- | :-- | :-- |
| users | id, name, phone, password\_hash, role (ADMIN/STAFF/MEMBER), created\_at | Akun dan autentikasi |
| membership\_packages | id, name, duration\_days, price, is\_active | Paket harian/bulanan |
| memberships | id, user\_id, package\_id, start\_date, end\_date | Status dihitung dari end\_date |
| products | id, name, price, category | Loker, sendal, suplemen |
| transactions | id, user\_id, type (INCOME/EXPENSE), category, payment\_method, payment\_status (PAID/DEBT), subtotal, discount\_amount, total, promo\_id, note, created\_by, created\_at | Buku kas |
| transaction\_items | id, transaction\_id, item\_type, item\_id, qty, unit\_price | Rincian keranjang |
| debts | id, transaction\_id, amount\_due, paid\_at | Tunggakan |
| promos | id, title, discount\_type (PERCENT/AMOUNT/FIXED\_PRICE), discount\_value, applies\_to, target (ALL/SELECTED/GROUP), days\_of\_week, start\_date, end\_date, start\_time, end\_time, max\_usage, max\_per\_member, status | Aturan diskon |
| promo\_members | promo\_id, user\_id | Member penerima promo jika target = SELECTED |
| promo\_usages | id, promo\_id, user\_id, transaction\_id, discount\_amount | Riwayat pemakaian |
| check\_ins | id, user\_id, checked\_in\_at, method (QR/MANUAL), session\_id, override\_reason, created\_by | Log kunjungan |
| equipment\_guides | id, tool\_name, instructions, image\_url, video\_url | Panduan alat |
| audit\_logs | id, user\_id, action, entity, entity\_id, detail, created\_at | Jejak perubahan |

Tambahan Versi 3 untuk situs publik:

- `site_settings`: nama gym, deskripsi, alamat, jam buka, nomor WhatsApp, tautan peta, teks peraturan.
- `site_media`: foto beranda, galeri, dan fasilitas (url, judul, urutan).
- `leads`: nama, nomor HP, catatan, status (BARU/DIHUBUNGI), created\_at, untuk form minat.
- `promos` mendapat kolom `is_public` agar admin memilih promo yang tampil di situs.

## 8. Kriteria Penerimaan (Ringkas)

1. Member kedaluwarsa tampil merah dan tidak dapat dicatat check-in tanpa izin admin.
2. Promo "Selasa, 10%" hanya mengurangi harga pada hari Selasa dan hanya untuk penerima yang dipilih.
3. Staf tidak melihat menu Promo dan tidak dapat mengubah diskon.
4. Transaksi menyimpan harga asli, diskon, dan total; laporan menjumlahkan diskon dengan benar.
5. Perpanjangan menghitung `end_date` baru sesuai aturan di 5.3.
6. Data tetap ada setelah kontainer dihentikan dan dijalankan ulang (volume persisten).
7. Tampilan kasir dapat dipakai di layar HP dan tablet.

Kriteria tambahan Versi 3:

1. Pengunjung tanpa login dapat membuka beranda, paket, promo umum, dan panduan alat, tetapi tidak dapat membuka halaman member atau dashboard.
2. Harga paket di situs publik selalu sama dengan harga di kasir, termasuk saat promo aktif.
3. Promo untuk member tertentu tidak tampil di situs publik.
4. Member hanya dapat melihat riwayat dan data miliknya sendiri.
5. Admin dapat mengubah teks, foto, jam buka, dan kontak situs tanpa mengubah kode.
6. Situs publik terbuka dan terbaca baik di layar 360px.

## 9. Persyaratan Non-Fungsional

- **Keamanan:** hash password, JWT kedaluwarsa pendek, pembatasan akses per peran di setiap Server Function, audit log untuk transaksi dan promo.
- **Ketersediaan:** berjalan di server lokal gym; backup database harian otomatis dan satu salinan di luar server **\[Asumsi\]**.
- **Performa:** pencarian member kurang dari 3 detik untuk 2.000 member.
- **Perangkat:** browser modern di HP, tablet, dan PC.

## 10. Di Luar Cakupan (Fase 1)

- Integrasi pembayaran otomatis (payment gateway).
- Integrasi WhatsApp API otomatis.
- Mesin akses fisik (turnstile, fingerprint).
- Aplikasi mobile native.

Juga di luar cakupan Versi 3: pembelian atau pembayaran paket secara online, pendaftaran member mandiri tanpa staf, blog atau artikel, toko online produk.

## 11. Pertanyaan Terbuka untuk Pihak Gym

1. Apakah diskon hari tertentu berlaku untuk semua member atau hanya member tertentu?
2. Perpanjangan telat dihitung dari tanggal bayar atau tanggal kedaluwarsa lama?
3. Apakah member perlu login sendiri, atau cukup staf yang mengelola?
4. Metode bayar apa yang dipakai, dan apakah ada struk?
5. Perangkat dan internet apa yang tersedia di meja kasir?
6. Apakah ada paket selain harian dan bulanan (mingguan, 3 bulan, tahunan)?

Tambahan dari wawancara: lihat daftar poin yang belum jelas di bagian "Hasil Wawancara dan Penyesuaian PRD" dan tanyakan ke pihak gym melalui kontak yang sudah ada.
