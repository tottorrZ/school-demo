import type { Student, AttendanceRecord, ClassRoom } from './types'

export const MOCK_CLASSES: ClassRoom[] = [
  { id: 'c1', name: 'ม.4/1' },
  { id: 'c2', name: 'ม.4/2' },
  { id: 'c3', name: 'ม.5/1' },
]

export const MOCK_STUDENTS: Student[] = [
  { id: 's01', name: 'สมชาย ใจดี',        className: 'ม.4/1' },
  { id: 's02', name: 'สมหญิง รักเรียน',   className: 'ม.4/1' },
  { id: 's03', name: 'มานี มีนา',         className: 'ม.4/1' },
  { id: 's04', name: 'วิชัย เก่งมาก',     className: 'ม.4/1' },
  { id: 's05', name: 'นภา ฟ้าสวย',       className: 'ม.4/1' },
  { id: 's06', name: 'ประยุทธ ตั้งใจ',    className: 'ม.4/1' },
  { id: 's07', name: 'กานดา สดใส',       className: 'ม.4/1' },
  { id: 's08', name: 'เอกชัย ขยัน',      className: 'ม.4/1' },
  { id: 's09', name: 'พิมพ์ใจ งามเนตร',  className: 'ม.4/1' },
  { id: 's10', name: 'ธนกฤต มั่นคง',     className: 'ม.4/1' },
]

const today = new Date().toISOString().split('T')[0]

export const MOCK_ATTENDANCE_TODAY: (AttendanceRecord & { studentName: string })[] = [
  { id: 'a01', date: today, status: 'present', note: null, studentName: 'สมชาย ใจดี' },
  { id: 'a02', date: today, status: 'present', note: null, studentName: 'สมหญิง รักเรียน' },
  { id: 'a03', date: today, status: 'late',    note: 'รถติด', studentName: 'มานี มีนา' },
  { id: 'a04', date: today, status: 'absent',  note: null, studentName: 'วิชัย เก่งมาก' },
  { id: 'a05', date: today, status: 'present', note: null, studentName: 'นภา ฟ้าสวย' },
  { id: 'a06', date: today, status: 'leave',   note: 'ป่วย', studentName: 'ประยุทธ ตั้งใจ' },
  { id: 'a07', date: today, status: 'present', note: null, studentName: 'กานดา สดใส' },
  { id: 'a08', date: today, status: 'present', note: null, studentName: 'เอกชัย ขยัน' },
  { id: 'a09', date: today, status: 'late',    note: null, studentName: 'พิมพ์ใจ งามเนตร' },
  { id: 'a10', date: today, status: 'absent',  note: null, studentName: 'ธนกฤต มั่นคง' },
]

export const MOCK_STUDENT_HISTORY: AttendanceRecord[] = [
  { id: 'h01', date: '2025-06-06', status: 'present', note: null },
  { id: 'h02', date: '2025-06-05', status: 'present', note: null },
  { id: 'h03', date: '2025-06-04', status: 'late',    note: 'รถติด' },
  { id: 'h04', date: '2025-06-03', status: 'absent',  note: null },
  { id: 'h05', date: '2025-06-02', status: 'present', note: null },
  { id: 'h06', date: '2025-05-30', status: 'leave',   note: 'ป่วย มีใบรับรองแพทย์' },
  { id: 'h07', date: '2025-05-29', status: 'present', note: null },
  { id: 'h08', date: '2025-05-28', status: 'present', note: null },
  { id: 'h09', date: '2025-05-27', status: 'late',    note: null },
  { id: 'h10', date: '2025-05-26', status: 'present', note: null },
  { id: 'h11', date: '2025-05-23', status: 'present', note: null },
  { id: 'h12', date: '2025-05-22', status: 'absent',  note: null },
]
