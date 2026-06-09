'use client'

import { useCallback, useState } from 'react'
import useSWR from 'swr'
import type { Item, Transaction } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { DashboardStats } from './dashboard-stats'
import { ItemsTable } from './items-table'
import { TransactionsTable } from './transactions-table'

async function fetchItems(): Promise<Item[]> {
  const response = await fetch('/api/items', {
    cache: 'no-store',
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Gagal memuat barang')
  }

  const items = data.items || []

  return items.map((item: any) => {
    const stock = Number(item.current_stock ?? item.stock ?? item.stok ?? 0)
    const price = Number(item.price ?? item.harga ?? 0)
    const minStock = Number(item.min_stock ?? item.minimum_stock ?? 0)

    return {
      ...item,
      current_stock: Number.isFinite(stock) ? stock : 0,
      stock: Number.isFinite(stock) ? stock : 0,
      price: Number.isFinite(price) ? price : 0,
      min_stock: Number.isFinite(minStock) ? minStock : 0,
    }
  }) as Item[]
}

async function fetchTransactions(): Promise<Transaction[]> {
  const response = await fetch('/api/transactions', {
    cache: 'no-store',
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Gagal memuat transaksi')
  }

  return data.transactions || []
}

export function InventoryDashboard() {
  const [search, setSearch] = useState('')

  const {
    data: items = [],
    error: itemsError,
    isLoading: itemsLoading,
    mutate: mutateItems,
  } = useSWR('items', fetchItems)

  const {
    data: transactions = [],
    error: transactionsError,
    isLoading: transactionsLoading,
    mutate: mutateTransactions,
  } = useSWR('transactions', fetchTransactions)

  const handleRefresh = useCallback(() => {
    mutateItems()
    mutateTransactions()
  }, [mutateItems, mutateTransactions])

  const normalizedSearch = search.toLowerCase()

  const filteredItems = items.filter((item) => {
    const name = item.name?.toLowerCase() ?? ''
    const sku = item.sku?.toLowerCase() ?? ''
    const category = item.category?.toLowerCase() ?? ''

    return (
      name.includes(normalizedSearch) ||
      sku.includes(normalizedSearch) ||
      category.includes(normalizedSearch)
    )
  })

  const isLoading = itemsLoading || transactionsLoading
  const hasError = itemsError || transactionsError

  if (hasError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center p-4 text-center">
        <div className="mb-4 rounded-full bg-destructive/10 p-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-8 text-destructive"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h3 className="text-lg font-semibold">Terjadi Kesalahan</h3>

        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          Gagal memuat data inventaris. Silakan coba lagi.
        </p>

        <Button onClick={handleRefresh}>Coba Lagi</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <DashboardStats items={items} transactions={transactions} />

      <Tabs defaultValue="items" className="w-full">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="items">Daftar Barang</TabsTrigger>
            <TabsTrigger value="transactions">Riwayat Transaksi</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="items" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Daftar Barang</CardTitle>
                  <CardDescription>
                    Informasi barang yang tersedia di inventaris.
                  </CardDescription>
                </div>

                <div className="w-full sm:w-64">
                  <Input
                    placeholder="Cari barang..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner className="size-8" />
                </div>
              ) : (
                <ItemsTable items={filteredItems} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Transaksi</CardTitle>
              <CardDescription>
                Informasi transaksi barang masuk dan barang keluar.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner className="size-8" />
                </div>
              ) : (
                <TransactionsTable transactions={transactions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}