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
// přibližné číslo: { f: hodnota, dec: počet míst, tol: povolená odchylka }
export const ap = (f, dec = 2, tol) => ({ f, dec, tol: tol ?? 0.6 / 10 ** dec });
const dec = a => { const s = Math.abs(a.f).toFixed(a.dec); return (a.f < 0 && +s ? '−' : '') + (a.dec ? s.replace(/\.?0+$/, '') : s).replace('.', ','); };
export const show = a => { if (a && a.f !== undefined) return dec(a); const f = F(a), s = f.n < 0 ? '−' : ''; return s + Math.abs(f.n) + (f.d > 1 ? '/' + f.d : ''); };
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
  if (want && want.f !== undefined) return Math.abs(v.n / v.d - want.f) <= want.tol + 1e-9;
  if (eq(v, want)) return true;
  const places = (String(src).split(/[.,]/)[1] || '').trim().length;
  return places >= 2 && Math.abs(v.n / v.d - F(want).n / F(want).d) <= 0.5 / 10 ** places + 1e-9;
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

// indexová metoda: nejnižší sazba z nevyškrtnutých; fiktivní dodavatel (T.fict = řádek) až nakonec
export function indexMoves(st) {
  const cells = []; for (const i of st.rows) for (const j of st.cols) cells.push([i, j]);
  const real = cells.filter(([i]) => i !== st.T.fict), use = real.length ? real : cells;
  const m = Math.min(...use.map(([i, j]) => st.T.c[i][j]));
  return new Set(use.filter(([i, j]) => st.T.c[i][j] === m).map(([i, j]) => key(i, j)));
}
// prázdná pole, kam u degenerovaného plánu patří eps: nesmí z nich jít uzavřít obvod
export const epsCells = (T, x) => T.a.flatMap((_, i) => T.b.map((_, j) => key(i, j))).filter(k => !(k in x) && !loop(x, k));

// ---------- simplex ----------
/* lp: { max, c: [ceny x], rows: [{ a: [...], rel: 0 ≤ | 1 ≥ | 2 =, b }] }; pomocné proměnné mají prohibitivní sazbu 1000 */
export const BIG = 1000;
export function simplexStart(lp) {
  const n = lp.c.length, names = lp.c.map((_, i) => 'x' + (i + 1)), c = lp.c.slice(), basis = [], extra = [];
  lp.rows.forEach((r, i) => { if (r.rel !== 2) { names.push('d' + (names.filter(x => x[0] === 'd').length + 1)); c.push(0); extra.push([i, r.rel ? -1 : 1]); if (!r.rel) basis[i] = names.length - 1; } });
  lp.rows.forEach((r, i) => { if (r.rel) { names.push('p' + (names.filter(x => x[0] === 'p').length + 1)); c.push(lp.max ? -BIG : BIG); extra.push([i, 1]); basis[i] = names.length - 1; } });
  const A = lp.rows.map((r, i) => r.a.concat(extra.map(([k, v]) => k === i ? v : 0), r.b).map(x => F(x)));
  return { max: lp.max, n, names, c, basis, A };
}
// z_j − c_j pro všechny sloupce, poslední je hodnota účelové funkce
export function zc(st) {
  return st.A[0].map((_, j) => sub(st.A.reduce((s, r, i) => add(s, mul(st.c[st.basis[i]], r[j])), fr(0)), j < st.c.length ? st.c[j] : 0));
}
const val = f => f.n / f.d;
export function entering(st) {
  const z = zc(st).slice(0, -1).map(v => st.max ? -val(v) : val(v)), m = Math.max(...z);
  return m <= 1e-9 ? [] : z.map((v, j) => Math.abs(v - m) < 1e-9 ? j : -1).filter(j => j >= 0);
}
export const omegas = (st, j) => st.A.map(r => val(r[j]) > 0 ? div(r[r.length - 1], r[j]) : null);
export function leaving(st, j) {
  const w = omegas(st, j), m = Math.min(...w.map(x => x ? val(x) : Infinity));
  return m === Infinity ? [] : w.map((x, i) => x && val(x) === m ? i : -1).filter(i => i >= 0);
}
export const pivotMoves = st => new Set(entering(st).flatMap(j => leaving(st, j).map(i => key(i, j))));
export const pivot = (st, i, j) => ({ ...st, A: jordan(st.A, i, j), basis: st.basis.map((b, k) => k === i ? j : b) });
export function simplex(lp, limit = 12) {
  let st = simplexStart(lp); const path = [st];
  for (let k = 0; k < limit; k++) { const m = [...pivotMoves(st)]; if (!m.length) break; st = pivot(st, ...m[0].split(',').map(Number)); path.push(st); }
  return path;
}
// hodnoty všech proměnných podle jména
export const values = st => Object.fromEntries(st.names.map((n, j) => { const i = st.basis.indexOf(j); return [n, i < 0 ? fr(0) : st.A[i][st.A[i].length - 1]]; }));
export const objective = st => zc(st)[st.c.length];

