'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Users,
  ChevronLeft,
  ChevronRight,
  Package,
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/lib/types'

interface SidebarProps {
  profile: Profile | null
}

type MenuItem = {
  href: string
  label: string
  icon: LucideIcon
  adminOnly?: boolean
  exact?: boolean
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  const isAdmin = profile?.role === 'admin'

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/auth/login')
    router.refresh()
  }

  const menuItems: MenuItem[] = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: '/dashboard/data-barang',
      label: 'Data Barang',
      icon: Boxes,
    },
    {
      href: '/dashboard/barang-masuk',
      label: 'Barang Masuk',
      icon: ArrowDownToLine,
      adminOnly: true,
    },
    {
      href: '/dashboard/barang-keluar',
      label: 'Barang Keluar',
      icon: ArrowUpFromLine,
      adminOnly: true,
    },
    {
      href: '/settings',
      label: 'Pengaturan',
      icon: Settings,
    },
    {
      href: '/settings/users',
      label: 'Kelola Akun',
      icon: Users,
      adminOnly: true,
    },
  ]

  const filteredMenuItems = menuItems.filter((item) => {
    if (item.adminOnly && !isAdmin) return false
    return true
  })

  return (
    <aside
      className={cn(
        'relative flex h-screen flex-col border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between border-b p-4">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Package className="size-6" />
            </div>

            <div className="flex flex-col">
              <span className="text-base font-bold leading-tight">
                Inventaris
              </span>
              <span className="text-xs text-muted-foreground">
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Package className="size-5" />
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-6 z-10 size-6 rounded-full border bg-background shadow-sm"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? (
          <ChevronRight className="size-3" />
        ) : (
          <ChevronLeft className="size-3" />
        )}
      </Button>

      <nav className="flex-1 space-y-1 p-2">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon

          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/')

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                collapsed && 'justify-center px-2'
              )}
            >
              <Icon className="size-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="border-t p-2">
        {!collapsed && profile && (
          <div className="mb-2 rounded-xl bg-muted/50 px-3 py-3">
            <p className="truncate text-sm font-semibold">
              {profile.username || 'User'}
            </p>
            <p className="text-xs capitalize text-muted-foreground">
              {profile.role}
            </p>
          </div>
        )}

        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start gap-3 rounded-xl py-5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive',
            collapsed && 'justify-center px-2'
          )}
          onClick={handleLogout}
        >
          <LogOut className="size-5 shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </Button>
      </div>
    </aside>
  )
}