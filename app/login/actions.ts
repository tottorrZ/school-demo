'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'

export async function loginAction(formData: FormData) {
  const email    = formData.get('email')    as string
  const password = formData.get('password') as string

  if (!email || !password) {
    redirect('/login?error=' + encodeURIComponent('กรุณากรอกอีเมลและรหัสผ่าน'))
  }

  const supabase = createClient()

  // 1. ยืนยันตัวตน
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !authData.user) {
    redirect('/login?error=' + encodeURIComponent('อีเมลหรือรหัสผ่านไม่ถูกต้อง'))
  }

  // 2. ดึง role จาก profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single()

  const role = profile?.role

  // 3. ตรวจสอบ role ต้องเป็น 'teacher' หรือ 'student' เท่านั้น
  if (role !== 'teacher' && role !== 'student') {
    await supabase.auth.signOut()
    redirect(
      '/login?error=' +
        encodeURIComponent('ไม่พบข้อมูลผู้ใช้ในระบบ หรือ role ไม่ถูกต้อง')
    )
  }

  // 4. เก็บ role ใน cookie เพื่อให้ middleware อ่านได้เร็ว
  cookies().set('user_role', role, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  })

  // 5. redirect ตาม role อย่างชัดเจน — ไม่ใช้ ternary
  if (role === 'teacher') {
    redirect('/teacher')
  }
  redirect('/student')
}

export async function signOutAction() {
  const supabase = createClient()
  await supabase.auth.signOut()
  cookies().delete('user_role')
  redirect('/login')
}
