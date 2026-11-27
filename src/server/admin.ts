import { createServerFn } from '@tanstack/react-start';
import {
  db,
  users,
  memberships,
  membershipPackages,
  products,
  transactions,
  debts,
  promos,
  promoMembers,
  promoUsages,
  checkIns,
  equipmentGuides,
  siteSettings,
  leads,
  auditLogs} from '~/db';
import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';
import { getSessionUser } from '~/lib/auth';
import { getMembershipStatus, logAudit, normalizeDateValue, toMySqlDateTime } from './utils';
import bcrypt from 'bcryptjs'
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

export const getAdminDashboardFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || session.role !== 'ADMIN') {
    throw new Error('Akses ditolak: Hanya untuk Administrator')
  }

  const now = new Date()
  const startToday = startOfDay(now)
  const endToday = endOfDay(now)

  // 1. Total active members
  const allMemberships = await db
    .select({
      id: memberships.id,
      endDate: memberships.endDate,
      userId: memberships.userId,
    })
    .from(memberships)

  const activeMembersSet = new Set<number>()
  const expiringSoonList: Array<{
    id: number
    name: string
    phone: string
    endDate: string
    daysRemaining: number
  }> = []

  const allUsers = await db.select().from(users).where(eq(users.role, 'MEMBER'))
  const userMap = new Map(allUsers.map((u) => [u.id, u]))

  for (const m of allMemberships) {
    const status = getMembershipStatus(m.endDate)
    if (status.status === 'ACTIVE' || status.status === 'EXPIRING') {
      activeMembersSet.add(m.userId)
    }
    if (status.status === 'EXPIRING') {
      const u = userMap.get(m.userId)
      if (u) {
        expiringSoonList.push({
          id: u.id,
          name: u.name,
          phone: u.phone,
          endDate: normalizeDateValue(m.endDate) || '',
          daysRemaining: status.daysRemaining,
        })
      }
    }
  }

  // 2. Check-ins today
  const checkinsToday = await db
    .select()
    .from(checkIns)
    .where(and(gte(checkIns.checkedInAt, toMySqlDateTime(startToday)), lte(checkIns.checkedInAt, toMySqlDateTime(endToday))))

  // 3. Transactions today (Income & Expense)
  const txsToday = await db
    .select()
    .from(transactions)
    .where(and(gte(transactions.createdAt, toMySqlDateTime(startToday)), lte(transactions.createdAt, toMySqlDateTime(endToday))))

  let incomeToday = 0
  let expenseToday = 0

  for (const tx of txsToday) {
    if (tx.type === 'INCOME' && tx.paymentStatus === 'PAID') {
      incomeToday += tx.total
    } else if (tx.type === 'EXPENSE') {
      expenseToday += tx.total
    }
  }

  const profitToday = incomeToday - expenseToday

  // 4. Last 7 days revenue trend
  const chartDays: Array<{ date: string; income: number; expense: number }> = []
  for (let i = 6; i >= 0; i--) {
    const day = subDays(now, i)
    const dayStart = startOfDay(day)
    const dayEnd = endOfDay(day)

    const dayTxs = await db
      .select()
      .from(transactions)
      .where(and(gte(transactions.createdAt, toMySqlDateTime(dayStart)), lte(transactions.createdAt, toMySqlDateTime(dayEnd))))

    let dIncome = 0
    let dExpense = 0
    for (const tx of dayTxs) {
      if (tx.type === 'INCOME' && tx.paymentStatus === 'PAID') dIncome += tx.total
      if (tx.type === 'EXPENSE') dExpense += tx.total
    }

    chartDays.push({
      date: format(day, 'dd MMM'),
      income: dIncome,
      expense: dExpense,
    })
  }

  // 5. Active promos count
  const activePromos = await db.select().from(promos).where(eq(promos.status, 'ACTIVE'))

  // 6. Unpaid debts count
  const unpaidDebts = await db.select().from(debts).where(eq(debts.status, 'UNPAID'))
  const totalDebtAmount = unpaidDebts.reduce((sum, d) => sum + d.amountDue, 0)

  return {
    metrics: {
      activeMembersCount: activeMembersSet.size,
      checkinsTodayCount: checkinsToday.length,
      incomeToday,
      expenseToday,
      profitToday,
      unpaidDebtsCount: unpaidDebts.length,
      totalDebtAmount,
    },
    expiringSoonList: expiringSoonList.slice(0, 10),
    activePromos,
    chartDays,
  }
})

