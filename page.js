'use client';

import { useState, useEffect } from 'react';
import { I18N, THEMES, money, CITY_FLAG } from '@/lib/i18n';
import { supabaseBrowser } from '@/lib/supabase';

const STATUS_KEYS = ['todo', 'contacted', 'talking', 'matched', 'dropped'];
const STATUS_T = { todo: 'stTodo', contacted: 'stContacted', talking: 'stTalking', matched: 'stMatched', dropped: 'stDropped' };
const STATUS_COLOR = { todo: 'var(--muted)', contacted: 'var(--warn)', talking: 'var(--talk)', matched: 'var(--ok)', dropped: 'var(--bad)' };
const CITIES = ['London', 'Madrid', 'Paris'];

export default function Admin() {
  const [lang, setLang] = useState('en');
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');

  const [tab, setTab] = useState('resp');
  const [cityFilter, setCityFilter] = useState('all');
  const [rows, setRows] = useState([]);
  const [matches, setMatches] = useState({});
  const [statusMap, setStatusMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState('');

  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const sb = supabaseBrowser();

  // restore session on load
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // load data once logged in
  useEffect(() => { if (session) loadAll(); }, [session]);

  async function login(e) {
    e.preventDefault();
    setErr('');
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pass });
    if (error) setErr(t('loginBad'));
  }
  async function logout() { await sb.auth.signOut(); setSession(null); }

  async function authedFetch(url, opts = {}) {
    const token = session?.access_token;
    return fetch(url, { ...opts, headers: { ...(opts.headers || {}), authorization: `Bearer ${token}` } });
  }

  async function loadAll() {
    setLoading(true); setLoadErr('');
    try {
      const [r1, r2] = await Promise.all([
        authedFetch('/api/admin/responses'),
        authedFetch('/api/admin/matches'),
      ]);
      if (!r1.ok || !r2.ok) throw new Error('load');
      const d1 = await r1.json();
      const d2 = await r2.json();
      setRows(d1.rows || []);
      setMatches(d2.matches || {});
      setStatusMap(d2.statusMap || {});
    } catch {
      setLoadErr(t('errLoad'));
    }
    setLoading(false);
  }

  async function setStatus(pairKey, status) {
    setStatusMap((m) => ({ ...m, [pairKey]: status }));
    await authedFetch('/api/admin/status', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pairKey, status }),
    });
  }

  const citiesToShow = cityFilter === 'all' ? CITIES : [cityFilter];
  const fmtD = (d) => { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? '—' : x.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit', month: 'short' }); };
  const shortType = (x) => (x || '').replace('Room in a shared flat', 'Room').replace('Entire flat', 'Entire');

  // ---------- not logged in ----------
  if (checking) return <div className="wrap"><p className="lead" style={{ marginTop: 40 }}>{t('loading')}</p></div>;

  if (!session) {
    return (
      <div className="wrap stage">
        <div className="topbar">
          <a className="logo" href="/"><span className="key">🔑</span> FlatMatch</a>
          <div className="lang-toggle">
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
            <button className={lang === 'fr' ? 'on' : ''} onClick={() => setLang('fr')}>FR</button>
          </div>
        </div>
        <form className="login-card" onSubmit={login}>
          <h2>🔒 {t('adminLogin')}</h2>
          <div className="field"><label>{t('loginEmail')}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.com" /></div>
          <div className="field"><label>{t('loginPass')}</label><input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" /></div>
          <button className="btn block" type="submit">{t('loginBtn')}</button>
          <div className="login-err">{err}</div>
        </form>
      </div>
    );
  }

  // ---------- logged in ----------
  return (
    <div className="wrap stage">
      <div className="topbar">
        <a className="logo" href="/"><span className="key">🔑</span> FlatMatch</a>
        <div className="topright">
          <div className="lang-toggle">
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
            <button className={lang === 'fr' ? 'on' : ''} onClick={() => setLang('fr')}>FR</button>
          </div>
          <button className="logout" onClick={logout}>{t('logout')}</button>
        </div>
      </div>

      <h1 className="big display" style={{ fontSize: 34 }}>Admin</h1>

      <div className="tabs">
        <button className={`tab ${tab === 'resp' ? 'active' : ''}`} onClick={() => setTab('resp')}>{t('tabResp')}</button>
        <button className={`tab ${tab === 'match' ? 'active' : ''}`} onClick={() => setTab('match')}>{t('tabMatch')}</button>
      </div>

      <div className="filterbar">
        <button className={`fbtn ${cityFilter === 'all' ? 'on' : ''}`} onClick={() => setCityFilter('all')}>{t('all')}</button>
        {CITIES.map((c) => <button key={c} className={`fbtn ${cityFilter === c ? 'on' : ''}`} onClick={() => setCityFilter(c)}>{CITY_FLAG[c]} {c}</button>)}
      </div>

      {loading && <p className="lead">{t('loading')}</p>}
      {loadErr && <div className="empty">{loadErr}</div>}

      {!loading && tab === 'resp' && (
        <ResponsesView citiesToShow={citiesToShow} rows={rows} t={t} fmtD={fmtD} shortType={shortType} />
      )}
      {!loading && tab === 'match' && (
        <MatchesView citiesToShow={citiesToShow} matches={matches} statusMap={statusMap} setStatus={setStatus} t={t} fmtD={fmtD} shortType={shortType} />
      )}
    </div>
  );
}

