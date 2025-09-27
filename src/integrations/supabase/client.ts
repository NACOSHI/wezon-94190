import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://banmotcydwwkhzhtoxwo.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhbm1vdGN5ZHd3a2h6aHRveHdvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEzMzkzNzQsImV4cCI6MjA2NjkxNTM3NH0.EgkluxNEUKgDdP2QIJnXPD_DUrBqd3BjTftUgie_P-E"

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    storage: localStorage
  }
})