/* Data a obsah lekcí */
const T = (cols, rows) => ({ cols, rows });
const DB = {
  PSI: T(['CisloPsa', 'Jmeno', 'Rasa', 'CisloKlece', 'DenNaskladneni'], [
    ['P111', 'Rex', 'NO', 'K11', '2020-03-29'],
    ['P112', 'Azor', 'vořech', 'K12', '2021-10-07'],
    ['P114', 'Alík', 'NO', 'K12', '2020-12-12'],
    ['P115', 'Bety', 'labrador', 'K13', '2022-01-15'],
    ['P116', 'Max', 'bígl', 'K15', '2021-06-02'],
    ['P117', 'Ben', 'labrador', 'K15', '2023-02-20'],
    ['P118', 'Čert', 'NO', 'K11', '2019-11-05'],
    ['P119', 'Lord', 'dobrman', null, '2024-01-10']]),
  KLECE: T(['CisloKlece', 'Cena', 'TypKlece', 'Kapacita'], [
    ['K11', 15000, 'otevřená', 5], ['K12', 23000, 'zastřešená', 7], ['K13', 12500, 'zastřešená', 8],
    ['K14', 9000, 'otevřená', 3], ['K15', 31000, 'vytápěná', 10], ['K16', 18000, 'vytápěná', 6]]),
  AUTA: T(['SPZ', 'TypVozidla', 'Cena', 'RokVyroby', 'RodcisloMajitele'], [
    ['1A1 1111', 'osobní', 450000, 2018, '8001011234'], ['2B2 2222', 'nákladní', 1200000, 2015, '7505152345'],
    ['3C3 3333', 'osobní', 320000, 2012, '9002203456'], ['4D4 4444', 'dodávka', 680000, 2020, '8001011234'],
    ['5E5 5555', 'osobní', 890000, 2022, '8507074567'], ['6F6 6666', 'motocykl', 210000, 2019, '6812125678'],
    ['7G7 7777', 'osobní', 150000, 2008, '7505152345'], ['8H8 8888', 'nákladní', 2100000, 2021, '9002203456']]),
  MAJITELE: T(['RodcisloMajitele', 'JmenoMajitele', 'Bydliste', 'DatumNar'], [
    ['8001011234', 'Jan Novák', 'Praha 1', '1980-01-01'], ['7505152345', 'Eva Dvořáková', 'Brno', '1975-05-15'],
    ['9002203456', 'Petr Svoboda', 'Praha 1', '1990-02-20'], ['8507074567', 'Jana Černá', 'Praha 5', '1985-07-07'],
    ['6812125678', 'Karel Procházka', 'Plzeň', '1968-12-12'], ['9511116789', 'Tomáš Kučera', 'Praha 1', '1995-11-11']]),
  KNIHA: T(['EvcKnihy', 'Autor', 'Nazev', 'Cena', 'Nakladatelstvi', 'RokVyd'], [
    ['A111', 'Jirásek', 'U nás', 120, 'Vyšehrad', 1999], ['A112', 'Jirásek', 'Psohlavci', 150, 'Albatros', 2005],
    ['A113', 'Foglar', 'Rychlé šípy', 320, 'Mladá fronta', 2010], ['A114', 'Čtvrtek', 'Rumcajs', 225, 'Albatros', 2012],
    ['A115', 'Říha', 'Honzíkova cesta', 186, 'Albatros', 2001], ['A116', 'Čapek', 'Válka s mloky', 249, 'Vyšehrad', 2015],
    ['A117', 'Hrabal', 'Ostře sledované vlaky', 279, 'Mladá fronta', 2014], ['A118', 'Novák', 'SQL pro začátečníky', 499, 'GRADA', 2020],
    ['A119', 'Kraus', 'Databáze v praxi', 549, 'GRADA', 2022], ['A120', 'Čapek', 'Krakatit', 210, 'Vyšehrad', 2018]]),
  STUDENT: T(['Cind', 'Jmeno', 'DatNar', 'Stip', 'Obor'], [
    ['111/99', 'Jan Malý', '2002-04-12', 2000, 'INF'], ['112/99', 'Jana Veselá', '2001-09-30', 0, 'INF'],
    ['113/99', 'Aleš Král', '2003-01-05', 3500, 'EKO'], ['114/99', 'Petra Nová', '2002-11-20', 1500, 'EKO'],
    ['115/99', 'Josef Bílý', '2000-06-15', 0, 'INF'], ['116/99', 'Lucie Horká', '2004-02-28', 5000, 'MAN'],
    ['117/99', 'Jakub Dlouhý', '2001-07-07', 1500, 'INF']]),
  PEDAGOG: T(['Cped', 'Jmeno', 'DatNar', 'Katedra'], [
    [1, 'Pavel Horák', '1970-03-03', 'KII'], [2, 'Marie Sýkorová', '1981-08-21', 'KII'],
    [3, 'Tomáš Bláha', '1965-12-01', 'KE'], [4, 'Eva Malá', '1977-04-30', 'KM']]),
  PREDMET: T(['Kod', 'Nazev', 'Cped', 'Kredity'], [
    ['DBS', 'Databázové systémy', 1, 6], ['PRG', 'Programování', 1, 5], ['MAT', 'Matematika', 4, 5],
    ['EKO', 'Ekonomie', 3, 4], ['SIT', 'Počítačové sítě', 2, 5], ['STA', 'Statistika', 4, 4]]),
  ZKOUSKA: T(['Cind', 'Kod', 'Datum', 'Znamka'], [
    ['111/99', 'DBS', '2025-01-14', 1], ['111/99', 'MAT', '2025-01-20', 2], ['111/99', 'PRG', '2025-01-22', 1],
    ['111/99', 'EKO', '2025-01-27', 2], ['111/99', 'SIT', '2025-02-03', 1], ['111/99', 'STA', '2025-02-05', 3],
    ['112/99', 'DBS', '2025-01-14', 4], ['112/99', 'MAT', '2025-01-20', 3],
    ['113/99', 'DBS', '2025-01-15', 2], ['113/99', 'EKO', '2025-01-27', 1], ['113/99', 'MAT', '2025-01-21', 4],
    ['114/99', 'EKO', '2025-01-28', 3],
    ['115/99', 'DBS', '2025-01-15', 1], ['115/99', 'PRG', '2025-01-22', 2], ['115/99', 'MAT', '2025-01-21', 1],
    ['115/99', 'EKO', '2025-01-27', 1], ['115/99', 'SIT', '2025-02-03', 2], ['115/99', 'STA', '2025-02-06', 1],
    ['117/99', 'DBS', '2025-01-16', 3], ['117/99', 'PRG', '2025-01-23', 4]]),
  vendor: T(['vendor_id', 'name', 'phone'], [
    [1, 'Supp A', '555-0001'], [2, 'Supp B', '555-0002'], [3, 'ABC Corp', '555-0003'],
    [4, 'Supp D', '555-0004'], [5, 'Supp E', '555-0005'], [6, 'Supp F', '555-0006']]),
  company_code: T(['company_id', 'name'], [[1, 'Company A'], [2, 'Company B'], [3, 'Company C']]),
  order_status: T(['order_status_id', 'status_name'], [[1, 'Nový'], [2, 'Zpracování'], [3, 'Odeslán'], [4, 'Doručen'], [5, 'Zrušen']]),
  purchase_order: T(['po_id', 'company_id', 'vendor_id', 'order_date', 'order_status_id', 'total_amount'], [
    [1, 1, 1, '2025-01-01', 1, 50000], [2, 1, 2, '2025-01-05', 1, 75000], [3, 1, 3, '2025-01-10', 2, 32000],
    [4, 2, 4, '2025-01-15', 3, 88000], [5, 1, 1, '2025-01-20', 4, 45000], [6, 2, 5, '2025-02-01', 4, 12000],
    [7, 2, 2, '2025-02-05', 5, 9000], [8, 1, 3, '2025-03-01', 3, 61000]]),
  material: T(['material_id', 'description', 'unit', 'unit_price'], [
    [1, 'Hliníkový list A4', 'ks', 500], [2, 'Ocelová trubka DN25', 'm', 800], [3, 'Ocelová tyč M20', 'm', 1200],
    [4, 'Gumové těsnění', 'ks', 45], [5, 'Měděný drát 2.5mm', 'm', 15000], [6, 'Plastové plachty', 'ks', 300],
    [7, 'Skleněná tyč', 'ks', 12000], [8, 'Silikonové těsnidlo', 'ks', 150]]),
  po_item: T(['po_id', 'item_no', 'material_id', 'quantity'], [
    [1, 1, 1, 10], [1, 2, 3, 5], [2, 1, 5, 20], [2, 2, 2, 8], [3, 1, 6, 15], [4, 1, 1, 30],
    [4, 2, 7, 2], [5, 1, 3, 12], [6, 1, 2, 4], [8, 1, 5, 6], [8, 2, 6, 40]])
};

// pomocníci pro zápis úloh
const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const fill = (q, a, ex, x = {}) => ({ t: 'fill', q, a, ex, ...x });
const sql = (q, tb, sol, ex, x = {}) => ({ t: 'sql', q, tb, sol, ex, ...x });
const ra = (q, tb, sol, ex, x = {}) => ({ t: 'ra', q, tb, sol, ex, ...x });
const txt = (q, checks, sol, ex, x = {}) => ({ t: 'txt', q, checks, sol, ex, ...x });
const build = (q, sol, extra, ex, x = {}) => ({ t: 'build', q, sol, extra, ex, ...x });
const norm = (q, attrs, tables, ex, x = {}) => ({ t: 'norm', q, attrs, tables, ex, ...x });

const PK = ['PSI', 'KLECE'], AM = ['AUTA', 'MAJITELE'], ST = ['STUDENT', 'ZKOUSKA', 'PREDMET', 'PEDAGOG'];
const PO = ['purchase_order', 'vendor', 'company_code'], MAT = ['material', 'po_item', 'purchase_order'];