function ResponsesView({ citiesToShow, rows, t, fmtD, shortType }) {
  const blocks = citiesToShow.map((city) => {
    const inCity = rows.filter((d) => d.city === city);
    if (!inCity.length) return null;
    return (
      <div className="city-block" key={city}>
        <div className="city-head">{CITY_FLAG[city]} {city}<span className="count">{inCity.length} {t('entries')}</span></div>
        {[['offering', t('offering')], ['looking', t('looking')]].map(([role, label]) => {
          const rs = inCity.filter((d) => d.role === role);
          if (!rs.length) return null;
          return (
            <div key={role}>
              <div className="role-head">{label} · {rs.length}</div>
              <table>
                <tbody>
                  <tr><th>{t('fName')}</th><th>{t('fArea')}</th><th>{t('fType')}</th><th>{t('fDates')}</th><th>{role === 'offering' ? t('fPrice') : t('fBudget')}</th><th>{t('fContact')}</th></tr>
                  {rs.map((r) => (
                    <tr key={r.id}>
                      <td className="nm">{r.name}{r.photos?.length ? <span className="pill">📸 {r.photos.length}</span> : null}</td>
                      <td>{r.hood || '—'}</td><td>{shortType(r.type)}</td>
                      <td>{fmtD(r.start_date)} → {fmtD(r.end_date)}</td>
                      <td>{money(r.price, city)}{role === 'offering' && r.nego ? <span className="pill">{r.nego}</span> : null}</td>
                      <td>{r.contact || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    );
  }).filter(Boolean);
  return blocks.length ? <>{blocks}</> : <div className="empty">{t('noResp')}</div>;
}

function MatchesView({ citiesToShow, matches, statusMap, setStatus, t, fmtD, shortType }) {
  const blocks = citiesToShow.map((city) => {
    const pairs = matches[city];
    if (!pairs || !pairs.length) return null;
    const lookers = new Set(pairs.map((p) => p.looking.id)).size;
    const offers = new Set(pairs.map((p) => p.offering.id)).size;
    return (
      <div className="city-block" key={city}>
        <div className="city-head">{CITY_FLAG[city]} {city}<span className="count">{lookers} {t('lookingN')} · {offers} {t('offeringN')}</span></div>
        {pairs.map((m) => {
          const col = m.pct >= 75 ? 'var(--ok)' : m.pct >= 55 ? 'var(--warn)' : 'var(--bad)';
          const verb = m.frictionScore >= 0.85 ? t('matchVeryWell') : (m.pct >= 70 ? t('matchWell') : t('matchPartial'));
          const status = statusMap[m.pairKey] || 'todo';
          return (
            <div className="match" key={m.pairKey}>
              <div className="line">
                <div className="who">{m.looking.name} <small>({t('lookingN')})</small> &nbsp;×&nbsp; {m.offering.name} <small>({t('offeringN')})</small></div>
                <div className="pct" style={{ color: col }}>{m.pct}%</div>
              </div>
              <div className="bar"><i style={{ width: `${m.pct}%`, background: col }} /></div>
              <div className="friction">
                <b>{m.looking.name}</b> {verb} <b>{m.offering.name}</b>,{' '}
                {m.frictionScore >= 0.85 ? t('noBlock') : <>{t('mainFriction')} <b>{t(m.friction)}</b>{m.friction === 'frPrice' ? t('toNegotiate') : ''}.</>}
              </div>
              {m.aiNote && <div className="ainote">🤖 {m.aiNote}</div>}
              <div className="friction" style={{ marginTop: 6, fontSize: 12.5 }}>
                {shortType(m.offering.type)} · {m.offering.hood ? m.offering.hood + ' · ' : ''}{money(m.offering.price, city)} · {fmtD(m.offering.start_date)}→{fmtD(m.offering.end_date)} · {t('fBudget')} {m.looking.name}: {money(m.looking.price, city)}
              </div>
              <div className="status-box">
                <span className="sdot" style={{ background: STATUS_COLOR[status] }} />
                <label>{t('statusLabel')}</label>
                <select value={status} onChange={(e) => setStatus(m.pairKey, e.target.value)}>
                  {STATUS_KEYS.map((k) => <option key={k} value={k}>{t(STATUS_T[k])}</option>)}
                </select>
              </div>
            </div>
          );
        })}
      </div>
    );
  }).filter(Boolean);
  return blocks.length ? <>{blocks}</> : <div className="empty">{t('needBoth')}</div>;
}
