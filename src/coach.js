/* Učitel: odstupňované nápovědy, vysvětlení chyb, doplňovačky */
import { DB } from './data.js';
import { GRADE as G } from './grade.js';

const TABLES = Object.keys(DB);
const isTable = w => TABLES.some(t => t.toLowerCase() === w.toLowerCase());
const tableName = w => TABLES.find(t => t.toLowerCase() === w.toLowerCase());
const U = s => G.strip(String(s)).toUpperCase();

const KW = new Set(('SELECT DISTINCT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN GROUP BY HAVING ORDER ASC DESC JOIN LEFT RIGHT OUTER INNER ' +
  'NATURAL CROSS ON AS UNION ALL INTERSECT MINUS EXCEPT EXISTS COUNT SUM AVG MIN MAX CREATE VIEW TABLE ROLE GRANT REVOKE TO UPDATE SET ' +
  'INSERT INTO VALUES DELETE TRIGGER FOR PRIMARY KEY FOREIGN REFERENCES CHECK NUMBER VARCHAR2 VARCHAR CHAR DATE PRIVILEGES AFTER BEFORE').split(' '));

// ---------- mini markdown pro výklad ----------
export function md(s, esc) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
}

// ---------- doplňovačky ----------
export function gapParts(sol) {
  const parts = sol.split(/⟦(.*?)⟧/);
  return parts.map((p, i) => (i % 2 ? { blank: true, alts: p.split('|') } : { text: p }));
}
export const gapSolution = sol => sol.replace(/⟦(.*?)⟧/g, (_, a) => a.split('|')[0]);
const normBlank = s => G.strip(String(s)).toLowerCase().replace(/[„“”‚‘’]/g, "'").replace(/\s+/g, '');
export function checkGap(sol, values) {
  const blanks = gapParts(sol).filter(p => p.blank);
  const res = blanks.map((b, i) => b.alts.some(a => normBlank(a) === normBlank(values[i] || '')));
  // typos: políčko sedí až na velikost písmen nebo diakritiku v textové hodnotě ('BRNO' místo 'Brno')
  const typos = []; let before = '', k = 0;
  for (const part of gapParts(sol)) {
    if (!part.blank) { before += part.text; continue; }
    const val = String(values[k] || '').trim(), inside = (before.match(/'/g) || []).length % 2 === 1;
    const lits = x => (inside ? [x.trim()] : [...x.matchAll(/'([^']*)'/g)].map(m => m[1])).join('\n');
    const same = part.alts.filter(a => normBlank(a) === normBlank(val));
    if (same.length && !same.some(a => lits(a) === lits(val))) typos.push({ i: k, got: val, want: same[0] });
    before += part.alts[0]; k++;
  }
  return { ok: res.every(Boolean), res, typos };
}

// ---------- nápovědy ----------
const SQL_FEATURES = [
  [/\(\s*SELECT/, 'vnořený dotaz (SELECT v závorkách)'],
  [/\bLEFT (OUTER )?JOIN\b/, 'LEFT JOIN (vnější spojení)'],
  [/\bNATURAL JOIN\b|\bJOIN\b/, 'spojení tabulek (JOIN … ON)'],
  [/\bCOUNT\s*\(/, 'COUNT – počet'], [/\bSUM\s*\(/, 'SUM – součet'], [/\bAVG\s*\(/, 'AVG – průměr'],
  [/\bMIN\s*\(/, 'MIN – nejmenší hodnota'], [/\bMAX\s*\(/, 'MAX – největší hodnota'],
  [/\bDISTINCT\b/, 'DISTINCT (bez opakování)'], [/\bWHERE\b/, 'WHERE (podmínka na řádky)'],
  [/\bNOT IN\b/, 'NOT IN'], [/\bIN\s*\(/, 'IN (…) – výčet hodnot'], [/\bLIKE\b/, "LIKE 'vzor%'"], [/\bBETWEEN\b/, 'BETWEEN … AND …'],
  [/\bIS (NOT )?NULL\b/, 'IS NULL / IS NOT NULL'], [/\bNOT EXISTS\b|\bEXISTS\b/, 'EXISTS (vnořený dotaz)'],
  [/\bGROUP BY\b/, 'GROUP BY (výsledek za skupiny)'], [/\bHAVING\b/, 'HAVING (podmínka na skupiny)'], [/\bORDER BY\b/, 'ORDER BY (řazení)'],
  [/\bUNION\b/, 'UNION (sjednocení)'], [/\bMINUS\b|\bEXCEPT\b/, 'MINUS (rozdíl)'], [/\bINTERSECT\b/, 'INTERSECT (průnik)'],
  [/\bCREATE VIEW\b/, 'CREATE VIEW … AS SELECT …'], [/\bUPDATE\b/, 'UPDATE … SET … WHERE …'], [/\bINSERT INTO\b/, 'INSERT INTO … VALUES (…)'],
  [/\bDELETE FROM\b/, 'DELETE FROM … WHERE …'], [/\bCREATE ROLE\b/, 'CREATE ROLE'], [/\bGRANT\b/, 'GRANT … ON … TO …'], [/\bREVOKE\b/, 'REVOKE … ON … FROM …'],
  [/\bCREATE TABLE\b/, 'CREATE TABLE'], [/\bCHECK\b/, 'CHECK (…)'], [/\bFOREIGN KEY\b/, 'FOREIGN KEY … REFERENCES …'], [/\bCREATE TRIGGER\b/, 'CREATE TRIGGER … ON … FOR …']
];
const RA_FEATURES = [
  ['!<*', 'antispojení !<* (řádky bez protějšku)'], ['!*>', 'pravé antispojení !*>'], ['<*', 'polospojení <*'], ['*>', 'pravé polospojení *>'],
  ['÷', 'dělení ÷ („pro všechny“)'], ['∪', 'sjednocení ∪'], ['∩', 'průnik ∩'], ['\\', 'rozdíl \\'], ['×', 'kartézský součin ×'], ['⟨', 'přejmenování ⟨a → b⟩']
];
function usedTables(src) {
  const out = []; for (const w of String(src).match(/[\p{L}_][\p{L}\p{N}_]*/gu) || []) { const t = tableName(w); if (t && !out.includes(t)) out.push(t); }
  return out;
}
function raFeatures(sol) {
  let s = sol; const out = [];
  for (const [sym, name] of RA_FEATURES) if (s.includes(sym)) { out.push(name); s = s.split(sym).join(' '); }
  if (/\]\s*[\p{L}_{(]/u.test(sol) && /\[[^\]]*(=|<|>)[^\]]*\]/.test(sol)) out.push('obecné spojení R[a = b]S');
  if (s.includes('*')) out.push('přirozené spojení *');
  if (/[\p{L}\p{N}_)\]}]\s*\(/u.test(sol)) out.push('selekci ( ) – výběr řádků');
  if (/\[[^\]=<>]*\]/.test(sol)) out.push('projekci [ ] – výběr sloupců');
  if (sol.includes('{')) out.push('složené závorky { } kolem spojení');
  return out;
}
export function skeleton(sol, lang) {
  if (lang === 'ra') {
    return sol.replace(/'[^']*'|\d+(\.\d+)?|[\p{L}_][\p{L}\p{N}_.]*/gu, t => (t.startsWith("'") ? "'…'" : /^\d/.test(t) ? '…' : isTable(t) || /^(AND|OR|NOT)$/i.test(t) ? t : '…'));
  }
  return sol.replace(/'[^']*'|\d+(\.\d+)?|[\p{L}_][\p{L}\p{N}_]*(\.[\p{L}_][\p{L}\p{N}_]*)?/gu, t => {
    if (t.startsWith("'")) return "'…'";
    if (/^\d/.test(t)) return '…';
    if (KW.has(U(t)) || isTable(t)) return t;
    return '…';
  });
}
export const HINT_STEPS = { sql: 2, ra: 2, txt: 2, gap: 1, build: 1, mc: 1, fill: 1, norm: 1, cmds: 1 };
// nápovědy úloh z generátoru: m.hint je text nebo pole textů, m.hide přidá nakonec skrytí špatných možností
export function mathHints(m) {
  const n = m.hide ? m.o.length - 2 : 0;
  return [].concat(m.hint).map(text => ({ text })).concat(n > 0 ? [{ text: n === 1 ? 'Jednu špatnou možnost jsem skryl.' : 'Dvě špatné možnosti jsem skryl.', out: n }] : []);
}
// vrátí { text, code?, hide? } pro danou úroveň (1..n)
export function hint(it, level) {
  const lang = it.t === 'ra' || it.lang === 'ra' ? 'ra' : 'sql';
  if (it.t === 'sql' || it.t === 'ra' || it.t === 'txt') {
    if (level === 1) {
      const feats = lang === 'ra' ? raFeatures(it.sol) : SQL_FEATURES.filter(([re]) => re.test(U(it.sol))).map(f => f[1]);
      const tabs = usedTables(it.sol);
      return { text: (feats.length ? 'Budeš potřebovat: ' + feats.slice(0, 6).join(', ') + '. ' : '') + (tabs.length ? (lang === 'ra' ? 'Relace: ' : 'Tabulky: ') + tabs.join(', ') + '.' : '') };
    }
    return { text: 'Kostra řešení – doplň místo „…“ správné sloupce a hodnoty:', code: skeleton(it.sol, lang) };
  }
  if (it.t === 'gap') {
    const bl = gapParts(it.sol).filter(p => p.blank).map(b => b.alts[0]);
    return { text: 'Co chybí: ' + bl.map(b => b.length <= 2 ? 'krátký symbol (' + b.length + ' znak' + (b.length > 1 ? 'y' : '') + ')' : '„' + b.slice(0, Math.max(1, Math.ceil(b.length / 3))) + '…“').join(', ') };
  }
  if (it.t === 'build') { const w = it.sol.split(' '); return { text: 'Začni takhle:', code: w.slice(0, Math.max(2, Math.ceil(w.length / 3))).join(' ') + ' …' }; }
  if (it.t === 'mc') { return { text: 'Dvě špatné možnosti jsem skryl.', hide: it.o.map((_, i) => i).filter(i => i !== it.a).slice(0, Math.max(1, it.o.length - 2)) }; }
  if (it.t === 'fill') { const a = it.a[0]; return { text: 'Odpověď začíná „' + a.slice(0, 2).toUpperCase() + '…“ a má ' + a.length + ' znaků.' }; }
  if (it.t === 'cmds') return { text: 'Projdi skupiny: DDL (CREATE, ALTER, DROP, TRUNCATE), DML (INSERT, UPDATE, DELETE), DCL (GRANT, REVOKE), TCL (COMMIT, ROLLBACK, SAVEPOINT).' };
  if (it.t === 'norm') {
    const fk = it.attrs.filter(a => it.tables.filter(t => t.a.includes(a)).length > 1);
    return { text: 'Do dvou tabulek patří: ' + fk.join(', ') + '. Každý další atribut patří jen do jedné tabulky.' };
  }
  return { text: '' };
}

// ---------- vysvětlení chyb ----------
const DBSTR = new Set(); for (const t of Object.values(DB)) for (const r of t.rows) for (const v of r) if (typeof v === 'string') DBSTR.add(v);
const fold = s => G.strip(s).toLowerCase().trim();
// text zapsaný jinak velkými písmeny nebo bez diakritiky → opravená podoba; napřed podle řešení, pak podle dat
export function repairLiterals(src, sol) {
  const want = [...String(sol).matchAll(/'([^']*)'/g)].map(m => m[1]), typos = [];
  const fixed = String(src).replace(/'([^']*)'/g, (all, v) => {
    if (want.includes(v)) return all;
    const near = want.find(w => fold(w) === fold(v)) ?? (DBSTR.has(v) ? undefined : [...DBSTR].find(d => fold(d) === fold(v)));
    if (near === undefined) return all;
    typos.push({ got: v, want: near });
    return "'" + near + "'";
  });
  return { fixed, typos };
}
export const typoText = t => 'Máš tam „' + t.got + '“, správně je „' + t.want + '“. V textu záleží na velkých a malých písmenech i na diakritice.';

// znaky, které mobilní klávesnice sama vymění za „hezčí“ → zpět na ty, které člověk stiskl
export const plainPunct = s => String(s).replace(/[‘’‚‛]/g, "'").replace(/[“”„‟]/g, '"').replace(/—/g, '--').replace(/–/g, '-').replace(/\u00a0/g, ' ');

// špatné uvozovky kolem textu; vrací vysvětlení, nebo null
const NAMES = new Set(Object.entries(DB).flatMap(([n, t]) => [n, ...t.cols]).map(x => x.toLowerCase()));
export function quoteProblem(src) {
  const s = String(src), bad = /[´`′ʹ＇]/.exec(s);
  if (bad) return 'Špatný apostrof: místo „' + bad[0] + '“ patří kolem textu rovný apostrof \', např. \'Brno\'.';
  const code = s.replace(/'[^']*'/g, m => ' '.repeat(m.length));
  for (const m of code.matchAll(/(?:(?<!-)[=<>≠≤≥(,]|\b(?:LIKE|BETWEEN|AND))\s*"([^"]*)"/gi)) {
    if (!NAMES.has(m[1].toLowerCase().replace(/^.*\./, ''))) return 'Špatné uvozovky: text patří do apostrofů, tedy \'' + m[1] + '\', ne "' + m[1] + '".';
  }
  return null;
}
export function literalAdvice(src) {
  const out = [];
  for (const m of String(src).replace(/[„“”‚‘’]/g, "'").matchAll(/'([^']*)'/g)) {
    const v = m[1]; if (/[%_]/.test(v) || DBSTR.has(v)) continue;
    const near = [...DBSTR].find(d => fold(d) === fold(v));
    out.push(near ? 'Hodnota „' + v + '“ v datech není – myslíš „' + near + '“? Text musí sedět přesně, i s diakritikou a velkými písmeny.' : 'Hodnota „' + v + '“ v datech vůbec není – zkontroluj ji v tabulce nad úlohou.');
    if (out.length > 1) break;
  }
  return out;
}
const AGG = { COUNT: 'počet', SUM: 'součet', AVG: 'průměr', MIN: 'nejmenší hodnota', MAX: 'největší hodnota' };
const has = (s, re) => re.test(s);

// aliasy zavedené ve FROM/JOIN: [{ table, alias }], alias je null, když tabulka žádný nemá
function fromTables(src) {
  const code = String(src).replace(/'[^']*'/g, "''"), out = [];
  for (const m of code.matchAll(/(?:\bFROM|\bJOIN|,)\s*([\p{L}_][\p{L}\p{N}_]*)(?:\s+(?:AS\s+)?([\p{L}_][\p{L}\p{N}_]*))?/giu)) {
    const table = tableName(m[1]);
    if (table) out.push({ table, alias: m[2] && !KW.has(U(m[2])) ? m[2] : null });
  }
  return out;
}
const hasCol = (t, c) => DB[t].cols.some(x => x.toLowerCase() === c.toLowerCase());
// sloupec zapsaný přes tečku, který databáze nenašla: zaměněný název tabulky a alias
function aliasProblem(name, user) {
  const [pre, col] = name.split('.'); if (!col) return null;
  const from = fromTables(user), t = tableName(pre);
  if (t) {
    if (!hasCol(t, col)) return null;
    const used = from.find(f => f.table === t);
    if (!used) return 'Tabulka ' + t + ' není ve FROM, proto z ní nejde brát sloupec ' + col + '.';
    return used.alias ? 'Tabulka ' + t + ' má ve FROM alias ' + used.alias + ', takže její celý název už v dotazu neplatí. Místo ' + name + ' napiš ' + used.alias + '.' + col + '.' : null;
  }
  if (from.some(f => f.alias && f.alias.toLowerCase() === pre.toLowerCase())) return null;
  const cand = from.filter(f => hasCol(f.table, col)), f = cand.find(x => x.table[0].toLowerCase() === pre[0].toLowerCase()) || cand[0];
  if (!f) return null;
  if (f.alias) return 'Alias „' + pre + '“ ve FROM není. Tabulka ' + f.table + ' tam má alias ' + f.alias + ', napiš tedy ' + f.alias + '.' + col + '.';
  return 'Alias „' + pre + '“ ve FROM není. Buď ho tam zaveď (' + f.table + ' ' + pre + '), nebo napiš ' + f.table + '.' + col + '.';
}
// poznámka k zadání: kdy psát tabulku před sloupec a že na zápisu nezáleží
export function dotNote(it) {
  if (it.t !== 'sql' || !it.tb || !/[\p{L}_][\p{L}\p{N}_]*\.[\p{L}_]/u.test(it.sol.replace(/'[^']*'/g, "''"))) return '';
  const all = it.tb.flatMap(t => DB[t].cols), shared = [...new Set(all.filter((c, i) => all.indexOf(c) !== i))];
  const c = shared[0], t = c && it.tb.find(x => DB[x].cols.includes(c));
  return (c ? 'Ve víc tabulkách ' + (shared.length > 1 ? 'jsou sloupce ' : 'je sloupec ') + shared.join(', ') + '. Když takové tabulky spojíš, napiš před sloupec tabulku, např. ' + t + '.' + c + '. ' : '') +
    'Jestli použiješ celý název tabulky, nebo vlastní alias, je na tobě, uzná se obojí.';
}

// co má být ve výsledku: celé řádky, nebo jen některé sloupce. r = výsledek vzorového řešení, vrací text pro md()
const REALCOLS = new Set(Object.values(DB).flatMap(t => t.cols.map(c => c.toLowerCase())));
const CALC = { COUNT: 'počet', SUM: 'součet', AVG: 'průměr', MIN: 'nejmenší hodnota', MAX: 'největší hodnota' };
export function outputNote(it, r) {
  if (!['sql', 'ra', 'build'].includes(it.t) || /^Přelož:/.test(it.q)) return '';
  const sol = it.sol.replace(/'[^']*'/g, "''"), ra = it.t === 'ra' || it.lang === 'ra';
  if (it.post) return /^\s*CREATE/i.test(sol) ? 'nic, stačí pohled vytvořit. SELECT, který ho zobrazí, už nepiš.' : 'nic, příkaz jen změní data. SELECT už nepiš.';
  if (it.out) return it.out;
  if (!r || !r.columns.length) return '';
  const cols = r.columns.map(c => c.replace(/^.*\./, '')), key = a => [...new Set(a)].sort().join();
  const whole = Object.keys(DB).find(t => DB[t].cols.join() === r.columns.join());
  if (whole) return '**celé řádky** ' + (ra ? 'relace' : 'tabulky') + ' `' + whole + '`, tedy všechny sloupce.';
  const tabs = usedTables(sol);
  if (tabs.length > 1 && key(cols) === key(tabs.flatMap(t => DB[t].cols))) return '**celé řádky** po spojení, tedy všechny sloupce z ' + tabs.map(t => '`' + t + '`').join(', ') + '.';
  if (!ra && cols.length === 1 && /^\s*SELECT\s+(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(sol)) return '**jen jednu hodnotu** (jeden řádek, jeden sloupec).';
  const names = r.columns.map((full, i) => {
    const c = cols[i], f = /^(COUNT|SUM|AVG|MIN|MAX)\s*\((.*)\)$/i.exec(full);
    if (f) return CALC[f[1].toUpperCase()] + (f[2] === '*' ? '' : ' z `' + f[2].replace(/^.*\./, '') + '`');
    return '`' + c + '`' + (ra || it.q.includes(c) || (REALCOLS.has(c.toLowerCase()) && !new RegExp('\\bAS\\s+' + c + '\\b', 'i').test(sol)) ? '' : ' (vypočítaný sloupec, pojmenuj si ho, jak chceš)');
  });
  const once = !ra && /\bDISTINCT\b|(?<!NOT )\bIN\s*\(\s*SELECT|(?<!NOT )\bEXISTS\b|\b(UNION|INTERSECT|MINUS)\b/i.test(sol) && !/GROUP BY/i.test(sol);
  return (names.length === 1 ? '**jen sloupec** ' : '**jen sloupce** ') + names.join(', ') + '.' + (once ? ' Žádný řádek se nesmí opakovat.' : '');
}

export function explainSQLError(msg, user) {
  const u = U(user), out = [];
  let m;
  if ((m = /no such column: (\S+)/i.exec(msg))) {
    const swap = aliasProblem(m[1], user);
    if (swap) return [swap];
    const cols = usedTables(user).filter(t => DB[t]).map(t => t + '(' + DB[t].cols.join(', ') + ')');
    out.push('Sloupec „' + m[1] + '“ neexistuje.' + (cols.length ? ' Dostupné sloupce: ' + cols.join('; ') + '.' : ''));
    if (/^'|"/.test(m[1]) || /"/.test(user)) out.push('Text dávej do apostrofů \'…\', ne do uvozovek.');
  } else if ((m = /no such table: (\S+)/i.exec(msg))) out.push('Tabulka „' + m[1] + '“ neexistuje. Máš k dispozici: ' + TABLES.slice(0, 9).join(', ') + '.');
  else if ((m = /ambiguous column name: (\S+)/i.exec(msg))) {
    const f = fromTables(user).filter(x => hasCol(x.table, m[1])).map(x => (x.alias || x.table) + '.' + m[1]);
    out.push('Sloupec „' + m[1] + '“ je ve víc tabulkách. Napiš, ze které ho chceš: ' + ([...new Set(f)].join(' nebo ') || 'TABULKA.' + m[1]) + '.');
  }
  else if (/misuse of aggregate/i.test(msg)) out.push('Agregační funkci (COUNT, SUM, AVG…) nejde dát do WHERE. Podmínku na skupiny piš do HAVING, nebo použij vnořený dotaz (SELECT MIN(…) FROM …).');
  else if (/incomplete input/i.test(msg)) out.push('Příkaz není dokončený – chybí konec (třeba uzavírací závorka nebo apostrof).');
  else if (/syntax error/i.test(msg)) {
    const near = (/near "(.*?)"/.exec(msg) || [])[1];
    out.push('Syntaktická chyba' + (near ? ' u „' + near + '“' : '') + '.');
    if ((u.match(/'/g) || []).length % 2) out.push('Chybí apostrof – každý text musí být v páru apostrofů.');
    else if ((u.match(/\(/g) || []).length !== (u.match(/\)/g) || []).length) out.push('Nesedí počet otevíracích a zavíracích závorek.');
    else if (/\bWHERE\b.*\bFROM\b/.test(u) && !/\(\s*SELECT/.test(u)) out.push('WHERE patří až za FROM: SELECT … FROM … WHERE …');
    else if (/\bGROUP BY\b.*\bWHERE\b/.test(u)) out.push('WHERE musí být před GROUP BY.');
    else if (/\bORDER BY\b.*\b(WHERE|GROUP BY)\b/.test(u)) out.push('ORDER BY patří úplně na konec.');
    else if (/,\s*FROM\b/.test(u)) out.push('Před FROM je čárka navíc.');
    else out.push('Zkontroluj pořadí: SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY …, čárky mezi sloupci a apostrofy u textu.');
  } else out.push(msg);
  return out;
}

export function diagnoseSQL(it, user, got, exp) {
  const u = U(user), s = U(it.sol), out = [];
  const tu = usedTables(user), ts = usedTables(it.sol);
  const missingT = ts.filter(t => !tu.includes(t));
  if (missingT.length) out.push('Potřebuješ tabulku ' + missingT.join(', ') + ' – data pro tuhle úlohu jsou tam.');
  out.push(...literalAdvice(user));
  const aggU = Object.keys(AGG).filter(f => new RegExp('\\b' + f + '\\s*\\(').test(u)), aggS = Object.keys(AGG).filter(f => new RegExp('\\b' + f + '\\s*\\(').test(s));
  for (const f of aggS) if (!aggU.includes(f)) {
    const wrong = aggU.find(g => !aggS.includes(g));
    out.push(wrong ? 'Zadání chce ' + AGG[f] + ' → ' + f + ', ne ' + wrong + ' (' + AGG[wrong] + ').' : 'Chybí funkce ' + f + ' (' + AGG[f] + ').');
    break;
  }
  if (has(s, /\bGROUP BY\b/) && !has(u, /\bGROUP BY\b/)) out.push('Chybí GROUP BY – zadání chce výsledek „za jednotlivé“ skupiny. Sloupec ze SELECTu dej i do GROUP BY.');
  else if (!has(s, /\bGROUP BY\b/) && has(u, /\bGROUP BY\b/)) out.push('GROUP BY tu nepotřebuješ – výsledek není za skupiny.');
  if (aggU.length && !has(u, /\bGROUP BY\b/) && !has(s, /\bGROUP BY\b/) && !has(u, /\(\s*SELECT/)) {
    const sel = (/SELECT (.*?) FROM/.exec(u) || [])[1] || '';
    const plain = sel.split(',').some(c => c.trim() && !/\(/.test(c) && c.trim() !== '*');
    if (plain) out.push('Kombinuješ obyčejný sloupec s agregační funkcí bez GROUP BY – v Oracle je to chyba. Buď přidej GROUP BY, nebo použij vnořený dotaz.');
  }
  if (has(s, /\bHAVING\b/) && !has(u, /\bHAVING\b/)) out.push('Chybí HAVING – podmínka na počet/součet/průměr skupiny patří do HAVING, ne do WHERE.');
  if (has(s, /\(\s*SELECT/) && !has(u, /\(\s*SELECT/) && !has(u, /\bJOIN\b/)) out.push('Tady je potřeba vnořený dotaz, např. WHERE sloupec = (SELECT MIN(sloupec) FROM tabulka).');
  if (has(u, /=\s*NULL\b/)) out.push('Na prázdnou hodnotu se ptáš IS NULL, ne = NULL.');
  if (has(s, /\bNOT IN\b/) && has(s, /IS NOT NULL/) && !has(u, /IS NOT NULL/) && got && !got.values.length) out.push('Pozor na NULL: když vnořený dotaz vrací i NULL, NOT IN nevrátí nic. Přidej do vnořeného dotazu WHERE … IS NOT NULL.');
  if (tu.length > 1 && !has(u, /\bJOIN\b/) && !/\b\w+\.\w+\s*=\s*\w+\.\w+/.test(u) && !has(u, /\(\s*SELECT/) && !has(u, /\b(UNION|MINUS|EXCEPT|INTERSECT)\b/)) out.push('Spojuješ tabulky bez spojovací podmínky → vznikl kartézský součin. Přidej WHERE A.sloupec = B.sloupec.');
  out.push(...literalAdvice(user));
  if (got && exp && !out.length) {
    if (got.columns.length !== exp.columns.length) out.push('Vybíráš ' + got.columns.length + ' sloupců, má být ' + exp.columns.length + ': ' + exp.columns.join(', ') + '.');
    else if (got.values.length > exp.values.length) {
      const dup = new Set(got.values.map(r => JSON.stringify(r))).size < got.values.length;
      out.push(dup && has(s, /DISTINCT|\bIN\s*\(/) ? 'Ve výsledku se opakují řádky – nechybí DISTINCT?' : 'Máš víc řádků (' + got.values.length + ' místo ' + exp.values.length + ') – chybí nebo je moc volná podmínka WHERE.');
    } else if (got.values.length < exp.values.length) out.push('Máš méně řádků (' + got.values.length + ' místo ' + exp.values.length + ') – podmínka je moc přísná. Zkontroluj porovnání (> vs >=) a hodnoty.');
    else if (it.ord) out.push(has(s, /DESC/) && !has(u, /DESC/) ? 'Řadíš opačně – nechybí DESC?' : 'Data sedí, ale ne pořadí řádků – zkontroluj ORDER BY.');
    else out.push('Počet řádků i sloupců sedí, ale hodnoty ne – zkontroluj, které sloupce vybíráš a podmínku.');
  }
  return [...new Set(out)].slice(0, 3);
}

export function diagnoseRA(it, user, got, exp) {
  const out = [];
  const feats = r => raFeatures(r).map(f => f.split(' ')[0]);
  const fs = feats(it.sol), fu = feats(user);
  for (const [sym, name] of RA_FEATURES) if (it.sol.includes(sym) && !user.includes(sym) && !(sym === '<*' && it.sol.includes('!<*'))) { out.push('Zkus ' + name + '.'); break; }
  if (fs.includes('projekci') && !fu.includes('projekci')) out.push('Chybí projekce [ ] – vyber jen požadované sloupce.');
  if (fs.includes('selekci') && !fu.includes('selekci') && !/\(/.test(user)) out.push('Chybí selekce ( ) – podmínka na řádky.');
  const tu = usedTables(user), ts = usedTables(it.sol).filter(t => !tu.includes(t));
  if (ts.length) out.push('Potřebuješ i relaci ' + ts.join(', ') + '.');
  out.push(...literalAdvice(user));
  if (got && exp && !out.length) {
    if (got.columns.length !== exp.columns.length) out.push('Výsledek má ' + got.columns.length + ' sloupců, má mít ' + exp.columns.length + ': ' + exp.columns.join(', ') + (got.columns.length > exp.columns.length ? ' – nechybí projekce?' : '.'));
    else if (got.values.length > exp.values.length) out.push('Máš víc řádků (' + got.values.length + ' místo ' + exp.values.length + ') – nechybí selekce nebo spojení?');
    else if (got.values.length < exp.values.length) out.push('Máš méně řádků (' + got.values.length + ' místo ' + exp.values.length + '). Podmínka je moc přísná, nebo přirozené spojení * spojuje přes víc stejnojmenných sloupců, než chceš – předtím udělej projekci.');
    else out.push('Počet řádků sedí, ale hodnoty ne – zkontroluj vybrané sloupce a podmínku.');
  }
  return [...new Set(out)].slice(0, 3);
}
export const hasAggregate = sol => /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(|GROUP BY/i.test(sol);
