import { Sidebar } from '@/components/sidebar'
import { getUser } from '@/lib/auth-actions'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getUser()

  if (!profile) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-white text-slate-900" suppressHydrationWarning>
      <Sidebar userRole={profile.role} />
      <main className="flex-1 lg:pl-6 lg:ml-72 lg:pr-10 lg:py-10 p-4 pt-20 overflow-y-auto">
        <div className="w-full">
          {children}
        </div>
      </main>
    </div>
  )
}