export const getPromosAdminFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

  const promoList = await db.select().from(promos).orderBy(desc(promos.createdAt))

  const enriched = await Promise.all(
    promoList.map(async (p) => {
      const usages = await db.select().from(promoUsages).where(eq(promoUsages.promoId, p.id))
      const totalDiscountGiven = usages.reduce((sum, u) => sum + u.discountAmount, 0)

      let targetMemberNames: string[] = []
      if (p.target === 'SELECTED') {
        const assigned = await db
          .select({ name: users.name })
          .from(promoMembers)
          .innerJoin(users, eq(promoMembers.userId, users.id))
          .where(eq(promoMembers.promoId, p.id))
        targetMemberNames = assigned.map((a) => a.name)
      }

      return {
        ...p,
        totalUsageCount: usages.length,
        totalDiscountGiven,
        targetMemberNames,
      }
    })
  )

  const allMembers = await db
    .select({ id: users.id, name: users.name, phone: users.phone })
    .from(users)
    .where(eq(users.role, 'MEMBER'))
    .orderBy(users.name)

  return {
    promos: enriched,
    members: allMembers,
  }
})

export const createPromoAdminFn = createServerFn({ method: 'POST' })
  .validator((data: {
    title: string
    discountType: 'PERCENT' | 'AMOUNT' | 'FIXED_PRICE'
    discountValue: number
    appliesTo: 'ALL' | 'PACKAGE' | 'PRODUCT'
    target: 'ALL' | 'SELECTED' | 'GROUP'
    daysOfWeek?: string[] | null
    startDate?: string | null
    endDate?: string | null
    isPublic: boolean
    selectedMemberIds?: number[]
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    if (!data.title || !data.discountValue) {
      return { success: false, error: 'Judul promo dan nilai diskon wajib diisi!' }
    }

    const [insertResult] = await db.insert(promos).values({
      title: data.title.trim(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      appliesTo: data.appliesTo,
      target: data.target,
      daysOfWeek: data.daysOfWeek && data.daysOfWeek.length > 0 ? JSON.stringify(data.daysOfWeek) : null,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      status: 'ACTIVE',
      isPublic: data.isPublic,
    })

    const promoId = (insertResult as any).insertId

    // Insert selected members if applicable
    if (data.target === 'SELECTED' && data.selectedMemberIds && data.selectedMemberIds.length > 0) {
      for (const uid of data.selectedMemberIds) {
        await db.insert(promoMembers).values({
          promoId,
          userId: uid,
        })
      }
    }

    await logAudit({
      userId: session.userId,
      action: 'CREATE_PROMO',
      entity: 'PROMO',
      entityId: promoId,
      detail: `Membuat promo: ${data.title} (${data.discountType} ${data.discountValue})`,
    })

    return {
      success: true,
      message: 'Aturan promo & diskon baru berhasil dibuat!',
    }
  })

export const togglePromoStatusFn = createServerFn({ method: 'POST' })
  .validator((data: { promoId: number; status: 'ACTIVE' | 'INACTIVE' }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.update(promos).set({ status: data.status }).where(eq(promos.id, data.promoId))

    await logAudit({
      userId: session.userId,
      action: 'TOGGLE_PROMO',
      entity: 'PROMO',
      entityId: data.promoId,
      detail: `Mengubah status promo id ${data.promoId} menjadi ${data.status}`,
    })

    return { success: true, message: `Status promo berhasil diubah menjadi ${data.status}!` }
  })

export const getFinancialReportsFn = createServerFn({ method: 'GET' })
  .validator((d: { startDate?: string; endDate?: string } | undefined) => d || {})
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    const now = new Date()
    const startDate = data.startDate ? startOfDay(new Date(data.startDate)) : startOfDay(subDays(now, 30))
    const endDate = data.endDate ? endOfDay(new Date(data.endDate)) : endOfDay(now)

    const allTx = await db
      .select({
        id: transactions.id,
        userId: transactions.userId,
        userName: users.name,
        type: transactions.type,
        category: transactions.category,
        paymentMethod: transactions.paymentMethod,
        paymentStatus: transactions.paymentStatus,
        subtotal: transactions.subtotal,
        discountAmount: transactions.discountAmount,
        total: transactions.total,
        note: transactions.note,
        createdAt: transactions.createdAt,
      })
      .from(transactions)
      .leftJoin(users, eq(transactions.userId, users.id))
      .where(and(gte(transactions.createdAt, toMySqlDateTime(startDate)), lte(transactions.createdAt, toMySqlDateTime(endDate))))
      .orderBy(desc(transactions.createdAt))

    let totalIncome = 0
    let totalExpense = 0
    let totalDiscounts = 0

    const categoryBreakdown: Record<string, { income: number; expense: number }> = {}

    for (const tx of allTx) {
      if (!categoryBreakdown[tx.category]) {
        categoryBreakdown[tx.category] = { income: 0, expense: 0 }
      }

      if (tx.type === 'INCOME' && tx.paymentStatus === 'PAID') {
        totalIncome += tx.total
        totalDiscounts += tx.discountAmount
        categoryBreakdown[tx.category].income += tx.total
      } else if (tx.type === 'EXPENSE') {
        totalExpense += tx.total
        categoryBreakdown[tx.category].expense += tx.total
      }
    }

    const grossProfit = totalIncome - totalExpense

    // Expiring (7 days) & Expired Members list (PRD 5.6)
    const allMemberships = await db
      .select({
        id: memberships.id,
        userId: memberships.userId,
        endDate: memberships.endDate,
        packageName: membershipPackages.name,
        userName: users.name,
        userPhone: users.phone,
      })
      .from(memberships)
      .innerJoin(membershipPackages, eq(memberships.packageId, membershipPackages.id))
      .innerJoin(users, eq(memberships.userId, users.id))
      .orderBy(desc(memberships.endDate))

    const expiringMembers: any[] = []
    const expiredMembers: any[] = []
    const seenUsers = new Set<number>()

    for (const m of allMemberships) {
      if (seenUsers.has(m.userId)) continue
      seenUsers.add(m.userId)

      const status = getMembershipStatus(m.endDate)
      if (status.status === 'EXPIRING') {
        expiringMembers.push({
          userId: m.userId,
          name: m.userName,
          phone: m.userPhone,
          packageName: m.packageName,
          endDate: m.endDate,
          daysRemaining: status.daysRemaining,
        })
      } else if (status.status === 'EXPIRED') {
        expiredMembers.push({
          userId: m.userId,
          name: m.userName,
          phone: m.userPhone,
          packageName: m.packageName,
          endDate: m.endDate,
          daysExpired: Math.abs(status.daysRemaining),
        })
      }
    }

    return {
      summary: {
        totalIncome,
        totalExpense,
        grossProfit,
        totalDiscounts,
        transactionCount: allTx.length,
      },
      categoryBreakdown,
      transactions: allTx,
      expiringMembers,
      expiredMembers,
    }
  })

