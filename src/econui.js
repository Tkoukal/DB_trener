/* Rozhraní úloh z ekonomie: grafy, posun křivky, klikání v grafu, přiřazování.
   Tabulky s čísly a výběr z možností kreslí src/mathui.js. Zadání tvoří src/ekonomie.js. */
import { mountMath } from './mathui.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- graf ----------
   G: { x, y popisky os, c: [{ k, n popisek, s barva 1–4, p: [[x, y], …], dash }], pt: [{ x, y, n }], area: [[[x, y], …]] vybarvená plocha, alt }
   souřadnice 0–100, počátek vlevo dole */
const W = 340, H = 250, L = 34, B = 30, TOP = 16, RT = 44;
const X = v => +(L + v * (W - L - RT) / 100).toFixed(1), Y = v => +(H - B - v * (H - B - TOP) / 100).toFixed(1);
export function chart(G) {
  const line = c => '<path class="gc s' + (c.s || 1) + (c.dash ? ' dash' : '') + '" d="M' + c.p.map(([x, y]) => X(x) + ' ' + Y(y)).join('L') + '"/>';
  const label = c => { if (!c.n) return ''; const [x, y] = c.p[c.p.length - 1]; const up = c.p[0][0] === x; return '<text class="gl s' + (c.s || 1) + '" x="' + (X(x) + (up ? -4 : 5)) + '" y="' + (Y(y) + (up ? -5 : 4)) + '">' + esc(c.n) + '</text>'; };
  const point = p => '<path class="gd" d="M' + X(0) + ' ' + Y(p.y) + 'H' + X(p.x) + 'V' + Y(0) + '"/><circle class="gp' + (p.old ? ' old' : '') + '" cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="5"/>' + (p.n ? '<text class="gl" x="' + (X(p.x) + 11) + '" y="' + (Y(p.y) + 5) + '">' + esc(p.n) + '</text>' : '');
  return '<svg class="graf" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(G.alt || 'Graf: ' + G.c.map(c => c.n).filter(Boolean).join(', ')) + '"><path class="ga" d="M' + L + ' ' + (TOP - 8) + 'V' + (H - B) + 'H' + (W - 12) + '"/><text class="gx" x="' + (W - 12) + '" y="' + (H - 9) + '" text-anchor="end">' + esc(G.x) + '</text><text class="gx" x="' + (L + 7) + '" y="' + (TOP + 2) + '">' + esc(G.y) + '</text>' +
    (G.area || []).map(a => '<path class="gf" d="M' + a.map(([x, y]) => X(x) + ' ' + Y(y)).join('L') + 'Z"/>').join('') + G.c.map(line).join('') + (G.pt || []).map(point).join('') + G.c.map(label).join('') + '</svg>';
}
// průsečík dvou přímek zadaných prvním a posledním bodem
export function cross(a, b) {
  const [[x1, y1], [x2, y2]] = [a.p[0], a.p[a.p.length - 1]], [[x3, y3], [x4, y4]] = [b.p[0], b.p[b.p.length - 1]];
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4), p = x1 * y2 - y1 * x2, q = x3 * y4 - y3 * x4;
  return { x: (p * (x3 - x4) - (x1 - x2) * q) / d, y: (p * (y3 - y4) - (y1 - y2) * q) / d };
}
/* Modely pro posun křivky: které křivky jdou posunout, jak se jmenují osy a co se čte z rovnováhy */
const ln = (k, n, s, p) => ({ k, n, s, p });
export const MODELS = {
  sd: { x: 'Q', y: 'P', c: [ln('D', 'D', 1, [[12, 84], [80, 16]]), ln('S', 'S', 2, [[12, 16], [80, 84]])], eq: ['D', 'S'], names: { D: 'Poptávka D', S: 'Nabídka S' }, outs: ['Rovnovážné množství', 'Rovnovážná cena'] },
  islm: { x: 'Y', y: 'r', c: [ln('IS', 'IS', 1, [[12, 84], [80, 16]]), ln('LM', 'LM', 2, [[12, 16], [80, 84]])], eq: ['IS', 'LM'], names: { IS: 'Křivka IS', LM: 'Křivka LM' }, outs: ['Produkt Y', 'Úroková míra r'] },
  adas: { x: 'Y', y: 'P', c: [ln('AD', 'AD', 1, [[12, 84], [80, 16]]), ln('AS', 'AS', 2, [[12, 16], [80, 84]])], eq: ['AD', 'AS'], names: { AD: 'Agregátní poptávka AD', AS: 'Agregátní nabídka AS' }, outs: ['Produkt Y', 'Cenová hladina P'] },
  adlras: { x: 'Y', y: 'P', c: [ln('AD', 'AD', 1, [[12, 84], [80, 16]]), ln('AS', 'AS', 2, [[46, 0], [46, 94]])], eq: ['AD', 'AS'], names: { AD: 'Agregátní poptávka AD', AS: 'Agregátní nabídka AS' }, outs: ['Produkt Y', 'Cenová hladina P'] },
  adh: { x: 'Y', y: 'P', c: [ln('AD', 'AD', 1, [[12, 84], [80, 16]]), ln('AS', 'AS', 2, [[2, 50], [92, 50]])], eq: ['AD', 'AS'], names: { AD: 'Agregátní poptávka AD' }, outs: ['Produkt Y', 'Cenová hladina P'] },
  fx: { x: 'množství eur', y: 'CZK/EUR', c: [ln('D', 'D', 1, [[12, 84], [80, 16]]), ln('S', 'S', 2, [[12, 16], [80, 84]])], eq: ['D', 'S'], names: { D: 'Poptávka po eurech', S: 'Nabídka eur' }, outs: ['Množství eur', 'Kurz CZK/EUR'] }
};
const DX = 18;
/* posun: k křivka, d směr (1 doprava, −1 doleva); vrátí graf a směr změny [x, y] rovnováhy */
export function shifted(model, k, d) {
  const M = MODELS[model], find = (cs, n) => cs.find(c => c.k === n);
  const e0 = cross(find(M.c, M.eq[0]), find(M.c, M.eq[1]));
  if (!k) return { G: { x: M.x, y: M.y, c: M.c, pt: [{ ...e0, n: 'E₀' }] }, dir: [0, 0] };
  const c = M.c.map(o => o.k === k ? { ...o, n: o.n + '₁', p: o.p.map(([x, y]) => [x + d * DX, y]) } : o);
  const e1 = cross(find(c, M.eq[0]), find(c, M.eq[1])), sg = v => Math.abs(v) < 1e-6 ? 0 : Math.sign(v);
  return { G: { x: M.x, y: M.y, c: [{ ...find(M.c, k), n: '', dash: true }, ...c], pt: [{ ...e0, old: true }, { ...e1, n: 'E₁' }] }, dir: [sg(e1.x - e0.x), sg(e1.y - e0.y)] };
}
const DIRS = ['Klesne', 'Nezmění se', 'Vzroste'];

