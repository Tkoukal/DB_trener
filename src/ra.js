/* Relační algebra – parser a vyhodnocovač (notace podle "kuchařky": R(podm), R[a,b], *, ×, ∪, ∩, \, ÷, <*, *>, !<*, !*>, R[a=b]S, {...}) */
class RAError extends Error {}
const low = s => String(s).toLowerCase();

function tokenize(src) {
  const s = src.replace(/[„“”‚‘’]/g, "'").replace(/ /g, ' ');
  const toks = []; let i = 0;
  const multi = [':=', '!<*', '!*>', '!<', '![', '<*', '*>', '<>', '!=', '<=', '>=', '->', '⋉', '⋊', '▷', '◁'];
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'" || c === '"') {
      const q = c; let j = i + 1; let v = '';
      while (j < s.length && s[j] !== q) v += s[j++];
      if (j >= s.length) throw new RAError('Neukončený řetězec (chybí uvozovka).');
      toks.push({ t: 'str', v }); i = j + 1; continue;
    }
    if (/[0-9]/.test(c) || (c === '-' && /[0-9]/.test(s[i + 1] || '') && prevIsOp(toks))) {
      let j = i + 1; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      toks.push({ t: 'num', v: Number(s.slice(i, j)) }); i = j; continue;
    }
    if (/[\p{L}_]/u.test(c)) {
      let j = i + 1; while (j < s.length && /[\p{L}\p{N}_.]/u.test(s[j])) j++;
      toks.push({ t: 'id', v: s.slice(i, j) }); i = j; continue;
    }
    let m = multi.find(x => s.startsWith(x, i));
    if (m) { toks.push({ t: 'op', v: m }); i += m.length; continue; }
    if ('[](){},=<>*×∪∩\\÷∧∨¬≠≤≥⟨⟩→⨯⋈'.includes(c)) { toks.push({ t: 'op', v: c }); i++; continue; }
    if (c === ';') { i++; continue; }
    throw new RAError('Neznámý znak „' + c + '“.');
  }
  return toks;
  function prevIsOp(t) { const p = t[t.length - 1]; return !p || (p.t === 'op' && !')]}'.includes(p.v)); }
}

// data jako na DBS portálu: 'DD.MM.RRRR' nebo '06/12/1995 00:00:00' (MM/DD/RRRR) → RRRR-MM-DD
function isoDate(v) {
  let m = /^\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})(\s+0?0:00(:00)?)?\s*$/.exec(v);
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})(\s+0?0:00(:00)?)?\s*$/.exec(v);
  if (m) return m[3] + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0');
  return v;
}

const CMP = ['=', '<>', '!=', '<', '>', '<=', '>=', '≠', '≤', '≥'];
const KW = { union: '∪', intersect: '∩', minus: '\\', except: '\\', divide: '÷', cross: '×', join: '*', and: 'AND', or: 'OR', not: 'NOT' };

