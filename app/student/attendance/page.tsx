import { createClient } from '../../../lib/supabase/server'
import type { AttendanceStatus, AttendanceRecord } from '../../../lib/types'
import { STATUS_LABEL } from '../../../lib/types'
import MonthFilter from './MonthFilter'

const SUMMARY_STYLE: Record<AttendanceStatus, string> = {
  present: 'bg-green-50 border-green-200 text-green-800',
  absent:  'bg-red-50 border-red-200 text-red-800',
  late:    'bg-yellow-50 border-yellow-200 text-yellow-800',
  leave:   'bg-blue-50 border-blue-200 text-blue-800',
}

export default async function StudentAttendancePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profileData } = await supabase
    .from('profiles')
    .select('full_name, class_name')
    .eq('id', user!.id)
    .single()

  const { data: rows } = await supabase
    .from('attendance')
    .select('id, date, status, note')
    .eq('student_id', user!.id)
    .order('date', { ascending: false })

  const records: AttendanceRecord[] = (rows ?? []).map(r => ({
    id:     r.id,
    date:   r.date,
    status: r.status as AttendanceStatus,
    note:   r.note,
  }))

  const statusList: AttendanceStatus[] = ['present', 'absent', 'late', 'leave']
  const counts = Object.fromEntries(
    statusList.map(s => [s, records.filter(r => r.status === s).length])
  ) as Record<AttendanceStatus, number>

  const rate = records.length > 0
    ? Math.round((counts.present / records.length) * 100)
    : 0

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">ประวัติการเข้าเรียน</h1>
        <p className="text-gray-500 text-sm mt-1">
          {profileData?.full_name}
          {profileData?.class_name && ` — ชั้น ${profileData.class_name}`}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {statusList.map(status => (
          <div
            key={status}
            className={`border rounded-xl px-4 py-3 text-center ${SUMMARY_STYLE[status]}`}
          >
            <p className="text-2xl font-bold">{counts[status]}</p>
            <p className="text-xs font-medium mt-0.5">{STATUS_LABEL[status]}</p>
          </div>
        ))}
      </div>

      {/* Attendance rate bar */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">อัตราการมาเรียน</span>
          <span className={`text-sm font-bold ${rate >= 80 ? 'text-green-700' : 'text-red-600'}`}>
            {rate}%
          </span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${rate >= 80 ? 'bg-green-500' : 'bg-red-500'}`}
            style={{ width: `${rate}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          {rate >= 80
            ? 'ผ่านเกณฑ์การมาเรียน (≥ 80%)'
            : 'ต่ำกว่าเกณฑ์ที่กำหนด (80%)'}
        </p>
      </div>

      {/* Table with month filter */}
      <MonthFilter records={records} />
    </div>
  )
}
