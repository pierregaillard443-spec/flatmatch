import { createClient } from '@supabase/supabase-js';

// The 3 allowed admin emails. Only these accounts may read admin data,
// even if someone else manages to create a Supabase account.
export const ADMIN_EMAILS = [
  'pierregaillard443@gmail.com',
  'contact@loomizz.com',
  'rubenteboul92300@gmail.com',
];

// Verifies the Bearer access token sent by the admin UI.
// Returns the user if valid AND in the allow-list, otherwise null.
export async function verifyAdmin(request) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;

  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user) return null;

  const email = (data.user.email || '').toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) return null;
  return data.user;
}
