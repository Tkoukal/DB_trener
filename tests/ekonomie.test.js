import { describe, it, expect } from 'vitest';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { ECON_SECTIONS } from '../src/ekonomie.js';
import { ORAL } from '../src/ekonomie-ustni.js';
import { ORAL_MICRO } from '../src/ekonomie-ustni-mikro.js';
import { chart, cross, shifted, MODELS } from '../src/econui.js';
import { fr, show, sameNum } from '../src/math.js';

const lessons = ECON_SECTIONS.flatMap(s => s.lessons), items = lessons.flatMap(l => l.items.map((x, i) => ({ ...x, id: l.id + ':' + i })));
const num = a => typeof a === 'number' ? a : fr(a.n, a.d).n / a.d;
const find = q => items.find(i => i.q === q).gen;
const cell = (q, r) => num(q.rows[r].find(c => 'a' in c).a);

describe('grafy', () => {
  it('průsečík a směr změny rovnováhy', () => {
    expect(cross({ p: [[0, 10], [10, 0]] }, { p: [[0, 0], [10, 10]] })).toEqual({ x: 5, y: 5 });
    expect(shifted('sd', 'D', 1).dir).toEqual([1, 1]);
    expect(shifted('sd', 'S', -1).dir).toEqual([-1, 1]);
    expect(shifted('islm', 'LM', 1).dir).toEqual([1, -1]);
    expect(shifted('adlras', 'AD', 1).dir).toEqual([0, 1]);
    expect(shifted('adh', 'AD', 1).dir).toEqual([1, 0]);
  });
  it('žádný graf nemá neplatné souřadnice', () => {
    const gs = lessons.flatMap(l => l.intro.map(c => c.graph)).concat(ORAL_MICRO.concat(ORAL).flatMap(g => g.items.map(x => x.graph))).filter(Boolean);
    for (const g of gs) { expect(chart(g)).not.toMatch(/NaN|undefined|Infinity/); expect(g.alt).toBeTruthy(); }
    for (const [k, M] of Object.entries(MODELS)) for (const c of Object.keys(M.names)) for (const d of [1, -1]) expect(chart(shifted(k, c, d).G)).not.toMatch(/NaN|undefined/);
  });
});
describe('výpočty podle vzorců', () => {
  const rep = f => { for (let i = 0; i < 200; i++) f(); };
  it('rovnováha trhu leží na obou křivkách', () => rep(() => {
    const q = find('Rovnovážná cena a množství')(), Q = cell(q, 0), P = cell(q, 1);
    for (const e of q.eqs) { const m = /P = (\d+) ([+−]) (\d*)Q/.exec(e); expect(+m[1] + (m[2] === '+' ? 1 : -1) * (m[3] ? +m[3] : 1) * Q).toBe(P); }
  }));
  it('monopol nemá lepší zisk o kus vedle', () => rep(() => {
    const q = find('Optimum monopolu')(), m = /P = (\d+) − (\d*)Q/.exec(q.eqs[0]), c = +/= (\d+)$/.exec(q.eqs[1])[1], Q = cell(q, 0), b = m[2] ? +m[2] : 1, z = x => (+m[1] - b * x - c) * x;
    expect(z(Q)).toBe(cell(q, 2)); expect(z(Q)).toBeGreaterThan(z(Q - 1)); expect(z(Q)).toBeGreaterThan(z(Q + 1));
  }));
  it('IS–LM splňuje obě rovnice', () => rep(() => {
    const q = find('Rovnováha IS–LM výpočtem')(), r = cell(q, 0), Y = cell(q, 1);
    for (const e of q.eqs) { const m = /Y = (−?[\d ]+) ([+−]) (\d+)r/.exec(e); expect(+m[1].replace(/ /g, '').replace('−', '-') + (m[2] === '+' ? 1 : -1) * m[3] * r).toBe(Y); }
  }));
  it('multiplikátor s daní je 2,5', () => rep(() => expect(cell(find('Multiplikátor s daněmi')(), 0)).toBe(2.5)));
});
describe('obsah ekonomie', () => {
  it('id lekcí jsou jedinečná napříč předměty, názvy úloh taky', () => {
    const ids = [...SECTIONS, ...MATH_SECTIONS, ...ECON_SECTIONS].flatMap(s => s.lessons.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(items.map(i => i.q)).size).toBe(items.length);
  });
  it('ústní má otázky 1–45 z makra a M1–M18 z mikra', () => {
    expect(ORAL.flatMap(g => g.items.map(x => x.n)).sort((a, b) => a - b)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
    const micro = ORAL_MICRO.flatMap(g => g.items);
    expect(micro.map(x => x.n)).toEqual(Array.from({ length: 18 }, (_, i) => 'M' + (i + 1)));
    expect(micro.every(x => x.graph && x.a.length > 3)).toBe(true);
    expect(JSON.stringify(ORAL_MICRO.concat(ORAL))).not.toMatch(/PDF|<\/?[a-z]/);
  });
  for (const x of items) it(`${x.id} ${x.q}`, () => {
    if (x.t === 'mc') { expect(x.o[x.a]).toBeTruthy(); expect(new Set(x.o).size).toBe(x.o.length); expect(x.ex).toBeTruthy(); return; }
    for (let n = 0; n < (x.st ? 1 : 150); n++) {
      const q = x.gen(), txt = JSON.stringify(q);
      expect(txt).not.toMatch(/undefined|NaN|Infinity/);
      expect(q.q && q.kind && q.hint && q.ex).toBeTruthy();
      if (q.ui === 'grid') {
        const cells = q.rows.flat().filter(c => 'a' in c);
        expect(cells.length).toBeGreaterThan(0);
        for (const c of cells) if (c.s) expect(c.s[c.a]).toBeTruthy(); else expect(sameNum(show(c.a), c.a)).toBe(true);
        for (const c of cells) if (!c.s) { const d = num(c.a); expect(Math.abs(d * 1000 - Math.round(d * 1000)) < 1e-6 || /cen(a|ou)|Kolik/.test(q.q), 'nehezké číslo ' + show(c.a)).toBe(true); }
      } else if (q.ui === 'multi') { expect(q.a.every(i => q.o[i])).toBe(true); expect(new Set(q.o).size).toBe(q.o.length); expect(q.a.length).toBeLessThan(q.o.length); }
      else if (q.ui === 'match') expect(q.p.every(p => p.length === 2)).toBe(true);
      else if (q.ui === 'shift') expect(q.k === null || MODELS[q.model].names[q.k]).toBeTruthy();
      else if (q.ui === 'point') expect(q.pts.filter(p => p.ok).length).toBe(1);
      else throw new Error('Neznámé ui ' + q.ui);
    }
  });
});
