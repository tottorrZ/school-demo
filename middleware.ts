import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // IMPORTANT: ต้อง rebuild supabaseResponse ทุกครั้งที่มีการ set cookie
  // เพื่อให้ token rotation ทำงานได้ถูกต้อง
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // ใช้ getUser() เสมอ — ไม่ใช้ getSession() ใน middleware
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const isTeacherRoute = pathname.startsWith('/teacher')
  const isStudentRoute = pathname.startsWith('/student')
  const isProtected    = isTeacherRoute || isStudentRoute

  // ยังไม่ได้ login → redirect ไป /login ถ้าเข้า protected route
  if (!user) {
    if (isProtected) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return supabaseResponse
  }

  // login แล้ว → หา role จาก cookie
  // ถ้าไม่มี cookie (เช่น clear browser / cookie ไม่ถูก set ตอน redirect) → query DB เสมอ
  let role = request.cookies.get('user_role')?.value

  if (!role) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    role = profile?.role ?? undefined

    if (role) {
      supabaseResponse.cookies.set('user_role', role, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      })
    }
  }

  // login แล้วแต่เข้า /login → redirect ไป dashboard ตาม role
  if (pathname === '/login') {
    if (role === 'teacher') return NextResponse.redirect(new URL('/teacher', request.url))
    if (role === 'student') return NextResponse.redirect(new URL('/student', request.url))
    // role ไม่ถูกต้อง → อยู่หน้า login ต่อได้ (ให้ logout)
    return supabaseResponse
  }

  // ป้องกัน route ผิด role
  if (isTeacherRoute && role !== 'teacher') {
    const dest = role === 'student' ? '/student' : '/login'
    return NextResponse.redirect(new URL(dest, request.url))
  }
  if (isStudentRoute && role !== 'student') {
    const dest = role === 'teacher' ? '/teacher' : '/login'
    return NextResponse.redirect(new URL(dest, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
