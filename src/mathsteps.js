/* Metody, které se v matice procházejí klikáním krok za krokem (viz stepsUi v mathui.js). */
import { show, key, zc, omegas, entering, pivotMoves, pivot, simplexStart, vogelState, indexMoves, allocate, vogelDone, cost, potentials, tests, loop, theta, shift, tspState, tspFree, tspPenalties, tspMoves, tspGo, mayerState, mayerMoves, mayerGo } from './math.js';
import { transportTable } from './mathui.js';

const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const pos = k => k.split(',').map(Number);
const btn = (k, v, c = '') => '<td' + (c ? ' class="' + c + '"' : '') + '><button data-mk="' + k + '">' + v + '</button></td>';

/* Simplexová tabulka. o: { click, col: zvýrazněný sloupec (ukáže ω), cell: zvýrazněný pivot, blind: skrýt z−c } */
export function simplexTable(st, o = {}) {
  // jen ke čtení: když jsou pomocné proměnné z báze pryč, jejich sloupce už nic neříkají
  const keep = st.names.map((n, j) => o.click || n[0] !== 'p' ? j : -1).filter(j => j >= 0);
  if (keep.length < st.names.length && st.basis.every(j => st.names[j][0] !== 'p')) return simplexTable({ ...st, names: keep.map(j => st.names[j]), c: keep.map(j => st.c[j]), basis: st.basis.map(j => keep.indexOf(j)), A: st.A.map(r => [...keep.map(j => r[j]), r[r.length - 1]]) }, { ...o, col: o.col === undefined ? undefined : keep.indexOf(o.col) });
  const z = zc(st), w = o.col !== undefined ? omegas(st, o.col) : null, m = st.A[0].length - 1;
  const hl = (i, j) => o.cell === key(i, j) ? 'pv' : j === o.col ? 'hl' : '';
  return '<div class="scroll"><table class="mg sx' + (o.click ? ' click' : '') + '"><tbody><tr><th></th><th>c<sub>j</sub></th>' + st.c.map(c => '<th>' + show(c) + '</th>').join('') + '<th></th>' + (w ? '<th></th>' : '') + '</tr>' +
    '<tr><th>báze</th><th>c<sub>B</sub></th>' + st.names.map((n, j) => '<th' + (j === o.col ? ' class="hl"' : '') + '>' + sub(n) + '</th>').join('') + '<th>b</th>' + (w ? '<th>ω</th>' : '') + '</tr>' +
    st.A.map((r, i) => '<tr><th>' + sub(st.names[st.basis[i]]) + '</th><td>' + show(st.c[st.basis[i]]) + '</td>' + r.map((x, j) => j === m ? '<td class="bar"><b>' + show(x) + '</b></td>' : o.click ? btn(key(i, j), show(x)) : '<td class="' + hl(i, j) + '">' + show(x) + '</td>').join('') + (w ? '<td>' + (w[i] ? show(w[i]) : '–') + '</td>' : '') + '</tr>').join('') +
    (o.blind ? '' : '<tr class="zc"><th>z<sub>j</sub> − c<sub>j</sub></th><td></td>' + z.map((x, j) => '<td class="' + (j === m ? 'bar' : j === o.col ? 'hl' : '') + '">' + show(x) + '</td>').join('') + (w ? '<td></td>' : '') + '</tr>') + '</tbody></table></div>';
}
export function simplexSteps(lp) {
  return {
    st: simplexStart(lp), first: 'Klikni na pivot: klíčový sloupec podle z − c, klíčový řádek podle nejmenšího ω = b / číslo v klíčovém sloupci.',
    draw: (st, click) => simplexTable(st, { click }), moves: pivotMoves, done: st => !entering(st).length,
    go: (st, k) => pivot(st, ...pos(k)),
    why(st, k) {
      const [i, j] = pos(k), e = entering(st), want = e.map(x => sub(st.names[x])).join(' nebo ');
      if (!e.includes(j)) return 'Vstupuje ' + want + ', tam je z − c ' + (st.max ? 'nejvíc záporné.' : 'nejvíc kladné.');
      const w = omegas(st, j);
      return w[i] ? 'Sloupec sedí, ale ω je tu ' + show(w[i]) + ' a jinde je menší.' : 'Sloupec sedí, ale pivot musí být kladné číslo.';
    },
    said: (o, k) => { const [i, j] = pos(k); return 'Do báze šlo ' + sub(o.names[j]) + ', z báze odešlo ' + sub(o.names[o.basis[i]]) + '.'; }
  };
}