export const getDebtsAdminFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) throw new Error('Akses ditolak')

  const debtList = await db
    .select({
      id: debts.id,
      transactionId: debts.transactionId,
      userId: debts.userId,
      userName: users.name,
      userPhone: users.phone,
      amountDue: debts.amountDue,
      status: debts.status,
      paidAt: debts.paidAt,
      note: debts.note,
      createdAt: debts.createdAt,
    })
    .from(debts)
    .innerJoin(users, eq(debts.userId, users.id))
    .orderBy(desc(debts.createdAt))

  return debtList
})

export const markDebtAsPaidFn = createServerFn({ method: 'POST' })
  .validator((data: { debtId: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) throw new Error('Akses ditolak')

    const [debt] = await db.select().from(debts).where(eq(debts.id, data.debtId)).limit(1)
    if (!debt) return { success: false, error: 'Data tunggakan tidak ditemukan' }

    // Update debt
    await db.update(debts).set({ status: 'PAID', paidAt: toMySqlDateTime(new Date()) }).where(eq(debts.id, data.debtId))

    // Update original transaction
    await db
      .update(transactions)
      .set({ paymentStatus: 'PAID', note: sql`CONCAT(COALESCE(note, ''), ' [LUNAS TANGGAL ${sql.raw(format(new Date(), 'yyyy-MM-dd HH:mm'))}]')` })
      .where(eq(transactions.id, debt.transactionId))

    await logAudit({
      userId: session.userId,
      action: 'PAY_DEBT',
      entity: 'DEBT',
      entityId: data.debtId,
      detail: `Tunggakan Rp ${debt.amountDue} ditandai lunas oleh ${session.name}`,
    })

    return { success: true, message: 'Tunggakan berhasil ditandai LUNAS!' }
  })

export const getSiteSettingsAdminFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

  const [settings] = await db.select().from(siteSettings).limit(1)
  const allPackages = await db.select().from(membershipPackages).orderBy(membershipPackages.price)
  const allProducts = await db.select().from(products).orderBy(products.category)
  const allGuides = await db.select().from(equipmentGuides).orderBy(equipmentGuides.toolName)
  const staffUsers = await db.select({ id: users.id, name: users.name, phone: users.phone, role: users.role }).from(users).where(eq(users.role, 'STAFF'))
  const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt))
  const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50)

  return {
    settings,
    packages: allPackages,
    products: allProducts,
    guides: allGuides,
    staff: staffUsers,
    leads: allLeads,
    auditLogs: logs,
  }
})