function parse(src) {
  const toks = tokenize(src); let p = 0;
  const peek = (k = 0) => toks[p + k];
  const isOp = (v, k = 0) => peek(k) && peek(k).t === 'op' && peek(k).v === v;
  const isKw = (w, k = 0) => peek(k) && peek(k).t === 'id' && low(peek(k).v) === w;
  const expect = v => { if (!isOp(v)) throw new RAError('Očekávám „' + v + '“' + (peek() ? ' místo „' + (peek().v) + '“' : ' na konci výrazu') + '.'); p++; };
  const startsPrimary = (k = 0) => peek(k) && ((peek(k).t === 'id' && !KW[low(peek(k).v)]) || isOp('(', k) || isOp('{', k));

  function findClose(open, close, from) {
    let d = 0;
    for (let k = from; k < toks.length; k++) {
      if (toks[k].t === 'op' && toks[k].v === open) d++;
      if (toks[k].t === 'op' && toks[k].v === close) { d--; if (d === 0) return k; }
    }
    return -1;
  }
  function bracketHasCmp(from, to) {
    for (let k = from + 1; k < to; k++) if (toks[k].t === 'op' && CMP.includes(toks[k].v)) return true;
    return false;
  }

  // R[p>S: index „>“, který ukončuje podmínku (následuje relace a za ní už ne porovnání)
  function rightSemiEnd(from) {
    let d = 0;
    for (let k = from + 1; k < toks.length; k++) {
      const t = toks[k];
      if (t.t === 'op' && (t.v === '(' || t.v === '[')) d++;
      else if (t.t === 'op' && (t.v === ')' || t.v === ']')) { if (d === 0) return -1; d--; }
      else if (d === 0 && t.t === 'op' && t.v === '>' && startsPrimary(k + 1 - p)) {
        const n2 = toks[k + 2];
        if (toks[k + 1].t === 'id' && n2 && n2.t === 'op' && (CMP.includes(n2.v) || n2.v === '∧' || n2.v === '∨')) continue;
        if (toks[k + 1].t === 'id' && n2 && n2.t === 'id' && ['and', 'or'].includes(low(n2.v))) continue;
        return k;
      }
    }
    return -1;
  }

  function expr() {
    let left = term();
    for (;;) {
      const t = peek();
      if (!t) break;
      let op = null;
      if (t.t === 'op' && ['*', '⋈', '×', '⨯', '∪', '∩', '\\', '÷', '<*', '*>', '!<*', '!*>', '⋉', '⋊', '▷', '◁'].includes(t.v)) { op = t.v; p++; }
      else if (t.t === 'id' && ['union', 'intersect', 'minus', 'except', 'divide', 'cross', 'join'].includes(low(t.v))) { op = KW[low(t.v)]; p++; }
      else if (isOp('<') || isOp('!<')) {
        // Θ-polospojení R<p]S, Θ-antispojení R!<p]S
        const anti = peek().v === '!<'; p++; const c = cond(); expect(']');
        const right = term(); left = { k: 'thsemi', l: left, r: right, c, left: true, anti }; continue;
      } else if ((isOp('[') || isOp('![')) && rightSemiEnd(p) > 0) {
        // Θ-polospojení zprava R[p>S, Θ-antispojení zprava R![p>S
        const anti = peek().v === '!['; const end = rightSemiEnd(p);
        toks[end] = { t: 'op', v: '#END' }; p++; const c = cond(); expect('#END');
        const right = term(); left = { k: 'thsemi', l: left, r: right, c, left: false, anti }; continue;
      } else if (isOp('[')) {
        const close = findClose('[', ']', p);
        if (close > 0 && bracketHasCmp(p, close) && startsPrimary(close - p + 1)) {
          p++; const c = cond(); expect(']');
          const right = term(); left = { k: 'theta', l: left, r: right, c }; continue;
        }
        break;
      } else if (isOp('(')) {
        // R(a=b)S – spojení zapsané kulatou závorkou (varianta z kuchařky)
        const close = findClose('(', ')', p);
        if (close > 0 && bracketHasCmp(p, close) && peek(close - p + 1) && peek(close - p + 1).t === 'id' && !KW[low(peek(close - p + 1).v)]) {
          p++; const c = cond(); expect(')');
          const right = term(); left = { k: 'theta', l: left, r: right, c }; continue;
        }
        break;
      } else break;
      const map = { '⋈': '*', '⨯': '×', '⋉': '<*', '⋊': '*>', '▷': '!<*', '◁': '!*>' };
      op = map[op] || op;
      const right = term();
      left = { k: 'bin', op, l: left, r: right };
    }
    return left;
  }

  function term() {
    let node = primary();
    for (;;) {
      if (isOp('(')) {
        // selekce, pokud nejde o spojení R(a=b)S
        const close = findClose('(', ')', p);
        const after = peek(close - p + 1);
        if (after && after.t === 'id' && !KW[low(after.v)] && bracketHasCmp(p, close)) break;
        p++; const c = cond(); expect(')'); node = { k: 'sel', r: node, c }; continue;
      }
      if (isOp('[')) {
        if (rightSemiEnd(p) > 0) break; // Θ-polospojení zprava R[p>S
        const close = findClose('[', ']', p);
        if (close < 0) throw new RAError('Chybí uzavírací „]“.');
        if (bracketHasCmp(p, close)) {
          if (startsPrimary(close - p + 1)) break; // theta spojení
          throw new RAError('V hranatých závorkách je podmínka. Pro selekci (výběr řádků) použij kulaté závorky: R(podmínka). Hranaté jsou pro projekci R[a, b].');
        }
        p++; const cols = [];
        if (isOp(']')) throw new RAError('Projekce musí obsahovat aspoň jeden atribut.');
        for (;;) {
          const t = peek(); if (!t || t.t !== 'id') throw new RAError('V projekci očekávám název atributu.');
          p++;
          if (isOp('->') || isOp('→')) { p++; const n = peek(); if (!n || (n.t !== 'id' && n.t !== 'str')) throw new RAError('Po šipce očekávám nový název.'); p++; cols.push({ ref: t.v, as: n.v }); }
          else cols.push({ ref: t.v });
          if (isOp(',')) { p++; continue; }
          break;
        }
        expect(']'); node = { k: 'proj', r: node, cols }; continue;
      }
      if (isOp('⟨')) {
        p++; const ren = [];
        for (;;) {
          const a = peek(); if (!a || a.t !== 'id') throw new RAError('V přejmenování očekávám atribut.'); p++;
          if (!(isOp('->') || isOp('→'))) throw new RAError('Přejmenování se píše ⟨stary → novy⟩.'); p++;
          const b = peek(); if (!b || b.t !== 'id') throw new RAError('V přejmenování očekávám nový název.'); p++;
          ren.push([a.v, b.v]); if (isOp(',')) { p++; continue; } break;
        }
        expect('⟩'); node = { k: 'ren', r: node, ren }; continue;
      }
      break;
    }
    return node;
  }

  function primary() {
    const t = peek();
    if (!t) throw new RAError('Výraz končí příliš brzy – chybí relace.');
    if (isOp('(')) { p++; const e = expr(); expect(')'); return e; }
    if (isOp('{')) { p++; const e = expr(); expect('}'); return e; }
    if (t.t === 'id') { p++; return { k: 'rel', name: t.v }; }
    throw new RAError('Na tomto místě očekávám název relace, ne „' + t.v + '“.');
  }

  // podmínky
  function cond() { return orC(); }
  function orC() { let l = andC(); while (isOp('∨') || isKw('or')) { p++; l = { k: 'or', l, r: andC() }; } return l; }
  function andC() { let l = notC(); while (isOp('∧') || isKw('and')) { p++; l = { k: 'and', l, r: notC() }; } return l; }
  function notC() { if (isOp('¬') || isKw('not')) { p++; return { k: 'not', e: notC() }; } return atomC(); }
  function atomC() {
    if (isOp('(')) { p++; const e = cond(); expect(')'); return e; }
    const a = operand();
    const t = peek();
    if (!t || t.t !== 'op' || !CMP.includes(t.v)) throw new RAError('V podmínce očekávám porovnání (=, <>, <, >, <=, >=).');
    p++; const b = operand();
    return { k: 'cmp', op: { '≠': '<>', '!=': '<>', '≤': '<=', '≥': '>=' }[t.v] || t.v, a, b };
  }
  function operand() {
    const t = peek();
    if (!t) throw new RAError('Podmínka končí příliš brzy.');
    if (t.t === 'str') { p++; return { k: 'lit', v: isoDate(t.v) }; }
    if (t.t === 'num') { p++; return { k: 'lit', v: t.v }; }
    if (t.t === 'id') { p++; return { k: 'attr', v: t.v }; }
    throw new RAError('V podmínce nečekám „' + t.v + '“.');
  }

  const tree = expr();
  if (p < toks.length) throw new RAError('Nečekaný symbol „' + toks[p].v + '“ – zkontroluj závorky a operátory.');
  return tree;
}

