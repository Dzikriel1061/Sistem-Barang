'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCcw,
  X,
  Save,
} from 'lucide-react'

type Item = {
  id?: string | number
  sku?: string
  name?: string
  category?: string
  stock?: number
  unit?: string
  price?: number
  min_stock?: number
  description?: string
  created_at?: string
}

type FormData = {
  id?: string | number
  sku: string
  name: string
  category: string
  stock: string
  unit: string
  price: string
  min_stock: string
  description: string
}

const emptyForm: FormData = {
  sku: '',
  name: '',
  category: '',
  stock: '',
  unit: 'pcs',
  price: '',
  min_stock: '',
  description: '',
}

export default function DataBarangPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [perPage, setPerPage] = useState(10)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [saving, setSaving] = useState(false)

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value || 0)
  }

  const getTanggal = (value?: string) => {
    if (!value) return '-'

    return new Date(value).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  const fetchItems = async () => {
    try {
      setLoading(true)

      const res = await fetch('/api/items', {
        cache: 'no-store',
      })

      const data = await res.json()

      if (Array.isArray(data)) {
        setItems(data)
      } else if (Array.isArray(data.items)) {
        setItems(data.items)
      } else if (Array.isArray(data.data)) {
        setItems(data.data)
      } else {
        setItems([])
      }
    } catch (error) {
      console.error('Gagal mengambil data barang:', error)
      alert('Gagal mengambil data barang')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const filteredItems = useMemo(() => {
    const keyword = search.toLowerCase()

    return items.filter((item) => {
      return (
        String(item.sku || '').toLowerCase().includes(keyword) ||
        String(item.name || '').toLowerCase().includes(keyword) ||
        String(item.category || '').toLowerCase().includes(keyword)
      )
    })
  }, [items, search])

  const displayedItems = filteredItems.slice(0, perPage)

  const openAddModal = () => {
    setEditingItem(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEditModal = (item: Item) => {
    setEditingItem(item)

    setForm({
      id: item.id,
      sku: item.sku || '',
      name: item.name || '',
      category: item.category || '',
      stock: String(item.stock ?? ''),
      unit: item.unit || 'pcs',
      price: String(item.price ?? ''),
      min_stock: String(item.min_stock ?? ''),
      description: item.description || '',
    })

    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingItem(null)
    setForm(emptyForm)
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.sku || !form.name || !form.category) {
      alert('SKU, nama barang, dan kategori wajib diisi')
      return
    }

    try {
      setSaving(true)

      const payload = {
        id: form.id,
        sku: form.sku,
        name: form.name,
        category: form.category,
        stock: Number(form.stock || 0),
        unit: form.unit || 'pcs',
        price: Number(form.price || 0),
        min_stock: Number(form.min_stock || 0),
        description: form.description,
      }

      const res = await fetch('/api/items', {
        method: editingItem ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan data')
        return
      }

      alert(editingItem ? 'Data barang berhasil diupdate' : 'Data barang berhasil ditambahkan')

      closeModal()
      fetchItems()
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan saat menyimpan data')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: Item) => {
    const confirmDelete = confirm(`Hapus barang "${item.name}"?`)

    if (!confirmDelete) return

    try {
      const res = await fetch('/api/items', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: item.id,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Gagal menghapus data')
        return
      }

      alert('Data barang berhasil dihapus')
      fetchItems()
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan saat menghapus data')
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] p-6">
      <div className="mb-6 rounded-md border bg-white p-5 shadow-sm">
        <h1 className="text-center text-2xl font-semibold tracking-wide text-gray-700">
          BARANG
        </h1>
      </div>

      <div className="rounded-md border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">
              Data Barang
            </h2>
            <p className="text-sm text-gray-500">
              Kelola data barang inventaris
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchItems}
              className="flex items-center gap-2 rounded bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <RefreshCcw className="size-4" />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="size-4" />
              Tambah Data
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Show</span>

            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              className="rounded border px-2 py-1 outline-none focus:border-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>

            <span>entries</span>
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

        <div className="overflow-x-auto px-5 pb-5">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border bg-gray-100 text-left text-gray-700">
                <th className="border px-3 py-2 text-center">No</th>
                <th className="border px-3 py-2">Kode Barang</th>
                <th className="border px-3 py-2">Nama Barang</th>
                <th className="border px-3 py-2">Jenis Barang</th>
                <th className="border px-3 py-2 text-center">Stok</th>
                <th className="border px-3 py-2 text-center">Satuan</th>
                <th className="border px-3 py-2">Tanggal Masuk</th>
                <th className="border px-3 py-2 text-right">Harga Beli</th>
                <th className="border px-3 py-2 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="border px-3 py-8 text-center text-gray-500">
                    Memuat data barang...
                  </td>
                </tr>
              ) : displayedItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="border px-3 py-8 text-center text-gray-500">
                    Data barang tidak ditemukan.
                  </td>
                </tr>
              ) : (
                displayedItems.map((item, index) => (
                  <tr key={item.id || index} className="border hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center">{index + 1}</td>
                    <td className="border px-3 py-2">{item.sku}</td>
                    <td className="border px-3 py-2">{item.name}</td>
                    <td className="border px-3 py-2">{item.category}</td>
                    <td className="border px-3 py-2 text-center">{item.stock}</td>
                    <td className="border px-3 py-2 text-center">{item.unit || 'pcs'}</td>
                    <td className="border px-3 py-2">{getTanggal(item.created_at)}</td>
                    <td className="border px-3 py-2 text-right">
                      {formatRupiah(Number(item.price || 0))}
                    </td>
                    <td className="border px-3 py-2">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded bg-yellow-400 p-1.5 text-white hover:bg-yellow-500"
                        >
                          <Pencil className="size-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded bg-red-600 p-1.5 text-white hover:bg-red-700"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t px-5 py-4 text-sm text-gray-600 md:flex-row md:items-center md:justify-between">
          <p>
            Showing {displayedItems.length === 0 ? 0 : 1} to {displayedItems.length} of{' '}
            {filteredItems.length} entries
          </p>

          <div className="flex items-center gap-2">
            <button className="rounded border px-3 py-1 hover:bg-gray-100">
              Previous
            </button>
            <button className="rounded bg-blue-600 px-3 py-1 text-white">
              1
            </button>
            <button className="rounded border px-3 py-1 hover:bg-gray-100">
              Next
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-md bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-700">
                {editingItem ? 'Edit Data Barang' : 'Tambah Data Barang'}
              </h2>

              <button
                onClick={closeModal}
                className="rounded p-1 hover:bg-gray-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Kode Barang
                  </label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Contoh: BRG-001"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Nama Barang
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Contoh: Laptop"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Jenis Barang
                  </label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Contoh: Elektronik"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Stok
                  </label>
                  <input
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    type="number"
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Satuan
                  </label>
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="pcs">pcs</option>
                    <option value="unit">unit</option>
                    <option value="box">box</option>
                    <option value="kg">kg</option>
                    <option value="liter">liter</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Harga Beli
                  </label>
                  <input
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    type="number"
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Minimal Stok
                  </label>
                  <input
                    name="min_stock"
                    value={form.min_stock}
                    onChange={handleChange}
                    type="number"
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Keterangan
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className="min-h-24 w-full rounded border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Keterangan barang"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded border px-4 py-2 text-sm font-medium hover:bg-gray-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save className="size-4" />
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}