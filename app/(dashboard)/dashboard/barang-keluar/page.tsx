'use client'

import { useEffect, useMemo, useState } from 'react'
import { Save, Search, RefreshCcw, ArrowUpFromLine } from 'lucide-react'

type Item = {
  id: string
  name: string
  sku: string
  unit: string
  stock: number
}

type Transaction = {
  id: string
  item_id: string
  type: 'in' | 'out'
  quantity: number
  notes: string | null
  reference_number: string | null
  created_at: string
  items: {
    name: string
    sku: string
    unit: string
  }
}

export default function BarangKeluarPage() {
  const [items, setItems] = useState<Item[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [itemId, setItemId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchItems = async () => {
    const res = await fetch('/api/items', { cache: 'no-store' })
    const data = await res.json()
    setItems(data.items || [])
  }

  const fetchTransactions = async () => {
    const res = await fetch('/api/transactions', { cache: 'no-store' })
    const data = await res.json()
    setTransactions(data.transactions || [])
  }

  const refreshData = async () => {
    await fetchItems()
    await fetchTransactions()
  }

  useEffect(() => {
    refreshData()
  }, [])

  const transaksiKeluar = useMemo(() => {
    return transactions
      .filter((trx) => trx.type === 'out')
      .filter((trx) => {
        const keyword = search.toLowerCase()

        return (
          trx.items.name.toLowerCase().includes(keyword) ||
          trx.items.sku.toLowerCase().includes(keyword) ||
          String(trx.reference_number || '').toLowerCase().includes(keyword)
        )
      })
  }, [transactions, search])

  const selectedItem = items.find((item) => item.id === itemId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!itemId || !quantity) {
      alert('Barang dan jumlah keluar wajib diisi')
      return
    }

    if (Number(quantity) <= 0) {
      alert('Jumlah keluar harus lebih dari 0')
      return
    }

    if (selectedItem && Number(quantity) > Number(selectedItem.stock)) {
      alert('Stok tidak mencukupi')
      return
    }

    try {
      setLoading(true)

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          item_id: itemId,
          type: 'out',
          quantity: Number(quantity),
          reference_number: referenceNumber,
          notes,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan barang keluar')
        return
      }

      alert('Barang keluar berhasil disimpan')

      setItemId('')
      setQuantity('')
      setReferenceNumber('')
      setNotes('')

      refreshData()
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan saat menyimpan barang keluar')
    } finally {
      setLoading(false)
    }
  }

  const formatTanggal = (value: string) => {
    return new Date(value).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] p-6">
      <div className="mb-6 rounded-md border bg-white p-5 shadow-sm">
        <h1 className="text-center text-2xl font-semibold tracking-wide text-gray-700">
          BARANG KELUAR
        </h1>
      </div>

      <div className="mb-6 rounded-md border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">
              Form Barang Keluar
            </h2>
            <p className="text-sm text-gray-500">
              Input barang keluar untuk mengurangi stok inventaris
            </p>
          </div>

          <button
            onClick={refreshData}
            className="flex items-center gap-2 rounded bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            <RefreshCcw className="size-4" />
            Refresh
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 p-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Pilih Barang
            </label>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="">-- Pilih Barang --</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} - {item.name} | Stok: {item.stock} {item.unit}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Jumlah Keluar
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="Masukkan jumlah"
            />
            {selectedItem && (
              <p className="mt-1 text-xs text-gray-500">
                Stok tersedia: {selectedItem.stock} {selectedItem.unit}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nomor Referensi
            </label>
            <input
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="Contoh: BK-001"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Keterangan
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="Contoh: Dipakai produksi"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              <Save className="size-4" />
              {loading ? 'Menyimpan...' : 'Simpan Barang Keluar'}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-md border bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">
              Riwayat Barang Keluar
            </h2>
            <p className="text-sm text-gray-500">
              Data transaksi barang keluar terbaru
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto p-5">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border bg-gray-100 text-left text-gray-700">
                <th className="border px-3 py-2 text-center">No</th>
                <th className="border px-3 py-2">Kode Barang</th>
                <th className="border px-3 py-2">Nama Barang</th>
                <th className="border px-3 py-2 text-center">Jumlah</th>
                <th className="border px-3 py-2">Referensi</th>
                <th className="border px-3 py-2">Keterangan</th>
                <th className="border px-3 py-2">Tanggal</th>
              </tr>
            </thead>

            <tbody>
              {transaksiKeluar.length === 0 ? (
                <tr>
                  <td colSpan={7} className="border px-3 py-8 text-center text-gray-500">
                    Belum ada transaksi barang keluar.
                  </td>
                </tr>
              ) : (
                transaksiKeluar.map((trx, index) => (
                  <tr key={trx.id} className="hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center">{index + 1}</td>
                    <td className="border px-3 py-2">{trx.items.sku}</td>
                    <td className="border px-3 py-2">{trx.items.name}</td>
                    <td className="border px-3 py-2 text-center">
                      <span className="inline-flex items-center gap-1 rounded bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                        <ArrowUpFromLine className="size-3" />
                        -{trx.quantity} {trx.items.unit}
                      </span>
                    </td>
                    <td className="border px-3 py-2">{trx.reference_number || '-'}</td>
                    <td className="border px-3 py-2">{trx.notes || '-'}</td>
                    <td className="border px-3 py-2">{formatTanggal(trx.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}