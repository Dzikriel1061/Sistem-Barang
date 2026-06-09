import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { SettingsForm } from '@/components/settings-form'

export default async function SettingsPage() {
  const session = await getCurrentUser()

  if (!session?.user || !session.profile) {
    redirect('/auth/login')
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Pengaturan</h1>
        <p className="text-muted-foreground">Kelola profil dan keamanan akun Anda</p>
      </div>
      <div className="max-w-2xl">
        <SettingsForm profile={session.profile} userEmail={session.user.email || ''} />
      </div>
    </div>
  )
}
