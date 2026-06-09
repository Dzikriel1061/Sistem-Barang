import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'

type ItemRow = RowDataPacket & {
  id: string
  name: string
  sku: string
  description: string | null
  category: string | null
  unit: string
  stock: number
  min_stock: number
  price: number
  created_at: Date
  updated_at: Date
}

export async function GET() {
  try {
    const [items] = await db.query<ItemRow[]>(
      `
      SELECT 
        id,
        name,
        sku,
        description,
        category,
        unit,
        current_stock AS stock,
        min_stock,
        price,
        created_at,
        updated_at
      FROM items
      ORDER BY name ASC
      `
    )

    return NextResponse.json({ items })
  } catch (error) {
    console.error('GET ITEMS ERROR:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data barang' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentUser()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      )
    }

    const body = await request.json()

    const name = body.name
    const sku = body.sku
    const description = body.description || null
    const category = body.category || null
    const unit = body.unit || 'pcs'
    const stock = Number(body.stock ?? body.current_stock ?? 0)
    const min_stock = Number(body.min_stock ?? 0)
    const price = Number(body.price ?? 0)

    if (!name || !sku || !unit) {
      return NextResponse.json(
        { error: 'Nama barang, kode barang, dan satuan wajib diisi' },
        { status: 400 }
      )
    }

    const itemId = randomBytes(16).toString('hex')

    await db.query<ResultSetHeader>(
      `
      INSERT INTO items 
        (id, name, sku, description, category, unit, current_stock, min_stock, price)
      VALUES 
        (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        itemId,
        name,
        sku,
        description,
        category,
        unit,
        stock,
        min_stock,
        price,
      ]
    )

    return NextResponse.json({
      success: true,
      message: 'Data barang berhasil ditambahkan',
    })
  } catch (error: any) {
    console.error('POST ITEMS ERROR:', error)

    if (error?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Kode barang / SKU sudah digunakan' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Gagal menambahkan data barang' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getCurrentUser()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      )
    }

    const body = await request.json()

    const id = body.id
    const name = body.name
    const sku = body.sku
    const description = body.description || null
    const category = body.category || null
    const unit = body.unit || 'pcs'
    const stock = Number(body.stock ?? body.current_stock ?? 0)
    const min_stock = Number(body.min_stock ?? 0)
    const price = Number(body.price ?? 0)

    if (!id) {
      return NextResponse.json(
        { error: 'ID barang wajib dikirim' },
        { status: 400 }
      )
    }

    if (!name || !sku || !unit) {
      return NextResponse.json(
        { error: 'Nama barang, kode barang, dan satuan wajib diisi' },
        { status: 400 }
      )
    }

    const [result] = await db.query<ResultSetHeader>(
      `
      UPDATE items
      SET
        name = ?,
        sku = ?,
        description = ?,
        category = ?,
        unit = ?,
        current_stock = ?,
        min_stock = ?,
        price = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
      `,
      [
        name,
        sku,
        description,
        category,
        unit,
        stock,
        min_stock,
        price,
        id,
      ]
    )

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Data barang tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Data barang berhasil diupdate',
    })
  } catch (error: any) {
    console.error('PUT ITEMS ERROR:', error)

    if (error?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Kode barang / SKU sudah digunakan' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Gagal mengupdate data barang' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getCurrentUser()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const id = body.id

    if (!id) {
      return NextResponse.json(
        { error: 'ID barang wajib dikirim' },
        { status: 400 }
      )
    }

    const [result] = await db.query<ResultSetHeader>(
      'DELETE FROM items WHERE id = ?',
      [id]
    )

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Data barang tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Data barang berhasil dihapus',
    })
  } catch (error: any) {
    console.error('DELETE ITEMS ERROR:', error)

    if (
      error?.code === 'ER_ROW_IS_REFERENCED_2' ||
      error?.code === 'ER_ROW_IS_REFERENCED'
    ) {
      return NextResponse.json(
        {
          error:
            'Barang tidak bisa dihapus karena sudah memiliki riwayat transaksi',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Gagal menghapus data barang' },
      { status: 500 }
    )
  }
}