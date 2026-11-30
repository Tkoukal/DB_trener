/* Výuková vrstva: výklad před lekcemi, lekce od nuly, snadné úlohy navíc a SQL ↔ RA protějšky */
import { DB, SECTIONS as BASE, LEVELS } from './data.js';

const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const fill = (q, a, ex, x = {}) => ({ t: 'fill', q, a, ex, ...x });
// gap: text s mezerami ⟦odpověď|alternativa⟧
const gap = (q, sol, ex, x = {}) => ({ t: 'gap', q, sol, ex, lang: 'sql', ...x });
const rgap = (q, sol, ex, x = {}) => ({ t: 'gap', q, sol, ex, lang: 'ra', ...x });
const build = (q, sol, extra, ex, x = {}) => ({ t: 'build', q, sol, extra, ex, ...x });
const rbuild = (q, sol, extra, ex, x = {}) => ({ t: 'build', q, sol, extra, ex, lang: 'ra', ...x });
const PK = ['PSI', 'KLECE'], ST = ['STUDENT', 'ZKOUSKA', 'PREDMET', 'PEDAGOG'], AM = ['AUTA', 'MAJITELE'];

/* ---------- výklad: karty před lekcí ---------- */
// karta: { h, p, sql?, ra?, tb?, note? } – výsledek se spočítá živě nad daty
export const INTROS = {
  sql0: [
    { h: 'Databáze = tabulky', p: 'Data jsou uložená v **tabulkách**. Každý **řádek** je jeden záznam (jedna klec), každý **sloupec** je jedna vlastnost (cena, typ, kapacita). Tady je celá tabulka KLECE:', sql: 'SELECT * FROM KLECE;' },
    { h: 'SELECT … FROM …', p: 'Dotaz čte data. Za `SELECT` napíšeš, **které sloupce** chceš, za `FROM` **ze které tabulky**. Hvězdička `*` znamená „všechny sloupce“. Na konec patří středník.', sql: 'SELECT CisloKlece, TypKlece FROM KLECE;', ra: 'KLECE[CisloKlece, TypKlece]', note: 'Vpravo je totéž v relační algebře – hranaté závorky vyberou sloupce.' },
    { h: 'Jak budeš cvičit', p: 'Nejdřív budeš vybírat odpovědi a doplňovat chybějící slova, pak skládat dotaz z dílků a nakonec ho psát celý. Když nevíš, klikni na **Nápověda** – dostaneš postrčení, potom kostru dotazu a teprve nakonec řešení.' }
  ],
  sql0b: [
    { h: 'WHERE vybírá řádky', p: '`WHERE` nechá jen řádky, pro které platí podmínka. Píše se za `FROM`.', sql: 'SELECT * FROM KLECE WHERE Kapacita > 6;', ra: 'KLECE(Kapacita > 6)' },
    { h: 'Text v apostrofech, čísla bez', p: "Textové hodnoty dávej do apostrofů a piš je přesně, i s diakritikou: `'zastřešená'`. Čísla píšeš bez apostrofů.", sql: "SELECT Jmeno FROM PSI WHERE Rasa = 'NO';", ra: "PSI(Rasa = 'NO')[Jmeno]" },
    { h: 'Porovnání a spojky', p: 'Porovnání: `=`, `<>` (není rovno), `<`, `>`, `<=`, `>=`. Víc podmínek spojíš `AND` (musí platit obě) nebo `OR` (stačí jedna). V relační algebře je AND `∧` a OR `∨`.', sql: "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená' AND Kapacita >= 8;", ra: "KLECE(TypKlece = 'zastřešená' ∧ Kapacita >= 8)" }
  ],
  sql1: [
    { h: 'Opakování: SELECT, FROM, WHERE', p: 'Pořadí je vždy **SELECT sloupce → FROM tabulka → WHERE podmínka**. Tohle stačí na většinu jednoduchých zkouškových příkladů.', sql: 'SELECT CisloKlece, Cena FROM KLECE WHERE Cena < 15000;', ra: 'KLECE(Cena < 15000)[CisloKlece, Cena]' }
  ],
  sql2: [
    { h: 'IN, BETWEEN, LIKE', p: "`IN ('a','b')` = hodnota je jedna z výčtu. `BETWEEN 10 AND 20` = mezi (včetně hranic). `LIKE 'A%'` = text začíná na A (`%` je cokoli, `_` je jeden znak).", sql: "SELECT Jmeno, Rasa FROM PSI WHERE Rasa IN ('NO', 'labrador');", ra: "PSI(Rasa = 'NO' ∨ Rasa = 'labrador')[Jmeno, Rasa]" },
    { h: 'ORDER BY a DISTINCT', p: '`ORDER BY sloupec DESC` seřadí sestupně (bez DESC vzestupně). `DISTINCT` odstraní opakující se řádky. Relační algebra duplicity odstraňuje vždy sama a neumí řadit.', sql: 'SELECT DISTINCT TypKlece FROM KLECE ORDER BY TypKlece;', ra: 'KLECE[TypKlece]' },
    { h: 'Prázdná hodnota NULL', p: 'Pes Lord nemá klec – v jeho řádku je `NULL`. Na prázdnou hodnotu se ptáš `IS NULL`, nikdy `= NULL`.', sql: 'SELECT Jmeno, CisloKlece FROM PSI WHERE CisloKlece IS NULL;' }
  ],
  sql3: [
    { h: 'Agregační funkce shrnou celý sloupec', p: '`COUNT(*)` = počet řádků, `SUM` = součet, `AVG` = průměr, `MIN` / `MAX` = nejmenší / největší. Výsledkem je **jedno číslo**.', sql: 'SELECT COUNT(*), SUM(Kapacita), AVG(Cena), MIN(Kapacita), MAX(Cena) FROM KLECE;', note: 'V čisté relační algebře agregace nejsou – proto tu chybí RA protějšek.' },
    { h: 'Kolik vs. kolik celkem', p: '„**Kolik** klecí…“ → `COUNT`. „**Celková** kapacita…“ → `SUM`. Tohle se na zkoušce plete nejčastěji. A pozor: `COUNT(sloupec)` nepočítá řádky, kde je NULL.', sql: 'SELECT COUNT(*), COUNT(CisloKlece) FROM PSI;' }
  ],
  sql4: [
    { h: 'GROUP BY = počítej za skupiny', p: 'Když zadání říká „**za jednotlivé** typy / rasy / nakladatelství“, rozdělíš řádky do skupin pomocí `GROUP BY` a funkce se spočítá pro každou skupinu zvlášť. Sloupec, podle kterého seskupuješ, dej i do SELECT.', sql: 'SELECT TypKlece, COUNT(*), AVG(Kapacita) FROM KLECE GROUP BY TypKlece;' },
    { h: 'HAVING = podmínka na skupiny', p: '`WHERE` filtruje řádky **před** seskupením, `HAVING` filtruje skupiny **po** něm. Podmínka s COUNT/SUM/AVG patří vždy do HAVING.', sql: 'SELECT Rasa, COUNT(*) FROM PSI GROUP BY Rasa HAVING COUNT(*) > 1;' }
  ],
  sql5: [
    { h: 'Spojení dvou tabulek', p: 'Pes má v tabulce PSI jen číslo klece. Typ klece je v tabulce KLECE. Tabulky spojíš přes **společný sloupec** (CisloKlece). Spojovací podmínka nesmí chybět – jinak vznikne kartézský součin (každý pes s každou klecí).', sql: 'SELECT Jmeno, TypKlece FROM PSI, KLECE WHERE PSI.CisloKlece = KLECE.CisloKlece;', ra: '{PSI * KLECE}[Jmeno, TypKlece]' },
    { h: 'Zápis s JOIN … ON', p: 'Totéž moderně: `FROM PSI JOIN KLECE ON podmínka`. Když je sloupec v obou tabulkách, napiš před něj název tabulky: `KLECE.CisloKlece`.', sql: "SELECT KLECE.CisloKlece, Kapacita FROM PSI JOIN KLECE ON PSI.CisloKlece = KLECE.CisloKlece WHERE Jmeno = 'Rex';", ra: "{PSI(Jmeno = 'Rex') * KLECE}[CisloKlece, Kapacita]" }
  ],
  sql6: [
    { h: 'Dotaz v dotazu', p: 'Na „klec s **nejmenší** kapacitou“ potřebuješ dva kroky: vnořený dotaz zjistí minimum, vnější najde klec s touto hodnotou.', sql: 'SELECT CisloKlece, TypKlece FROM KLECE WHERE Kapacita = (SELECT MIN(Kapacita) FROM KLECE);' },
    { h: 'IN a NOT IN', p: 'Když vnořený dotaz vrací víc hodnot, použij `IN`. `NOT IN` vybere to, co ve výsledku není. Pozor na NULL – `NOT IN` s NULL ve výsledku nevrátí nic.', sql: "SELECT Jmeno FROM PSI WHERE CisloKlece IN (SELECT CisloKlece FROM KLECE WHERE TypKlece = 'vytápěná');", ra: "{PSI * KLECE(TypKlece = 'vytápěná')}[Jmeno]" }
  ],
  sql7: [
    { h: 'Množinové operace', p: '`UNION` = sjednocení, `INTERSECT` = průnik, `MINUS` (Oracle, jinde `EXCEPT`) = rozdíl. Oba dotazy musí mít stejný počet sloupců.', sql: 'SELECT CisloKlece FROM KLECE MINUS SELECT CisloKlece FROM PSI;', ra: 'KLECE[CisloKlece] \\ PSI[CisloKlece]' },
    { h: 'Vnější spojení', p: '`LEFT JOIN` ponechá všechny řádky levé tabulky, i když k nim vpravo nic není (doplní NULL). V Oracle tečkové notaci se to píše `(+)` u tabulky, kde mohou chybět údaje.', sql: 'SELECT KLECE.CisloKlece, Jmeno FROM KLECE LEFT JOIN PSI ON KLECE.CisloKlece = PSI.CisloKlece;' }
  ],
  sql8: [
    { h: 'Pohled (VIEW)', p: 'Pohled je uložený SELECT, který se tváří jako tabulka. Jednoduchý pohled je z 1 tabulky, komplexní z více.', sql: 'CREATE VIEW drahe_klece AS SELECT CisloKlece, Cena FROM KLECE WHERE Cena > 20000;\nSELECT * FROM drahe_klece;' },
    { h: 'Změny dat', p: '`INSERT INTO t VALUES (…)` přidá řádek, `UPDATE t SET sloupec = … WHERE …` změní, `DELETE FROM t WHERE …` smaže. Bez WHERE se změní/smažou **všechny** řádky!', sql: "UPDATE KLECE SET Cena = Cena + 1000 WHERE TypKlece = 'otevřená';\nSELECT CisloKlece, Cena FROM KLECE;" },
    { h: 'Integrita v CREATE TABLE', p: '`PRIMARY KEY` = entitní integrita, `FOREIGN KEY … REFERENCES` = referenční, `NOT NULL`, `CHECK` a datový typ = doménová. Všechno se definuje v `CREATE TABLE`.' }
  ],
  sql9: [
    { h: 'Role a práva', p: 'Roli vytvoříš `CREATE ROLE`, právo dáš `GRANT co ON tabulka TO komu`, odebereš `REVOKE co ON tabulka FROM komu`. Roli pak přidělíš uživatelům: `GRANT role TO uživatel`.', code: 'CREATE ROLE skolitel;\nGRANT SELECT, UPDATE ON student TO skolitel;\nGRANT skolitel TO novak, dvorak;' },
    { h: 'Transakce a triggery', p: '`COMMIT` potvrdí změny, `ROLLBACK` je odvolá, `SAVEPOINT` vytvoří bod návratu. **Trigger** je kód na serveru, který se spustí sám při INSERT, UPDATE nebo DELETE.' }
  ],
  ra0: [
    { h: 'Relační algebra = výrazy nad tabulkami', p: 'Místo příkazů píšeš výraz. Tabulce se tu říká **relace**. Nejdůležitější jsou dvě operace: **projekce** `R[sloupce]` vybírá sloupce a **selekce** `R(podmínka)` vybírá řádky.', sql: 'SELECT DISTINCT CisloKlece, Kapacita FROM KLECE;', ra: 'KLECE[CisloKlece, Kapacita]' },
    { h: 'Selekce = WHERE', p: 'Kulaté závorky za relací obsahují podmínku – stejně jako WHERE.', sql: 'SELECT * FROM KLECE WHERE Kapacita > 6;', ra: 'KLECE(Kapacita > 6)' },
    { h: 'Řetězení zleva doprava', p: 'Nejdřív vyber řádky, pak sloupce: `KLECE(Kapacita > 6)[CisloKlece]`. Výsledek nikdy neobsahuje stejné řádky dvakrát.', sql: 'SELECT DISTINCT CisloKlece FROM KLECE WHERE Kapacita > 6;', ra: 'KLECE(Kapacita > 6)[CisloKlece]' }
  ],
  ra1: [
    { h: 'Závorky v notaci z kuchařky', p: '`( )` selekce, `[ ]` projekce, `{ }` obalí složitější výraz. Text v apostrofech, AND = `∧`, OR = `∨` (můžeš psát i slovy AND/OR).', sql: "SELECT DISTINCT vendor_id, name FROM vendor WHERE name = 'ABC Corp';", ra: "vendor(name = 'ABC Corp')[vendor_id, name]" }
  ],
  ra2: [
    { h: 'Přirozené spojení *', p: '`R * S` spojí řádky, které mají stejnou hodnotu ve **všech stejně pojmenovaných** sloupcích. Proto se často nejdřív projektuje, aby se nespojovalo přes nechtěný sloupec.', sql: 'SELECT DISTINCT Jmeno, TypKlece FROM PSI NATURAL JOIN KLECE;', ra: '{PSI * KLECE}[Jmeno, TypKlece]' },
    { h: 'Obecné spojení R[a = b]S', p: 'Když chceš spojit přes konkrétní podmínku, napiš ji do hranatých závorek mezi relace.', sql: 'SELECT DISTINCT Jmeno, Kod, Znamka FROM STUDENT JOIN ZKOUSKA ON STUDENT.Cind = ZKOUSKA.Cind;', ra: '{STUDENT[Cind = Cind]ZKOUSKA}[Jmeno, Kod, Znamka]' }
  ],
  ra3: [
    { h: 'Množinové operace', p: '`∪` sjednocení, `∩` průnik, `\\` rozdíl. Obě strany musí mít stejný počet sloupců – proto se před nimi projektuje. `×` je kartézský součin (každý s každým).', sql: 'SELECT CisloKlece FROM KLECE EXCEPT SELECT CisloKlece FROM PSI;', ra: 'KLECE[CisloKlece] \\ PSI[CisloKlece]' }
  ],
  ra4: [
    { h: 'Polospojení a antispojení', p: '`R <* S` = řádky R, které **mají** protějšek v S. `R !<* S` = řádky R, které **nemají** protějšek v S („nikdy“, „žádný“). Výsledek má jen sloupce R.', sql: 'SELECT * FROM KLECE k WHERE NOT EXISTS (SELECT 1 FROM PSI p WHERE p.CisloKlece = k.CisloKlece);', ra: 'KLECE !<* PSI' }
  ],
  ra5: [
    { h: 'Dělení ÷ = „pro všechny“', p: '`R ÷ S` vrátí hodnoty, které jsou v R spárované se **všemi** řádky S. Např. studenti, kteří dělali zkoušku ze všech předmětů.', sql: 'SELECT Cind FROM ZKOUSKA GROUP BY Cind HAVING COUNT(DISTINCT Kod) = (SELECT COUNT(*) FROM PREDMET);', ra: 'ZKOUSKA[Cind, Kod] ÷ PREDMET[Kod]' }
  ],
  ra6: [
    { h: 'Překladový slovník', p: '`WHERE` → `( )`, sloupce v SELECT → `[ ]`, `JOIN` → `*`, `UNION` → `∪`, `INTERSECT` → `∩`, `EXCEPT/MINUS` → `\\`, `NOT EXISTS` → `!<*`, `CROSS JOIN` → `×`.', sql: "SELECT DISTINCT SPZ FROM AUTA WHERE Cena > 500000;", ra: 'AUTA(Cena > 500000)[SPZ]' }
  ],
  teo0: [
    { h: 'Klíče', p: '**Primární klíč** jednoznačně určí řádek (CisloKlece v KLECE). **Cizí klíč** je sloupec, který odkazuje na primární klíč jiné tabulky (CisloKlece v PSI ukazuje na klec).', tb: PK },
    { h: 'Proč víc tabulek', p: 'Kdyby u každého psa byl i typ a cena klece, opakovaly by se tyto údaje u všech psů v téže kleci (**redundance**). Při změně ceny bys musel přepsat víc řádků. Proto se data dělí do tabulek – tomu se říká **normalizace**.' }
  ],
  teo1: [
    { h: 'Jak normalizovat univerzální relaci', p: '1) Najdi skupiny atributů, které popisují **jinou věc** (nakladatelství, klec, pedagog). 2) Dej je do vlastní tabulky s jejím klíčem. 3) Klíč nové tabulky nech i v původní jako **cizí klíč**. Cizí klíč patří na stranu „N“ – kniha odkazuje na nakladatelství, ne naopak.' },
    { h: 'Normální formy krátce', p: '**1NF** atomické hodnoty. **2NF** vše závisí na celém klíči. **3NF** žádné tranzitivní závislosti (neklíčový atribut nezávisí na jiném neklíčovém).' }
  ],
  teo2: [
    { h: 'Modelování', p: '**Zdola nahoru**: z univerzální relace U, do 25 atributů. **Shora dolů**: od popisu entit, pro velké domény. E-R diagram: obdélník = entita, kosočtverec = vztah, puntíky = atributy. 1:1 → 1 tabulka, 1:N → min. 2, M:N → min. 3.' }
  ],
  teo3: [
    { h: 'Teorie ke zkoušce', p: 'Tyto otázky se na písemce opakují téměř doslova. Odpovědi stačí krátké a přesné – podívej se i do **Taháku** na hlavní stránce.' }
  ]
};

