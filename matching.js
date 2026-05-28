// Deterministic matching engine. The AI layer (see app/api/admin/matches)
// can refine the explanation, but the base score is always computed here so
// the system works even without an AI key.

function overlapDays(a1, a2, b1, b2) {
  if (!a1 || !a2 || !b1 || !b2) return null;
  const s = Math.max(+new Date(a1), +new Date(b1));
  const e = Math.min(+new Date(a2), +new Date(b2));
  return e >= s ? Math.round((e - s) / 86400000) : 0;
}

function typeOK(lookType, offType) {
  if (!lookType || lookType === 'No preference') return 1;
  return lookType.includes(offType) ? 1 : 0.45;
}

// looking = the renter row, off = the offer row
export function scoreMatch(looking, off) {
  const dims = [];

  // Type — 30%
  dims.push({ k: 'frType', w: 0.30, s: typeOK(looking.type, off.type) });

  // Budget — 30%
  let bs = 0.6;
  if (off.price != null && looking.price != null) {
    bs = off.price <= looking.price ? 1 : Math.max(0.15, looking.price / off.price);
  }
  dims.push({ k: 'frPrice', w: 0.30, s: bs });

  // Dates — 25%
  let ds = 0.55;
  const ov = overlapDays(looking.start_date, looking.end_date, off.start_date, off.end_date);
  if (ov != null) {
    const want = Math.max(1, (+new Date(looking.end_date) - +new Date(looking.start_date)) / 86400000);
    ds = ov <= 0 ? 0.1 : Math.min(1, ov / Math.min(want, 60));
  }
  dims.push({ k: 'frDates', w: 0.25, s: ds });

  // Flatshare / gender preferences — 15%
  let ps = 0.85;
  const sh = (looking.share || '').toLowerCase();
  if (sh === 'no' && off.type === 'Room in a shared flat') ps = 0.2;
  if (sh.includes('female') && off.gender === 'Male') ps = 0.35;
  if (sh.includes('male') && off.gender === 'Female') ps = 0.35;
  dims.push({ k: 'frPref', w: 0.15, s: ps });

  const pct = Math.round(dims.reduce((a, d) => a + d.w * d.s, 0) * 100);
  dims.sort((a, b) => a.s - b.s);
  return { pct, friction: dims[0].k, frictionScore: dims[0].s };
}

// Build all matches grouped by city, top 3 offers per looker (>=40%).
export function buildMatches(rows) {
  const cities = ['London', 'Madrid', 'Paris'];
  const out = {};
  cities.forEach((city) => {
    const lookers = rows.filter((d) => d.city === city && d.role === 'looking');
    const offers = rows.filter((d) => d.city === city && d.role === 'offering');
    if (!lookers.length || !offers.length) return;
    const pairs = [];
    lookers.forEach((L) => {
      const scored = offers
        .map((o) => ({ off: o, ...scoreMatch(L, o) }))
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3)
        .filter((m) => m.pct >= 40);
      scored.forEach((m) => {
        pairs.push({
          pairKey: `${L.id}__${m.off.id}`,
          looking: L,
          offering: m.off,
          pct: m.pct,
          friction: m.friction,
          frictionScore: m.frictionScore,
        });
      });
    });
    if (pairs.length) out[city] = pairs;
  });
  return out;
}
