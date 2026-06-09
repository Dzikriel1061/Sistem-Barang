'use client'

import type { Transaction } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface TransactionsTableProps {
  transactions: Transaction[]
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(dateString))
  }

  if (transactions.length === 0) {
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
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <h3 className="font-semibold">Belum ada transaksi</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Transaksi barang masuk dan keluar akan muncul di sini.
        </p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tanggal</TableHead>
          <TableHead>Tipe</TableHead>
          <TableHead>Barang</TableHead>
          <TableHead className="text-right">Jumlah</TableHead>
          <TableHead>No. Referensi</TableHead>
          <TableHead>Catatan</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => (
          <TableRow key={tx.id}>
            <TableCell className="text-sm">{formatDate(tx.created_at)}</TableCell>
            <TableCell>
              {tx.type === 'in' ? (
                <Badge className="bg-emerald-500 hover:bg-emerald-500/80 text-white">Masuk</Badge>
              ) : (
                <Badge className="bg-rose-500 hover:bg-rose-500/80 text-white">Keluar</Badge>
              )}
            </TableCell>
            <TableCell>
              {tx.items ? (
                <div>
                  <div className="font-medium">{tx.items.name}</div>
                  <div className="text-xs text-muted-foreground">{tx.items.sku}</div>
                </div>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell className="text-right font-medium">
              <span className={tx.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}>
                {tx.type === 'in' ? '+' : '-'}
                {tx.quantity} {tx.items?.unit}
              </span>
            </TableCell>
            <TableCell>
              {tx.reference_number ? (
                <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                  {tx.reference_number}
                </code>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
              {tx.notes || '-'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
