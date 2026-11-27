import { createServerFn } from "@tanstack/react-start";
import {
  db,
  users,
  memberships,
  membershipPackages,
  products,
  checkIns,
  transactions,
  transactionItems,
  promos,
  promoMembers,
  qrSessions,
  siteSettings,
  memberOrders,
  memberOrderItems} from "~/db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getSessionUser } from "~/lib/auth";
import {
  getMembershipStatus,
  getCurrentDayName,
  logAudit,
  normalizeDateValue,
  toMySqlDateTime} from "./utils";
import QRCode from "qrcode";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { startOfDay, endOfDay, format, addDays } from "date-fns";

export const getMemberDashboardFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await getSessionUser();
    if (!session) {
      throw new Error("Akses ditolak: Silakan login terlebih dahulu");
    }

    // 1. Get user details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);
    if (!user) throw new Error("Pengguna tidak ditemukan");

    // 2. Get latest membership
    const memberList = await db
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
      .innerJoin(
        membershipPackages,
        eq(memberships.packageId, membershipPackages.id),
      )
      .where(eq(memberships.userId, user.id))
      .orderBy(desc(memberships.endDate))
      .limit(1);

    const currentMembership = memberList[0]
      ? {
          ...memberList[0],
          startDate: normalizeDateValue(memberList[0].startDate) || "",
          endDate: normalizeDateValue(memberList[0].endDate) || "",
        }
      : null;
    const statusInfo = getMembershipStatus(currentMembership?.endDate);

    // 3. Generate QR code for digital card
    const qrCardPayload = JSON.stringify({
      type: "DEWAGYM_MEMBER_CARD",
      id: user.id,
      phone: user.phone,
      name: user.name,
    });
    const qrCodeDataUrl = await QRCode.toDataURL(qrCardPayload, {
      width: 280,
      margin: 2,
      color: {
        dark: "#f59e0b",
        light: "#0b0f19",
      },
    });

    // 4. Pending Pickup Orders Count
    const pendingOrders = await db
      .select()
      .from(memberOrders)
      .where(
        and(
          eq(memberOrders.userId, user.id),
          eq(memberOrders.pickupStatus, "READY"),
          eq(memberOrders.orderType, "PRODUCT"),
        ),
      );

    // 5. Site Settings
    const [settings] = await db.select().from(siteSettings).limit(1);

    return {
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
      membership: currentMembership,
      statusInfo,
      qrCodeDataUrl,
      pendingPickupCount: pendingOrders.length,
      whatsappNumber: settings?.whatsappNumber || "081234567890",
    };
  },
);

export const getMemberPromosFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    const today = new Date().toISOString().split("T")[0];
    const currentDay = getCurrentDayName();

    // Promos for ALL + Promos specifically targeted to this member
    const allPromos = await db
      .select()
      .from(promos)
      .where(eq(promos.status, "ACTIVE"));
    const myTargetedPromos = await db
      .select({ promoId: promoMembers.promoId })
      .from(promoMembers)
      .where(eq(promoMembers.userId, session.userId));

    const targetedPromoIds = new Set(myTargetedPromos.map((p) => p.promoId));

    const validPromos = allPromos.filter((p) => {
      if (p.startDate && p.startDate > today) return false;
      if (p.endDate && p.endDate < today) return false;
      if (p.daysOfWeek) {
        try {
          const days = JSON.parse(p.daysOfWeek) as string[];
          if (
            Array.isArray(days) &&
            days.length > 0 &&
            !days.includes(currentDay)
          ) {
            return false;
          }
        } catch {}
      }

      if (p.target === "ALL") return true;
      if (p.target === "SELECTED" && targetedPromoIds.has(p.id)) return true;
      return false;
    });

    return validPromos;
  },
);

export const getMemberHistoryFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    // Check-ins
    const visits = await db
      .select()
      .from(checkIns)
      .where(eq(checkIns.userId, session.userId))
      .orderBy(desc(checkIns.checkedInAt))
      .limit(30);

    // Transactions
    const myTransactions = await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, session.userId))
      .orderBy(desc(transactions.createdAt))
      .limit(30);

    return {
      visits,
      transactions: myTransactions,
    };
  },
);