// ---------- okružní problém ----------
export const tspState = D => ({ D, next: {}, rows: D.map((_, i) => i), cols: D.map((_, i) => i) });
// pole, která předčasně uzavřou okruh (včetně zpětného chodu), jsou zakázaná
export function tspFree(st, i, j) {
  if (i === j || !st.rows.includes(i) || !st.cols.includes(j)) return false;
  let e = j; while (e in st.next) e = st.next[e];
  return e !== i || Object.keys(st.next).length === st.D.length - 1;
}
export function tspPenalties(st) {
  const d = xs => { const s = xs.sort((a, b) => a - b); return s.length > 1 ? s[1] - s[0] : s[0]; }, r = {}, c = {};
  for (const i of st.rows) r[i] = d(st.cols.filter(j => tspFree(st, i, j)).map(j => st.D[i][j]));
  for (const j of st.cols) c[j] = d(st.rows.filter(i => tspFree(st, i, j)).map(i => st.D[i][j]));
  return { r, c, max: Math.max(...Object.values(r), ...Object.values(c)) };
}
export function tspMoves(st) {
  const p = tspPenalties(st), out = new Set(), low = cells => { const m = Math.min(...cells.map(([i, j]) => st.D[i][j])); cells.forEach(([i, j]) => st.D[i][j] === m && out.add(key(i, j))); };
  for (const i of st.rows) if (p.r[i] === p.max) low(st.cols.filter(j => tspFree(st, i, j)).map(j => [i, j]));
  for (const j of st.cols) if (p.c[j] === p.max) low(st.rows.filter(i => tspFree(st, i, j)).map(i => [i, j]));
  return out;
}
export const tspGo = (st, i, j) => ({ ...st, next: { ...st.next, [i]: j }, rows: st.rows.filter(k => k !== i), cols: st.cols.filter(k => k !== j) });
export const tour = next => { const t = [0]; while (next[t[t.length - 1]] !== undefined && t.length <= Object.keys(next).length) t.push(next[t[t.length - 1]]); return t; };
export const tourLen = (D, t) => t.slice(1).reduce((s, x, k) => s + D[t[k]][x], 0);
export function neighbour(D, s) { const t = [s]; while (t.length < D.length) { const i = t[t.length - 1]; t.push(D.map((_, j) => j).filter(j => !t.includes(j)).sort((a, b) => D[i][a] - D[i][b])[0]); } return t.concat(s); }
// Mayerova metoda: okruh začíná nejvzdálenějším místem od centra, pak nejbližší místo k už vybraným
export const mayerState = (D, cap) => ({ D, cap, tours: [[]], left: D.map((_, i) => i).slice(1) });
export function mayerMoves(st) {
  const t = st.tours[st.tours.length - 1], from = t.length ? t : [0], cells = from.flatMap(i => st.left.map(j => [i, j])), pick = t.length ? Math.min : Math.max;
  const m = pick(...cells.map(([i, j]) => st.D[i][j]));
  return new Set(cells.filter(([i, j]) => st.D[i][j] === m).map(([i, j]) => key(i, j)));
}
export function mayerGo(st, j) {
  const tours = st.tours.map((t, k) => k === st.tours.length - 1 ? t.concat(j) : t), left = st.left.filter(k => k !== j);
  if (left.length && tours[tours.length - 1].length === st.cap) tours.push([]);
  return { ...st, tours, left };
}

// ---------- hry, rozhodování, kritéria ----------
export const saddle = A => { const r = A.map(x => Math.min(...x)), c = A[0].map((_, j) => Math.max(...A.map(x => x[j]))); return { r, c, low: Math.max(...r), high: Math.min(...c) }; };
export const best = (a, min) => { const m = (min ? Math.min : Math.max)(...a); return a.map((x, i) => Math.abs(x - m) < 1e-9 ? i : -1).filter(i => i >= 0); };
export const regret = A => A.map(r => r.map((x, j) => Math.max(...A.map(q => q[j])) - x));
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const geoWeights = A => { const g = A.map(r => Math.pow(r.reduce((s, x) => s * x, 1), 1 / r.length)), t = sum(g); return { g, w: g.map(x => x / t) }; };
export const lambdaMax = (A, w) => sum(A.map((r, i) => dot(r, w) / w[i])) / A.length;
