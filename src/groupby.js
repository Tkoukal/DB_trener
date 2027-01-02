/* Kontrola GROUP BY podle PostgreSQL. SQLite neseskupený sloupec tiše projde, na zkoušce ale takový dotaz skončí chybou.
   Hlásí jen to, co se dá určit jistě: neznámé názvy a výrazy nechává být. */
import { DB } from './data.js';

const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'STRING_AGG', 'ARRAY_AGG', 'LISTAGG', 'GROUP_CONCAT', 'BOOL_AND', 'BOOL_OR', 'STDDEV', 'VARIANCE']);
const JOINS = new Set(['JOIN', 'LEFT', 'RIGHT', 'FULL', 'INNER', 'OUTER', 'CROSS', 'NATURAL', 'ON', 'USING', 'LATERAL']);
// po těchto slovech nemůže následovat alias sloupce bez AS
const OPER = new Set(['SELECT', 'DISTINCT', 'ALL', 'AND', 'OR', 'NOT', 'IN', 'IS', 'LIKE', 'ILIKE', 'BETWEEN', 'CASE', 'WHEN', 'THEN', 'ELSE']);
const UP = s => s.toUpperCase();
// kde klíč není napsaný, je jím první sloupec, pokud se v něm nic neopakuje
const TABLES = Object.fromEntries(Object.entries(DB).map(([n, t]) => [UP(n), { cols: t.cols.map(UP), pk: (t.pk || (new Set(t.rows.map(r => r[0])).size === t.rows.length ? [t.cols[0]] : [])).map(UP) }]));

// { k: 'w' slovo | 's' text | 'n' číslo | 'o' znak | 'q' vnořený dotaz, v: text, raw: původní zápis }
function tokenize(src) {
  const re = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|((?:"[^"]+"|[\p{L}_][\p{L}\p{N}_$]*)(?:\s*\.\s*(?:"[^"]+"|[\p{L}_][\p{L}\p{N}_$]*|\*))*)|(\d+(?:\.\d+)?)|\|\||::|<>|!=|<=|>=|\S/gu;
  const out = [];
  for (const m of src.matchAll(re)) {
    if (/^(--|\/\*)/.test(m[0])) continue;
    if (m[1]) { const raw = m[1].replace(/"|\s/g, ''); out.push({ k: 'w', v: UP(raw), raw }); } else out.push({ k: m[2] ? 'n' : m[0][0] === "'" ? 's' : 'o', v: m[0] });
  }
  return out;
}
const isW = (t, v) => !!t && t.k === 'w' && t.v === v;
const isO = (t, v) => !!t && t.k === 'o' && t.v === v;
function closing(T, i) { let d = 0; for (; i < T.length; i++) { if (isO(T[i], '(')) d++; else if (isO(T[i], ')') && --d === 0) return i; } return T.length; }
function split(T, sep) {
  const out = [[]]; let d = 0;
  for (const t of T) { if (isO(t, '(')) d++; else if (isO(t, ')')) d--; if (!d && sep(t)) out.push([]); else out[out.length - 1].push(t); }
  return out;
}

// vrátí větu s vysvětlením, nebo null
export function groupProblem(src) {
  for (const part of split(tokenize(String(src)), t => isO(t, ';'))) { const e = query(part); if (e) return e; }
  return null;
}

function query(T, ctes = new Set()) {
  ctes = new Set(ctes);
  T.forEach((t, i) => { if (t.k === 'w' && isW(T[i + 1], 'AS') && isO(T[i + 2], '(')) ctes.add(t.v); });
  const flat = [];
  for (let i = 0; i < T.length; i++) {
    if (isO(T[i], '(') && (isW(T[i + 1], 'SELECT') || isW(T[i + 1], 'WITH'))) {
      const j = closing(T, i), e = query(T.slice(i + 1, j), ctes); if (e) return e;
      flat.push({ k: 'q', v: '' }); i = j;
    } else flat.push(T[i]);
  }
  const from = flat.findIndex(t => isW(t, 'SELECT')); if (from < 0) return null;
  const parts = split(flat.slice(from), t => ['UNION', 'INTERSECT', 'EXCEPT', 'MINUS'].includes(t.v) && t.k === 'w');
  for (const p of parts) { const e = select(p[0] && isW(p[0], 'ALL') ? p.slice(1) : p, ctes, parts.length > 1); if (e) return e; }
  return null;
}

function clauses(T) {
  const C = { SELECT: [] }; let cur = C.SELECT, d = 0;
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (isO(t, '(')) d++; else if (isO(t, ')')) d--;
    if (!d && t.k === 'w') {
      if (t.v === 'SELECT') continue;
      if (['FROM', 'WHERE', 'HAVING', 'LIMIT', 'OFFSET', 'FETCH', 'WINDOW'].includes(t.v)) { cur = C[t.v] = []; continue; }
      if ((t.v === 'GROUP' || t.v === 'ORDER') && isW(T[i + 1], 'BY')) { cur = C[t.v] = []; i++; continue; }
    }
    cur.push(t);
  }
  return C;
}