/* ---------- nové lekce od nuly ---------- */
const NEW = {
  sql: [
    { id: 'sql0', name: 'SQL úplně od nuly', items: [
      mc('Jak jsou uložená data v relační databázi?', ['V tabulkách – řádky a sloupce', 'V textových dokumentech', 'Ve složkách a souborech', 'V obrázcích'], 0, 'Tabulka = relace. Řádek = záznam, sloupec = vlastnost.'),
      mc('Kolik řádků (záznamů) má tabulka KLECE?', ['6', '4', '10', '3'], 0, 'Otevři si tabulku nad otázkou – každá klec je jeden řádek.', { tb: ['KLECE'] }),
      mc('Co je v tabulce KLECE sloupec?', ['Kapacita', 'K11', '15000', 'otevřená'], 0, 'Sloupce jsou názvy vlastností: CisloKlece, Cena, TypKlece, Kapacita. K11 nebo 15000 jsou hodnoty.', { tb: ['KLECE'] }),
      mc('Co dělá příkaz SELECT?', ['Čte (vybírá) data z tabulky', 'Maže tabulku', 'Vytváří novou tabulku', 'Mění hodnoty'], 0, 'SELECT = „vyber“. Data se jím nemění.'),
      fill('Každý dotaz na čtení dat začíná slovem ____.', ['select'], 'SELECT … FROM …'),
      mc('Co se píše za slovo FROM?', ['Název tabulky', 'Názvy sloupců', 'Podmínka', 'Číslo řádku'], 0, 'FROM = „z tabulky“.'),
      gap('Doplň, aby dotaz vypsal všechny sloupce tabulky KLECE.', 'SELECT ⟦*⟧ FROM KLECE;', 'Hvězdička = všechny sloupce.', { tb: ['KLECE'] }),
      gap('Doplň chybějící klíčová slova.', '⟦SELECT⟧ Jmeno ⟦FROM⟧ PSI;', 'SELECT sloupce FROM tabulka.', { tb: PK }),
      gap('Doplň tabulku, aby dotaz vypsal jména psů.', 'SELECT Jmeno FROM ⟦PSI⟧;', 'Jména psů jsou v tabulce PSI.', { tb: PK }),
      build('Poskládej dotaz, který vypíše celou tabulku PSI.', 'SELECT * FROM PSI', ['KLECE', 'WHERE'], 'SELECT * FROM PSI;', { tb: PK }),
      build('Poskládej dotaz, který vypíše jméno a rasu všech psů.', 'SELECT Jmeno , Rasa FROM PSI', ['KLECE', 'Cena', '*'], 'Sloupce odděluješ čárkou.', { tb: PK }),
      mc('Co vypíše SELECT TypKlece FROM KLECE; ?', ['Typ každé klece (6 řádků, jeden sloupec)', 'Jen první klec', 'Všechny sloupce', 'Počet klecí'], 0, 'Bez WHERE dostaneš všechny řádky; vybral jsi jeden sloupec.', { tb: ['KLECE'], code: 'SELECT TypKlece FROM KLECE;' }),
      mc('K čemu je na konci dotazu středník ; ?', ['Ukončuje příkaz', 'Znamená „všechno“', 'Odděluje sloupce', 'Je to komentář'], 0, 'Středník příkaz ukončí a odešle.')
    ] },
    { id: 'sql0b', name: 'Podmínka WHERE krok za krokem', items: [
      mc('K čemu slouží WHERE?', ['Vybere jen řádky, které splňují podmínku', 'Vybere sloupce', 'Seřadí výsledek', 'Spojí tabulky'], 0, 'SELECT = sloupce, WHERE = řádky.'),
      gap('Doplň slovo, které zavede podmínku.', 'SELECT * FROM KLECE ⟦WHERE⟧ Kapacita > 6;', 'WHERE se píše za FROM.', { tb: ['KLECE'] }),
      gap('Doplň podmínku: psi rasy NO. (Text patří do apostrofů.)', "SELECT * FROM PSI WHERE Rasa = ⟦'NO'⟧;", "Textové hodnoty v apostrofech: 'NO'.", { tb: PK }),
      gap('Doplň sloupec, podle kterého filtruješ labradory.', "SELECT Jmeno FROM PSI WHERE ⟦Rasa⟧ = 'labrador';", 'Rasa psa je ve sloupci Rasa.', { tb: PK }),
      gap('Doplň znaménko: klece levnější než 15000.', 'SELECT CisloKlece FROM KLECE WHERE Cena ⟦<⟧ 15000;', 'Levnější = menší cena → <.', { tb: ['KLECE'] }),
      mc('Kterou podmínkou vybereš klece s kapacitou ALESPOŇ 8?', ['Kapacita >= 8', 'Kapacita > 8', 'Kapacita = 8', 'Kapacita <= 8'], 0, '„Alespoň“ zahrnuje i 8 → >=.'),
      mc("Proč je 'NO' v apostrofech, ale 6 ne?", ['NO je text, 6 je číslo', 'Apostrofy jsou jen pro krátká slova', 'Je to jedno', 'Čísla musí být v uvozovkách'], 0, 'Text → apostrofy, číslo → bez apostrofů.'),
      mc("Kolik řádků vrátí SELECT * FROM KLECE WHERE TypKlece = 'otevřená'; ?", ['2', '6', '1', '0'], 0, 'Otevřené jsou K11 a K14.', { tb: ['KLECE'], code: "SELECT * FROM KLECE WHERE TypKlece = 'otevřená';" }),
      build('Poskládej dotaz: jména psů rasy NO.', "SELECT Jmeno FROM PSI WHERE Rasa = 'NO'", ['KLECE', '>', 'Cena'], 'SELECT → FROM → WHERE.', { tb: PK }),
      build('Poskládej dotaz: klece s kapacitou větší než 6.', 'SELECT * FROM KLECE WHERE Kapacita > 6', ['<', 'PSI', 'Jmeno'], 'Větší než → >.', { tb: ['KLECE'] }),
      mc('Co znamená podmínka A AND B?', ['Musí platit obě', 'Stačí jedna z nich', 'Neplatí ani jedna', 'Platí jen A'], 0, 'AND = a zároveň. OR = nebo.'),
      gap('Doplň spojku: zastřešené klece, které mají zároveň kapacitu aspoň 8.', "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená' ⟦AND⟧ Kapacita >= 8;", 'Obě podmínky musí platit → AND.', { tb: ['KLECE'] })
    ] }
  ],
  ra: [
    { id: 'ra0', name: 'Relační algebra od nuly', items: [
      mc('Čemu se v relační algebře říká relace?', ['Tabulce', 'Spojovací podmínce', 'Jednomu řádku', 'Sloupci'], 0, 'Relace = tabulka (množina řádků).'),
      mc('Co dělá projekce R[a, b]?', ['Vybere sloupce a, b', 'Vybere řádky', 'Spojí dvě tabulky', 'Seřadí řádky'], 0, 'Hranaté závorky = sloupce (jako SELECT a, b).'),
      mc('Co dělá selekce R(podmínka)?', ['Vybere řádky splňující podmínku', 'Vybere sloupce', 'Smaže řádky z tabulky', 'Přejmenuje relaci'], 0, 'Kulaté závorky = řádky (jako WHERE).'),
      mc('Kolik řádků vrátí KLECE[TypKlece]?', ['3 – duplicitní typy se odstraní', '6', '1', '4'], 0, 'Typy jsou otevřená, zastřešená, vytápěná. RA nikdy nevrací stejný řádek dvakrát.', { tb: ['KLECE'], code: 'KLECE[TypKlece]' }),
      rgap('Doplň název sloupce: jména všech psů.', 'PSI[⟦Jmeno⟧]', 'Projekce na sloupec Jmeno.', { tb: PK }),
      rgap('Doplň relaci: otevřené klece.', "⟦KLECE⟧(TypKlece = 'otevřená')", 'Typ klece je v relaci KLECE.', { tb: ['KLECE'] }),
      rgap('Doplň jména psů rasy NO.', "PSI(Rasa = 'NO')[⟦Jmeno⟧]", 'Nejdřív selekce, pak projekce.', { tb: PK }),
      rgap('Doplň znaménko: klece s kapacitou větší než 6.', 'KLECE(Kapacita ⟦>⟧ 6)', 'Větší než → >.', { tb: ['KLECE'] }),
      rbuild('Poskládej výraz: čísla klecí s kapacitou větší než 6.', 'KLECE ( Kapacita > 6 ) [ CisloKlece ]', ['PSI', '<', '*'], 'Selekce ( ) a pak projekce [ ].', { tb: ['KLECE'] }),
      rbuild('Poskládej výraz: jméno a rasa všech psů.', 'PSI [ Jmeno , Rasa ]', ['KLECE', '(', ')'], 'Projekce na dva sloupce.', { tb: PK }),
      mc('Který RA výraz odpovídá SELECT DISTINCT Jmeno FROM PSI; ?', ['PSI[Jmeno]', 'PSI(Jmeno)', 'Jmeno[PSI]', 'PSI * Jmeno'], 0, 'Výběr sloupců → projekce [ ].'),
      mc("Kolik řádků vrátí PSI(Rasa = 'NO')?", ['3', '8', '1', '0'], 0, 'Rex, Alík a Čert.', { tb: PK, code: "PSI(Rasa = 'NO')" })
    ] }
  ],
  teo: [
    { id: 'teo0', name: 'Základní pojmy', items: [
      mc('Co je primární klíč?', ['Sloupec, který jednoznačně určí každý řádek', 'První sloupec tabulky', 'Heslo k databázi', 'Nejdůležitější tabulka'], 0, 'Hodnota primárního klíče se nesmí opakovat.'),
      mc('Který sloupec je primární klíč tabulky KLECE?', ['CisloKlece', 'TypKlece', 'Kapacita', 'Cena'], 0, 'Číslo klece je u každé klece jiné.', { tb: ['KLECE'] }),
      mc('Co je cizí klíč?', ['Sloupec odkazující na primární klíč jiné tabulky', 'Klíč z jiné databáze', 'Druhý primární klíč', 'Zašifrovaný sloupec'], 0, 'Např. PSI.CisloKlece odkazuje na KLECE.CisloKlece.'),
      mc('Který sloupec v tabulce PSI je cizí klíč?', ['CisloKlece', 'CisloPsa', 'Jmeno', 'Rasa'], 0, 'Odkazuje na klec, ve které pes je.', { tb: PK }),
      fill('Sloupec, který jednoznačně identifikuje řádek, se nazývá primární ____.', ['klic'], 'Primární klíč (PRIMARY KEY).'),
      mc('Co je redundance dat?', ['Stejný údaj je uložený zbytečně víckrát', 'Chybějící data', 'Šifrování dat', 'Záloha databáze'], 0, 'Redundance komplikuje aktualizaci a vyhledávání.'),
      mc('Proč jsou údaje o klecích ve zvláštní tabulce, a ne u každého psa?', ['Aby se typ a cena klece neopakovaly u každého psa', 'Protože tabulka může mít max. 5 sloupců', 'Kvůli rychlosti internetu', 'Nemá to důvod'], 0, 'To je podstata normalizace.'),
      mc('Jakou kardinalitu má vztah klec – psi (v jedné kleci může být víc psů)?', ['1:N', '1:1', 'M:N', '0:0'], 0, 'Jedna klec, více psů.'),
      mc('Jakou kardinalitu má vztah student – předmět?', ['M:N', '1:1', '1:N', 'Žádnou'], 0, 'Student má víc předmětů a předmět víc studentů → potřebuješ vazební tabulku (ZKOUSKA).'),
      mc('Co je SŘBD?', ['Systém řízení báze dat (software, který spravuje databázi)', 'Druh tabulky', 'Jazyk pro dotazy', 'Typ klíče'], 0, 'DBS = DB + SŘBD.')
    ] }
  ]
};

