'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, ArrowLeft, Scissors, Save, Ruler } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

const formSchema = z.object({
  project_name: z.string().min(2, 'Customer/Group name is required'),
  site_location: z.string().min(2, 'Order Ref/Location is required'),
  measurement_type: z.string().min(2, 'Uniform type is required'),
  shoulder: z.coerce.number().nonnegative(),
  chest: z.coerce.number().nonnegative(),
  waist: z.coerce.number().nonnegative(),
  hip: z.coerce.number().nonnegative(),
  length: z.coerce.number().nonnegative(),
  sleeve_length: z.coerce.number().nonnegative(),
  neck: z.coerce.number().nonnegative(),
  quantity: z.coerce.number().int().positive(),
  unit: z.string().min(1, 'Unit is required'),
  notes: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed']),
})

export default function NewMeasurementPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      status: 'pending',
      unit: 'inch',
      quantity: 1,
    }
  })

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase.from('measurements').insert({
        ...values,
        updated_by: user.id,
      })

      if (error) throw error

      await supabase.from('activity_logs').insert({
        action: `recorded uniform measurements for ${values.project_name}`,
        user_id: user.id,
      })

      toast.success('Uniform measurements saved')
      router.push('/dashboard/measurements')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save record')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 md:space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/measurements" className="p-2 rounded-none bg-white border border-slate-100 hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight text-slate-900 uppercase tracking-widest">New Uniform</h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest">Tailoring Data Entry</p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-none border border-slate-100 shadow-2xl shadow-slate-200/20 p-4 md:p-8"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-1 md:space-y-2">
              <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Customer / Group</label>
              <input 
                {...register('project_name')}
                className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
                placeholder="e.g. St. Peters School"
              />
            </div>

            <div className="space-y-1 md:space-y-2">
              <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Order Ref</label>
              <input 
                {...register('site_location')}
                className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
                placeholder="e.g. Order #12345"
              />
            </div>

            <div className="space-y-1 md:space-y-2">
              <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Uniform Type</label>
              <select 
                {...register('measurement_type')}
                className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all appearance-none"
              >
                <option value="">Select Type</option>
                <option value="Shirt">Shirt</option>
                <option value="Trousers">Trousers</option>
                <option value="Tunic">Tunic</option>
                <option value="Skirt">Skirt</option>
                <option value="Blazer">Blazer</option>
              </select>
            </div>

            <div className="space-y-1 md:space-y-2">
              <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Status</label>
              <select 
                {...register('status')}
                className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
              >
                <option value="pending">Measurement Taken</option>
                <option value="in_progress">In Stitching</option>
                <option value="completed">Ready</option>
              </select>
            </div>
          </div>

          <div className="p-4 md:p-6 bg-slate-50 border border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
              <Scissors className="w-4 h-4" />
              Detailed Dimensions
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[
                { name: 'shoulder', label: 'Shoulder' },
                { name: 'chest', label: 'Chest' },
                { name: 'waist', label: 'Waist' },
                { name: 'hip', label: 'Hip' },
                { name: 'length', label: 'Length' },
                { name: 'sleeve_length', label: 'Sleeve' },
                { name: 'neck', label: 'Neck' },
              ].map((field) => (
                <div key={field.name} className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{field.label}</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    {...register(field.name as any)} 
                    className="w-full px-3 py-2.5 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none" 
                  />
                </div>
              ))}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit</label>
                <select {...register('unit')} className="w-full px-3 py-2.5 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none">
                  <option value="inch">Inch</option>
                  <option value="cm">CM</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1 md:space-y-2">
              <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Quantity</label>
              <input type="number" {...register('quantity')} className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none" />
            </div>
          </div>

          <div className="space-y-1 md:space-y-2">
            <label className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Tailoring Notes</label>
            <textarea 
              {...register('notes')}
              rows={4}
              className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="e.g. Extra length for hem..."
            />
          </div>

          <div className="flex flex-col-reverse md:flex-row justify-end gap-3 md:gap-4 pt-4">
            <Link 
              href="/dashboard/measurements" 
              className="w-full md:w-auto px-8 py-4 rounded-none font-bold text-slate-400 border border-slate-100 hover:bg-slate-50 transition-colors text-center uppercase tracking-widest"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-10 py-4 rounded-none font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 active:scale-95 disabled:opacity-50 transition-all uppercase tracking-widest"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Record</>}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
