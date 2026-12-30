import { describe, it, expect } from 'vitest';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { SECTIONS as OLD_TESTS } from '../src/stare-testy.js';
import { corners, lpGen, rangeB } from '../src/matika2.js';
import { evaluate, format, press } from '../src/calc.js';
import { mixed } from '../src/matika3.js';
import { simplex, values, objective, zc, fr, show, parseNum, sameNum, eq, jordan, reduce, rank, matMul, solvedRows, vogel, vogelState, penalties, vogelMoves, northWest, cost, tests, potentials, loop, shift, theta, regular } from '../src/math.js';

// místní soukromé kapitoly (src/local) se zkouší taky, když tu jsou
const LOCAL = Object.values(import.meta.glob('../src/local/*.js', { eager: true })).flatMap(x => x.SECTIONS || []);
const lessons = MATH_SECTIONS.concat(OLD_TESTS, LOCAL).flatMap(s => s.lessons), items = lessons.flatMap(l => l.items.map((it, i) => ({ ...it, id: l.id + ':' + i })));

describe('čísla', () => {
  it('čte zlomky, desetinná čísla a různá mínus', () => {
    expect(parseNum('−2/4')).toEqual(fr(-1, 2));
    expect(parseNum(' 0,5 ')).toEqual(fr(1, 2));
    expect(parseNum('-3')).toEqual(fr(-3));
    expect(parseNum(',5')).toEqual(fr(1, 2));
    for (const x of ['', 'a', '1/0', '--2', '1/2/3']) expect(parseNum(x)).toBe(null);
  });
  it('uzná zaokrouhlenou třetinu, ale ne moc hrubě', () => {
    expect(sameNum('0,33', fr(1, 3))).toBe(true);
    expect(sameNum('0,3', fr(1, 3))).toBe(false);
    expect(sameNum('2,01', 2)).toBe(false);
  });
});
describe('kalkulačka', () => {
  const type = (...k) => k.reduce(press, { e: '', done: false });
  it('počítá i s předností krát před plus', () => {
    expect(evaluate('12+7×3')).toBe(33); expect(evaluate('10−4−3')).toBe(3); expect(evaluate('5×−2')).toBe(-10);
    expect(format(evaluate('0,1+0,2'))).toBe('0,3'); expect(evaluate('12+')).toBe(12); expect(evaluate('5÷0')).toBe(null); expect(evaluate('')).toBe(null);
  });
  it('klepnutá čísla se sama sčítají', () => {
    expect(evaluate(type({ n: '12' }, { n: '7' }, { n: '30' }).e)).toBe(49);
    expect(evaluate(type({ n: '4' }, { n: '−9' }).e)).toBe(-5); expect(evaluate(type({ n: '4' }, '×', { n: '−9' }).e)).toBe(-36); expect(evaluate(type({ n: '1/2' }, { n: '1/4' }).e)).toBe(0.75);
  });
  it('mazání, čárka a pokračování po rovná se', () => {
    expect(type('5', '+', '−', '3').e).toBe('5−3'); expect(type('1', ',', ',', '5').e).toBe('1,5'); expect(type(',', '5').e).toBe('0,5');
    expect(type('8', '+', '2', '=', '×', '3', '=').e).toBe('30'); expect(type('8', '+', '2', '=', '4').e).toBe('4'); expect(type('8', '9', '⌫').e).toBe('8');
  });
});
describe('výpočty', () => {
  it('násobení a eliminace', () => {
    expect(matMul([[1, 2], [3, 4]], [[5], [6]])).toEqual([[17], [39]]);
    const R = reduce([[2, 1, 5], [1, -3, -1]], 2);
    expect(R.map(r => show(r[2]))).toEqual(['2', '1']);
    expect(rank([[1, 2], [2, 4]], 2)).toBe(1);
    expect(jordan([[2, 4], [3, 1]], 0, 0).map(r => r.map(show))).toEqual([['1', '2'], ['0', '−5']]);
  });
  // učebnicový příklad (Powell Co.): Vogel 779, MODI ho dovede na 743
  const T = { a: [7, 9, 18], b: [5, 8, 7, 14], c: [[19, 30, 50, 10], [70, 30, 40, 60], [40, 8, 70, 20]] };
  it('Vogelova metoda na známém příkladu', () => {
    const p = penalties(vogelState(T));
    expect(Object.values(p.r)).toEqual([9, 10, 12]);
    expect(Object.values(p.c)).toEqual([21, 22, 10, 10]);
    expect([...vogelMoves(vogelState(T))]).toEqual(['2,1']);
    expect(cost(T, vogel(T))).toBe(779);
  });
  it('MODI a obvody dojdou k optimu', () => {
    let x = northWest(T); expect(cost(T, x)).toBe(1015);
    for (let i = 0; i < 20; i++) {
      const t = tests(T, x), [k, d] = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
      if (d <= 0) break;
      const lp = loop(x, k), y = shift(x, lp);
      expect(cost(T, y)).toBe(cost(T, x) - d * theta(x, lp));
      x = y;
    }
    expect(cost(T, x)).toBe(743);
  });
});
describe('metody ze semestru', () => {
  it('simplex dá totéž co rohy v grafu', () => {
    for (let k = 0; k < 40; k++) {
      const lp = lpGen({ steps: [1, 3] }), best = Math.max(...corners(lp.rows).map(p => lp.c[0] * p[0] + lp.c[1] * p[1])), z = objective(simplex(lp).at(-1));
      expect(z.n / z.d).toBeCloseTo(best, 6);
    }
  });
  it('rozsah stability: uvnitř platí duální cena, za hranou už ne', () => {
    let seen = 0;
    for (let k = 0; k < 40; k++) {
      const lp = lpGen({ rels: [0, 0, 0], steps: [2, 3] }), st = simplex(lp).at(-1), z = objective(st), num = f => f.n / f.d;
      for (const i of [0, 1, 2]) {
        const [, hi] = rangeB(st, i), y = num(zc(st)[st.names.indexOf('d' + (i + 1))]); if (!hi || !y) continue;
        const at = f => num(objective(simplex({ ...lp, rows: lp.rows.map((r, j) => j === i ? { ...r, b: f } : r) }).at(-1)));
        const b = lp.rows[i].b, s = (q, w) => ({ n: b * q.d * w + q.n * (w - 1 || 1), d: q.d * w });
        expect(at(s(hi, 1))).toBeCloseTo(num(z) + y * num(hi), 6);
        expect(at({ n: b * hi.d + hi.n + hi.d * 5, d: hi.d })).toBeLessThan(num(z) + y * (num(hi) + 5) - 1e-9); seen++;
      }
    }
    expect(seen).toBeGreaterThan(5);
  });
  it('smíšené strategie zaručí cenu hry oběma hráčům', () => {
    const A = [[3, -1, 2], [-2, 4, 0]], r = mixed(A), n = f => f.n / f.d;
    expect(r.p.reduce((s, x) => s + n(x), 0)).toBeCloseTo(1); expect(r.q.reduce((s, x) => s + n(x), 0)).toBeCloseTo(1);
    expect(Math.min(...[0, 1, 2].map(j => A.reduce((s, q, i) => s + q[j] * n(r.p[i]), 0)))).toBeCloseTo(n(r.price));
    expect(Math.max(...A.map(q => q.reduce((s, v, j) => s + v * n(r.q[j]), 0)))).toBeCloseTo(n(r.price));
  });
});
describe('obsah matiky', () => {
  it('id lekcí se nekříží s databázemi a otázky jsou jedinečné', () => {
    const ids = SECTIONS.flatMap(s => s.lessons.map(l => l.id)).concat(lessons.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(items.map(i => i.q)).size).toBe(items.length);
    for (const l of lessons) expect(l.intro.length).toBeGreaterThan(0);
  });
  for (const x of items) it(`${x.id} ${x.q}`, () => {
    if (x.t === 'mc') { expect(x.o[x.a]).toBeTruthy(); expect(new Set(x.o).size).toBe(x.o.length); expect(x.ex).toBeTruthy(); return; }
    for (let n = 0; n < 60; n++) {
      const q = x.gen(), txt = JSON.stringify(q);
      expect(txt).not.toMatch(/undefined|NaN|null|Infinity/);
      expect(q.q && q.kind && q.hint && q.ex).toBeTruthy();
      if (q.ui === 'grid') {
        const cells = q.rows.concat(q.rows2 || []).flat().filter(c => 'a' in c);
        expect(cells.length).toBeGreaterThan(0);
        for (const c of cells) if (c.s) expect([].concat(c.a).every(k => c.s[k])).toBe(true); else expect(sameNum(show(c.a), c.a)).toBe(true);
      } else if (q.ui === 'multi') {
        expect(new Set(q.o).size).toBe(q.o.length); expect(q.a.length).toBeGreaterThan(0); expect(q.a.length).toBeLessThan(q.o.length);
      } else if (q.ui === 'steps') {
        // metoda musí dojít do konce, ať si při shodě vybereš kterékoliv povolené pole
        let st = q.m.st, k = 0; while (!q.m.done(st) && k++ < 40) { const ks = [...q.m.moves(st)]; expect(ks.length).toBeGreaterThan(0); const c = ks[Math.floor(Math.random() * ks.length)], n = q.m.go(st, c); expect(q.m.said(st, c, n)).toBeTruthy(); st = n; }
        expect(q.m.done(st)).toBe(true); expect(q.m.draw(st, true)).not.toMatch(/undefined|NaN/);
        if (q.lp) { const v = objective(st), w = values(simplex(q.lp).at(-1)); expect(show(v)).toBe(show(objective(simplex(q.lp).at(-1)))); for (const r of q.lp.rows) { const l = r.a.reduce((s, a, j) => s + (a.f ?? (a.n !== undefined ? a.n / a.d : a)) * w['x' + (j + 1)].n / w['x' + (j + 1)].d, 0); expect(r.rel === 0 ? l <= r.b + 1e-9 : r.rel === 1 ? l >= r.b - 1e-9 : Math.abs(l - r.b) < 1e-9).toBe(true); } }
        if (q.start && q.T) expect(cost(q.T, st.x)).toBe(q.fin[0][1].a);
      } else if (q.ui === 'mc') {
        expect(q.o[q.a]).toBeTruthy(); expect(new Set(q.o).size).toBe(q.o.length);
      } else if (q.ui === 'cell') expect(q.ok.length).toBeGreaterThan(0);
      else if (q.ui === 'jordan') {
        const R = reduce(q.start, q.n), rows = solvedRows(R, q.n);
        q.sol.forEach((v, j) => expect(eq(R[rows[j]][q.n], v)).toBe(true));
      } else if (q.ui === 'loop') {
        const { x: X } = q.tp;
        expect(q.lp[0]).toBe(q.start); expect(q.lp.slice(1).every(k => k in X)).toBe(true); expect(q.start in X).toBe(false);
        q.lp.forEach((k, i) => { const a = k.split(','), b = q.lp[(i + 1) % q.lp.length].split(','); expect(a[i % 2 ? 0 : 1]).toBe(b[i % 2 ? 0 : 1]); });
      }
      const T = q.T || (q.tp && q.tp.T);
      if (T) {
        const s = a => a.reduce((p, c) => p + c, 0); expect(s(T.a)).toBe(s(T.b));
        const X = q.tp && Object.keys(q.tp.x).length ? q.tp.x : null;
        if (X && !regular(T, X)) { expect(/eps|degener/i.test(q.q + q.hint)).toBe(true); continue; }
        if (X) {
          T.a.forEach((v, i) => expect(s(Object.keys(X).filter(k => +k.split(',')[0] === i).map(k => X[k]))).toBe(v));
          T.b.forEach((v, j) => expect(s(Object.keys(X).filter(k => +k.split(',')[1] === j).map(k => X[k]))).toBe(v));
          const { u, v } = potentials(T, X); for (const k of Object.keys(X)) { const [i, j] = k.split(','); expect(u[i] + v[j]).toBe(T.c[i][j]); }
        }
      }
    }
  });
});
