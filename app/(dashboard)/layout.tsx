import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getCurrentUser()

  if (!session?.user || !session.profile) {
    redirect('/auth/login')
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar profile={session.profile} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
