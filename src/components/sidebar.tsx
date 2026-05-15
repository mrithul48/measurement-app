'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Ruler, 
  History, 
  Users, 
  User,
  Settings, 
  LogOut, 
  Menu, 
  X,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { signOut } from '@/lib/auth-actions'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'staff'] },
  { name: 'Measurements', href: '/dashboard/measurements', icon: Ruler, roles: ['admin', 'staff'] },
  { name: 'User Management', href: '/dashboard/users', icon: Users, roles: ['admin'] },
  { name: 'Profile', href: '/dashboard/settings', icon: User, roles: ['admin', 'staff'] },
]

export function Sidebar({ userRole }: { userRole: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  const filteredItems = navItems.filter(item => item.roles.includes(userRole))

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024

  return (
    <>
      {/* Mobile Top Navigation Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary text-white flex items-center justify-center">
            <Ruler className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 tracking-tight uppercase text-xs">MeasurePro</span>
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 -mr-2 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Content */}
      <AnimatePresence mode="wait">
        {(isOpen || isDesktop) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-100 lg:block",
              isOpen ? "block" : "hidden"
            )}
          >
            <div className="flex flex-col h-full p-6">
              <div className="flex items-center gap-3 px-2 mb-10">
                <div className="flex items-center justify-center w-10 h-10 rounded-none bg-primary text-white">
                  <Ruler className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 uppercase tracking-widest">MeasurePro</h2>
                  <p className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">Enterprise Edition</p>
                </div>
              </div>

              <nav className="flex-1 space-y-1">
                {filteredItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-none transition-all duration-200 group relative",
                        isActive 
                          ? "bg-primary text-white shadow-lg shadow-primary/20" 
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <item.icon className={cn("w-4 h-4", isActive ? "text-white" : "group-hover:text-primary")} />
                      <span className="font-bold uppercase tracking-widest text-[10px]">{item.name}</span>
                      {isActive && (
                        <motion.div 
                          layoutId="active-indicator"
                          className="absolute right-4"
                        >
                          <ChevronRight className="w-4 h-4 text-white/50" />
                        </motion.div>
                      )}
                    </Link>
                  )
                })}
              </nav>

              <div className="mt-auto pt-6 border-t border-slate-100">
                <button 
                  onClick={() => signOut()}
                  className="flex items-center gap-3 px-4 py-3 w-full rounded-none text-slate-500 hover:text-primary hover:bg-primary/5 transition-all duration-200"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
