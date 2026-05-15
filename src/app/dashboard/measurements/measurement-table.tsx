'use client'

import { formatDate } from '@/lib/utils'
import { 
  Edit, 
  Trash2,
  ChevronDown,
  ChevronUp,
  Scissors,
  User,
  Calendar,
  Ruler
} from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  measurements: any[]
  userRole: string
}

export default function MeasurementTable({ measurements, userRole }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return
    
    try {
      const { error } = await supabase.from('measurements').delete().eq('id', id)
      if (error) throw error
      toast.success('Record deleted')
      router.refresh()
    } catch (error: any) {
      toast.error('Delete failed')
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="w-full">
      {/* Desktop View (Standard Table) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Customer & Type</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Key Dimensions</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {measurements.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                  No records found matching your search.
                </td>
              </tr>
            ) : (
              measurements.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 uppercase tracking-tight">{m.project_name}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.measurement_type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-[10px] font-bold text-slate-700 flex gap-4 uppercase tracking-widest">
                      <span>S:{m.shoulder}</span>
                      <span>C:{m.chest}</span>
                      <span>L:{m.length}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-none text-[9px] font-bold uppercase tracking-widest",
                      m.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    )}>
                      {m.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/dashboard/measurements/${m.id}/edit`} className="p-2 text-slate-400 hover:text-primary"><Edit className="w-4 h-4" /></Link>
                      <button onClick={() => handleDelete(m.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View (Accordion Style) */}
      <div className="md:hidden space-y-2 p-2">
        {measurements.length === 0 ? (
          <div className="p-8 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px] bg-white border border-slate-100 shadow-sm">
            No records found matching your search.
          </div>
        ) : (
          measurements.map((m) => {
            const isExpanded = expandedId === m.id
            return (
              <div key={m.id} className="bg-white border border-slate-100 shadow-sm overflow-hidden">
                {/* Header: Clickable Customer Name */}
                <button 
                  onClick={() => toggleExpand(m.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <h3 className="font-bold text-slate-900 uppercase tracking-tight">{m.project_name}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.measurement_type} • {m.site_location}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded-none text-[9px] font-bold uppercase tracking-widest",
                      m.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    )}>
                      {m.status.replace('_', ' ')}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-300" /> : <ChevronDown className="w-4 h-4 text-slate-300" />}
                  </div>
                </button>

                {/* Expanded Details: Key-Value Pairs */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-slate-50 border-t border-slate-100"
                    >
                      <div className="p-4 space-y-4">
                        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                          {[
                            { label: 'Shoulder', value: m.shoulder },
                            { label: 'Chest', value: m.chest },
                            { label: 'Waist', value: m.waist },
                            { label: 'Hip', value: m.hip },
                            { label: 'Length', value: m.length },
                            { label: 'Sleeve', value: m.sleeve_length },
                            { label: 'Neck', value: m.neck },
                            { label: 'Unit', value: m.unit },
                            { label: 'Qty', value: m.quantity },
                          ].map((detail) => (
                            <div key={detail.label} className="flex items-center justify-between border-b border-slate-200/50 pb-1">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{detail.label}</span>
                              <span className="text-xs font-bold text-slate-900">{detail.value}</span>
                            </div>
                          ))}
                        </div>

                        {m.notes && (
                          <div className="p-3 bg-white border border-slate-200">
                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Notes</p>
                            <p className="text-xs text-slate-600 italic">"{m.notes}"</p>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-4">
                          <div className="flex items-center gap-2 text-[9px] font-bold uppercase text-slate-300">
                             <Calendar className="w-3 h-3" />
                             {formatDate(m.updated_at)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Link 
                              href={`/dashboard/measurements/${m.id}/edit`} 
                              className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-[10px] font-bold uppercase tracking-widest"
                            >
                              <Edit className="w-3 h-3" /> Edit
                            </Link>
                            <button 
                              onClick={() => handleDelete(m.id)}
                              className="p-2 bg-red-50 text-red-600 border border-red-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ')
}
