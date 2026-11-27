import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'
import { ensureDatabaseSchema } from './ensureSchema'

function loadEnvDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  const envPath = path.resolve(process.cwd(), '.env')
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8')
    const match = content.match(/^DATABASE_URL=(.+)$/m)
    if (match) return match[1].trim().replace(/^["']|["']$/g, '')
  }
  return undefined
}

async function seed() {
  console.log('🌱 Seeding database with realistic Dewa Gym data...')

  const envUrl = loadEnvDatabaseUrl()
  const socketPath = path.resolve(process.cwd(), '.mariadb_data/mariadb.sock')
  const hasSocket = fs.existsSync(socketPath)

  const conn = envUrl
    ? await mysql.createConnection(envUrl)
    : await mysql.createConnection(
        hasSocket
          ? { user: 'root', socketPath, database: 'dewagym' }
          : { host: '127.0.0.1', port: 3306, user: 'root', database: 'dewagym' }
      )

  try {
    // Ensure all tables exist before seeding
    await ensureDatabaseSchema((sql) => conn.query(sql))

    // Hash passwords
    const passwordHash = await bcrypt.hash('admin123', 10)
    const staffHash = await bcrypt.hash('staff123', 10)
    const memberHash = await bcrypt.hash('member123', 10)

    // Clear existing tables in reverse order
    await conn.query('SET FOREIGN_KEY_CHECKS = 0;')
    await conn.query('TRUNCATE TABLE member_order_items;')
    await conn.query('TRUNCATE TABLE member_orders;')
    await conn.query('TRUNCATE TABLE promo_usages;')
    await conn.query('TRUNCATE TABLE promo_members;')
    await conn.query('TRUNCATE TABLE transaction_items;')
    await conn.query('TRUNCATE TABLE debts;')
    await conn.query('TRUNCATE TABLE transactions;')
    await conn.query('TRUNCATE TABLE check_ins;')
    await conn.query('TRUNCATE TABLE qr_sessions;')
    await conn.query('TRUNCATE TABLE memberships;')
    await conn.query('TRUNCATE TABLE membership_packages;')
    await conn.query('TRUNCATE TABLE products;')
    await conn.query('TRUNCATE TABLE promos;')
    await conn.query('TRUNCATE TABLE equipment_guides;')
    await conn.query('TRUNCATE TABLE site_settings;')
    await conn.query('TRUNCATE TABLE site_media;')
    await conn.query('TRUNCATE TABLE leads;')
    await conn.query('TRUNCATE TABLE audit_logs;')
    await conn.query('TRUNCATE TABLE users;')
    await conn.query('SET FOREIGN_KEY_CHECKS = 1;')

    // 1. Insert Users
    await conn.query(`
      INSERT INTO users (id, name, phone, password_hash, role) VALUES
      (1, 'Hendra Dewa (Pemilik)', '081234567890', ?, 'ADMIN'),
      (2, 'Rian Frontdesk (Kasir)', '081234567891', ?, 'STAFF'),
      (3, 'Budi Pratama', '081234567892', ?, 'MEMBER'),
      (4, 'Siti Rahma', '081234567893', ?, 'MEMBER'),
      (5, 'Joko Susanto', '081234567894', ?, 'MEMBER'),
      (6, 'Dewi Lestari', '081234567895', ?, 'MEMBER');
    `, [passwordHash, staffHash, memberHash, memberHash, memberHash, memberHash])

    // 2. Insert Membership Packages
    await conn.query(`
      INSERT INTO membership_packages (id, name, duration_days, price, description, is_active) VALUES
      (1, 'Paket Harian (Non-Member)', 1, 20000, 'Akses latihan 1 hari penuh untuk pengunjung santai atau latihan coba-coba.', 1),
      (2, 'Paket Bulanan (Member)', 30, 130000, 'Akses bebas latihan sebulan penuh tanpa batas kunjungan.', 1),
      (3, 'Paket 3 Bulan (Hemat)', 90, 360000, 'Paket hemat 3 bulan, ideal untuk program konsisten.', 1),
      (4, 'Paket 1 Tahun (Komplit)', 365, 1200000, 'Hemat maksimal 1 tahun latihan, gratis konsultasi program latihan.', 1);
    `)

    // Calculate dates for memberships
    const now = new Date()
    const formatDate = (d: Date) => d.toISOString().split('T')[0]

    // Member 3 (Budi) - Active (started 5 days ago, expires in 25 days)
    const budiStart = new Date(now)
    budiStart.setDate(budiStart.getDate() - 5)
    const budiEnd = new Date(now)
    budiEnd.setDate(budiEnd.getDate() + 25)

    // Member 4 (Siti) - Expiring soon (started 27 days ago, expires in 3 days)
    const sitiStart = new Date(now)
    sitiStart.setDate(sitiStart.getDate() - 27)
    const sitiEnd = new Date(now)
    sitiEnd.setDate(sitiEnd.getDate() + 3)

    // Member 5 (Joko) - Expired (started 35 days ago, expired 5 days ago)
    const jokoStart = new Date(now)
    jokoStart.setDate(jokoStart.getDate() - 35)
    const jokoEnd = new Date(now)
    jokoEnd.setDate(jokoEnd.getDate() - 5)

    // Member 6 (Dewi) - Active 3 Months (started 10 days ago, expires in 80 days)
    const dewiStart = new Date(now)
    dewiStart.setDate(dewiStart.getDate() - 10)
    const dewiEnd = new Date(now)
    dewiEnd.setDate(dewiEnd.getDate() + 80)

    await conn.query(`
      INSERT INTO memberships (id, user_id, package_id, start_date, end_date) VALUES
      (1, 3, 2, ?, ?),
      (2, 4, 2, ?, ?),
      (3, 5, 2, ?, ?),
      (4, 6, 3, ?, ?);
    `, [formatDate(budiStart), formatDate(budiEnd), formatDate(sitiStart), formatDate(sitiEnd), formatDate(jokoStart), formatDate(jokoEnd), formatDate(dewiStart), formatDate(dewiEnd)])

    // 3. Products
    await conn.query(`
      INSERT INTO products (id, name, price, category, stock, is_active) VALUES
      (1, 'Sewa Loker (Per Kunjungan)', 5000, 'LOKER', 50, 1),
      (2, 'Sewa Sendal Gym Bersih', 3000, 'SENDAL', 30, 1),
      (3, 'Air Mineral Dingin 600ml', 5000, 'MINUMAN', 120, 1),
      (4, 'Isotonic Sports Drink 500ml', 10000, 'MINUMAN', 60, 1),
      (5, 'Whey Protein Shake (Cup)', 25000, 'SUPLEMEN', 100, 1),
      (6, 'Creatine Monohydrate Scoop', 10000, 'SUPLEMEN', 80, 1),
      (7, 'Handuk Gym Dewa Microfiber', 25000, 'LAINNYA', 40, 1);
    `)

    // 4. Promos
    const startDate = formatDate(new Date(now.getFullYear(), 0, 1))
    const endDate = formatDate(new Date(now.getFullYear(), 11, 31))

    await conn.query(`
      INSERT INTO promos (id, title, discount_type, discount_value, applies_to, target, days_of_week, start_date, end_date, status, is_public) VALUES
      (1, 'Promo Spesial Kemerdekaan', 'FIXED_PRICE', 120000, 'PACKAGE', 'ALL', NULL, ?, ?, 'ACTIVE', 1),
      (2, 'Selasa Hemat Dewa (Diskon 10%)', 'PERCENT', 10, 'ALL', 'ALL', '["TUESDAY"]', ?, ?, 'ACTIVE', 1),
      (3, 'Promo Loyalitas Member Lama', 'AMOUNT', 20000, 'PACKAGE', 'SELECTED', NULL, ?, ?, 'ACTIVE', 0);
    `, [startDate, endDate, startDate, endDate, startDate, endDate])

    // Assign Siti and Dewi to selected promo #3
    await conn.query(`
      INSERT INTO promo_members (promo_id, user_id) VALUES
      (3, 4),
      (3, 6);
    `)

    // 5. Site Settings
    await conn.query(`
      INSERT INTO site_settings (id, gym_name, tagline, description, address, business_hours, whatsapp_number, map_url, rules_text) VALUES
      (1, 
      'Dewa Gym', 
      'Pusat Kebugaran & Kekuatan Terbaik di Kota Anda', 
      'Dewa Gym hadir sebagai solusi kebugaran lengkap dengan alat fitness standar internasional, area latihan yang higienis, instruktur ramah, dan biaya keanggotaan yang bersahabat tanpa biaya tersembunyi.', 
      'Jl. Raya Kebugaran No. 88, Pusat Kebugaran Dewa, Indonesia', 
      'Senin - Sabtu: 06.00 - 22.00 WIB | Minggu: 07.00 - 18.00 WIB', 
      '081234567890', 
      'https://maps.google.com/?q=Dewa+Gym', 
      '1. Seluruh member wajib melakukan absensi (scan QR atau lapor kasir) sebelum berolahraga.\\n2. Wajib memakai pakaian olahraga bersih dan alas kaki yang sesuai (sepatu gym atau sendal gym khusus).\\n3. Kembalikan dumbbell dan beban ke rak semula (Re-rack weights) setelah selesai dipakai.\\n4. Selalu gunakan handuk pribadi untuk mengelap keringat pada bantalan alat.\\n5. Dilarang membanting barbel dan beban secara sengaja demi keselamatan bersama.\\n6. Jaga etika, rasa saling menghormati, dan ketertiban di seluruh area Dewa Gym.');
    `)

    // 6. Site Media (Fasilitas & Galeri)
    await conn.query(`
      INSERT INTO site_media (id, title, url, category, sort_order) VALUES
      (1, 'Area Free Weights & Dumbbell Zone', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80', 'FACILITY', 1),
      (2, 'Area Mesin Smith & Power Rack', 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=80', 'FACILITY', 2),
      (3, 'Zona Kardio Treadmill & Sepeda Statis', 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1200&q=80', 'FACILITY', 3),
      (4, 'Ruang Loker Aman & Bersih', 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=1200&q=80', 'FACILITY', 4),
      (5, 'Suasana Komunitas Dewa Gym', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80', 'GALLERY', 5);
    `)

    // 7. Equipment Guides (Panduan Alat Gym)
    await conn.query(`
      INSERT INTO equipment_guides (id, tool_name, category, instructions, image_url, video_url, target_muscles) VALUES
      (1, 'Flat Bench Press (Barbel)', 'Dada', 
      '1. Berbaring telentang di bangku dengan mata sejajar di bawah barbel.\\n2. Pegang barbel dengan genggaman sedikit lebih lebar dari bahu.\\n3. Tarik nafas dalam, angkat barbel dari rak, lalu turunkan perlahan ke arah dada tengah.\\n4. Dorong kembali barbel ke posisi awal dengan kuat sambil menghembuskan nafas.\\n5. Jangan mengunci sendi siku secara ekstrem di puncak dorongan.',
      'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=rT7DgCr-3pg',
      'Pectoralis Major (Dada), Triceps, Anterior Deltoid (Bahu Depan)'),

      (2, 'Lat Pulldown Machine', 'Punggung', 
      '1. Atur bantalan paha agar mengunci kaki Anda dengan kokoh di bangku.\\n2. Raih pegangan barbel atas dengan grip lebar terbuka.\\n3. Duduk tegak dengan dada dibusungkan dan pandangan sedikit ke atas.\\n4. Tarik bar ke arah tulang selangka / dada atas dengan mengaktifkan otot punggung.\\n5. Tahan kontraksi selama 1 detik, lalu kembalikan bar secara perlahan dan terkontrol.',
      'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=CAwf7n6Luuc',
      'Latissimus Dorsi (Sayap Punggung), Rhomboids, Biceps'),

      (3, 'Leg Press 45 Derajat', 'Kaki', 
      '1. Posisikan punggung dan pinggul menempel rapat pada bantalan kursi.\\n2. Tempatkan kedua kaki di tengah platform selebar bahu.\\n3. Buka tuas pengaman samping dan tekuk lutut perlahan hingga sudut 90 derajat.\\n4. Dorong kembali platform ke posisi awal dengan tenaga utama dari tumit.\\n5. PENTING: Jangan sekali-kali mengunci sendi lutut (lockout) di posisi teratas.',
      'https://images.unsplash.com/photo-1434682881908-b43d0467b798?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
      'Quadriceps (Paha Depan), Glutes (Bokong), Hamstrings'),

      (4, 'Smith Machine', 'Multi-Otot', 
      '1. Smith Machine memiliki lintasan vertikal terpandu dengan pengait rotasi pergelangan tangan.\\n2. Pasang safety stopper pin di ketinggian aman sebelum menambah beban.\\n3. Cocok digunakan untuk Squat, Incline Bench Press, atau Shoulder Press.\\n4. Untuk mengunci, putar barbel ke arah depan atau belakang hingga pengait masuk ke lubang slot.',
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=uK0d1eM6Hls',
      'Full Body (Paha, Dada, Bahu, Punggung)'),

      (5, 'Dual Cable Crossover', 'Dada & Bahu', 
      '1. Sesuaikan ketinggian pulley katrol (atas untuk lower chest, bawah untuk upper chest).\\n2. Ambil kedua pegangan dan melangkah satu langkah ke depan agar kabel tegang.\\n3. Condongkan badan sedikit ke depan dan tekuk sedikit sendi siku.\\n4. Gerakkan kedua tangan menyatu ke depan dada dengan gerakan melengkung seperti memeluk pohon besar.\\n5. Buka kembali dada perlahan rasakan regangan maksimal.',
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=taI4XduLp4M',
      'Pectoralis Major (Serat Tengah & Bawah Dada)'),

      (6, 'Treadmill Commercial Dewa', 'Kardio', 
      '1. Pasang klip emergency stop berwarna merah pada pakaian Anda sebelum mulai berlari.\\n2. Berdirilah di pijakan samping rel treadmill, nyalakan mesin dengan tombol Quick Start.\\n3. Mulai dengan kecepatan jalan santai (3.0 - 4.5 km/jam) selama 3 menit sebagai pemanasan.\\n4. Atur kemiringan (incline) dan kecepatan sesuai intensitas yang diinginkan.\\n5. Sebelum turun, turunkan kecepatan secara bertahap (cool down) 2 menit.',
      'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80',
      'https://www.youtube.com/watch?v=8i3Vzdg29V4',
      'Sistem Kardiovaskular, Stamina, Betis, Paha');
    `)

    // 8. Sample Transactions (Pemasukan & Pengeluaran)
    await conn.query(`
      INSERT INTO transactions (id, user_id, type, category, payment_method, payment_status, subtotal, discount_amount, total, promo_id, note, created_by) VALUES
      (1, 3, 'INCOME', 'MEMBERSHIP', 'TRANSFER', 'PAID', 130000, 10000, 120000, 1, 'Pendaftaran Paket Bulanan + Promo Kemerdekaan', 2),
      (2, 4, 'INCOME', 'MEMBERSHIP', 'QRIS', 'PAID', 130000, 0, 130000, NULL, 'Paket Bulanan reguler', 2),
      (3, 6, 'INCOME', 'MEMBERSHIP', 'CASH', 'PAID', 360000, 20000, 340000, 3, 'Paket 3 Bulan + Promo Loyalitas Member', 2),
      (4, 3, 'INCOME', 'SEWA_LOKER', 'CASH', 'PAID', 5000, 0, 5000, NULL, 'Sewa loker no. 12', 2),
      (5, 4, 'INCOME', 'SUPLEMEN', 'QRIS', 'PAID', 25000, 0, 25000, NULL, 'Beli 1 Whey Protein Shake', 2),
      (6, NULL, 'EXPENSE', 'LISTRIK', 'TRANSFER', 'PAID', 1250000, 0, 1250000, NULL, 'Tagihan Listrik PLN Gedung Gym Bulan Ini', 1),
      (7, NULL, 'EXPENSE', 'MAINTENANCE', 'CASH', 'PAID', 350000, 0, 350000, NULL, 'Pelumas kabel katrol & servis treadmill #2', 1),
      (8, NULL, 'EXPENSE', 'SUPLEMEN', 'TRANSFER', 'PAID', 600000, 0, 600000, NULL, 'Restock minuman dingin & whey protein powder', 1),
      (9, 5, 'INCOME', 'MEMBERSHIP', 'CASH', 'DEBT', 130000, 0, 130000, NULL, 'Perpanjangan sementara - janji bayar besok lusa', 1);
    `)

    // 9. Debts (Tunggakan)
    await conn.query(`
      INSERT INTO debts (id, transaction_id, user_id, amount_due, status, note) VALUES
      (1, 9, 5, 130000, 'UNPAID', 'Izin masuk sementara oleh Admin; belum bayar perpanjangan');
    `)

    // 10. Check-ins (Riwayat Kunjungan)
    await conn.query(`
      INSERT INTO check_ins (id, user_id, checked_in_at, method, created_by) VALUES
      (1, 3, NOW() - INTERVAL 2 HOUR, 'QR', 2),
      (2, 4, NOW() - INTERVAL 1 HOUR, 'MANUAL', 2),
      (3, 6, NOW() - INTERVAL 30 MINUTE, 'QR', 2);
    `)

    // 11. Leads (Form Minat Calon Member)
    await conn.query(`
      INSERT INTO leads (id, name, phone, note, status) VALUES
      (1, 'Agus Santoso', '085711223344', 'Tertarik paket bulanan, ingin tahu jadwal sepi latihan', 'BARU'),
      (2, 'Mega Wijaya', '087899887766', 'Menanyakan apakah ada instruktur pendamping untuk pemula', 'DIHUBUNGI');
    `)

    // 12. Audit Logs
    await conn.query(`
      INSERT INTO audit_logs (id, user_id, action, entity, entity_id, detail) VALUES
      (1, 1, 'CREATE', 'PROMO', 1, 'Membuat promo Hari Kemerdekaan harga tetap Rp 120.000'),
      (2, 2, 'CREATE', 'TRANSACTION', 1, 'Memproses pendaftaran paket bulanan member Budi Pratama'),
      (3, 1, 'OVERRIDE', 'CHECK_IN', 5, 'Memberikan izin masuk sementara pada member Joko Susanto (tunggakan dicatat)');
    `)

    console.log('🎉 Database seeding complete! Admin, Staff, Members, Promos, Packages, Products, and Equipment Guides are ready.')
  } finally {
    await conn.end()
  }
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err)
  process.exit(1)
})
