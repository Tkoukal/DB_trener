/* Pomůcky, ze kterých se skládají úlohy kurzu matiky (náhodná čísla, tabulky, texty). */
import { show, fr, ap, rank, regular, key } from './math.js';

export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const nz = (a, b) => { let x; do x = R(a, b); while (!x); return x; };
export const one = a => a[R(0, a.length - 1)];
export const M = (m, n, a = -4, b = 6) => Array.from({ length: m }, () => Array.from({ length: n }, () => R(a, b)));
export const until = (f, ok) => { for (let i = 0; i < 40000; i++) { const x = f(); if (ok(x)) return x; } throw new Error('Úlohu se nepodařilo vytvořit'); };
export const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
export const mc = (q, o, a, ex) => ({ t: 'mc', q, o, a, ex });
export const m = (q, gen) => ({ t: 'm', q, gen });
export const h = t => ({ h: t }), inp = a => ({ a });
export const asInputs = A => A.map(r => r.map(inp));
export const par = x => { const f = typeof x === 'number' ? fr(x) : x; return f.n < 0 ? '(' + show(f) + ')' : show(f); };

export const xs = n => Array.from({ length: n }, (_, i) => 'x' + sub(i + 1));
export function equation(row) {
  const n = row.length - 1; let s = '';
  for (let j = 0; j < n; j++) { const c = row[j]; if (!c) continue; s += (s ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x' + sub(j + 1); }
  return s + ' = ' + show(row[n]);
}
// soustava s celočíselným řešením
export function system(n) {
  const sol = Array.from({ length: n }, () => nz(-3, 5));
  const A = until(() => M(n, n, -2, 4), A => rank(A, n) === n && A[0][0] && A.every(r => r.filter(Boolean).length > 1));
  return { sol, S: A.map(r => r.concat(r.reduce((s, a, j) => s + a * sol[j], 0))) };
}
export function echelon(r) { return [0, 1, 2].map(i => [0, 1, 2, 3].map(j => i >= r ? 0 : j < i ? 0 : j === i ? 1 : i < r && j < r ? 0 : R(-3, 5))); }
export function tableau(k) {
  const E = echelon(k === '1' ? 3 : 2);
  if (k === '0') E[2][3] = nz(-5, 6);
  return { E, r: rank(E, 3), e: rank(E, 4) };
}

export const REL = ['≤', '≥', '='];
export const sel = (o, a) => ({ s: o, a });
export function transport(mm, n, step = 5) {
  return until(() => {
    const a = Array.from({ length: mm }, () => R(4, 14) * step), S = a.reduce((x, y) => x + y, 0), b = [];
    let rest = S / step;
    for (let j = 0; j < n - 1; j++) { const q = R(2, Math.max(2, Math.floor(rest / (n - j) * 1.5))); b.push(q * step); rest -= q; }
    b.push(rest * step);
    return { a, b, c: Array.from({ length: mm }, () => Array.from({ length: n }, () => R(2, 15))) };
  }, T => T.b.every(x => x >= 2 * step));
}
export const plan = (mm, n, f, ok = () => true) => { const [T, x] = until(() => { const T = transport(mm, n); return [T, f(T)]; }, ([T, x]) => regular(T, x) && ok(T, x)); return { T, x }; };
export const D = i => 'VD' + sub(i + 1), S = j => 'S' + sub(j + 1);
export const cname = k => { const [i, j] = k.split(',').map(Number); return D(i) + '–' + S(j); };
export const maxOf = o => Math.max(...Object.values(o));

// doplňky pro další kapitoly
export const g = (kind, q, rows, hint, ex, more = {}) => ({ ui: 'grid', kind, q, rows, hint, ex, ...more });
export const pickOne = (kind, q, o, a, hint, ex, more = {}) => ({ ui: 'mc', kind, q, o, a, hint, ex, ...more });
export const num = x => Number.isInteger(x) ? x : ap(x, 2);
export const val = x => ({ v: typeof x === 'number' ? num(x) : x });
export const cz = x => show(num(x));
// tabulka s nadpisy: sloupce, názvy řádků, hodnoty
export const tab = (cols, names, A, corner = '') => [[h(corner)].concat(cols.map(h)), ...A.map((r, i) => [h(names[i])].concat(r.map(val)))];
export const shuffled = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const uniq = a => new Set(a.map(String)).size === a.length;
