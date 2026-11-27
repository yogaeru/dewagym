import { createServerFn } from '@tanstack/react-start';
import {
  db,
  users,
  memberships,
  membershipPackages,
  products,
  transactions,
  transactionItems,
  debts,
  promos,
  promoMembers,
  promoUsages,
  checkIns,
  memberOrders,
  memberOrderItems} from '~/db';
import { eq, desc, and, or, like, gte, lte } from 'drizzle-orm';
import { getSessionUser } from '~/lib/auth';
import { toMySqlDateTime } from './utils';
import { getMembershipStatus, getCurrentDayName, logAudit } from './utils';
import bcrypt from 'bcryptjs'
import { addDays, format, startOfDay, endOfDay } from 'date-fns';

export const searchMemberCheckinFn = createServerFn({ method: 'GET' })
  .validator((query: string) => query)
  .handler(async ({ data: q }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak: Hanya untuk staf dan admin')
    }

    if (!q || !q.trim()) return []

    const cleanQ = q.trim()

    // Parse potential QR code JSON
    let searchPhone = cleanQ
    let searchId: number | null = null
    try {
      if (cleanQ.startsWith('{') && cleanQ.includes('DEWAGYM_MEMBER_CARD')) {
        const parsed = JSON.parse(cleanQ)
        if (parsed.phone) searchPhone = parsed.phone
        if (parsed.id) searchId = Number(parsed.id)
      }
    } catch {}

    const memberUsers = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.role, 'MEMBER'),
          searchId
            ? eq(users.id, searchId)
            : or(
                like(users.name, `%${cleanQ}%`),
                like(users.phone, `%${cleanQ}%`),
                eq(users.phone, searchPhone)
              )
        )
      )
      .limit(10)

    const today = new Date().toISOString().split('T')[0]
    const currentDay = getCurrentDayName()

    // Fetch active promos
    const activePromos = await db.select().from(promos).where(eq(promos.status, 'ACTIVE'))

    const results = await Promise.all(
      memberUsers.map(async (u) => {
        const memList = await db
          .select({
            id: memberships.id,
            startDate: memberships.startDate,
            endDate: memberships.endDate,
            packageName: membershipPackages.name,
            packageDuration: membershipPackages.durationDays,
            packagePrice: membershipPackages.price,
            packageId: membershipPackages.id,
          })
          .from(memberships)
          .innerJoin(membershipPackages, eq(memberships.packageId, membershipPackages.id))
          .where(eq(memberships.userId, u.id))
          .orderBy(desc(memberships.endDate))
          .limit(1)

        const currentMem = memList[0] || null
        const status = getMembershipStatus(currentMem?.endDate)

        // Check if member qualifies for any promo today
        const myPromos = await db
          .select({ promoId: promoMembers.promoId })
          .from(promoMembers)
          .where(eq(promoMembers.userId, u.id))
        const targetedIds = new Set(myPromos.map((p) => p.promoId))

        const applicablePromos = activePromos.filter((p) => {
          if (p.startDate && p.startDate > today) return false
          if (p.endDate && p.endDate < today) return false
          if (p.daysOfWeek) {
            try {
              const days = JSON.parse(p.daysOfWeek) as string[]
              if (Array.isArray(days) && days.length > 0 && !days.includes(currentDay)) {
                return false
              }
            } catch {}
          }
          if (p.target === 'ALL') return true
          if (p.target === 'SELECTED' && targetedIds.has(p.id)) return true
          return false
        })

        // Check if already checked in today
        const now = new Date()
        const todayCheckins = await db
          .select()
          .from(checkIns)
          .where(
            and(
              eq(checkIns.userId, u.id),
              gte(checkIns.checkedInAt, toMySqlDateTime(startOfDay(now))),
              lte(checkIns.checkedInAt, toMySqlDateTime(endOfDay(now)))
            )
          )
          .limit(1)

        return {
          user: {
            id: u.id,
            name: u.name,
            phone: u.phone,
          },
          membership: currentMem,
          status,
          applicablePromo: applicablePromos.length > 0 ? applicablePromos[0] : null,
          alreadyCheckedInToday: todayCheckins.length > 0,
          checkedInTime: todayCheckins.length > 0 ? format(new Date(todayCheckins[0].checkedInAt), 'HH:mm') : null,
        }
      })
    )

    return results
  })