export const updateSiteSettingsAdminFn = createServerFn({ method: 'POST' })
  .validator((data: {
    gymName: string
    tagline: string
    description: string
    address: string
    businessHours: string
    whatsappNumber: string
    mapUrl: string
    rulesText: string
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.update(siteSettings).set({ ...data }).where(eq(siteSettings.id, 1))

    await logAudit({
      userId: session.userId,
      action: 'UPDATE_SETTINGS',
      entity: 'SITE_SETTINGS',
      detail: 'Admin memperbarui pengaturan konten dan info website publik',
    })

    return { success: true, message: 'Pengaturan website berhasil diperbarui!' }
  })

export const toggleLeadStatusFn = createServerFn({ method: 'POST' })
  .validator((data: { leadId: number; status: 'BARU' | 'DIHUBUNGI' }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) throw new Error('Akses ditolak')

    await db.update(leads).set({ status: data.status }).where(eq(leads.id, data.leadId))
    return { success: true }
  })

// PACKAGE CRUD
export const createPackageAdminFn = createServerFn({ method: 'POST' })
  .validator((data: { name: string; durationDays: number; price: number; description?: string }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.insert(membershipPackages).values({
      name: data.name.trim(),
      durationDays: data.durationDays,
      price: data.price,
      description: data.description?.trim() || null,
      isActive: true,
    })

    await logAudit({
      userId: session.userId,
      action: 'CREATE_PACKAGE',
      entity: 'PACKAGE',
      detail: `Tambah paket ${data.name} (Rp ${data.price})`,
    })

    return { success: true, message: 'Paket keanggotaan berhasil ditambahkan!' }
  })

// PRODUCT CRUD
export const createProductAdminFn = createServerFn({ method: 'POST' })
  .validator((data: { name: string; category: string; price: number; stock?: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.insert(products).values({
      name: data.name.trim(),
      category: data.category.trim().toUpperCase(),
      price: data.price,
      stock: data.stock || 100,
      isActive: true,
    })

    await logAudit({
      userId: session.userId,
      action: 'CREATE_PRODUCT',
      entity: 'PRODUCT',
      detail: `Tambah produk ${data.name} (Rp ${data.price})`,
    })

    return { success: true, message: 'Produk/layanan kasir berhasil ditambahkan!' }
  })

// EQUIPMENT GUIDE CRUD (PRD Section 5.5)
export const createEquipmentGuideAdminFn = createServerFn({ method: 'POST' })
  .validator((data: {
    toolName: string
    category?: string
    instructions: string
    imageUrl?: string
    videoUrl?: string
    targetMuscles?: string
  }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.insert(equipmentGuides).values({
      toolName: data.toolName.trim(),
      category: data.category?.trim() || 'Umum',
      instructions: data.instructions.trim(),
      imageUrl: data.imageUrl?.trim() || null,
      videoUrl: data.videoUrl?.trim() || null,
      targetMuscles: data.targetMuscles?.trim() || null,
    })

    await logAudit({
      userId: session.userId,
      action: 'CREATE_GUIDE',
      entity: 'EQUIPMENT_GUIDE',
      detail: `Tambah panduan alat: ${data.toolName}`,
    })

    return { success: true, message: 'Panduan alat baru berhasil ditambahkan!' }
  })

export const deleteEquipmentGuideAdminFn = createServerFn({ method: 'POST' })
  .validator((data: { guideId: number }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    await db.delete(equipmentGuides).where(eq(equipmentGuides.id, data.guideId))

    await logAudit({
      userId: session.userId,
      action: 'DELETE_GUIDE',
      entity: 'EQUIPMENT_GUIDE',
      entityId: data.guideId,
      detail: `Hapus panduan alat ID ${data.guideId}`,
    })

    return { success: true, message: 'Panduan alat berhasil dihapus!' }
  })

// STAFF ACCOUNT CREATION
export const createStaffAccountAdminFn = createServerFn({ method: 'POST' })
  .validator((data: { name: string; phone: string; password?: string }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser()
    if (!session || session.role !== 'ADMIN') throw new Error('Akses ditolak')

    const existing = await db.select().from(users).where(eq(users.phone, data.phone.trim())).limit(1)
    if (existing.length > 0) {
      return { success: false, error: 'Nomor HP sudah terdaftar!' }
    }

    const passwordHash = await bcrypt.hash(data.password?.trim() || 'staff123', 10)
    await db.insert(users).values({
      name: data.name.trim(),
      phone: data.phone.trim(),
      passwordHash,
      role: 'STAFF',
    })

    await logAudit({
      userId: session.userId,
      action: 'CREATE_STAFF',
      entity: 'USER',
      detail: `Tambah akun staf: ${data.name} (${data.phone})`,
    })

    return { success: true, message: `Akun staf ${data.name} berhasil dibuat! Password default: ${data.password || 'staff123'}` }
  })
