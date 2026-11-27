import { createServerFn } from '@tanstack/react-start'
import { db, users } from '~/db'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { signAuthToken, getSessionUser, saveSessionCookie, removeSessionCookie, AuthUser } from '~/lib/auth'

export const loginFn = createServerFn({ method: 'POST' })
  .validator((data: { phone: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { phone, password } = data
    if (!phone || !password) {
      return { success: false, error: 'Nomor HP dan password wajib diisi' }
    }

    const cleanPhone = phone.trim()
    const foundUsers = await db.select().from(users).where(eq(users.phone, cleanPhone)).limit(1)
    if (foundUsers.length === 0) {
      return { success: false, error: 'Nomor HP atau password salah' }
    }

    const user = foundUsers[0]
    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return { success: false, error: 'Nomor HP atau password salah' }
    }

    const authUser: AuthUser = {
      userId: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
    }

    const token = await signAuthToken(authUser)
    saveSessionCookie(token)

    return {
      success: true,
      user: authUser,
    }
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  removeSessionCookie()
  return { success: true }
})

export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSessionUser()
  return session
})