export const recordManualCheckinFn = createServerFn({ method: 'POST' })
  .validator((data: { userId: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    const { userId } = data
    const memberList = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, userId))
      .orderBy(desc(memberships.endDate))
      .limit(1)

    const membership = memberList[0]
    const status = getMembershipStatus(membership?.endDate)

    if (status.status === 'EXPIRED' || status.status === 'NONE') {
      return {
        success: false,
        isExpired: true,
        error: 'Member telah kedaluwarsa. Check-in ditolak! Silakan perpanjang paket terlebih dahulu.',
      }
    }

    const now = new Date()
    const todayCheckins = await db
      .select()
      .from(checkIns)
      .where(
        and(
          eq(checkIns.userId, userId),
          gte(checkIns.checkedInAt, toMySqlDateTime(startOfDay(now))),
          lte(checkIns.checkedInAt, toMySqlDateTime(endOfDay(now)))
        )
      )
      .limit(1)

    if (todayCheckins.length > 0) {
      return {
        success: true,
        message: `Member sudah tercatat check-in hari ini pada pukul ${format(new Date(todayCheckins[0].checkedInAt), 'HH:mm')} WIB.`,
      }
    }

    await db.insert(checkIns).values({
      userId,
      method: 'MANUAL',
      createdBy: session.userId,
    })

    return {
      success: true,
      message: 'Kunjungan member berhasil dicatat!',
    }
  })

export const adminOverrideCheckinFn = createServerFn({ method: 'POST' })
  .validator((data: { userId: number; reason: string; chargeDebt?: boolean; debtAmount?: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') {
      return { success: false, error: 'Hanya Admin yang berwenang memberikan izin masuk sementara!' }
    }

    if (!data.reason || !data.reason.trim()) {
      return { success: false, error: 'Alasan izin masuk sementara wajib dicatat' }
    }

    // 1. Record check-in with override reason
    await db.insert(checkIns).values({
      userId: data.userId,
      method: 'MANUAL',
      overrideReason: data.reason.trim(),
      createdBy: session.userId,
    })

    // 2. If charge debt: create debt & transaction record
    if (data.chargeDebt && data.debtAmount && data.debtAmount > 0) {
      const [txResult] = await db.insert(transactions).values({
        userId: data.userId,
        type: 'INCOME',
        category: 'MEMBERSHIP',
        paymentMethod: 'CASH',
        paymentStatus: 'DEBT',
        subtotal: data.debtAmount,
        discountAmount: 0,
        total: data.debtAmount,
        note: `Izin masuk sementara oleh Admin: ${data.reason.trim()}`,
        createdBy: session.userId,
      })

      const txId = (txResult as any).insertId || txResult
      if (txId) {
        await db.insert(debts).values({
          transactionId: Number(txId),
          userId: data.userId,
          amountDue: data.debtAmount,
          status: 'UNPAID',
          note: `Tunggakan izin sementara: ${data.reason.trim()}`,
        })
      }
    }

    // 3. Log audit
    await logAudit({
      userId: session.userId,
      action: 'OVERRIDE_CHECKIN',
      entity: 'CHECK_IN',
      entityId: data.userId,
      detail: `Izin sementara: ${data.reason.trim()}${data.chargeDebt ? ` (Tunggakan Rp ${data.debtAmount})` : ''}`,
    })

    return {
      success: true,
      message: 'Izin masuk sementara berhasil diberikan dan tercatat di audit log!',
    }
  })

export const getPosItemsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
    throw new Error('Akses ditolak')
  }

  const packages = await db.select().from(membershipPackages).where(eq(membershipPackages.isActive, true))
  const prods = await db.select().from(products).where(eq(products.isActive, true))
  const memberUsers = await db
    .select({
      id: users.id,
      name: users.name,
      phone: users.phone,
    })
    .from(users)
    .where(eq(users.role, 'MEMBER'))
    .orderBy(users.name)

  const activePromos = await db.select().from(promos).where(eq(promos.status, 'ACTIVE'))

  return {
    packages,
    products: prods,
    members: memberUsers,
    promos: activePromos,
  }
})

