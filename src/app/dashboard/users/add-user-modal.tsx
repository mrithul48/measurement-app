'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { UserPlus, X, Loader2, Shield, User } from 'lucide-react'
import { createNewUser } from '@/lib/admin-actions'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

const userSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'staff']),
})

export default function AddUserModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: 'staff',
    }
  })

  const onSubmit = async (values: z.infer<typeof userSchema>) => {
    setLoading(true)
    try {
      await createNewUser(values)
      toast.success('User registered successfully')
      
      // CRITICAL: Refresh the page data so the new staff shows up instantly
      router.refresh()
      
      setTimeout(() => {
        setIsOpen(false)
        reset()
        router.refresh()
      }, 500)
    } catch (error: any) {
      toast.error(error.message || 'Failed to register user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-4 rounded-none font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all uppercase tracking-widest text-xs"
      >
        <UserPlus className="w-4 h-4" />
        Add New Member
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-none shadow-2xl overflow-hidden border border-slate-100"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-primary text-white">
                <h3 className="text-sm font-bold uppercase tracking-widest">Register New Staff</h3>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Full Name</label>
                  <input 
                    {...register('name')}
                    className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="E.G. JOHN DOE"
                  />
                  {errors.name && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.name.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Email Address</label>
                  <input 
                    type="email"
                    {...register('email')}
                    className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="STAFF@COMPANY.COM"
                  />
                  {errors.email && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.email.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Initial Password</label>
                  <input 
                    type="password"
                    {...register('password')}
                    className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="••••••••"
                  />
                  {errors.password && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.password.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Assign Role</label>
                  <select 
                    {...register('role')}
                    className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none"
                  >
                    <option value="staff">Staff (Standard Access)</option>
                    <option value="admin">Admin (Full Control)</option>
                  </select>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-3">
                  <button 
                    type="button" 
                    onClick={() => setIsOpen(false)}
                    className="w-full px-8 py-4 rounded-none font-bold text-slate-400 border border-slate-100 hover:bg-slate-50 transition-colors uppercase tracking-widest text-xs order-2 sm:order-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary text-white px-8 py-4 rounded-none font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs order-1 sm:order-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><UserPlus className="w-4 h-4" /> Register Staff</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