// ---- vyhodnocení ----
// relace: {cols:[{n, q}], rows:[[...]]}
const key = row => JSON.stringify(row.map(v => (typeof v === 'number' ? '#' + v : v)));
function dedup(rows) { const s = new Set(), out = []; for (const r of rows) { const k = key(r); if (!s.has(k)) { s.add(k); out.push(r); } } return out; }

function findCol(cols, ref, ctx) {
  const r = low(ref); let hits;
  if (r.includes('.')) {
    const [q, n] = r.split(/\.(?=[^.]*$)/);
    hits = cols.map((c, i) => [c, i]).filter(([c]) => low(c.n) === n && low(c.q || '') === q);
    if (!hits.length) hits = cols.map((c, i) => [c, i]).filter(([c]) => low(c.q + '.' + c.n) === r || low(c.n) === r);
  } else hits = cols.map((c, i) => [c, i]).filter(([c]) => low(c.n) === r);
  if (hits.length === 1) return hits[1 - 1][1];
  if (hits.length > 1) throw new RAError('Atribut „' + ref + '“ je nejednoznačný – vyskytuje se víckrát. Napiš ho s názvem relace, např. ' + hits[0][0].q + '.' + hits[0][0].n + ', nebo předtím udělej projekci.');
  return -1;
}
function colIdx(cols, ref) {
  const i = findCol(cols, ref);
  if (i < 0) throw new RAError('Atribut „' + ref + '“ v relaci neexistuje. Dostupné: ' + cols.map(c => c.n).join(', ') + '.');
  return i;
}

