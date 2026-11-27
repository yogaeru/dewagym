import { createServerFn } from '@tanstack/react-start'
import { db, siteSettings, siteMedia, membershipPackages, promos, equipmentGuides, leads } from '~/db'
import { eq, desc, and } from 'drizzle-orm'
import { getCurrentDayName } from './utils'

export const getPublicHomeDataFn = createServerFn({ method: 'GET' }).handler(async () => {
  // 1. Site settings
  const settingsList = await db.select().from(siteSettings).limit(1)
  const settings = settingsList[0] || {
    gymName: 'Dewa Gym',
    tagline: 'Solusi Kebugaran & Keanggotaan Modern',
    description: 'Pusat latihan lengkap dengan instruktur profesional dan alat standar internasional.',
    address: 'Jl. Raya Kebugaran No. 88, Indonesia',
    businessHours: 'Senin - Sabtu: 06.00 - 22.00 | Minggu: 07.00 - 18.00',
    whatsappNumber: '081234567890',
    mapUrl: 'https://maps.google.com',
    rulesText: 'Harap menggunakan pakaian olahraga dan alas kaki bersih.',
  }

  // 2. Active public promos
  const today = new Date().toISOString().split('T')[0]
  const currentDay = getCurrentDayName()

  const allPublicPromos = await db.select().from(promos).where(
    and(eq(promos.status, 'ACTIVE'), eq(promos.isPublic, true))
  )

  const activePublicPromos = allPublicPromos.filter((p) => {
    if (p.status !== 'ACTIVE') return false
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
    return true
  })

  // 3. Packages with discounted price calculation
  const packages = await db.select().from(membershipPackages).where(eq(membershipPackages.isActive, true))
  
  const packagesWithPromo = packages.map((pkg) => {
    let bestDiscount = 0
    let finalPrice = pkg.price
    let appliedPromo: typeof promos.$inferSelect | null = null

    for (const promo of activePublicPromos) {
      if (promo.appliesTo === 'PRODUCT') continue // Only packages or all

      let discount = 0
      if (promo.discountType === 'PERCENT') {
        discount = Math.round((pkg.price * promo.discountValue) / 100)
      } else if (promo.discountType === 'AMOUNT') {
        discount = promo.discountValue
      } else if (promo.discountType === 'FIXED_PRICE') {
        if (pkg.durationDays >= 30 && pkg.price > promo.discountValue) {
          discount = pkg.price - promo.discountValue
        }
      }

      if (discount > bestDiscount) {
        bestDiscount = discount
        finalPrice = Math.max(0, pkg.price - discount)
        appliedPromo = promo
      }
    }

    return {
      ...pkg,
      originalPrice: pkg.price,
      finalPrice,
      discount: bestDiscount,
      hasDiscount: bestDiscount > 0,
      appliedPromoTitle: appliedPromo ? appliedPromo.title : null,
    }
  })

  // 4. Facilities & Media
  const facilities = await db.select().from(siteMedia).orderBy(siteMedia.sortOrder).limit(8)

  // 5. Featured Equipment Guides
  const guides = await db.select().from(equipmentGuides).orderBy(desc(equipmentGuides.createdAt)).limit(4)

  return {
    settings,
    promos: activePublicPromos,
    packages: packagesWithPromo,
    facilities,
    guides,
  }
})

export const getPublicPackagesFn = createServerFn({ method: 'GET' }).handler(async () => {
  const homeData = await getPublicHomeDataFn()
  return {
    packages: homeData.packages,
    promos: homeData.promos,
  }
})

export const getPublicEquipmentFn = createServerFn({ method: 'GET' })
  .validator((d: { category?: string; search?: string } | undefined) => d || {})
  .handler(async ({ data }) => {
    const allGuides = await db.select().from(equipmentGuides).orderBy(equipmentGuides.toolName)
    let filtered = allGuides

    if (data.category && data.category !== 'SEMUA') {
      filtered = filtered.filter((g) => g.category?.toLowerCase() === data.category?.toLowerCase())
    }

    if (data.search && data.search.trim()) {
      const q = data.search.toLowerCase()
      filtered = filtered.filter(
        (g) =>
          g.toolName.toLowerCase().includes(q) ||
          g.instructions.toLowerCase().includes(q) ||
          g.targetMuscles?.toLowerCase().includes(q)
      )
    }

    return filtered
  })

export const submitLeadFn = createServerFn({ method: 'POST' })
  .validator((data: { name: string; phone: string; note?: string }) => data)
  .handler(async ({ data }) => {
    if (!data.name || !data.phone) {
      return { success: false, error: 'Nama dan nomor WhatsApp wajib diisi' }
    }

    await db.insert(leads).values({
      name: data.name.trim(),
      phone: data.phone.trim(),
      note: data.note?.trim() || 'Minat bergabung dari formulir website',
      status: 'BARU',
    })

    return {
      success: true,
      message: 'Terima kasih! Tim Dewa Gym akan segera menghubungi Anda via WhatsApp.',
    }
  })
