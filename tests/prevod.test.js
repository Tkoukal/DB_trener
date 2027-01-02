import { describe, it, expect } from 'vitest';
import { ER_LESSONS, ER_INTROS } from '../src/prevod.js';
import { erd, parseRel, relHTML, relText, gradeRel } from '../src/erd.js';

const all = ER_LESSONS.flatMap(l => l.items), rels = all.filter(i => i.rel).map(i => i.rel);
// každý cizí klíč musí ukazovat na celý klíč existující tabulky
function checkSchema(src, where) {
  const s = parseRel(src);
  for (const f of s.fk) {
    const m = /^(\w+)\[(.+)\] ⊆ (\w+)\[(.+)\]$/.exec(f); expect(m, where + f).toBeTruthy();
    const [, t, a, u, b] = m, A = a.split(', '), B = b.split(', ');
    expect(A.length, f).toBe(B.length);
    for (const x of A) expect(s.tables[t], f).toHaveProperty(x);
    expect(B.slice().sort(), f).toEqual(Object.keys(s.tables[u]).filter(x => s.tables[u][x] === '#').sort());
  }
  return s;
}
describe('převod ER na tabulky', () => {
  for (const q of rels) it(q.q, () => {
    const s = checkSchema(q.sol, q.q);
    for (const t of Object.values(s.tables)) { expect(Object.values(t)).toContain('#'); for (const a of Object.keys(t)) expect(q.a).toContain(a); }
    for (const b of q.bad) expect(s.fk).not.toContain(b);
    expect(gradeRel(s, s)).toEqual({ ok: true, score: 1, tips: [] });
    expect(parseRel([relText(s.tables), ...s.fk].join('\n'))).toEqual(s);
    // atributy z diagramu se ve schématu neztratí
    const ents = q.er.e.flatMap(e => [e, ...(e.sub || [])]);
    for (const e of ents) for (const a of e.a) expect(Object.values(s.tables).some(t => a.replace(/^[#*]/, '') in t), a).toBe(true);
  });
  it('výklad má platná schémata', () => {
    for (const c of Object.values(ER_INTROS).flat()) if (c.rel && !c.rel.includes('\n\n')) checkSchema(c.rel, c.h);
  });
  it('pozná chybějící hvězdičku, atribut navíc a špatný cizí klíč', () => {
    const s = parseRel('a(#x)\nb(#y, *x)\nb[x] ⊆ a[x]');
    const g = gradeRel(s, { tables: { a: { x: '#', y: 'o' }, b: { y: '#', x: 'o' } }, fk: ['a[x] ⊆ b[x]'] });
    expect(g.ok).toBe(false);
    expect(g.tips.join(' ')).toMatch(/y do tabulky a nepatří.*x v tabulce b má být povinný.*Chybí cizí klíč/);
  });
  it('složený klíč podtrhne vcelku', () => { expect(relHTML('r(#a, #b, *c)')).toContain('r(<u>a, b</u>, *c)'); });
  it('diagram se vykreslí a má textový popis', () => {
    for (const i of all) { const d = i.er || (i.rel && i.rel.er); if (d) { const h = erd(d); expect(h).not.toMatch(/undefined|NaN/); expect(h).toContain('aria-label="ER diagram.'); } }
  });
});
