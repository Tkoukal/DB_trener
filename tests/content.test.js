import { describe, it, expect, beforeAll } from 'vitest';
import initSqlJs from 'sql.js';
import { DB, SECTIONS } from '../src/data.js';
import { GRADE as G } from '../src/grade.js';
import { RA } from '../src/ra.js';

let SQL;
const schema = G.schemaSQL(DB);
const runSQL = (q, post) => {
  const db = new SQL.Database();
  db.exec(schema);
  let r = db.exec(G.prepSQL(q));
  if (post) r = db.exec(post);
  db.close();
  return r[r.length - 1] || { columns: [], values: [] };
};
beforeAll(async () => { SQL = await initSqlJs(); });

const items = SECTIONS.flatMap(s => s.lessons.flatMap(l => l.items.map((it, i) => ({ ...it, id: `${l.id}:${i}` }))));

describe('obsah lekcí', () => {
  it('otázky jsou jedinečné', () => {
    const qs = items.map(i => i.q);
    expect(new Set(qs).size).toBe(qs.length);
  });
  for (const x of items) {
    it(`${x.id} (${x.t}) má platné řešení`, () => {
      if (x.t === 'sql' || x.t === 'build') {
        const r = runSQL(x.sol, x.post);
        expect(r.values.length).toBeGreaterThan(0);
        expect(G.sameResult(r, runSQL(x.sol, x.post), !!x.ord)).toBe(true);
      } else if (x.t === 'ra') {
        expect(RA.run(x.sol, DB).values.length).toBeGreaterThan(0);
      } else if (x.t === 'txt') {
        expect(G.checkTxt(x.sol, x.checks).ok).toBe(true);
      } else if (x.t === 'mc') {
        expect(x.a).toBeLessThan(x.o.length);
      } else if (x.t === 'fill') {
        expect(G.checkFill(x.a[0], x.a)).toBe(true);
      } else if (x.t === 'norm') {
        for (const t of x.tables) for (const a of t.a) expect(x.attrs).toContain(a);
      }
    });
  }
});

describe('relační algebra', () => {
  const ok = (e, rows) => expect(RA.run(e, DB).values.length).toBe(rows);
  it('selekce, projekce, spojení', () => {
    ok("PSI(Rasa = 'NO')[Jmeno]", 3);
    ok('{PSI * KLECE}[Jmeno, TypKlece]', 7);
    ok('STUDENT[Cind = Cind]ZKOUSKA', 20);
    ok('purchase_order(vendor_id = vendor_id)vendor', 8);
  });
  it('množiny, antispojení, dělení', () => {
    ok('KLECE[CisloKlece] \\ PSI[CisloKlece]', 2);
    ok('material !<* po_item', 2);
    ok('ZKOUSKA[Cind, Kod] ÷ PREDMET[Kod]', 2);
  });
  it('srozumitelné chyby', () => {
    expect(() => RA.run('KLECE[Kapacita > 5]', DB)).toThrow(/kulaté závorky/);
    expect(() => RA.run('XYZ', DB)).toThrow(/neexistuje/);
    expect(() => RA.run('PSI[Jmeno] ∪ KLECE', DB)).toThrow(/stejný počet/);
  });
});

describe('vyhodnocení odpovědí', () => {
  it('Oracle zápis se převede', () => {
    expect(G.prepSQL('SQL> SELECT * FROM a\n2 MINUS SELECT * FROM b;')).toBe('SELECT * FROM a\nEXCEPT SELECT * FROM b;');
  });
  it('pořadí sloupců nevadí', () => {
    expect(G.sameResult({ columns: ['a', 'b'], values: [[1, 'x']] }, { columns: ['b', 'a'], values: [['x', 1]] })).toBe(true);
  });
  it('doplňovačky tolerují diakritiku a velikost písmen', () => {
    expect(G.checkFill('Create Table', ['create table'])).toBe(true);
    expect(G.checkFill('integrované zpracování dat', ['integrovan'])).toBe(true);
  });
});