/* ---------- snadné úlohy navíc do existujících lekcí ---------- */
const EXTRA = {
  sql2: [
    gap('Doplň operátor pro výčet hodnot.', "SELECT Jmeno FROM PSI WHERE Rasa ⟦IN⟧ ('NO', 'labrador');", 'IN = „je jedna z“.', { tb: PK }),
    gap('Doplň: seřaď od nejdražší klece.', 'SELECT CisloKlece, Cena FROM KLECE ORDER BY Cena ⟦DESC⟧;', 'DESC = sestupně.', { tb: ['KLECE'] }),
    gap('Doplň: psi, jejichž jméno začíná na A.', "SELECT * FROM PSI WHERE Jmeno ⟦LIKE⟧ 'A%';", 'LIKE s % = cokoli.', { tb: PK }),
    gap('Doplň: psi bez klece.', 'SELECT * FROM PSI WHERE CisloKlece ⟦IS NULL⟧;', 'Na NULL se ptáš IS NULL.', { tb: PK })
  ],
  sql3: [
    gap('Doplň funkci: počet psů.', 'SELECT ⟦COUNT⟧(*) FROM PSI;', 'Počet → COUNT.', { tb: PK }),
    gap('Doplň funkci: průměrná cena klece.', 'SELECT ⟦AVG⟧(Cena) FROM KLECE;', 'Průměr → AVG.', { tb: PK }),
    mc('Kterou funkcí zjistíš nejvyšší cenu?', ['MAX', 'MIN', 'SUM', 'TOP'], 0, 'MAX = největší hodnota.')
  ],
  sql4: [
    gap('Doplň: počet klecí za jednotlivé typy.', 'SELECT TypKlece, COUNT(*) FROM KLECE ⟦GROUP BY⟧ TypKlece;', '„Za jednotlivé“ → GROUP BY.', { tb: PK }),
    gap('Doplň: jen rasy s více než jedním psem.', 'SELECT Rasa FROM PSI GROUP BY Rasa ⟦HAVING⟧ COUNT(*) > 1;', 'Podmínka na skupinu → HAVING.', { tb: PK }),
    build('Poskládej: počet psů každé rasy.', 'SELECT Rasa , COUNT(*) FROM PSI GROUP BY Rasa', ['WHERE', 'SUM(Rasa)', 'ORDER BY'], 'Sloupec ze SELECT patří i do GROUP BY.', { tb: PK })
  ],
  sql5: [
    gap('Doplň spojovací podmínku.', 'SELECT Jmeno, TypKlece FROM PSI, KLECE WHERE PSI.CisloKlece = ⟦KLECE.CisloKlece⟧;', 'Spojuješ přes společný sloupec CisloKlece.', { tb: PK }),
    gap('Doplň klíčová slova spojení.', 'SELECT SPZ, JmenoMajitele FROM AUTA ⟦JOIN⟧ MAJITELE ⟦ON⟧ AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele;', 'JOIN … ON podmínka.', { tb: AM }),
    mc('Přes který sloupec spojíš tabulky AUTA a MAJITELE?', ['RodcisloMajitele', 'SPZ', 'Cena', 'Bydliste'], 0, 'Je v obou tabulkách: v MAJITELE jako primární klíč, v AUTA jako cizí klíč.', { tb: AM })
  ],
  sql6: [
    gap('Doplň vnořený dotaz: klec s nejmenší kapacitou.', 'SELECT CisloKlece FROM KLECE WHERE Kapacita = (SELECT ⟦MIN⟧(Kapacita) FROM ⟦KLECE⟧);', 'Vnořený dotaz zjistí minimum.', { tb: PK }),
    build('Poskládej: jméno studenta s nejvyšším stipendiem.', 'SELECT Jmeno FROM STUDENT WHERE Stip = ( SELECT MAX(Stip) FROM STUDENT )', ['MIN(Stip)', 'GROUP BY'], 'Nejvyšší → MAX ve vnořeném dotazu.', { tb: ['STUDENT'] })
  ],
  sql7: [
    gap('Doplň Oracle operátor rozdílu.', 'SELECT CisloKlece FROM KLECE ⟦MINUS|EXCEPT⟧ SELECT CisloKlece FROM PSI;', 'Oracle MINUS = standard EXCEPT.', { tb: PK }),
    gap('Doplň druh spojení, který ponechá i prázdné klece.', 'SELECT KLECE.CisloKlece, Jmeno FROM KLECE ⟦LEFT JOIN|LEFT OUTER JOIN⟧ PSI ON KLECE.CisloKlece = PSI.CisloKlece;', 'LEFT JOIN ponechá všechny řádky levé tabulky.', { tb: PK })
  ],
  sql8: [
    gap('Doplň: vytvoř pohled.', "CREATE ⟦VIEW⟧ otevrene AS SELECT * FROM KLECE WHERE TypKlece = 'otevřená';", 'CREATE VIEW jméno AS SELECT …', { tb: PK }),
    gap('Doplň: vynuluj stipendium studentovi 112/99.', "UPDATE STUDENT ⟦SET⟧ Stip = 0 ⟦WHERE⟧ Cind = '112/99';", 'UPDATE … SET … WHERE …', { tb: ['STUDENT'] })
  ],
  sql9: [
    gap('Doplň: vytvoř roli skolitel.', 'CREATE ⟦ROLE⟧ skolitel;', 'CREATE ROLE jméno.'),
    gap('Doplň: dej uživateli novak právo číst KLECE.', '⟦GRANT⟧ SELECT ⟦ON⟧ KLECE ⟦TO⟧ novak;', 'GRANT právo ON tabulka TO komu.')
  ],
  ra1: [
    rgap('Doplň závorky selekce.', "KLECE⟦(⟧TypKlece = 'otevřená'⟦)⟧", 'Selekce = kulaté závorky.', { tb: PK }),
    rgap('Doplň logickou spojku AND.', "KLECE(TypKlece = 'zastřešená' ⟦∧|AND⟧ Kapacita >= 8)", '∧ nebo AND.', { tb: PK })
  ],
  ra2: [
    rgap('Doplň operátor přirozeného spojení.', 'PSI ⟦*⟧ KLECE', '* spojí přes stejnojmenný sloupec CisloKlece.', { tb: PK }),
    rgap('Doplň projekci na jméno psa.', '{PSI * KLECE}[⟦Jmeno⟧, TypKlece]', 'Po spojení vyber sloupce.', { tb: PK }),
    rbuild('Poskládej: jména psů a typ klece.', '{ PSI * KLECE } [ Jmeno , TypKlece ]', ['×', '(', ')'], 'Spojení obalíš { } a projektuješ.', { tb: PK })
  ],
  ra3: [
    rgap('Doplň operátor sjednocení.', 'company_code[name] ⟦∪|union⟧ vendor[name]', '∪ (nebo slovem UNION).', { tb: ['company_code', 'vendor'] }),
    rgap('Doplň operátor rozdílu: prázdné klece.', 'KLECE[CisloKlece] ⟦\\|minus|except⟧ PSI[CisloKlece]', '\\ = rozdíl.', { tb: PK })
  ],
  ra4: [
    rgap('Doplň operátor antispojení: nikdy neobjednané materiály.', 'material ⟦!<*⟧ po_item', '!<* = řádky vlevo bez protějšku vpravo.', { tb: ['material', 'po_item'] }),
    rgap('Doplň operátor polospojení: obsazené klece.', 'KLECE ⟦<*⟧ PSI', '<* = řádky vlevo, které protějšek mají.', { tb: PK })
  ],
  ra5: [
    rgap('Doplň operátor dělení.', 'ZKOUSKA[Cind, Kod] ⟦÷|/|divide⟧ PREDMET[Kod]', '÷ = „se všemi“.', { tb: ST })
  ]
};

