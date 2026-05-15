import { createClient } from '@/lib/supabase/server'
import { getUser } from '@/lib/auth-actions'
import { redirect } from 'next/navigation'
import { Plus, Search, Filter } from 'lucide-react'
import Link from 'next/link'
import MeasurementTable from '@/app/dashboard/measurements/measurement-table'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function MeasurementsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  const profile = await getUser()
  if (!profile) redirect('/login')

  const supabase = await createClient()
  const params = await searchParams
  
  // 1. Start the Base Query
  let query = supabase
    .from('measurements')
    .select('*, user:users(*)')
    .order('updated_at', { ascending: false })

  // 2. Security Filter: Staff only see their own, Admin sees all
  if (profile.role !== 'admin') {
    query = query.eq('updated_by', profile.id)
  }

  // 3. Search Filter: Connect the search box to the database
  if (params.q) {
    query = query.ilike('project_name', `%${params.q}%`)
  }

  // 4. Status Filter
  if (params.status) {
    query = query.eq('status', params.status)
  }

  const { data: measurements, error } = await query

  if (error) {
    console.error('Measurements Fetch Error:', error)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm md:text-base font-bold text-slate-900 uppercase tracking-widest">Uniform Records</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Manage and track all tailoring data.</p>
        </div>
        <Link 
          href="/dashboard/measurements/new"
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-4 rounded-none font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all uppercase tracking-widest text-xs"
        >
          <Plus className="w-4 h-4" />
          Add Uniform
        </Link>
      </div>

      <div className="bg-white rounded-none border border-slate-100 shadow-sm overflow-hidden">
        {/* Search & Filter UI */}
        <form className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              name="q"
              type="text" 
              defaultValue={params.q}
              placeholder="Search records..." 
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-none text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select 
              name="status"
              defaultValue={params.status}
              className="flex-1 sm:flex-none px-6 py-3 bg-white border border-slate-100 rounded-none text-[10px] font-bold uppercase tracking-widest outline-none"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button type="submit" className="px-6 py-3 bg-slate-900 text-white rounded-none text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors">
              Apply
            </button>
          </div>
        </form>
        
        <MeasurementTable measurements={measurements || []} userRole={profile.role} />
      </div>
    </div>
  )
}
