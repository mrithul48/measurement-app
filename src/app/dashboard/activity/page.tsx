import { createClient } from '@/lib/supabase/server'
import { getUser } from '@/lib/auth-actions'
import { redirect } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import { History, Search, User } from 'lucide-react'

export default async function ActivityPage() {
  const profile = await getUser()
  if (!profile || profile.role !== 'admin') redirect('/dashboard')

  const supabase = await createClient()
  const { data: logs } = await supabase
    .from('activity_logs')
    .select('*, user:users(*), measurement:measurements(*)')
    .order('timestamp', { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Activity History</h1>
        <p className="text-muted-foreground mt-1">Audit logs for all measurement updates and staff actions.</p>
      </div>

      <div className="bg-white  rounded-3xl border border-slate-100  shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100  flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <History className="w-5 h-5" />
            <span className="font-bold">System Audit Log</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Filter by staff..." 
              className="pl-10 pr-4 py-2 bg-slate-50  border-none rounded-xl text-sm outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100 ">
          {logs && logs.length > 0 ? logs.map((log) => (
            <div key={log.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 :bg-slate-800/30 transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100  flex items-center justify-center">
                  <User className="w-6 h-6 text-slate-400" />
                </div>
                <div>
                  <p className="font-bold">
                    <span className="text-primary">{log.user?.name}</span> {log.action}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Project: <span className="font-medium text-slate-700 ">{log.measurement?.project_name || 'N/A'}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{formatDate(log.timestamp)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-100  text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  ID: {log.id.slice(0, 8)}
                </span>
              </div>
            </div>
          )) : (
            <div className="p-20 text-center text-muted-foreground">
              No activity logs recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
