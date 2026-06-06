import { BookOpen, AlertCircle, Clock, FileCheck } from 'lucide-react'
import { createClient } from '../../lib/supabase/server'
import StatsCard from '../../components/StatsCard'
import AttendanceBadge from '../../components/AttendanceBadge'
import type { AttendanceStatus } from '../../lib/types'

function todayThai() {
  return new Date().toLocaleDateString('th-TH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

export default async function StudentDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, class_name')
    .eq('id', user!.id)
    .single()

  const { data: records } = await supabase
    .from('attendance')
    .select('id, date, status, note')
    .eq('student_id', user!.id)
    .order('date', { ascending: false })
    .limit(30)

  const all      = records ?? []
  const present  = all.filter(r => r.status === 'present').length
  const absent   = all.filter(r => r.status === 'absent').length
  const late     = all.filter(r => r.status === 'late').length
  const leave    = all.filter(r => r.status === 'leave').length
  const rate     = all.length > 0 ? Math.round((present / all.length) * 100) : 0
  const recent   = all.slice(0, 5)

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          สวัสดี, {profile?.full_name ?? 'นักเรียน'} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">{todayThai()}</p>
        {profile?.class_name && (
          <p className="text-gray-400 text-xs mt-0.5">ชั้น {profile.class_name}</p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="อัตราการมาเรียน" value={`${rate}%`} sub={`${present}/${all.length} วัน`} icon={BookOpen}   color="green" />
        <StatsCard label="ขาดเรียน"         value={absent}    sub="วัน"                             icon={AlertCircle} color="red" />
        <StatsCard label="มาสาย"            value={late}      sub="วัน"                             icon={Clock}       color="yellow" />
        <StatsCard label="ลา"               value={leave}     sub="วัน"                             icon={FileCheck}   color="blue" />
      </div>

      {/* Recent records */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-700">บันทึกล่าสุด</h2>
          <a href="/student/attendance" className="text-sm text-[#1B5E20] hover:underline font-medium">
            ดูทั้งหมด →
          </a>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">
            ยังไม่มีข้อมูลการเข้าเรียน
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">วันที่</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">สถานะ</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recent.map(record => (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 text-gray-700">
                    {new Date(record.date).toLocaleDateString('th-TH', {
                      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-3">
                    <AttendanceBadge status={record.status as AttendanceStatus} />
                  </td>
                  <td className="px-6 py-3 text-gray-500">{record.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
