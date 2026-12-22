/* Sloučení postupu ze dvou zařízení. Porovnává se s posledním společným stavem (base),
   takže se XP sčítají, nic se nepočítá dvakrát a smazání se přenese taky. */
import { encodeProgress, decodeProgress } from './backup.js';

export const emptyProgress = () => ({ xp: 0, streak: 0, last: null, day: null, dayXp: 0, lessons: {}, wrong: {}, ok: {}, exams: [] });
export const normalize = S => decodeProgress(encodeProgress(S));
export const hasProgress = S => S.xp > 0 || [S.lessons, S.ok, S.wrong].some(o => Object.keys(o || {}).length > 0);

const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
const canon = v => JSON.stringify(sorted(v));
export const same = (a, b) => canon(normalize(a)) === canon(normalize(b));

const keysOf = (...os) => [...new Set(os.flatMap(o => Object.keys(o)))];

function mergeSet(b, l, r) {
  const out = {};
  for (const k of keysOf(l, r)) {
    if (l[k] && r[k]) out[k] = 1;
    else if (!b || !b[k]) out[k] = 1; // přibylo jen na jedné straně; jinak bylo na jedné straně smazáno
  }
  return out;
}

function mergeLessons(b, l, r) {
  const out = {};
  for (const id of keysOf(l, r)) {
    const x = l[id], y = r[id], o = b && b[id];
    if (!x || !y) { if (!o || canon(o) !== canon(x || y)) out[id] = { ...(x || y) }; continue; }
    const done = b ? Math.max(x.done, y.done, x.done + y.done - (o ? o.done : 0)) : Math.max(x.done, y.done);
    const best = Math.max(x.best ?? -1, y.best ?? -1);
    out[id] = best >= 0 ? { done, best } : { done };
  }
  return out;
}

function mergeExams(b, l, r) {
  // stejný výsledek ve stejný den může nastat víckrát, proto se počítají výskyty
  const count = a => { const m = {}; for (const e of a || []) { const k = canon(e); m[k] = (m[k] || 0) + 1; } return m; };
  const cb = count(b), cl = count(l), cr = count(r), out = [];
  for (const k of keysOf(cr, cl)) {
    const x = cl[k] || 0, y = cr[k] || 0;
    const n = b ? Math.max(0, x + y - (cb[k] || 0)) : Math.max(x, y);
    for (let i = 0; i < n; i++) out.push(JSON.parse(k));
  }
  return out.sort((a, c) => (a.d < c.d ? -1 : a.d > c.d ? 1 : 0)).slice(-20);
}

/* base = stav po poslední synchronizaci tohoto zařízení (null = ještě neproběhla) */
export function mergeProgress(base, local, remote) {
  const l = normalize(local), r = normalize(remote), b = base ? normalize(base) : null;
  if (b && same(b, r)) return l;
  if (b && same(b, l)) return r;
  const add = (x, y, o) => b ? Math.max(0, x + y - o) : Math.max(x, y);
  const out = emptyProgress();
  out.xp = add(l.xp, r.xp, b ? b.xp : 0);
  if (l.last === r.last) { out.last = l.last; out.streak = Math.max(l.streak, r.streak); }
  else { const n = (l.last || '') > (r.last || '') ? l : r; out.last = n.last; out.streak = n.streak; }
  if (l.day === r.day) { out.day = l.day; out.dayXp = add(l.dayXp, r.dayXp, b && b.day === l.day ? b.dayXp : 0); }
  else { const n = (l.day || '') > (r.day || '') ? l : r; out.day = n.day; out.dayXp = n.dayXp; }
  out.lessons = mergeLessons(b && b.lessons, l.lessons, r.lessons);
  out.ok = mergeSet(b && b.ok, l.ok, r.ok);
  out.wrong = mergeSet(b && b.wrong, l.wrong, r.wrong);
  out.exams = mergeExams(b && b.exams, l.exams, r.exams);
  return out;
}
