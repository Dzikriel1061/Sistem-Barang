import { NextResponse } from 'next/server'
import {
  getUserByEmail,
  verifyPassword,
  createSession,
  setSessionCookie,
} from '@/lib/auth'

export async function POST(request: Request) {
  const body = await request.json()
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email dan password wajib diisi' },
      { status: 400 }
    )
  }

  const user = await getUserByEmail(email.toLowerCase())

  if (!user) {
    return NextResponse.json(
      { error: 'Email atau password salah' },
      { status: 401 }
    )
  }

  const valid = await verifyPassword(password, user.password_hash)

  if (!valid) {
    return NextResponse.json(
      { error: 'Email atau password salah' },
      { status: 401 }
    )
  }

  const token = await createSession(user.id)

  const response = NextResponse.json({
    success: true,
    message: 'Login berhasil',
    redirectTo: '/dashboard',
  })

  setSessionCookie(response, token)

  return response
}