
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

type ProfileRow = {
  id: string
  username: string | null
  role: 'admin' | 'user'
  created_at: Date
  updated_at: Date
}

export async function GET() {
  const session = await getCurrentUser()

  if (!session?.user) {
    return NextResponse.json(
      { error: 'Tidak terautentikasi' },
      { status: 401 }
    )
  }

  const [rows] = await db.query(
    'SELECT id, username, role, created_at, updated_at FROM profiles WHERE user_id = ?',
    [session.user.id]
  )

  const result = rows as ProfileRow[]
  const profile = result[0]

  return NextResponse.json({
    profile: profile
      ? {
          id: profile.id,
          username: profile.username,
          role: profile.role,
          created_at: profile.created_at
            ? new Date(profile.created_at).toISOString()
            : null,
          updated_at: profile.updated_at
            ? new Date(profile.updated_at).toISOString()
            : null,
        }
      : null,
    user: session.user,
  })
}

export async function PATCH(request: Request) {
  const session = await getCurrentUser()

  if (!session?.user) {
    return NextResponse.json(
      { error: 'Tidak terautentikasi' },
      { status: 401 }
    )
  }

  const body = await request.json()
  const username = body.username

  if (!username) {
    return NextResponse.json(
      { error: 'Username wajib diisi' },
      { status: 400 }
    )
  }

  await db.query(
    'UPDATE profiles SET username = ?, updated_at = NOW() WHERE user_id = ?',
    [username, session.user.id]
  )

  return NextResponse.json({ success: true })
}
