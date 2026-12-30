/* Záloha pokroku jako krátký textový kód (pro počítače, kde se mažou data prohlížeče) */
import { APP_NAME } from './name.js';

const PREFIX = 'DBT1-';

// {'sql1:0':1, 'sql1:5':1} → {sql1: '0.5'}
const pack = set => {
  const g = {};
  for (const k of Object.keys(set || {})) {
    const [l, i] = k.split(':');
    (g[l] = g[l] || []).push((+i).toString(36));
  }
  for (const l in g) g[l] = g[l].join('.');
  return g;
};
const unpack = g => {
  const set = {};
  for (const l of Object.keys(g || {})) for (const i of String(g[l]).split('.')) if (i) set[l + ':' + parseInt(i, 36)] = 1;
  return set;
};

const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export function encodeProgress(S) {
  const L = {};
  for (const [id, st] of Object.entries(S.lessons || {})) L[id] = st.best != null ? [st.done || 0, st.best] : [st.done || 0];
  const o = { x: S.xp || 0, s: S.streak || 0, l: S.last, d: S.day, y: S.dayXp || 0, L, o: pack(S.ok), w: pack(S.wrong), e: (S.exams || []).map(e => e.pts != null ? [e.d, e.pct, e.pts] : [e.d, e.pct]) };
  return PREFIX + b64(JSON.stringify(o));
}

export function decodeProgress(code) {
  const c = String(code || '').replace(/\s+/g, '');
  if (!c.startsWith(PREFIX)) throw new Error('Tohle není kód zálohy z aplikace ' + APP_NAME + ' (má začínat „' + PREFIX + '“).');
  let o;
  try { o = JSON.parse(unb64(c.slice(PREFIX.length))); } catch (e) { throw new Error('Kód je poškozený nebo neúplný. Zkopíruj ho celý.'); }
  if (!o || typeof o !== 'object' || typeof o.L !== 'object') throw new Error('Kód je poškozený nebo neúplný. Zkopíruj ho celý.');
  const lessons = {};
  for (const [id, a] of Object.entries(o.L)) lessons[id] = a.length > 1 ? { done: +a[0] || 0, best: +a[1] } : { done: +a[0] || 0 };
  return { xp: +o.x || 0, streak: +o.s || 0, last: o.l || null, day: o.d || null, dayXp: +o.y || 0, lessons, ok: unpack(o.o), wrong: unpack(o.w), exams: (o.e || []).map(([d, pct, pts]) => pts != null ? { d, pct, pts } : { d, pct }) };
}
