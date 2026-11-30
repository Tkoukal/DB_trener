import { describe, it, expect, beforeAll } from 'vitest';
import initSqlJs from 'sql.js';
import { DB, SECTIONS, EQ_MISSES } from '../src/content.js';
import { checkGap, gapSolution, hint, skeleton, diagnoseSQL, explainSQLError } from '../src/coach.js';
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
      if (x.t === 'gap') {
        const full = gapSolution(x.sol);
        const blanks = [...x.sol.matchAll(/⟦(.*?)⟧/g)].map(m => m[1].split('|')[0]);
        expect(blanks.length).toBeGreaterThan(0);
        expect(checkGap(x.sol, blanks).ok).toBe(true);
        if (x.lang === 'ra') expect(RA.run(full, DB).values.length).toBeGreaterThan(0);
        else if (/^SELECT/i.test(full.trim())) expect(runSQL(full).values.length).toBeGreaterThan(0);
      } else if (x.t === 'build' && x.lang === 'ra') {
        expect(RA.run(x.sol, DB).values.length).toBeGreaterThan(0);
      } else if (x.t === 'sql' || x.t === 'build') {
        const r = runSQL(x.sol, x.post);
        expect(r.values.length).toBeGreaterThan(0);
        if (x.eq) expect(G.sameResult(RA.run(x.eq, DB), { columns: r.columns, values: [...new Map(r.values.map(v => [JSON.stringify(v), v])).values()] }, false)).toBe(true);
        for (const lv of [1, 2]) expect(hint(x, lv).text.length).toBeGreaterThan(0);
        expect(G.sameResult(r, runSQL(x.sol, x.post), !!x.ord)).toBe(true);
      } else if (x.t === 'ra') {
        expect(RA.run(x.sol, DB).values.length).toBeGreaterThan(0);
        if (x.eq) expect(G.sameResult(runSQL(x.eq), RA.run(x.sol, DB), false)).toBe(true);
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

describe('výuka', () => {
  it('všechny SQL ↔ RA dvojice našly svou úlohu', () => { expect(EQ_MISSES).toEqual([]); });
  it('každá lekce má výklad', () => {
    for (const s of SECTIONS) for (const l of s.lessons) expect(l.intro, l.id).toBeTruthy();
  });
  it('výklad se dá spustit', () => {
    for (const s of SECTIONS) for (const l of s.lessons) for (const c of l.intro) {
      if (c.sql) expect(() => runSQL(c.sql)).not.toThrow();
      if (c.ra) expect(RA.run(c.ra, DB).values.length).toBeGreaterThan(0);
    }
  });
  it('kostra řešení skryje sloupce a hodnoty', () => {
    expect(skeleton("SELECT Jmeno FROM PSI WHERE Rasa = 'NO';")).toBe("SELECT … FROM PSI WHERE … = '…';");
    expect(skeleton("PSI(Rasa = 'NO')[Jmeno]", 'ra')).toBe("PSI(… = '…')[…]");
  });
  it('vysvětlení chyb', () => {
    const it0 = { sol: 'SELECT TypKlece, COUNT(*) FROM KLECE GROUP BY TypKlece;' };
    expect(diagnoseSQL(it0, 'SELECT TypKlece, SUM(Kapacita) FROM KLECE', null, null).join(' ')).toMatch(/COUNT/);
    expect(diagnoseSQL(it0, 'SELECT TypKlece, COUNT(*) FROM KLECE', null, null).join(' ')).toMatch(/GROUP BY/);
    const it1 = { sol: "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená';" };
    expect(diagnoseSQL(it1, "SELECT * FROM KLECE WHERE TypKlece = 'zastresena'", null, null).join(' ')).toMatch(/zastřešená/);
    expect(explainSQLError('misuse of aggregate: COUNT()', 'x').join(' ')).toMatch(/HAVING/);
  });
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