export const createPosTransactionFn = createServerFn({ method: 'POST' })
  .validator((data: {
    userId?: number | null
    paymentMethod: 'CASH' | 'TRANSFER' | 'QRIS'
    isDebt: boolean
    items: Array<{
      itemType: 'PACKAGE' | 'PRODUCT'
      itemId: number
      itemName: string
      qty: number
      unitPrice: number
      subtotal: number
    }>
    promoId?: number | null
    discountAmount: number
    note?: string
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    if (!data.items || data.items.length === 0) {
      return { success: false, error: 'Keranjang belanja masih kosong' }
    }

    const subtotal = data.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
    const discountAmount = Math.max(0, data.discountAmount || 0)
    const total = Math.max(0, subtotal - discountAmount)

    // Primary category
    const hasPackage = data.items.some((i) => i.itemType === 'PACKAGE')
    const primaryCategory = hasPackage ? 'MEMBERSHIP' : (data.items[0]?.itemType || 'PRODUK')

    // Insert transaction
    const [insertResult] = await db.insert(transactions).values({
      userId: data.userId || null,
      type: 'INCOME',
      category: primaryCategory,
      paymentMethod: data.paymentMethod,
      paymentStatus: data.isDebt ? 'DEBT' : 'PAID',
      subtotal,
      discountAmount,
      total,
      promoId: data.promoId || null,
      note: data.note?.trim() || null,
      createdBy: session.userId,
    })

    const transactionId = (insertResult as any).insertId

    // Insert items
    for (const item of data.items) {
      await db.insert(transactionItems).values({
        transactionId,
        itemType: item.itemType,
        itemId: item.itemId,
        itemName: item.itemName,
        qty: item.qty,
        unitPrice: item.unitPrice,
        subtotal: item.unitPrice * item.qty,
      })

      // If package: update or extend member membership!
      if (item.itemType === 'PACKAGE' && data.userId) {
        const [pkg] = await db.select().from(membershipPackages).where(eq(membershipPackages.id, item.itemId)).limit(1)
        if (pkg) {
          // Check existing active membership
          const [existingMem] = await db
            .select()
            .from(memberships)
            .where(eq(memberships.userId, data.userId))
            .orderBy(desc(memberships.endDate))
            .limit(1)

          const today = new Date()
          let newStartDate = today
          if (existingMem && new Date(existingMem.endDate) > today) {
            // Still active: extend from old end date
            newStartDate = new Date(existingMem.endDate)
          }

          const newEndDate = addDays(newStartDate, pkg.durationDays)

          await db.insert(memberships).values({
            userId: data.userId,
            packageId: pkg.id,
            startDate: format(newStartDate, 'yyyy-MM-dd'),
            endDate: format(newEndDate, 'yyyy-MM-dd'),
          })
        }
      }
    }

    // If debt: record in debts table
    if (data.isDebt && data.userId) {
      await db.insert(debts).values({
        transactionId,
        userId: data.userId,
        amountDue: total,
        status: 'UNPAID',
        note: data.note || 'Tunggakan kasir',
      })
    }

    // If promo used: record usage
    if (data.promoId && data.userId && discountAmount > 0) {
      await db.insert(promoUsages).values({
        promoId: data.promoId,
        userId: data.userId,
        transactionId,
        discountAmount,
      })
    }

    // Audit log
    await logAudit({
      userId: session.userId,
      action: 'CREATE_TRANSACTION',
      entity: 'TRANSACTION',
      entityId: transactionId,
      detail: `Transaksi kasir: Subtotal Rp ${subtotal}, Diskon Rp ${discountAmount}, Total Rp ${total} (${data.paymentMethod}, ${data.isDebt ? 'UTANG' : 'LUNAS'})`,
    })

    return {
      success: true,
      transactionId,
      message: 'Transaksi kasir berhasil disimpan!',
    }
  })

export const getMembersListFn = createServerFn({ method: 'GET' })
  .validator((d: { filter?: 'ALL' | 'ACTIVE' | 'EXPIRING' | 'EXPIRED'; search?: string } | undefined) => d || {})
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    const allMembers = await db
      .select({
        id: users.id,
        name: users.name,
        phone: users.phone,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, 'MEMBER'))
      .orderBy(desc(users.id))

    const enriched = await Promise.all(
      allMembers.map(async (u) => {
        const [mem] = await db
          .select({
            id: memberships.id,
            startDate: memberships.startDate,
            endDate: memberships.endDate,
            packageName: membershipPackages.name,
            packageDuration: membershipPackages.durationDays,
          })
          .from(memberships)
          .innerJoin(membershipPackages, eq(memberships.packageId, membershipPackages.id))
          .where(eq(memberships.userId, u.id))
          .orderBy(desc(memberships.endDate))
          .limit(1)

        const status = getMembershipStatus(mem?.endDate)

        // Check debts
        const myDebts = await db
          .select()
          .from(debts)
          .where(and(eq(debts.userId, u.id), eq(debts.status, 'UNPAID')))

        const totalDebt = myDebts.reduce((sum, d) => sum + d.amountDue, 0)

        return {
          ...u,
          membership: mem || null,
          status,
          hasDebt: totalDebt > 0,
          totalDebt,
        }
      })
    )

    let filtered = enriched
    if (data.filter && data.filter !== 'ALL') {
      filtered = filtered.filter((m) => m.status.status === data.filter)
    }

    if (data.search && data.search.trim()) {
      const q = data.search.toLowerCase()
      filtered = filtered.filter(
        (m) => m.name.toLowerCase().includes(q) || m.phone.toLowerCase().includes(q)
      )
    }

    return filtered
  })

