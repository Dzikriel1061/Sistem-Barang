'use client'

import type { Item, Transaction } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface DashboardStatsProps {
  items: Item[]
  transactions: Transaction[]
}

export function DashboardStats({ items, transactions }: DashboardStatsProps) {
  const totalItems = items.length
  const totalStock = items.reduce((sum, item) => sum + item.current_stock, 0)
  const lowStockItems = items.filter((item) => item.current_stock <= item.min_stock).length
  const totalValue = items.reduce((sum, item) => sum + item.current_stock * item.price, 0)

  const todayTransactions = transactions.filter((tx) => {
    const today = new Date()
    const txDate = new Date(tx.created_at)
    return (
      txDate.getDate() === today.getDate() &&
      txDate.getMonth() === today.getMonth() &&
      txDate.getFullYear() === today.getFullYear()
    )
  })

  const todayIn = todayTransactions
    .filter((tx) => tx.type === 'in')
    .reduce((sum, tx) => sum + tx.quantity, 0)
  const todayOut = todayTransactions
    .filter((tx) => tx.type === 'out')
    .reduce((sum, tx) => sum + tx.quantity, 0)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const stats = [
    {
      title: 'Total Jenis Barang',
      value: totalItems.toString(),
      description: `${totalStock} unit total stok`,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
    {
      title: 'Nilai Inventaris',
      value: formatCurrency(totalValue),
      description: 'Total nilai stok',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      title: 'Stok Rendah',
      value: lowStockItems.toString(),
      description: 'Barang perlu restok',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-5"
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
      ),
      alert: lowStockItems > 0,
    },
    {
      title: 'Transaksi Hari Ini',
      value: todayTransactions.length.toString(),
      description: `+${todayIn} masuk, -${todayOut} keluar`,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
      ),
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className={stat.alert ? 'border-amber-500/50' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className={stat.alert ? 'text-amber-500' : 'text-muted-foreground'}>
              {stat.icon}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.alert ? 'text-amber-600' : ''}`}>
              {stat.value}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
