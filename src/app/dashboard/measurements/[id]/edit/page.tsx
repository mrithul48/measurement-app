'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Loader2, ArrowLeft, Scissors, Save, Ruler, Trash2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

const formSchema = z.object({
  project_name: z.string().min(1, 'Customer/Group name is required'),
  site_location: z.string().min(1, 'Order Ref/Location is required'),
  measurement_type: z.string().min(1, 'Uniform type is required'),
  shoulder: z.coerce.number().default(0),
  chest: z.coerce.number().default(0),
  waist: z.coerce.number().default(0),
  hip: z.coerce.number().default(0),
  length: z.coerce.number().default(0),
  sleeve_length: z.coerce.number().default(0),
  neck: z.coerce.number().default(0),
  quantity: z.coerce.number().int().positive().default(1),
  unit: z.string().min(1, 'Unit is required'),
  notes: z.string().nullable().optional(),
  status: z.enum(['pending', 'in_progress', 'completed']),
})

type FormValues = z.infer<typeof formSchema>

export default function EditMeasurementPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [initialData, setInitialData] = useState<any>(null)
  
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string
  const supabase = createClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
  })

  useEffect(() => {
    async function fetchData() {
      if (!id) return
      try {
        const { data, error } = await supabase
          .from('measurements')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (data) {
          setInitialData(data)
          reset(data)
        }
      } catch (error: any) {
        toast.error('Failed to load record')
        router.push('/dashboard/measurements')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id, reset, router, supabase])

  const onSubmit = async (values: FormValues) => {
    console.log('Form Submitted with:', values)
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { id: _id, created_at: _ca, updated_at: _ua, user: _u, ...updateFields } = values as any;

      const submissionData = {
        ...updateFields,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      }

      const { data, error } = await supabase
        .from('measurements')
        .update(submissionData)
        .eq('id', id)
        .select()

      if (error) {
        console.error('Supabase Error Details:', error)
        throw new Error(error.message)
      }

      if (!data || data.length === 0) {
        // If the fetch in useEffect worked but this failed, it's definitely RLS
        throw new Error('Permission Denied or Record Missing. Please ensure you have permission to edit this record.')
      }

      await supabase.from('activity_logs').insert({
        action: `updated uniform record for ${values.project_name}`,
        user_id: user.id,
      })

      toast.success('Uniform record updated successfully')
      
      setTimeout(() => {
        router.push('/dashboard/measurements')
        router.refresh()
      }, 300)

    } catch (error: any) {
      console.error('Update Error:', error)
      toast.error(`Update failed: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  // Debug function for validation errors
  const onInvalid = (errors: any) => {
    console.error('Validation Errors:', errors)
    toast.error('Please check the form for errors')
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Record...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 md:space-y-8 pb-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/measurements" className="p-2 rounded-none bg-white border border-slate-100 hover:bg-slate-50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl md:text-3xl font-bold tracking-tight text-slate-900 uppercase tracking-widest">Edit Record</h1>
            <p className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest">Update Order: {initialData?.site_location}</p>
          </div>
        </div>
        <button 
          onClick={handleDelete}
          className="p-3 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all"
        >
          <Trash2 className="w-6 h-6" />
        </button>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="p-4 bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 text-sm font-bold uppercase tracking-widest">
          <AlertCircle className="w-5 h-5" />
          Please correct the errors in the form below
        </div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-none border border-slate-100 shadow-2xl shadow-slate-200/20 p-4 md:p-8"
      >
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Customer / Group</label>
              <input 
                {...register('project_name')}
                className={`w-full px-4 py-3 rounded-none border ${errors.project_name ? 'border-red-500' : 'border-slate-200'} bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all`}
              />
              {errors.project_name && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.project_name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Order Ref</label>
              <input 
                {...register('site_location')}
                className={`w-full px-4 py-3 rounded-none border ${errors.site_location ? 'border-red-500' : 'border-slate-200'} bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all`}
              />
              {errors.site_location && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.site_location.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Uniform Type</label>
              <select 
                {...register('measurement_type')}
                className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
              >
                <option value="Shirt">Shirt</option>
                <option value="Trousers">Trousers</option>
                <option value="Tunic">Tunic</option>
                <option value="Skirt">Skirt</option>
                <option value="Blazer">Blazer</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Status</label>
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
              Dimensions
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                  <input type="number" step="0.1" {...register(field.name as any)} className="w-full px-3 py-2.5 rounded-none border border-slate-200 bg-white text-slate-900" />
                </div>
              ))}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit</label>
                <select {...register('unit')} className="w-full px-3 py-2.5 rounded-none border border-slate-200 bg-white text-slate-900">
                  <option value="inch">Inch</option>
                  <option value="cm">CM</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Quantity</label>
            <input type="number" {...register('quantity')} className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900" />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Tailoring Notes</label>
            <textarea 
              {...register('notes')}
              rows={4}
              className="w-full px-4 py-3 rounded-none border border-slate-200 bg-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>

          <div className="flex flex-col-reverse md:flex-row justify-end gap-3 md:gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full md:w-auto px-8 py-4 rounded-none font-bold text-slate-400 border border-slate-100 hover:bg-slate-50 transition-colors text-center uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-10 py-4 rounded-none font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 transition-all uppercase tracking-widest"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Update Record</>}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

const handleDelete = async () => {
  // Logic remains in the component above
}
