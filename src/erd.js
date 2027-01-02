/* ER diagram v notaci Data Modeleru a zápis relačního schématu jako v testu.
   erd({ e: [{ n, a: ['#klíč', '*povinný', 'nepovinný'], sub: [podtypy] }], r: [{ a, b, c: '1:N', m: [účast a, účast b], id, n }] })
   a, b = pořadí entity v e; m: 1 = povinná účast (plná půlka čáry), 0 = nepovinná (čárkovaná);
   id = identifikační vztah, slabá je entita b. Vztahy sousedů vedou svisle, ostatní po pravé straně. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const X = 8, W = 210, ROW = 20, HEAD = 28, GAP = 74;
const parts = c => c.split(':');
const attr = a => a[0] === '#' ? ['#', a.slice(1)] : a[0] === '*' ? ['*', a.slice(1)] : ['o', a];
const line = (x1, y1, x2, y2, full) => `<path d="M${x1} ${y1}L${x2} ${y2}"${full ? '' : ' stroke-dasharray="5 4"'}/>`;

function size(e) { return HEAD + e.a.length * ROW + (e.sub || []).reduce((s, x) => s + size(x) + 8, 0) + 8; }
function box(e, x, y, w) {
  let h = `<rect x="${x}" y="${y}" width="${w}" height="${size(e)}" rx="8"/><text x="${x + 10}" y="${y + 19}" class="en">${esc(e.n)}</text>`, cy = y + HEAD;
  for (const a of e.a) { const [m, n] = attr(a); h += `<text x="${x + 10}" y="${cy + 14}" class="em">${m}</text><text x="${x + 26}" y="${cy + 14}">${esc(n)}</text>`; cy += ROW; }
  for (const s of e.sub || []) { h += box(s, x + 10, cy + 4, w - 20); cy += size(s) + 8; }
  return h;
}
// konec čáry u entity: vraní noha u N, příčka u slabé entity; (x, y) na hraně, (dx, dy) směr ven
function end(x, y, dx, dy, many, bar) {
  let h = '';
  if (many) for (const k of [-8, 8]) h += `<path d="M${x + dx * 14} ${y + dy * 14}L${x + dy * k} ${y + dx * k}"/>`;
  if (bar) { const d = 19; h += `<path d="M${x + dx * d - dy * 8} ${y + dy * d - dx * 8}L${x + dx * d + dy * 8} ${y + dy * d + dx * 8}"/>`; }
  return h;
}
export function erd(d) {
  let y = 6; const pos = d.e.map(e => { const p = { y, h: size(e) }; y += p.h + GAP; return p; });
  const H = y - GAP + 6, rel = d.r || [];
  let h = '', side = 0;
  for (const r of rel) {
    const [ca, cb] = parts(r.c), m = r.m || [0, 0], A = pos[r.a], B = pos[r.b];
    if (Math.abs(r.a - r.b) === 1) {
      const same = rel.filter(q => Math.min(q.a, q.b) === Math.min(r.a, r.b) && Math.max(q.a, q.b) === Math.max(r.a, r.b)), k = same.indexOf(r);
      const x = X + W / 2 + (same.length > 1 ? (k * 2 - 1) * 60 : 0), dn = r.a < r.b ? 1 : -1;
      const y1 = dn > 0 ? A.y + A.h : A.y, y2 = dn > 0 ? B.y : B.y + B.h, my = (y1 + y2) / 2;
      h += line(x, y1, x, my, m[0]) + line(x, my, x, y2, m[1]) + end(x, y1, 0, dn, ca !== '1') + end(x, y2, 0, -dn, cb !== '1', r.id) + `<text x="${x + 12}" y="${my + 5}" class="el">${esc(r.n || '')}</text>`;
    } else {
      const x0 = X + W, x1 = x0 + 34 + 20 * side++, self = r.a === r.b;
      const y1 = A.y + (self ? 18 : A.h / 2), y2 = self ? A.y + A.h - 14 : B.y + B.h / 2, my = (y1 + y2) / 2;
      h += line(x0, y1, x1, y1, m[0]) + line(x1, y1, x1, my, m[0]) + line(x1, my, x1, y2, m[1]) + line(x1, y2, x0, y2, m[1]) +
        end(x0, y1, 1, 0, ca !== '1') + end(x0, y2, 1, 0, cb !== '1', r.id) + `<text x="${x1 + 8}" y="${my + 5}" class="el">${esc(r.n || '')}</text>`;
    }
  }
  const wide = X + W + (side ? 120 : 8);
  const say = e => e.n + ' (' + e.a.map(a => attr(a)[1] + { '#': ' klíč', '*': ' povinný', o: ' nepovinný' }[attr(a)[0]]).join(', ') + ')' + (e.sub ? ', podtypy ' + e.sub.map(say).join(' a ') : '');
  const label = 'ER diagram. Entity: ' + d.e.map(say).join('; ') + '.' + rel.map(r => ' Vztah ' + (r.n || '') + ': ' + d.e[r.a].n + ' ' + r.c + ' ' + d.e[r.b].n + ', účast ' + d.e[r.a].n + ' ' + ((r.m || [])[0] ? '' : 'ne') + 'povinná, účast ' + d.e[r.b].n + ' ' + ((r.m || [])[1] ? '' : 'ne') + 'povinná' + (r.id ? ', identifikační' : '') + '.').join('');
  return `<svg class="erd" viewBox="0 0 ${wide} ${H}" width="${wide}" height="${H}" role="img" aria-label="${esc(label)}"><g>${h}</g>${d.e.map((e, i) => box(e, X, pos[i].y, W)).join('')}</svg>`;
}

/* ---------- relační schéma ---------- */
// „auto(#spz, *znacka, barva)“ a „auto[x] ⊆ ridic[y]“ po řádcích; # = klíč → podtržení, složený klíč vcelku
export const relHTML = s => '<pre class="rel">' + s.trim().split('\n').map(l => esc(l.trim()).replace(/#\w+(, #\w+)*/g, k => '<u>' + k.replace(/#/g, '') + '</u>')).join('\n') + '</pre>';
// → { tables: { auto: { spz: '#', znacka: '*', barva: 'o' } }, fk: ['auto[x] ⊆ ridic[y]'] }
export function parseRel(s) {
  const tables = {}, fk = [];
  for (const l of s.trim().split('\n').map(x => x.trim()).filter(Boolean)) {
    if (l.includes('⊆')) { fk.push(l); continue; }
    const m = /^(\w+)\((.*)\)$/.exec(l); if (!m) throw new Error('Nečitelný řádek schématu: ' + l);
    tables[m[1]] = Object.fromEntries(m[2].split(',').map(a => attr(a.trim())).map(([k, n]) => [n, k]));
  }
  return { tables, fk };
}
export const relText = t => Object.entries(t).filter(([, a]) => Object.keys(a).length).map(([n, a]) => n + '(' + ['#', '*', 'o'].flatMap(k => Object.keys(a).filter(x => a[x] === k).map(x => (k === 'o' ? '' : k) + x)).join(', ') + ')').join('\n');

// porovná odpověď se vzorem; vrací { ok, score, tips }
const MARK = { '#': 'součást klíče', '*': 'povinný', o: 'nepovinný' };
export function gradeRel(sol, user) {
  const tips = []; let all = 0, good = 0;
  for (const [n, want] of Object.entries(sol.tables)) {
    const got = user.tables[n] || {};
    for (const a of new Set([...Object.keys(want), ...Object.keys(got)])) {
      all++;
      if (want[a] === got[a]) { good++; continue; }
      tips.push(!got[a] ? 'V tabulce ' + n + ' chybí ' + a + '.' : !want[a] ? a + ' do tabulky ' + n + ' nepatří.' : a + ' v tabulce ' + n + ' má být ' + MARK[want[a]] + ', ne ' + MARK[got[a]] + '.');
    }
  }
  for (const f of new Set([...sol.fk, ...user.fk])) {
    all++;
    if (sol.fk.includes(f) && user.fk.includes(f)) { good++; continue; }
    tips.push(sol.fk.includes(f) ? 'Chybí cizí klíč ' + f + '.' : 'Cizí klíč ' + f + ' neplatí.');
  }
  return { ok: !tips.length, score: all ? good / all : 0, tips: tips.length > 4 ? tips.slice(0, 3).concat('Rozdílů je celkem ' + tips.length + ', projdi si vzorové řešení.') : tips };
}