function cmpVals(a, b, op) {
  if (a === null || b === null || a === undefined || b === undefined) return false;
  let x = a, y = b;
  if (typeof x === 'number' || typeof y === 'number') {
    const nx = Number(x), ny = Number(y);
    if (!isNaN(nx) && !isNaN(ny)) { x = nx; y = ny; } else { x = String(x); y = String(y); }
  }
  switch (op) { case '=': return x === y; case '<>': return x !== y; case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y; }
  return false;
}

function condFn(c, resolve) {
  switch (c.k) {
    case 'or': { const l = condFn(c.l, resolve), r = condFn(c.r, resolve); return row => l(row) || r(row); }
    case 'and': { const l = condFn(c.l, resolve), r = condFn(c.r, resolve); return row => l(row) && r(row); }
    case 'not': { const e = condFn(c.e, resolve); return row => !e(row); }
    case 'cmp': {
      const ga = resolve(c.a, 0), gb = resolve(c.b, 1);
      return row => cmpVals(ga(row), gb(row), c.op);
    }
  }
}

function naturalPairs(L, R) {
  const common = [];
  L.cols.forEach((c, i) => { const j = R.cols.findIndex(d => low(d.n) === low(c.n)); if (j >= 0) common.push([i, j]); });
  return common;
}

function evaluate(node, db) {
  switch (node.k) {
    case 'rel': {
      const name = Object.keys(db).find(n => low(n) === low(node.name));
      if (!name) throw new RAError('Relace „' + node.name + '“ neexistuje. Máš k dispozici: ' + Object.keys(db).join(', ') + '.');
      const t = db[name];
      return { cols: t.cols.map(n => ({ n, q: name })), rows: dedup(t.rows.map(r => r.slice())) };
    }
    case 'sel': {
      const R = evaluate(node.r, db);
      const f = condFn(node.c, op => op.k === 'lit' ? () => op.v : (i => row => row[i])(colIdx(R.cols, op.v)));
      return { cols: R.cols, rows: R.rows.filter(f) };
    }
    case 'proj': {
      const R = evaluate(node.r, db);
      const idx = node.cols.map(c => colIdx(R.cols, c.ref));
      const cols = idx.map((i, k) => (node.cols[k].as ? { n: node.cols[k].as, q: null } : { ...R.cols[i] }));
      return { cols, rows: dedup(R.rows.map(r => idx.map(i => r[i]))) };
    }
    case 'ren': {
      const R = evaluate(node.r, db); const cols = R.cols.map(c => ({ ...c }));
      for (const [a, b] of node.ren) { const i = colIdx(cols, a); cols[i] = { n: b, q: null }; }
      return { cols, rows: R.rows };
    }
    case 'theta': {
      const L = evaluate(node.l, db), R = evaluate(node.r, db);
      const resolve = (op, side) => {
        if (op.k === 'lit') return () => op.v;
        let i = side === 0 ? findCol(L.cols, op.v) : findCol(R.cols, op.v);
        if (i >= 0) return side === 0 ? (row => row[0][i]) : (row => row[1][i]);
        i = side === 0 ? findCol(R.cols, op.v) : findCol(L.cols, op.v);
        if (i >= 0) return side === 0 ? (row => row[1][i]) : (row => row[0][i]);
        throw new RAError('Atribut „' + op.v + '“ ve spojovací podmínce nenajdu ani v jedné relaci.');
      };
      const f = condFn(node.c, resolve);
      const rows = [];
      for (const a of L.rows) for (const b of R.rows) if (f([a, b])) rows.push(a.concat(b));
      return { cols: qualify(L.cols.concat(R.cols)), rows: dedup(rows) };
    }
    case 'thsemi': {
      const L = evaluate(node.l, db), R = evaluate(node.r, db);
      const resolve = (op, side) => {
        if (op.k === 'lit') return () => op.v;
        for (const [s, C] of side === 0 ? [[0, L.cols], [1, R.cols]] : [[1, R.cols], [0, L.cols]]) {
          const i = findCol(C, op.v); if (i >= 0) return row => row[s][i];
        }
        throw new RAError('Atribut „' + op.v + '“ v podmínce polospojení nenajdu ani v jedné relaci.');
      };
      const f = condFn(node.c, resolve);
      if (node.left) return { cols: L.cols, rows: L.rows.filter(a => R.rows.some(b => f([a, b])) !== node.anti) };
      return { cols: R.cols, rows: R.rows.filter(b => L.rows.some(a => f([a, b])) !== node.anti) };
    }
    case 'bin': {
      const L = evaluate(node.l, db), R = evaluate(node.r, db);
      switch (node.op) {
        case '×': {
          const rows = []; for (const a of L.rows) for (const b of R.rows) rows.push(a.concat(b));
          return { cols: qualify(L.cols.concat(R.cols)), rows: dedup(rows) };
        }
        case '*': {
          const cp = naturalPairs(L, R); const rj = R.cols.map((c, j) => j).filter(j => !cp.some(p => p[1] === j));
          const rows = [];
          for (const a of L.rows) for (const b of R.rows) if (cp.every(([i, j]) => cmpVals(a[i], b[j], '='))) rows.push(a.concat(rj.map(j => b[j])));
          return { cols: qualify(L.cols.concat(rj.map(j => R.cols[j]))), rows: dedup(rows) };
        }
        case '<*': case '!<*': case '*>': case '!*>': {
          const cp = naturalPairs(L, R); const anti = node.op[0] === '!'; const left = node.op.includes('<');
          if (!cp.length) throw new RAError('Polospojení/antispojení potřebuje aspoň jeden společný atribut – relace žádný nemají.');
          const match = (a, b) => cp.every(([i, j]) => cmpVals(a[i], b[j], '='));
          if (left) return { cols: L.cols, rows: L.rows.filter(a => R.rows.some(b => match(a, b)) !== anti) };
          return { cols: R.cols, rows: R.rows.filter(b => L.rows.some(a => match(a, b)) !== anti) };
        }
        case '∪': case '∩': case '\\': {
          if (L.cols.length !== R.cols.length) throw new RAError('Množinová operace vyžaduje stejný počet atributů (vlevo ' + L.cols.length + ', vpravo ' + R.cols.length + '). Nejdřív udělej projekci.');
          const rk = new Set(R.rows.map(key));
          let rows;
          if (node.op === '∪') rows = dedup(L.rows.concat(R.rows));
          else if (node.op === '∩') rows = L.rows.filter(r => rk.has(key(r)));
          else rows = L.rows.filter(r => !rk.has(key(r)));
          return { cols: L.cols, rows };
        }
        case '÷': {
          const sIdx = R.cols.map(c => { const i = findCol(L.cols, c.n); if (i < 0) throw new RAError('Při dělení musí být všechny atributy dělitele („' + c.n + '“) i v dělenci.'); return i; });
          const rest = L.cols.map((c, i) => i).filter(i => !sIdx.includes(i));
          if (!rest.length) throw new RAError('Dělenec musí mít víc atributů než dělitel.');
          const lk = new Set(L.rows.map(r => key(rest.map(i => r[i]).concat(sIdx.map(i => r[i])))));
          const cands = dedup(L.rows.map(r => rest.map(i => r[i])));
          const rows = cands.filter(c => R.rows.every(s => lk.has(key(c.concat(s)))));
          return { cols: rest.map(i => L.cols[i]), rows };
        }
      }
    }
  }
  throw new RAError('Neznámá operace.');
}
function qualify(cols) { return cols.map(c => ({ ...c })); }

