import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

const CITIES = ['London', 'Madrid', 'Paris'];
const ROLES = ['offering', 'looking'];

// Server-side validation + insert. We use the service role here so we can
// also (later) run server logic, but we strictly validate every field first.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // --- validate ---
  if (!ROLES.includes(body.role)) return bad('role');
  if (!CITIES.includes(body.city)) return bad('city');
  if (!body.name || String(body.name).length > 120) return bad('name');
  if (!body.contact || String(body.contact).length > 200) return bad('contact');

  const clean = {
    role: body.role,
    city: body.city,
    name: String(body.name).slice(0, 120),
    contact: String(body.contact).slice(0, 200),
    hood: str(body.hood, 200),
    type: str(body.type, 80),
    start_date: dateOrNull(body.start),
    end_date: dateOrNull(body.end),
    price: numOrNull(body.price),
    nego: str(body.nego, 40),
    share: str(body.share, 200),
    gender: str(body.gender, 40),
    flex: str(body.flex, 60),
    note: str(body.note, 1000),
    photos: Array.isArray(body.photos) ? body.photos.slice(0, 12).map((u) => String(u).slice(0, 500)) : [],
  };

  const sb = supabaseAdmin();
  const { error } = await sb.from('responses').insert(clean);
  if (error) {
    return NextResponse.json({ error: 'Could not save' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

function bad(field) {
  return NextResponse.json({ error: `Invalid field: ${field}` }, { status: 400 });
}
function str(v, max) {
  if (v == null) return null;
  return String(v).slice(0, max);
}
function numOrNull(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}
function dateOrNull(v) {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d) ? null : v;
}
