import { Users, UserCheck, UserX, Clock } from 'lucide-react'
import { createClient } from '../../lib/supabase/server'
import StatsCard from '../../components/StatsCard'
import AttendanceBadge from '../../components/AttendanceBadge'

function todayThai() {
  return new Date().toLocaleDateString('th-TH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

type AttendanceRow = {
  id: string
  status: string
  note: string | null
  student: { id: string; full_name: string; class_name: string | null } | null
}

export default async function TeacherDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user!.id)
    .single()

  const today = new Date().toISOString().split('T')[0]

  const { data: rawRows } = await supabase
    .from('attendance')
    .select('id, status, note, student:student_id(id, full_name, class_name)')
    .eq('date', today)
    .order('created_at')

  const records: AttendanceRow[] = (rawRows ?? []) as unknown as AttendanceRow[]

  const present = records.filter(r => r.status === 'present').length
  const absent  = records.filter(r => r.status === 'absent').length
  const late    = records.filter(r => r.status === 'late').length
  const leave   = records.filter(r => r.status === 'leave').length
  const total   = records.length

  return (
    <div className="p-6 max-w-6xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          สวัสดี, {profile?.full_name ?? 'คุณครู'} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">{todayThai()}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="นักเรียนทั้งหมด" value={total}   sub="คน" icon={Users}     color="blue" />
        <StatsCard label="มาเรียนวันนี้"   value={present} sub="คน" icon={UserCheck} color="green" />
        <StatsCard label="ขาดเรียน"        value={absent}  sub="คน" icon={UserX}     color="red" />
        <StatsCard label="มาสาย / ลา"      value={late + leave} sub="คน" icon={Clock} color="yellow" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-700">
            การเข้าเรียนวันนี้
            {records[0]?.student?.class_name && (
              <span className="ml-2 text-xs text-gray-400 font-normal">
                {records[0].student.class_name}
              </span>
            )}
          </h2>
          <a href="/teacher/attendance" className="text-sm text-[#1B5E20] hover:underline font-medium">
            เช็คชื่อ →
          </a>
        </div>

        {records.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">
            ยังไม่มีข้อมูลการเช็คชื่อวันนี้
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-gray-500 font-medium">ลำดับ</th>
                  <th className="text-left px-6 py-3 text-gray-500 font-medium">ชื่อ-สกุล</th>
                  <th className="text-left px-6 py-3 text-gray-500 font-medium">ห้อง</th>
                  <th className="text-left px-6 py-3 text-gray-500 font-medium">สถานะ</th>
                  <th className="text-left px-6 py-3 text-gray-500 font-medium">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((record, i) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 text-gray-500">{i + 1}</td>
                    <td className="px-6 py-3 font-medium text-gray-800">
                      {record.student?.full_name ?? '—'}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {record.student?.class_name ?? '—'}
                    </td>
                    <td className="px-6 py-3">
                      <AttendanceBadge status={record.status as import('../../lib/types').AttendanceStatus} />
                    </td>
                    <td className="px-6 py-3 text-gray-500">{record.note ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
