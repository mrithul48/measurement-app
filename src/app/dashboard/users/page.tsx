import { getUser } from '@/lib/auth-actions'
import { getAllUsers } from '@/lib/admin-actions'
import { redirect } from 'next/navigation'
import { Search } from 'lucide-react'
import UserList from '@/app/dashboard/users/user-list'
import AddUserModal from '@/app/dashboard/users/add-user-modal'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function UsersPage() {
  const profile = await getUser()
  if (!profile || profile.role !== 'admin') redirect('/dashboard')

  // Fetch users with admin client to bypass RLS
  let users = []
  try {
    users = await getAllUsers()
  } catch (error) {
    console.error('User Fetch Error:', error)
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm md:text-base font-bold text-slate-900 uppercase tracking-widest">User Management</h1>
          <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-widest">Manage staff roles and register new members.</p>
        </div>
        <AddUserModal />
      </div>

      <div className="bg-white rounded-none border border-slate-100 shadow-2xl shadow-slate-200/20 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-none text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <UserList initialUsers={users || []} />
        </div>
      </div>
    </div>
  )
}
