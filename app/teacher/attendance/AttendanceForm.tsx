'use client'
import { useState, useEffect } from 'react'
import { CheckCircle2, Edit2, Save, X, Loader2, AlertCircle } from 'lucide-react'
import { createClient } from '../../../lib/supabase/client'
import { saveAttendanceAction } from './actions'
import type { Student, ClassRoom, AttendanceStatus } from '../../../lib/types'
import { STATUS_LABEL } from '../../../lib/types'
import AttendanceBadge from '../../../components/AttendanceBadge'

type Props = { students: Student[]; classes: ClassRoom[] }

// สีของ <select> dropdown ตาม status ที่เลือก
const SELECT_STYLE: Record<AttendanceStatus, string> = {
  present: 'bg-green-50 border-green-300 text-green-800 focus:ring-green-400',
  absent:  'bg-red-50 border-red-300 text-red-800 focus:ring-red-400',
  late:    'bg-yellow-50 border-yellow-300 text-yellow-800 focus:ring-yellow-400',
  leave:   'bg-blue-50 border-blue-300 text-blue-800 focus:ring-blue-400',
}

const SUMMARY_STYLE = {
  present: { card: 'bg-green-50 border-green-200',  num: 'text-green-700', sub: 'text-green-500' },
  absent:  { card: 'bg-red-50 border-red-200',      num: 'text-red-700',   sub: 'text-red-500' },
  late:    { card: 'bg-yellow-50 border-yellow-200', num: 'text-yellow-700', sub: 'text-yellow-500' },
  leave:   { card: 'bg-blue-50 border-blue-200',    num: 'text-blue-700',  sub: 'text-blue-500' },
}

const ALL_STATUSES: AttendanceStatus[] = ['present', 'absent', 'late', 'leave']

