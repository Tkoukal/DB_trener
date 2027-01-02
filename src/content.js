/* Výuková vrstva: výklad před lekcemi, lekce od nuly, snadné úlohy navíc a SQL ↔ RA protějšky */
import { DB, SECTIONS as BASE, LEVELS } from './data.js';
import { EXAM_SECTION, EXAM_INTROS } from './exam.js';
import { HOSPITAL_SECTION, HOSPITAL_INTROS } from './moodle.js';
import { ER_LESSONS, ER_INTROS } from './prevod.js';

const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const fill = (q, a, ex, x = {}) => ({ t: 'fill', q, a, ex, ...x });
// gap: text s mezerami ⟦odpověď|alternativa⟧
const gap = (q, sol, ex, x = {}) => ({ t: 'gap', q, sol, ex, lang: 'sql', ...x });
const rgap = (q, sol, ex, x = {}) => ({ t: 'gap', q, sol, ex, lang: 'ra', ...x });
const build = (q, sol, extra, ex, x = {}) => ({ t: 'build', q, sol, extra, ex, ...x });
const rbuild = (q, sol, extra, ex, x = {}) => ({ t: 'build', q, sol, extra, ex, lang: 'ra', ...x });
const OL = ['LEKAR', 'ODDELENI'], PO = ['POKOJ', 'ODDELENI'], PA = ['PACIENT', 'POJISTOVNA'];
const HP = ['HOSPITALIZACE', 'PACIENT', 'POKOJ', 'LEKAR'], VY = ['VYSETRENI', 'PACIENT', 'LEKAR'], LP = ['LEK', 'PREDPIS', 'PACIENT', 'LEKAR'];

