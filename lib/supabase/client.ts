'use client'
import { createBrowserClient } from '@supabase/ssr'

// TODO: Add real Supabase credentials to .env.local
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