const cell = (k, T) => { const [i, j] = pos(k); return (T.fict === i ? 'VDF' : 'VD' + sub(i + 1)) + '–S' + sub(j + 1); };
export function indexSteps(T) {
  return {
    st: vogelState(T), first: 'Klikni na pole s nejnižší sazbou.' + (T.fict !== undefined ? ' Nuly u fiktivního dodavatele nech až na konec.' : ''),
    draw: (st, click) => transportTable({ T, x: st.x }, { click, off: vogelDone(st) ? null : st, left: { a: st.a, b: st.b } }), moves: indexMoves, done: vogelDone,
    go: (st, k) => allocate(st, ...pos(k)),
    why(st, k) { const [i, j] = pos(k); return !st.rows.includes(i) || !st.cols.includes(j) ? 'Tenhle řádek nebo sloupec už je vyčerpaný.' : i === T.fict ? 'Fiktivní dodavatel přijde na řadu až po skutečných.' : 'Najdeš ještě nižší sazbu.'; },
    said: (o, k, st) => 'Do ' + cell(k, T) + ' jde ' + st.x[k] + '.'
  };
}
export function modiSteps(T, x) {
  return {
    st: { x }, first: 'Potenciály i perspektivity jsou spočítané. Klikni na pole, které má vstoupit.',
    draw: (st, click) => { const { u, v } = potentials(T, st.x); return transportTable({ T, x: st.x, u, v, t: tests(T, st.x) }, { click }); },
    moves(st) { const t = tests(T, st.x), m = Math.max(...Object.values(t)); return new Set(Object.keys(t).filter(k => t[k] === m && m > 0)); },
    done: st => Object.values(tests(T, st.x)).every(v => v <= 0),
    go: (st, k) => { const lp = loop(st.x, k); return { x: shift(st.x, lp), lp }; },
    why: (st, k) => k in st.x ? 'Tohle pole už obsazené je, vybírej z prázdných.' : 'Vstupuje pole s největší kladnou perspektivitou.',
    said: (o, k, st) => 'Obvod ' + st.lp.map(c => cell(c, T)).join(' → ') + ', přesunulo se ' + (theta(o.x, st.lp) || 'eps') + '. Náklady ' + cost(T, o.x) + ' → ' + cost(T, st.x) + '.'
  };
}

