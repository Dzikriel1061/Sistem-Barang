import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { db, queryOne } from '@/lib/db'

export const SESSION_COOKIE_NAME = 'session_token'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 hari

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export function createToken() {
  return randomBytes(32).toString('hex')
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
  })
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
  })
}

export async function createSession(userId: string) {
  const token = createToken()
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)

  await db.query(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)',
    [token, userId, expiresAt],
  )

  return token
}

export async function getSession(token: string | undefined) {
  if (!token) return null

  const row = await queryOne<{
    token: string
    user_id: string
    email: string
    profile_id: string | null
    username: string | null
    role: 'admin' | 'user' | null
    created_at: Date
    updated_at: Date
  }>(
    `SELECT s.token, u.id AS user_id, u.email, p.id AS profile_id, p.username, p.role,
      p.created_at, p.updated_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      LEFT JOIN profiles p ON p.user_id = u.id
      WHERE s.token = ? AND s.expires_at > NOW()`,
    [token],
  )

  if (!row) return null

  return {
    user: {
      id: row.user_id,
      email: row.email,
    },
    profile: row.profile_id
      ? {
          id: row.profile_id,
          username: row.username,
          role: row.role as 'admin' | 'user',
          created_at: row.created_at.toISOString(),
          updated_at: row.updated_at.toISOString(),
        }
      : null,
  }
}

export async function getCurrentUser() {
  const cookieHeader = (await headers()).get('cookie')
  const token = cookieHeader
    ? Object.fromEntries(
        cookieHeader.split(';').map((cookie) => {
          const [name, ...value] = cookie.split('=')
          return [name.trim(), decodeURIComponent(value.join('=').trim())]
        }),
      )[SESSION_COOKIE_NAME]
    : undefined
  return getSession(token)
}

export async function getUserByEmail(email: string) {
  return queryOne<{ id: string; password_hash: string }>(
    'SELECT id, password_hash FROM users WHERE email = ?',
    [email],
  )
}

export async function createUser(email: string, passwordHash: string, username: string | null, role: 'admin' | 'user') {
  const userId = randomBytes(16).toString('hex')

  await db.query(
    'INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)',
    [userId, email, passwordHash],
  )

  const profileId = randomBytes(16).toString('hex')
  await db.query(
    'INSERT INTO profiles (id, user_id, username, role) VALUES (?, ?, ?, ?)',
    [profileId, userId, username, role],
  )

  return userId
}

export async function getProfileByUserId(userId: string) {
  return queryOne<{ id: string; username: string | null; role: 'admin' | 'user'; created_at: Date; updated_at: Date }>(
    'SELECT id, username, role, created_at, updated_at FROM profiles WHERE user_id = ?',
    [userId],
  )
}
