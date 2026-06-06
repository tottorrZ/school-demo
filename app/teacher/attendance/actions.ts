'use server'
import { createClient } from '../../../lib/supabase/server'

type SaveRow = {
  student_id: string
  date: string
  status: string
  note?: string
}

export async function saveAttendanceAction(rows: SaveRow[]) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อน')

  const records = rows.map(r => ({
    student_id:  r.student_id,
    date:        r.date,
    status:      r.status,
    note:        r.note || null,
    recorded_by: user.id,
  }))

  const { error } = await supabase
    .from('attendance')
    .upsert(records, { onConflict: 'student_id,date' })

  if (error) throw new Error(error.message)
}