// matice vzdáleností; o: { click, cls(i, j), p: diference }
export function distTable(D, names, o = {}) {
  const c = o.cls || (() => '');
  return '<div class="scroll"><table class="mg st dist' + (o.click ? ' click' : '') + '"><tbody><tr><th>z ↓ do →</th>' + names.map(n => '<th>' + n + '</th>').join('') + (o.p ? '<th>dif.</th>' : '') + '</tr>' +
    D.map((r, i) => '<tr><th>' + names[i] + '</th>' + r.map((d, j) => i === j ? '<td>–</td>' : o.click ? btn(key(i, j), d, c(i, j)) : '<td class="' + c(i, j) + '">' + d + '</td>').join('') + (o.p ? '<td class="' + (o.p.r[i] === o.p.max ? 'mx1' : 'dif') + '">' + (o.p.r[i] ?? '') + '</td>' : '') + '</tr>').join('') +
    (o.p ? '<tr><th>dif.</th>' + D.map((_, j) => '<td class="' + (o.p.c[j] === o.p.max ? 'mx1' : 'dif') + '">' + (o.p.c[j] ?? '') + '</td>').join('') + '<td></td></tr>' : '') + '</tbody></table></div>';
}
export function neighbourSteps(D, names, s) {
  const end = t => t.length > D.length;
  return {
    st: [s], first: 'Jsi v ' + names[s] + '. Klikni v jeho řádku na nejkratší cestu.',
    draw: (t, click) => distTable(D, names, { click, cls: (i, j) => t.some((x, k) => k && t[k - 1] === i && x === j) ? 'hl' : t.includes(j) && !end(t) || (i !== t[t.length - 1] && !end(t)) ? 'off' : '' }) + '<p class="route">' + t.map(x => names[x]).join(' → ') + '</p>',
    moves(t) { const i = t[t.length - 1], free = D.map((_, j) => j).filter(j => !t.includes(j)), m = Math.min(...free.map(j => D[i][j])); return new Set(free.filter(j => D[i][j] === m).map(j => key(i, j))); },
    done: end,
    go: (t, k) => { const n = t.concat(pos(k)[1]); return n.length === D.length ? n.concat(s) : n; },
    why(t, k) { const [i, j] = pos(k), at = t[t.length - 1]; return i !== at ? 'Teď jsi v ' + names[at] + ', hledej v jeho řádku.' : t.includes(j) ? names[j] + ' už jsi navštívil.' : 'V řádku je ještě kratší cesta.'; },
    said: (t, k, n) => { const [i, j] = pos(k); return names[i] + ' → ' + names[j] + ', ' + D[i][j] + ' km.' + (n.length > D.length ? ' Zbývá jen návrat do ' + names[s] + ', ten je dopsaný.' : ''); }
  };
}
export function tspSteps(D, names) {
  const end = st => !st.rows.length;
  return {
    st: tspState(D), first: 'Najdi největší diferenci a v jejím řádku nebo sloupci nejkratší cestu. Šedá pole jsou škrtnutá.',
    draw: (st, click) => distTable(D, names, { click, p: end(st) ? null : tspPenalties(st), cls: (i, j) => st.next[i] === j ? 'hl' : tspFree(st, i, j) ? '' : 'off' }),
    moves: tspMoves, done: end, go: (st, k) => tspGo(st, ...pos(k)),
    why(st, k) { const [i, j] = pos(k), p = tspPenalties(st); return !tspFree(st, i, j) ? (st.rows.includes(i) && st.cols.includes(j) ? 'Tahle cesta by okruh uzavřela moc brzo.' : 'Tenhle řádek nebo sloupec už je škrtnutý.') : p.r[i] === p.max || p.c[j] === p.max ? 'Řádek nebo sloupec sedí, ale je tam kratší cesta.' : 'Největší diference je ' + p.max + ', začni tam.'; },
    said: (o, k) => { const [i, j] = pos(k); return 'Vybráno ' + names[i] + ' → ' + names[j] + ' (' + D[i][j] + ' km). Řádek ' + names[i] + ', sloupec ' + names[j] + ' a předčasné uzavření jsou škrtnuté.'; }
  };
}
export function mayerSteps(D, names, cap) {
  return {
    st: mayerState(D, cap), first: 'První okruh začni nejvzdálenějším místem od skladu: klikni na něj v řádku Sklad.',
    draw: (st, click) => distTable(D, names, { click, cls: (i, j) => { const t = st.tours[st.tours.length - 1]; return !st.left.length ? '' : !st.left.includes(j) ? 'off' : (t.length ? t.includes(i) : i === 0) ? 'hl' : ''; } }) + '<p class="route">' + st.tours.map((t, k) => (k + 1) + '. okruh: ' + (t.map(x => names[x]).join(', ') || '…')).join(' · ') + '</p>',
    moves: mayerMoves, done: st => !st.left.length, go: (st, k) => mayerGo(st, pos(k)[1]),
    why(st, k) { const [i, j] = pos(k), t = st.tours[st.tours.length - 1]; return j === 0 ? 'Sklad se nevybírá, patří do každého okruhu.' : !st.left.includes(j) ? names[j] + ' už v okruhu je.' : !t.length ? 'Nový okruh začíná v řádku Sklad největší vzdáleností.' : !t.includes(i) ? 'Hledej jen v řádcích míst, která už v okruhu jsou.' : 'Mezi vyznačenými řádky je ještě kratší vzdálenost.'; },
    said: (o, k, st) => names[pos(k)[1]] + ' patří do okruhu ' + o.tours.length + '.' + (st.tours.length > o.tours.length ? ' Okruh je plný, začni další největší vzdáleností od skladu.' : '')
  };
}
