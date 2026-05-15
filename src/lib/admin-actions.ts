'use server'

import { createClient } from '@supabase/supabase-js'
import { getUser } from './auth-actions'
import { revalidatePath } from 'next/cache'

// This client uses the SERVICE ROLE KEY to bypass RLS and manage users
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

export async function getAllUsers() {
  const admin = await getUser()
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function updateUserRole(userId: string, newRole: 'admin' | 'staff') {
  const admin = await getUser()
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  const { error } = await supabaseAdmin
    .from('users')
    .update({ role: newRole })
    .eq('id', userId)

  if (error) throw error
  revalidatePath('/dashboard/users')
}

export async function createNewUser(values: { name: string, email: string, password: string, role: 'admin' | 'staff' }) {
  const admin = await getUser()
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  // 1. Create the user in Supabase Auth
  const { data, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: values.email,
    password: values.password,
    email_confirm: true,
    user_metadata: { name: values.name }
  })

  if (authError) throw authError
  if (!data.user) throw new Error('Failed to create user in Auth')

  // 2. Explicitly insert the user into the public.users table 
  // This ensures they show up even if the database trigger is missing
  const { error: dbError } = await supabaseAdmin
    .from('users')
    .upsert({ 
      id: data.user.id,
      email: values.email,
      name: values.name,
      role: values.role,
      created_at: new Date().toISOString()
    })

  if (dbError) {
    console.error('Database Sync Error:', dbError)
    throw new Error('User created but failed to sync to database table.')
  }
  
  revalidatePath('/dashboard/users')
}

export async function deleteUser(userId: string) {
  const admin = await getUser()
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
  if (error) throw error
  
  // Also delete from public.users to be clean
  await supabaseAdmin.from('users').delete().eq('id', userId)
  
  revalidatePath('/dashboard/users')
}
