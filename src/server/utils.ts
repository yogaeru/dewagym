import { db, auditLogs } from '~/db'
import { startOfDay, differenceInCalendarDays, format } from 'date-fns'

export type MembershipStatus = 'ACTIVE' | 'EXPIRING' | 'EXPIRED' | 'NONE'

export function toMySqlDateTime(value: Date): string {
  return format(value, 'yyyy-MM-dd HH:mm:ss')
}

export function normalizeDateValue(value: string | Date | null | undefined): string | null {
  if (value == null) return null
  if (typeof value === 'string') return value

  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getMembershipStatus(endDateValue?: string | Date | null): {
  status: MembershipStatus
  daysRemaining: number
  badgeColor: string
  label: string
} {
  const endDateStr = normalizeDateValue(endDateValue)
  if (!endDateStr) {
    return {
      status: 'NONE',
      daysRemaining: 0,
      badgeColor: 'bg-slate-700 text-slate-300 border-slate-600',
      label: 'Belum Ada Paket',
    }
  }

  const today = startOfDay(new Date())
  const endDate = startOfDay(new Date(endDateStr))
  const daysRemaining = differenceInCalendarDays(endDate, today)

  if (daysRemaining < 0) {
    return {
      status: 'EXPIRED',
      daysRemaining,
      badgeColor: 'bg-red-500/20 text-red-400 border-red-500/40',
      label: 'Kedaluwarsa',
    }
  }

  if (daysRemaining <= 7) {
    return {
      status: 'EXPIRING',
      daysRemaining,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
      label: `Hampir Habis (${daysRemaining} hari)`,
    }
  }

  return {
    status: 'ACTIVE',
    daysRemaining,
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    label: `Aktif (${daysRemaining} hari lagi)`,
  }
}

export async function logAudit(params: {
  userId?: number | null
  action: string
  entity: string
  entityId?: number | null
  detail?: string | null
}) {
  try {
    await db.insert(auditLogs).values({
      userId: params.userId || null,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId || null,
      detail: params.detail || null,
    })
  } catch (err) {
    console.error('Failed to write audit log:', err)
  }
}

export function getCurrentDayName(): string {
  // Returns uppercase day name: 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
  return days[new Date().getDay()]
}