export const createNewMemberFn = createServerFn({ method: 'POST' })
  .validator((data: {
    name: string
    phone: string
    packageId: number
    startDate: string
    initialPassword?: string
    paymentMethod: 'CASH' | 'TRANSFER' | 'QRIS'
    isDebt: boolean
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    if (!data.name || !data.phone || !data.packageId) {
      return { success: false, error: 'Nama, No HP, dan Paket wajib diisi!' }
    }

    // Check duplicate phone
    const existing = await db.select().from(users).where(eq(users.phone, data.phone.trim())).limit(1)
    if (existing.length > 0) {
      return { success: false, error: 'Nomor HP sudah terdaftar untuk pengguna lain!' }
    }

    const passwordHash = await bcrypt.hash(data.initialPassword?.trim() || 'member123', 10)

    const [insertUser] = await db.insert(users).values({
      name: data.name.trim(),
      phone: data.phone.trim(),
      passwordHash,
      role: 'MEMBER',
    })
    const userId = (insertUser as any).insertId

    // Get package
    const [pkg] = await db.select().from(membershipPackages).where(eq(membershipPackages.id, data.packageId)).limit(1)
    if (!pkg) return { success: false, error: 'Paket tidak ditemukan' }

    const startDate = new Date(data.startDate || new Date())
    const endDate = addDays(startDate, pkg.durationDays)

    // Insert membership
    await db.insert(memberships).values({
      userId,
      packageId: pkg.id,
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
    })

    // Insert transaction
    const [txResult] = await db.insert(transactions).values({
      userId,
      type: 'INCOME',
      category: 'MEMBERSHIP',
      paymentMethod: data.paymentMethod,
      paymentStatus: data.isDebt ? 'DEBT' : 'PAID',
      subtotal: pkg.price,
      discountAmount: 0,
      total: pkg.price,
      note: `Pendaftaran Member Baru: ${pkg.name}`,
      createdBy: session.userId,
    })
    const txId = (txResult as any).insertId

    await db.insert(transactionItems).values({
      transactionId: txId,
      itemType: 'PACKAGE',
      itemId: pkg.id,
      itemName: pkg.name,
      qty: 1,
      unitPrice: pkg.price,
      subtotal: pkg.price,
    })

    if (data.isDebt) {
      await db.insert(debts).values({
        transactionId: txId,
        userId,
        amountDue: pkg.price,
        status: 'UNPAID',
        note: 'Tunggakan pendaftaran awal',
      })
    }

    await logAudit({
      userId: session.userId,
      action: 'CREATE_MEMBER',
      entity: 'USER',
      entityId: userId,
      detail: `Pendaftaran member baru: ${data.name} (${data.phone}) - Paket ${pkg.name}`,
    })

    return {
      success: true,
      userId,
      message: `Member ${data.name} berhasil didaftarkan! Password default: ${data.initialPassword || 'member123'}`,
    }
  })

export const getExpensesFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
    throw new Error('Akses ditolak')
  }

  const expenseList = await db
    .select({
      id: transactions.id,
      category: transactions.category,
      paymentMethod: transactions.paymentMethod,
      total: transactions.total,
      note: transactions.note,
      createdAt: transactions.createdAt,
    })
    .from(transactions)
    .where(eq(transactions.type, 'EXPENSE'))
    .orderBy(desc(transactions.createdAt))
    .limit(50)

  return expenseList
})

