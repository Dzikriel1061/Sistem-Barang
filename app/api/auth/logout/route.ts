import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import { clearSessionCookie, SESSION_COOKIE_NAME } from '@/lib/auth'

export async function POST(request: Request): Promise<NextResponse> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (token) {
    await db.query('DELETE FROM sessions WHERE token = ?', [token])
  }

  const response = NextResponse.json({ success: true })
  clearSessionCookie(response)
  return response
}
