import { describe, it, expect } from 'vitest';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { ECON_SECTIONS } from '../src/ekonomie.js';
import { DE_SECTIONS, zahl, jahr, ord, uhr } from '../src/nemcina.js';
import { VOC } from '../src/nemcina-slovicka.js';
import { DE_HINTS } from '../src/nemcina-napovedy.js';
import { mathHints } from '../src/coach.js';
import { DE_UI, gradeWord } from '../src/deui.js';

const LOCAL = Object.values(import.meta.glob('../src/local/de*.js', { eager: true })).flatMap(x => x.DE);
const lessons = DE_SECTIONS.concat(LOCAL).flatMap(s => s.lessons), items = lessons.flatMap(l => l.items.map((x, i) => ({ ...x, id: l.id + ':' + i })));

describe('němčina: čísla, hodiny, datum', () => {
  it('číslovky', () => { expect([16, 17, 21, 30, 101, 350, 1000].map(zahl)).toEqual(['sechzehn', 'siebzehn', 'einundzwanzig', 'dreißig', 'einhunderteins', 'dreihundertfünfzig', 'eintausend']); expect(jahr(1998)).toBe('neunzehnhundertachtundneunzig'); expect(jahr(2026)).toBe('zweitausendsechsundzwanzig'); });
  it('řadové', () => expect([1, 2, 3, 7, 8, 12, 20, 21].map(ord)).toEqual(['erste', 'zweite', 'dritte', 'siebte', 'achte', 'zwölfte', 'zwanzigste', 'einundzwanzigste']));
  it('hodiny', () => expect([[9, 0], [1, 0], [9, 5], [9, 15], [9, 30], [9, 45], [12, 30], [9, 50]].map(t => uhr(...t))).toEqual(['neun Uhr', 'ein Uhr', 'fünf nach neun', 'Viertel nach neun', 'halb zehn', 'Viertel vor zehn', 'halb eins', 'zehn vor zehn']));
});
describe('němčina: kontrola psaní', () => {
  it('uzná správně, upozorní na přehlásku a velikost', () => {
    expect(gradeWord(' der Tisch. ', ['der Tisch']).ok).toBe(true);
    for (const x of ['der tisch', 'Der Tisch']) expect(gradeWord(x, ['der Tisch']).near).toMatch(/velikost/);
    for (const x of ['schon', 'schoen']) expect(gradeWord(x, ['schön']).near).toMatch(/přehlásky/);
    expect(gradeWord('die Tisch', ['der Tisch'])).toEqual({ ok: false });
  });
});
describe('němčina: obsah', () => {
  it('id jsou jedinečná', () => { const all = [...SECTIONS, ...MATH_SECTIONS, ...ECON_SECTIONS, ...DE_SECTIONS, ...LOCAL], ids = all.flatMap(s => s.lessons.map(l => l.id)); expect(new Set(ids).size).toBe(ids.length); expect(new Set(all.map(s => s.id)).size).toBe(all.length); });
  it('slovíčka mají překlad a člen v množném čísle die', () => { for (const w of Object.values(VOC).flat()) { expect(w.de && w.cz, w.de).toBeTruthy(); if (w.pl) expect(w.pl).toMatch(/^die [A-ZÄÖÜ]/); if (w.art) expect(w.de).toMatch(/^(der|die|das) [A-ZÄÖÜ]/); } });
  it('testy mají 30 otázek a projde se od 20', () => { for (const l of lessons.filter(l => l.test)) { expect(l.items.length).toBe(30); expect(Math.round(l.test.pass / 100 * l.items.reduce((s, x) => s + x.pts, 0))).toBe(20); } });
  for (const x of items) it(`${x.id} ${x.q}`, () => {
    for (let n = 0; n < (x.st ? 1 : 200); n++) {
      const q = x.gen(), t = JSON.stringify(q);
      expect(t).not.toMatch(/undefined|NaN|[:,[]null|Infinity/);
      expect(q.q && q.kind && q.ex && q.hint, t).toBeTruthy();
      expect(DE_UI[q.ui] || ['gaps', 'match'].includes(q.ui), q.ui).toBeTruthy();
      if (q.ui === 'choose') { expect(q.o.length, t).toBeGreaterThan(2); expect(new Set(q.o).size, t).toBe(q.o.length); expect(q.o[q.a]).toBeTruthy(); expect(q.big || q.hear).toBeTruthy(); }
      if (q.ui === 'pairs') for (const k of [0, 1]) expect(new Set(q.p.map(p => p[k])).size).toBe(q.p.length);
      if (q.ui === 'type') expect(q.a.every(a => gradeWord(a, q.a).ok)).toBe(true);
      if (q.ui === 'art') expect(q.n.length > 5 && q.n.every(w => /^(der|die|das) /.test(w.de))).toBe(true);
      if (q.ui === 'dialog') for (const s of q.d) expect(s.de && s.cz && s.t && s.why && new Set(s.o).size === s.o.length && s.o.length > 1).toBeTruthy();
      if (q.ui === 'order' && q.alt) for (const a of q.alt) expect(a.toLowerCase().split(' ').sort()).toEqual(q.s.map(x => x.toLowerCase()).sort());
      if (q.ui === 'gaps') for (const m of q.lines.join(' ').matchAll(/\{([^}]*)\}/g)) { const o = m[1].split('|'); expect(o.length > 1 && new Set(o).size === o.length, m[1]).toBe(true); }
    }
  });
});

describe('němčina: nápovědy', () => {
  const seen = new Map();
  for (const x of items) for (let n = 0; n < (x.st ? 1 : 300); n++) { const q = x.gen(); if (q.ui === 'choose') seen.set(q.big + '|' + q.o[0], q); }
  it('každá věta na výběr má dva kroky', () => { for (const [k, q] of seen) expect(mathHints(q).length, k).toBe(2); });
  it('žádná nápověda neleží ladem', () => { const used = new Set([...seen.keys()].flatMap(k => [k, k.split('|')[0]])); expect(Object.keys(DE_HINTS).filter(k => !used.has(k))).toEqual([]); });
  it('nápověda neobsahuje správnou odpověď', () => {
    for (const [k, q] of seen) { const h = DE_HINTS[q.big] || DE_HINTS[k]; if (!h) continue;
      expect(h.length, k).toBe(2);
      for (const t of h) expect(t.replace(/[„“.,?!:…()]/g, ' ').split(/\s+/).includes(q.o[0]), k + ': ' + t).toBe(false); }
  });
});
