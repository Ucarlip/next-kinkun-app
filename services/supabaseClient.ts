import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. ตรวจสอบไฟล์ .env.local ว่ามีการตั้งค่า Supabase URL/KEY ให้ถูกต้อง'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)