export const scanQRAttendanceFn = createServerFn({ method: "POST" })
  .validator((data: { qrToken: string }) => data)
  .handler(async ({ data }) => {
    const session = await getSessionUser();
    if (!session) {
      return {
        success: false,
        error: "Silakan login terlebih dahulu untuk melakukan absensi",
      };
    }

    const { qrToken } = data;
    if (!qrToken || !qrToken.trim()) {
      return { success: false, error: "Kode QR tidak valid" };
    }

    // 1. Validate active session
    const [activeSession] = await db
      .select()
      .from(qrSessions)
      .where(
        and(
          eq(qrSessions.token, qrToken.trim()),
          eq(qrSessions.isActive, true),
        ),
      )
      .limit(1);

    if (!activeSession) {
      return {
        success: false,
        error:
          "QR Code tidak valid atau sesi absensi telah kedaluwarsa. Silakan scan QR terbaru di meja kasir.",
      };
    }

    const now = new Date();
    if (new Date(activeSession.expiresAt) < now) {
      return {
        success: false,
        error:
          "Kode QR telah usang. Kode baru telah muncul di layar meja kasir, silakan pindai kembali.",
      };
    }

    // 2. Check member keaktifan (end_date)
    const memberList = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, session.userId))
      .orderBy(desc(memberships.endDate))
      .limit(1);

    const membership = memberList[0];
    const status = getMembershipStatus(membership?.endDate);

    if (status.status === "EXPIRED" || status.status === "NONE") {
      return {
        success: false,
        isExpired: true,
        error:
          "Keanggotaan Anda telah kedaluwarsa. Silakan lakukan perpanjangan langganan di portal member atau hubungi staf kasir.",
      };
    }

    // 3. Check if already checked in today
    const startOfToday = startOfDay(now);
    const endOfToday = endOfDay(now);

    const todayCheckins = await db
      .select()
      .from(checkIns)
      .where(
        and(
          eq(checkIns.userId, session.userId),
          gte(checkIns.checkedInAt, toMySqlDateTime(startOfToday)),
          lte(checkIns.checkedInAt, toMySqlDateTime(endOfToday)),
        ),
      )
      .limit(1);

    if (todayCheckins.length > 0) {
      const existingTime = format(
        new Date(todayCheckins[0].checkedInAt),
        "HH:mm",
      );
      return {
        success: true,
        alreadyCheckedIn: true,
        message: `Anda sudah tercatat hadir hari ini pada pukul ${existingTime} WIB. Selamat berlatih!`,
      };
    }

    // 4. Record new check-in
    await db.insert(checkIns).values({
      userId: session.userId,
      method: "QR",
      sessionId: activeSession.id,
    });

    return {
      success: true,
      message: `Absensi Berhasil! Selamat berlatih di Dewa Gym, ${session.name}. Tetap semangat!`,
    };
  });