export function mountEcon(q, el, onEdit) {
  if (q.ui === 'match') return match(q, el);
  if (q.ui === 'shift') return shift(q, el, onEdit);
  if (q.ui === 'point') return point(q, el);
  if (q.graph) {
    el.innerHTML = '<div class="gwrap">' + chart(q.graph) + '</div><div></div>';
    return mountEcon({ ...q, graph: null }, el.lastElementChild, onEdit);
  }
  if (q.ui === 'ano') return yesNo(q, el);
  if (q.ui === 'gaps') return gaps(q, el);
  if (q.ui === 'word') return word(q, el, onEdit);
  return mountMath(q, el, onEdit);
}
/* ANO / NE u každého tvrzení, bod za každé (tak vypadá zkouška). q.r: [[tvrzení, platí 1 | 0, proč], …] */
function yesNo(q, el) {
  const r = q.fixed ? q.r : mix(q.r), pick = r.map(() => null);
  el.innerHTML = '<ul class="yn">' + r.map((x, i) => '<li><span id="yn' + i + '">' + esc(x[0]) + '</span><div role="group" aria-labelledby="yn' + i + '">' + [1, 0].map(v => '<button data-yn="' + i + '" data-v="' + v + '" aria-pressed="false">' + (v ? 'ANO' : 'NE') + '</button>').join('') + '</div></li>').join('') + '</ul>';
  const lis = [...el.querySelectorAll('.yn>li')];
  el.onclick = e => { const b = e.target.closest('[data-yn]'); if (!b) return; pick[+b.dataset.yn] = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  return {
    ready: () => pick.includes(null) ? 'U každého tvrzení vyber ANO, nebo NE. Za špatný tip se body nestrhávají.' : '',
    given: () => r.map((x, i) => (pick[i] ? 'ANO' : 'NE') + '  ' + x[0]).join('\n'),
    check(skip) {
      el.onclick = null;
      const n = r.filter((x, i) => pick[i] === x[1]).length;
      lis.forEach((li, i) => {
        li.querySelectorAll('button').forEach(b => { b.disabled = true; if (+b.dataset.v === r[i][1]) b.classList.add('right'); else if (pick[i] === +b.dataset.v) b.classList.add('wrong'); });
        if (r[i][2]) li.insertAdjacentHTML('beforeend', '<p>' + esc(r[i][2]) + '</p>');
      });
      return { ok: !skip && n === r.length, score: n / r.length, sol: '<ul class="tips">' + r.map(x => '<li><b>' + (x[1] ? 'ANO' : 'NE') + '</b> ' + esc(x[0]) + (x[2] ? ' <small>' + esc(x[2]) + '</small>' : '') + '</li>').join('') + '</ul>', brief: 'vyznačené zeleně u každého tvrzení, i s důvodem.', note: skip || n === r.length ? '' : 'Správně ' + n + ' z ' + r.length + '.' };
    }
  };
}
/* Doplňování do textu. q.lines: věty s {správně|jinak|…}; q.bank = společná nabídka pro {správně} */
function gaps(q, el) {
  const want = [], opts = [];
  const html = q.lines.map(l => '<p>' + l.split(/\{([^}]*)\}/).map((t, i) => {
    if (i % 2 === 0) return esc(t);
    const o = t.split('|'), all = mix(q.bank || o); want.push(o[0]); opts.push(all);
    return '<select class="mi wide" aria-label="Doplň"><option value="">doplň…</option>' + all.map(x => '<option>' + esc(x) + '</option>').join('') + '</select>';
  }).join('') + '</p>').join('');
  el.innerHTML = '<div class="gaptext">' + html + '</div>';
  const f = [...el.querySelectorAll('select')];
  return {
    ready: () => f.some(s => !s.value) ? 'Doplň všechna místa.' : '',
    given: () => f.map(s => s.value).join('; '),
    check(skip) {
      const right = f.map((s, i) => s.value === want[i]), n = right.filter(Boolean).length;
      f.forEach((s, i) => { s.classList.add(right[i] ? 'gok' : 'gbad'); s.disabled = true; });
      return { ok: !skip && n === f.length, score: n / f.length, sol: '<ul class="tips">' + q.lines.map(l => '<li>' + esc(l).replace(/\{([^|}]*)[^}]*\}/g, '<b>$1</b>') + '</li>').join('') + '</ul>', note: skip || n === f.length ? '' : 'Správně ' + n + ' z ' + f.length + '.' };
    }
  };
}
// Krátká odpověď slovem; na velikosti písmen, diakritice a tečce nezáleží. q.a: [uznané tvary]
const plainWord = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function word(q, el, onEdit) {
  el.innerHTML = '<input class="inp" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Tvoje odpověď" placeholder="Tvoje odpověď">';
  const x = el.firstChild; el.oninput = onEdit;
  return {
    ready: () => x.value.trim() ? '' : 'Nejdřív odpověz.', given: () => x.value,
    check() { x.disabled = true; const ok = q.a.map(plainWord).includes(plainWord(x.value)); return { ok, sol: esc(q.a[0]) }; }
  };
}

