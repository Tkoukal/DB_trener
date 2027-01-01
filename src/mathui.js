/* Rozhraní úloh z matiky: vykreslení, klikání v tabulce a kontrola odpovědi. Zadání tvoří src/matika.js. */
import { show, parseNum, sameNum, isZero, jordan, solvedRows, key, vogelState, vogelMoves, vogelDone, penalties, allocate, fillRest, cost } from './math.js';
import { sheetUi } from './sheetui.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const VD = (i, T) => T && T.fict === i ? 'VDF' : 'VD' + sub(i + 1), S = j => 'S' + sub(j + 1);
const name = k => { const [i, j] = k.split(',').map(Number); return VD(i) + '–' + S(j); };
const pos = k => k.split(',').map(Number);

// matice v závorkách; o: { row, col, cell, bar } = co zvýraznit a kde je čára rozšířené matice
export function matrix(A, o = {}) {
  return '<table class="mx"><tbody>' + A.map((r, i) => '<tr>' + r.map((x, j) => '<td class="' + (o.row === i || o.col === j ? 'hl ' : '') + (o.cell === key(i, j) ? 'pv ' : '') + (o.bar === j ? 'bar' : '') + '">' + show(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
}
// tabulka z buněk { h } nadpis, { v } hodnota, { hl } zvýraznit, { k } jde kliknout
export function plain(rows, cls = 'mg', clickable) {
  return '<div class="scroll"><table class="' + cls + '"><tbody>' + rows.map(r => '<tr>' + r.map(c => {
    if (c.k !== undefined && clickable) return '<td><button data-mk="' + c.k + '">' + txt(c.v) + '</button></td>';
    return 'h' in c ? '<th' + (c.hl ? ' class="hl"' : '') + '>' + esc(c.h) + '</th>' : '<td' + (c.hl ? ' class="hl"' : '') + '>' + txt(c.v) + '</td>';
  }).join('') + '</tr>').join('') + '</tbody></table></div>';
}
const txt = v => typeof v === 'string' ? esc(v) : show(v);
// čísla v zadání jako tlačítka, klepnutím se přepíšou do tabulky (q.tap)
const chips = t => t.split(/(\d+(?:,\d+)?)/).map((x, i) => i % 2 ? '<button class="numb" data-num="' + x + '">' + x + '</button>' : esc(x)).join('');
function given(q) {
  return (q.text ? '<p class="story">' + (q.tap ? chips(q.text) : esc(q.text)) + '</p>' : '') +
    (q.eqs ? '<div class="eqs">' + q.eqs.map(e => '<div>' + esc(e) + '</div>').join('') + '</div>' : '') +
    (q.pre ? '<div class="mrow">' + q.pre.map(p => '<figure>' + (p.n ? '<figcaption>' + esc(p.n) + '</figcaption>' : '') + matrix(p.m, p) + '</figure>').join('') + '</div>' : '') +
    (q.tabs || []).map(t => (t.n ? '<p class="mlabel">' + esc(t.n) + '</p>' : '') + plain(t.rows, 'mg st')).join('') + (q.svg || '');
}
/* Dopravní tabulka. tp: { T, x množství, u, v potenciály, t perspektivity, lp vyznačený obvod, p diference }
   o: { click: pole jde kliknout, sel: vybraná pole, sign: znaménka, off: vyškrtnuté řádky a sloupce } */
export function transportTable(tp, o = {}) {
  const { T, x } = tp, sign = o.sign || Object.fromEntries((tp.lp || []).map((k, i) => [k, i % 2 ? '−' : '+']));
  const left = o.left || { a: T.a, b: T.b };
  let h = '<div class="scroll"><table class="tp"><thead><tr><th></th>' + T.b.map((_, j) => '<th>' + S(j) + (tp.v ? '<small>V = ' + show(tp.v[j]) + '</small>' : '') + '</th>').join('') + '<th>kap.</th>' + (tp.p ? '<th>dif.</th>' : '') + '</tr></thead><tbody>';
  T.a.forEach((_, i) => {
    const ro = o.off && !o.off.rows.includes(i);
    h += '<tr' + (ro ? ' class="off"' : '') + '><th>' + VD(i, T) + (tp.u ? '<small>U = ' + show(tp.u[i]) + '</small>' : '') + '</th>' + T.b.map((_, j) => {
      const k = key(i, j), has = k in x, co = o.off && !o.off.cols.includes(j), t = tp.t && k in tp.t ? '<i class="ps' + (tp.t[k] > 0 ? ' up' : '') + '">' + show(tp.t[k]) + '</i>' : '';
      const inner = t + '<i class="rate">' + T.c[i][j] + '</i><b>' + (has ? x[k] || 'eps' : '') + '</b>' + (sign[k] ? '<em class="' + (sign[k] === '+' ? 'plus' : 'minus') + '">' + sign[k] + '</em>' : '');
      const cls = (has ? 'has ' : '') + (sign[k] ? 'inlp ' : '') + (co ? 'off ' : '') + (o.sel && o.sel.includes(k) ? 'sel ' : '') + (o.start === k ? 'start ' : '');
      return '<td class="' + cls + '">' + (o.click ? '<button data-mk="' + k + '" aria-label="Pole ' + name(k) + ', sazba ' + T.c[i][j] + (has ? ', množství ' + x[k] : ', prázdné') + '">' + inner + '</button>' : '<div>' + inner + '</div>') + '</td>';
    }).join('') + '<td class="cap">' + left.a[i] + '</td>' + (tp.p ? '<td class="dif' + (tp.p.r[i] === tp.p.max ? ' mx1' : '') + '">' + (tp.p.r[i] ?? '') + '</td>' : '') + '</tr>';
  });
  h += '<tr><th>požad.</th>' + T.b.map((_, j) => '<td class="cap">' + left.b[j] + '</td>').join('') + '<td class="cap"></td>' + (tp.p ? '<td class="cap"></td>' : '') + '</tr>';
  if (tp.p) h += '<tr><th>dif.</th>' + T.b.map((_, j) => '<td class="dif' + (tp.p.c[j] === tp.p.max ? ' mx1' : '') + '">' + (tp.p.c[j] ?? '') + '</td>').join('') + '<td class="cap"></td><td class="cap"></td></tr>';
  return h + '</tbody></table></div>';
}
const KEYS = '<div class="sym touch mkeys" role="group" aria-label="Znaky"><button class="symb" data-msym="−">− mínus</button><button class="symb" data-msym="/">/ zlomek</button></div>';
const NUM = 'type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false"';

/* Připojí úlohu do el. Vrací { ready(): chybí-li odpověď, řekne co, check(): { ok, sol, note, tips, retry } } */
export function mountMath(q, el, onEdit) {
  const top = given(q);
  if (q.ui === 'grid') return grid(q, el, top, onEdit);
  if (q.ui === 'mc') return choice(q, el, top);
  if (q.ui === 'cell') return cell(q, el, top);
  if (q.ui === 'loop') return loopUi(q, el, top);
  if (q.ui === 'jordan') return jordanUi(q, el, top, onEdit);
  if (q.ui === 'self') return selfUi(q, el, top);
  if (q.ui === 'multi') return multi(q, el, top);
  if (q.ui === 'steps') return stepsUi(q, el, top, onEdit);
  if (q.ui === 'sheet') return sheetUi(q, el, top, onEdit);
  if (q.ui === 'vogel') return vogelUi(q, el, top);
  throw new Error('Neznámý typ úlohy ' + q.ui);
}

// buňka { mir: n } jen opakuje políčko n (souměrná tabulka), q.from = kolik políček je v tabulkách před touhle
function gridHTML(q, fill) {
  let n = q.from || 0; const cells = q.rows.flat().filter(c => 'a' in c);
  const rows = q.rows.map(r => '<tr>' + r.map((c, j) => {
    const bar = q.bar === j ? ' class="bar"' : '';
    if ('h' in c && !('a' in c)) return '<th' + bar + '>' + esc(c.h) + '</th>';
    if ('v' in c) return '<td' + bar + '>' + txt(c.v) + '</td>';
    if ('mir' in c) return '<td class="mir" data-mir="' + c.mir + '">' + (fill ? show(cells[c.mir].a) : '') + '</td>';
    const i = n++;
    if (fill) return '<td' + bar + '><b>' + (c.s ? esc([].concat(c.a).map(k => c.s[k]).join(' / ')) : show(c.a)) + '</b></td>';
    if (c.s) return '<td' + bar + '><select class="mi" data-mi="' + i + '" aria-label="Vyber"><option value="">?</option>' + c.s.map((s, k) => '<option value="' + k + '">' + esc(s) + '</option>').join('') + '</select></td>';
    return '<td' + bar + '><input class="mi" data-mi="' + i + '" ' + NUM + ' aria-label="Doplň číslo"></td>';
  }).join('') + '</tr>').join('');
  return '<div class="scroll"><table class="' + (q.mat ? 'mx' : 'mg') + '"><tbody>' + rows + '</tbody></table></div>';
}
const BADNUM = 'Do políčka patří číslo, třeba 3, −2, 0,5 nebo 1/2.';
function readInputs(el, cells) {
  const f = [...el.querySelectorAll('.mi')];
  return {
    f, empty: f.some(i => !i.value.trim()),
    bad: f.filter((x, i) => !cells[i].s && x.value.trim() && !parseNum(x.value)),
    right: f.map((x, i) => cells[i].s ? [].concat(cells[i].a).map(String).includes(x.value) : sameNum(x.value, cells[i].a))
  };
}
function mark(r) { r.f.forEach((x, i) => { x.classList.toggle('gok', r.right[i]); x.classList.toggle('gbad', !r.right[i]); x.disabled = true; }); }
function grid(q, el, top, onEdit) {
  const first = q.rows.flat().filter(c => 'a' in c), cells = first.concat((q.rows2 || []).flat().filter(c => 'a' in c));
  const both = fill => gridHTML(q, fill) + (q.rows2 ? '<p class="mlabel">' + esc(q.label2) + '</p>' + gridHTML({ rows: q.rows2, from: first.length }, fill) : '');
  el.innerHTML = top + (q.tap ? '<p class="small muted">Klepni na číslo v zadání a skočí do modrého políčka. Nebo ho napiš.</p>' : '') + (q.tp ? transportTable(q.tp) : '') + '<div class="answer">' + (q.label ? '<p class="mlabel">' + esc(q.label) + ' =</p>' : '') + both() + '</div>' + KEYS;
  const mirror = () => el.querySelectorAll('[data-mir]').forEach(x => { x.textContent = el.querySelector('[data-mi="' + x.dataset.mir + '"]').value; });
  el.oninput = () => { mirror(); onEdit(); };
  if (q.tap) tapFill(el);
  return {
    ready: () => readInputs(el, cells).empty ? 'Vyplň všechna políčka.' : '',
    check(skip) {
      const r = readInputs(el, cells), sol = both(true);
      if (!skip && r.bad.length) return { ok: false, sol, retry: [BADNUM] };
      if (!skip) mark(r);
      const wrong = r.right.filter(x => !x).length;
      return { ok: !wrong, score: 1 - wrong / cells.length, sol, note: wrong && !skip && cells.length > 1 ? 'Správně ' + (cells.length - wrong) + ' z ' + cells.length + ' políček. Chybná jsou červeně.' : '' };
    }
  };
}
// klepnutí na číslo v zadání ho zapíše do vybraného políčka a posune výběr na další prázdné
function tapFill(el) {
  const f = [...el.querySelectorAll('input.mi')], touch = !matchMedia('(pointer:fine)').matches;
  let now = null;
  const pick = x => { now = x || null; f.forEach(i => i.classList.toggle('now', i === now)); };
  pick(f[0]);
  el.addEventListener('focusin', e => { if (f.includes(e.target)) pick(e.target); });
  el.addEventListener('click', e => {
    const b = e.target.closest('.numb'); if (!b || !now || now.disabled) return;
    now.value = b.dataset.num; b.classList.add('used');
    now.dispatchEvent(new Event('input', { bubbles: true }));
    const i = f.indexOf(now); pick(f.slice(i + 1).concat(f.slice(0, i)).find(x => !x.value.trim()));
    // na dotyku by se jinak vysunula klávesnice
    if (touch) { if (f.includes(document.activeElement)) document.activeElement.blur(); } else if (now) now.focus();
  });
}
/* nápověda: zamkne prvních n špatných možností a vrátí jejich čísla */
export function hideWrong(buttons, num, right, n) {
  const gone = buttons.map(num).filter(i => i !== right).sort((a, b) => a - b).slice(0, n);
  buttons.forEach(b => { if (gone.includes(num(b))) { b.disabled = true; b.classList.add('gone'); b.classList.remove('sel'); } });
  return gone;
}
function choice(q, el, top) {
  let sel = null;
  const order = q.o.map((_, i) => i); if (!q.fixed) order.sort(() => Math.random() - .5);
  el.innerHTML = top + (q.tp ? transportTable(q.tp) : '') + '<div class="opts">' + order.map((o, i) => '<button class="opt" data-mo="' + o + '"><kbd>' + (i + 1) + '</kbd><span>' + esc(q.o[o]) + '</span></button>').join('') + '</div>';
  const bs = [...el.querySelectorAll('[data-mo]')];
  el.onclick = e => { const b = e.target.closest('[data-mo]'); if (!b) return; sel = +b.dataset.mo; bs.forEach(x => x.classList.toggle('sel', x === b)); };
  return {
    ready: () => sel === null ? 'Nejdřív odpověz.' : '',
    hide(n) { if (hideWrong(bs, b => +b.dataset.mo, q.a, n).includes(sel)) sel = null; },
    check() { el.onclick = null; bs.forEach(b => { const o = +b.dataset.mo; if (o === q.a) b.classList.add('right'); else if (o === sel) b.classList.add('wrong'); b.disabled = true; }); return { ok: sel === q.a, sol: esc(q.o[q.a]) }; }
  };
}
function cell(q, el, top) {
  let sel = null, over = false;
  const draw = () => {
    const st = k => over ? (q.ok.includes(k) ? ' right' : k === sel ? ' wrong' : '') : k === sel ? ' sel' : '';
    el.innerHTML = top + (q.tp ? transportTable(q.tp, { click: true }) : !q.mat ? plain(q.rows, 'mg st click', true) : '<table class="mx click"><tbody>' + q.rows.map(r => '<tr>' + r.map(c => '<td><button data-mk="' + c.k + '">' + show(c.v) + '</button></td>').join('') + '</tr>').join('') + '</tbody></table>');
    el.querySelectorAll('[data-mk]').forEach(b => { const s = st(b.dataset.mk); if (s) b.classList.add(s.trim()); b.disabled = over; });
  };
  draw();
  el.onclick = e => { const b = e.target.closest('[data-mk]'); if (!b || over) return; sel = b.dataset.mk; draw(); el.querySelector('[data-mk="' + sel + '"]').focus(); };
  return {
    ready: () => sel ? '' : 'Nejdřív klikni na pole v tabulce.',
    check() { over = true; draw(); return { ok: q.ok.includes(sel), sol: q.tp ? esc(q.ok.map(name).join(' nebo ')) : 'zeleně vyznačené pole' }; }
  };
}
function loopUi(q, el, top) {
  let path = [q.start], over = false, msg = '';
  const { x } = q.tp, signs = p => Object.fromEntries(p.map((k, i) => [k, i % 2 ? '−' : '+']));
  const draw = () => {
    el.innerHTML = top + transportTable(q.tp, { click: true, sign: signs(over ? q.lp : path), start: q.start }) +
      (over ? '' : '<div class="runrow"><button class="btn ghost" data-mundo' + (path.length > 1 ? '' : ' disabled') + '>Zpět o krok</button><span class="muted small" aria-live="polite">' + (msg || 'Rohů zatím: ' + path.length) + '</span></div>');
    if (over) el.querySelectorAll('button').forEach(b => { b.disabled = true; });
  };
  draw();
  el.onclick = e => {
    if (over) return;
    if (e.target.closest('[data-mundo]')) { path.pop(); msg = ''; return draw(); }
    const b = e.target.closest('[data-mk]'); if (!b) return;
    const k = b.dataset.mk, last = path[path.length - 1], [i, j] = pos(k), [a, c] = pos(last);
    msg = '';
    if (k === last && path.length > 1) path.pop();
    else if (k === q.start) msg = path.length > 3 ? 'Obvod je uzavřený, zkontroluj ho.' : 'Tady obvod začíná a končí.';
    else if (path.includes(k)) msg = 'Tohle pole už v obvodu je.';
    else if (!(k in x)) msg = 'Zahnout můžeš jen v obsazeném poli.';
    else if (i !== a && j !== c) msg = 'Z ' + name(last) + ' můžeš jen vodorovně nebo svisle.';
    else path.push(k);
    draw(); el.querySelector('[data-mk="' + k + '"]').focus();
  };
  return {
    ready: () => path.length < 4 ? 'Obvod má aspoň 4 rohy, pokračuj v klikání.' : '',
    check(skip) {
      const mine = path, ok = mine.length === q.lp.length && q.lp.every((k, i) => mine[i] === k || mine[(mine.length - i) % mine.length] === k);
      over = true; draw();
      const extra = mine.find(k => !q.lp.includes(k));
      return { ok, sol: esc(q.lp.map(name).join(' → ')), note: ok || skip ? '' : extra ? 'Pole ' + name(extra) + ' do obvodu nepatří. Správný obvod je teď v tabulce.' : 'Obvod není celý. Správný je teď v tabulce.' };
    }
  };
}
function jordanUi(q, el, top, onEdit) {
  let hist = [], M = q.start, last = null, msg = '';
  const cells = q.sol.map(a => ({ a })); let vals = q.sol.map(() => '');
  const keep = () => { el.querySelectorAll('.mi').forEach((x, i) => { vals[i] = x.value; }); };
  const draw = () => {
    const done = solvedRows(M, q.n);
    el.innerHTML = top + '<table class="mx click aug"><thead><tr>' + q.sol.map((_, j) => '<th>x' + sub(j + 1) + '</th>').join('') + '<th>b</th></tr></thead><tbody>' + M.map((r, i) => '<tr>' + r.map((v, j) => j < q.n ? '<td><button data-mk="' + key(i, j) + '"' + (last === key(i, j) ? ' class="pv"' : '') + ' aria-label="Řádek ' + (i + 1) + ', x' + (j + 1) + ': ' + show(v) + '">' + show(v) + '</button></td>' : '<td class="bar">' + show(v) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' +
      '<div class="runrow"><button class="btn ghost" data-mundo' + (hist.length ? '' : ' disabled') + '>Zpět o krok</button><span class="muted small" aria-live="polite">' + (msg || (done ? 'Hotovo, řešení je ve sloupci b.' : hist.length ? 'Kroků: ' + hist.length : 'Klikni na číslo, ze kterého chceš udělat jedničku.')) + '</span></div>' +
      '<div class="scroll"><table class="mg"><tbody><tr>' + q.sol.map((_, j) => '<th>x' + sub(j + 1) + ' =</th><td><input class="mi" data-mi="' + j + '" ' + NUM + ' value="' + esc(vals[j]) + '" aria-label="x' + (j + 1) + '"></td>').join('') + '</tr></tbody></table></div>' + KEYS;
  };
  draw();
  el.oninput = onEdit;
  el.onclick = e => {
    keep();
    if (e.target.closest('[data-mundo]')) { M = hist.pop().M; last = hist.length ? hist[hist.length - 1].k : null; msg = ''; return draw(); }
    const b = e.target.closest('[data-mk]'); if (!b) return;
    const [i, j] = pos(b.dataset.mk);
    if (isZero(M[i][j])) msg = 'Nula být pivotem nemůže, nedá se jí dělit.';
    else {
      hist.push({ M, k: key(i, j) }); M = jordan(M, i, j); last = key(i, j);
      msg = 'Řádek ' + (i + 1) + ' vydělen pivotem, ve zbytku sloupce x' + sub(j + 1) + ' vznikly nuly.';
      if (solvedRows(M, q.n)) msg = 'Hotovo, řešení je ve sloupci b.';
    }
    draw(); el.querySelector('[data-mk="' + key(i, j) + '"]').focus();
  };
  return {
    ready: () => readInputs(el, cells).empty ? 'Zapiš hodnoty všech neznámých.' : '',
    check(skip) {
      const r = readInputs(el, cells), sol = esc(q.sol.map((v, j) => 'x' + sub(j + 1) + ' = ' + show(v)).join(', '));
      if (!skip && r.bad.length) return { ok: false, sol, retry: [BADNUM] };
      if (!skip) mark(r);
      el.onclick = null; el.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const rows = solvedRows(M, q.n);
      return { ok: r.right.every(Boolean), sol, note: r.right.every(Boolean) || skip ? '' : rows && rows.some((x, j) => x !== j) ? 'Pozor, která jednička leží v kterém řádku: x₁ čteš v řádku, kde má sloupec x₁ jedničku.' : '' };
    }
  };
}
function vogelUi(q, el, top) {
  let st = fillRest(vogelState(q.T)), miss = 0, msg = '', bad = false, over = false;
  const draw = () => {
    const end = vogelDone(st);
    el.innerHTML = top + transportTable({ T: q.T, x: st.x, p: end ? null : penalties(st) }, { click: !end && !over, off: end ? null : st, left: { a: st.a, b: st.b } }) +
      '<p class="vmsg ' + (bad ? 'bad' : '') + '" aria-live="polite">' + (msg || 'Kapacity a požadavky se samy snižují, vyčerpané řádky a sloupce zešednou.') + '</p>';
  };
  draw();
  el.onclick = e => {
    const b = e.target.closest('[data-mk]'); if (!b || over) return;
    const k = b.dataset.mk, [i, j] = pos(k), p = penalties(st);
    if (!st.rows.includes(i) || !st.cols.includes(j)) { bad = true; msg = 'Tenhle řádek nebo sloupec už je vyčerpaný.'; }
    else if (!vogelMoves(st).has(k)) {
      miss++; bad = true;
      const line = p.r[i] === p.max || p.c[j] === p.max;
      msg = line ? 'Správný řádek nebo sloupec, ale je tam pole s nižší sazbou.' : 'Největší diference je ' + p.max + '. Začni v řádku nebo sloupci, kde je.';
      if (miss === 1) msg += ' První chybu ti nepočítám.';
    } else {
      st = allocate(st, i, j); const before = Object.keys(st.x).length; st = fillRest(st); bad = false;
      msg = 'Do ' + name(k) + ' jde ' + st.x[k] + '.' + (Object.keys(st.x).length > before ? ' Zbyl jediný řádek nebo sloupec, zbytek je dopsaný.' : '');
      if (vogelDone(st)) msg += ' Hotovo, náklady jsou ' + cost(q.T, st.x) + '. Dej Zkontrolovat.';
    }
    draw();
  };
  return {
    ready: () => vogelDone(st) ? '' : 'Ještě není rozdělené všechno, pokračuj v klikání.',
    check(skip) {
      if (skip) { while (!vogelDone(st)) { const [i, j] = pos([...vogelMoves(st)][0]); st = fillRest(allocate(st, i, j)); } msg = 'Takhle vypadá hotové řešení, náklady jsou ' + cost(q.T, st.x) + '.'; bad = false; }
      over = true; draw();
      return { ok: miss < 2, sol: 'hotový plán je v tabulce, náklady ' + cost(q.T, st.x), note: miss > 1 && !skip ? 'Špatných kliknutí: ' + miss + '.' : '' };
    }
  };
}

// vlastní text nebo výpočet: aplikace ukáže vzor a člověk se ohodnotí sám
function selfUi(q, el, top) {
  el.innerHTML = top + '<textarea class="code" rows="5" aria-label="Tvoje odpověď" placeholder="Napiš odpověď, nebo si ji spočítej na papíře a sem dej jen poznámku."></textarea>';
  return { ready: () => '', check(skip) { const t = el.querySelector('textarea'); t.disabled = true; return { ok: !skip, self: true, given: t.value.trim(), sol: q.sol }; } };
}
function multi(q, el, top) {
  const on = new Set(), order = q.o.map((_, i) => i).sort(() => Math.random() - .5);
  el.innerHTML = top + '<div class="opts two">' + order.map(o => '<button class="opt" data-mo="' + o + '" aria-pressed="false"><kbd></kbd><span>' + esc(q.o[o]) + '</span></button>').join('') + '</div>';
  const bs = [...el.querySelectorAll('[data-mo]')];
  el.onclick = e => { const b = e.target.closest('[data-mo]'); if (!b) return; const o = +b.dataset.mo; on.has(o) ? on.delete(o) : on.add(o); b.classList.toggle('sel', on.has(o)); b.setAttribute('aria-pressed', on.has(o)); b.querySelector('kbd').textContent = on.has(o) ? '✓' : ''; };
  return {
    ready: () => on.size ? '' : 'Vyber aspoň jednu možnost.',
    check(skip) {
      el.onclick = null;
      const may = q.maybe || [], bad = [...on].filter(o => !q.a.includes(o) && !may.includes(o)), hit = [...on].filter(o => q.a.includes(o)), miss = q.a.filter(o => !on.has(o));
      bs.forEach(b => { const o = +b.dataset.mo; if (q.a.includes(o)) b.classList.add('right'); else if (on.has(o) && !may.includes(o)) b.classList.add('wrong'); b.disabled = true; });
      return { ok: !bad.length && !miss.length, score: Math.max(0, (hit.length - bad.length) / q.a.length), sol: esc(q.a.map(o => q.o[o]).join(', ')), note: skip || (!bad.length && !miss.length) ? '' : [miss.length ? 'Chybí: ' + miss.map(o => q.o[o]).join(', ') + '.' : '', bad.length ? 'Nepatří sem: ' + bad.map(o => q.o[o]).join(', ') + '.' : ''].filter(Boolean).join(' ') };
    }
  };
}
/* U multi může být q.maybe: sporné možnosti, které se nepočítají ani jako chyba. */
/* Metoda po krocích. q.m = { st, draw(st, click), moves(st), go(st, k), done(st), why(st, k), said(old, k, new) } z mathsteps.js,
   q.fin = řádky s políčky, které se vyplní na konci */
function stepsUi(q, el, top, onEdit) {
  const m = q.m, cells = (q.fin || []).flat().filter(c => 'a' in c);
  let st = m.st, miss = 0, msg = '', bad = false, over = false, vals = [];
  const draw = () => {
    const end = m.done(st);
    el.innerHTML = top + m.draw(st, !end && !over) + '<p class="vmsg' + (bad ? ' bad' : '') + '" aria-live="polite">' + esc(msg || m.first) + '</p>' + (end && q.fin ? '<div class="answer">' + gridHTML({ rows: q.fin }) + '</div>' + KEYS : '');
    el.querySelectorAll('.mi').forEach((x, i) => { if (vals[i]) x.value = vals[i]; });
  };
  draw(); el.oninput = onEdit;
  el.onclick = e => {
    const b = e.target.closest('[data-mk]'); if (!b || over || m.done(st)) return;
    const k = b.dataset.mk;
    if (!m.moves(st).has(k)) { miss++; bad = true; msg = m.why(st, k) + (miss === 1 ? ' První chybu ti nepočítám.' : ''); }
    else { const old = st; st = m.go(st, k); bad = false; msg = m.said(old, k, st) + (m.done(st) ? (q.fin ? ' Hotovo, vyplň výsledek.' : ' Hotovo, dej Zkontrolovat.') : ''); }
    draw();
  };
  return {
    ready: () => !m.done(st) ? 'Ještě nejsi na konci, pokračuj v klikání.' : cells.length && readInputs(el, cells).empty ? 'Vyplň všechna políčka.' : '',
    check(skip) {
      const sol = q.fin ? gridHTML({ rows: q.fin }, true) : 'hotové řešení je v tabulce';
      if (skip) { while (!m.done(st)) st = m.go(st, [...m.moves(st)][0]); msg = 'Takhle vypadá hotové řešení.'; bad = false; over = true; draw(); el.querySelectorAll('.mi').forEach(x => { x.disabled = true; }); return { ok: false, sol }; }
      const r = readInputs(el, cells);
      if (r.bad.length) return { ok: false, sol, retry: [BADNUM] };
      vals = r.f.map(x => x.value); over = true; draw();
      const r2 = readInputs(el, cells); mark(r2);
      const good = r2.right.every(Boolean);
      return { ok: good && miss < 2, score: Math.max(0, (good ? 1 : 1 - .5 * r2.right.filter(x => !x).length / cells.length) - .15 * Math.max(0, miss - 1)), sol, note: miss > 1 ? 'Špatných kliknutí: ' + miss + '.' : good ? '' : 'Kroky máš dobře, chyba je ve výsledku.' };
    }
  };
}
