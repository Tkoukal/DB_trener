import { describe, it, expect, beforeAll } from 'vitest';
import initSqlJs from 'sql.js';
import { DB, SECTIONS, EQ_MISSES } from '../src/content.js';
import { checkGap, gapSolution, hint, skeleton, diagnoseSQL, explainSQLError, dotNote, outputNote, repairLiterals, plainPunct, quoteProblem } from '../src/coach.js';
import { GRADE as G } from '../src/grade.js';
import { RA } from '../src/ra.js';
import { countCommands, THEORY, EXAM_SECTION } from '../src/exam.js';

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
      } else if (x.t === 'cmds') {
        expect(countCommands(x.sol, x.grp).n).toBeGreaterThanOrEqual(x.need);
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
  it('každý příkaz z úlohy je vysvětlený ve výkladu téže nebo dřívější lekce', () => {
    // příkaz se hledá v textu i ukázkách karet; lekce se berou popořadě od začátku kurzu
    const CMDS = ['SELECT', 'DISTINCT', 'WHERE', 'IN', 'BETWEEN', 'LIKE', 'IS NULL', 'IS NOT NULL', 'ORDER BY', 'DESC', 'LIMIT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
      'COUNT(DISTINCT', 'GROUP BY', 'HAVING', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN', 'NOT IN', 'EXISTS', 'NOT EXISTS', 'UNION', 'UNION ALL', 'INTERSECT', 'MINUS', 'EXCEPT',
      'EXTRACT', 'CREATE VIEW', 'CREATE TABLE', 'CREATE INDEX', 'CREATE ROLE', 'CREATE TRIGGER', 'ALTER TABLE', 'ADD', 'MODIFY', 'RENAME', 'DROP COLUMN', 'TRUNCATE', 'INSERT INTO', 'UPDATE', 'DELETE FROM',
      'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES', 'CHECK', 'NOT NULL', 'ON DELETE CASCADE', 'GRANT', 'GRANT ALL', 'REVOKE', 'WITH GRANT OPTION', 'COMMIT', 'ROLLBACK', 'ROLLBACK TO', 'SAVEPOINT', 'BEGIN',
      'DESCRIBE', 'START', 'ACCEPT', 'BREAK ON', 'LIST'];
    const RAOPS = ['!<*', '!*>', '<*', '*>', '÷', '∪', '∩', '\\', '×', '⟨', ':=', '->', '∨', '∧', '¬'];
    const has = (text, c) => new RegExp('(?<![A-Z_])' + c.replace(/[(]/g, '\\(').replace(/ /g, '\\s+') + '(?![A-Z_])').test(text.toUpperCase());
    const missing = [];
    let seen = '';
    for (const s of SECTIONS) {
      for (const l of s.lessons) {
        seen += l.intro.map(c => [c.h, c.p, c.sql, c.ra, c.code, c.note].join(' ')).join(' ') + ' ';
        for (const it of l.items) {
          // u výběru z možností se počítá otázka a správná odpověď, ne chytáky
          const text = it.t === 'mc' ? it.q + ' ' + it.o[it.a] + ' ' + (it.code || '') : it.t === 'cmds' || it.t === 'norm' ? '' : it.q + ' ' + (it.sol || '').replace(/[⟦⟧]/g, '');
          // malými písmeny psaná slova v české větě nejsou příkazy
          for (const c of CMDS) if (new RegExp('(?<![A-Z_])' + c.replace(/[(]/g, '\\(').replace(/ /g, '\\s+') + '(?![A-Z_a-z])').test(text) && !has(seen, c)) missing.push(l.id + ': ' + c);
          if (it.t === 'ra' || it.lang === 'ra') for (const c of RAOPS) if (it.sol.includes(c) && !seen.includes(c)) missing.push(l.id + ': ' + c);
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });
  it('kostra řešení skryje sloupce a hodnoty', () => {
    expect(skeleton("SELECT Jmeno FROM LEKAR WHERE Specializace = 'chirurg';")).toBe("SELECT … FROM LEKAR WHERE … = '…';");
    expect(skeleton("LEKAR(Specializace = 'chirurg')[Jmeno]", 'ra')).toBe("LEKAR(… = '…')[…]");
  });
  it('vysvětlení chyb', () => {
    const it0 = { sol: 'SELECT TypPokoje, COUNT(*) FROM POKOJ GROUP BY TypPokoje;' };
    expect(diagnoseSQL(it0, 'SELECT TypPokoje, SUM(Luzka) FROM POKOJ', null, null).join(' ')).toMatch(/COUNT/);
    expect(diagnoseSQL(it0, 'SELECT TypPokoje, COUNT(*) FROM POKOJ', null, null).join(' ')).toMatch(/GROUP BY/);
    const it1 = { sol: "SELECT * FROM PACIENT WHERE Mesto = 'Plzeň';" };
    expect(diagnoseSQL(it1, "SELECT * FROM PACIENT WHERE Mesto = 'Plzen'", null, null).join(' ')).toMatch(/Plzeň/);
    expect(explainSQLError('misuse of aggregate: COUNT()', 'x').join(' ')).toMatch(/HAVING/);
  });
  it('p.Jmeno, PACIENT.Jmeno i Jmeno: uznají se, záměna se vysvětlí', () => {
    const it1 = items.find(i => i.q.startsWith('Vypiš jména pacientů a jména lékařů, kteří je ošetřovali'));
    const full = "SELECT PACIENT.Jmeno, LEKAR.Jmeno FROM PACIENT, HOSPITALIZACE, LEKAR WHERE PACIENT.RodneCislo = HOSPITALIZACE.RodneCislo AND HOSPITALIZACE.CisloLekare = LEKAR.CisloLekare AND Diagnoza = 'zlomenina'";
    expect(G.sameResult(runSQL(full), runSQL(it1.sol), false)).toBe(true);
    const why = q => { try { runSQL(q); } catch (e) { return explainSQLError(e.message, q).join(' '); } throw new Error('dotaz měl selhat: ' + q); };
    expect(why('SELECT PACIENT.Jmeno FROM PACIENT p')).toMatch(/alias p.*napiš p\.Jmeno/);
    expect(why('SELECT p.jmeno FROM pacient WHERE Mesto = 1')).toMatch(/PACIENT p\), nebo napiš PACIENT\.jmeno/);
    expect(why('SELECT x.Jmeno FROM PACIENT AS p')).toMatch(/napiš tedy p\.Jmeno/);
    expect(why('SELECT Jmeno FROM PACIENT p, LEKAR')).toMatch(/p\.Jmeno nebo LEKAR\.Jmeno/);
    expect(why('SELECT LEKAR.Jmeno FROM PACIENT')).toMatch(/není ve FROM/);
    expect(why('SELECT p.Nic FROM PACIENT p')).toMatch(/neexistuje/);
    expect(dotNote(it1)).toMatch(/Jmeno.*uzná se obojí/);
    expect(dotNote(items.find(i => i.t === 'sql' && i.id.startsWith('sql1:')))).toBe('');
  });
});

describe('relační algebra', () => {
  const ok = (e, rows) => expect(RA.run(e, DB).values.length).toBe(rows);
  it('selekce, projekce, spojení', () => {
    ok("LEKAR(Specializace = 'chirurg')[Jmeno]", 3);
    ok('{LEKAR * ODDELENI}[Jmeno, NazevOdd]', 17);
    ok('PACIENT[RodneCislo = RodneCislo]HOSPITALIZACE', 30);
    ok('ODDELENI(Primar = CisloLekare)LEKAR', 8);
    ok('HOSPITALIZACE * PACIENT * LEKAR', 0);
  });
  it('množiny, antispojení, dělení', () => {
    ok('POKOJ[CisloPokoje] \\ HOSPITALIZACE[CisloPokoje]', 5);
    ok('LEK !<* PREDPIS', 2);
    ok('PACIENT !<* HOSPITALIZACE', 5);
    ok('VYSETRENI[RodneCislo, TypVys] ÷ VYSETRENI[TypVys]', 1);
    ok('POJISTOVNA × ODDELENI', 45);
  });
  it('notace DBS portálu (databáze hospital)', () => {
    ok('DOC<DOC.DID=VIS.DID]VIS', 5);
    ok('DOC!<DOC.DID=VIS.DID]VIS', 1);
    ok('VIS[VIS.DID=DOC.DID>DOC', 5);
    ok('VIS![VIS.DID=DOC.DID>DOC', 1);
    ok("PAT(PDB<'01.01.1920')[PNA,PAD]", 1);
    ok("VIS(DVI='06/12/1995 00:00:00')[DID]", 1);
    ok('{DOC!<*VIS}[DNA->"LAZY MAN"]', 1);
    ok("X := DOC(SPE='orthoped')\nX[DNA]", 2);
    ok("VIS[PID,DID] ÷ DOC(SPE='orthoped')[DID]", 2);
    expect(() => RA.run('X := DOC\n', DB)).toThrow(/výsledným výrazem/);
  });
  it('srozumitelné chyby', () => {
    expect(() => RA.run('POKOJ[Luzka > 5]', DB)).toThrow(/kulaté závorky/);
    expect(() => RA.run('XYZ', DB)).toThrow(/neexistuje/);
    expect(() => RA.run('LEKAR[Jmeno] ∪ POKOJ', DB)).toThrow(/stejný počet/);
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

import { encodeProgress, decodeProgress } from '../src/backup.js';
describe('záloha pokroku', () => {
  it('kód se dá načíst zpět', () => {
    const S = { xp: 340, streak: 3, last: '2026-12-01', day: '2026-12-01', dayXp: 20, lessons: { sql0: { done: 2, best: 90 }, sql1: { done: 1 } }, ok: { 'sql1:0': 1, 'sql1:11': 1, 'ra2:3': 1 }, wrong: { 'sql4:7': 1 }, exams: [{ d: '2026-11-30', pct: 75 }] };
    const code = encodeProgress(S);
    expect(code.startsWith('DBT1-')).toBe(true);
    expect(decodeProgress(' ' + code.slice(0, 20) + '\n' + code.slice(20))).toEqual(S);
  });
  it('špatný kód vysvětlí chybu', () => {
    expect(() => decodeProgress('ahoj')).toThrow(/DBT1-/);
    expect(() => decodeProgress('DBT1-xyz')).toThrow(/poškozený/);
  });
});

describe('zkouška 2026', () => {
  it('PostgreSQL zápis se převede na SQLite', () => {
    const r = runSQL("SELECT jmeno || ' ' || prijmeni AS fullname FROM ZAKAZNIK WHERE EXTRACT(YEAR FROM datum_registrace) = 2024 AND datum_registrace >= DATE '2024-01-01' ORDER BY fullname FETCH FIRST 2 ROWS ONLY;");
    expect(r.values.map(v => v[0])).toEqual(['Adéla Králová', 'David Hájek']);
    expect(runSQL("SELECT CONCAT(jmeno, ' ', prijmeni) FROM ZAKAZNIK WHERE date_part('year', datum_registrace::date) = 2025 AND jmeno ILIKE 'b%';").values).toEqual([['Barbora Růžičková']]);
  });
  it('zapamatované dotazy ze zkoušky dávají smysl', () => {
    const easy = runSQL("SELECT jmeno || ' ' || prijmeni AS fullname FROM ZAKAZNIK WHERE id_zakaznik NOT IN (SELECT id_zakaznik FROM OBJEDNAVKA) AND id_zakaznik NOT IN (SELECT id_zakaznik FROM KOMENTAR) ORDER BY 1;");
    expect(easy.values.map(v => v[0])).toEqual(['Adéla Králová', 'Barbora Růžičková', 'Filip Jelínek']);
    const hard = EXAM_SECTION.lessons.find(l => l.id === 'zk3').items.find(i => /top 10/.test(i.q));
    const r = runSQL(hard.sol);
    expect(r.values.length).toBe(10);
    const tot = r.values.map(v => v[3]);
    expect(new Set(tot).size).toBe(10); // žádné shody → pořadí je jednoznačné
    const all = runSQL(hard.sol.replace('LIMIT 10', ''));
    expect(all.values.length).toBeGreaterThan(10);
    expect(all.values[10][3]).toBeLessThan(tot[9]);
  });
  it('úlohy s pořadím mají jednoznačné řazení', () => {
    for (const it of EXAM_SECTION.lessons.flatMap(l => l.items).filter(i => i.t === 'sql' && i.ord)) {
      const r = runSQL(it.sol);
      const keys = r.values.map(v => JSON.stringify(v));
      expect(new Set(keys).size, it.q).toBe(keys.length);
    }
  });
  it('počítání příkazů mimo SELECT', () => {
    expect(countCommands('select\ncreate table\ninsert into\nrollback\ngrant').n).toBe(4);
    expect(countCommands('commit, rollback, savepoint, grant', 'TCL').n).toBe(3);
    expect(countCommands('rollback to savepoint a').found).toEqual(['SAVEPOINT', 'ROLLBACK TO SAVEPOINT']);
  });
  it('teorie obsahuje všechny pojmy z ústní', () => {
    const terms = THEORY.filter(t => t.oral).map(t => t.term);
    expect(terms).toEqual(['Databáze', 'Záznam', 'Primární klíč', 'Cizí klíč', 'Vztahy (vazby)', 'Transakce', 'ACID']);
  });
});

describe('psaní na mobilu', () => {
  it('chytré uvozovky a pomlčky se vrátí na obyčejné', () => {
    expect(plainPunct('‚Brno‘ ’x’ „a“ — –')).toBe("'Brno' 'x' \"a\" -- -");
  });
  it('špatný apostrof nebo uvozovky kolem textu jsou chyba zápisu', () => {
    for (const q of ['Mesto = ´Brno´', 'Mesto = `Brno`']) expect(quoteProblem(q)).toMatch(/apostrof/);
    for (const q of ['Mesto = "Brno"', 'Mesto IN ("Brno", \'Praha\')', 'Jmeno LIKE "N%"']) expect(quoteProblem(q)).toMatch(/uvozovky/);
    for (const q of ["Mesto = 'Brno'", 'SELECT Jmeno "Celé jméno", Mesto AS "Město" FROM PACIENT', 'SELECT "Jmeno", "Mesto" FROM PACIENT']) expect(quoteProblem(q)).toBe(null);
  });
  it('žádné vzorové řešení nehlásí špatné uvozovky', () => {
    for (const x of items) if (['sql', 'ra', 'txt'].includes(x.t)) expect(quoteProblem(x.sol), x.id).toBe(null);
  });
  it('najde text s jinou velikostí písmen', () => {
    const sol = "SELECT Jmeno FROM PACIENT WHERE Mesto = 'Brno';";
    const r = repairLiterals("select Jmeno from pacient where Mesto = 'BRNO'", sol);
    expect(r.typos).toEqual([{ got: 'BRNO', want: 'Brno' }]);
    expect(G.sameResult(runSQL(r.fixed), runSQL(sol))).toBe(true);
    expect(repairLiterals(sol, sol).typos).toEqual([]);
    expect(repairLiterals("Mesto = 'Praha'", sol).typos).toEqual([]);
  });
  it('doplňovačka pozná velikost písmen v textu, ale ne v příkazech', () => {
    expect(checkGap("SELECT * ⟦FROM⟧ T WHERE Mesto = ⟦'Brno'⟧", ['from', "'BRNO'"]).typos).toHaveLength(1);
    expect(checkGap("WHERE Mesto = '⟦Brno⟧'", ['brno']).typos).toHaveLength(1);
    expect(checkGap("SELECT * ⟦FROM⟧ T WHERE Mesto = ⟦'Brno'⟧", ['from', "'Brno'"]).typos).toEqual([]);
    for (const x of items.filter(i => i.t === 'gap')) expect(checkGap(x.sol, [...x.sol.matchAll(/⟦(.*?)⟧/g)].map(m => m[1].split('|')[0])).typos, x.id).toEqual([]);
  });
});

describe('řádek Co vypsat', () => {
  const res = x => (x.t === 'ra' || x.lang === 'ra' ? RA.run(x.sol, DB) : x.post ? null : runSQL(x.sol));
  const note = q => { const x = items.find(i => i.q.startsWith(q)); return outputNote(x, res(x)); };
  it('má ho každá úloha, kde se něco vypisuje', () => {
    for (const x of items) if (['sql', 'ra', 'build'].includes(x.t) && !x.q.startsWith('Přelož:')) expect(outputNote(x, res(x)), x.id).not.toBe('');
  });
  it('rozliší celé řádky, sloupce a jednu hodnotu', () => {
    expect(note('Pomocí antispojení vypiš jména pacientů')).toBe('**jen sloupec** `Jmeno`.');
    expect(note('Vypiš lékaře, kteří neprovedli')).toBe('**celé řádky** relace `LEKAR`, tedy všechny sloupce.');
    expect(note('Spoj předpisy')).toMatch(/celé řádky.*PREDPIS.*LEK/);
    expect(note('Zjisti průměrný plat lékaře')).toMatch(/jednu hodnotu/);
    expect(note('Zvyš lékaři')).toMatch(/jen změní data/);
  });
  it('kde se píše „žádný řádek se nesmí opakovat“, řešení opravdu nic neopakuje', () => {
    for (const x of items) if (['sql', 'build'].includes(x.t) && !x.post && x.lang !== 'ra') {
      const r = res(x); if (/opakovat/.test(outputNote(x, r))) expect(new Set(r.values.map(v => JSON.stringify(v))).size, x.id).toBe(r.values.length);
    }
  });
});