/* ---------- výklad: karty před lekcí ---------- */
// karta: { h, p, sql?, ra?, tb?, note? } – výsledek se spočítá živě nad daty
export const INTROS = {
  sql0: [
    { h: 'Databáze = tabulky', p: 'Data nemocnice jsou uložená v **tabulkách**: oddělení, lékaři, pacienti, pokoje, hospitalizace, vyšetření, léky a předpisy. Každý **řádek** je jeden záznam (jedno oddělení), každý **sloupec** je jedna vlastnost (název, patro, primář). Tady je celá tabulka ODDELENI:', sql: 'SELECT * FROM ODDELENI;' },
    { h: 'SELECT … FROM …', p: 'Dotaz čte data. Za `SELECT` napíšeš, **které sloupce** chceš, za `FROM` **ze které tabulky**. Hvězdička `*` znamená „všechny sloupce“. Na konec patří středník.', sql: 'SELECT NazevOdd, Patro FROM ODDELENI;', ra: 'ODDELENI[NazevOdd, Patro]', note: 'Vpravo je totéž v relační algebře – hranaté závorky vyberou sloupce.' },
    { h: 'Jak budeš cvičit', p: 'Nejdřív budeš vybírat odpovědi a doplňovat chybějící slova, pak skládat dotaz z dílků a nakonec ho psát celý. Když nevíš, klikni na **Nápověda** – dostaneš postrčení, potom kostru dotazu a teprve nakonec řešení.' }
  ],
  sql0b: [
    { h: 'WHERE vybírá řádky', p: '`WHERE` nechá jen řádky, pro které platí podmínka. Píše se za `FROM`.', sql: 'SELECT * FROM POKOJ WHERE Luzka > 2;', ra: 'POKOJ(Luzka > 2)' },
    { h: 'Text v apostrofech, čísla bez', p: "Textové hodnoty dávej do apostrofů a piš je přesně, i s diakritikou: `'Plzeň'`. Čísla píšeš bez apostrofů.", sql: "SELECT Jmeno FROM LEKAR WHERE Specializace = 'chirurg';", ra: "LEKAR(Specializace = 'chirurg')[Jmeno]" },
    { h: 'Porovnání a spojky', p: 'Porovnání: `=`, `<>` (není rovno), `<`, `>`, `<=`, `>=`. Víc podmínek spojíš `AND` (musí platit obě) nebo `OR` (stačí jedna). V relační algebře je AND `∧` a OR `∨`.', sql: "SELECT * FROM POKOJ WHERE TypPokoje = 'standard' AND Luzka >= 3;", ra: "POKOJ(TypPokoje = 'standard' ∧ Luzka >= 3)" }
  ],
  sql1: [
    { h: 'Opakování: SELECT, FROM, WHERE', p: 'Pořadí je vždy **SELECT sloupce → FROM tabulka → WHERE podmínka**. Tohle stačí na většinu jednoduchých zkouškových příkladů.', sql: 'SELECT NazevLeku, CenaLeku FROM LEK WHERE CenaLeku < 100;', ra: 'LEK(CenaLeku < 100)[NazevLeku, CenaLeku]' },
    { h: 'Jak číst popis syntaxe', p: 'V učebnicích a dokumentaci se příkaz popisuje obecně. **Hranaté závorky** `[ ]` znamenají **nepovinnou** část, svislá čára `|` znamená „nebo“. Závorky se do dotazu nepíšou.', code: 'SELECT sloupce FROM tabulka [WHERE podmínka];' },
    { h: 'SQL*Plus', p: 'SQL*Plus je textový program od Oracle, do kterého se píšou SQL příkazy. **Středník** příkaz rovnou odešle. **Prázdný řádek** jen ukončí psaní a příkaz zůstane připravený v paměti (bufferu), nespustí se.' }
  ],
  sql2: [
    { h: 'IN, BETWEEN, LIKE', p: "`IN ('a','b')` = hodnota je jedna z výčtu. `BETWEEN 10 AND 20` = mezi (včetně hranic). `LIKE 'M%'` = text začíná na M (`%` je cokoli, `_` je jeden znak).", sql: "SELECT Jmeno, Mesto FROM PACIENT WHERE Mesto IN ('Olomouc', 'Liberec');", ra: "PACIENT(Mesto = 'Olomouc' ∨ Mesto = 'Liberec')[Jmeno, Mesto]" },
    { h: 'ORDER BY a DISTINCT', p: '`ORDER BY sloupec DESC` seřadí sestupně (bez DESC vzestupně). `DISTINCT` odstraní opakující se řádky. Relační algebra duplicity odstraňuje vždy sama a neumí řadit.', sql: 'SELECT DISTINCT TypPokoje FROM POKOJ ORDER BY TypPokoje;', ra: 'POKOJ[TypPokoje]' },
    { h: 'Prázdná hodnota NULL', p: 'Pacienti, kteří ještě leží v nemocnici, nemají vyplněné datum propuštění – je tam `NULL`. Na prázdnou hodnotu se ptáš `IS NULL`, nikdy `= NULL`.', sql: 'SELECT CisloHosp, RodneCislo, Propusteni FROM HOSPITALIZACE WHERE Propusteni IS NULL;' }
  ],
  sql3: [
    { h: 'Agregační funkce shrnou celý sloupec', p: '`COUNT(*)` = počet řádků, `SUM` = součet, `AVG` = průměr, `MIN` / `MAX` = nejmenší / největší. Výsledkem je **jedno číslo**.', sql: 'SELECT COUNT(*), SUM(Luzka), AVG(CenaDen), MIN(Luzka), MAX(CenaDen) FROM POKOJ;', note: 'V čisté relační algebře agregace nejsou – proto tu chybí RA protějšek.' },
    { h: 'Kolik vs. kolik celkem', p: '„**Kolik** pokojů…“ → `COUNT`. „**Celkový** počet lůžek…“ → `SUM`. Tohle se na zkoušce plete nejčastěji. A pozor: `COUNT(sloupec)` nepočítá řádky, kde je NULL.', sql: 'SELECT COUNT(*), COUNT(KodOdd) FROM LEKAR;' }
  ],
  sql4: [
    { h: 'GROUP BY = počítej za skupiny', p: 'Když zadání říká „**za jednotlivé** typy / města / oddělení“, rozdělíš řádky do skupin pomocí `GROUP BY` a funkce se spočítá pro každou skupinu zvlášť. Sloupec, podle kterého seskupuješ, dej i do SELECT.', sql: 'SELECT TypPokoje, COUNT(*), AVG(Luzka) FROM POKOJ GROUP BY TypPokoje;' },
    { h: 'HAVING = podmínka na skupiny', p: '`WHERE` filtruje řádky **před** seskupením, `HAVING` filtruje skupiny **po** něm. Podmínka s COUNT/SUM/AVG patří vždy do HAVING.', sql: 'SELECT Specializace, COUNT(*) FROM LEKAR GROUP BY Specializace HAVING COUNT(*) > 2;' }
  ],
  sql5: [
    { h: 'Spojení dvou tabulek', p: 'Lékař má v tabulce LEKAR jen kód oddělení. Název oddělení je v tabulce ODDELENI. Tabulky spojíš přes **společný sloupec** (KodOdd). Spojovací podmínka nesmí chybět – jinak vznikne kartézský součin (každý lékař s každým oddělením).', sql: 'SELECT Jmeno, NazevOdd FROM LEKAR, ODDELENI WHERE LEKAR.KodOdd = ODDELENI.KodOdd;', ra: '{LEKAR * ODDELENI}[Jmeno, NazevOdd]' },
    { h: 'Zápis s JOIN … ON', p: 'Totéž moderně: `FROM HOSPITALIZACE JOIN POKOJ ON podmínka`. Když je sloupec v obou tabulkách, napiš před něj název tabulky: `POKOJ.CisloPokoje`.', sql: "SELECT POKOJ.CisloPokoje, Luzka FROM HOSPITALIZACE JOIN POKOJ ON HOSPITALIZACE.CisloPokoje = POKOJ.CisloPokoje WHERE Diagnoza = 'nádor';", ra: "{HOSPITALIZACE(Diagnoza = 'nádor') * POKOJ}[CisloPokoje, Luzka]" },
    { h: 'Kdy stačí Jmeno a kdy PACIENT.Jmeno', p: 'Rozhoduje jediná otázka: **je sloupec s tímhle názvem ve víc tabulkách, které mám ve FROM?** Když ne, stačí `Jmeno`. Když ano, musíš napsat, ze které tabulky ho chceš: `PACIENT.Jmeno`. Tady mají `KodPoj` obě tabulky, proto je před ním název tabulky. `Jmeno` a `NazevPoj` jsou jen v jedné, proto stojí samotné.', sql: 'SELECT Jmeno, NazevPoj FROM PACIENT JOIN POJISTOVNA ON PACIENT.KodPoj = POJISTOVNA.KodPoj;', note: 'Napsat název tabulky i tam, kde nemusí být, není chyba.' },
    { h: 'Kdy p.Jmeno: alias si zavádíš sám', p: '`p` je **alias**, krátká přezdívka tabulky. Vznikne tím, že ji napíšeš za název tabulky: `FROM PACIENT p`. Pak v celém dotazu piš `p.Jmeno`, protože `PACIENT.Jmeno` už **neplatí**. Bez aliasu ve FROM naopak neplatí `p.Jmeno`. Zadání alias nechce, je to jen kratší zápis a oba způsoby se uznají. Tady mají `Jmeno` pacient i lékař, proto `p.Jmeno` a `l.Jmeno`.', sql: 'SELECT p.Jmeno, l.Jmeno FROM PACIENT p JOIN VYSETRENI v ON p.RodneCislo = v.RodneCislo JOIN LEKAR l ON v.CisloLekare = l.CisloLekare;', note: 'Alias potřebuješ jen tehdy, když je v jednom dotazu dvakrát stejná tabulka.' },
    { h: 'Tři tabulky = dvě podmínky', p: 'Každá další tabulka potřebuje vlastní spojovací podmínku. Tady jdeš z pacienta přes předpis k léku. Kartézskému součinu, tedy spojení úplně bez podmínky, se v SQL říká `CROSS JOIN`.', sql: "SELECT p.Jmeno, l.NazevLeku FROM PACIENT p JOIN PREDPIS r ON p.RodneCislo = r.RodneCislo JOIN LEK l ON r.KodLeku = l.KodLeku WHERE p.Mesto = 'Brno';" }
  ],
  sql6: [
    { h: 'Dotaz v dotazu', p: 'Na „lékaře s **nejvyšším** platem“ potřebuješ dva kroky: vnořený dotaz zjistí maximum, vnější najde lékaře s touto hodnotou.', sql: 'SELECT Jmeno, Plat FROM LEKAR WHERE Plat = (SELECT MAX(Plat) FROM LEKAR);' },
    { h: 'IN a NOT IN', p: 'Když vnořený dotaz vrací víc hodnot, použij `IN`. `NOT IN` vybere to, co ve výsledku není. Pozor na NULL – `NOT IN` s NULL ve výsledku nevrátí nic.', sql: "SELECT Jmeno FROM PACIENT WHERE RodneCislo IN (SELECT RodneCislo FROM HOSPITALIZACE WHERE Diagnoza = 'mrtvice');", ra: "{PACIENT * HOSPITALIZACE(Diagnoza = 'mrtvice')}[Jmeno]" },
    { h: 'Past: NOT IN a NULL', p: 'Když vnořený dotaz vrátí i jednu prázdnou hodnotu, `NOT IN` nevybere **nic**. Prázdné hodnoty proto předem vyřaď pomocí `IS NOT NULL`.', sql: 'SELECT Jmeno FROM LEKAR WHERE CisloLekare NOT IN (SELECT Primar FROM ODDELENI WHERE Primar IS NOT NULL);', note: 'Lékaři, kteří nejsou primáři. Jedno oddělení primáře nemá (NULL), takže bez IS NOT NULL by výsledek byl prázdný.' },
    { h: 'EXISTS = existuje aspoň jeden řádek?', p: '`EXISTS (vnořený dotaz)` je otázka ano/ne: **vrátí vnořený dotaz aspoň jeden řádek?** Když ano, řádek z vnější tabulky zůstane. Co je ve vnořeném SELECT, je jedno, proto se tam píše `SELECT 1` nebo `SELECT *`. Příklad: pacienti, kteří mají aspoň jedno vyšetření.', sql: 'SELECT p.Jmeno FROM PACIENT p WHERE EXISTS (SELECT 1 FROM VYSETRENI v WHERE v.RodneCislo = p.RodneCislo);', ra: '{PACIENT <* VYSETRENI}[Jmeno]' },
    { h: 'Jak EXISTS číst', p: 'Databáze vezme **jednoho pacienta** a zkusí vnořený dotaz jen pro něj. Pak vezme dalšího. Zařizuje to podmínka `v.RodneCislo = p.RodneCislo`, která sahá na tabulku z vnějšího dotazu. Takovému dotazu se říká **korelovaný**. Když na tuhle podmínku zapomeneš, EXISTS bude platit pro všechny.' },
    { h: 'NOT EXISTS = neexistuje žádný', p: '`NOT EXISTS` nechá řádky, pro které vnořený dotaz **nevrátí nic**. Hodí se na slova „nikdy“, „žádný“, „bez“. Na rozdíl od `NOT IN` mu NULL nevadí. Příklad: léky, které nikdo nepředepsal.', sql: 'SELECT l.NazevLeku FROM LEK l WHERE NOT EXISTS (SELECT 1 FROM PREDPIS p WHERE p.KodLeku = l.KodLeku);', ra: '{LEK !<* PREDPIS}[NazevLeku]' },
    { h: 'Porovnání s výsledkem: >, ALL', p: 'Když vnořený dotaz vrací **jedno číslo**, můžeš použít i `>` nebo `<`. Zápis `> ALL (…)` znamená „větší než všechny hodnoty“, stejně poslouží `> (SELECT MAX(…) …)`.', sql: 'SELECT Jmeno, Plat FROM LEKAR WHERE Plat > (SELECT AVG(Plat) FROM LEKAR);' }
  ],
  sql7: [
    { h: 'Množinové operace', p: '`UNION` = sjednocení, `INTERSECT` = průnik, `MINUS` (Oracle, jinde `EXCEPT`) = rozdíl. Oba dotazy musí mít stejný počet sloupců.', sql: 'SELECT KodLeku FROM LEK MINUS SELECT KodLeku FROM PREDPIS;', ra: 'LEK[KodLeku] \\ PREDPIS[KodLeku]' },
    { h: 'Vnější spojení', p: '`LEFT JOIN` ponechá všechny řádky levé tabulky, i když k nim vpravo nic není (doplní NULL). V Oracle tečkové notaci se to píše `(+)` u tabulky, kde mohou chybět údaje.', sql: 'SELECT NazevOdd, Jmeno FROM ODDELENI LEFT JOIN LEKAR ON ODDELENI.KodOdd = LEKAR.KodOdd WHERE Patro <= 1;' },
    { h: 'UNION a UNION ALL', p: '`UNION` stejné řádky sloučí do jednoho. `UNION ALL` nechá **všechny**, i když se opakují. `INTERSECT` nechá jen řádky, které vrátily oba dotazy.', sql: "SELECT Mesto FROM PACIENT WHERE KodPoj = 111 UNION SELECT Mesto FROM PACIENT WHERE Mesto = 'Brno';" },
    { h: 'Kdo nemá protějšek: LEFT JOIN + IS NULL', p: 'LEFT JOIN doplní NULL tam, kde protějšek chybí. Když pak podmínkou `IS NULL` vybereš právě tyhle řádky, dostaneš „ty, kteří nikdy…“. Testuj sloupec, který je jinak vždy vyplněný, nejlépe primární klíč pravé tabulky. Stejný výsledek dá `NOT EXISTS`.', sql: 'SELECT NazevLeku FROM LEK LEFT JOIN PREDPIS ON LEK.KodLeku = PREDPIS.KodLeku WHERE PREDPIS.CisloPredpisu IS NULL;', ra: '{LEK !<* PREDPIS}[NazevLeku]' },
    { h: 'Oracle zápis (+)', p: 'Ve starším zápisu Oracle se spojuje ve WHERE a `(+)` se píše k tabulce, ve které mohou údaje **chybět**. Tohle je totéž co `ODDELENI LEFT JOIN LEKAR`:', code: 'SELECT NazevOdd, Jmeno\nFROM ODDELENI, LEKAR\nWHERE ODDELENI.KodOdd = LEKAR.KodOdd(+);' }
  ],
  sql8: [
    { h: 'Pohled (VIEW)', p: 'Pohled je uložený SELECT, který se tváří jako tabulka. Jednoduchý pohled je z 1 tabulky, komplexní z více.', sql: "CREATE VIEW jip AS SELECT CisloPokoje, CenaDen FROM POKOJ WHERE TypPokoje = 'JIP';\nSELECT * FROM jip;" },
    { h: 'Změny dat', p: '`INSERT INTO t VALUES (…)` přidá řádek, `UPDATE t SET sloupec = … WHERE …` změní, `DELETE FROM t WHERE …` smaže. Bez WHERE se změní/smažou **všechny** řádky!', sql: "UPDATE POKOJ SET CenaDen = CenaDen + 100 WHERE TypPokoje = 'standard';\nSELECT CisloPokoje, CenaDen FROM POKOJ;" },
    { h: 'Integrita v CREATE TABLE', p: '`PRIMARY KEY` = entitní integrita, `FOREIGN KEY … REFERENCES` = referenční, `NOT NULL`, `CHECK` a datový typ = doménová. Všechno se definuje v `CREATE TABLE`.' },
    { h: 'Pohled s vlastními názvy sloupců', p: 'Do závorky za název pohledu napíšeš, jak se mají sloupce jmenovat. Pořadí odpovídá sloupcům v SELECT.', sql: "CREATE VIEW kardiologove (jmeno_lekare, mzda) AS SELECT Jmeno, Plat FROM LEKAR WHERE Specializace = 'kardiolog';\nSELECT * FROM kardiologove;" },
    { h: 'INSERT a DELETE na příkladu', p: 'Hodnoty v `INSERT` piš ve stejném pořadí, v jakém jsou sloupce v tabulce. `DELETE` maže celé řádky, proto se za něj sloupce nepíšou.', code: "INSERT INTO POJISTOVNA VALUES (999, 'Nová pojišťovna');\nDELETE FROM PREDPIS WHERE CisloLekare = 5;" },
    { h: 'Jak se píše CREATE TABLE', p: 'U každého sloupce je **název, datový typ a omezení**. `NUMBER` je číslo, `VARCHAR2(30)` text do 30 znaků (jinde `VARCHAR`), `NOT NULL` povinný údaj a `CHECK (podmínka)` hlídá povolené hodnoty.', code: 'CREATE TABLE sestra (\n  Cislo NUMBER PRIMARY KEY,\n  Prijmeni VARCHAR2(40) NOT NULL,\n  Uvazek NUMBER CHECK (Uvazek BETWEEN 1 AND 40),\n  CisloPokoje VARCHAR2(10),\n  FOREIGN KEY (CisloPokoje) REFERENCES pokoj (CisloPokoje)\n);', note: 'Poslední řádek je cizí klíč: FOREIGN KEY (můj sloupec) REFERENCES cizí tabulka (její sloupec).' }
  ],
  sql9: [
    { h: 'Role a práva', p: 'Roli vytvoříš `CREATE ROLE`, právo dáš `GRANT co ON tabulka TO komu`, odebereš `REVOKE co ON tabulka FROM komu`. Roli pak přidělíš uživatelům: `GRANT role TO uživatel`.', code: 'CREATE ROLE sestra;\nGRANT SELECT, UPDATE ON pacient TO sestra;\nGRANT sestra TO novakova, dvorakova;' },
    { h: 'Transakce a triggery', p: '`COMMIT` potvrdí změny, `ROLLBACK` je odvolá, `SAVEPOINT` vytvoří bod návratu. **Trigger** je kód na serveru, který se spustí sám při INSERT, UPDATE nebo DELETE.' },
    { h: 'Všechna práva a odebrání', p: '`ALL` znamená všechna práva najednou. Při přidělování píšeš `TO`, při odebírání `FROM`. `ON tabulka` nesmí chybět ani v jednom.', code: 'GRANT ALL ON lek TO lekarnik;\nREVOKE DELETE ON lek FROM lekarnik;' },
    { h: 'Transakce na příkladu', p: 'Změny platí natrvalo až po `COMMIT`. Do té doby je `ROLLBACK` vrátí zpátky, ale jen tomu, kdo je udělal. Při havárii provede databáze ROLLBACK sama.', code: "UPDATE lek SET CenaLeku = 0;\nROLLBACK;                -- ceny jsou zpátky\n\nSAVEPOINT pred_mazanim;\nDELETE FROM predpis;\nROLLBACK TO pred_mazanim; -- vrátí jen mazání\nCOMMIT;" },
    { h: 'Jak se píše trigger', p: 'Kostra ze skript: `CREATE TRIGGER` jméno, `ON` tabulka, `FOR` událost (INSERT, UPDATE nebo DELETE) a za `AS` příkaz, který se má sám provést.', code: 'CREATE TRIGGER zdrazeni\nON vysetreni\nFOR DELETE\nAS UPDATE lek SET CenaLeku = CenaLeku + 1;' }
  ],
  ra0: [
    { h: 'Relační algebra = výrazy nad tabulkami', p: 'Místo příkazů píšeš výraz. Tabulce se tu říká **relace**. Nejdůležitější jsou dvě operace: **projekce** `R[sloupce]` vybírá sloupce a **selekce** `R(podmínka)` vybírá řádky.', sql: 'SELECT DISTINCT CisloPokoje, Luzka FROM POKOJ;', ra: 'POKOJ[CisloPokoje, Luzka]' },
    { h: 'Selekce = WHERE', p: 'Kulaté závorky za relací obsahují podmínku – stejně jako WHERE.', sql: 'SELECT * FROM POKOJ WHERE Luzka > 2;', ra: 'POKOJ(Luzka > 2)' },
    { h: 'Řetězení zleva doprava', p: 'Nejdřív vyber řádky, pak sloupce: `POKOJ(Luzka > 2)[CisloPokoje]`. Výsledek nikdy neobsahuje stejné řádky dvakrát.', sql: 'SELECT DISTINCT CisloPokoje FROM POKOJ WHERE Luzka > 2;', ra: 'POKOJ(Luzka > 2)[CisloPokoje]' }
  ],
  ra1: [
    { h: 'Závorky v notaci z kuchařky', p: '`( )` selekce, `[ ]` projekce, `{ }` obalí složitější výraz. Text v apostrofech, AND = `∧`, OR = `∨` (můžeš psát i slovy AND/OR).', sql: "SELECT DISTINCT Jmeno, Plat FROM LEKAR WHERE Specializace = 'kardiolog';", ra: "LEKAR(Specializace = 'kardiolog')[Jmeno, Plat]" },
    { h: 'Negace ¬', p: '`¬` (nebo slovem NOT) podmínku otočí: platí pro řádky, které ji **nesplňují**. U jednoduchého porovnání stačí `<>`.', ra: "POKOJ(¬(TypPokoje = 'standard'))[CisloPokoje, TypPokoje]" }
  ],
  ra2: [
    { h: 'Přirozené spojení *', p: '`R * S` spojí řádky, které mají stejnou hodnotu ve **všech stejně pojmenovaných** sloupcích. Proto se často nejdřív projektuje, aby se nespojovalo přes nechtěný sloupec (PACIENT i LEKAR mají sloupec Jmeno!).', sql: 'SELECT DISTINCT Jmeno, NazevOdd FROM LEKAR NATURAL JOIN ODDELENI;', ra: '{LEKAR * ODDELENI}[Jmeno, NazevOdd]' },
    { h: 'Obecné spojení R[a = b]S', p: 'Když chceš spojit přes konkrétní podmínku (třeba sloupce se jmenují různě), napiš ji do hranatých závorek mezi relace.', sql: 'SELECT DISTINCT NazevOdd, Jmeno FROM ODDELENI JOIN LEKAR ON ODDELENI.Primar = LEKAR.CisloLekare;', ra: '{ODDELENI[Primar = CisloLekare]LEKAR}[NazevOdd, Jmeno]' }
  ],
  ra3: [
    { h: 'Množinové operace', p: '`∪` sjednocení, `∩` průnik, `\\` rozdíl. Obě strany musí mít stejný počet sloupců – proto se před nimi projektuje. `×` je kartézský součin (každý s každým).', sql: 'SELECT CisloPokoje FROM POKOJ EXCEPT SELECT CisloPokoje FROM HOSPITALIZACE;', ra: 'POKOJ[CisloPokoje] \\ HOSPITALIZACE[CisloPokoje]' }
  ],
  ra4: [
    { h: 'Polospojení a antispojení', p: '`R <* S` = řádky R, které **mají** protějšek v S. `R !<* S` = řádky R, které **nemají** protějšek v S („nikdy“, „žádný“). Výsledek má jen sloupce R.', sql: 'SELECT * FROM LEK l WHERE NOT EXISTS (SELECT 1 FROM PREDPIS p WHERE p.KodLeku = l.KodLeku);', ra: 'LEK !<* PREDPIS' },
    { h: 'Totéž zprava', p: '`R *> S` a `R !*> S` fungují stejně, jen vrací řádky **pravé** relace. `PREDPIS !*> LEK` jsou tedy léky, které nejsou na žádném předpisu.', ra: 'PREDPIS !*> LEK' }
  ],
  ra5: [
    { h: 'Dělení ÷ = „pro všechny“', p: '`R ÷ S` vrátí hodnoty, které jsou v R spárované se **všemi** řádky S. Např. pacienti, kteří absolvovali všechny typy vyšetření.', sql: 'SELECT RodneCislo FROM VYSETRENI GROUP BY RodneCislo HAVING COUNT(DISTINCT TypVys) = (SELECT COUNT(DISTINCT TypVys) FROM VYSETRENI);', ra: 'VYSETRENI[RodneCislo, TypVys] ÷ VYSETRENI[TypVys]' },
    { h: 'Přejmenování ⟨a → b⟩', p: 'Když potřebuješ porovnat relaci **samu se sebou**, musí mít kopie jiné názvy sloupců. `R⟨a → b⟩` přejmenuje sloupec a na b. Tady ke každému lékaři hledáš někoho s vyšším platem:', ra: '{LEKAR[Jmeno, Plat] [Plat < P2] LEKAR⟨Jmeno → J2, Plat → P2⟩[J2, P2]}[Jmeno]', note: 'Vyjdou všichni, kdo nemají nejvyšší plat. Když je odečteš od všech lékařů, zbude ten s maximem.' }
  ],
  ra6: [
    { h: 'Překladový slovník', p: '`WHERE` → `( )`, sloupce v SELECT → `[ ]`, `JOIN` → `*`, `UNION` → `∪`, `INTERSECT` → `∩`, `EXCEPT/MINUS` → `\\`, `NOT EXISTS` → `!<*`, `CROSS JOIN` → `×`.', sql: "SELECT DISTINCT NazevLeku FROM LEK WHERE CenaLeku > 500;", ra: 'LEK(CenaLeku > 500)[NazevLeku]' }
  ],
  teo0: [
    { h: 'Klíče', p: '**Primární klíč** jednoznačně určí řádek (KodOdd v ODDELENI). **Cizí klíč** je sloupec, který odkazuje na primární klíč jiné tabulky (KodOdd v LEKAR ukazuje na oddělení, kde lékař pracuje).', tb: OL },
    { h: 'Proč víc tabulek', p: 'Kdyby u každého lékaře byl i název a patro oddělení, opakovaly by se tyto údaje u všech lékařů téhož oddělení (**redundance**). Při přestěhování oddělení bys musel přepsat víc řádků. Proto se data dělí do tabulek – tomu se říká **normalizace**.' }
  ],
  teo1: [
    { h: 'Jak normalizovat univerzální relaci', p: '1) Najdi skupiny atributů, které popisují **jinou věc** (oddělení, pojišťovnu, lék). 2) Dej je do vlastní tabulky s jejím klíčem. 3) Klíč nové tabulky nech i v původní jako **cizí klíč**. Cizí klíč patří na stranu „N“ – lékař odkazuje na oddělení, ne naopak.' },
    { h: 'Normální formy krátce', p: '**1NF** atomické hodnoty. **2NF** vše závisí na celém klíči. **3NF** žádné tranzitivní závislosti (neklíčový atribut nezávisí na jiném neklíčovém).' }
  ],
  teo2: [
    { h: 'Modelování', p: '**Zdola nahoru**: z univerzální relace U, do 25 atributů. **Shora dolů**: od popisu entit, pro velké domény. E-R diagram: obdélník = entita, kosočtverec = vztah, puntíky = atributy. 1:1 → 1 tabulka, 1:N → min. 2, M:N → min. 3.' },
    { h: 'Tři úrovně databáze', p: '**Externí** (uživatelská) = co vidí jednotliví uživatelé, tedy subschéma nebo pohled. **Konceptuální** = celé schéma, které spravuje správce databáze. **Interní** (fyzická) = jak jsou data uložená na disku. V E-R diagramu značí přerušovaná spojnice **nepovinný** vztah.' }
  ],
  teo3: [
    { h: 'Teorie ke zkoušce', p: 'Tyto otázky se na písemce opakují téměř doslova. Odpovědi stačí krátké a přesné – podívej se i do **Taháku** na hlavní stránce.' },
    { h: 'Příkazy SQL*Plus', p: '`LIST` vypíše obsah bufferu (poslední příkaz), `RUN` ho vypíše a spustí, `INPUT` přidá řádky, `DEL` smaže řádek. `BREAK ON sloupec SKIP n` ve výpisu neopakuje stejné hodnoty a mezi skupiny vloží n prázdných řádků.', code: 'BREAK ON Specializace SKIP 2\nSELECT Specializace, Jmeno FROM lekar ORDER BY Specializace;' },
    { h: 'Skupiny SQL příkazů', p: '**DDL** definuje strukturu: CREATE, ALTER, DROP. **DML** pracuje s daty: SELECT, INSERT, UPDATE, DELETE. **DCL** řídí práva: GRANT, REVOKE. **TCL** řídí transakce: COMMIT, ROLLBACK, SAVEPOINT.' },
    { h: 'Coddova pravidla a integrita', p: '**Pravidlo přístupu**: každý údaj najdeš přes název tabulky, sloupce a hodnotu primárního klíče. **Relační katalog**: informace o struktuře databáze jsou také v tabulkách. **Integritní omezení** hlídají správnost dat. Podrobně je to na stránce **Teorie k ústní**.' }
  ]
};

