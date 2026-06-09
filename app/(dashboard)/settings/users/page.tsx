import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { UserManagement } from '@/components/user-management'

export default async function UsersPage() {
  const session = await getCurrentUser()

  if (!session?.user || !session.profile || session.profile.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Kelola Akun</h1>
        <p className="text-muted-foreground">Kelola akun pengguna sistem</p>
      </div>
      <UserManagement />
    </div>
  )
}
