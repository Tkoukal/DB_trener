import { describe, it, expect } from 'vitest';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { fr, show, parseNum, sameNum, eq, jordan, reduce, rank, matMul, solvedRows, vogel, vogelState, penalties, vogelMoves, northWest, cost, tests, potentials, loop, shift, theta, regular } from '../src/math.js';

const lessons = MATH_SECTIONS.flatMap(s => s.lessons), items = lessons.flatMap(l => l.items.map((it, i) => ({ ...it, id: l.id + ':' + i })));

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
        const cells = q.rows.flat().filter(c => 'a' in c);
        expect(cells.length).toBeGreaterThan(0);
        for (const c of cells) if (c.s) expect(c.s[c.a]).toBeTruthy(); else expect(sameNum(show(c.a), c.a)).toBe(true);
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
        if (X) {
          expect(regular(T, X)).toBe(true);
          T.a.forEach((v, i) => expect(s(Object.keys(X).filter(k => +k.split(',')[0] === i).map(k => X[k]))).toBe(v));
          T.b.forEach((v, j) => expect(s(Object.keys(X).filter(k => +k.split(',')[1] === j).map(k => X[k]))).toBe(v));
          const { u, v } = potentials(T, X); for (const k of Object.keys(X)) { const [i, j] = k.split(','); expect(u[i] + v[j]).toBe(T.c[i][j]); }
        }
      }
    }
  });
});
