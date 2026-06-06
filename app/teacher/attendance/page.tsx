import { createClient } from '../../../lib/supabase/server'
import AttendanceForm from './AttendanceForm'
import type { Student, ClassRoom } from '../../../lib/types'

export default async function TeacherAttendancePage() {
  const supabase = createClient()

  const { data: studentRows } = await supabase
    .from('profiles')
    .select('id, full_name, class_name')
    .eq('role', 'student')
    .order('class_name')
    .order('full_name')

  const students: Student[] = (studentRows ?? []).map(s => ({
    id:        s.id,
    name:      s.full_name,
    className: s.class_name ?? 'ไม่ระบุห้อง',
  }))

  // ใช้ชื่อห้องเป็น id เพื่อให้ filter ง่าย (id === name)
  const uniqueClassNames = Array.from(new Set(students.map(s => s.className))).sort()
  const classes: ClassRoom[] = [
    { id: 'all', name: 'ทุกห้อง' },
    ...uniqueClassNames.map(name => ({ id: name, name })),
  ]

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">เช็คชื่อนักเรียน</h1>
        <p className="text-gray-500 text-sm mt-1">บันทึกการเข้าเรียนรายวัน</p>
      </div>
      <AttendanceForm students={students} classes={classes} />
    </div>
  )
}
