import { getUser } from '@/lib/auth-actions'
import { redirect } from 'next/navigation'
import AdminDashboard from '@/app/dashboard/admin-dashboard'
import StaffDashboard from '@/app/dashboard/staff-dashboard'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const profile = await getUser()
  if (!profile) redirect('/login')

  const supabase = await createClient()

  if (profile.role === 'admin') {
    // Fetch admin stats using getAllUsers to bypass RLS for user counts
    const { getAllUsers } = await import('@/lib/admin-actions')
    let staffCount = 0
    try {
      const allUsers = await getAllUsers()
      staffCount = allUsers.filter((u: any) => u.role === 'staff').length
    } catch (e) {
      console.error(e)
    }

    const { count: measurementCount } = await supabase.from('measurements').select('*', { count: 'exact', head: true })
    const { data: recentActivity } = await supabase
      .from('activity_logs')
      .select('*, user:users(*), measurement:measurements(*)')
      .order('timestamp', { ascending: false })
      .limit(5)

    return (
      <AdminDashboard
        profile={profile}
        stats={{ staffCount: staffCount || 0, measurementCount: measurementCount || 0 }}
        recentActivity={recentActivity || []}
      />
    )
  }

  // Fetch staff stats
  const { count: assignedCount } = await supabase
    .from('measurements')
    .select('*', { count: 'exact', head: true })
    .eq('updated_by', profile.id)

  const { data: recentMeasurements } = await supabase
    .from('measurements')
    .select('*')
    .eq('updated_by', profile.id)
    .order('updated_at', { ascending: false })
    .limit(5)

  return (
    <StaffDashboard
      profile={profile}
      stats={{ assignedCount: assignedCount || 0 }}
      recentMeasurements={recentMeasurements || []}
    />
  )
}
