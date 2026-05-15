'use client'

import { motion } from 'framer-motion'
import { 
  Ruler, 
  CheckCircle2, 
  Clock, 
  Plus,
  ArrowRight
} from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

interface Props {
  profile: any
  stats: {
    assignedCount: number
  }
  recentMeasurements: any[]
}

export default function StaffDashboard({ profile, stats, recentMeasurements }: Props) {
  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight text-slate-900 uppercase tracking-widest">{profile.name}</h1>
          <p className="text-[10px] md:text-base text-slate-500 mt-1 font-bold uppercase tracking-widest">Ready for today?</p>
        </div>
        <Link 
          href="/dashboard/measurements/new"
          className="inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3.5 rounded-none font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
        >
          <Plus className="w-5 h-5" />
          New Measurement
        </Link>
      </div>

      {/* Stats Grid - 2 columns on mobile, 3 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
        {[
          { label: 'My Updates', value: stats.assignedCount, icon: Ruler },
          { label: 'Completed', value: recentMeasurements.filter(m => m.status === 'completed').length, icon: CheckCircle2 },
          { label: 'In Progress', value: recentMeasurements.filter(m => m.status === 'in_progress').length, icon: Clock },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "p-4 md:p-6 bg-white rounded-none border border-slate-100 shadow-sm",
              i === 2 ? "col-span-2 lg:col-span-1" : "" // Last item takes full width on small mobile
            )}
          >
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <div className="p-2.5 rounded-none bg-primary/5 w-fit">
                <stat.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <div>
                <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                <p className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 uppercase tracking-widest">Recent Updates</h3>
          <Link href="/dashboard/measurements" className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest">View all</Link>
        </div>
        
        {/* Responsive Grid for Measurements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentMeasurements.length > 0 ? recentMeasurements.map((m, i) => (
            <Link key={m.id} href={`/dashboard/measurements/${m.id}/edit`}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-5 bg-white rounded-none border border-slate-100 shadow-sm group hover:border-primary/50 hover:shadow-md transition-all h-full"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-base md:text-lg text-slate-900 group-hover:text-primary transition-colors uppercase tracking-tight">{m.project_name}</h4>
                    <p className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest">{m.site_location}</p>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-none text-[10px] font-bold uppercase tracking-wider",
                    m.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                  )}>
                    {m.status.replace('_', ' ')}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                  <span className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest">Updated {formatDate(m.updated_at)}</span>
                  <div className="p-2 rounded-none text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </motion.div>
            </Link>
          )) : (
            <div className="md:col-span-2 p-12 text-center bg-white rounded-none border border-dashed border-slate-200">
              <p className="text-slate-500">No measurements found. Start by creating a new one!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ')
}