export const createExpenseFn = createServerFn({ method: 'POST' })
  .validator((data: {
    category: string
    amount: number
    paymentMethod: 'CASH' | 'TRANSFER' | 'QRIS'
    note?: string
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    if (!data.category || !data.amount || data.amount <= 0) {
      return { success: false, error: 'Kategori dan jumlah nominal pengeluaran wajib diisi!' }
    }

    await db.insert(transactions).values({
      type: 'EXPENSE',
      category: data.category.toUpperCase(),
      paymentMethod: data.paymentMethod,
      paymentStatus: 'PAID',
      subtotal: data.amount,
      discountAmount: 0,
      total: data.amount,
      note: data.note?.trim() || null,
      createdBy: session.userId,
    })

    await logAudit({
      userId: session.userId,
      action: 'CREATE_EXPENSE',
      entity: 'TRANSACTION',
      detail: `Catat pengeluaran ${data.category}: Rp ${data.amount} (${data.note || '-'})`,
    })

    return {
      success: true,
      message: 'Pengeluaran operasional berhasil dicatat!',
    }
  })

// ==============================================================================
// FITUR REVISI 4: PENGAMBILAN PESANAN MEMBER DI MEJA KASIR (PICKUP)
// ==============================================================================
export const getPendingPickupOrdersFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
    throw new Error('Akses ditolak')
  }

  const orders = await db
    .select({
      id: memberOrders.id,
      orderCode: memberOrders.orderCode,
      userId: memberOrders.userId,
      userName: users.name,
      userPhone: users.phone,
      total: memberOrders.total,
      paymentMethod: memberOrders.paymentMethod,
      paymentStatus: memberOrders.paymentStatus,
      pickupStatus: memberOrders.pickupStatus,
      note: memberOrders.note,
      createdAt: memberOrders.createdAt,
    })
    .from(memberOrders)
    .innerJoin(users, eq(memberOrders.userId, users.id))
    .where(eq(memberOrders.orderType, 'PRODUCT'))
    .orderBy(desc(memberOrders.createdAt))
    .limit(40)

  const enriched = await Promise.all(
    orders.map(async (ord) => {
      const items = await db
        .select()
        .from(memberOrderItems)
        .where(eq(memberOrderItems.orderId, ord.id))

      return {
        ...ord,
        items,
        timeFormatted: format(new Date(ord.createdAt), 'dd MMM, HH:mm'),
      }
    })
  )

  return enriched
})

export const completePickupOrderFn = createServerFn({ method: 'POST' })
  .validator((data: { orderId: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      throw new Error('Akses ditolak')
    }

    const [order] = await db
      .select()
      .from(memberOrders)
      .where(eq(memberOrders.id, data.orderId))
      .limit(1)

    if (!order) return { success: false, error: 'Pesanan tidak ditemukan' }

    // Mark as picked up and paid
    await db
      .update(memberOrders)
      .set({
        pickupStatus: 'PICKED_UP',
        paymentStatus: 'PAID',
        pickedUpAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        pickedUpBy: session.userId,
      })
      .where(eq(memberOrders.id, data.orderId))

    await logAudit({
      userId: session.userId,
      action: 'COMPLETE_PICKUP',
      entity: 'MEMBER_ORDER',
      entityId: data.orderId,
      detail: `Staf ${session.name} menyerahkan pesanan ${order.orderCode} kepada member (Status: SELESAI DIAMBIL).`,
    })

    return {
      success: true,
      message: `Pesanan ${order.orderCode} berhasil diserahkan kepada member!`,
    }
  })
