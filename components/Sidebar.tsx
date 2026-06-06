'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, ClipboardCheck, LogOut, GraduationCap, BookOpen } from 'lucide-react'
import { createClient } from '../lib/supabase/client'

type NavItem = { label: string; href: string; icon: typeof LayoutDashboard }

const teacherNav: NavItem[] = [
  { label: 'แดชบอร์ด',         href: '/teacher',            icon: LayoutDashboard },
  { label: 'เช็คชื่อนักเรียน',  href: '/teacher/attendance', icon: ClipboardCheck },
]

const studentNav: NavItem[] = [
  { label: 'แดชบอร์ด',           href: '/student',            icon: LayoutDashboard },
  { label: 'ประวัติการเข้าเรียน', href: '/student/attendance', icon: BookOpen },
]

type Props = { role: 'teacher' | 'student'; name: string }

export default function Sidebar({ role, name }: Props) {
  const pathname = usePathname()
  const router   = useRouter()
  const navItems = role === 'teacher' ? teacherNav : studentNav

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 min-h-screen bg-[#1B5E20] flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="bg-white/10 rounded-lg p-2">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-tight">ระบบโรงเรียน</p>
          <p className="text-green-300 text-xs">School Demo</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-white text-[#1B5E20]'
                  : 'text-green-100 hover:bg-white/10'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User / Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="px-3 py-2 mb-1">
          <p className="text-green-300 text-xs">{role === 'teacher' ? 'ผู้สอน' : 'นักเรียน'}</p>
          <p className="text-white text-sm font-medium truncate">{name}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-green-100 hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  )
}