// ==============================================================================
// FITUR REVISI 1: MEMBER LANGGANAN MANDIRI SECARA ONLINE
// ==============================================================================
export const getAvailablePackagesForMemberFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await getSessionUser();
  if (!session) throw new Error("Akses ditolak");

  const pkgs = await db
    .select()
    .from(membershipPackages)
    .where(eq(membershipPackages.isActive, true));
  const today = new Date().toISOString().split("T")[0];
  const currentDay = getCurrentDayName();

  // Get active promos for packages
  const activePromos = await db
    .select()
    .from(promos)
    .where(eq(promos.status, "ACTIVE"));
  const myTargeted = await db
    .select()
    .from(promoMembers)
    .where(eq(promoMembers.userId, session.userId));
  const targetedIds = new Set(myTargeted.map((t) => t.promoId));

  const validPromos = activePromos.filter((p) => {
    if (p.appliesTo === "PRODUCT") return false;
    if (p.startDate && p.startDate > today) return false;
    if (p.endDate && p.endDate < today) return false;
    if (p.daysOfWeek) {
      try {
        const days = JSON.parse(p.daysOfWeek) as string[];
        if (
          Array.isArray(days) &&
          days.length > 0 &&
          !days.includes(currentDay)
        )
          return false;
      } catch {}
    }
    if (p.target === "ALL") return true;
    if (p.target === "SELECTED" && targetedIds.has(p.id)) return true;
    return false;
  });

  const packagesWithDiscounts = pkgs.map((pkg) => {
    let maxDisc = 0;
    let appliedPromoTitle = "";

    for (const p of validPromos) {
      let disc = 0;
      if (p.discountType === "PERCENT") {
        disc = Math.round((pkg.price * p.discountValue) / 100);
      } else if (p.discountType === "AMOUNT") {
        disc = p.discountValue;
      } else if (p.discountType === "FIXED_PRICE") {
        if (pkg.durationDays >= 30 && pkg.price > p.discountValue) {
          disc = pkg.price - p.discountValue;
        }
      }

      if (disc > maxDisc) {
        maxDisc = disc;
        appliedPromoTitle = p.title;
      }
    }

    const finalPrice = Math.max(0, pkg.price - maxDisc);

    return {
      ...pkg,
      originalPrice: pkg.price,
      finalPrice,
      discount: maxDisc,
      hasDiscount: maxDisc > 0,
      appliedPromoTitle: maxDisc > 0 ? appliedPromoTitle : null,
    };
  });

  // Get current active membership
  const [currentMem] = await db
    .select({
      id: memberships.id,
      endDate: memberships.endDate,
      packageName: membershipPackages.name,
    })
    .from(memberships)
    .innerJoin(
      membershipPackages,
      eq(memberships.packageId, membershipPackages.id),
    )
    .where(eq(memberships.userId, session.userId))
    .orderBy(desc(memberships.endDate))
    .limit(1);

  const status = getMembershipStatus(currentMem?.endDate);

  return {
    packages: packagesWithDiscounts,
    currentMembership: currentMem || null,
    status,
  };
});

