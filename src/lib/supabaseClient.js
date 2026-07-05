import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Loud, obvious error instead of a silent blank screen.
  // eslint-disable-next-line no-console
  console.error(
    'Missing Supabase env vars. Create a .env file (copy .env.example) ' +
    'with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart `npm run dev`.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
