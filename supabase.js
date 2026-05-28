import { createClient } from '@supabase/supabase-js';

// Browser client: uses the public anon key. Safe to expose.
// Limited by RLS to inserting responses + uploading photos.
export function supabaseBrowser() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// Server client: uses the SECRET service_role key. Bypasses RLS.
// NEVER import this in client components. Server (API routes) only.
export function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
