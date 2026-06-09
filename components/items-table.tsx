'use client'

import type { Item } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface ItemsTableProps {
  items: Item[]
}

export function ItemsTable({ items }: ItemsTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getStockStatus = (item: Item) => {
    if (item.current_stock === 0) {
      return <Badge variant="destructive">Habis</Badge>
    }
    if (item.current_stock <= item.min_stock) {
      return <Badge className="bg-amber-500 hover:bg-amber-500/80 text-white">Rendah</Badge>
    }
    return <Badge className="bg-emerald-500 hover:bg-emerald-500/80 text-white">Tersedia</Badge>
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-muted p-4 mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-8 text-muted-foreground"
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
        </div>
        <h3 className="font-semibold">Belum ada barang</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Tambahkan barang pertama Anda untuk memulai.
        </p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>SKU</TableHead>
          <TableHead>Nama Barang</TableHead>
          <TableHead>Kategori</TableHead>
          <TableHead className="text-right">Stok</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Harga</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-mono text-sm">{item.sku}</TableCell>
            <TableCell>
              <div>
                <div className="font-medium">{item.name}</div>
                {item.description && (
                  <div className="text-xs text-muted-foreground line-clamp-1">
                    {item.description}
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell>
              {item.category ? (
                <Badge variant="outline">{item.category}</Badge>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell className="text-right font-medium">
              {item.current_stock} {item.unit}
            </TableCell>
            <TableCell>{getStockStatus(item)}</TableCell>
            <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
