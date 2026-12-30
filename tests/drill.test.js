import { describe, it, expect } from 'vitest';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { ECON_SECTIONS } from '../src/ekonomie.js';
import { deck } from '../src/drill.js';
import { HCI, HCI_ORAL } from '../src/hci.js';
import { encodeProgress, decodeProgress } from '../src/backup.js';
import { emptyProgress } from '../src/merge.js';

describe('deck', () => {
  const w = [['a', '1'], ['b', '2'], ['c', '3'], ['d', '3'], ['e', '5']];
  const d = deck('t', [{ id: 's', name: 'S', desc: '', lessons: [{ name: 'L', words: w }] }], { mix: 'Mix' });
  it('možnosti jsou různé, správná je první a stejný význam se nenabízí jako chyba', () => {
    for (let n = 0; n < 200; n++) for (const it of d.sections[0].lessons[0].items) {
      const q = it.gen(); if (q.ui !== 'mc') continue;
      expect(new Set(q.o).size).toBe(q.o.length); expect(q.a).toBe(0); expect(q.o.length).toBe(4);
      if (q.q === '3') expect(q.o.filter(x => x === 'c' || x === 'd').length).toBe(1);
    }
  });
  it('mix má každý pojem jednou', () => expect(d.sections[0].lessons[1].items.length).toBe(5));
});
describe('obsah HCI', () => {
  const lessons = HCI.sections.flatMap(s => s.lessons), words = HCI.cards.flatMap(c => c.words);
  it('id lekcí jsou jedinečná napříč předměty', () => {
    const ids = [...SECTIONS, ...MATH_SECTIONS, ...ECON_SECTIONS, ...HCI.sections].flatMap(s => s.lessons.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('pojmy i významy jsou jedinečné a význam neprozrazuje pojem', () => {
    expect(new Set(words.map(w => w[0])).size).toBe(words.length); expect(new Set(words.map(w => w[1])).size).toBe(words.length);
    for (const [t, m] of words) { expect(t && m).toBeTruthy(); expect(m.toLowerCase().includes(t.toLowerCase()), t).toBe(false); }
  });
  it('úlohy jdou vytvořit', () => {
    for (const l of lessons) for (const x of l.items) {
      if (x.t === 'mc') { expect(x.o[x.a]).toBeTruthy(); expect(new Set(x.o).size).toBe(x.o.length); expect(x.ex).toBeTruthy(); continue; }
      const q = x.gen(); expect(q.q && q.kind && q.hint && q.ex).toBeTruthy(); expect(JSON.stringify(q)).not.toMatch(/undefined|NaN/);
    }
  });
  it('otázky ke zkoušce jsou 1–30', () => expect(HCI_ORAL.flatMap(g => g.items.map(x => x.n))).toEqual(Array.from({ length: 30 }, (_, i) => i + 1)));
  it('kartičky a otázky přežijí zálohu', () => {
    const S = { ...emptyProgress(), ok: { 'k-hc1:0': 1, 'k-hc10:11': 1, 'usthci:30': 1 } };
    expect(decodeProgress(encodeProgress(S)).ok).toEqual(S.ok);
  });
});
