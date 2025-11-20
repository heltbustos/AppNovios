import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qrwaqzifkrtsretxiuso.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyd2Fxemlma3J0c3JldHhpdXNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MDk3NzEsImV4cCI6MjA3OTE4NTc3MX0.7Na2WtJ2-Cn1mivFKaTs_ibZa-pMfnSP8xF9QHBrAo0'

export const supabase = createClient(supabaseUrl, supabaseKey)
