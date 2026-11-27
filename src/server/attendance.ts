import { createServerFn } from "@tanstack/react-start";
import {
  db,
  qrSessions,
  checkIns,
  users,
  memberships,
  membershipPackages,
} from "~/db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getSessionUser } from "~/lib/auth";
import QRCode from "qrcode";
import crypto from "crypto";
import { addSeconds, startOfDay, endOfDay, format } from "date-fns";
import { toMySqlDateTime } from "./utils";

export const getLiveAttendanceSessionFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await getSessionUser();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    throw new Error("Akses ditolak");
  }

  const now = new Date();

  // 1. Check if there is an active session
  const [activeSession] = await db
    .select()
    .from(qrSessions)
    .where(
      and(
        eq(qrSessions.isActive, true),
        gte(qrSessions.expiresAt, toMySqlDateTime(now)),
      ),
    )
    .orderBy(desc(qrSessions.id))
    .limit(1);

  let currentToken = activeSession?.token || null;
  let expiresAt = activeSession?.expiresAt || null;
  let remainingSeconds = 0;

  if (activeSession) {
    remainingSeconds = Math.max(
      0,
      Math.floor(
        (new Date(activeSession.expiresAt).getTime() - now.getTime()) / 1000,
      ),
    );
  }

  // If active session expired or none, and a session is ongoing, rotate or create new token
  if (!activeSession || remainingSeconds <= 0) {
    // Generate new rotating token (valid for 45 seconds)
    const newToken = "DGW_" + crypto.randomBytes(16).toString("hex");
    const newExpiresAt = addSeconds(now, 45);

    // Deactivate older sessions
    await db
      .update(qrSessions)
      .set({ isActive: false })
      .where(eq(qrSessions.isActive, true));

    // Insert new active token
    await db.insert(qrSessions).values({
      token: newToken,
      startedBy: session.userId,
      startedAt: toMySqlDateTime(now),
      expiresAt: toMySqlDateTime(newExpiresAt),
      isActive: true,
    });

    currentToken = newToken;
    expiresAt = toMySqlDateTime(newExpiresAt);
    remainingSeconds = 45;
  }

  // Generate QR Data URL for display
  const qrDataUrl = await QRCode.toDataURL(currentToken ?? "", {
    width: 320,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });

  // 2. Fetch today's check-ins
  const startToday = startOfDay(now);
  const endToday = endOfDay(now);

  const todayList = await db
    .select({
      id: checkIns.id,
      userId: checkIns.userId,
      userName: users.name,
      userPhone: users.phone,
      checkedInAt: checkIns.checkedInAt,
      method: checkIns.method,
      overrideReason: checkIns.overrideReason,
    })
    .from(checkIns)
    .innerJoin(users, eq(checkIns.userId, users.id))
    .where(
      and(
        gte(checkIns.checkedInAt, toMySqlDateTime(startToday)),
        lte(checkIns.checkedInAt, toMySqlDateTime(endToday)),
      ),
    )
    .orderBy(desc(checkIns.checkedInAt))
    .limit(50);

  // Enrich with package name
  const enrichedList = await Promise.all(
    todayList.map(async (item) => {
      const [mem] = await db
        .select({ packageName: membershipPackages.name })
        .from(memberships)
        .innerJoin(
          membershipPackages,
          eq(memberships.packageId, membershipPackages.id),
        )
        .where(eq(memberships.userId, item.userId))
        .orderBy(desc(memberships.endDate))
        .limit(1);

      return {
        ...item,
        packageName: mem?.packageName || "Member",
        timeFormatted: format(new Date(item.checkedInAt), "HH:mm:ss"),
      };
    }),
  );

  return {
    token: currentToken,
    qrDataUrl,
    remainingSeconds,
    expiresAt,
    totalToday: enrichedList.length,
    attendees: enrichedList,
  };
});

export const stopAttendanceSessionFn = createServerFn({
  method: "POST",
}).handler(async () => {
  const session = await getSessionUser();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    throw new Error("Akses ditolak");
  }

  await db
    .update(qrSessions)
    .set({ isActive: false })
    .where(eq(qrSessions.isActive, true));
  return { success: true, message: "Sesi absensi dihentikan" };
});
