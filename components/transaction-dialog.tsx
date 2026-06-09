'use client'

import { useState } from 'react'
import type { Item } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: 'in' | 'out'
  items: Item[]
  onSuccess: () => void
}

export function TransactionDialog({
  open,
  onOpenChange,
  type,
  items,
  onSuccess,
}: TransactionDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    item_id: '',
    quantity: '1',
    notes: '',
    reference_number: '',
  })

  const selectedItem = items.find((item) => item.id === formData.item_id)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const quantity = parseInt(formData.quantity)
      
      if (type === 'out' && selectedItem && quantity > selectedItem.current_stock) {
        alert('Jumlah melebihi stok yang tersedia!')
        setLoading(false)
        return
      }

      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id: formData.item_id,
          type,
          quantity,
          notes: formData.notes || null,
          reference_number: formData.reference_number || null,
        }),
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Gagal mencatat transaksi')
      }

      setFormData({
        item_id: '',
        quantity: '1',
        notes: '',
        reference_number: '',
      })
      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error('Error creating transaction:', error)
      alert('Gagal mencatat transaksi')
    } finally {
      setLoading(false)
    }
  }

  const title = type === 'in' ? 'Barang Masuk' : 'Barang Keluar'
  const description =
    type === 'in'
      ? 'Catat barang yang masuk ke gudang.'
      : 'Catat barang yang keluar dari gudang.'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="item">Pilih Barang *</Label>
              <Select
                value={formData.item_id}
                onValueChange={(value) => setFormData({ ...formData, item_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih barang" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} ({item.sku}) - Stok: {item.current_stock} {item.unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedItem && (
              <div className="rounded-lg border bg-muted/50 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stok saat ini:</span>
                  <span className="font-medium">
                    {selectedItem.current_stock} {selectedItem.unit}
                  </span>
                </div>
                {type === 'out' && selectedItem.current_stock <= selectedItem.min_stock && (
                  <p className="mt-2 text-amber-600">
                    Peringatan: Stok mendekati atau di bawah minimum!
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="quantity">Jumlah *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={type === 'out' && selectedItem ? selectedItem.current_stock : undefined}
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reference">No. Referensi</Label>
                <Input
                  id="reference"
                  value={formData.reference_number}
                  onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                  placeholder="PO-001, DO-001"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Catatan tambahan (opsional)"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading || !formData.item_id}>
              {loading && <Spinner className="size-4" />}
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
