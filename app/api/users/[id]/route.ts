import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentUser()
  if (!session?.profile || session.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
  }

  const { username, role } = await request.json()
  if (!username || !role) {
    return NextResponse.json({ error: 'Username dan role wajib diisi' }, { status: 400 })
  }

  const { id } = await params
  await db.query('UPDATE profiles SET username = ?, role = ?, updated_at = NOW() WHERE user_id = ?', [username, role === 'admin' ? 'admin' : 'user', id])
  return NextResponse.json({ success: true })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentUser()
  if (!session?.profile || session.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
  }

  const { id } = await params
  await db.query('DELETE FROM users WHERE id = ?', [id])
  return NextResponse.json({ success: true })
}
