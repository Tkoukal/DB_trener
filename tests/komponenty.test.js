import { describe, it, expect } from 'vitest';
import { KTS, KTS_PACKS, KTS_QUESTIONS } from '../src/komponenty.js';
import { KTS_HINTS } from '../src/komponenty-napovedy.js';
import { mathHints } from '../src/coach.js';
import { SECTIONS } from '../src/content.js';
import { MATH_SECTIONS } from '../src/matika.js';
import { ECON_SECTIONS } from '../src/ekonomie.js';
import { DE_SECTIONS } from '../src/nemcina.js';

const lessons = KTS.sections.flatMap(s => s.lessons), words = KTS_PACKS.flatMap(k => k.p);
describe('komponentová tvorba SW', () => {
  it('každý balíček je v jedné lekci a id se neopakují napříč kurzy', () => {
    expect(KTS.cards.length).toBe(KTS_PACKS.length);
    expect(new Set(KTS.cards.map(c => c.name)).size).toBe(KTS_PACKS.length);
    const ids = [...SECTIONS, ...MATH_SECTIONS, ...ECON_SECTIONS, ...DE_SECTIONS, ...KTS.sections].flatMap(s => s.lessons.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('pojmy ani významy se neopakují', () => {
    for (const i of [0, 1]) expect(new Set(words.map(w => w[i])).size).toBe(words.length);
  });
  it('úlohy mají čtyři různé možnosti a vysvětlení', () => {
    for (const l of lessons) for (const it of l.items) {
      const q = it.gen ? it.gen() : it;
      expect(q.ex && it.q).toBeTruthy();
      if (q.ui === 'match') { expect(new Set(q.p.map(p => p[1])).size).toBe(4); continue; }
      expect(new Set(q.o).size, it.q).toBe(4);
      expect(q.o[q.a]).toBeTruthy();
    }
  });
  it('základní otázky jsou číslované po sobě a mají odpověď', () => {
    const qs = KTS_QUESTIONS.flatMap(g => g.items);
    expect(qs.map(x => x.n)).toEqual(qs.map((_, i) => i + 1));
    for (const x of qs) expect(x.a.length, x.q).toBeGreaterThan(0);
  });
  it('každý pojem má vlastní nápovědu, která ho neprozradí', () => {
    expect(Object.keys(KTS_HINTS).sort()).toEqual(words.map(w => w[0]).sort());
    expect(new Set(Object.values(KTS_HINTS)).size).toBe(words.length);
    for (const [t, m] of words) {
      const h = KTS_HINTS[t].toLowerCase(), names = t.toLowerCase().replace(/<.*?>/g, '').split(/ \(|\)| … | \/ /).filter(Boolean);
      for (const n of names) expect(new RegExp('(^|[^\\p{L}])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'u').test(h), t + ': ' + h).toBe(false);
      expect(h.includes(m.toLowerCase())).toBe(false);
    }
  });
  it('otázky na pojmy i přiřazování mají dva kroky', () => {
    for (const l of lessons) for (const it of l.items) if (it.gen) expect(mathHints(it.gen()).length, it.q).toBe(2);
  });
});
