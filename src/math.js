/* Výpočty pro kurz matiky: zlomky, matice, Jordanova eliminace a dopravní úloha.
   Bez rozhraní, aby šly ověřit testem. */

// ---------- zlomky ----------
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const F = x => typeof x === 'number' ? fr(x) : x;
export const add = (a, b) => fr(F(a).n * F(b).d + F(b).n * F(a).d, F(a).d * F(b).d);
export const mul = (a, b) => fr(F(a).n * F(b).n, F(a).d * F(b).d);
export const sub = (a, b) => add(a, mul(b, -1));
export const div = (a, b) => mul(a, fr(F(b).d, F(b).n));
export const eq = (a, b) => F(a).n * F(b).d === F(b).n * F(a).d;
export const isZero = a => F(a).n === 0;
export const show = a => { const f = F(a), s = f.n < 0 ? '−' : ''; return s + Math.abs(f.n) + (f.d > 1 ? '/' + f.d : ''); };
// „3“, „−2“, „1/2“, „0,5“ → zlomek, jinak null
export function parseNum(s) {
  const t = String(s ?? '').replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
  let m = /^([+-]?\d{1,9})(?:\/([+-]?\d{1,9}))?$/.exec(t);
  if (m) return m[2] !== undefined && +m[2] === 0 ? null : fr(+m[1], m[2] ? +m[2] : 1);
  m = /^([+-]?)(\d{0,7})\.(\d{1,6})$/.exec(t);
  if (!m) return null;
  const d = 10 ** m[3].length;
  return fr((m[1] === '-' ? -1 : 1) * (+(m[2] || 0) * d + +m[3]), d);
}
// desetinné číslo zaokrouhlené aspoň na dvě místa se uzná i u třetin apod.
export function sameNum(src, want) {
  const v = parseNum(src); if (!v) return false;
  if (eq(v, want)) return true;
  const dec = (String(src).split(/[.,]/)[1] || '').trim().length;
  return dec >= 2 && Math.abs(v.n / v.d - F(want).n / F(want).d) <= 0.5 / 10 ** dec + 1e-9;
}

// ---------- matice ----------
export const matAdd = (A, B) => A.map((r, i) => r.map((x, j) => x + B[i][j]));
export const matMul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
export const transpose = A => A[0].map((_, j) => A.map(r => r[j]));
// jeden krok Jordanovy eliminace s klíčovým prvkem [r, c]
export function jordan(M, r, c) {
  const key = M[r].map(x => div(x, M[r][c]));
  return M.map((row, i) => i === r ? key : row.map((x, j) => sub(x, mul(row[c], key[j]))));
}
export function reduce(M, cols = M[0].length) {
  let R = M.map(r => r.map(F)), row = 0;
  for (let c = 0; c < cols && row < R.length; c++) {
    const p = R.findIndex((r, i) => i >= row && !isZero(r[c]));
    if (p < 0) continue;
    [R[p], R[row]] = [R[row], R[p]];
    R = jordan(R, row++, c);
  }
  return R;
}
export const rank = (M, cols) => reduce(M, cols).filter(r => r.slice(0, cols).some(x => !isZero(x))).length;
// hotovo, když má každý ze sloupců neznámých jedinou jedničku a každá je v jiném řádku
export function solvedRows(M, n) {
  const rows = [];
  for (let c = 0; c < n; c++) {
    const nz = M.map((r, i) => i).filter(i => !isZero(M[i][c]));
    if (nz.length !== 1 || !eq(M[nz[0]][c], 1) || rows.includes(nz[0])) return null;
    rows.push(nz[0]);
  }
  return rows;
}