function run(src, db) {
  if (!String(src).trim()) throw new RAError('Napiš výraz relační algebry.');
  // mezikroky „X := výraz“ (každé přiřazení na vlastním řádku, zbytek je výsledný výraz)
  const lines = String(src).split('\n'); const rest = [];
  for (const line of lines) {
    const m = /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*:=\s*(.*)$/u.exec(line);
    if (!m) { rest.push(line); continue; }
    if (rest.join('').trim()) throw new RAError('Přiřazení „' + m[1] + ' := …“ musí být před výsledným výrazem.');
    if (!m[2].trim()) throw new RAError('Za „' + m[1] + ' :=“ chybí výraz.');
    const v = evaluate(parse(m[2]), db);
    db = { ...db, [m[1]]: { cols: v.cols.map(c => c.n), rows: v.rows } };
  }
  if (!rest.join('').trim()) throw new RAError('Za přiřazeními chybí poslední řádek s výsledným výrazem.');
  src = rest.join('\n');
  const r = evaluate(parse(src), db);
  const names = r.cols.map(c => c.n); const dup = new Set(names.filter((n, i) => names.indexOf(n) !== i));
  return { columns: r.cols.map(c => (dup.has(c.n) && c.q ? c.q + '.' + c.n : c.n)), values: r.rows };
}

export const RA = { run, parse, RAError };
