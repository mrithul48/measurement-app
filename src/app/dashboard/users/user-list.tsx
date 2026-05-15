'use client'

import { useState } from 'react'
import { formatDate } from '@/lib/utils'
import { ShieldCheck, Trash2, User } from 'lucide-react'
import { updateUserRole, deleteUser } from '@/lib/admin-actions'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

interface UserProfile {
  id: string
  name: string
  email: string
  role: 'admin' | 'staff'
  created_at: string
}

export default function UserList({ initialUsers }: { initialUsers: any[] }) {
  const [users, setUsers] = useState<UserProfile[]>(initialUsers as UserProfile[])

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'staff') => {
    try {
      await updateUserRole(userId, newRole)
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success(`Role updated to ${newRole}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to update role')
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    
    try {
      await deleteUser(userId)
      setUsers(users.filter(u => u.id !== userId))
      toast.success('User deleted successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user')
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/50">
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">User Information</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Role</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Joined Date</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((u, i) => (
            <motion.tr 
              key={u.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="hover:bg-slate-50/50 transition-colors"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-none bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 uppercase tracking-tight text-sm">{u.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{u.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <select 
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as any)}
                    className="bg-white border border-slate-200 rounded-none px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest focus:ring-1 focus:ring-primary outline-none appearance-none cursor-pointer"
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                  {u.role === 'admin' ? (
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <User className="w-3 h-3 text-slate-300" />
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {formatDate(u.created_at)}
              </td>
              <td className="px-6 py-4 text-right">
                <button 
                  onClick={() => handleDelete(u.id)}
                  className="p-2 rounded-none hover:bg-red-50 text-slate-300 hover:text-red-600 transition-all"
                  title="Delete User"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