// ---------- dopravní úloha ----------
const sum = a => a.reduce((x, y) => x + y, 0);
export const key = (i, j) => i + ',' + j;
export function vogelState(T) {
  return { T, x: {}, a: T.a.slice(), b: T.b.slice(), rows: T.a.map((_, i) => i), cols: T.b.map((_, j) => j) };
}
// rozdíl dvou nejmenších sazeb v každém ještě nevyškrtnutém řádku a sloupci
export function penalties(st) {
  const d = xs => { const s = xs.slice().sort((p, q) => p - q); return s.length > 1 ? s[1] - s[0] : null; };
  const r = {}, c = {};
  for (const i of st.rows) r[i] = d(st.cols.map(j => st.T.c[i][j]));
  for (const j of st.cols) c[j] = d(st.rows.map(i => st.T.c[i][j]));
  return { r, c, max: Math.max(...Object.values(r), ...Object.values(c)) };
}
// pole, která Vogelova metoda v tomhle kroku dovolí (při shodě rozdílů jich je víc)
export function vogelMoves(st) {
  const p = penalties(st), out = new Set();
  for (const i of st.rows) if (p.r[i] === p.max) { const m = Math.min(...st.cols.map(j => st.T.c[i][j])); st.cols.forEach(j => st.T.c[i][j] === m && out.add(key(i, j))); }
  for (const j of st.cols) if (p.c[j] === p.max) { const m = Math.min(...st.rows.map(i => st.T.c[i][j])); st.rows.forEach(i => st.T.c[i][j] === m && out.add(key(i, j))); }
  return out;
}
export const vogelDone = st => !st.rows.length || !st.cols.length;
export function allocate(st, i, j) {
  const q = Math.min(st.a[i], st.b[j]), n = { ...st, x: { ...st.x, [key(i, j)]: q }, a: st.a.slice(), b: st.b.slice() };
  n.a[i] -= q; n.b[j] -= q;
  n.rows = st.rows.filter(k => n.a[k] > 0); n.cols = st.cols.filter(k => n.b[k] > 0);
  return n;
}
// zbývá jediný řádek nebo sloupec: není z čeho vybírat, zbytek se jen dopíše
export function fillRest(st) {
  while (!vogelDone(st) && (st.rows.length === 1 || st.cols.length === 1)) st = allocate(st, st.rows[0], st.cols[0]);
  return st;
}
export function vogel(T) {
  let st = fillRest(vogelState(T));
  while (!vogelDone(st)) { const [i, j] = [...vogelMoves(st)][0].split(',').map(Number); st = fillRest(allocate(st, i, j)); }
  return st.x;
}
export function northWest(T) {
  const a = T.a.slice(), b = T.b.slice(), x = {};
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    const q = Math.min(a[i], b[j]); x[key(i, j)] = q; a[i] -= q; b[j] -= q;
    if (!a[i]) i++; else j++;
    if (i < a.length && !a[i]) i++;
    if (j < b.length && !b[j]) j++;
  }
  return x;
}
export const cost = (T, x) => sum(Object.entries(x).map(([k, q]) => { const [i, j] = k.split(',').map(Number); return q * T.c[i][j]; }));
export const regular = (T, x) => Object.keys(x).length === T.a.length + T.b.length - 1;
// u₁ = 0 a pro obsazená pole u + v = c
export function potentials(T, x) {
  const u = T.a.map(() => null), v = T.b.map(() => null), ks = Object.keys(x).map(k => k.split(',').map(Number));
  u[0] = 0;
  for (let go = true; go;) {
    go = false;
    for (const [i, j] of ks) {
      if (u[i] !== null && v[j] === null) { v[j] = T.c[i][j] - u[i]; go = true; }
      else if (v[j] !== null && u[i] === null) { u[i] = T.c[i][j] - v[j]; go = true; }
    }
  }
  return { u, v };
}
// u + v − c pro neobsazená pole; optimum, když nic není kladné
export function tests(T, x) {
  const { u, v } = potentials(T, x), out = {};
  T.a.forEach((_, i) => T.b.forEach((_, j) => { if (!(key(i, j) in x)) out[key(i, j)] = u[i] + v[j] - T.c[i][j]; }));
  return out;
}
// uzavřený obvod z neobsazeného pole: [start, −, +, −, …]
export function loop(x, start) {
  const ks = Object.keys(x), [si, sj] = start.split(',').map(Number);
  const walk = (cell, byCol, used) => {
    const [i, j] = cell.split(',').map(Number);
    if (used.length > 1 && !byCol && i === si) return used;
    for (const k of ks) {
      if (used.includes(k)) continue;
      const [a, b] = k.split(',').map(Number);
      if (byCol ? b !== j : a !== i) continue;
      const r = walk(k, !byCol, used.concat(k)); if (r) return r;
    }
    return null;
  };
  return walk(si + ',' + sj, true, [start]);
}
export const theta = (x, lp) => Math.min(...lp.filter((_, k) => k % 2).map(k => x[k]));
export function shift(x, lp) {
  const t = theta(x, lp), n = { ...x };
  let gone = false;
  lp.forEach((k, i) => { n[k] = (n[k] || 0) + (i % 2 ? -t : t); if (i % 2 && !n[k] && !gone) { delete n[k]; gone = true; } });
  return n;
}
