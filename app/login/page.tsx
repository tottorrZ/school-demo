import { GraduationCap, AlertCircle } from 'lucide-react'
import { loginAction } from './actions'

type Props = { searchParams: { error?: string } }

export default function LoginPage({ searchParams }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1B5E20] to-green-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="bg-[#1B5E20] px-8 py-8 text-center">
            <div className="flex justify-center mb-3">
              <div className="bg-white/20 rounded-full p-4">
                <GraduationCap className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-white text-2xl font-bold">ระบบจัดการโรงเรียน</h1>
            <p className="text-green-200 text-sm mt-1">School Management System</p>
          </div>

          <div className="px-8 py-8">
            <p className="text-center text-gray-600 text-sm mb-6">กรุณาเข้าสู่ระบบเพื่อใช้งาน</p>

            {/* Error message */}
            {searchParams.error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {decodeURIComponent(searchParams.error)}
              </div>
            )}

            {/* Login form */}
            <form action={loginAction} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  อีเมล
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="example@school.com"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E20] focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  รหัสผ่าน
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E20] focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#1B5E20] hover:bg-green-900 text-white font-medium py-2.5 px-4 rounded-lg transition-colors text-sm mt-2"
              >
                เข้าสู่ระบบ
              </button>
            </form>

            {/* Hint */}
            <div className="mt-6 bg-school-50 border border-school-100 rounded-xl p-4 text-xs text-gray-600 space-y-1">
              <p className="font-semibold text-[#1B5E20] mb-2">วิธีสร้างบัญชีทดสอบ</p>
              <p>1. เปิด Supabase → Authentication → Users → Add user</p>
              <p>2. กรอก email/password แล้วเพิ่ม User Metadata:</p>
              <pre className="bg-white rounded p-2 mt-1 text-xs overflow-auto">
{`{ "full_name": "ครูสมหญิง",
  "role": "teacher" }`}
              </pre>
            </div>
          </div>
        </div>

        <p className="text-center text-green-200 text-xs mt-4">
          © 2025 ระบบจัดการโรงเรียน — School Demo
        </p>
      </div>
    </div>
  )
}