export const memberSelfSubscribeFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      packageId: number;
      paymentMethod: "TRANSFER" | "QRIS" | "CASH";
      note?: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    const [pkg] = await db
      .select()
      .from(membershipPackages)
      .where(
        and(
          eq(membershipPackages.id, data.packageId),
          eq(membershipPackages.isActive, true),
        ),
      )
      .limit(1);

    if (!pkg) return { success: false, error: "Paket tidak ditemukan" };

    // Calculate final price with active promos
    let finalPrice = pkg.price;
    let discountAmount = 0;
    const todayStr = new Date().toISOString().split("T")[0];
    const activePromos = await db
      .select()
      .from(promos)
      .where(eq(promos.status, "ACTIVE"));
    for (const p of activePromos) {
      if (p.appliesTo === "PRODUCT") continue;
      if (p.startDate && p.startDate > todayStr) continue;
      if (p.endDate && p.endDate < todayStr) continue;

      let disc = 0;
      if (p.discountType === "PERCENT") {
        disc = Math.round((pkg.price * p.discountValue) / 100);
      } else if (p.discountType === "AMOUNT") {
        disc = p.discountValue;
      } else if (p.discountType === "FIXED_PRICE" && pkg.durationDays >= 30) {
        if (pkg.price > p.discountValue) disc = pkg.price - p.discountValue;
      }

      if (disc > discountAmount) {
        discountAmount = disc;
        finalPrice = Math.max(0, pkg.price - disc);
      }
    }

    // Determine new start & end date
    // Rule PRD 5.3: Jika perpanjang saat masih aktif, masa baru dihitung dari end_date lama.
    // Jika sudah kedaluwarsa, dihitung dari hari ini.
    const [existingMem] = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, session.userId))
      .orderBy(desc(memberships.endDate))
      .limit(1);

    const today = new Date();
    let newStartDate = today;

    if (existingMem) {
      const existingEnd = new Date(existingMem.endDate);
      if (existingEnd > today) {
        newStartDate = existingEnd;
      }
    }

    const newEndDate = addDays(newStartDate, pkg.durationDays);
    const newStartDateStr = format(newStartDate, "yyyy-MM-dd");
    const newEndDateStr = format(newEndDate, "yyyy-MM-dd");

    // Create Membership Row
    await db.insert(memberships).values({
      userId: session.userId,
      packageId: pkg.id,
      startDate: newStartDateStr,
      endDate: newEndDateStr,
    });

    // Generate Order Code
    const orderCode =
      "SUB-" + crypto.randomBytes(4).toString("hex").toUpperCase();

    // Create Transaction Record
    const isInstantPaid =
      data.paymentMethod === "TRANSFER" || data.paymentMethod === "QRIS";
    const [txResult] = await db.insert(transactions).values({
      userId: session.userId,
      type: "INCOME",
      category: "MEMBERSHIP",
      paymentMethod: data.paymentMethod,
      paymentStatus: isInstantPaid ? "PAID" : "PAID",
      subtotal: pkg.price,
      discountAmount,
      total: finalPrice,
      note: `Langganan Mandiri Member (${orderCode}): ${pkg.name}`,
    });

    const txId = (txResult as any).insertId;

    await db.insert(transactionItems).values({
      transactionId: txId,
      itemType: "PACKAGE",
      itemId: pkg.id,
      itemName: pkg.name,
      qty: 1,
      unitPrice: pkg.price,
      subtotal: pkg.price,
    });

    // Create Member Order
    await db.insert(memberOrders).values({
      userId: session.userId,
      orderCode,
      orderType: "MEMBERSHIP",
      total: finalPrice,
      paymentMethod: data.paymentMethod,
      paymentStatus: "PAID",
      pickupStatus: "PICKED_UP", // Memberships don't need counter pickup
      packageId: pkg.id,
      note: data.note || `Langganan mandiri paket ${pkg.name}`,
    });

    await logAudit({
      userId: session.userId,
      action: "MEMBER_SELF_SUBSCRIBE",
      entity: "MEMBERSHIP",
      detail: `Member ${session.name} berhasil berlangganan mandiri: ${pkg.name} s/d ${newEndDateStr} (Metode: ${data.paymentMethod})`,
    });

    return {
      success: true,
      message: `Selamat! Keanggotaan ${pkg.name} Anda aktif sampai ${newEndDateStr}.`,
      orderCode,
      newEndDate: newEndDateStr,
    };
  });

