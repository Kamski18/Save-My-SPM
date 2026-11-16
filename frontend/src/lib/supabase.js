import { createClient } from '@supabase/supabase-js'

// Accounts are optional. With no keys the site builds and browses exactly as
// before; the account, challenge, community and analysis pages say so instead
// of throwing.
// `|| {}` keeps this importable outside Vite (node tests) where import.meta.env
// does not exist.
const env = import.meta.env || {}
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY

export const supabaseUrl = url || ''
export const supabaseAnonKey = anonKey || ''
export const supabase = url && anonKey ? createClient(url, anonKey) : null
export const hasSupabase = Boolean(supabase)
