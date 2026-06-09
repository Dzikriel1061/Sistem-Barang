import mysql, { Pool, PoolConnection, RowDataPacket, OkPacket } from 'mysql2/promise'

type GenericQuery = <T = any>(sql: string, values?: any[]) => Promise<[T, any]>

type TypedPoolConnection = Omit<PoolConnection, 'query'> & {
  query: GenericQuery
}

type TypedPool = Omit<Pool, 'query' | 'getConnection'> & {
  query: GenericQuery
  getConnection(): Promise<TypedPoolConnection>
}

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'sistembarang2',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export const db = pool as unknown as TypedPool

export async function query<T = any>(sql: string, values: any[] = []) {
  const [rows] = await db.query<RowDataPacket[] | OkPacket[]>(sql, values)
  return rows as T
}

export async function queryOne<T = any>(sql: string, values: any[] = []) {
  const rows = await query<T[]>(sql, values)
  return rows[0] ?? null
}