/* ---------- SQL ↔ RA protějšky (podle přesného textu otázky) ---------- */
const EQ = [
  ['Vypiš všechny údaje o všech klecích.', 'KLECE'],
  ['Vypiš jména (Jmeno) a rasy (Rasa) všech psů.', 'PSI[Jmeno, Rasa]'],
  ['Vypiš všechny klece typu zastřešená.', "KLECE(TypKlece = 'zastřešená')"],
  ['Vypiš CisloPsa a Jmeno všech psů rasy NO (německý ovčák).', "PSI(Rasa = 'NO')[CisloPsa, Jmeno]"],
  ['Vypiš čísla klecí (CisloKlece), které mají kapacitu větší než 6.', 'KLECE(Kapacita > 6)[CisloKlece]'],
  ['Vypiš CisloKlece a Cena klecí, které stojí méně než 15000 Kč.', 'KLECE(Cena < 15000)[CisloKlece, Cena]'],
  ['Vypiš zastřešené klece s kapacitou alespoň 8.', "KLECE(TypKlece = 'zastřešená' ∧ Kapacita >= 8)"],
  ['Vypiš jména psů, kteří jsou rasy NO nebo labrador.', "PSI(Rasa = 'NO' ∨ Rasa = 'labrador')[Jmeno]"],
  ['Vypiš klece s cenou od 10000 do 20000 Kč včetně.', 'KLECE(Cena >= 10000 ∧ Cena <= 20000)'],
  ['Vypiš každou rasu psa jen jednou.', 'PSI[Rasa]'],
  ['Vypiš SPZ a typ všech vozidel, která nejsou osobní.', "AUTA(TypVozidla <> 'osobní')[SPZ, TypVozidla]"],
  ['Napiš příkaz SQL pro zjištění SPZ a jména majitelů, kteří bydlí v Praze 1 (Bydliste), z tabulek AUTA a MAJITELE.', "{AUTA * MAJITELE(Bydliste = 'Praha 1')}[SPZ, JmenoMajitele]"],
  ['Napiš příkaz, který vypíše CisloKlece a její Kapacitu, v níž se momentálně nachází pes jménem Rex.', "{PSI(Jmeno = 'Rex') * KLECE}[CisloKlece, Kapacita]"],
  ['Vypiš jména psů a typ klece, ve které jsou.', '{PSI * KLECE}[Jmeno, TypKlece]'],
  ['Pomocí JOIN ... ON vypiš jména psů, kteří jsou ve vytápěných klecích.', "{PSI * KLECE(TypKlece = 'vytápěná')}[Jmeno]"],
  ['Vypiš jména studentů a názvy předmětů, ze kterých dostali jedničku.', '{ZKOUSKA(Znamka = 1) * STUDENT[Cind, Jmeno] * PREDMET[Kod, Nazev]}[Jmeno, Nazev]'],
  ['Vypiš názvy předmětů a jména pedagogů, kteří je garantují.', '{PREDMET * PEDAGOG}[Nazev, Jmeno]'],
  ['Pomocí IN a vnořeného dotazu vypiš jména psů, kteří jsou ve vytápěných klecích.', "{PSI * KLECE(TypKlece = 'vytápěná')}[Jmeno]"],
  ['Vypiš klece, ve kterých není žádný pes. Použij NOT IN.', 'KLECE !<* PSI'],
  ['Vypiš jména studentů, kteří mají z nějaké zkoušky čtyřku (nedostatečně).', '{STUDENT * ZKOUSKA(Znamka = 4)}[Jmeno]'],
  ['Pomocí EXISTS vypiš jména majitelů, kteří vlastní aspoň jedno auto.', '{MAJITELE <* AUTA}[JmenoMajitele]'],
  ['Vypiš jména studentů oboru INF a k nim jména všech studentů se stipendiem nad 3000 (sjednocení).', "STUDENT(Obor = 'INF')[Jmeno] ∪ STUDENT(Stip > 3000)[Jmeno]"],
  ['Vypiš kódy předmětů, ze kterých dělali zkoušku studenti 111/99 i 113/99 (průnik).', "ZKOUSKA(Cind = '111/99')[Kod] ∩ ZKOUSKA(Cind = '113/99')[Kod]"],
  ['Vypiš jména majitelů, kteří nemají žádné auto (LEFT JOIN + IS NULL).', '{MAJITELE !<* AUTA}[JmenoMajitele]'],
  ['Vypiš jména studentů, kteří zatím nedělali žádnou zkoušku.', '{STUDENT !<* ZKOUSKA}[Jmeno]'],
  ['Vypiš čísla klecí, které nejsou obsazené žádným psem, pomocí MINUS.', 'KLECE[CisloKlece] \\ PSI[CisloKlece]'],
  // RA → SQL
  ['Vypiš celou relaci KLECE.', 'SELECT * FROM KLECE;'],
  ['Vypiš jen CisloKlece a TypKlece všech klecí.', 'SELECT CisloKlece, TypKlece FROM KLECE;'],
  ['Vyber psy rasy NO.', "SELECT * FROM PSI WHERE Rasa = 'NO';"],
  ['Vypiš čísla klecí s kapacitou větší než 6.', 'SELECT CisloKlece FROM KLECE WHERE Kapacita > 6;'],
  ['Vypiš vendor_id a name dodavatele ABC Corp.', "SELECT vendor_id, name FROM vendor WHERE name = 'ABC Corp';"],
  ['Vypiš objednávky se stavem 1 nebo 2.', 'SELECT * FROM purchase_order WHERE order_status_id = 1 OR order_status_id = 2;'],
  ['Pro společnost 1 vypiš po_id, order_date a total_amount jejích objednávek.', 'SELECT po_id, order_date, total_amount FROM purchase_order WHERE company_id = 1;'],
  ['Vypiš material_id, description a unit_price materiálů dražších než 10000.', 'SELECT material_id, description, unit_price FROM material WHERE unit_price > 10000;'],
  ['Vyber zastřešené klece s kapacitou alespoň 8.', "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená' AND Kapacita >= 8;"],
  ['Proveď přirozené spojení psů a klecí.', 'SELECT * FROM PSI NATURAL JOIN KLECE;'],
  ['Vypiš jména psů a typ klece, ve které jsou (pomocí spojení a projekce).', 'SELECT DISTINCT Jmeno, TypKlece FROM PSI JOIN KLECE ON PSI.CisloKlece = KLECE.CisloKlece;'],
  ['Vypiš CisloKlece a Kapacitu klece, ve které je pes Rex.', "SELECT KLECE.CisloKlece, Kapacita FROM PSI JOIN KLECE ON PSI.CisloKlece = KLECE.CisloKlece WHERE Jmeno = 'Rex';"],
  ['Spoj položky objednávek (po_item) s materiálem.', 'SELECT * FROM po_item NATURAL JOIN material;'],
  ['Vypiš quantity a description pro všechny položky objednávek.', 'SELECT DISTINCT quantity, description FROM po_item JOIN material ON po_item.material_id = material.material_id;'],
  ['Vypiš po_id, order_date a jméno dodavatele (name) každé objednávky.', 'SELECT po_id, order_date, name FROM purchase_order JOIN vendor ON purchase_order.vendor_id = vendor.vendor_id;'],
  ['Vypiš SPZ a jména majitelů, kteří bydlí v Praze 1.', "SELECT SPZ, JmenoMajitele FROM AUTA JOIN MAJITELE ON AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele WHERE Bydliste = 'Praha 1';"],
  ['Pomocí obecného spojení R[a = b]S spoj STUDENT a ZKOUSKA a vypiš Jmeno, Kod a Znamka.', 'SELECT DISTINCT Jmeno, Kod, Znamka FROM STUDENT JOIN ZKOUSKA ON STUDENT.Cind = ZKOUSKA.Cind;'],
  ['Vypiš jména studentů a názvy předmětů, ze kterých dostali 1.', 'SELECT DISTINCT s.Jmeno, p.Nazev FROM ZKOUSKA z JOIN STUDENT s ON z.Cind = s.Cind JOIN PREDMET p ON z.Kod = p.Kod WHERE Znamka = 1;'],
  ['Vypiš material_id a description materiálů objednaných společností 1.', 'SELECT DISTINCT m.material_id, m.description FROM purchase_order po JOIN po_item pi ON po.po_id = pi.po_id JOIN material m ON pi.material_id = m.material_id WHERE po.company_id = 1;'],
  ['Vypiš všechna jména, která jsou ve company_code NEBO ve vendor.', 'SELECT name FROM company_code UNION SELECT name FROM vendor;'],
  ['Vypiš company_id společností, které nemají objednávku od dodavatele 1.', 'SELECT company_id FROM company_code EXCEPT SELECT company_id FROM purchase_order WHERE vendor_id = 1;'],
  ['Vypiš kódy předmětů, ze kterých dělal zkoušku student 111/99 i student 113/99.', "SELECT Kod FROM ZKOUSKA WHERE Cind = '111/99' INTERSECT SELECT Kod FROM ZKOUSKA WHERE Cind = '113/99';"],
  ['Vypiš čísla klecí, ve kterých není žádný pes (pomocí rozdílu).', 'SELECT CisloKlece FROM KLECE EXCEPT SELECT CisloKlece FROM PSI;'],
  ['Vytvoř všechny kombinace společností a stavů objednávek.', 'SELECT * FROM company_code CROSS JOIN order_status;'],
  ['Vypiš vendor_id dodavatelů, kteří nemají žádnou objednávku.', 'SELECT vendor_id FROM vendor EXCEPT SELECT vendor_id FROM purchase_order;'],
  ['Vypiš jména studentů oboru INF a k nim jména studentů se stipendiem nad 3000.', "SELECT Jmeno FROM STUDENT WHERE Obor = 'INF' UNION SELECT Jmeno FROM STUDENT WHERE Stip > 3000;"],
  ['Vypiš Cind studentů oboru INF, kteří nikdy nedostali čtyřku.', "SELECT Cind FROM STUDENT WHERE Obor = 'INF' EXCEPT SELECT Cind FROM ZKOUSKA WHERE Znamka = 4;"],
  ['Vypiš materiály, které nikdy nebyly objednány.', 'SELECT * FROM material m WHERE NOT EXISTS (SELECT 1 FROM po_item p WHERE p.material_id = m.material_id);'],
  ['Vypiš dodavatele bez objednávek.', 'SELECT * FROM vendor v WHERE NOT EXISTS (SELECT 1 FROM purchase_order o WHERE o.vendor_id = v.vendor_id);'],
  ['Vypiš klece, ve kterých není žádný pes.', 'SELECT * FROM KLECE k WHERE NOT EXISTS (SELECT 1 FROM PSI p WHERE p.CisloKlece = k.CisloKlece);'],
  ['Vypiš klece, ve kterých je aspoň jeden pes (polospojení).', 'SELECT * FROM KLECE k WHERE EXISTS (SELECT 1 FROM PSI p WHERE p.CisloKlece = k.CisloKlece);'],
  ['Vypiš majitele, kteří nemají žádné auto.', 'SELECT * FROM MAJITELE m WHERE NOT EXISTS (SELECT 1 FROM AUTA a WHERE a.RodcisloMajitele = m.RodcisloMajitele);'],
  ['Pomocí antispojení vypiš jména studentů, kteří zatím nedělali žádnou zkoušku.', 'SELECT DISTINCT Jmeno FROM STUDENT s WHERE NOT EXISTS (SELECT 1 FROM ZKOUSKA z WHERE z.Cind = s.Cind);'],
  ['Vypiš názvy předmětů, ze kterých někdo dostal čtyřku.', 'SELECT DISTINCT Nazev FROM PREDMET p WHERE EXISTS (SELECT 1 FROM ZKOUSKA z WHERE z.Kod = p.Kod AND z.Znamka = 4);'],
  ['Pomocí PRAVÉHO antispojení vypiš materiály, které nejsou v žádné položce objednávky.', 'SELECT * FROM material m WHERE NOT EXISTS (SELECT 1 FROM po_item p WHERE p.material_id = m.material_id);'],
  ['Vypiš společnosti, které nemají žádnou objednávku.', 'SELECT * FROM company_code c WHERE NOT EXISTS (SELECT 1 FROM purchase_order o WHERE o.company_id = c.company_id);'],
  ['Vypiš Cind studentů, kteří dělali zkoušku ze všech předmětů.', 'SELECT Cind FROM ZKOUSKA GROUP BY Cind HAVING COUNT(DISTINCT Kod) = (SELECT COUNT(*) FROM PREDMET);'],
  ['Vypiš jména studentů, kteří dělali zkoušku ze všech předmětů.', 'SELECT Jmeno FROM STUDENT WHERE Cind IN (SELECT Cind FROM ZKOUSKA GROUP BY Cind HAVING COUNT(DISTINCT Kod) = (SELECT COUNT(*) FROM PREDMET));'],
  ['Vypiš Cind studentů, kteří dělali zkoušku ze všech předmětů pedagoga číslo 1.', 'SELECT Cind FROM ZKOUSKA WHERE Kod IN (SELECT Kod FROM PREDMET WHERE Cped = 1) GROUP BY Cind HAVING COUNT(DISTINCT Kod) = (SELECT COUNT(*) FROM PREDMET WHERE Cped = 1);'],
  ['Vypiš vendor_id dodavatelů, od kterých objednaly obě společnosti 1 i 2 (dělením).', 'SELECT vendor_id FROM purchase_order WHERE company_id IN (1, 2) GROUP BY vendor_id HAVING COUNT(DISTINCT company_id) = 2;'],
  ['Vypiš čísla klecí, ve kterých není žádný německý ovčák (NO).', "SELECT CisloKlece FROM KLECE EXCEPT SELECT CisloKlece FROM PSI WHERE Rasa = 'NO';"],
  ['Vypiš Cind a Jmeno studentů, kteří nikdy nedostali čtyřku (i ti bez zkoušek).', 'SELECT Cind, Jmeno FROM STUDENT EXCEPT SELECT s.Cind, s.Jmeno FROM STUDENT s JOIN ZKOUSKA z ON s.Cind = z.Cind WHERE z.Znamka = 4;'],
  ['Vypiš material_id materiálů, které objednala společnost 1 i společnost 2.', 'SELECT pi.material_id FROM purchase_order po JOIN po_item pi ON po.po_id = pi.po_id WHERE po.company_id = 1 INTERSECT SELECT pi.material_id FROM purchase_order po JOIN po_item pi ON po.po_id = pi.po_id WHERE po.company_id = 2;'],
  ['Najdi CisloKlece nejlevnější klece bez agregace.', 'SELECT CisloKlece FROM KLECE WHERE Cena = (SELECT MIN(Cena) FROM KLECE);', 'prefix'],
  ['Vypiš jména pedagogů, jejichž žádný předmět nikdo neudělal na čtyřku.', 'SELECT Jmeno FROM PEDAGOG g WHERE NOT EXISTS (SELECT 1 FROM PREDMET p JOIN ZKOUSKA z ON p.Kod = z.Kod WHERE p.Cped = g.Cped AND z.Znamka = 4);']
];

/* ---------- sestavení ---------- */
const clone = o => ({ ...o, lessons: o.lessons.map(l => ({ ...l, items: l.items.slice() })) });
export const SECTIONS = BASE.map(clone);
for (const s of SECTIONS) {
  s.lessons = (NEW[s.id] || []).map(l => ({ ...l, items: l.items.slice() })).concat(s.lessons);
  for (const l of s.lessons) {
    if (EXTRA[l.id]) l.items = EXTRA[l.id].concat(l.items);
    l.intro = INTROS[l.id] || null;
  }
}
const ALL = SECTIONS.flatMap(s => s.lessons.flatMap(l => l.items));
export const EQ_MISSES = [];
for (const [q, eq, mode] of EQ) {
  const hits = ALL.filter(it => (mode === 'prefix' ? it.q.startsWith(q) : it.q === q) && (it.t === 'sql' || it.t === 'ra'));
  if (hits.length !== 1) EQ_MISSES.push(q);
  for (const it of hits) it.eq = eq;
}
export { DB, LEVELS };
