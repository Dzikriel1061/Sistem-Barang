import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'

export async function GET() {
  const [rows] = await db.query<{
    id: string
    item_id: string
    type: 'in' | 'out'
    quantity: number
    notes: string | null
    reference_number: string | null
    created_at: Date
    item_name: string
    item_sku: string
    item_unit: string
  }[]>(
    `SELECT t.id, t.item_id, t.type, t.quantity, t.notes, t.reference_number, t.created_at,
      i.name AS item_name, i.sku AS item_sku, i.unit AS item_unit
      FROM transactions t
      JOIN items i ON i.id = t.item_id
      ORDER BY t.created_at DESC
      LIMIT 100`,
  )

  const transactions = rows.map((row) => ({
    id: row.id,
    item_id: row.item_id,
    type: row.type,
    quantity: row.quantity,
    notes: row.notes,
    reference_number: row.reference_number,
    created_at: row.created_at.toISOString(),
    items: {
      name: row.item_name,
      sku: row.item_sku,
      unit: row.item_unit,
    },
  }))

  return NextResponse.json({ transactions })
}

export async function POST(request: Request) {
  const session = await getCurrentUser()
  if (!session?.user) {
    return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 })
  }

  const { item_id, type, quantity, notes, reference_number } = await request.json()
  if (!item_id || !type || !quantity) {
    return NextResponse.json({ error: 'Item, tipe, dan jumlah wajib diisi' }, { status: 400 })
  }

  const qty = Number(quantity)
  if (qty <= 0) {
    return NextResponse.json({ error: 'Jumlah harus lebih besar dari 0' }, { status: 400 })
  }

  const connection = await db.getConnection()
  try {
    await connection.beginTransaction()

    const [rows] = await connection.query<{
      id: string
      current_stock: number
      min_stock: number
    }[]>('SELECT id, current_stock, min_stock FROM items WHERE id = ? FOR UPDATE', [item_id])
    const item = rows[0]

    if (!item) {
      await connection.rollback()
      return NextResponse.json({ error: 'Barang tidak ditemukan' }, { status: 404 })
    }

    const newStock = type === 'in' ? item.current_stock + qty : item.current_stock - qty
    if (newStock < 0) {
      await connection.rollback()
      return NextResponse.json({ error: 'Stok tidak mencukupi' }, { status: 400 })
    }

    const transactionId = randomBytes(16).toString('hex')
    await connection.query(
      `INSERT INTO transactions (id, item_id, type, quantity, notes, reference_number)
        VALUES (?, ?, ?, ?, ?, ?)`,
      [transactionId, item_id, type, qty, notes || null, reference_number || null],
    )

    await connection.query('UPDATE items SET current_stock = ?, updated_at = NOW() WHERE id = ?', [newStock, item_id])
    await connection.commit()
    return NextResponse.json({ success: true })
  } catch (error) {
    await connection.rollback()
    console.error(error)
    return NextResponse.json({ error: 'Gagal mencatat transaksi' }, { status: 500 })
  } finally {
    connection.release()
  }
}
