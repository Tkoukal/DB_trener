import { describe, it, expect } from 'vitest';
import { groupProblem } from '../src/groupby.js';
import { SECTIONS } from '../src/content.js';

describe('GROUP BY jako v PostgreSQL', () => {
  it('žádné vzorové řešení ani výklad neodmítne', () => {
    const all = SECTIONS.flatMap(s => s.lessons), sols = all.flatMap(l => l.items.filter(i => i.t === 'sql' || (i.t === 'build' && i.lang !== 'ra')).map(i => i.sol))
      .concat(all.flatMap(l => l.items.filter(i => i.t === 'ra' && i.eq).map(i => i.eq)), all.flatMap(l => (l.intro || []).filter(c => c.sql).map(c => c.sql)));
    expect(sols.length).toBeGreaterThan(150);
    for (const s of sols) expect(groupProblem(s), s).toBeNull();
  });
  const J = 'FROM PRODUKT p JOIN KOMENTAR k ON k.id_produkt = p.id_produkt ', Z = 'FROM ZAKAZNIK z JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik ';
  for (const q of [
    'SELECT p.nazev_produktu, AVG(k.hodnoceni) ' + J + 'GROUP BY k.id_produkt',
    'SELECT jmeno, prijmeni, COUNT(*) ' + Z + 'GROUP BY prijmeni',
    'SELECT z.jmeno, COUNT(*) pocet ' + Z,
    'SELECT PATIENT, DOCTOR, COUNT(*) FROM VISITATION GROUP BY DOCTOR',
    'SELECT * FROM PRODUKT GROUP BY id_kategorie',
    'SELECT z.*, COUNT(*) ' + Z + 'GROUP BY o.id_zakaznik',
    'SELECT prijmeni FROM ZAKAZNIK GROUP BY prijmeni ORDER BY jmeno',
    'SELECT prijmeni FROM ZAKAZNIK GROUP BY prijmeni HAVING mesto = \'Praha\'',
    'SELECT id_objednavka, SUM(pocet) AS celkem FROM POLOZKA_OBJEDNAVKY GROUP BY id_objednavka HAVING celkem > 3',
    'SELECT id_objednavka, pocet FROM POLOZKA_OBJEDNAVKY GROUP BY id_objednavka',
    'SELECT jmeno FROM ZAKAZNIK WHERE id_zakaznik IN (SELECT id_zakaznik FROM OBJEDNAVKA GROUP BY stav)',
    'SELECT x.stav, COUNT(*) FROM (SELECT stav FROM OBJEDNAVKA) x',
    'CREATE VIEW v AS SELECT jmeno, COUNT(*) FROM ZAKAZNIK GROUP BY mesto',
    "SELECT jmeno || ' ' || prijmeni AS cele, COUNT(*) FROM ZAKAZNIK GROUP BY jmeno"
  ]) it('odmítne: ' + q, () => { expect(groupProblem(q)).toMatch(/PostgreSQL/); });
  for (const q of [
    'SELECT z.jmeno, z.prijmeni, COUNT(*) pocet ' + Z + 'GROUP BY z.id_zakaznik ORDER BY pocet DESC',
    'SELECT z.*, COUNT(*) ' + Z + 'GROUP BY z.id_zakaznik',
    'select Mesto, count(*) from zakaznik group by mesto',
    'SELECT id_zakaznik, jmeno, COUNT(*) FROM ZAKAZNIK JOIN OBJEDNAVKA USING (id_zakaznik) GROUP BY id_zakaznik',
    "SELECT jmeno || ' ' || prijmeni AS cele, COUNT(*) FROM ZAKAZNIK GROUP BY cele",
    "SELECT z.jmeno || ' ' || z.prijmeni, COUNT(*) FROM ZAKAZNIK z GROUP BY z.jmeno || ' ' || z.prijmeni",
    'SELECT EXTRACT(YEAR FROM datum_vytvoreni) AS rok, COUNT(*) FROM OBJEDNAVKA GROUP BY EXTRACT(YEAR FROM datum_vytvoreni) ORDER BY rok',
    'SELECT mesto, COUNT(*) FROM ZAKAZNIK GROUP BY 1 ORDER BY 2 DESC, mesto',
    'SELECT mesto, UPPER(mesto), ROUND(AVG(id_zakaznik), 2) AS p FROM ZAKAZNIK GROUP BY mesto HAVING COUNT(*) > 1',
    'SELECT jmeno, (SELECT COUNT(*) FROM OBJEDNAVKA o WHERE o.id_zakaznik = z.id_zakaznik) AS pocet FROM ZAKAZNIK z',
    'SELECT nazev_produktu, RANK() OVER (ORDER BY cena) FROM PRODUKT',
    'SELECT nazev_produktu, SUM(cena) OVER (PARTITION BY id_kategorie) FROM PRODUKT',
    'WITH t AS (SELECT id_zakaznik, COUNT(*) AS n FROM OBJEDNAVKA GROUP BY id_zakaznik) SELECT z.jmeno, t.n FROM ZAKAZNIK z JOIN t ON t.id_zakaznik = z.id_zakaznik',
    "SELECT CASE WHEN mesto = 'Praha' THEN 'ano' ELSE 'ne' END AS praha, COUNT(*) FROM ZAKAZNIK GROUP BY mesto",
    'SELECT COUNT(*) FROM ZAKAZNIK UNION SELECT cena FROM PRODUKT ORDER BY 1',
    "UPDATE PRODUKT SET cena = (SELECT MAX(cena) FROM PRODUKT) WHERE nazev_produktu = 'x'",
    'SELECT COUNT(*) FROM ZAKAZNIK, OBJEDNAVKA WHERE ZAKAZNIK.id_zakaznik = OBJEDNAVKA.id_zakaznik -- jmeno',
    'SELECT MIN(cena) AS nejmensi, MAX(cena) FROM PRODUKT p',
    'SELECT jmeno, prijmeni FROM ZAKAZNIK ORDER BY prijmeni'
  ]) it('pustí: ' + q, () => { expect(groupProblem(q)).toBeNull(); });
});
