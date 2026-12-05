import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error('VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定してください（.env.example 参照）')
}

export const supabase = createClient(url, anonKey)

// ログインメールのリンクで戻ってくる先（GitHub Pages / Vercel どちらでも正しくなる）
export const appUrl = window.location.origin + import.meta.env.BASE_URL