/* ---------- nové lekce od nuly ---------- */
const NEW = {
  sql: [
    { id: 'sql0', name: 'SQL úplně od nuly', items: [
      mc('Jak jsou uložená data v relační databázi?', ['V tabulkách – řádky a sloupce', 'V textových dokumentech', 'Ve složkách a souborech', 'V obrázcích'], 0, 'Tabulka = relace. Řádek = záznam, sloupec = vlastnost.'),
      mc('Kolik řádků (záznamů) má tabulka ODDELENI?', ['9', '4', '18', '5'], 0, 'Otevři si tabulku nad otázkou – každé oddělení je jeden řádek.', { tb: ['ODDELENI'] }),
      mc('Co je v tabulce ODDELENI sloupec?', ['Patro', 'CHIR', 'Chirurgie', '2'], 0, 'Sloupce jsou názvy vlastností: KodOdd, NazevOdd, Patro, Primar. CHIR nebo Chirurgie jsou hodnoty.', { tb: ['ODDELENI'] }),
      mc('Co dělá příkaz SELECT?', ['Čte (vybírá) data z tabulky', 'Maže tabulku', 'Vytváří novou tabulku', 'Mění hodnoty'], 0, 'SELECT = „vyber“. Data se jím nemění.'),
      fill('Každý dotaz na čtení dat začíná slovem ____.', ['select'], 'SELECT … FROM …'),
      mc('Co se píše za slovo FROM?', ['Název tabulky', 'Názvy sloupců', 'Podmínka', 'Číslo řádku'], 0, 'FROM = „z tabulky“.'),
      gap('Doplň, aby dotaz vypsal všechny sloupce tabulky ODDELENI.', 'SELECT ⟦*⟧ FROM ODDELENI;', 'Hvězdička = všechny sloupce.', { tb: ['ODDELENI'] }),
      gap('Doplň chybějící klíčová slova.', '⟦SELECT⟧ Jmeno ⟦FROM⟧ LEKAR;', 'SELECT sloupce FROM tabulka.', { tb: OL }),
      gap('Doplň tabulku, aby dotaz vypsal jména pacientů.', 'SELECT Jmeno FROM ⟦PACIENT⟧;', 'Jména pacientů jsou v tabulce PACIENT.', { tb: PA }),
      build('Poskládej dotaz, který vypíše celou tabulku LEKAR.', 'SELECT * FROM LEKAR', ['ODDELENI', 'WHERE'], 'SELECT * FROM LEKAR;', { tb: OL }),
      build('Poskládej dotaz, který vypíše jméno a specializaci všech lékařů.', 'SELECT Jmeno , Specializace FROM LEKAR', ['ODDELENI', 'Plat', '*'], 'Sloupce odděluješ čárkou.', { tb: OL }),
      mc('Co vypíše SELECT NazevOdd FROM ODDELENI; ?', ['Název každého oddělení (9 řádků, jeden sloupec)', 'Jen první oddělení', 'Všechny sloupce', 'Počet oddělení'], 0, 'Bez WHERE dostaneš všechny řádky; vybral jsi jeden sloupec.', { tb: ['ODDELENI'], code: 'SELECT NazevOdd FROM ODDELENI;' }),
      mc('K čemu je na konci dotazu středník ; ?', ['Ukončuje příkaz', 'Znamená „všechno“', 'Odděluje sloupce', 'Je to komentář'], 0, 'Středník příkaz ukončí a odešle.')
    ] },
    { id: 'sql0b', name: 'Podmínka WHERE krok za krokem', items: [
      mc('K čemu slouží WHERE?', ['Vybere jen řádky, které splňují podmínku', 'Vybere sloupce', 'Seřadí výsledek', 'Spojí tabulky'], 0, 'SELECT = sloupce, WHERE = řádky.'),
      gap('Doplň slovo, které zavede podmínku.', 'SELECT * FROM POKOJ ⟦WHERE⟧ Luzka > 2;', 'WHERE se píše za FROM.', { tb: ['POKOJ'] }),
      gap('Doplň podmínku: lékaři se specializací chirurg. (Text patří do apostrofů.)', "SELECT * FROM LEKAR WHERE Specializace = ⟦'chirurg'⟧;", "Textové hodnoty v apostrofech: 'chirurg'.", { tb: OL }),
      gap('Doplň sloupec, podle kterého filtruješ pacienty z Brna.', "SELECT Jmeno FROM PACIENT WHERE ⟦Mesto⟧ = 'Brno';", 'Bydliště pacienta je ve sloupci Mesto.', { tb: PA }),
      gap('Doplň znaménko: léky levnější než 100 Kč.', 'SELECT NazevLeku FROM LEK WHERE CenaLeku ⟦<⟧ 100;', 'Levnější = menší cena → <.', { tb: ['LEK'] }),
      mc('Kterou podmínkou vybereš pokoje s ALESPOŇ 3 lůžky?', ['Luzka >= 3', 'Luzka > 3', 'Luzka = 3', 'Luzka <= 3'], 0, '„Alespoň“ zahrnuje i 3 → >=.'),
      mc("Proč je 'chirurg' v apostrofech, ale 3 ne?", ['chirurg je text, 3 je číslo', 'Apostrofy jsou jen pro krátká slova', 'Je to jedno', 'Čísla musí být v uvozovkách'], 0, 'Text → apostrofy, číslo → bez apostrofů.'),
      mc("Kolik řádků vrátí SELECT * FROM POKOJ WHERE TypPokoje = 'JIP'; ?", ['2', '20', '1', '0'], 0, 'Pokoje JIP jsou C204 a K401.', { tb: ['POKOJ'], code: "SELECT * FROM POKOJ WHERE TypPokoje = 'JIP';" }),
      build('Poskládej dotaz: jména lékařů se specializací chirurg.', "SELECT Jmeno FROM LEKAR WHERE Specializace = 'chirurg'", ['ODDELENI', '>', 'Plat'], 'SELECT → FROM → WHERE.', { tb: OL }),
      build('Poskládej dotaz: pokoje s více než 2 lůžky.', 'SELECT * FROM POKOJ WHERE Luzka > 2', ['<', 'LEKAR', 'Jmeno'], 'Více než → >.', { tb: ['POKOJ'] }),
      mc('Co znamená podmínka A AND B?', ['Musí platit obě', 'Stačí jedna z nich', 'Neplatí ani jedna', 'Platí jen A'], 0, 'AND = a zároveň. OR = nebo.'),
      gap('Doplň spojku: standardní pokoje, které mají zároveň aspoň 3 lůžka.', "SELECT * FROM POKOJ WHERE TypPokoje = 'standard' ⟦AND⟧ Luzka >= 3;", 'Obě podmínky musí platit → AND.', { tb: ['POKOJ'] })
    ] }
  ],
  ra: [
    { id: 'ra0', name: 'Relační algebra od nuly', items: [
      mc('Čemu se v relační algebře říká relace?', ['Tabulce', 'Spojovací podmínce', 'Jednomu řádku', 'Sloupci'], 0, 'Relace = tabulka (množina řádků).'),
      mc('Co dělá projekce R[a, b]?', ['Vybere sloupce a, b', 'Vybere řádky', 'Spojí dvě tabulky', 'Seřadí řádky'], 0, 'Hranaté závorky = sloupce (jako SELECT a, b).'),
      mc('Co dělá selekce R(podmínka)?', ['Vybere řádky splňující podmínku', 'Vybere sloupce', 'Smaže řádky z tabulky', 'Přejmenuje relaci'], 0, 'Kulaté závorky = řádky (jako WHERE).'),
      mc('Kolik řádků vrátí POKOJ[TypPokoje]?', ['3 – duplicitní typy se odstraní', '20', '1', '4'], 0, 'Typy jsou standard, nadstandard a JIP. RA nikdy nevrací stejný řádek dvakrát.', { tb: ['POKOJ'], code: 'POKOJ[TypPokoje]' }),
      rgap('Doplň název sloupce: jména všech lékařů.', 'LEKAR[⟦Jmeno⟧]', 'Projekce na sloupec Jmeno.', { tb: OL }),
      rgap('Doplň relaci: pokoje JIP.', "⟦POKOJ⟧(TypPokoje = 'JIP')", 'Typ pokoje je v relaci POKOJ.', { tb: ['POKOJ'] }),
      rgap('Doplň: jména chirurgů.', "LEKAR(Specializace = 'chirurg')[⟦Jmeno⟧]", 'Nejdřív selekce, pak projekce.', { tb: OL }),
      rgap('Doplň znaménko: pokoje s více než 2 lůžky.', 'POKOJ(Luzka ⟦>⟧ 2)', 'Více než → >.', { tb: ['POKOJ'] }),
      rbuild('Poskládej výraz: čísla pokojů s více než 2 lůžky.', 'POKOJ ( Luzka > 2 ) [ CisloPokoje ]', ['LEKAR', '<', '*'], 'Selekce ( ) a pak projekce [ ].', { tb: ['POKOJ'] }),
      rbuild('Poskládej výraz: jméno a specializace všech lékařů.', 'LEKAR [ Jmeno , Specializace ]', ['ODDELENI', '(', ')'], 'Projekce na dva sloupce.', { tb: OL }),
      mc('Který RA výraz odpovídá SELECT DISTINCT Jmeno FROM LEKAR; ?', ['LEKAR[Jmeno]', 'LEKAR(Jmeno)', 'Jmeno[LEKAR]', 'LEKAR * Jmeno'], 0, 'Výběr sloupců → projekce [ ].'),
      mc("Kolik řádků vrátí LEKAR(Specializace = 'chirurg')?", ['3', '18', '1', '0'], 0, 'Novák, Dvořáková a Černý.', { tb: OL, code: "LEKAR(Specializace = 'chirurg')" })
    ] }
  ],
  teo: [
    { id: 'teo0', name: 'Základní pojmy', items: [
      mc('Co je primární klíč?', ['Sloupec, který jednoznačně určí každý řádek', 'První sloupec tabulky', 'Heslo k databázi', 'Nejdůležitější tabulka'], 0, 'Hodnota primárního klíče se nesmí opakovat.'),
      mc('Který sloupec je primární klíč tabulky ODDELENI?', ['KodOdd', 'NazevOdd', 'Patro', 'Primar'], 0, 'Kód oddělení je u každého oddělení jiný.', { tb: ['ODDELENI'] }),
      mc('Co je cizí klíč?', ['Sloupec odkazující na primární klíč jiné tabulky', 'Klíč z jiné databáze', 'Druhý primární klíč', 'Zašifrovaný sloupec'], 0, 'Např. LEKAR.KodOdd odkazuje na ODDELENI.KodOdd.'),
      mc('Který sloupec v tabulce LEKAR je cizí klíč?', ['KodOdd', 'CisloLekare', 'Jmeno', 'Plat'], 0, 'Odkazuje na oddělení, kde lékař pracuje.', { tb: OL }),
      fill('Sloupec, který jednoznačně identifikuje řádek, se nazývá primární ____.', ['klic'], 'Primární klíč (PRIMARY KEY).'),
      mc('Co je redundance dat?', ['Stejný údaj je uložený zbytečně víckrát', 'Chybějící data', 'Šifrování dat', 'Záloha databáze'], 0, 'Redundance komplikuje aktualizaci a vyhledávání.'),
      mc('Proč jsou údaje o odděleních ve zvláštní tabulce, a ne u každého lékaře?', ['Aby se název a patro oddělení neopakovaly u každého lékaře', 'Protože tabulka může mít max. 5 sloupců', 'Kvůli rychlosti internetu', 'Nemá to důvod'], 0, 'To je podstata normalizace.'),
      mc('Jakou kardinalitu má vztah oddělení – lékaři (na jednom oddělení pracuje víc lékařů)?', ['1:N', '1:1', 'M:N', '0:0'], 0, 'Jedno oddělení, více lékařů.'),
      mc('Jakou kardinalitu má vztah pacient – lék?', ['M:N', '1:1', '1:N', 'Žádnou'], 0, 'Pacient bere víc léků a stejný lék bere víc pacientů → potřebuješ vazební tabulku (PREDPIS).'),
      mc('Co je SŘBD?', ['Systém řízení báze dat (software, který spravuje databázi)', 'Druh tabulky', 'Jazyk pro dotazy', 'Typ klíče'], 0, 'DBS = DB + SŘBD.')
    ] }
  ]
};