// ==============================================================================
// FITUR REVISI 2: CEK BENEFIT MEMBER
// ==============================================================================
export const getMemberBenefitsFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    const [currentMem] = await db
      .select({
        id: memberships.id,
        endDate: memberships.endDate,
        startDate: memberships.startDate,
        packageName: membershipPackages.name,
        durationDays: membershipPackages.durationDays,
        price: membershipPackages.price,
      })
      .from(memberships)
      .innerJoin(
        membershipPackages,
        eq(memberships.packageId, membershipPackages.id),
      )
      .where(eq(memberships.userId, session.userId))
      .orderBy(desc(memberships.endDate))
      .limit(1);

    const status = getMembershipStatus(currentMem?.endDate);

    // Full Tier Perk Definitions
    const perks = [
      {
        title: "Akses Penuh Seluruh Alat Beban & Mesin",
        desc: "Dumbbell 2kg - 40kg, power rack, smith machine, plate loaded machines, cable crossover, dan bench press.",
        includedIn: ["Harian", "Bulanan", "3 Bulan", "1 Tahun"],
        icon: "Dumbbell",
        category: "Fasilitas",
      },
      {
        title: "Zona Kardio Tanpa Batas",
        desc: "Treadmill komersial berincline, sepeda statis, dan elliptical trainer.",
        includedIn: ["Harian", "Bulanan", "3 Bulan", "1 Tahun"],
        icon: "Heart",
        category: "Fasilitas",
      },
      {
        title: "Kartu Anggota Digital & Scan QR Mandiri",
        desc: "Check-in cepat tanpa kartu fisik, cukup scan QR code dinamis di meja kasir menggunakan HP.",
        includedIn: ["Bulanan", "3 Bulan", "1 Tahun"],
        icon: "QrCode",
        category: "Teknologi",
      },
      {
        title: "Water Station / Air Isi Ulang Gratis",
        desc: "Fasilitas air minum isi ulang sepuasnya selama berolahraga di gym.",
        includedIn: ["Harian", "Bulanan", "3 Bulan", "1 Tahun"],
        icon: "Droplet",
        category: "Fasilitas",
      },
      {
        title: "Akses Katalog & Video Panduan Alat Gym",
        desc: "Tutorial teknik repetisi yang benar dan target otot langsung dari portal member.",
        includedIn: ["Harian", "Bulanan", "3 Bulan", "1 Tahun"],
        icon: "BookOpen",
        category: "Edukasi",
      },
      {
        title: "Hak Promo & Diskon Hari Besar",
        desc: "Berhak mendapatkan potongan harga spesial pada hari besar nasional (17 Agustus, Sumpah Pemuda) dan Selasa Hemat 10%.",
        includedIn: ["Bulanan", "3 Bulan", "1 Tahun"],
        icon: "Tag",
        category: "Promo",
      },
      {
        title: "Beli Layanan Online & Ambil di Kasir",
        desc: "Pesan suplemen whey protein, creatine, minuman dingin, dan sewa loker langsung dari portal.",
        includedIn: ["Bulanan", "3 Bulan", "1 Tahun"],
        icon: "ShoppingBag",
        category: "Layanan",
      },
      {
        title: "Prioritas Antrian & Gratis 1x Sewa Loker Pribadi",
        desc: "Benefit khusus paket jangka menengah untuk kenyamanan penyimpanan barang bawaan.",
        includedIn: ["3 Bulan", "1 Tahun"],
        icon: "Lock",
        category: "VIP",
      },
      {
        title: "Cuti Latihan (Freeze Membership)",
        desc: "Kemudahan membekukan masa aktif keanggotaan saat sakit atau bepergian (3 Bulan: 7 hari | 1 Tahun: 30 hari).",
        includedIn: ["3 Bulan", "1 Tahun"],
        icon: "PauseCircle",
        category: "Fleksibilitas",
      },
      {
        title: "Diskon Spesial 15% Suplemen & Free Merchandise",
        desc: "Diskon pembelian protein shake dan suplemen di kasir serta gratis handuk microfiber Dewa Gym.",
        includedIn: ["1 Tahun"],
        icon: "Award",
        category: "VIP Komplit",
      },
    ];

    const currentPackageName = currentMem?.packageName || "Non-Member";

    const activePerks = perks.filter((p) =>
      p.includedIn.some((name) =>
        currentPackageName.toLowerCase().includes(name.toLowerCase()),
      ),
    );

    const lockedPerks = perks.filter(
      (p) =>
        !p.includedIn.some((name) =>
          currentPackageName.toLowerCase().includes(name.toLowerCase()),
        ),
    );

    return {
      currentMembership: currentMem || null,
      status,
      activePerks,
      lockedPerks,
      allPerks: perks,
    };
  },
);

// ==============================================================================
// FITUR REVISI 4: MEMBER BELI LAYANAN LAINNYA & DIAMBIL DI KASIR
// ==============================================================================
export const getMemberStoreCatalogFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await getSessionUser();
  if (!session) throw new Error("Akses ditolak");

  const prods = await db
    .select()
    .from(products)
    .where(eq(products.isActive, true));
  return prods;
});

