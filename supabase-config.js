// Shared Supabase settings for registration, login, reset and account pages.
// The publishable key is designed to be public. Never put a secret / service_role key here.
const SUPABASE_URL = 'https://rdjubsgylufoptamcnpo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_I3HeOL-IG_BXcXAPg5zkNQ_MZvdXgTn';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
