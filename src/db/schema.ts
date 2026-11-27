import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
  date,
  time,
  boolean,
  mysqlEnum,
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'

// 1. USERS & ROLES
export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: mysqlEnum('role', ['ADMIN', 'STAFF', 'MEMBER']).notNull().default('MEMBER'),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 2. MEMBERSHIP PACKAGES
export const membershipPackages = mysqlTable('membership_packages', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 100 }).notNull(),
  durationDays: int('duration_days').notNull(),
  price: int('price').notNull(),
  description: text('description'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 3. MEMBERSHIPS
export const memberships = mysqlTable('memberships', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull().references(() => users.id),
  packageId: int('package_id').notNull().references(() => membershipPackages.id),
  startDate: date('start_date', { mode: 'string' }).notNull(),
  endDate: date('end_date', { mode: 'string' }).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 4. PRODUCTS & SERVICES (Loker, Sandal, Suplemen, Minuman)
export const products = mysqlTable('products', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 150 }).notNull(),
  price: int('price').notNull(),
  category: varchar('category', { length: 50 }).notNull(), // 'LOKER', 'SENDAL', 'SUPLEMEN', 'MINUMAN', 'LAINNYA'
  stock: int('stock').default(100),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 5. TRANSACTIONS
export const transactions = mysqlTable('transactions', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').references(() => users.id), // Nullable for umum / walk-in
  type: mysqlEnum('type', ['INCOME', 'EXPENSE']).notNull().default('INCOME'),
  category: varchar('category', { length: 100 }).notNull(), // 'MEMBERSHIP', 'LOKER', 'SENDAL', 'SUPLEMEN', 'LISTRIK', 'MAINTENANCE', 'GAJI', 'LAINNYA'
  paymentMethod: mysqlEnum('payment_method', ['CASH', 'TRANSFER', 'QRIS']).notNull().default('CASH'),
  paymentStatus: mysqlEnum('payment_status', ['PAID', 'DEBT']).notNull().default('PAID'),
  subtotal: int('subtotal').notNull(),
  discountAmount: int('discount_amount').notNull().default(0),
  total: int('total').notNull(),
  promoId: int('promo_id').references(() => promos.id),
  note: text('note'),
  createdBy: int('created_by').references(() => users.id),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 6. TRANSACTION ITEMS
export const transactionItems = mysqlTable('transaction_items', {
  id: int('id').primaryKey().autoincrement(),
  transactionId: int('transaction_id').notNull().references(() => transactions.id),
  itemType: mysqlEnum('item_type', ['PACKAGE', 'PRODUCT']).notNull(),
  itemId: int('item_id').notNull(),
  itemName: varchar('item_name', { length: 200 }).notNull(),
  qty: int('qty').notNull().default(1),
  unitPrice: int('unit_price').notNull(),
  subtotal: int('subtotal').notNull(),
})

// 7. DEBTS (Tunggakan)
export const debts = mysqlTable('debts', {
  id: int('id').primaryKey().autoincrement(),
  transactionId: int('transaction_id').notNull().references(() => transactions.id),
  userId: int('user_id').notNull().references(() => users.id),
  amountDue: int('amount_due').notNull(),
  status: mysqlEnum('status', ['UNPAID', 'PAID']).notNull().default('UNPAID'),
  paidAt: timestamp('paid_at', { mode: 'string' }),
  note: text('note'),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 8. PROMOS & DISKON
export const promos = mysqlTable('promos', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 200 }).notNull(),
  discountType: mysqlEnum('discount_type', ['PERCENT', 'AMOUNT', 'FIXED_PRICE']).notNull(),
  discountValue: int('discount_value').notNull(), // percent (e.g. 10), nominal (e.g. 10000), or fixed promo price (e.g. 120000)
  appliesTo: mysqlEnum('applies_to', ['ALL', 'PACKAGE', 'PRODUCT']).notNull().default('ALL'),
  target: mysqlEnum('target', ['ALL', 'SELECTED', 'GROUP']).notNull().default('ALL'),
  daysOfWeek: text('days_of_week'), // JSON array: ["MONDAY", "TUESDAY", ...]
  startDate: date('start_date', { mode: 'string' }),
  endDate: date('end_date', { mode: 'string' }),
  startTime: time('start_time'),
  endTime: time('end_time'),
  maxUsage: int('max_usage'),
  maxPerMember: int('max_per_member'),
  status: mysqlEnum('status', ['ACTIVE', 'INACTIVE']).notNull().default('ACTIVE'),
  isPublic: boolean('is_public').notNull().default(false), // Ditampilkan di situs publik
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 9. PROMO MEMBERS (Penerima terpilih)
export const promoMembers = mysqlTable('promo_members', {
  id: int('id').primaryKey().autoincrement(),
  promoId: int('promo_id').notNull().references(() => promos.id),
  userId: int('user_id').notNull().references(() => users.id),
})

// 10. PROMO USAGES
export const promoUsages = mysqlTable('promo_usages', {
  id: int('id').primaryKey().autoincrement(),
  promoId: int('promo_id').notNull().references(() => promos.id),
  userId: int('user_id').notNull().references(() => users.id),
  transactionId: int('transaction_id').notNull().references(() => transactions.id),
  discountAmount: int('discount_amount').notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 11. QR SESSIONS (Absensi QR berganti setiap 30-60 detik)
export const qrSessions = mysqlTable('qr_sessions', {
  id: int('id').primaryKey().autoincrement(),
  token: varchar('token', { length: 100 }).notNull().unique(),
  startedBy: int('started_by').notNull().references(() => users.id),
  startedAt: timestamp('started_at', { mode: 'string' }).defaultNow().notNull(),
  expiresAt: timestamp('expires_at', { mode: 'string' }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
})

// 12. CHECK-INS / KUNJUNGAN
export const checkIns = mysqlTable('check_ins', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull().references(() => users.id),
  checkedInAt: timestamp('checked_in_at', { mode: 'string' }).defaultNow().notNull(),
  method: mysqlEnum('method', ['QR', 'MANUAL']).notNull().default('MANUAL'),
  sessionId: int('session_id').references(() => qrSessions.id),
  overrideReason: text('override_reason'),
  createdBy: int('created_by').references(() => users.id),
})

// 13. EQUIPMENT GUIDES (Panduan Alat Gym)
export const equipmentGuides = mysqlTable('equipment_guides', {
  id: int('id').primaryKey().autoincrement(),
  toolName: varchar('tool_name', { length: 200 }).notNull(),
  category: varchar('category', { length: 100 }), // Dada, Punggung, Kaki, Kardio, Bahu, Lengan
  instructions: text('instructions').notNull(),
  imageUrl: text('image_url'),
  videoUrl: text('video_url'),
  targetMuscles: text('target_muscles'),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 14. SITE SETTINGS (Pengaturan Beranda & Info)
export const siteSettings = mysqlTable('site_settings', {
  id: int('id').primaryKey().default(1),
  gymName: varchar('gym_name', { length: 150 }).notNull().default('Dewa Gym'),
  tagline: varchar('tagline', { length: 255 }).default('Tempat Latihan Terbaik dengan Peralatan Lengkap & Komunitas Solid'),
  description: text('description'),
  address: text('address'),
  businessHours: text('business_hours'),
  whatsappNumber: varchar('whatsapp_number', { length: 50 }),
  mapUrl: text('map_url'),
  rulesText: text('rules_text'),
  heroImage: text('hero_image'),
  updatedAt: timestamp('updated_at', { mode: 'string' }).defaultNow().notNull(),
})

// 15. SITE MEDIA (Galeri & Foto Fasilitas)
export const siteMedia = mysqlTable('site_media', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 150 }).notNull(),
  url: text('url').notNull(),
  category: mysqlEnum('category', ['FACILITY', 'HERO', 'GALLERY']).notNull().default('FACILITY'),
  sortOrder: int('sort_order').notNull().default(0),
})

// 16. LEADS (Form Minat Calon Member)
export const leads = mysqlTable('leads', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 150 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull(),
  note: text('note'),
  status: mysqlEnum('status', ['BARU', 'DIHUBUNGI']).notNull().default('BARU'),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 17. AUDIT LOGS
export const auditLogs = mysqlTable('audit_logs', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(),
  entity: varchar('entity', { length: 100 }).notNull(),
  entityId: int('entity_id'),
  detail: text('detail'),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 18. MEMBER ORDERS (Self-service Subscription & Store Orders for pickup at Kasir)
export const memberOrders = mysqlTable('member_orders', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull().references(() => users.id),
  orderCode: varchar('order_code', { length: 50 }).notNull().unique(), // e.g. PKP-8291
  orderType: mysqlEnum('order_type', ['MEMBERSHIP', 'PRODUCT']).notNull(),
  total: int('total').notNull(),
  paymentMethod: mysqlEnum('payment_method', ['CASH', 'TRANSFER', 'QRIS']).notNull().default('CASH'),
  paymentStatus: mysqlEnum('payment_status', ['PENDING', 'PAID']).notNull().default('PENDING'),
  pickupStatus: mysqlEnum('pickup_status', ['PENDING', 'READY', 'PICKED_UP']).notNull().default('READY'),
  packageId: int('package_id').references(() => membershipPackages.id),
  note: text('note'),
  pickedUpAt: timestamp('picked_up_at', { mode: 'string' }),
  pickedUpBy: int('picked_up_by').references(() => users.id),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow().notNull(),
})

// 19. MEMBER ORDER ITEMS
export const memberOrderItems = mysqlTable('member_order_items', {
  id: int('id').primaryKey().autoincrement(),
  orderId: int('order_id').notNull().references(() => memberOrders.id),
  productId: int('product_id').notNull().references(() => products.id),
  productName: varchar('product_name', { length: 150 }).notNull(),
  unitPrice: int('unit_price').notNull(),
  qty: int('qty').notNull().default(1),
  subtotal: int('subtotal').notNull(),
})

// RELATIONS
export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(memberships),
  checkIns: many(checkIns),
  transactions: many(transactions),
  debts: many(debts),
  promoUsages: many(promoUsages),
  orders: many(memberOrders),
}))

export const membershipsRelations = relations(memberships, ({ one }) => ({
  user: one(users, {
    fields: [memberships.userId],
    references: [users.id],
  }),
  package: one(membershipPackages, {
    fields: [memberships.packageId],
    references: [membershipPackages.id],
  }),
}))

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  creator: one(users, {
    fields: [transactions.createdBy],
    references: [users.id],
  }),
  promo: one(promos, {
    fields: [transactions.promoId],
    references: [promos.id],
  }),
  items: many(transactionItems),
  debts: many(debts),
}))

export const transactionItemsRelations = relations(transactionItems, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionItems.transactionId],
    references: [transactions.id],
  }),
}))

export const promosRelations = relations(promos, ({ many }) => ({
  targetMembers: many(promoMembers),
  usages: many(promoUsages),
}))

export const memberOrdersRelations = relations(memberOrders, ({ one, many }) => ({
  user: one(users, {
    fields: [memberOrders.userId],
    references: [users.id],
  }),
  package: one(membershipPackages, {
    fields: [memberOrders.packageId],
    references: [membershipPackages.id],
  }),
  items: many(memberOrderItems),
}))

export const memberOrderItemsRelations = relations(memberOrderItems, ({ one }) => ({
  order: one(memberOrders, {
    fields: [memberOrderItems.orderId],
    references: [memberOrders.id],
  }),
  product: one(products, {
    fields: [memberOrderItems.productId],
    references: [products.id],
  }),
}))