export const getMemberPickupOrdersFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await getSessionUser();
  if (!session) throw new Error("Akses ditolak");

  const orders = await db
    .select()
    .from(memberOrders)
    .where(
      and(
        eq(memberOrders.userId, session.userId),
        eq(memberOrders.orderType, "PRODUCT"),
      ),
    )
    .orderBy(desc(memberOrders.createdAt));

  const enriched = await Promise.all(
    orders.map(async (ord) => {
      const items = await db
        .select()
        .from(memberOrderItems)
        .where(eq(memberOrderItems.orderId, ord.id));

      // Generate QR Data URL for pickup verification code
      const qrDataUrl = await QRCode.toDataURL(ord.orderCode, {
        width: 180,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      });

      return {
        ...ord,
        items,
        qrDataUrl,
      };
    }),
  );

  return enriched;
});

export const createMemberPickupOrderFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      paymentMethod: "CASH" | "TRANSFER" | "QRIS";
      note?: string;
      items: Array<{
        productId: number;
        productName: string;
        unitPrice: number;
        qty: number;
      }>;
    }) => data,
  )
  .handler(async ({ data }) => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    if (!data.items || data.items.length === 0) {
      return {
        success: false,
        error: "Pilih minimal 1 item layanan atau produk",
      };
    }

    const total = data.items.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0,
    );
    // Generate simple 4-digit unique pickup code: e.g. PKP-7482
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderCode = `PKP-${randomDigits}`;

    const isPaidOnline =
      data.paymentMethod === "TRANSFER" || data.paymentMethod === "QRIS";

    // 1. Insert Member Order
    const [orderResult] = await db.insert(memberOrders).values({
      userId: session.userId,
      orderCode,
      orderType: "PRODUCT",
      total,
      paymentMethod: data.paymentMethod,
      paymentStatus: isPaidOnline ? "PAID" : "PENDING",
      pickupStatus: "READY",
      note: data.note || "Pesanan online member untuk diambil di meja kasir",
    });

    const orderId = (orderResult as any).insertId;

    // 2. Insert Order Items
    for (const item of data.items) {
      await db.insert(memberOrderItems).values({
        orderId,
        productId: item.productId,
        productName: item.productName,
        unitPrice: item.unitPrice,
        qty: item.qty,
        subtotal: item.unitPrice * item.qty,
      });
    }

    // 3. Insert Transaction
    await db.insert(transactions).values({
      userId: session.userId,
      type: "INCOME",
      category: "PRODUK",
      paymentMethod: data.paymentMethod,
      paymentStatus: isPaidOnline ? "PAID" : "DEBT",
      subtotal: total,
      discountAmount: 0,
      total,
      note: `Pesanan Member (${orderCode}) Siap Diambil di Kasir`,
    });

    await logAudit({
      userId: session.userId,
      action: "MEMBER_CREATE_ORDER",
      entity: "MEMBER_ORDER",
      entityId: orderId,
      detail: `Member ${session.name} memesan ${data.items.length} item (${orderCode}) Total Rp ${total}. Siap diambil di kasir.`,
    });

    return {
      success: true,
      orderCode,
      total,
      message: `Pesanan berhasil dibuat dengan Kode Pengambilan: ${orderCode}. Tunjukkan kode ini ke staf kasir!`,
    };
  });

export const updateMemberPasswordFn = createServerFn({ method: "POST" })
  .validator(
    (data: { oldPassword?: string; newPassword: string; phone?: string }) =>
      data,
  )
  .handler(async ({ data }) => {
    const session = await getSessionUser();
    if (!session) throw new Error("Akses ditolak");

    if (!data.newPassword || data.newPassword.length < 6) {
      return { success: false, error: "Password baru minimal 6 karakter" };
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);
    if (!user) throw new Error("Pengguna tidak ditemukan");

    if (data.oldPassword) {
      const match = await bcrypt.compare(data.oldPassword, user.passwordHash);
      if (!match) {
        return { success: false, error: "Password lama tidak sesuai" };
      }
    }

    const newHash = await bcrypt.hash(data.newPassword, 10);
    await db
      .update(users)
      .set({ passwordHash: newHash })
      .where(eq(users.id, session.userId));

    return { success: true, message: "Password berhasil diperbarui!" };
  });