const SECTIONS = [
  { id: 'sql', name: 'SQL dotazy', desc: 'Od prvního SELECTu po vnořené dotazy, pohledy a práva – přesně typy příkladů ze zkoušky.', lessons: [
    { id: 'sql1', name: 'První SELECT', items: [
      mc('Který příkaz vypíše všechny řádky a všechny sloupce tabulky KLECE?', ['SELECT * FROM KLECE;', 'SELECT ALL KLECE;', 'SHOW KLECE;', 'SELECT KLECE FROM *;'], 0, 'Hvězdička * znamená „všechny sloupce“. Bez WHERE dostaneš všechny řádky.'),
      sql('Vypiš všechny údaje o všech klecích.', PK, 'SELECT * FROM KLECE;', 'SELECT * FROM tabulka vrátí celou tabulku.'),
      sql('Vypiš jména (Jmeno) a rasy (Rasa) všech psů.', PK, 'SELECT Jmeno, Rasa FROM PSI;', 'Sloupce oddělíš čárkou, za FROM napíšeš tabulku.'),
      build('Sestav dotaz: vypiš CisloKlece a Cena všech klecí.', 'SELECT CisloKlece , Cena FROM KLECE', ['WHERE', '*', 'PSI', 'GROUP BY'], 'Pořadí je vždy SELECT sloupce → FROM tabulka.', { tb: PK }),
      sql('Vypiš všechny klece typu zastřešená.', PK, "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená';", "Text dávej do apostrofů: WHERE TypKlece = 'zastřešená'. Hodnoty v databázi mají diakritiku."),
      sql('Vypiš CisloPsa a Jmeno všech psů rasy NO (německý ovčák).', PK, "SELECT CisloPsa, Jmeno FROM PSI WHERE Rasa = 'NO';", 'WHERE vybírá řádky, SELECT sloupce.'),
      fill('Doplň: klauzule, která filtruje řádky podle podmínky, se jmenuje ____.', ['where'], 'WHERE se píše za FROM.'),
      sql('Vypiš čísla klecí (CisloKlece), které mají kapacitu větší než 6.', PK, 'SELECT CisloKlece FROM KLECE WHERE Kapacita > 6;', 'Čísla se píšou bez apostrofů: Kapacita > 6.'),
      mc('Co znamenají v popisu syntaxe příkazu hranaté závorky [ ]?', ['Nepovinnou (volitelnou) část příkazu', 'Povinný parametr', 'Seznam sloupců', 'Komentář'], 0, 'Ve zkoušce bylo: „Co znamenají v syntaxi závorky []?“ – nepovinné části příkazu.', { exam: 1 }),
      sql('Vypiš CisloKlece a Cena klecí, které stojí méně než 15000 Kč.', PK, 'SELECT CisloKlece, Cena FROM KLECE WHERE Cena < 15000;', 'Porovnání: <, >, <=, >=, =, <>.'),
      mc('Jakým způsobem se v SQL*Plus ukončí pořizování příkazové SQL dávky?', ['Prázdným řádkem', 'Příkazem END', 'Dvojitým středníkem', 'Klávesou Esc'], 0, 'Zkouškové otázky uvádějí: pořizování dávky (INPUT) se ukončí prázdným řádkem. Středník příkaz rovnou odešle.', { exam: 1 })
    ] },
    { id: 'sql2', name: 'Filtrování a řazení', items: [
      sql('Vypiš zastřešené klece s kapacitou alespoň 8.', PK, "SELECT * FROM KLECE WHERE TypKlece = 'zastřešená' AND Kapacita >= 8;", 'Více podmínek spojíš AND (obě musí platit) nebo OR (stačí jedna).'),
      sql('Vypiš jména psů, kteří jsou rasy NO nebo labrador.', PK, "SELECT Jmeno FROM PSI WHERE Rasa IN ('NO', 'labrador');", "Funguje OR i IN: WHERE Rasa IN ('NO','labrador'). IN je kratší, když je hodnot víc."),
      mc("Které podmínky jsou ekvivalentní s WHERE x IN ('A','B')?", ["WHERE x = 'A' OR x = 'B'", "WHERE x = 'A' AND x = 'B'", "WHERE x BETWEEN 'A' AND 'B'", "WHERE x LIKE 'A%B'"], 0, 'IN je zkratka za několik OR. Pro jedinou hodnotu stačí obyčejné =.'),
      sql('Vypiš klece s cenou od 10000 do 20000 Kč včetně.', PK, 'SELECT * FROM KLECE WHERE Cena BETWEEN 10000 AND 20000;', 'BETWEEN a AND b zahrnuje obě hranice.'),
      sql('Vypiš psy, jejichž jméno začíná písmenem A.', PK, "SELECT * FROM PSI WHERE Jmeno LIKE 'A%';", "LIKE: % = libovolný počet znaků, _ = právě jeden znak."),
      sql('Vypiš CisloKlece a Cena všech klecí seřazené od nejdražší po nejlevnější.', PK, 'SELECT CisloKlece, Cena FROM KLECE ORDER BY Cena DESC;', 'ORDER BY sloupec DESC = sestupně, ASC (výchozí) = vzestupně.', { ord: 1 }),
      sql('Vypiš každou rasu psa jen jednou.', PK, 'SELECT DISTINCT Rasa FROM PSI;', 'DISTINCT odstraní duplicitní řádky z výsledku.'),
      sql('Vypiš psy, kteří nejsou umístění v žádné kleci (CisloKlece je prázdné).', PK, 'SELECT * FROM PSI WHERE CisloKlece IS NULL;', 'Na prázdnou hodnotu se ptáš IS NULL, nikdy = NULL.'),
      mc('Co vrátí SELECT * FROM PSI WHERE CisloKlece = NULL; ?', ['Žádný řádek', 'Psy bez klece', 'Všechny psy', 'Chybu syntaxe'], 0, 'Porovnání s NULL přes = nikdy neplatí (výsledek je „neznámý“). Správně je IS NULL.'),
      sql('Vypiš SPZ a typ všech vozidel, která nejsou osobní.', AM, "SELECT SPZ, TypVozidla FROM AUTA WHERE TypVozidla <> 'osobní';", '„Není rovno“ se píše <> (Oracle umí i !=).'),
      fill('Klíčové slovo pro sestupné řazení v ORDER BY je ____.', ['desc'], 'ASC = vzestupně, DESC = sestupně.'),
      sql('Vypiš názvy a ceny knih od nakladatelství Albatros seřazené podle ceny vzestupně.', ['KNIHA'], "SELECT Nazev, Cena FROM KNIHA WHERE Nakladatelstvi = 'Albatros' ORDER BY Cena;", 'WHERE je vždy před ORDER BY.', { ord: 1 })
    ] },
    { id: 'sql3', name: 'Agregační funkce', items: [
      sql('Zjisti, kolik je v útulku psů celkem.', PK, 'SELECT COUNT(*) FROM PSI;', 'COUNT(*) spočítá řádky.'),
      mc('V čem se liší COUNT(sloupec) a COUNT(*)?', ['COUNT(sloupec) nepočítá řádky, kde je ve sloupci NULL', 'COUNT(*) nepočítá duplicity', 'Nijak, jsou to synonyma', 'COUNT(sloupec) sčítá hodnoty sloupce'], 0, 'Otázka ze zkoušky 2014. COUNT(*) počítá všechny řádky, COUNT(sloupec) jen ty s vyplněnou hodnotou.', { exam: 1 }),
      sql('Kolik psů je umístěno v nějaké kleci? Použij COUNT na sloupec CisloKlece.', PK, 'SELECT COUNT(CisloKlece) FROM PSI;', 'Pes Lord nemá klec (NULL), takže COUNT(CisloKlece) je o 1 menší než COUNT(*).'),
      sql('Zjisti průměrnou cenu klece.', PK, 'SELECT AVG(Cena) FROM KLECE;', 'AVG = průměr, SUM = součet, MIN/MAX = nejmenší/největší.'),
      sql('Zjisti nejmenší kapacitu klece.', PK, 'SELECT MIN(Kapacita) FROM KLECE;', 'MIN vrací nejmenší hodnotu.'),
      sql('Zjisti celkovou kapacitu všech klecí dohromady.', PK, 'SELECT SUM(Kapacita) FROM KLECE;', 'SUM je součet, COUNT je počet. To se ve zkoušce často plete.'),
      mc('Zadání zní „Kolik klecí je zastřešených?“ Kterou funkci použiješ?', ['COUNT', 'SUM', 'AVG', 'MAX'], 0, '„Kolik / počet“ → COUNT. „Celkem / součet hodnot“ → SUM.'),
      sql('Zjisti cenu nejdražšího auta.', AM, 'SELECT MAX(Cena) FROM AUTA;', 'MAX vrací největší hodnotu.'),
      sql('Kolik knih vydalo nakladatelství Albatros?', ['KNIHA'], "SELECT COUNT(*) FROM KNIHA WHERE Nakladatelstvi = 'Albatros';", 'WHERE se vyhodnotí dřív, COUNT pak počítá jen vybrané řádky.'),
      sql('Zjisti rok výroby nejstaršího auta.', AM, 'SELECT MIN(RokVyroby) FROM AUTA;', 'Nejstarší = nejmenší rok výroby.'),
      sql('Zjisti průměrné stipendium studentů oboru INF.', ['STUDENT'], "SELECT AVG(Stip) FROM STUDENT WHERE Obor = 'INF';", 'Agregace nad vyfiltrovanými řádky.')
    ] },
    { id: 'sql4', name: 'GROUP BY a HAVING', items: [
      sql('Tabulky AUTA a MAJITELE. Napiš příkaz, který vyčíslí počty vozidel za jednotlivé typy (TypVozidla).', AM, 'SELECT TypVozidla, COUNT(*) FROM AUTA GROUP BY TypVozidla;', 'Ze zkoušky 2016. Vypiš i TypVozidla, ať je vidět, ke kterému typu počet patří.', { exam: 1 }),
      sql('Napiš příkaz, který vypíše průměrnou kapacitu za jednotlivé typy klecí (TypKlece).', PK, 'SELECT TypKlece, AVG(Kapacita) FROM KLECE GROUP BY TypKlece;', 'Ze zápočtu 2022 (otázka 3). Chybné řešení s vnořeným dotazem a WHERE dostalo 0 bodů – stačí AVG + GROUP BY.', { exam: 1 }),
      sql('Tabulka KNIHA. Zjisti počty knih (titulů) za jednotlivá nakladatelství, ale pouze pro nakladatelství Vyšehrad, GRADA a Albatros.', ['KNIHA'], "SELECT Nakladatelstvi, COUNT(*) FROM KNIHA WHERE Nakladatelstvi IN ('Vyšehrad', 'GRADA', 'Albatros') GROUP BY Nakladatelstvi;", 'Ze zkoušky 2014. Řádky nejdřív vyfiltruj WHERE (tady se hodí IN), pak seskup.', { exam: 1 }),
      sql('Vypiš každou rasu a počet psů této rasy.', PK, 'SELECT Rasa, COUNT(*) FROM PSI GROUP BY Rasa;', 'Co je v SELECT mimo agregační funkci, musí být v GROUP BY.'),
      sql('Vypiš rasy, kterých je v útulku víc než jeden pes.', PK, 'SELECT Rasa FROM PSI GROUP BY Rasa HAVING COUNT(*) > 1;', 'Podmínku na výsledek agregace dáváš do HAVING, ne do WHERE.'),
      mc('Jaký je rozdíl mezi WHERE a HAVING?', ['WHERE filtruje řádky před seskupením, HAVING filtruje skupiny po seskupení', 'Žádný, jsou zaměnitelné', 'HAVING se používá jen s ORDER BY', 'WHERE funguje jen pro čísla'], 0, 'Proto nejde napsat WHERE COUNT(*) > 1.'),
      sql('Pro každého majitele (RodcisloMajitele) zjisti součet cen jeho aut.', AM, 'SELECT RodcisloMajitele, SUM(Cena) FROM AUTA GROUP BY RodcisloMajitele;', 'SUM sečte ceny v rámci každé skupiny.'),
      sql('Vypiš nakladatelství, jejichž knihy mají průměrnou cenu vyšší než 300 Kč.', ['KNIHA'], 'SELECT Nakladatelstvi FROM KNIHA GROUP BY Nakladatelstvi HAVING AVG(Cena) > 300;', 'HAVING AVG(Cena) > 300.'),
      build('Sestav dotaz: počet klecí za jednotlivé typy klecí.', 'SELECT TypKlece , COUNT(*) FROM KLECE GROUP BY TypKlece', ['SUM(Kapacita)', 'WHERE', 'ORDER BY', 'HAVING'], 'Počet → COUNT(*). Na zkoušce se diskutovalo, jestli SUM nebo COUNT – „počet klecí“ je COUNT.', { tb: PK }),
      mc('Proč Oracle odmítne: SELECT Rasa, Jmeno, COUNT(*) FROM PSI GROUP BY Rasa; ?', ['Jmeno není v GROUP BY ani v agregační funkci', 'COUNT(*) nejde použít s GROUP BY', 'GROUP BY musí být před FROM', 'Chybí WHERE'], 0, 'V SELECTu s GROUP BY smí být jen sloupce, podle kterých seskupuješ, a agregační funkce.'),
      sql('Vypiš průměrné stipendium za jednotlivé obory.', ['STUDENT'], 'SELECT Obor, AVG(Stip) FROM STUDENT GROUP BY Obor;', 'Seskupení podle oboru.'),
      sql('Vypiš kódy předmětů (Kod) a počet zkoušek z každého, ale jen předměty s alespoň 3 zkouškami.', ['ZKOUSKA'], 'SELECT Kod, COUNT(*) FROM ZKOUSKA GROUP BY Kod HAVING COUNT(*) >= 3;', 'GROUP BY + HAVING.')
    ] },
    { id: 'sql5', name: 'Spojení tabulek', items: [
      sql('Napiš příkaz SQL pro zjištění SPZ a jména majitelů, kteří bydlí v Praze 1 (Bydliste), z tabulek AUTA a MAJITELE.', AM, "SELECT SPZ, JmenoMajitele FROM AUTA, MAJITELE WHERE AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele AND Bydliste = 'Praha 1';", 'Klasika ze zkoušky 2012/2016. Spojovací podmínka AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele + filtr Bydliště.', { exam: 1 }),
      sql('Napiš příkaz, který vypíše CisloKlece a její Kapacitu, v níž se momentálně nachází pes jménem Rex.', PK, "SELECT KLECE.CisloKlece, Kapacita FROM PSI, KLECE WHERE PSI.CisloKlece = KLECE.CisloKlece AND Jmeno = 'Rex';", 'Ze zápočtu 2022. Sloupec, který je v obou tabulkách (CisloKlece), musíš v SELECTu kvalifikovat: KLECE.CisloKlece.', { exam: 1 }),
      sql('Vypiš jména psů a typ klece, ve které jsou.', PK, 'SELECT Jmeno, TypKlece FROM PSI, KLECE WHERE PSI.CisloKlece = KLECE.CisloKlece;', 'Bez spojovací podmínky bys dostal kartézský součin.'),
      mc('Co vrátí SELECT * FROM PSI, KLECE; (bez WHERE)?', ['Kartézský součin – každý pes s každou klecí', 'Jen psy, kteří mají klec', 'Chybu', 'Sjednocení obou tabulek'], 0, '8 psů × 6 klecí = 48 řádků. Proto spojovací podmínka nesmí chybět.'),
      sql('Pomocí JOIN ... ON vypiš jména psů, kteří jsou ve vytápěných klecích.', PK, "SELECT Jmeno FROM PSI JOIN KLECE ON PSI.CisloKlece = KLECE.CisloKlece WHERE TypKlece = 'vytápěná';", 'JOIN ... ON je moderní zápis téhož jako čárka + WHERE.'),
      sql('Vypiš jméno majitele, SPZ a cenu všech osobních aut.', AM, "SELECT JmenoMajitele, SPZ, Cena FROM AUTA a, MAJITELE m WHERE a.RodcisloMajitele = m.RodcisloMajitele AND TypVozidla = 'osobní';", 'Aliasy (AUTA a) zkracují zápis.'),
      sql('Vypiš jména studentů a názvy předmětů, ze kterých dostali jedničku.', ST, 'SELECT STUDENT.Jmeno, PREDMET.Nazev FROM STUDENT, ZKOUSKA, PREDMET WHERE STUDENT.Cind = ZKOUSKA.Cind AND ZKOUSKA.Kod = PREDMET.Kod AND Znamka = 1;', 'Tři tabulky = dvě spojovací podmínky.'),
      sql('Pro každého majitele, který má auto, vypiš jeho jméno a počet jeho aut.', AM, 'SELECT JmenoMajitele, COUNT(*) FROM AUTA, MAJITELE WHERE AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele GROUP BY JmenoMajitele;', 'Spojení + GROUP BY.'),
      sql('Vypiš názvy předmětů a jména pedagogů, kteří je garantují.', ST, 'SELECT Nazev, Jmeno FROM PREDMET, PEDAGOG WHERE PREDMET.Cped = PEDAGOG.Cped;', 'Stejný princip jako pohled VYPIS ze skript.'),
      fill('Jak se nazývá výsledek spojení dvou tabulek bez spojovací podmínky?', ['kartezsky soucin', 'kartezsky', 'cross join'], 'Kartézský součin (CROSS JOIN, v RA ×).'),
      sql('Vypiš SPZ aut, jejichž majitel se narodil před rokem 1980.', AM, "SELECT SPZ FROM AUTA, MAJITELE WHERE AUTA.RodcisloMajitele = MAJITELE.RodcisloMajitele AND DatumNar < '1980-01-01';", "Data jsou uložena jako text 'RRRR-MM-DD', takže se dají porovnávat.")
    ] },
    { id: 'sql6', name: 'Vnořené dotazy', items: [
      sql('Napiš příkaz, který vypíše CisloKlece a TypKlece té klece, která má nejmenší kapacitu.', PK, 'SELECT CisloKlece, TypKlece FROM KLECE WHERE Kapacita = (SELECT MIN(Kapacita) FROM KLECE);', 'Zápočet 2022, otázka 1. Nejdřív vnořeným dotazem zjistíš minimum, pak najdeš klec s touto kapacitou.', { exam: 1 }),
      sql('Vypiš jméno a stipendium studenta s nejvyšším stipendiem.', ['STUDENT'], 'SELECT Jmeno, Stip FROM STUDENT WHERE Stip = (SELECT MAX(Stip) FROM STUDENT);', 'Přesně podle skript: „nutné udělat ve dvou krocích“.', { exam: 1 }),
      sql('Vypiš jméno nejstaršího studenta.', ['STUDENT'], 'SELECT Jmeno FROM STUDENT WHERE DatNar = (SELECT MIN(DatNar) FROM STUDENT);', 'Nejstarší = nejmenší (nejdřívější) datum narození.'),
      sql('Vypiš jméno nejmladšího studenta.', ['STUDENT'], 'SELECT Jmeno FROM STUDENT WHERE DatNar = (SELECT MAX(DatNar) FROM STUDENT);', 'Nejmladší = největší datum narození. Pozor, tady se to snadno otočí.', { exam: 1 }),
      mc('Proč je SELECT Jmeno, MAX(Stip) FROM STUDENT; v Oracle chybně?', ['Jmeno není v GROUP BY – Oracle nemůže vědět, ke kterému řádku MAX patří', 'MAX nejde použít na čísla', 'Chybí ORDER BY', 'Je to správně'], 0, 'Správně je vnořený dotaz: WHERE Stip = (SELECT MAX(Stip) FROM STUDENT). Některé databáze (jako w3schools) to tolerují, na zkoušce to je chyba.'),
      sql('Pomocí IN a vnořeného dotazu vypiš jména psů, kteří jsou ve vytápěných klecích.', PK, "SELECT Jmeno FROM PSI WHERE CisloKlece IN (SELECT CisloKlece FROM KLECE WHERE TypKlece = 'vytápěná');", 'Vnořený dotaz vrací víc hodnot → IN.'),
      sql('Vypiš klece, ve kterých není žádný pes. Použij NOT IN.', PK, 'SELECT * FROM KLECE WHERE CisloKlece NOT IN (SELECT CisloKlece FROM PSI WHERE CisloKlece IS NOT NULL);', 'Expertní past: PSI obsahuje NULL (pes Lord). x NOT IN (…, NULL) nikdy neplatí, takže bez „IS NOT NULL“ dostaneš prázdný výsledek.', { hard: 1 }),
      sql('Vypiš SPZ a cenu aut dražších než průměrná cena všech aut.', AM, 'SELECT SPZ, Cena FROM AUTA WHERE Cena > (SELECT AVG(Cena) FROM AUTA);', 'Vnořený dotaz vrací jedno číslo, takže stačí >.'),
      sql('Vypiš jména studentů, kteří mají z nějaké zkoušky čtyřku (nedostatečně).', ST, 'SELECT Jmeno FROM STUDENT WHERE Cind IN (SELECT Cind FROM ZKOUSKA WHERE Znamka = 4);', 'IN s vnořeným dotazem nevrací duplicity.'),
      sql('Pomocí EXISTS vypiš jména majitelů, kteří vlastní aspoň jedno auto.', AM, 'SELECT JmenoMajitele FROM MAJITELE m WHERE EXISTS (SELECT 1 FROM AUTA a WHERE a.RodcisloMajitele = m.RodcisloMajitele);', 'EXISTS je pravdivé, když vnořený dotaz vrátí aspoň jeden řádek. Jde o korelovaný poddotaz.', { hard: 1 }),
      sql('Vypiš názvy knih dražších než nejdražší kniha nakladatelství Albatros.', ['KNIHA'], "SELECT Nazev FROM KNIHA WHERE Cena > (SELECT MAX(Cena) FROM KNIHA WHERE Nakladatelstvi = 'Albatros');", 'Místo > ALL (…) použij > (SELECT MAX …).')
    ] },
    { id: 'sql7', name: 'Množiny a vnější spojení', items: [
      sql('Vypiš jména studentů začínající na J, kromě těch, která začínají „Jan“. Použij MINUS.', ['STUDENT'], "SELECT Jmeno FROM STUDENT WHERE Jmeno LIKE 'J%' MINUS SELECT Jmeno FROM STUDENT WHERE Jmeno LIKE 'Jan%';", 'Příklad ze skript. Oracle MINUS = standardní EXCEPT (aplikace umí obojí).'),
      sql('Vypiš jména studentů oboru INF a k nim jména všech studentů se stipendiem nad 3000 (sjednocení).', ['STUDENT'], "SELECT Jmeno FROM STUDENT WHERE Obor = 'INF' UNION SELECT Jmeno FROM STUDENT WHERE Stip > 3000;", 'UNION spojí výsledky a odstraní duplicity.'),
      sql('Vypiš kódy předmětů, ze kterých dělali zkoušku studenti 111/99 i 113/99 (průnik).', ['ZKOUSKA'], "SELECT Kod FROM ZKOUSKA WHERE Cind = '111/99' INTERSECT SELECT Kod FROM ZKOUSKA WHERE Cind = '113/99';", 'INTERSECT = průnik.'),
      mc('Jaký je rozdíl mezi UNION a UNION ALL?', ['UNION odstraňuje duplicity, UNION ALL je ponechá', 'UNION ALL spojuje víc než dvě tabulky', 'Žádný', 'UNION ALL dělá průnik'], 0, 'UNION ALL je rychlejší, protože nemusí hledat duplicity.'),
      sql('Vypiš všechny klece (CisloKlece) a jména psů v nich – včetně prázdných klecí.', PK, 'SELECT KLECE.CisloKlece, Jmeno FROM KLECE LEFT JOIN PSI ON KLECE.CisloKlece = PSI.CisloKlece;', 'LEFT JOIN ponechá všechny řádky levé tabulky; chybějící pes = NULL.'),
      mc('Co v Oracle (tečková notace) znamená WHERE KLECE.CisloKlece = PSI.CisloKlece(+) ?', ['Vnější spojení – vypíší se i klece, ke kterým žádný pes neexistuje', 'Sečtení hodnot', 'Vnitřní spojení', 'Syntaktickou chybu'], 0, 'Na zkoušce 2013 byl příkaz „včetně záznamů, které nejsou v druhé tabulce“ – na konec patřilo (+). (+) se píše k tabulce, kde mohou chybět údaje.', { exam: 1 }),
      sql('Vypiš jména majitelů, kteří nemají žádné auto (LEFT JOIN + IS NULL).', AM, 'SELECT JmenoMajitele FROM MAJITELE LEFT JOIN AUTA ON MAJITELE.RodcisloMajitele = AUTA.RodcisloMajitele WHERE AUTA.SPZ IS NULL;', 'Vzor „anti-spojení“: LEFT JOIN a pak WHERE pravá_strana IS NULL.'),
      sql('Vypiš jména studentů, kteří zatím nedělali žádnou zkoušku.', ST, 'SELECT Jmeno FROM STUDENT WHERE Cind NOT IN (SELECT Cind FROM ZKOUSKA);', 'Lze i NOT EXISTS nebo LEFT JOIN … IS NULL.'),
      mc('Které klíčové slovo odpovídá v Oracle standardnímu EXCEPT?', ['MINUS', 'DIFF', 'EXCLUDE', 'WITHOUT'], 0, 'Oracle: MINUS. Standard SQL: EXCEPT. Relační algebra: \\.'),
      sql('Vypiš čísla klecí, které nejsou obsazené žádným psem, pomocí MINUS.', PK, 'SELECT CisloKlece FROM KLECE MINUS SELECT CisloKlece FROM PSI;', 'Množinový rozdíl – NULL tady nevadí.')
    ] },
    { id: 'sql8', name: 'Pohledy, změny dat a integrita', items: [
      sql('Vytvoř pohled SPATNISTUDENTI se sloupcem cislo_indexu, který obsahuje studenty s alespoň jednou čtyřkou (známka = 4).', ST, 'CREATE VIEW spatnistudenti (cislo_indexu) AS SELECT Cind FROM ZKOUSKA WHERE Znamka = 4;', 'Příklad ze skript. Kontroluji obsah pohledu příkazem SELECT * FROM SPATNISTUDENTI.', { post: 'SELECT * FROM SPATNISTUDENTI' }),
      sql('Vytvoř pohled VYPIS (jmeno_pedagoga, nazev_predmetu) ze dvou tabulek PEDAGOG a PREDMET.', ST, 'CREATE VIEW vypis (jmeno_pedagoga, nazev_predmetu) AS SELECT Jmeno, Nazev FROM PEDAGOG, PREDMET WHERE PEDAGOG.Cped = PREDMET.Cped;', 'Komplexní pohled – vzniká ze dvou tabulek.', { post: 'SELECT * FROM VYPIS' }),
      mc('Jaké jsou typy pohledů podle počtu tabulek, ze kterých vznikají?', ['Jednoduché a komplexní', 'Veřejné a soukromé', 'Fyzické a logické', 'Statické a dynamické'], 0, 'Jednoduchý = z 1 tabulky, bez funkcí a skupin. Komplexní = z více tabulek, může mít funkce a skupiny.', { exam: 1 }),
      mc('Co je pohled (VIEW)?', ['Virtuální tabulka, která vzniká při použití jako výsledek SELECTu', 'Kopie tabulky uložená na disku', 'Index pro rychlé hledání', 'Záloha databáze'], 0, 'Pohled není fyzicky uložen. Slouží k definování externí úrovně a k ochraně citlivých dat.', { exam: 1 }),
      sql('Sniž studentovi 111/99 stipendium na polovinu.', ['STUDENT'], "UPDATE STUDENT SET Stip = Stip / 2 WHERE Cind = '111/99';", 'UPDATE tabulka SET sloupec = výraz WHERE podmínka. Bez WHERE by se změnili všichni!', { post: 'SELECT Cind, Stip FROM STUDENT' }),
      sql("Vlož nového psa: P120, Bobík, vořech, klec K14, naskladněn 2025-11-30.", PK, "INSERT INTO PSI VALUES ('P120', 'Bobík', 'vořech', 'K14', '2025-11-30');", 'INSERT INTO tabulka VALUES (…) – hodnoty v pořadí sloupců.', { post: 'SELECT * FROM PSI' }),
      sql('Smaž všechna auta vyrobená před rokem 2010.', AM, 'DELETE FROM AUTA WHERE RokVyroby < 2010;', 'DELETE FROM tabulka WHERE podmínka.', { post: 'SELECT SPZ FROM AUTA' }),
      fill('Napiš jméno SQL příkazu, v němž se definuje doménová integrita.', ['create table'], 'Ze zkoušky 2012 i 2013. Pozor: odpověď je CREATE TABLE, ne CHECK.', { exam: 1 }),
      mc('Které integritní omezení zajišťuje referenční integritu?', ['FOREIGN KEY … REFERENCES', 'PRIMARY KEY', 'CHECK', 'NOT NULL'], 0, 'Referenční integrita = korektnost vztahů mezi tabulkami → cizí klíče.'),
      mc('Entitní integrita znamená, že…', ['každý řádek je jednoznačně identifikovatelný – primární klíč se neopakuje', 'hodnota leží v povolené doméně', 'cizí klíč odkazuje na existující řádek', 'tabulka má aspoň jeden sloupec'], 0, 'Entitní → PRIMARY KEY, doménová → datový typ, CHECK, NOT NULL, referenční → FOREIGN KEY.'),
      txt('Napiš CREATE TABLE pro tabulku ZAMESTNANEC (Cislo NUMBER primární klíč, Jmeno VARCHAR2(30) povinné, Plat NUMBER, který musí ležet mezi 7000 a 50000).', [/CREATE TABLE ZAMESTNANEC/, /CISLO NUMBER[^,]*PRIMARY KEY|PRIMARY KEY ?\( ?CISLO ?\)/, /JMENO VARCHAR2? ?\( ?30 ?\) NOT NULL/, /CHECK ?\( ?PLAT BETWEEN 7000 AND 50000 ?\)|CHECK ?\( ?PLAT ?>= ?7000 AND PLAT ?<= ?50000 ?\)/], 'CREATE TABLE zamestnanec (\n  Cislo NUMBER PRIMARY KEY,\n  Jmeno VARCHAR2(30) NOT NULL,\n  Plat NUMBER CHECK (Plat BETWEEN 7000 AND 50000)\n);', 'Doménová integrita se definuje přímo v CREATE TABLE: NOT NULL, CHECK, datový typ.'),
      txt('V tabulce PREDMET definuj cizí klíč Cped, který odkazuje na tabulku PEDAGOG (sloupec Cped). Napiš jen řádek s omezením.', [/FOREIGN KEY ?\( ?CPED ?\) REFERENCES PEDAGOG ?(\( ?CPED ?\))?/], 'FOREIGN KEY (Cped) REFERENCES pedagog (Cped)', 'Takto se deklarativně realizuje referenční integrita.')
    ] },
    { id: 'sql9', name: 'Práva, transakce a triggery', items: [
      txt('Napiš příkazy, které vytvoří roli ŠKOLITEL s právy čtení a přepisování v tabulce STUDENT. Roli pak přiděl školitelům Novákovi a Dvořákovi.', [/CREATE ROLE SKOLITEL/, /GRANT (SELECT ?, ?UPDATE|UPDATE ?, ?SELECT) ON STUDENT TO SKOLITEL/, /GRANT SKOLITEL TO (NOVAK ?, ?DVORAK|DVORAK ?, ?NOVAK)|GRANT SKOLITEL TO NOVAK[\s\S]*GRANT SKOLITEL TO DVORAK|GRANT SKOLITEL TO DVORAK[\s\S]*GRANT SKOLITEL TO NOVAK/], 'CREATE ROLE skolitel;\nGRANT SELECT, UPDATE ON student TO skolitel;\nGRANT skolitel TO novak, dvorak;', 'Ze zkoušky 2012 i 2013. Častá chyba (viz test 2013): zapomenout „ON STUDENT“.', { exam: 1 }),
      txt('Dej uživateli NOVAK právo číst tabulku KLECE.', [/GRANT SELECT ON KLECE TO NOVAK/], 'GRANT SELECT ON klece TO novak;', 'GRANT právo ON objekt TO uživatel.'),
      mc('Co znamená REVOKE ALL ON student FROM skolitel; ?', ['Odebere roli/uživateli skolitel všechna práva k tabulce STUDENT', 'Smaže tabulku STUDENT', 'Přidělí skoliteli všechna práva', 'Smaže roli skolitel'], 0, 'REVOKE = odejmutí práv. (Ve zkouškových otázkách se objevilo i s TO.)', { exam: 1 }),
      txt('Odeber roli SKOLITEL právo UPDATE na tabulce STUDENT.', [/REVOKE UPDATE ON STUDENT FROM SKOLITEL/], 'REVOKE UPDATE ON student FROM skolitel;', 'REVOKE právo ON objekt FROM komu.'),
      txt('Vytvoř roli PRODEKAN se všemi právy k tabulce STUDENT a přiděl ji uživateli PROKES.', [/CREATE ROLE PRODEKAN/, /GRANT ALL( PRIVILEGES)? ON STUDENT TO PRODEKAN/, /GRANT PRODEKAN TO PROKES/], 'CREATE ROLE prodekan;\nGRANT ALL ON student TO prodekan;\nGRANT prodekan TO prokes;', 'Příklad ze skript.'),
      mc('Co udělá příkaz COMMIT?', ['Trvale potvrdí všechny změny od posledního COMMIT', 'Odvolá nepotvrzené změny', 'Vytvoří bod návratu', 'Ukončí SQL*Plus bez uložení'], 0, 'COMMIT potvrdí, ROLLBACK odvolá, SAVEPOINT vytvoří bod návratu.'),
      mc('Kdy se spustí automatický ROLLBACK?', ['Při havárii systému / kritické chybě', 'Po každém SELECTu', 'Při každém COMMIT', 'Nikdy, musí se volat ručně'], 0, 'Ústní otázka 2016: automatický rollback se spustí při nečekané chybě a odvolá nepotvrzené změny.', { exam: 1 }),
      mc('Kdo může odvolat (ROLLBACK) transakci?', ['Pouze uživatel, který operace provedl', 'Kdokoli s právem SELECT', 'Jen správce databáze', 'Kdokoli'], 0, 'Podle zkouškových otázek: odvolat transakci může jen ten, kdo ji provedl.'),
      mc('Čím (jakou událostí) se spustí databázový trigger?', ['Vložením, aktualizací nebo odstraněním záznamu v tabulce', 'Příkazem SELECT', 'Přihlášením uživatele do SQL*Plus', 'Ručně příkazem RUN TRIGGER'], 0, 'Zkouška 2014 a 2016. Trigger je vázán na INSERT, UPDATE nebo DELETE nad tabulkou.', { exam: 1 }),
      fill('Pojmenovaná množina příkazů uložená na serveru, která se automaticky spustí při INSERT/UPDATE/DELETE, se nazývá ____.', ['trigger', 'database trigger', 'databazovy trigger', 'triggery', 'spoust'], 'Database trigger – procedurální realizace integritních omezení.'),
      txt('Napiš kostru triggeru PRIPLATEK nad tabulkou PREDMET, který se spustí při vložení nového předmětu (tělo nahraď příkazem UPDATE PEDAGOG SET Plat = Plat + 1000).', [/CREATE TRIGGER PRIPLATEK/, /ON PREDMETY?/, /FOR INSERT|AFTER INSERT|BEFORE INSERT/, /UPDATE PEDAGOG SET PLAT ?= ?PLAT ?\+ ?1000/], 'CREATE TRIGGER priplatek\nON predmet\nFOR INSERT\nAS UPDATE pedagog SET Plat = Plat + 1000;', 'Struktura ze skript: CREATE TRIGGER jméno ON tabulka FOR akce AS příkazy. (U ústní se ptal na strukturu triggeru.)', { exam: 1 }),
      mc('Proč jsou triggery užitečné?', ['Automatizují kontroly a úpravy dat (procedurální integritní omezení) a šetří administrativní práci', 'Zrychlují SELECT', 'Nahrazují primární klíče', 'Šifrují data'], 0, 'Zkouška 2016: „co jsou triggery a proč jsou tak dobré“.', { exam: 1 })
    ] }
  ] },
  { id: 'ra', name: 'Relační algebra', desc: 'Notace z kuchařky: R(podmínka), R[sloupce], *, ×, ∪, ∩, \\, !<*, ÷. Výraz se vyhodnotí nad daty a porovná.', lessons: [
    { id: 'ra1', name: 'Projekce a selekce', items: [
      mc('Co udělá výraz KLECE[CisloKlece, TypKlece]?', ['Projekce – ponechá jen sloupce CisloKlece a TypKlece', 'Selekce – vybere řádky', 'Spojí dvě tabulky', 'Seřadí tabulku'], 0, 'Hranaté závorky [ ] = projekce (výběr sloupců).'),
      ra('Vypiš celou relaci KLECE.', PK, 'KLECE', 'Samotný název relace vrátí celou relaci.'),
      ra('Vypiš jen CisloKlece a TypKlece všech klecí.', PK, 'KLECE[CisloKlece, TypKlece]', 'Projekce: R[a, b].'),
      ra('Vyber psy rasy NO.', PK, "PSI(Rasa = 'NO')", "Selekce: R(podmínka). Text v apostrofech."),
      ra('Vypiš čísla klecí s kapacitou větší než 6.', PK, 'KLECE(Kapacita > 6)[CisloKlece]', 'Nejdřív selekce (řádky), pak projekce (sloupce).'),
      ra("Vypiš vendor_id a name dodavatele ABC Corp.", PO, "vendor(name = 'ABC Corp')[vendor_id, name]", 'Dotaz 4.1 z kuchařky.'),
      ra('Vypiš objednávky se stavem 1 nebo 2.', PO, 'purchase_order(order_status_id = 1 ∨ order_status_id = 2)', '∨ = OR, ∧ = AND, ¬ = NOT. Můžeš psát i slovy.'),
      ra('Pro společnost 1 vypiš po_id, order_date a total_amount jejích objednávek.', PO, 'purchase_order(company_id = 1)[po_id, order_date, total_amount]', 'Dotaz 4.2 z kuchařky.'),
      mc('Proč KLECE[TypKlece] vrátí jen 3 řádky, i když klecí je 6?', ['Relace je množina – duplicitní řádky se odstraní', 'Projekce vrací max. 3 řádky', 'Je to chyba', 'Kvůli NULL hodnotám'], 0, 'V RA nejsou duplicity. V SQL bys potřeboval DISTINCT.'),
      mc('Které závorky v CTU RA slouží k čemu?', ['( ) selekce, [ ] projekce, { } seskupení výrazu', '( ) projekce, [ ] selekce, { } spojení', '( ) seskupení, [ ] selekce, { } projekce', 'Všechny jsou zaměnitelné'], 0, 'Průvodce závorkami z kuchařky.'),
      ra('Vypiš material_id, description a unit_price materiálů dražších než 10000.', MAT, 'material(unit_price > 10000)[material_id, description, unit_price]', 'Dotaz 13.3.'),
      ra('Vyber zastřešené klece s kapacitou alespoň 8.', PK, "KLECE(TypKlece = 'zastřešená' ∧ Kapacita >= 8)", '∧ = AND.'),
      mc('Proč KLECE[CisloKlece](Kapacita > 6) nefunguje?', ['Po projekci už sloupec Kapacita neexistuje', 'Selekce musí být vždy první v celém dotazu', 'Chybí složené závorky', 'Funguje stejně jako KLECE(Kapacita > 6)[CisloKlece]'], 0, 'Operace se vyhodnocují zleva doprava. Selekci dělej dřív, než sloupec odprojektuješ.')
    ] },
    { id: 'ra2', name: 'Spojení', items: [
      ra('Proveď přirozené spojení psů a klecí.', PK, 'PSI * KLECE', '* spojí řádky se stejnou hodnotou ve společných sloupcích (CisloKlece). Pes bez klece vypadne.'),
      ra('Vypiš jména psů a typ klece, ve které jsou (pomocí spojení a projekce).', PK, '{PSI * KLECE}[Jmeno, TypKlece]', 'Spojení obal { } a pak projektuj.'),
      ra('Vypiš CisloKlece a Kapacitu klece, ve které je pes Rex.', PK, "{PSI(Jmeno = 'Rex') * KLECE}[CisloKlece, Kapacita]", 'Zkouškový SQL příklad převedený do RA.'),
      ra('Spoj položky objednávek (po_item) s materiálem.', MAT, 'po_item * material', 'Dotaz 5 z kuchařky. Společný sloupec: material_id.'),
      ra('Vypiš quantity a description pro všechny položky objednávek.', MAT, '{po_item[quantity, material_id] * material[material_id, description]}[quantity, description]', 'Dotaz 7.3.'),
      ra('Vypiš po_id, order_date a jméno dodavatele (name) každé objednávky.', PO, '{purchase_order[po_id, order_date, vendor_id] * vendor[vendor_id, name]}[po_id, order_date, name]', 'Dotaz 6.1 – před spojením se hodí projekce, ať se nespojuje přes nechtěné sloupce.'),
      mc('Proč purchase_order * company_code * vendor nevrátí, co chceme (objednávka + jméno firmy + jméno dodavatele)?', ['company_code i vendor mají sloupec name, takže se spojí i přes name – výsledek bude prázdný', 'Přirozené spojení nejde řetězit', 'Chybí složené závorky', 'Vrátí kartézský součin'], 0, 'Přirozené spojení spojuje přes VŠECHNY stejně pojmenované sloupce. Proto kuchařka nejdřív dělá projekce.', { hard: 1 }),
      ra('Vypiš SPZ a jména majitelů, kteří bydlí v Praze 1.', AM, "{AUTA * MAJITELE(Bydliste = 'Praha 1')}[SPZ, JmenoMajitele]", 'Zkouškový příklad v RA.', { exam: 1 }),
      ra('Pomocí obecného spojení R[a = b]S spoj STUDENT a ZKOUSKA a vypiš Jmeno, Kod a Znamka.', ST, '{STUDENT[Cind = Cind]ZKOUSKA}[Jmeno, Kod, Znamka]', 'Obecné (theta) spojení s podmínkou v [ ] mezi relacemi.'),
      ra('Vypiš jména studentů a názvy předmětů, ze kterých dostali 1.', ST, '{ZKOUSKA(Znamka = 1) * STUDENT[Cind, Jmeno] * PREDMET[Kod, Nazev]}[Jmeno, Nazev]', 'Tří-cestné spojení. Projekce STUDENT[Cind, Jmeno] zabrání spojení přes nechtěné sloupce.'),
      ra('Vypiš material_id a description materiálů objednaných společností 1.', MAT, '{purchase_order(company_id = 1)[po_id] * po_item * material}[material_id, description]', 'Dotaz 14.2.'),
      mc('STUDENT * ZKOUSKA * PREDMET * PEDAGOG – v čem je problém?', ['STUDENT a PEDAGOG mají společné Jmeno a DatNar, spojí se i přes ně', 'Nic, je to správně', 'ZKOUSKA nemá s PREDMET společný sloupec', 'Nejde spojit čtyři relace'], 0, 'Vždy si zkontroluj, které sloupce mají relace společné.', { hard: 1 })
    ] },
    { id: 'ra3', name: 'Množinové operace a ×', items: [
      ra('Vypiš všechna jména, která jsou ve company_code NEBO ve vendor.', PO, 'company_code[name] ∪ vendor[name]', 'Dotaz 10.1. Sjednocení odstraní duplicity.'),
      ra('Vypiš company_id společností, které nemají objednávku od dodavatele 1.', PO, 'company_code[company_id] \\ purchase_order(vendor_id = 1)[company_id]', 'Dotaz 12.2. Rozdíl \\.'),
      ra('Vypiš kódy předmětů, ze kterých dělal zkoušku student 111/99 i student 113/99.', ST, "ZKOUSKA(Cind = '111/99')[Kod] ∩ ZKOUSKA(Cind = '113/99')[Kod]", 'Průnik ∩.'),
      ra('Vypiš čísla klecí, ve kterých není žádný pes (pomocí rozdílu).', PK, 'KLECE[CisloKlece] \\ PSI[CisloKlece]', 'Rozdíl množin: klece mínus obsazené klece.'),
      mc('Co musí platit pro operandy sjednocení R ∪ S?', ['Stejný počet atributů se slučitelnými doménami', 'Stejný počet řádků', 'Společný primární klíč', 'Nic'], 0, 'Proto se před ∪, ∩, \\ dělá projekce.'),
      ra('Vytvoř všechny kombinace společností a stavů objednávek.', ['company_code', 'order_status'], 'company_code × order_status', 'Kartézský součin ×.'),
      mc('Kolik řádků má company_code × order_status, když company_code má 3 řádky a order_status 5?', ['15', '8', '5', '3'], 0, '|R × S| = |R| · |S|.'),
      ra('Vypiš vendor_id dodavatelů, kteří nemají žádnou objednávku.', PO, 'vendor[vendor_id] \\ purchase_order[vendor_id]', 'Rozdíl. Stejně by šlo antispojení.'),
      mc('Je rozdíl R \\ S komutativní (platí R \\ S = S \\ R)?', ['Ne', 'Ano', 'Jen pro stejné relace', 'Jen pro prázdné relace'], 0, 'Sjednocení a průnik komutativní jsou, rozdíl ne.'),
      ra('Vypiš jména studentů oboru INF a k nim jména studentů se stipendiem nad 3000.', ['STUDENT'], "STUDENT(Obor = 'INF')[Jmeno] ∪ STUDENT(Stip > 3000)[Jmeno]", 'Stejné jako SQL příklad s UNION.'),
      ra('Vypiš Cind studentů oboru INF, kteří nikdy nedostali čtyřku.', ST, "STUDENT(Obor = 'INF')[Cind] \\ ZKOUSKA(Znamka = 4)[Cind]", 'Rozdíl dvou projekcí na Cind.')
    ] },
    { id: 'ra4', name: 'Polospojení a antispojení', items: [
      mc('Co vrátí R !<* S?', ['Řádky R, které nemají žádný protějšek v S', 'Řádky S, které nejsou v R', 'Řádky R, které mají protějšek v S', 'Kartézský součin'], 0, '!<* = levé antispojení. <* = levé polospojení (řádky R, které protějšek MAJÍ).'),
      ra('Vypiš materiály, které nikdy nebyly objednány.', MAT, 'material !<* po_item', 'Dotaz 9.1.'),
      ra('Vypiš dodavatele bez objednávek.', PO, 'vendor !<* purchase_order', 'Dotaz 9.2.'),
      ra('Vypiš klece, ve kterých není žádný pes.', PK, 'KLECE !<* PSI', 'Antispojení přes společný sloupec CisloKlece.'),
      ra('Vypiš klece, ve kterých je aspoň jeden pes (polospojení).', PK, 'KLECE <* PSI', 'Polospojení vrátí jen sloupce levé relace.'),
      ra('Vypiš majitele, kteří nemají žádné auto.', AM, 'MAJITELE !<* AUTA', 'Stejné jako LEFT JOIN … IS NULL v SQL.'),
      ra('Pomocí antispojení vypiš jména studentů, kteří zatím nedělali žádnou zkoušku.', ST, '{STUDENT !<* ZKOUSKA}[Jmeno]', 'Antispojení a pak projekce.'),
      ra('Vypiš názvy předmětů, ze kterých někdo dostal čtyřku.', ST, '{PREDMET <* ZKOUSKA(Znamka = 4)}[Nazev]', 'Polospojení se selekcí na pravé straně.'),
      ra('Pomocí PRAVÉHO antispojení vypiš materiály, které nejsou v žádné položce objednávky.', MAT, 'po_item !*> material', '!*> = řádky PRAVÉ relace bez protějšku vlevo.'),
      mc('Čemu se rovná R <* S?', ['{R * S}[atributy R]', 'R \\ S', 'R × S', 'R ∩ S'], 0, 'Polospojení = přirozené spojení zprojektované zpět na atributy levé relace.'),
      ra('Vypiš společnosti, které nemají žádnou objednávku.', PO, 'company_code !<* purchase_order', 'Antispojení přes company_id.')
    ] },
    { id: 'ra5', name: 'Dělení a expertní dotazy', items: [
      mc('Kdy se v RA použije dělení R ÷ S?', ['Když dotaz obsahuje „pro všechny“ (např. student, který dělal VŠECHNY předměty)', 'Při výpočtu průměru', 'Při řazení', 'Při odstranění duplicit'], 0, 'Dělení = univerzální kvantifikátor.'),
      ra('Vypiš Cind studentů, kteří dělali zkoušku ze všech předmětů.', ST, 'ZKOUSKA[Cind, Kod] ÷ PREDMET[Kod]', 'Dělenec ZKOUSKA[Cind, Kod], dělitel PREDMET[Kod]. Zbude Cind.'),
      ra('Vypiš jména studentů, kteří dělali zkoušku ze všech předmětů.', ST, '{{ZKOUSKA[Cind, Kod] ÷ PREDMET[Kod]} * STUDENT}[Jmeno]', 'Výsledek dělení spoj se STUDENT a projektuj.'),
      ra('Vypiš Cind studentů, kteří dělali zkoušku ze všech předmětů pedagoga číslo 1.', ST, 'ZKOUSKA[Cind, Kod] ÷ PREDMET(Cped = 1)[Kod]', 'Dělitel nejdřív zúžíš selekcí.'),
      ra('Vypiš vendor_id dodavatelů, od kterých objednaly obě společnosti 1 i 2 (dělením).', PO, 'purchase_order[vendor_id, company_id] ÷ company_code(company_id < 3)[company_id]', 'Dělitel = množina společností {1, 2}.', { hard: 1 }),
      ra('Vypiš čísla klecí, ve kterých není žádný německý ovčák (NO).', PK, "KLECE[CisloKlece] \\ PSI(Rasa = 'NO')[CisloKlece]", 'Rozdíl: všechny klece mínus klece s NO.'),
      ra('Vypiš Cind a Jmeno studentů, kteří nikdy nedostali čtyřku (i ti bez zkoušek).', ST, 'STUDENT[Cind, Jmeno] \\ {STUDENT * ZKOUSKA(Znamka = 4)}[Cind, Jmeno]', 'Typická expertní konstrukce „nikdy“ = rozdíl.'),
      ra('Vypiš material_id materiálů, které objednala společnost 1 i společnost 2.', MAT, '{purchase_order(company_id = 1) * po_item}[material_id] ∩ {purchase_order(company_id = 2) * po_item}[material_id]', 'Průnik dvou spojení.'),
      ra('Najdi CisloKlece nejlevnější klece bez agregace. Tip: přejmenuj kopii relace ⟨CisloKlece → K2, Cena → C2⟩ a odečti klece, ke kterým existuje levnější.', PK, 'KLECE[CisloKlece] \\ {KLECE[CisloKlece, Cena] [Cena > C2] KLECE⟨CisloKlece → K2, Cena → C2⟩[K2, C2]}[CisloKlece]', 'Minimum v čisté RA: klece, pro které existuje levnější, odečteš od všech.', { hard: 1 }),
      mc('Co v čisté (CTU) relační algebře NELZE?', ['Agregace (COUNT, SUM…), GROUP BY, ORDER BY a LIKE', 'Spojení tří relací', 'Rozdíl množin', 'Selekce s OR'], 0, 'Úroveň 15 kuchařky.'),
      ra('Vypiš jména pedagogů, jejichž žádný předmět nikdo neudělal na čtyřku.', ST, "{PEDAGOG !<* {PREDMET <* ZKOUSKA(Znamka = 4)}}[Jmeno]", 'Vnořené polospojení a antispojení.', { hard: 1 })
    ] },
    { id: 'ra6', name: 'Překlad SQL ↔ RA', items: [
      mc("Který RA výraz odpovídá SELECT DISTINCT Jmeno FROM PSI WHERE Rasa = 'NO'?", ["PSI(Rasa = 'NO')[Jmeno]", "PSI[Jmeno](Rasa = 'NO')", "PSI[Rasa = 'NO'][Jmeno]", "PSI * Jmeno"], 0, 'WHERE → ( ), SELECT sloupce → [ ].'),
      mc('Které SQL odpovídá R !<* S?', ['SELECT … FROM R WHERE NOT EXISTS (SELECT … FROM S WHERE spojení)', 'SELECT … FROM R JOIN S ON …', 'SELECT … FROM R UNION SELECT … FROM S', 'SELECT … FROM R CROSS JOIN S'], 0, 'Antispojení = NOT EXISTS nebo LEFT JOIN … IS NULL.'),
      ra('Přelož: SELECT SPZ FROM AUTA WHERE Cena > 500000;', AM, 'AUTA(Cena > 500000)[SPZ]', 'WHERE → selekce, sloupce → projekce.'),
      ra("Přelož: SELECT Nazev FROM KNIHA WHERE Nakladatelstvi = 'Albatros' AND Cena < 200;", ['KNIHA'], "KNIHA(Nakladatelstvi = 'Albatros' ∧ Cena < 200)[Nazev]", 'AND → ∧.'),
      ra("Přelož: SELECT m.JmenoMajitele FROM MAJITELE m JOIN AUTA a ON a.RodcisloMajitele = m.RodcisloMajitele WHERE a.TypVozidla = 'nákladní';", AM, "{MAJITELE * AUTA(TypVozidla = 'nákladní')}[JmenoMajitele]", 'JOIN přes stejnojmenný sloupec → přirozené spojení *.'),
      mc('Které RA operaci odpovídá SQL EXCEPT (Oracle MINUS)?', ['\\ (rozdíl)', '∩ (průnik)', '× (kartézský součin)', '÷ (dělení)'], 0, 'UNION ↔ ∪, INTERSECT ↔ ∩, EXCEPT/MINUS ↔ \\.'),
      ra('Přelož: SELECT CisloKlece FROM KLECE MINUS SELECT CisloKlece FROM PSI;', PK, 'KLECE[CisloKlece] \\ PSI[CisloKlece]', 'MINUS → \\.'),
      mc('SELECT * FROM A CROSS JOIN B odpovídá v RA…', ['A × B', 'A * B', 'A ∪ B', 'A ÷ B'], 0, 'Kartézský součin.'),
      ra('Přelož: SELECT DISTINCT p.Nazev FROM PREDMET p JOIN PEDAGOG g ON p.Cped = g.Cped WHERE g.Katedra = \'KII\';', ST, "{PREDMET * PEDAGOG(Katedra = 'KII')[Cped]}[Nazev]", 'Pozor: PREDMET a PEDAGOG nemají jiný společný sloupec než Cped, ale projekce PEDAGOG[Cped] je bezpečnější.'),
      mc('Proč výsledek RA nikdy neobsahuje duplicitní řádky, ale SQL ano?', ['RA pracuje s množinami, SQL s multimnožinami (proto DISTINCT)', 'SQL je chybné', 'RA řadí výsledky', 'SQL nepodporuje primární klíče'], 0, 'Proto kuchařka u SQL často píše SELECT DISTINCT.')
    ] }
  ] },
  { id: 'teo', name: 'Návrh a teorie', desc: 'Normalizace univerzální relace, datové modelování a teoretické otázky, které se na písemce opakují.', lessons: [
    { id: 'teo1', name: 'Normalizace', items: [
      norm('Znormalizuj tabulku U o knihách a nakladatelstvích (zápočet 2022): rozděl atributy do tabulek. Cizí klíč patří do obou tabulek.', ['CisloKnihy', 'Autor', 'NazevKnihy', 'NazevNakladatelstvi', 'CenaKnihy', 'KodNakladatelstvi'],
        [{ n: 'KNIHY', a: ['CisloKnihy', 'Autor', 'NazevKnihy', 'CenaKnihy', 'KodNakladatelstvi'] }, { n: 'NAKLADATELSTVI', a: ['KodNakladatelstvi', 'NazevNakladatelstvi'] }],
        'KNIHY(CisloKnihy, Autor, NazevKnihy, CenaKnihy, KodNakladatelstvi) a NAKLADATELSTVI(KodNakladatelstvi, NazevNakladatelstvi). Ve fotce z testu byl CisloKnihy omylem v tabulce nakladatelství – za to 1 bod. Cizí klíč patří na stranu „N“ (kniha odkazuje na nakladatelství).', { exam: 1 }),
      norm('Znormalizuj univerzální relaci U, která eviduje údaje o knihách (zkouška 2013).', ['CisloKnihy', 'NazevKnihy', 'Autor', 'RokVydani', 'ICONakladatelstvi', 'NazevNakladatelstvi', 'AdresaNakladatelstvi', 'CenaKnihy'],
        [{ n: 'KNIHY', a: ['CisloKnihy', 'NazevKnihy', 'Autor', 'RokVydani', 'CenaKnihy', 'ICONakladatelstvi'] }, { n: 'NAKLADATELSTVI', a: ['ICONakladatelstvi', 'NazevNakladatelstvi', 'AdresaNakladatelstvi'] }],
        'IČO nakladatelství je cizí klíč v KNIHY. Údaje o nakladatelství (název, adresa) se jinak opakují u každé knihy.', { exam: 1 }),
      norm('Znormalizuj strukturu univerzální tabulky o absolvování předmětů (zkouška 2016) tak, aby neobsahovala duplicitní data – do tří tabulek.', ['CisloIndexuStudenta', 'KodPredmetu', 'NazevPredmetu', 'DatumZkousky', 'VysledekZkousky', 'KodPedagoga', 'JmenoPedagoga'],
        [{ n: 'ZKOUSKA', a: ['CisloIndexuStudenta', 'KodPredmetu', 'DatumZkousky', 'VysledekZkousky'] }, { n: 'PREDMET', a: ['KodPredmetu', 'NazevPredmetu', 'KodPedagoga'] }, { n: 'PEDAGOG', a: ['KodPedagoga', 'JmenoPedagoga'] }],
        'Tři entity: zkouška, předmět, vyučující. Uznávám i variantu, kdy KodPedagoga (zkoušející) je v tabulce ZKOUSKA místo PREDMET.', { exam: 1, alt: [[{ n: 'ZKOUSKA', a: ['CisloIndexuStudenta', 'KodPredmetu', 'DatumZkousky', 'VysledekZkousky', 'KodPedagoga'] }, { n: 'PREDMET', a: ['KodPredmetu', 'NazevPredmetu'] }, { n: 'PEDAGOG', a: ['KodPedagoga', 'JmenoPedagoga'] }]] }),
      norm('Znormalizuj univerzální relaci o autech a majitelích.', ['SPZ', 'TypVozidla', 'Cena', 'RokVyroby', 'RodcisloMajitele', 'JmenoMajitele', 'Bydliste', 'DatumNar'],
        [{ n: 'AUTA', a: ['SPZ', 'TypVozidla', 'Cena', 'RokVyroby', 'RodcisloMajitele'] }, { n: 'MAJITELE', a: ['RodcisloMajitele', 'JmenoMajitele', 'Bydliste', 'DatumNar'] }], 'Rodné číslo majitele je v AUTA cizí klíč.'),
      norm('Znormalizuj univerzální relaci o psech v útulku.', ['CisloPsa', 'Jmeno', 'Rasa', 'DenNaskladneni', 'CisloKlece', 'TypKlece', 'Kapacita', 'CenaKlece'],
        [{ n: 'PSI', a: ['CisloPsa', 'Jmeno', 'Rasa', 'DenNaskladneni', 'CisloKlece'] }, { n: 'KLECE', a: ['CisloKlece', 'TypKlece', 'Kapacita', 'CenaKlece'] }], 'Údaje o kleci závisí jen na CisloKlece → samostatná tabulka.'),
      mc('Co požaduje 1. normální forma?', ['Atributy jsou atomické – žádná násobná (opakující se) data, záznamy „ploché“', 'Neklíčové atributy závisí na celém klíči', 'Žádné tranzitivní závislosti', 'Tabulka má cizí klíč'], 0, '1NF = atomické hodnoty.'),
      mc('Co požaduje 2. normální forma?', ['Všechny neklíčové atributy závisí na CELÉM primárním klíči', 'Atomické hodnoty', 'Žádné NULL hodnoty', 'Neklíčové atributy na sobě navzájem nezávisí'], 0, '2NF řeší částečné závislosti na složeném klíči.'),
      mc('Tabulka ZKOUSKA(Cind, Kod, NazevPredmetu, Znamka) s klíčem (Cind, Kod) porušuje…', ['2NF – NazevPredmetu závisí jen na části klíče (Kod)', '1NF', '3NF, ale 2NF splňuje', 'nic'], 0, 'Řešení: NazevPredmetu přesunout do tabulky PREDMET(Kod, NazevPredmetu).'),
      mc('PEDAGOG(Cped, Jmeno, CisloKvalifikace, NazevKvalifikace) porušuje 3NF, protože…', ['NazevKvalifikace závisí na CisloKvalifikace, ne přímo na klíči (tranzitivní závislost)', 'má složený klíč', 'Jmeno není atomické', 'nemá cizí klíč'], 0, 'Příklad ze skript – kvalifikace do zvláštní tabulky.'),
      mc('Uveď vlastnosti datové normalizace. Co mezi ně NEPATŘÍ?', ['Je deterministická – existuje jediné správné řešení', 'Umožňuje ověřit správnost navrženého modelu', 'Lze ji kombinovat s jinými technikami (syntéza)', 'Slouží k dekompozici tabulek s minimální redundancí'], 0, 'Normalizace NENÍ deterministická. Na zkoušce: „Uveďte aspoň 3 vlastnosti datové normalizace.“', { exam: 1 }),
      fill('Doplň: datová normalizace není ________ (existuje více správných řešení).', ['deterministicka', 'deterministicky'], 'Jedna z vlastností, které se ptá skoro každý termín.', { exam: 1 }),
      mc('Hlavní problémy spojené s redundancí dat jsou…', ['komplikovaná aktualizace a vyhledávání (nekonzistence)', 'pomalé přihlášení', 'nemožnost použít SELECT', 'chybějící primární klíče'], 0, 'Zkouška 2016. Při změně je nutné přepsat všechny výskyty, jinak vznikne nekonzistence.', { exam: 1 })
    ] },
    { id: 'teo2', name: 'Datové modelování', items: [
      mc('Co je východiskem modelování „zdola nahoru“?', ['Univerzální relace U se všemi atributy domény a jejich funkční závislosti', 'Verbální popis zadavatele', 'Hotový E-R diagram', 'Fyzické soubory'], 0, 'Zdola nahoru: U → funkční závislosti → normalizace.', { exam: 1 }),
      fill('Konstruování modelu „zdola nahoru“ se doporučuje pro domény do 25 ____ (uveď jednotku).', ['atributu', 'atributy', 'atribut'], 'Do 25 atributů. Zkouška 2012.', { exam: 1 }),
      mc('Pro jak velké domény je doporučován přístup „shora dolů“?', ['Pro rozsáhlé domény – nad 25 atributů (prakticky neomezeně)', 'Do 10 atributů', 'Do 25 atributů', 'Jen pro 1 tabulku'], 0, 'V testu 2013 „nad 25 atributů“ škrtl; na konzultaci řekl „neomezeně“. Na písemce napiš „nad 25 atributů, tj. neomezeně (rozsáhlé domény)“.', { exam: 1 }),
      mc('Co v Chenově E-R diagramu znázorňuje obdélník?', ['Entitní množinu', 'Vztahovou množinu', 'Atribut', 'Primární klíč'], 0, 'Obdélník = entita, kosočtverec = vztah, puntíky = atributy (plný = primární klíč).'),
      mc('Co znázorňuje kosočtverec (kosodélník)?', ['Vztahovou množinu', 'Entitní množinu', 'Atribut', 'Cizí klíč'], 0, 'Vztah mezi dvěma entitními množinami.'),
      mc('Kolik výsledných (fyzických) tabulek vznikne minimálně při realizaci vztahu M:N?', ['3', '1', '2', '4'], 0, 'Zkouška 2014: 1:1 → stačí 1, 1:N → min. 2, M:N → min. 3 (vazební tabulka).', { exam: 1 }),
      mc('Kolik tabulek vznikne minimálně při realizaci vztahu 1:N?', ['2', '1', '3', '0'], 0, '1:N – nejčastější, min. 2 relace.', { exam: 1 }),
      mc('Kolik tabulek stačí při realizaci vztahu 1:1?', ['1', '2', '3', 'vždy 4'], 0, '1:1 – stačí 1 relace.', { exam: 1 }),
      mc('Kardinalita, která umožňuje volitelný počet koncových tabulek, je…', ['1:M', '1:1', 'M:N', '0:0'], 0, 'Zkouška 2016 (ústní: „u jakého typu můžeme měnit počet vazeb“ – u 1:N min. 2, max. 3).', { exam: 1 }),
      mc('Co znamená přerušovaná spojnice v E-R diagramu?', ['Nepovinnost vztahu', 'Vztah M:N', 'Cizí klíč', 'Chybu modelu'], 0, 'Např. ne každý student musí studovat určitý předmět.'),
      fill('Doplň: „Interní schéma popisuje ________ uložení dat.“', ['fyzick', 'fyzicke'], 'Zkouška 2014. Interní (fyzická) úroveň popisuje, jak jsou data fyzicky uložena.', { exam: 1 }),
      mc('Kdo pracuje na úrovni schématu a kdo na úrovni subschématu?', ['Schéma: správce/tvůrce databáze; subschéma: uživatel (aplikační programátor)', 'Schéma: uživatel; subschéma: správce', 'Oba: jen programátor SŘBD', 'Schéma: zákazník; subschéma: nikdo'], 0, 'Zkouška 2016. Subschéma = pohled uživatele jen na tu část dat, na kterou má pravomoc.', { exam: 1 }),
      mc('Jaké jsou tři úrovně architektury báze dat?', ['Fyzická (interní), konceptuální, uživatelská (externí)', 'SQL, PL/SQL, SQL*Plus', 'DDL, DML, DCL', '1NF, 2NF, 3NF'], 0, 'Třístupňová architektura.'),
      mc('Co je chybou při návrhu E-R diagramu?', ['Vazba propojující víc než 2 entitní množiny a zbytečná složitost', 'Pojmenování entity podstatným jménem', 'Vyznačení primárního klíče', 'Použití vztahu 1:N'], 0, 'Možné chyby: vyznačení cizích klíčů, vazba přes víc než 2 entity, překombinovanost.'),
      mc('DBS (databázový systém) je…', ['DB + SŘBD (databáze + systém řízení báze dat)', 'jen SŘBD', 'SQL + tabulky', 'jen data'], 0, 'Ústní 2016: „napsat rovnici DBS = DB + SŘBD“.', { exam: 1 })
    ] },
    { id: 'teo3', name: 'Teorie ke zkoušce', items: [
      fill('Definice „Každý údaj je logicky dosažitelný pomocí kombinace názvu tabulky, sloupce a hodnoty primárního klíče“ představuje Coddovo pravidlo (uveď název):', ['pristup', 'pravidlo pristupu', 'zajistujici pristup'], 'Pravidlo zajišťující přístup (pravidlo přístupu). Padá skoro každý rok.', { exam: 1 }),
      fill('Doplň: zpracování hromadných dat, které bezprostředně následovalo po agendovém, se nazývá…', ['integrovan'], 'Integrované zpracování dat.', { exam: 1 }),
      mc('Co se změnilo u integrovaného zpracování oproti agendovému a co zůstalo stejné?', ['Vzrostla integrovanost dat (agendy sdílí soubory), ale nezávislost programů na datech zůstala stejná', 'Vzrostla nezávislost programů na datech', 'Nic se nezměnilo', 'Data přestala být redundantní'], 0, 'Zkouška 2016.', { exam: 1 }),
      fill('Definice: „pravidla vymezující nezbytnou korektnost uložených dat a rozhodující o proveditelnosti aktualizačních operací“ jsou…', ['integritni omezeni', 'integritni'], 'Integritní omezení (IO). Zkouška 2013.', { exam: 1 }),
      fill('Jak se souhrnně nazývá pravidlo, které kontroluje správnost vkládaných dat?', ['datova integrita', 'integrita'], 'Datová integrita. Zkouška 2016.', { exam: 1 }),
      mc('S čím souvisí a co zabezpečuje referenční integrita?', ['Garantuje korektnost vztahů mezi logicky souvisejícími tabulkami (cizí klíče)', 'Jedinečnost primárního klíče', 'Rozsah hodnot sloupce', 'Šifrování spojení'], 0, 'Zkouška 2016. Udržuje se zakázáním (restrikce), nastavením NULL nebo kaskádově.', { exam: 1 }),
      mc('Jak lze udržet referenční integritu při mazání nadřízeného záznamu?', ['Restrikcí (zakázat), nastavením NULL do cizích klíčů nebo kaskádově', 'Jen příkazem COMMIT', 'Vytvořením pohledu', 'Nijak'], 0, 'Ústní otázka (Vostrý/skripta): tři způsoby.'),
      mc('V čem spočívá hlavní výhoda logické nezávislosti dat pro programátora?', ['Změna struktury (schématu) databáze nevynucuje změnu programu', 'Program běží rychleji', 'Data se nemusí zálohovat', 'Není nutné SQL'], 0, 'Zkouška 2014. Aplikační pohled je izolován od změn ve schématu.', { exam: 1 }),
      mc('Fyzická nezávislost dat znamená, že…', ['aplikace je izolována od změn fyzické struktury uložení dat', 'data jsou na více serverech', 'tabulky nemají vztahy', 'nelze měnit data'], 0, 'Coddovo pravidlo fyzické a logické nezávislosti dat.'),
      mc('Relačně úplný dotazovací jazyk…', ['umožňuje definovat všechny operace relační algebry', 'obsahuje procedury a proměnné', 'umí jen SELECT', 'nepoužívá tabulky'], 0, 'Zkouška 2016 i ústní.', { exam: 1 }),
      mc('Co nelze v (čistém) SQL definovat?', ['Vlastní funkce a proměnné – na to je PL/SQL', 'Tabulky', 'Pohledy', 'Práva'], 0, 'Kritika SQL ze skript.', { exam: 1 }),
      mc('Coddovo pravidlo relačního katalogu říká, že…', ['systémové informace o struktuře DB jsou uloženy stejně jako data – v tabulkách', 'katalog je textový soubor', 'každá tabulka má katalog', 'katalog smí číst jen správce'], 0, 'Katalog = tabulky s metadaty.'),
      mc('Které informace NEzjistíš ze systémového (relačního) katalogu?', ['Hodnotu stipendia konkrétního studenta', 'Názvy tabulek', 'Sloupce a jejich datové typy', 'Uživatele a jejich práva'], 0, 'Zkouška 2016: „4 druhy informací z katalogu“ – tabulky, sloupce a typy, uživatelé a práva, pohledy/indexy/omezení.', { exam: 1 }),
      mc('Jak je v Oracle vnitřně interpretován datový typ DATE?', ['Jako datum i čas v číselné podobě (století, rok, měsíc, den, hodina, minuta, sekunda)', 'Jako text DD.MM.RRRR', 'Jen jako rok', 'Jako počet milisekund od roku 1970'], 0, 'Zkouška 2016. DATE v Oracle vždy nese i čas.', { exam: 1 }),
      mc('Co udělá v SQL*Plus BREAK ON TypKlece SKIP 2?', ['Při výpisu potlačí opakování hodnot TypKlece a při změně hodnoty vloží 2 prázdné řádky', 'Přeruší dotaz po 2 řádcích', 'Seřadí podle TypKlece', 'Smaže 2 řádky'], 0, 'Formátování výstupu – objevilo se na zkoušce 2013.', { exam: 1 }),
      mc('Který příkaz SQL*Plus vypíše obsah příkazového bufferu?', ['LIST', 'RUN', 'INPUT', 'DEL'], 0, 'LIST vypíše, RUN vypíše a provede, DEL smaže aktuální řádek, INPUT přidává řádky.'),
      mc('Do které skupiny SQL příkazů patří GRANT a REVOKE?', ['DCL – řízení přístupu', 'DDL – definice dat', 'DML – manipulace s daty', 'TCL – transakce'], 0, 'DDL: CREATE/ALTER/DROP, DML: SELECT/INSERT/UPDATE/DELETE, DCL: GRANT/REVOKE.'),
      mc('Které z následujících NENÍ Coddovo pravidlo?', ['Pravidlo povinného řazení řádků', 'Pravidlo přístupu', 'Pravidlo relačního katalogu', 'Pravidlo nezávislosti dat na distribuci'], 0, 'Další: informační pravidlo, zpracování neznámých hodnot, pohledů, operací, fyzické a logické nezávislosti, nezávislosti na IO.'),
      mc('Co je vždy výhodou SQL (kritika SQL)?', ['Přenositelnost aplikací a nižší náklady na zaškolení', 'Možnost definovat vlastní funkce', 'Logická konstrukce výrazů', 'Žádná duplicita konstruktů'], 0, 'Nevýhody: nelogická konstrukce, WHERE vs HAVING, duplicita konstruktů, nejde definovat funkce.'),
      mc('Jaké problémy způsobí redundance dat, pokud pomineme velikost souborů?', ['Problém konzistence – při změně je nutné přepsat všechny výskyty', 'Žádné', 'Nelze použít indexy', 'Nelze vytvořit pohled'], 0, 'Zkouškové otázky.', { exam: 1 })
    ] }
  ] }
];

const LEVELS = [[0, 'Začátečník'], [100, 'Učeň'], [300, 'Pokročilý'], [700, 'Znalec'], [1200, 'Expert'], [2000, 'Mistr databází']];
export { DB, SECTIONS, LEVELS };