function sources(T, ctes) {
  const out = []; let want = true, d = 0;
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (want && isO(t, '(')) continue;
    if (want && (t.k === 'q' || (t.k === 'w' && !JOINS.has(t.v)))) {
      let a = T[i + 1]; if (isW(a, 'AS')) { i++; a = T[i + 1]; }
      const known = t.k === 'w' && !ctes.has(t.v) ? TABLES[t.v.replace(/^.*\./, '')] : null;
      const alias = a && a.k === 'w' && !JOINS.has(a.v);
      if (alias) i++;
      out.push({ name: alias ? a.v : t.v, cols: known ? known.cols : null, pk: known ? known.pk : null });
      want = false; continue;
    }
    if (isO(t, '(')) d++; else if (isO(t, ')')) d = Math.max(0, d - 1);
    else if (!d && (isO(t, ',') || isW(t, 'JOIN'))) want = true;
  }
  return out;
}

function select(T, ctes, union) {
  const C = clauses(T), src = sources(C.FROM || [], ctes);
  // sloupec → { c: název, s: tabulky, ze kterých může být }; null = není to sloupec
  const col = t => {
    if (!t || t.k !== 'w') return null;
    const dot = t.v.lastIndexOf('.'), c = t.v.slice(dot + 1);
    const s = src.filter(x => dot < 0 ? x.cols && x.cols.includes(c) : x.name === t.v.slice(0, dot).replace(/^.*\./, ''));
    return s.length ? { c, s } : null;
  };
  if (C.SELECT[0] && isW(C.SELECT[0], 'DISTINCT')) { C.SELECT.shift(); if (isW(C.SELECT[0], 'ON')) return null; }
  const items = split(C.SELECT, t => isO(t, ',')).map(x => {
    const n = x.length, last = x[n - 1], prev = x[n - 2];
    if (n > 1 && isW(prev, 'AS')) return { x: x.slice(0, -2), as: last.v };
    if (n > 1 && last.k === 'w' && !last.v.includes('.') && last.v !== 'END' && (prev.k !== 'o' || prev.v === ')') && !(prev.k === 'w' && OPER.has(prev.v))) return { x: x.slice(0, -1), as: last.v };
    return { x, as: null };
  });
  const isAgg = (X, i) => X[i].k === 'w' && AGG.has(X[i].v) && isO(X[i + 1], '(') && !isW(X[closing(X, i + 1) + 1], 'OVER');
  const anyAgg = X => X.some((_, i) => isAgg(X, i));
  const order = union ? [] : split(C.ORDER || [], t => isO(t, ','));
  if (!C.GROUP && !C.HAVING && !items.some(i => anyAgg(i.x)) && !order.some(anyAgg)) return null;
  if ((C.GROUP || []).some(t => t.k === 'w' && ['ROLLUP', 'CUBE', 'SETS'].includes(t.v))) return null;

  const key = X => X.map(t => t.k === 'w' ? t.v.replace(/^.*\./, '') : t.v).join(' ');
  const groups = (C.GROUP ? split(C.GROUP, t => isO(t, ',')) : []).filter(g => g.length).map(g => {
    while (isO(g[0], '(') && closing(g, 0) === g.length - 1) g = g.slice(1, -1);
    if (g.length !== 1) return g;
    if (g[0].k === 'n') return (items[g[0].v - 1] || { x: g }).x;
    const a = !col(g[0]) && items.find(i => i.as === g[0].v);
    return a ? a.x : g;
  }).flatMap(g => g.some(t => isO(t, ',')) ? split(g, t => isO(t, ',')) : [g]);
  const gcols = groups.filter(g => g.length === 1).map(g => col(g[0])).filter(Boolean), gkeys = groups.filter(g => g.length > 1).map(key);
  const grouped = c => gcols.some(g => g.c === c.c && g.s.some(s => c.s.includes(s)));
  // podle celého primárního klíče jsou jednoznačné i ostatní sloupce tabulky
  const byKey = s => s.pk && s.pk.length > 0 && s.pk.every(p => grouped({ c: p, s: [s] }));
  const bad = (X, where) => {
    for (let i = 0; i < X.length; i++) {
      const g = groups.find(g => g.length > 1 && gkeys.includes(key(X.slice(i, i + g.length))) && key(X.slice(i, i + g.length)) === key(g));
      if (g) { i += g.length - 1; continue; }
      if (isAgg(X, i)) { i = closing(X, i + 1); if (isW(X[i + 1], 'FILTER')) i = closing(X, i + 2); continue; }
      if (isW(X[i], 'AS') || isO(X[i], '::')) { i++; continue; }
      if (isO(X[i + 1], '(')) continue;
      const c = col(X[i]);
      if (!c) {
        if (where === 'HAVING' && X[i].k === 'w' && items.some(t => t.as === X[i].v)) return 'V HAVING nejde použít vlastní název sloupce ' + X[i].raw + '. PostgreSQL ho tam ještě nezná, napiš místo něj celý výpočet.';
        continue;
      }
      if (c.c === '*' ? c.s.every(byKey) : grouped(c) || c.s.some(byKey)) continue;
      return tell(X[i].raw, where);
    }
    return null;
  };
  const tell = (name, where) => C.GROUP
    ? (name === '*' ? 'SELECT * vypisuje i sloupce, které nejsou' : 'Sloupec ' + name + ' je v ' + where + ', ale není') + ' v GROUP BY ani v agregační funkci. PostgreSQL na zkoušce takový dotaz odmítne. ' + (name === '*' ? 'Vypiš jen sloupce, podle kterých seskupuješ.' : 'Přidej ho do GROUP BY.')
    : (name === '*' ? 'SELECT *' : 'Sloupec ' + name) + ' nejde kombinovat s agregační funkcí bez GROUP BY. PostgreSQL takový dotaz odmítne. Přidej GROUP BY, nebo použij vnořený dotaz.';
  for (const { x } of items) {
    if (x.length === 1 && isO(x[0], '*')) { if (src.length && src.every(s => s.cols) && !src.every(s => byKey(s) || s.cols.every(c => grouped({ c, s: [s] })))) return tell('*', 'SELECT'); continue; }
    const e = bad(x, 'SELECT'); if (e) return e;
  }
  const h = C.HAVING && bad(C.HAVING, 'HAVING'); if (h) return h;
  for (const o of order) {
    if (o[0] && o[0].k === 'w' && items.some(i => i.as === o[0].v) && !isO(o[1], '(')) continue;
    const e = bad(o, 'ORDER BY'); if (e) return e;
  }
  return null;
}
