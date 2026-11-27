import { SignJWT, jwtVerify } from 'jose'
import { getCookie, setCookie, deleteCookie } from '@tanstack/react-start/server'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dewagym_jwt_secret_secure_key_2026_fitness_gym_system'
)

export interface AuthUser {
  userId: number
  name: string
  phone: string
  role: 'ADMIN' | 'STAFF' | 'MEMBER'
}

export async function signAuthToken(user: AuthUser): Promise<string> {
  return await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET)
}

export async function verifyAuthToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return {
      userId: Number(payload.userId),
      name: String(payload.name),
      phone: String(payload.phone),
      role: payload.role as 'ADMIN' | 'STAFF' | 'MEMBER',
    }
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieToken = getCookie('dewagym_auth')
    if (!cookieToken) return null
    return await verifyAuthToken(cookieToken)
  } catch {
    return null
  }
}

export function saveSessionCookie(token: string) {
  setCookie('dewagym_auth', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax',
  })
}

export function removeSessionCookie() {
  deleteCookie('dewagym_auth', {
    path: '/',
  })
}
