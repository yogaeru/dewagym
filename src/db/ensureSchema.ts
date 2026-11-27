export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'STAFF', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS membership_packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    duration_days INT NOT NULL,
    price INT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS memberships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_dates (start_date, end_date)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    price INT NOT NULL,
    category VARCHAR(50) NOT NULL,
    stock INT DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS promos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    discount_type ENUM('PERCENT', 'AMOUNT', 'FIXED_PRICE') NOT NULL,
    discount_value INT NOT NULL,
    applies_to ENUM('ALL', 'PACKAGE', 'PRODUCT') NOT NULL DEFAULT 'ALL',
    target ENUM('ALL', 'SELECTED', 'GROUP') NOT NULL DEFAULT 'ALL',
    days_of_week TEXT NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    start_time TIME NULL,
    end_time TIME NULL,
    max_usage INT NULL,
    max_per_member INT NULL,
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS promo_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    promo_id INT NOT NULL,
    user_id INT NOT NULL,
    INDEX idx_promo_user (promo_id, user_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    type ENUM('INCOME', 'EXPENSE') NOT NULL DEFAULT 'INCOME',
    category VARCHAR(100) NOT NULL,
    payment_method ENUM('CASH', 'TRANSFER', 'QRIS') NOT NULL DEFAULT 'CASH',
    payment_status ENUM('PAID', 'DEBT') NOT NULL DEFAULT 'PAID',
    subtotal INT NOT NULL,
    discount_amount INT NOT NULL DEFAULT 0,
    total INT NOT NULL,
    promo_id INT NULL,
    note TEXT,
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type_date (type, created_at)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS transaction_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    item_type ENUM('PACKAGE', 'PRODUCT') NOT NULL,
    item_id INT NOT NULL,
    item_name VARCHAR(200) NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    unit_price INT NOT NULL,
    subtotal INT NOT NULL,
    INDEX idx_tx_id (transaction_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS debts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    user_id INT NOT NULL,
    amount_due INT NOT NULL,
    status ENUM('UNPAID', 'PAID') NOT NULL DEFAULT 'UNPAID',
    paid_at TIMESTAMP NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_status (user_id, status)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS promo_usages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    promo_id INT NOT NULL,
    user_id INT NOT NULL,
    transaction_id INT NOT NULL,
    discount_amount INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_promo_usage (promo_id, user_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS qr_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(100) NOT NULL UNIQUE,
    started_by INT NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    INDEX idx_token (token)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS check_ins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    checked_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    method ENUM('QR', 'MANUAL') NOT NULL DEFAULT 'MANUAL',
    session_id INT NULL,
    override_reason TEXT NULL,
    created_by INT NULL,
    INDEX idx_user_checked_in (user_id, checked_in_at)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS equipment_guides (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tool_name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NULL,
    instructions TEXT NOT NULL,
    image_url TEXT NULL,
    video_url TEXT NULL,
    target_muscles TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS site_settings (
    id INT PRIMARY KEY DEFAULT 1,
    gym_name VARCHAR(150) NOT NULL DEFAULT 'Dewa Gym',
    tagline VARCHAR(255) DEFAULT 'Tempat Latihan Terbaik dengan Peralatan Lengkap & Komunitas Solid',
    description TEXT,
    address TEXT,
    business_hours TEXT,
    whatsapp_number VARCHAR(50),
    map_url TEXT,
    rules_text TEXT,
    hero_image TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS site_media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    url TEXT NOT NULL,
    category ENUM('FACILITY', 'HERO', 'GALLERY') NOT NULL DEFAULT 'FACILITY',
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS leads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    note TEXT,
    status ENUM('BARU', 'DIHUBUNGI') NOT NULL DEFAULT 'BARU',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    entity VARCHAR(100) NOT NULL,
    entity_id INT NULL,
    detail TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS member_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    order_type ENUM('MEMBERSHIP', 'PRODUCT') NOT NULL,
    total INT NOT NULL,
    payment_method ENUM('CASH', 'TRANSFER', 'QRIS') NOT NULL DEFAULT 'CASH',
    payment_status ENUM('PENDING', 'PAID') NOT NULL DEFAULT 'PENDING',
    pickup_status ENUM('PENDING', 'READY', 'PICKED_UP') NOT NULL DEFAULT 'READY',
    package_id INT NULL,
    note TEXT,
    picked_up_at TIMESTAMP NULL,
    picked_up_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_order_user (user_id),
    INDEX idx_order_code (order_code),
    INDEX idx_pickup_status (pickup_status)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS member_order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    unit_price INT NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    subtotal INT NOT NULL,
    INDEX idx_order_items_order (order_id)
  ) ENGINE=InnoDB;`,
]

type QueryExecutor = (sql: string) => Promise<any>

export async function ensureDatabaseSchema(runQuery: QueryExecutor): Promise<void> {
  for (const stmt of SCHEMA_STATEMENTS) {
    await runQuery(stmt)
  }

  // Fix legacy column name mismatch if site_settings was created with camelCase `businessHours`
  try {
    const [cols] = await runQuery(`SHOW COLUMNS FROM site_settings LIKE 'business_hours'`)
    if (!Array.isArray(cols) || cols.length === 0) {
      const [legacyCols] = await runQuery(`SHOW COLUMNS FROM site_settings LIKE 'businessHours'`)
      if (Array.isArray(legacyCols) && legacyCols.length > 0) {
        await runQuery(`ALTER TABLE site_settings CHANGE COLUMN businessHours business_hours TEXT`)
      } else {
        await runQuery(`ALTER TABLE site_settings ADD COLUMN business_hours TEXT AFTER address`)
      }
    }
  } catch {
    // Ignore if already matching or unsupported
  }

  // Ensure default site_settings row exists
  await runQuery(`
    INSERT IGNORE INTO site_settings (id, gym_name, tagline, description, address, business_hours, whatsapp_number, map_url, rules_text)
    VALUES (
      1,
      'Dewa Gym',
      'Pusat Kebugaran & Kekuatan Terbaik di Kota Anda',
      'Dewa Gym hadir sebagai solusi kebugaran lengkap dengan alat fitness standar internasional, area latihan yang higienis, instruktur ramah, dan biaya keanggotaan yang bersahabat tanpa biaya tersembunyi.',
      'Jl. Raya Kebugaran No. 88, Pusat Kebugaran Dewa, Indonesia',
      'Senin - Sabtu: 06.00 - 22.00 WIB | Minggu: 07.00 - 18.00 WIB',
      '081234567890',
      'https://maps.google.com/?q=Dewa+Gym',
      '1. Seluruh member wajib melakukan absensi sebelum berolahraga.\n2. Wajib memakai pakaian olahraga bersih dan alas kaki yang sesuai.\n3. Kembalikan dumbbell dan beban ke rak semula setelah selesai dipakai.'
    )
  `)
}
