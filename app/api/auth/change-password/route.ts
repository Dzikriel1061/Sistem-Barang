import { NextResponse } from 'next/server'
import { getCurrentUser, verifyPassword, hashPassword } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  const { currentPassword, newPassword } = await request.json()

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Password saat ini dan password baru wajib diisi' }, { status: 400 })
  }

  const session = await getCurrentUser()
  if (!session?.user) {
    return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 })
  }

  const user = await db.query<{ password_hash: string }[]>('SELECT password_hash FROM users WHERE id = ?', [session.user.id])
  const passwordHash = user[0]?.password_hash
  if (!passwordHash) {
    return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 })
  }

  const valid = await verifyPassword(currentPassword, passwordHash)
  if (!valid) {
    return NextResponse.json({ error: 'Password saat ini salah' }, { status: 401 })
  }

  const hashed = await hashPassword(newPassword)
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashed, session.user.id])

  return NextResponse.json({ success: true })
}
