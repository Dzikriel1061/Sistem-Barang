import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function Home() {
  const session = await getCurrentUser()

  if (session?.user) {
    redirect('/dashboard')
  }

  redirect('/auth/login')
}
