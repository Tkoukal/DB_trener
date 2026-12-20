/* Vyhodnocování odpovědí */
const strip = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');

// Oracle/zkouškový zápis → SQLite
function prepSQL(src) {
  let s = String(src).replace(/[„“”]/g, "'").replace(/[‚‘’]/g, "'").replace(/ /g, ' ');
  s = s.split('\n').map(l => l.replace(/^\s*SQL\s*>\s*/i, '').replace(/^\s*\d+\s+(?=[A-Za-z(])/, '')).join('\n');
  s = s.replace(/\bMINUS\b/gi, 'EXCEPT');
  // PostgreSQL → SQLite
  s = s.replace(/\bEXTRACT\s*\(\s*(YEAR|MONTH|DAY)\s+FROM\s+([^()]+?)\)/gi, (m, part, e) => "CAST(strftime('" + { YEAR: '%Y', MONTH: '%m', DAY: '%d' }[part.toUpperCase()] + "', " + e + ') AS INTEGER)');
  s = s.replace(/\bDATE_PART\s*\(\s*'(year|month|day)'\s*,\s*([^()]+?)\)/gi, (m, part, e) => "CAST(strftime('" + { year: '%Y', month: '%m', day: '%d' }[part.toLowerCase()] + "', " + e + ') AS INTEGER)');
  s = s.replace(/\b(DATE|TIMESTAMP)\s+'([^']*)'/gi, "'$2'");
  s = s.replace(/::\s*(date|text|int(eger)?|numeric|varchar|timestamp)\b/gi, '');
  s = s.replace(/\bILIKE\b/gi, 'LIKE');
  s = s.replace(/\bFETCH\s+(FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\b/gi, 'LIMIT $2');
  return s;
}

function schemaSQL(DB) {
  let out = '';
  for (const [name, t] of Object.entries(DB)) {
    out += 'CREATE TABLE ' + name + ' (' + t.cols.join(', ') + ');\n';
    for (const r of t.rows) out += 'INSERT INTO ' + name + ' VALUES (' + r.map(v => v === null ? 'NULL' : typeof v === 'number' ? v : "'" + String(v).replace(/'/g, "''") + "'").join(', ') + ');\n';
  }
  return out;
}

const normVal = v => {
  if (v === null || v === undefined) return '∅';
  if (typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()))) return String(Math.round(Number(v) * 100) / 100);
  return String(v);
};

// porovná dvě relace {columns, values}; ord = záleží na pořadí řádků
function sameResult(a, b, ord) {
  if (!a || !b) return false;
  if (a.columns.length !== b.columns.length) return false;
  const A = a.values.map(r => r.map(normVal)), B = b.values.map(r => r.map(normVal));
  if (A.length !== B.length) return false;
  const eqRows = (X, Y, sortRows) => {
    const x = X.map(r => JSON.stringify(r)), y = Y.map(r => JSON.stringify(r));
    if (sortRows) { x.sort(); y.sort(); }
    return x.every((v, i) => v === y[i]);
  };
  if (eqRows(A, B, !ord)) return true;
  // jiné pořadí sloupců – zkusit mapovat podle jmen
  const an = a.columns.map(c => String(c).toLowerCase().replace(/^.*\./, '')), bn = b.columns.map(c => String(c).toLowerCase().replace(/^.*\./, ''));
  const perm = bn.map(n => an.indexOf(n));
  if (perm.every(i => i >= 0) && new Set(perm).size === perm.length) {
    const A2 = A.map(r => perm.map(i => r[i]));
    if (eqRows(A2, B, !ord)) return true;
  }
  // poslední možnost: hodnoty řádků bez ohledu na pořadí sloupců
  const srt = X => X.map(r => r.slice().sort());
  return eqRows(srt(A), srt(B), !ord);
}

function normText(s) {
  return strip(s).toLowerCase().replace(/[^a-z0-9: ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function checkFill(input, answers) {
  const v = normText(input);
  if (!v) return false;
  return answers.some(a => { const n = normText(a); return v === n || (n.length >= 4 && v.includes(n)); });
}
function normSQLText(s) {
  return strip(prepSQL(s)).toUpperCase().replace(/["`]/g, '').replace(/\s+/g, ' ').replace(/\s*([(),;=+])\s*/g, ' $1 ').replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ,/g, ',').trim();
}
function checkTxt(input, checks) {
  const n = normSQLText(input).replace(/\bEXCEPT\b/g, 'MINUS');
  const miss = checks.filter(re => !new RegExp(re.source.replace(/ \?/g, ' ?'), 'i').test(n));
  return { ok: miss.length === 0, missing: miss.length, total: checks.length };
}
function normTokens(s) { return normSQLText(s).replace(/ ?, ?/g, ', ').replace(/;$/, '').trim(); }

export const GRADE = { prepSQL, schemaSQL, sameResult, checkFill, checkTxt, normText, normTokens, strip };
