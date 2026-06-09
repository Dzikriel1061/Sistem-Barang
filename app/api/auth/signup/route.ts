import { NextResponse } from 'next/server'
import { getUserByEmail, hashPassword, createUser, createSession, setSessionCookie } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  const body = await request.json()
  const { email, password, username, role } = body

  if (!email || !password || !username) {
    return NextResponse.json({ error: 'Email, password, dan username wajib diisi' }, { status: 400 })
  }

  const normalizedEmail = email.toLowerCase()
  const existing = await getUserByEmail(normalizedEmail)
  if (existing) {
    return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 })
  }

  const passwordHash = await hashPassword(password)
  const [userCount] = await db.query<{ count: number }[]>('SELECT COUNT(*) AS count FROM users')
  const isFirstUser = Number(userCount[0]?.count ?? 0) === 0
  const assignedRole = isFirstUser ? 'admin' : role === 'admin' ? 'admin' : 'user'

  const userId = await createUser(normalizedEmail, passwordHash, username, assignedRole)
  const token = await createSession(userId)
  const response = NextResponse.json({ success: true })
  setSessionCookie(response, token)
  return response
}