export default function AttendanceForm({ students, classes }: Props) {
  const today = new Date().toISOString().split('T')[0]

  // ค่าปัจจุบันของ form
  const [date, setDate]           = useState(today)
  const [classId, setClassId]     = useState(classes.find(c => c.id !== 'all')?.id ?? 'all')
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({})
  const [notes, setNotes]         = useState<Record<string, string>>({})

  // โหมดการแสดงผล
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving]   = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savedTime, setSavedTime] = useState<string | null>(null)

  // student IDs ที่มี record อยู่ใน DB แล้วสำหรับวันที่ปัจจุบัน
  const [dbRecordIds, setDbRecordIds] = useState<Set<string>>(new Set())

  // snapshot สำหรับ cancel กลับ
  const [snapshot, setSnapshot]   = useState<{
    attendance: Record<string, AttendanceStatus>
    notes: Record<string, string>
  } | null>(null)

  // ----------------------- derived -----------------------
  const filteredStudents = !classId || classId === 'all'
    ? students
    : students.filter(s => s.className === classId)

  // ห้องที่เลือกมีข้อมูลใน DB แล้วหรือยัง
  const hasRecords  = filteredStudents.some(s => dbRecordIds.has(s.id))
  const isViewMode  = !isLoading && hasRecords && !isEditing
  const isEditMode  = !isLoading && hasRecords && isEditing
  const isNewMode   = !isLoading && !hasRecords
  const canEditForm = isEditMode || isNewMode

  const counts = {
    present: filteredStudents.filter(s => attendance[s.id] === 'present').length,
    absent:  filteredStudents.filter(s => attendance[s.id] === 'absent').length,
    late:    filteredStudents.filter(s => attendance[s.id] === 'late').length,
    leave:   filteredStudents.filter(s => attendance[s.id] === 'leave').length,
  }

  // ----------------------- effects -----------------------
  useEffect(() => {
    async function load() {
      setIsLoading(true)
      setIsEditing(false)
      setSaveError(null)
      setSavedTime(null)

      const supabase = createClient()
      const { data } = await supabase
        .from('attendance')
        .select('student_id, status, note')
        .eq('date', date)

      const statusMap: Record<string, AttendanceStatus> = {}
      const noteMap: Record<string, string>             = {}
      const recordIds = new Set<string>()

      data?.forEach(r => {
        if (r.status in STATUS_LABEL) {
          statusMap[r.student_id] = r.status as AttendanceStatus
          recordIds.add(r.student_id)
        }
        if (r.note) noteMap[r.student_id] = r.note
      })

      // ค่า default 'present' สำหรับคนที่ยังไม่มี record
      const full = Object.fromEntries(students.map(s => [s.id, statusMap[s.id] ?? 'present']))
      setAttendance(full)
      setNotes(noteMap)
      setDbRecordIds(recordIds)
      setSnapshot({ attendance: { ...full }, notes: { ...noteMap } })
      setIsLoading(false)
    }
    load()
  }, [date, students])

  // ----------------------- handlers -----------------------
  function handleStartEdit() {
    setSnapshot({ attendance: { ...attendance }, notes: { ...notes } })
    setIsEditing(true)
    setSaveError(null)
  }

  function handleCancelEdit() {
    if (snapshot) {
      setAttendance(snapshot.attendance)
      setNotes(snapshot.notes)
    }
    setIsEditing(false)
    setSaveError(null)
  }

  async function handleSave() {
    if (filteredStudents.length === 0) return
    setIsSaving(true)
    setSaveError(null)

    try {
      await saveAttendanceAction(
        filteredStudents.map(s => ({
          student_id: s.id,
          date,
          status:     attendance[s.id] ?? 'present',
          note:       notes[s.id] || undefined,
        }))
      )
      // อัพเดต dbRecordIds หลัง save สำเร็จ
      const updated = new Set(dbRecordIds)
      filteredStudents.forEach(s => updated.add(s.id))
      setDbRecordIds(updated)
      setSnapshot({ attendance: { ...attendance }, notes: { ...notes } })
      setIsEditing(false)
      setSavedTime(new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }))
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setIsSaving(false)
    }
  }

  // ----------------------- render -----------------------
  return (
    <div className="space-y-4">

      {/* ── Filter bar ── */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">วันที่</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              disabled={isSaving}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E20] disabled:opacity-60"
            />
          </div>
          {classes.length > 0 && (
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">ห้องเรียน</label>
              <select
                value={classId}
                onChange={e => setClassId(e.target.value)}
                disabled={isSaving}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E20] disabled:opacity-60"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Status indicator */}
          <div className="ml-auto flex items-center gap-2">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            ) : hasRecords ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-green-700">
                <CheckCircle2 className="w-4 h-4" />
                บันทึกแล้ว
                {savedTime && (
                  <span className="text-gray-400 font-normal text-xs">เวลา {savedTime}</span>
                )}
              </span>
            ) : (
              <span className="text-sm text-gray-400">ยังไม่ได้บันทึก</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ALL_STATUSES.map(status => {
          const s = SUMMARY_STYLE[status]
          const count = counts[status]
          const pct   = filteredStudents.length > 0
            ? Math.round((count / filteredStudents.length) * 100)
            : 0
          return (
            <div key={status} className={`border rounded-xl px-4 py-3 ${s.card}`}>
              <p className={`text-3xl font-bold ${s.num}`}>{count}</p>
              <p className="text-xs font-medium text-gray-700 mt-0.5">{STATUS_LABEL[status]}</p>
              <p className={`text-xs mt-1 ${s.sub}`}>{pct}% จาก {filteredStudents.length} คน</p>
            </div>
          )
        })}
      </div>

      {/* ── Student table ── */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/75 flex flex-col items-center justify-center z-10 gap-2">
            <Loader2 className="w-7 h-7 text-[#1B5E20] animate-spin" />
            <p className="text-sm text-gray-500">กำลังโหลด...</p>
          </div>
        )}

        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-5 py-3.5 text-gray-500 font-medium w-12">ที่</th>
              <th className="text-left px-5 py-3.5 text-gray-500 font-medium">ชื่อ-นามสกุล</th>
              {classId === 'all' && (
                <th className="text-left px-5 py-3.5 text-gray-500 font-medium w-24">ห้อง</th>
              )}
              <th className="text-left px-5 py-3.5 text-gray-500 font-medium w-36">สถานะ</th>
              <th className="text-left px-5 py-3.5 text-gray-500 font-medium w-44">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={classId === 'all' ? 5 : 4}
                    className="px-5 py-14 text-center text-gray-400 text-sm">
                  ไม่มีนักเรียนในห้องนี้
                </td>
              </tr>
            ) : (
              filteredStudents.map((student, i) => {
                const status = attendance[student.id] ?? 'present'
                return (
                  <tr key={student.id}
                      className={`transition-colors ${canEditForm ? 'hover:bg-gray-50' : ''}`}>
                    <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">{student.name}</td>

                    {classId === 'all' && (
                      <td className="px-5 py-3 text-gray-500 text-xs">{student.className}</td>
                    )}

                    {/* Status: dropdown (edit/new) หรือ badge (view) */}
                    <td className="px-5 py-3">
                      {canEditForm ? (
                        <select
                          value={status}
                          onChange={e =>
                            setAttendance(prev => ({
                              ...prev,
                              [student.id]: e.target.value as AttendanceStatus,
                            }))
                          }
                          className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium
                            focus:outline-none focus:ring-1 ${SELECT_STYLE[status]}`}
                        >
                          {ALL_STATUSES.map(s => (
                            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                          ))}
                        </select>
                      ) : (
                        <AttendanceBadge status={status} />
                      )}
                    </td>

                    {/* Note: input (edit/new) หรือ text (view) */}
                    <td className="px-5 py-3">
                      {canEditForm ? (
                        <input
                          type="text"
                          value={notes[student.id] ?? ''}
                          onChange={e =>
                            setNotes(prev => ({ ...prev, [student.id]: e.target.value }))
                          }
                          placeholder="หมายเหตุ..."
                          className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg
                            focus:outline-none focus:ring-1 focus:ring-[#1B5E20]"
                        />
                      ) : (
                        <span className="text-gray-500 text-xs">
                          {notes[student.id] || '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer actions ── */}
      <div className="flex items-center justify-between min-h-[40px]">
        {/* Error */}
        <div>
          {saveError && (
            <p className="flex items-center gap-1.5 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {saveError}
            </p>
          )}
        </div>

        <div className="flex gap-3 ml-auto">
          {/* View mode → แก้ไข button */}
          {isViewMode && (
            <button
              onClick={handleStartEdit}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-300
                text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              แก้ไขการเช็คชื่อ
            </button>
          )}

          {/* Edit mode → ยกเลิก */}
          {isEditMode && (
            <button
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-300
                text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              ยกเลิก
            </button>
          )}

          {/* Edit / New mode → บันทึก */}
          {canEditForm && (
            <button
              onClick={handleSave}
              disabled={isSaving || filteredStudents.length === 0}
              className="flex items-center gap-2 bg-[#1B5E20] hover:bg-green-900 disabled:opacity-50
                text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              {isSaving ? (
                <><Loader2 className="w-4 h-4 animate-spin" />กำลังบันทึก...</>
              ) : (
                <><Save className="w-4 h-4" />บันทึกการเช็คชื่อ</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
