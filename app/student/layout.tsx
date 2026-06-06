import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import Sidebar from '../../components/Sidebar'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'student') redirect('/login')

  return (
    <div className="flex min-h-screen">
      <Sidebar role="student" name={profile.full_name} />
      <main className="flex-1 bg-gray-50 overflow-auto">{children}</main>
    </div>
  )
}
