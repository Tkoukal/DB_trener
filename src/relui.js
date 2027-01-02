/* Úloha „převeď ER diagram na tabulky“: klepáním se u atributu střídá klíč, povinný a nepovinný. Vrací { ready, given, check }.
   q: { er, a: [atributy na výběr], sol: 'zápis schématu', bad: [neplatné cizí klíče na výběr] } */
import { erd, relHTML, relText, parseRel, gradeRel } from './erd.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NEXT = { '': '#', '#': '*', '*': 'o', o: '' }, NAME = { '': 'nepatří sem', '#': 'klíč', '*': 'povinný', o: 'nepovinný' };

export function mountRel(q, el, onEdit) {
  const sol = parseRel(q.sol), names = Object.keys(sol.tables), user = Object.fromEntries(names.map(n => [n, {}]));
  const fks = sol.fk.concat(q.bad || []).sort(), cell = (a, n) => user[n][a] || '';
  el.innerHTML = '<div class="er2rel"><div>' + (q.er ? erd(q.er) : '') + '</div><div>' +
    '<p class="muted small">Klepni do políčka, kam atribut patří. Každé další klepnutí změní značku: <b>#</b> klíč, <b>*</b> povinný, <b>o</b> nepovinný, prázdné.</p>' +
    '<div class="scroll"><table class="matrix relm"><thead><tr><th>Atribut</th>' + names.map(n => '<th>' + esc(n) + '</th>').join('') + '</tr></thead><tbody>' +
    q.a.map(a => '<tr><td>' + esc(a) + '</td>' + names.map(n => '<td><button type="button" class="relc" data-a="' + esc(a) + '" data-n="' + esc(n) + '"></button></td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
    (fks.length ? '<fieldset class="relfk"><legend>Které cizí klíče platí?</legend>' + fks.map((f, i) => '<label><input type="checkbox" data-fk="' + i + '"><code>' + esc(f) + '</code></label>').join('') + '</fieldset>' : '') +
    '<p class="lang">Tvůj zápis, jak bys ho psal v testu</p><div class="relout"></div></div></div>';
  const mark = b => { const v = cell(b.dataset.a, b.dataset.n); b.textContent = v; b.dataset.v = v; b.setAttribute('aria-label', b.dataset.a + ' v tabulce ' + b.dataset.n + ': ' + NAME[v]); };
  const picked = () => [...el.querySelectorAll('[data-fk]:checked')].map(x => fks[+x.dataset.fk]);
  const text = () => [relText(user), ...picked()].filter(Boolean).join('\n');
  const show = () => { el.querySelector('.relout').innerHTML = text() ? relHTML(text()) : '<p class="muted small">Zatím prázdný.</p>'; };
  el.querySelectorAll('.relc').forEach(mark); show();
  el.onclick = e => {
    const b = e.target.closest('.relc'); if (!b || b.disabled) return;
    const { a, n } = b.dataset, v = NEXT[cell(a, n)]; if (v) user[n][a] = v; else delete user[n][a];
    mark(b); show(); if (onEdit) onEdit();
  };
  el.onchange = () => { show(); if (onEdit) onEdit(); };
  return {
    ready: () => Object.values(user).some(t => Object.keys(t).length) ? '' : 'Nejdřív označ atributy v tabulce.',
    given: text,
    check(skip) {
      el.querySelectorAll('button,input').forEach(x => { x.disabled = true; });
      const g = gradeRel(sol, { tables: user, fk: picked() });
      return { ok: !skip && g.ok, score: skip ? 0 : g.score, tips: g.tips, sol: relHTML(q.sol), given: text() };
    }
  };
}
