/* Malý tabulkový kalkulátor: vzorce jako v Excelu, česky i anglicky, oddělovač ; nebo ,
   Buňky jsou objekt { A1: 5, B1: 'text', C1: '=A1*2' }. Výpočet je čistá funkce, takže jde testovat. */
export class Err { constructor(code) { this.code = code; } toString() { return this.code; } }
const E = c => new Err(c), VALUE = '#HODNOTA!', DIV = '#DĚLENÍ_NULOU!', NAME = '#NÁZEV?', REF = '#ODKAZ!', SYNTAX = '#ZÁPIS!', CYCLE = '#DOKOLA!', NUMERR = '#ČÍSLO!', SPILL = '#PŘESAH!';
export const WHY = {
  [VALUE]: 'Vzorec počítá s textem, nebo nesedí velikost oblastí.', [DIV]: 'Dělíš nulou nebo prázdnou buňkou.', [NAME]: 'Takovou funkci neznám, zkontroluj její název.', [REF]: 'Odkaz ukazuje mimo tabulku. Nechybí ti před ním $?',
  [SYNTAX]: 'Vzorec není celý, zkontroluj závorky a znaménka.', [CYCLE]: 'Vzorec odkazuje sám na sebe.', [NUMERR]: 'Z těchhle čísel to spočítat nejde.', [SPILL]: 'Výsledek má víc buněk a některá z nich je už obsazená.'
};
export const colName = c => { let s = ''; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
export const addr = (r, c) => colName(c) + (r + 1);
export const at = a => { const m = /^([A-Z]+)(\d+)$/.exec(a); return [+m[2] - 1, [...m[1]].reduce((s, x) => s * 26 + x.charCodeAt(0) - 64, 0) - 1]; };

/* ---------- čtení vzorce ---------- */
const TOK = /\s*(?:("(?:[^"]|"")*")|(\d+(?:[.,]\d+)?|\.\d+)|(\$?[A-Za-z]{1,2}\$?\d+)(?![\p{L}\d.(])|([\p{L}][\p{L}\d.]*)|(<=|>=|<>|[-+*/^&=<>();,:%]))/uy;
function tokens(src) {
  const s = src.replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/[„“”]/g, '"'), out = []; let i = 0;
  while (i < s.length) {
    if (!s.slice(i).trim()) break;
    TOK.lastIndex = i; const m = TOK.exec(s); if (!m) throw E(SYNTAX);
    i = TOK.lastIndex;
    if (m[1]) out.push({ s: m[1].slice(1, -1).replace(/""/g, '"') }); else if (m[2]) out.push({ n: Number(m[2].replace(',', '.')) });
    else if (m[3]) out.push({ ref: m[3].toUpperCase().replace(/\$/g, '') }); else if (m[4]) out.push({ id: m[4].toUpperCase() }); else out.push({ op: m[5] });
  }
  return out;
}
function parse(src) {
  const t = tokens(src); let i = 0;
  const op = (...o) => t[i] && o.includes(t[i].op) ? t[i++].op : null;
  const bin = (next, ...ops) => () => { let a = next(), o; while ((o = op(...ops))) a = { o, a, b: next() }; return a; };
  const atom = () => {
    const x = t[i++]; if (!x) throw E(SYNTAX);
    if ('n' in x || 's' in x) return x;
    if (x.ref) { if (op(':')) { const y = t[i++]; if (!y || !y.ref) throw E(SYNTAX); return { from: x.ref, to: y.ref }; } return x; }
    if (x.id) {
      if (!op('(')) { if (/^(TRUE|PRAVDA)$/.test(x.id)) return { n: true }; if (/^(FALSE|NEPRAVDA)$/.test(x.id)) return { n: false }; throw E(NAME); }
      const args = []; if (!op(')')) { do args.push(t[i] && [';', ',', ')'].includes(t[i].op) ? { n: null } : cmp()); while (op(';', ',')); if (!op(')')) throw E(SYNTAX); }
      return { f: x.id, args };
    }
    if (x.op === '(') { const e = cmp(); if (!op(')')) throw E(SYNTAX); return e; }
    throw E(SYNTAX);
  };
  const post = () => { let a = atom(); while (op('%')) a = { o: '/', a, b: { n: 100 } }; return a; };
  const neg = () => { if (op('-')) return { o: '*', a: { n: -1 }, b: neg() }; if (op('+')) return neg(); return post(); };
  const pow = bin(neg, '^'), mul = bin(pow, '*', '/'), sum = bin(mul, '+', '-'), cat = bin(sum, '&'), cmp = bin(cat, '=', '<>', '<', '>', '<=', '>=');
  const e = cmp(); if (i < t.length) throw E(SYNTAX); return e;
}

