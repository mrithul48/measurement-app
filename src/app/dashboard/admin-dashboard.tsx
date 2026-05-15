'use client'

import { motion } from 'framer-motion'
import {
  Users,
  Ruler,
  Activity,
  ArrowUpRight
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Props {
  profile: any
  stats: {
    staffCount: number
    measurementCount: number
  }
  recentActivity: any[]
}

export default function AdminDashboard({ profile, stats, recentActivity }: Props) {
  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 uppercase tracking-widest">{profile.name}</h1>
        <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-widest">System Overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-2 gap-3 md:gap-6">
        {[
          { label: 'Total Staff', value: stats.staffCount, icon: Users },
          { label: 'Total Orders', value: stats.measurementCount, icon: Ruler },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 md:p-6 bg-white rounded-none border border-slate-100 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
              <div className="p-2 md:p-3 rounded-none bg-primary/5 w-fit">
                <stat.icon className="w-4 h-4 md:w-5 md:h-5 text-primary" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
              <p className="text-lg md:text-xl font-bold tracking-tight text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Recent Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm md:text-base font-bold tracking-tight text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Recent Activity
            </h3>
          </div>

          <div className="bg-white rounded-none border border-slate-100 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {recentActivity && recentActivity.length > 0 ? recentActivity.map((log) => (
                <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-none bg-slate-100 flex items-center justify-center font-bold text-slate-500 uppercase">
                      {log.user?.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-xs md:text-sm font-semibold uppercase tracking-tight">
                        <span className="text-primary">{log.user?.name}</span> {log.action}
                      </p>
                      <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                        {log.measurement?.project_name} • {formatDate(log.timestamp)}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 hidden md:block" />
                </div>
              )) : (
                <div className="p-8 text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">No recent activity found.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
