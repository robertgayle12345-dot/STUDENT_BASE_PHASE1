import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const SUPABASE_URL = 'https://pfqprvcpdrgtezmlwddz.supabase.co'
const SUPABASE_KEY = 'sb_publishable_4gylzI5P8tQkrnTJVp3Tbg_EDIYX9e2'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