/* ---------- funkce ---------- */
const isM = Array.isArray, mat = x => isM(x) ? x : [[x]], flat = xs => xs.flatMap(x => isM(x) ? x.flat() : [x]);
const num = x => { if (x instanceof Err) throw x; if (x === null || x === '') return 0; if (typeof x === 'boolean') return +x; if (typeof x === 'number') return x; throw E(VALUE); };
// čísla z oblastí; text a prázdné buňky se jako v Excelu přeskočí
const nums = xs => flat(xs).filter(x => { if (x instanceof Err) throw x; return typeof x === 'number'; });
const some = a => { if (!a.length) throw E(DIV); return a; };
const okNum = x => { if (!Number.isFinite(x)) throw E(NUMERR); return x; };
const full = x => mat(x).map(r => r.map(v => { if (v instanceof Err) throw v; if (typeof v !== 'number') throw E(VALUE); return v; }));
function each(f, ...xs) {
  const ms = xs.map(mat), R = Math.max(...ms.map(m => m.length)), C = Math.max(...ms.map(m => m[0].length));
  const get = (m, r, c) => { const y = m.length === 1 ? m[0] : m[r], v = y && (y.length === 1 ? y[0] : y[c]); return v === undefined ? E(VALUE) : v; };
  const out = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => { try { return f(...ms.map(m => get(m, r, c))); } catch (e) { if (e instanceof Err) return e; throw e; } }));
  return R === 1 && C === 1 ? out[0][0] : out;
}
function gauss(A) { // vrátí { det, inv }
  const n = A.length; if (A.some(r => r.length !== n)) throw E(VALUE);
  const M = A.map((r, i) => r.concat(r.map((_, j) => +(i === j)))); let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return { det: 0, inv: null };
    if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; det = -det; }
    const d = M[c][c]; det *= d; M[c] = M[c].map(x => x / d);
    for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c]; M[r] = M[r].map((x, j) => x - k * M[c][j]); }
  }
  return { det, inv: M.map(r => r.slice(n)) };
}
const round = (x, d) => { const k = 10 ** num(d); return Math.sign(x) * Math.round(Math.abs(num(x)) * k + 1e-9) / k; };
const sum = a => a.reduce((x, y) => x + y, 0);
const F = {
  SUM: a => sum(nums(a)), PRODUCT: a => nums(a).reduce((x, y) => x * y, 1), MIN: a => Math.min(...some(nums(a))), MAX: a => Math.max(...some(nums(a))), COUNT: a => nums(a).length,
  AVERAGE: a => { const n = some(nums(a)); return sum(n) / n.length; }, GEOMEAN: a => { const n = some(nums(a)); if (n.some(x => x <= 0)) throw E(NUMERR); return Math.exp(sum(n.map(Math.log)) / n.length); },
  SUMPRODUCT: a => { const m = a.map(mat); if (m.some(x => x.length !== m[0].length || x[0].length !== m[0][0].length)) throw E(VALUE); return sum(m[0].flatMap((r, i) => r.map((_, j) => m.reduce((p, x) => { const v = x[i][j]; if (v instanceof Err) throw v; return p * (typeof v === 'number' ? v : 0); }, 1)))); },
  MMULT: ([a, b]) => { const A = full(a), B = full(b); if (A[0].length !== B.length) throw E(VALUE); return A.map(r => B[0].map((_, j) => sum(r.map((x, k) => x * B[k][j])))); },
  MINVERSE: ([a]) => { const { inv } = gauss(full(a)); if (!inv) throw E(NUMERR); return inv; }, MDETERM: ([a]) => gauss(full(a)).det, TRANSPOSE: ([a]) => { const A = mat(a); return A[0].map((_, j) => A.map(r => r[j])); },
  ABS: ([a]) => each(x => Math.abs(num(x)), a), SQRT: ([a]) => each(x => okNum(Math.sqrt(num(x))), a), POWER: ([a, b]) => each((x, y) => okNum(num(x) ** num(y)), a, b), ROUND: ([a, d = 0]) => each(round, a, d),
  AND: a => flat(a).every(x => !!num(x)), OR: a => flat(a).some(x => !!num(x)),
  SMALL: ([a, k]) => { const n = nums([a]).sort((x, y) => x - y)[num(k) - 1]; if (n === undefined) throw E(NUMERR); return n; }, LARGE: ([a, k]) => { const n = nums([a]).sort((x, y) => y - x)[num(k) - 1]; if (n === undefined) throw E(NUMERR); return n; },
  MATCH: ([v, a, t = 1]) => { const f = flat([a]), i = num(t) === 0 ? f.indexOf(v) : f.reduce((p, x, k) => typeof x === 'number' && x <= v ? k : p, -1); if (i < 0) throw E(VALUE); return i + 1; },
  INDEX: ([a, r, c]) => { const m = mat(a), v = c === undefined ? (m.length === 1 ? m[0][num(r) - 1] : (m[num(r) - 1] || [])[0]) : (m[num(r) - 1] || [])[num(c) - 1]; if (v === undefined) throw E(REF); return v; }
};
const CZ = { SUMA: 'SUM', SOUČIN: 'PRODUCT', POČET: 'COUNT', PRŮMĚR: 'AVERAGE', 'SOUČIN.SKALÁRNÍ': 'SUMPRODUCT', 'SOUČIN.MATIC': 'MMULT', INVERZE: 'MINVERSE', DETERMINANT: 'MDETERM', TRANSPOZICE: 'TRANSPOSE', ODMOCNINA: 'SQRT', ZAOKROUHLIT: 'ROUND', A: 'AND', NEBO: 'OR', POZVYHLEDAT: 'MATCH', KDYŽ: 'IF' };
const OP = { '+': (a, b) => num(a) + num(b), '-': (a, b) => num(a) - num(b), '*': (a, b) => num(a) * num(b), '/': (a, b) => { const x = num(a), y = num(b); if (!y) throw E(DIV); return x / y; }, '^': (a, b) => okNum(num(a) ** num(b)), '&': (a, b) => { for (const x of [a, b]) if (x instanceof Err) throw x; return String(a ?? '') + String(b ?? ''); } };
const CMP = { '=': (a, b) => a === b, '<>': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
for (const k in CMP) OP[k] = (a, b) => { for (const x of [a, b]) if (x instanceof Err) throw x; return CMP[k](a ?? 0, b ?? 0); };

function run(e, get) {
  if ('n' in e) return e.n; if ('s' in e) return e.s; if (e.ref) return get(e.ref);
  if (e.from) { const [r1, c1] = at(e.from), [r2, c2] = at(e.to), out = []; for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) { const row = []; for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) row.push(get(addr(r, c))); out.push(row); } return out; }
  if (e.o) return each(OP[e.o], run(e.a, get), run(e.b, get));
  const f = Object.hasOwn(CZ, e.f) ? CZ[e.f] : e.f;
  if (f === 'IF') { const c = run(e.args[0], get); if (isM(c)) return each((q, a, b) => num(q) ? a : b, c, run(e.args[1], get), e.args[2] ? run(e.args[2], get) : false); return num(c) ? run(e.args[1], get) : e.args[2] ? run(e.args[2], get) : false; }
  if (f === 'IFERROR') { let v; try { v = run(e.args[0], get); } catch (x) { if (!(x instanceof Err)) throw x; v = x; } return v instanceof Err ? run(e.args[1], get) : v; }
  if (!Object.hasOwn(F, f)) throw E(NAME);
  if (!e.args.length) throw E(SYNTAX);
  return F[f](e.args.map(a => run(a, get)));
}

