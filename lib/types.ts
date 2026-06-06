export type UserRole = 'teacher' | 'student'

// 'leave' ตรงกับ DB schema (present/absent/late/leave)
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave'

export type Student = {
  id: string        // UUID จาก profiles
  name: string      // full_name
  className: string // class_name
}

export type AttendanceRecord = {
  id: string
  date: string
  status: AttendanceStatus
  note: string | null
}

export type ClassRoom = {
  id: string
  name: string
}

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: 'มาเรียน',
  absent:  'ขาดเรียน',
  late:    'มาสาย',
  leave:   'ลา',
}

export const STATUS_COLOR: Record<AttendanceStatus, string> = {
  present: 'bg-green-100 text-green-800',
  absent:  'bg-red-100 text-red-800',
  late:    'bg-yellow-100 text-yellow-800',
  leave:   'bg-blue-100 text-blue-800',
}
