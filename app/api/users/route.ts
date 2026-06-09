import { NextResponse } from 'next/server'
import { getCurrentUser, createUser, hashPassword } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  const session = await getCurrentUser()
  if (!session?.profile || session.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
  }

  const [users] = await db.query<{
    id: string
    email: string
    username: string | null
    role: 'admin' | 'user'
    created_at: Date
    updated_at: Date
  }[]>(
    `SELECT u.id, u.email, p.username, p.role, p.created_at, p.updated_at
      FROM users u
      LEFT JOIN profiles p ON p.user_id = u.id
      ORDER BY p.created_at DESC`,
  )

  return NextResponse.json({ users })
}

export async function POST(request: Request) {
  const session = await getCurrentUser()
  if (!session?.profile || session.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
  }

  const { email, password, username, role } = await request.json()
  if (!email || !password || !username || !role) {
    return NextResponse.json({ error: 'Email, password, username, dan role wajib diisi' }, { status: 400 })
  }

  const [existing] = await db.query<{ count: number }[]>('SELECT COUNT(*) AS count FROM users WHERE email = ?', [email.toLowerCase()])
  if (Number(existing[0]?.count ?? 0) > 0) {
    return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 })
  }

  const passwordHash = await hashPassword(password)
  await createUser(email.toLowerCase(), passwordHash, username, role === 'admin' ? 'admin' : 'user')
  return NextResponse.json({ success: true })
}