/* ---------- snadné úlohy navíc do existujících lekcí ---------- */
const EXTRA = {
  sql2: [
    gap('Doplň operátor pro výčet hodnot.', "SELECT Jmeno FROM PACIENT WHERE Mesto ⟦IN⟧ ('Praha', 'Brno');", 'IN = „je jedna z“.', { tb: PA }),
    gap('Doplň: seřaď od nejvyššího platu.', 'SELECT Jmeno, Plat FROM LEKAR ORDER BY Plat ⟦DESC⟧;', 'DESC = sestupně.', { tb: OL }),
    gap('Doplň: pacienti, jejichž jméno začíná na M.', "SELECT * FROM PACIENT WHERE Jmeno ⟦LIKE⟧ 'M%';", 'LIKE s % = cokoli.', { tb: PA }),
    gap('Doplň: hospitalizace pacientů, kteří ještě leží v nemocnici.', 'SELECT * FROM HOSPITALIZACE WHERE Propusteni ⟦IS NULL⟧;', 'Na NULL se ptáš IS NULL.', { tb: HP })
  ],
  sql3: [
    gap('Doplň funkci: počet pacientů.', 'SELECT ⟦COUNT⟧(*) FROM PACIENT;', 'Počet → COUNT.', { tb: PA }),
    gap('Doplň funkci: průměrný plat lékaře.', 'SELECT ⟦AVG⟧(Plat) FROM LEKAR;', 'Průměr → AVG.', { tb: OL }),
    mc('Kterou funkcí zjistíš nejvyšší cenu?', ['MAX', 'MIN', 'SUM', 'TOP'], 0, 'MAX = největší hodnota.')
  ],
  sql4: [
    gap('Doplň: počet pokojů za jednotlivé typy.', 'SELECT TypPokoje, COUNT(*) FROM POKOJ ⟦GROUP BY⟧ TypPokoje;', '„Za jednotlivé“ → GROUP BY.', { tb: PO }),
    gap('Doplň: jen specializace s více než jedním lékařem.', 'SELECT Specializace FROM LEKAR GROUP BY Specializace ⟦HAVING⟧ COUNT(*) > 1;', 'Podmínka na skupinu → HAVING.', { tb: OL }),
    build('Poskládej: počet lékařů každé specializace.', 'SELECT Specializace , COUNT(*) FROM LEKAR GROUP BY Specializace', ['WHERE', 'SUM(Plat)', 'ORDER BY'], 'Sloupec ze SELECT patří i do GROUP BY.', { tb: OL })
  ],
  sql5: [
    gap('Doplň spojovací podmínku.', 'SELECT Jmeno, NazevOdd FROM LEKAR, ODDELENI WHERE LEKAR.KodOdd = ⟦ODDELENI.KodOdd⟧;', 'Spojuješ přes společný sloupec KodOdd.', { tb: OL }),
    gap('Doplň klíčová slova spojení.', 'SELECT Jmeno, NazevPoj FROM PACIENT ⟦JOIN⟧ POJISTOVNA ⟦ON⟧ PACIENT.KodPoj = POJISTOVNA.KodPoj;', 'JOIN … ON podmínka.', { tb: PA }),
    mc('Přes který sloupec spojíš tabulky PACIENT a POJISTOVNA?', ['KodPoj', 'RodneCislo', 'NazevPoj', 'Mesto'], 0, 'Je v obou tabulkách: v POJISTOVNA jako primární klíč, v PACIENT jako cizí klíč.', { tb: PA })
  ],
  sql6: [
    gap('Doplň vnořený dotaz: pokoje s nejmenším počtem lůžek.', 'SELECT CisloPokoje FROM POKOJ WHERE Luzka = (SELECT ⟦MIN⟧(Luzka) FROM ⟦POKOJ⟧);', 'Vnořený dotaz zjistí minimum.', { tb: PO }),
    build('Poskládej: jméno lékaře s nejvyšším platem.', 'SELECT Jmeno FROM LEKAR WHERE Plat = ( SELECT MAX(Plat) FROM LEKAR )', ['MIN(Plat)', 'GROUP BY'], 'Nejvyšší → MAX ve vnořeném dotazu.', { tb: OL })
  ],
  sql7: [
    gap('Doplň Oracle operátor rozdílu.', 'SELECT CisloPokoje FROM POKOJ ⟦MINUS|EXCEPT⟧ SELECT CisloPokoje FROM HOSPITALIZACE;', 'Oracle MINUS = standard EXCEPT.', { tb: HP }),
    gap('Doplň druh spojení, který ponechá i oddělení bez lékařů.', 'SELECT NazevOdd, Jmeno FROM ODDELENI ⟦LEFT JOIN|LEFT OUTER JOIN⟧ LEKAR ON ODDELENI.KodOdd = LEKAR.KodOdd;', 'LEFT JOIN ponechá všechny řádky levé tabulky.', { tb: OL })
  ],
  sql8: [
    gap('Doplň: vytvoř pohled.', "CREATE ⟦VIEW⟧ jip AS SELECT * FROM POKOJ WHERE TypPokoje = 'JIP';", 'CREATE VIEW jméno AS SELECT …', { tb: PO }),
    gap('Doplň: nastav lékaři číslo 6 plat 60000.', 'UPDATE LEKAR ⟦SET⟧ Plat = 60000 ⟦WHERE⟧ CisloLekare = 6;', 'UPDATE … SET … WHERE …', { tb: OL })
  ],
  sql9: [
    gap('Doplň: vytvoř roli sestra.', 'CREATE ⟦ROLE⟧ sestra;', 'CREATE ROLE jméno.'),
    gap('Doplň: dej uživateli novak právo číst PACIENT.', '⟦GRANT⟧ SELECT ⟦ON⟧ PACIENT ⟦TO⟧ novak;', 'GRANT právo ON tabulka TO komu.')
  ],
  ra1: [
    rgap('Doplň závorky selekce.', "POKOJ⟦(⟧TypPokoje = 'JIP'⟦)⟧", 'Selekce = kulaté závorky.', { tb: PO }),
    rgap('Doplň logickou spojku AND.', "POKOJ(TypPokoje = 'standard' ⟦∧|AND⟧ Luzka >= 3)", '∧ nebo AND.', { tb: PO })
  ],
  ra2: [
    rgap('Doplň operátor přirozeného spojení.', 'LEKAR ⟦*⟧ ODDELENI', '* spojí přes stejnojmenný sloupec KodOdd.', { tb: OL }),
    rgap('Doplň projekci na jméno lékaře.', '{LEKAR * ODDELENI}[⟦Jmeno⟧, NazevOdd]', 'Po spojení vyber sloupce.', { tb: OL }),
    rbuild('Poskládej: jména lékařů a názvy jejich oddělení.', '{ LEKAR * ODDELENI } [ Jmeno , NazevOdd ]', ['×', '(', ')'], 'Spojení obalíš { } a projektuješ.', { tb: OL })
  ],
  ra3: [
    rgap('Doplň operátor sjednocení.', 'LEKAR[Jmeno] ⟦∪|union⟧ PACIENT[Jmeno]', '∪ (nebo slovem UNION).', { tb: ['LEKAR', 'PACIENT'] }),
    rgap('Doplň operátor rozdílu: nepoužité pokoje.', 'POKOJ[CisloPokoje] ⟦\\|minus|except⟧ HOSPITALIZACE[CisloPokoje]', '\\ = rozdíl.', { tb: HP })
  ],
  ra4: [
    rgap('Doplň operátor antispojení: nikdy nepředepsané léky.', 'LEK ⟦!<*⟧ PREDPIS', '!<* = řádky vlevo bez protějšku vpravo.', { tb: LP }),
    rgap('Doplň operátor polospojení: použité pokoje.', 'POKOJ ⟦<*⟧ HOSPITALIZACE', '<* = řádky vlevo, které protějšek mají.', { tb: HP })
  ],
  ra5: [
    rgap('Doplň operátor dělení.', 'VYSETRENI[RodneCislo, TypVys] ⟦÷|/|divide⟧ VYSETRENI[TypVys]', '÷ = „se všemi“.', { tb: VY })
  ]
};

/* ---------- SQL ↔ RA protějšky ---------- */
// Dvojice jsou zapsané přímo u úloh v data.js (vlastnost eq). Sem lze doplnit další podle přesného textu otázky.
const EQ = [];

/* ---------- sestavení ---------- */
const clone = o => ({ ...o, lessons: o.lessons.map(l => ({ ...l, items: l.items.slice() })) });
export const SECTIONS = BASE.concat([EXAM_SECTION, HOSPITAL_SECTION]).map(clone);
Object.assign(INTROS, EXAM_INTROS, HOSPITAL_INTROS, ER_INTROS);
const teo = SECTIONS.find(s => s.id === 'teo').lessons;
teo.splice(teo.findIndex(l => l.id === 'teo2') + 1, 0, ...ER_LESSONS.map(l => ({ ...l, items: l.items.slice() })));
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