const selects = (rows, opts, name) => rows.map((r, i) => '<label class="mrowl"><span>' + esc(r) + '</span><select class="mi wide" data-mi="' + i + '"><option value="">' + esc(name || 'vyber…') + '</option>' + opts.map(([v, t]) => '<option value="' + v + '">' + esc(t) + '</option>').join('') + '</select></label>').join('');
function grade(el, want) {
  const f = [...el.querySelectorAll('select.mi')], right = f.map((s, i) => s.value === String(want[i]));
  f.forEach((s, i) => { s.classList.add(right[i] ? 'gok' : 'gbad'); s.disabled = true; });
  return right;
}
// q.p: [[pojem, význam], …]; stejný význam se smí opakovat
function match(q, el) {
  const p = mix(q.p), vals = mix([...new Set(q.p.map(x => x[1]).concat(q.extra || []))]);
  el.innerHTML = '<div class="match">' + selects(p.map(x => x[0]), vals.map((v, i) => [i, v])) + '</div>';
  const f = () => [...el.querySelectorAll('select.mi')];
  return {
    ready: () => f().some(s => !s.value) ? 'Přiřaď všechny řádky.' : '',
    given: () => f().map((s, i) => p[i][0] + ' = ' + (vals[s.value] ?? '')).join('\n'),
    check(skip) {
      const right = grade(el, p.map(x => vals.indexOf(x[1]))), n = right.filter(Boolean).length;
      return { ok: n === p.length, score: n / p.length, sol: '<ul class="tips">' + p.map(x => '<li>' + esc(x[0] + ': ' + x[1]) + '</li>').join('') + '</ul>', note: skip || n === p.length ? '' : 'Správně ' + n + ' z ' + p.length + '.' };
    }
  };
}
// q: { model, k: 'D' | null, d: 1 | −1 }; druhý krok je přečíst z grafu, co se stalo s rovnováhou
function shift(q, el, onEdit) {
  const M = MODELS[q.model], btns = Object.entries(M.names).flatMap(([k, n]) => [[k, -1, n + ' doleva'], [k, 1, n + ' doprava']]).concat([['', 0, 'Žádná křivka, jen pohyb po ní']]);
  let sel = null;
  el.innerHTML = '<div class="gwrap"></div><div class="shifts" role="group" aria-label="Co se posune">' + btns.map((b, i) => '<button class="opt" data-sh="' + i + '"><span>' + esc(b[2]) + '</span></button>').join('') + '</div><div class="outs" hidden><p class="mlabel">Co se stane s rovnováhou?</p>' + selects(M.outs, DIRS.map((t, i) => [i - 1, t])) + '</div>';
  const g = el.querySelector('.gwrap'), outs = el.querySelector('.outs'), bs = [...el.querySelectorAll('[data-sh]')];
  const draw = b => { g.innerHTML = chart(shifted(q.model, b && b[0], b && b[1]).G); };
  draw(null);
  el.onclick = e => { const b = e.target.closest('[data-sh]'); if (!b) return; sel = btns[b.dataset.sh]; bs.forEach(x => x.classList.toggle('sel', x === b)); outs.hidden = !sel[0]; draw(sel); if (onEdit) onEdit(); };
  const good = btns.find(b => b[0] === (q.k || '') && b[1] === (q.k ? q.d : 0)), dir = shifted(q.model, q.k, q.d).dir;
  return {
    ready: () => !sel ? 'Nejdřív vyber, co se posune.' : sel[0] && [...el.querySelectorAll('select.mi')].some(s => !s.value) ? 'Doplň, co se stane s rovnováhou.' : '',
    given: () => sel ? sel[2] : '',
    check(skip) {
      el.onclick = null;
      const mine = sel === good; let outsOk = true;
      if (good[0]) { outs.hidden = false; outsOk = grade(el, dir).every(Boolean); }
      else outs.hidden = true;
      bs.forEach((b, i) => { if (btns[i] === good) b.classList.add('right'); else if (btns[i] === sel) b.classList.add('wrong'); b.disabled = true; });
      draw(good);
      return { ok: mine && outsOk, sol: esc(good[2]) + (good[0] ? '. ' + M.outs.map((o, i) => esc(o + ': ' + DIRS[dir[i] + 1].toLowerCase())).join(', ') : '') + '.', note: skip ? '' : mine && !outsOk ? 'Křivku máš dobře, spletla se rovnováha. Porovnej E₁ s původním bodem v grafu.' : '' };
    }
  };
}
// q: { graph, pts: [{ x, y, ok, n popis bodu }] }
function point(q, el) {
  let sel = null; const ab = 'ABCDEFGH';
  el.innerHTML = '<div class="gwrap pts">' + chart(q.graph) + q.pts.map((p, i) => '<button class="gbtn" data-pt="' + i + '" style="left:' + (X(p.x) / W * 100) + '%;top:' + (Y(p.y) / H * 100) + '%" aria-label="Bod ' + ab[i] + '"><b>' + ab[i] + '</b></button>').join('') + '</div>';
  const bs = [...el.querySelectorAll('[data-pt]')], ok = q.pts.findIndex(p => p.ok);
  el.onclick = e => { const b = e.target.closest('[data-pt]'); if (!b) return; sel = +b.dataset.pt; bs.forEach(x => x.classList.toggle('sel', x === b)); };
  return {
    ready: () => sel === null ? 'Klikni na bod v grafu.' : '',
    given: () => sel === null ? '' : 'Bod ' + ab[sel],
    check(skip) {
      el.onclick = null;
      bs.forEach((b, i) => { if (i === ok) b.classList.add('right'); else if (i === sel) b.classList.add('wrong'); b.disabled = true; });
      return { ok: sel === ok, sol: 'bod ' + ab[ok], note: skip || sel === ok ? '' : 'Bod ' + ab[sel] + ' je ' + q.pts[sel].n + '.' };
    }
  };
}