/* Co je v buňce napsané: číslo (i s čárkou, zlomkem nebo procenty), text, nebo vzorec */
export const isFormula = x => typeof x === 'string' && /^\s*=/.test(x);
export function read(x) {
  if (typeof x !== 'string') return x ?? null;
  const s = x.trim().replace(/[−–]/g, '-'); if (!s) return null;
  if (/^[-+]?(\d[\d\u00a0 ]*([.,]\d+)?|[.,]\d+)%?$/.test(s)) { const n = Number(s.replace(/[\s\u00a0%]/g, '').replace(',', '.')); return s.endsWith('%') ? n / 100 : n; }
  const m = /^(-?\d+)\/([1-9]\d*)$/.exec(s); return m ? m[1] / m[2] : x.trim();
}
/* Spočítá všechno. Vrátí { v: hodnoty podle adres, spill: { adresa: adresa vzorce, ze kterého hodnota přetekla } } */
export function calc(cells) {
  let sp = {}, own = {}, v = {};
  const trees = {}; for (const a in cells) if (isFormula(cells[a])) { try { trees[a] = parse(cells[a].trim().slice(1)); } catch (e) { if (!(e instanceof Err)) throw e; trees[a] = e; } }
  for (let pass = 0; pass < 14; pass++) {
    const memo = {}, busy = new Set(), arr = {};
    const get = a => {
      if (a in memo) return memo[a];
      if (!(a in trees)) return memo[a] = a in cells && read(cells[a]) !== null ? read(cells[a]) : a in sp ? sp[a] : null;
      if (busy.has(a)) return E(CYCLE);
      busy.add(a); let x;
      try { x = trees[a] instanceof Err ? trees[a] : run(trees[a], get); } catch (e) { if (!(e instanceof Err)) throw e; x = e; }
      busy.delete(a);
      if (isM(x)) { arr[a] = x; x = x[0][0]; }
      if (typeof x === 'number' && !Number.isFinite(x)) x = E(NUMERR);
      return memo[a] = x ?? 0;
    };
    for (const a in cells) get(a);
    const nsp = {}, nown = {};
    for (const a in arr) {
      const [r0, c0] = at(a), list = arr[a].flatMap((r, i) => r.map((x, j) => [addr(r0 + i, c0 + j), x])).slice(1);
      if (list.some(([k]) => k in cells && read(cells[k]) !== null || k in nsp)) { memo[a] = E(SPILL); continue; }
      for (const [k, x] of list) { nsp[k] = x ?? 0; nown[k] = a; }
    }
    v = memo; const same = Object.keys(nsp).length === Object.keys(sp).length && Object.keys(nsp).every(k => Object.is(nsp[k], sp[k]) || String(nsp[k]) === String(sp[k]));
    sp = nsp; own = nown; if (same) break;
  }
  const out = { ...sp }; for (const a in v) if (v[a] !== null) out[a] = v[a];
  return { v: out, spill: own };
}
/* Vzorec posunutý o dr řádků a dc sloupců, jako když ho v Excelu roztáhneš. Zamčené části ($) zůstanou. */
export function shift(src, dr, dc) {
  if (!isFormula(src)) return src;
  return src.split(/("(?:[^"]|"")*")/).map((part, i) => i % 2 ? part : part.replace(/(?<![\p{L}\d.$])(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![\p{L}\d.(])/gu, (_, a, c, b, r) => {
    const [r0, c0] = at(c.toUpperCase() + r), nr = b ? r0 : r0 + dr, nc = a ? c0 : c0 + dc;
    return nr < 0 || nc < 0 ? '#ODKAZ!' : a + colName(nc) + b + (nr + 1);
  })).join('');
}
// F4: A1 → $A$1 → A$1 → $A1 → A1
export const lock = ref => { const [, a, c, b, r] = /^(\$?)([A-Za-z]+)(\$?)(\d+)$/.exec(ref); return a && b ? c + '$' + r : b ? '$' + c + r : a ? c + r : '$' + c + '$' + r; };
export const text = x => x === null || x === undefined ? '' : x instanceof Err ? x.code : typeof x === 'number' ? String(+x.toFixed(4)).replace('.', ',').replace('-', '−').replace(/^−0$/, '0') : x === true ? 'PRAVDA' : x === false ? 'NEPRAVDA' : String(x);
export const same = (got, want) => typeof want === 'number' ? typeof got === 'number' && Math.abs(got - want) <= Math.max(0.0051, Math.abs(want) * 1e-4) : typeof got === 'string' && typeof want === 'string' && got.trim().toLowerCase() === want.toLowerCase();
// blok zkopírovaný z Excelu: řádky a sloupce oddělené tabulátorem
export const fromClipboard = t => t.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(r => r.split('\t'));
