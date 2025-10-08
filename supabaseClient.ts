import { createClient } from '@supabase/supabase-js'

// These are the details for YOUR Supabase project.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// This creates the client object that the rest of our app will use to talk to Supabase.
export const supabase = createClient(supabaseUrl, supabaseAnonKey)