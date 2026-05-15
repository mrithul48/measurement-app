'use client'

import { motion } from 'framer-motion'
import { User, Shield, Mail, BadgeCheck, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function getProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) throw error
        setProfile(data)
      } catch (error: any) {
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    getProfile()
  }, [supabase])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Profile...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 uppercase tracking-widest">Profile</h1>
        <p className="text-slate-500 mt-1 font-bold uppercase tracking-widest text-xs">Your account information</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-none border border-slate-100 shadow-2xl shadow-slate-200/20 overflow-hidden"
      >
        <div className="bg-primary p-8 text-white flex items-center gap-6">
          <div className="w-20 h-20 rounded-none bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
            <User className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight">{profile?.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <BadgeCheck className="w-4 h-4 text-white/70" />
              <p className="text-xs font-bold uppercase tracking-widest text-white/70">{profile?.role} Account</p>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <User className="w-3 h-3" />
                Full Name
              </label>
              <div className="px-4 py-4 bg-slate-50 border border-slate-100 text-slate-900 font-bold uppercase tracking-tight text-sm">
                {profile?.name}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <Mail className="w-3 h-3" />
                Email Address
              </label>
              <div className="px-4 py-4 bg-slate-50 border border-slate-100 text-slate-900 font-bold tracking-tight text-sm">
                {profile?.email}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <Shield className="w-3 h-3" />
                Security Role
              </label>
              <div className="px-4 py-4 bg-slate-50 border border-slate-100 text-slate-900 font-bold uppercase tracking-tight text-sm flex items-center justify-between">
                <span>{profile?.role}</span>
                <span className="text-[10px] px-2 py-1 bg-primary/10 text-primary rounded-none">VERIFIED</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center">
               MeasurePro Enterprise Tailoring System v1.0
             </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
