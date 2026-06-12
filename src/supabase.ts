import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ttjtjeelbfdxsbmcyamg.supabase.co'
const supabaseAnonKey = 'sb_publishable_6wxNo_bgECkcdukygfVXRw_mjPDbnGT'

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)