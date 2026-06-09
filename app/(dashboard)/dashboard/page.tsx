import { InventoryDashboard } from '@/components/inventory-dashboard'

export default function DashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-balance">Dashboard</h1>
        <p className="text-muted-foreground">Kelola inventaris dengan mudah</p>
      </div>
      <InventoryDashboard />
    </div>
  )
}
