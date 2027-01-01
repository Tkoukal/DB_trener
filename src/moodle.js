/* Sekce „Nemocnice z Moodle“: databáze hospital (DBS portál, Lab 3 a 4) a doctors_office (cvičení SQL),
   plus oficiální pravidla zkoušky z BIE-DBS Cookbooku (slidy vyučujícího, odkaz v Moodle ČZU). */
import { HOSP_TABLES as H, OFFICE_TABLES as O } from './hospital.js';

const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const fill = (q, a, ex, x = {}) => ({ t: 'fill', q, a, ex, ...x });
const sql = (q, tb, sol, ex, x = {}) => ({ t: 'sql', q, tb, sol, ex, ...x });
const ra = (q, tb, sol, ex, x = {}) => ({ t: 'ra', q, tb, sol, ex, ...x });
const PD = ['PAT', 'DOC'], PV = ['PAT', 'VIS'], VD = ['VIS', 'DOC'];

export const MOODLE_INFO = {
  source: 'Z Moodle ČZU (kurz Databázové systémy) a ze slidů BIE-DBS Cookbook, na které Moodle odkazuje jako na „Důležité milníky“ a „Tabulku závěrečného hodnocení“.',
  points: [
    ['Semestrálka – 1. iterace', '5 b', 'Název, popis řešeného problému (aspoň 200 slov) a 3 dotazy v přirozeném jazyce.'],
    ['Semestrálka – 2. iterace', '15 b', 'Konceptuální schéma (aspoň 8 entit), diskuse smyček a 10 dotazů slovy, mezi nimi aspoň jeden z kategorie C („pouze“) a D1.'],
    ['Semestrálka – 3. iterace', '30 b', 'Hotová práce: 25 dotazů, aspoň 10 v RA, pokrytí všech povinných kategorií SQL.'],
    ['Midterm (u nás ústní)', '20 b, minimum 8', 'Konceptuální modelování, převod ER → RA/SQL, dotazy v RA. Kdo má méně než 8 bodů, má F.'],
    ['Zkouška', '30 b, minimum 10', 'Teorie, konceptuální modelování, převod ER do relačního modelu, RA, SQL, klíče a tranzitivní uzávěr, ACID.']
  ],
  grades: [['≥ 90', 'A (1)'], ['80–89', 'B (2)'], ['70–79', 'C (2)'], ['60–69', 'D (3)'], ['50–59', 'E (3)'], ['< 50 nebo < 8 b z midtermu', 'F (4)']],
  topics: ['Tvorba konceptuálního schématu', 'Transformace schématu (ER → tabulky)', 'Relační algebra', 'SQL (DML, DDL)', 'Teorie: konceptuální modelování, RA v psané formě, normální formy (poznat a převést), klíče a tranzitivní uzávěr, transakce (diagram, ACID, izolace), fyzické uložení dat'],
  tips: [
    'Minimum musíš mít v každé oblasti zvlášť. Dobrý celkový výsledek nevyváží výpadek v jedné oblasti, a pak se zkouška opakuje.',
    'RA se píše v notaci editoru na DBS portálu: R(podmínka), R[A,B], R[A->B], *, <*, !<*, ×, ∪, ∩, \\, ÷. Učebnicovou notaci σ, π, ⋈ editor nezná.',
    'Selekce ( ) a projekce [ ] se váže jen k relaci těsně před ní. Na výsledek spojení ji dáš přes složené závorky: {PAT<*VIS}[PNA]. Zápis PAT<*VIS[PNA] promítá jen VIS.',
    'Hodnoty v apostrofech rozlišují velká a malá písmena: \'SCOTT\', \'Jones\', \'orthoped\'. Názvy tabulek a sloupců ne.',
    'Negaci („nikdy“, „žádný“) dělej rozdílem nebo antispojením, nikdy podmínkou !=. „Všechny“ = dělení ÷ nebo dvojitá negace.',
    'Před ∪, ∩, \\ a ÷ nejdřív promítni, aby obě strany měly stejné sloupce.',
    'Výraz si na portálu ověř tlačítky „Translate RA to SQL“ a „Execute“. Cvičná databáze hospital: uživatel i heslo ra_hospital.',
    'Studijní základ je učebnice BIE-DBS Cookbook. Na cvičení navíc doporučuje aplikaci github.com/DarkKoNO/DBS_czu.'
  ]
};

export const HOSPITAL_SECTION = { id: 'hs', name: 'Nemocnice z Moodle (DBS portál)', desc: 'Databáze hospital z Labu 3 a 4 a ordinace ze cvičení SQL. Relační algebra přesně v notaci editoru na DBS portálu, od selekce po dělení, a k tomu SQL.', lessons: [
  { id: 'hs1', name: 'Hospital: selekce a projekce', items: [
    mc('Jak se v editoru na DBS portálu zapíše projekce na sloupce PNA a PID?', ['PAT[PNA,PID]', 'PAT(PNA,PID)', 'π PNA,PID (PAT)', 'PAT{PNA,PID}'], 0, 'Hranaté závorky = projekce (sloupce), kulaté = selekce (řádky), složené = priorita. Řecká písmena editor nezná.'),
    ra('Vypiš všechny specializace doktorů.', ['DOC'], 'DOC[SPE]', 'Projekce. Duplicity zmizí samy, výsledek je množina: dentist, face-lifter, internist, orthoped.'),
    ra('Vypiš jména ortopedů.', ['DOC'], "{DOC(SPE='orthoped')}[DNA]", "Nejdřív selekce (SPE='orthoped'), pak projekce [DNA]. Výsledek: Blake, King."),
    ra('Vypiš jméno a PID pacienta JAMES.', ['PAT'], "PAT(PNA='JAMES')[PNA,PID]", 'Jména jsou v databázi velkými písmeny, hodnoty rozlišují velikost písmen.'),
    ra('Vypiš PID pacientů ALLEN nebo MARTIN.', ['PAT'], "{PAT(PNA='ALLEN' ∨ PNA='MARTIN')}[PID]", '∨ = nebo. Výsledek: 1 a 3.'),
    ra('Vypiš jména a adresy pacientů narozených před 1. 1. 1920.', ['PAT'], "PAT(PDB<'01.01.1920')[PNA,PAD]", "Datum se na cvičení píše '01.01.1920' (DD.MM.RRRR). Výsledek: MARTIN, Butcher Street 77."),
    ra('Vypiš DID doktorů z návštěv 12. 6. 1995 s diagnózou D1 nebo D2.', ['VIS'], "VIS(DVI='06/12/1995 00:00:00' ∧ (DIA='D1' ∨ DIA='D2'))[DID]", "V materiálech z Labu 3 je datum zapsané '06/12/1995 00:00:00'. Kulaté závorky uvnitř podmínky určují, co patří k ∨. Výsledek: 3 (Ford)."),
    ra('Vypiš ID a jména ortopedů, sloupce pojmenuj KOD a ORTOPED.', ['DOC'], "{DOC(SPE='orthoped')}[DID->KOD, DNA->ORTOPED]", 'Přejmenování se píše přímo v projekci: [stary->novy].'),
    ra('Vypiš všechny doktory se jménem King (všechny atributy).', ['DOC'], "DOC(DNA='King')", 'Selekce bez projekce nechá všechny sloupce.'),
    mc('Čím se v editoru mění priorita operací?', ['Složenými závorkami { }', 'Kulatými závorkami ( )', 'Hranatými závorkami [ ]', 'Nijak, vždy zleva doprava'], 0, 'Kulaté jsou pro selekci (a uvnitř podmínky), hranaté pro projekci. Prioritu měníš jen pomocí { }.', { exam: 1 }),
    mc('Co ve skutečnosti udělá výraz PAT<*VIS[PNA,PID]?', ['Projekci se pokusí použít jen na VIS, takže skončí chybou nebo dá jiný výsledek', 'Vypíše jména a PID pacientů s návštěvou', 'Vypíše pacienty bez návštěvy', 'Nejdřív spojí, pak promítne'], 0, 'Projekce se váže jen k relaci těsně před ní. Správně je {PAT<*VIS}[PNA,PID].', { exam: 1 })
  ] },
  { id: 'hs2', name: 'Hospital: spojení a množiny', items: [
    ra('Pro pacienty WARD (2) a JAMES (7) vypiš všechny kombinace s ortopedy (PID, PNA, DID, DNA).', PD, "PAT(PID=2 ∨ PID=7)[PID,PNA] × DOC(SPE='orthoped')[DID,DNA]", 'Kartézský součin spáruje každý řádek s každým: 2 × 2 = 4 dvojice.'),
    ra('Vypiš jména internistů, které navštívil pacient SCOTT.', H, "{{PAT(PNA='SCOTT')*VIS}*DOC(SPE='internist')}[DNA]", 'Přirozené spojení přes PID a DID. Výsledek: Smith.'),
    ra('Vypiš jména a adresy pacientů doktora Jonese.', H, "{PAT*{VIS*DOC(DNA='Jones')}}[PNA,PAD]", 'Výsledek: ALLEN, SCOTT, WARD.'),
    ra('Vypiš jména a adresy pacientů s diagnózou D3 nebo D4.', PV, "{PAT*VIS(DIA='D3' ∨ DIA='D4')}[PNA,PAD]", 'Selekce je jen na VIS, pak spojení s PAT a projekce.'),
    ra('Vypiš jména doktorů, kteří stanovili diagnózu D3. Sloupec pojmenuj Doktor.', VD, "{VIS(DIA='D3') * DOC}[DNA->Doktor]", 'Totéž dá {VIS * DOC}(DIA=\'D3\')[DNA->Doktor]. Výsledek: Blake, King, Smith.'),
    ra('Vypiš dvojice jmen pacientů, kteří bydlí na stejné adrese (každou dvojici jen jednou), a tu adresu.', ['PAT'], '{{PAT[PID->id1,PNA->name1,PAD->address1] × PAT[PID->id2,PNA->name2,PAD->address2]}(address1=address2 ∧ id1<id2)}[name1,name2,address1]', 'Spojení tabulky se sebou: nejdřív přejmenuj sloupce, pak součin a selekce. id1<id2 vyřadí dvojice se sebou samým a otočené dvojice.', { hard: 1, out: '**jen tři sloupce**: jméno prvního pacienta, jméno druhého pacienta a společnou adresu. Jak je pojmenuješ, je na tobě.' }),
    ra('Θ-spojením (R[podmínka]S) vypiš jména pacientů a data jejich návštěv.', PV, '{PAT[PAT.PID=VIS.PID]VIS}[PNA,DVI]', 'Když mají obě relace stejný atribut, píšeš ho s názvem relace: PAT.PID.'),
    ra('Vypiš PID pacientů, kteří někdy měli diagnózu D1 nebo D2 (použij sjednocení).', ['VIS'], "VIS(DIA='D1')[PID] ∪ VIS(DIA='D2')[PID]", 'Sjednocení. Totéž by dala jedna selekce s ∨.'),
    ra('Vypiš PID pacientů, kteří měli diagnózu D1 i D2 (každou při jiné návštěvě).', ['VIS'], "VIS(DIA='D1')[PID] ∩ VIS(DIA='D2')[PID]", "Průnik. Selekce VIS(DIA='D1' ∧ DIA='D2') nefunguje, podmínka se hodnotí pro jeden řádek. Výsledek: 1, 7, 9."),
    ra('Vypiš jména pacientů, kteří byli u ortopeda i u internisty.', H, "{PAT*{VIS*DOC(SPE='orthoped')}}[PNA] ∩ {PAT*{VIS*DOC(SPE='internist')}}[PNA]", 'Průnik dvou množin jmen.'),
    ra('Vypiš PID pacientů, kteří měli diagnózu D1, ale nikdy neměli D2.', ['VIS'], "VIS(DIA='D1')[PID] \\ VIS(DIA='D2')[PID]", 'Rozdíl. Výsledek: 2, 3, 4.'),
    mc('Proč se před sjednocením, průnikem a rozdílem skoro vždy dělá projekce?', ['Obě strany musí mít stejné (kompatibilní) sloupce', 'Kvůli rychlosti', 'Aby zmizely duplicity', 'Není to potřeba'], 0, 'Množinové operace vyžadují kompatibilní schémata.')
  ] },
  { id: 'hs3', name: 'Hospital: polospojení a negace', items: [
    ra('Vypiš doktory (všechny atributy), kteří měli aspoň jednu návštěvu.', VD, 'DOC<*VIS', 'Levé polospojení: řádky DOC, které mají partnera ve VIS. Výsledek má jen sloupce DOC.'),
    ra('Vypiš jména a PID pacientů, kteří měli návštěvu.', PV, '{PAT<*VIS}[PNA,PID]', 'Projekci dej až na výsledek v { }.'),
    ra('Vypiš jména doktorů, kteří ještě neměli žádnou návštěvu. Sloupec pojmenuj „LAZY MAN“.', VD, '{DOC!<*VIS}[DNA->"LAZY MAN"]', 'Antispojení !<* = řádky bez partnera. Název s mezerou dej do uvozovek. Výsledek: Simon.'),
    ra('Vypiš pacienty (všechny atributy), kteří nemají žádnou návštěvu.', PV, 'PAT!<*VIS', 'Výsledek: CLARK.'),
    ra('Θ-polospojením vypiš doktory, kteří měli aspoň jednu návštěvu.', VD, 'DOC<DOC.DID=VIS.DID]VIS', 'Θ-polospojení zleva: R<podmínka]S. Výsledek je stejný jako DOC<*VIS.'),
    ra('Θ-antispojením vypiš doktory bez návštěvy.', VD, 'DOC!<DOC.DID=VIS.DID]VIS', 'Θ-antispojení zleva: R!<podmínka]S.'),
    ra('Pravým antispojením vypiš doktory bez návštěvy (zprava, VIS vlevo).', VD, 'VIS!*>DOC', 'R!*>S vrátí řádky S, které nemají partnera v R.'),
    ra('Vypiš PID pacientů, kteří nenavštívili žádného ortopeda. Patří sem i pacienti bez návštěv.', VD.concat('PAT'), "PAT[PID] \\ {VIS*DOC(SPE='orthoped')}[PID]", 'Všichni pacienti KROMĚ těch, kdo u ortopeda byli. Výsledek: 2, 6, 8.'),
    ra('Vypiš PID pacientů, kteří nějakou návštěvu mají, ale žádnou u ortopeda.', VD, "VIS[PID] \\ {VIS*DOC(SPE='orthoped')}[PID]", 'Stejné jako minule, jen se začíná od VIS[PID]. CLARK sem nepatří. Výsledek: 2, 6.'),
    ra('Vypiš PID pacientů, kteří nikdy neměli diagnózu D1 (jen pacienti s návštěvou).', ['VIS'], "VIS[PID] \\ VIS(DIA='D1')[PID]", "Výraz VIS(DIA!='D1')[PID] je chyba: vrátí i pacienty, kteří D1 měli, ale mají i jinou návštěvu."),
    mc("Proč VIS(DIA!='D1')[PID] neřeší úlohu „pacienti, kteří nikdy neměli D1“?", ['Podmínka platí pro jednotlivé návštěvy, takže projde i pacient, který D1 měl a má i jinou návštěvu', 'Operátor != v editoru neexistuje', 'Chybí složené závorky', 'Řeší, je to správně'], 0, 'Negace přes celý soubor řádků jde jen rozdílem nebo antispojením.', { exam: 1 }),
    ra('Vypiš PID pacientů, kteří nenavštívili některého z ortopedů (aspoň jednoho vynechali).', H, "{{PAT[PID] × DOC(SPE='orthoped')[DID]} \\ VIS[PID,DID]}[PID]", '∃¬ „některý ne“: vytvoř všechny dvojice pacient–ortoped a odečti ty, které ve VIS opravdu jsou.', { hard: 1 }),
    mc('Co je na cvičení „left natural semijoin“ R<*S?', ['Řádky R, které mají partnera v S; výsledek má jen sloupce R', 'SQL LEFT OUTER JOIN doplňující NULL', 'Všechny řádky R i S', 'Řádky R bez partnera v S'], 0, 'Přednáška ho občas nazývá „left join“, ale vnější spojení RA nemá.')
  ] },
  { id: 'hs4', name: 'Hospital: „pouze“ a „všechny“', items: [
    ra('Vypiš jména a adresy pacientů, které ošetřil pouze doktor Jones.', H, "{{PAT*{VIS*DOC(DNA='Jones')}}[PNA,PAD]} \\ {{PAT*{VIS*{DOC(DNA!='Jones')}}}[PNA,PAD]}", 'Kategorie C („pouze“): ošetření Jonesem KROMĚ těch, které ošetřil i někdo jiný. Výsledek: WARD.', { exam: 1 }),
    ra('Pomocí antispojení vypiš PID pacientů, které ošetřil pouze doktor Jones.', VD, "VIS[PID] \\ {VIS[PID,DID] !<* DOC(DNA='Jones')[DID]}[PID]", 'Návštěvy, které NEJSOU u Jonese, odečti od všech pacientů s návštěvou. Výsledek: 2.'),
    ra('Vypiš PID pacientů, kteří navštívili všechny ortopedy.', VD, "VIS[PID,DID] ÷ DOC(SPE='orthoped')[DID]", 'Kategorie D („všechny“) → dělení. Dělenec (PID, DID), dělitel (DID). Výsledek: 1, 7.', { exam: 1 }),
    ra('Bez operátoru ÷ (dvojitou negací) vypiš PID pacientů, kteří navštívili všechny ortopedy.', VD, "VIS[PID] \\ {{VIS[PID] × DOC(SPE='orthoped')[DID]} \\ VIS[PID,DID]}[PID]", 'Pacienti KROMĚ těch, kteří některého ortopeda vynechali.', { hard: 1 }),
    ra('Vypiš PID pacientů, kteří navštívili všechny doktory, kteří už někoho ošetřili.', ['VIS'], 'VIS[PID,DID] ÷ VIS[DID]', 'Dělitel bereš z VIS, takže Simon (bez návštěv) do něj nepatří. Výsledek: 1 (ALLEN).'),
    ra('Vypiš jména pacientů z adresy Wall Street 112, kteří navštívili každého ortopeda.', H, "{PAT(PAD='Wall Street 112')*{VIS*DOC(SPE='orthoped')}}[PNA,DID] ÷ DOC(SPE='orthoped')[DID]", "Úloha z Labu 4 (tam s Pardubicemi, kde vyjde 0 n-tic). Na slajdu je překlep 'othoped'. Výsledek: ALLEN."),
    ra('Vypiš všechny údaje pacienta, který navštívil všechny internisty, spolu s jeho návštěvami u nich a údaji o doktorech.', H, "{{VIS[PID,DID] ÷ DOC(SPE='internist')[DID]}*PAT}*VIS*DOC(SPE='internist')", 'Nejdřív dělení (kdo), pak spojení zpět s PAT, VIS a DOC. Výsledek: ALLEN s návštěvami u Forda a Smithe.', { hard: 1 }),
    ra('S mezikroky vypiš jména ortopedů: na prvním řádku ulož ortopedy do X (X := …), na druhém promítni jména.', ['DOC'], "X := DOC(SPE='orthoped')\nX[DNA]", 'Editor přijímá přiřazení X := výraz, každé na vlastním řádku. Poslední řádek je výsledek.'),
    mc('Proč dotaz PAT*{VIS[PID,DID] ÷ DOC[DID]} („pacienti u všech doktorů“) vrátí prázdnou relaci?', ['Doktora Simona nenavštívil nikdo, takže nikdo nemá „všechny“ doktory', 'Chybí projekce na PAT', 'Dělení v editoru nefunguje', 'Protože CLARK nemá návštěvu'], 0, 'Dělitel obsahuje i Simona. Když chceš jen doktory s návštěvou, vezmi dělitel z VIS[DID].'),
    mc('Jaký je rozdíl mezi „nebyl u žádného ortopeda“ a „nebyl u některého ortopeda“?', ['¬∃ (žádný) vs ∃¬ (aspoň jednoho vynechal)', 'Žádný, je to totéž', 'První je dělení, druhé průnik', 'První je polospojení, druhé součin'], 0, 'V přehledu vzorů z kuchařky jsou to D6 a D7. U obou si ještě rozmysli, jestli do výsledku patří pacienti bez návštěv.', { exam: 1 }),
    mc('Co platí pro dělení R ÷ S?', ['Všechny atributy S musí být v R a výsledek má jen „přebývající“ atributy R', 'R a S musí mít stejné sloupce', 'Výsledek má sloupce R i S', 'S musí být prázdná'], 0, 'Obě strany před dělením promítni: VIS[PID,DID] ÷ DOC(…)[DID].')
  ] },
  { id: 'hs5', name: 'Hospital v SQL', items: [
    sql('Vypiš každou specializaci doktorů jen jednou.', ['DOC'], 'SELECT DISTINCT SPE FROM DOC;', 'Překlad RA do SQL na portálu vždy používá SELECT DISTINCT, protože relace je množina.', { eq: 'DOC[SPE]' }),
    sql('Vypiš pacienty (všechny sloupce), kteří nemají žádnou návštěvu. Použij NOT EXISTS.', PV, 'SELECT * FROM PAT p WHERE NOT EXISTS (SELECT * FROM VIS v WHERE v.PID = p.PID);', 'Antispojení !<* se do SQL překládá jako NOT EXISTS, polospojení <* jako EXISTS.', { eq: 'PAT!<*VIS' }),
    sql('Vypiš doktory (všechny sloupce), kteří měli aspoň jednu návštěvu. Použij EXISTS.', VD, 'SELECT * FROM DOC d WHERE EXISTS (SELECT * FROM VIS v WHERE v.DID = d.DID);', 'Polospojení DOC<*VIS v SQL.', { eq: 'DOC<*VIS' }),
    sql('Ke každému doktorovi vypiš DNA a počet jeho návštěv jako POCET. Doktor bez návštěv bude mít 0.', VD, 'SELECT d.DNA, COUNT(v.PID) AS POCET FROM DOC d LEFT JOIN VIS v ON v.DID = d.DID GROUP BY d.DID, d.DNA;', 'LEFT JOIN nechá i Simona. COUNT(v.PID) nepočítá NULL, takže mu vyjde 0. Tohle v RA nejde, RA nemá agregace ani vnější spojení.'),
    sql('Vypiš DNA a celkovou cenu návštěv (součet PRI) u každého doktora jako CELKEM, seřazeno od nejvyšší.', VD, 'SELECT d.DNA, SUM(v.PRI) AS CELKEM FROM DOC d JOIN VIS v ON v.DID = d.DID GROUP BY d.DID, d.DNA ORDER BY CELKEM DESC;', 'SUM ignoruje NULL. ORDER BY … DESC = sestupně.', { ord: 1 }),
    sql('Vypiš diagnózy, které se vyskytly více než pětkrát, a jejich počet.', ['VIS'], 'SELECT DIA, COUNT(*) FROM VIS GROUP BY DIA HAVING COUNT(*) > 5;', 'Podmínka na skupinu patří do HAVING, ne do WHERE.'),
    sql('Jaká je průměrná cena (PRI) návštěv typu H?', ['VIS'], "SELECT AVG(PRI) FROM VIS WHERE TYP = 'H';", 'AVG počítá jen vyplněné hodnoty.'),
    sql('Vypiš jména doktorů, u kterých byl pacient ALLEN v roce 1997.', H, "SELECT DISTINCT d.DNA FROM PAT p JOIN VIS v ON v.PID = p.PID JOIN DOC d ON d.DID = v.DID WHERE p.PNA = 'ALLEN' AND EXTRACT(YEAR FROM v.DVI) = 1997;", 'PostgreSQL: EXTRACT(YEAR FROM datum). Výsledek: Blake, King.'),
    sql('Vypiš PID pacientů, kteří navštívili všechny ortopedy. Použij dvojité NOT EXISTS.', VD, "SELECT DISTINCT v.PID FROM VIS v WHERE NOT EXISTS (SELECT * FROM DOC d WHERE d.SPE = 'orthoped' AND NOT EXISTS (SELECT * FROM VIS v2 WHERE v2.PID = v.PID AND v2.DID = d.DID));", '„Neexistuje ortoped, u kterého by pacient nebyl.“ To je dělení přeložené do SQL.', { eq: "VIS[PID,DID] ÷ DOC(SPE='orthoped')[DID]", hard: 1 }),
    sql('Vypiš jména a data narození pacientů narozených před rokem 1940, od nejstaršího.', ['PAT'], "SELECT PNA, PDB FROM PAT WHERE PDB < '1940-01-01' ORDER BY PDB;", 'Data se porovnávají jako data, nejstarší je nejmenší datum.', { ord: 1 }),
    mc('Co z následujícího SQL umí, ale relační algebra ne?', ['Agregace (SUM, AVG), řazení a vnější spojení', 'Spojení dvou tabulek', 'Rozdíl množin', 'Výběr řádků podle podmínky'], 0, 'RA je jen dotazovací jazyk bez agregací, řazení a vnějších spojení. Proto je SQL „silnější“.', { exam: 1 })
  ] },
  { id: 'hs6', name: 'Ordinace: SQL ze cvičení', items: [
    sql('Vypiš jména, příjmení a datum narození doktorů starších 40 let k 26. 10. 2005, od nejmladšího.', ['DOCTOR'], "SELECT FIRSTNAME, SURNAME, BIRTHDATE FROM DOCTOR WHERE BIRTHDATE < '1965-10-26' ORDER BY BIRTHDATE DESC;", 'Starší než 40 let k 26. 10. 2005 = narozen před 26. 10. 1965. Nejmladší má nejpozdější datum, proto DESC.', { ord: 1 }),
    sql('Které specializace lze nalézt v Praze? (adresa začíná „Praha“)', ['DOCTOR'], "SELECT DISTINCT SPECIALIZATION FROM DOCTOR WHERE ADDRESS LIKE 'Praha%';", 'LIKE a % = libovolný zbytek. Výsledek: practicioner, surgeon.'),
    sql('Kolik bodů celkem nashromáždili psychologové? Sloupec pojmenuj „Celkem bodu“.', ['DOCTOR'], "SELECT SUM(POINTS) AS \"Celkem bodu\" FROM DOCTOR WHERE SPECIALIZATION = 'psychologist';", 'Alias s mezerou dej do uvozovek. Výsledek: 1500.'),
    sql('Kolik bodů celkem nashromáždili praktičtí lékaři (practicioner) starší 40 let k 26. 10. 2005?', ['DOCTOR'], "SELECT SUM(POINTS) FROM DOCTOR WHERE SPECIALIZATION = 'practicioner' AND BIRTHDATE < '1965-10-26';", 'Davidson (50) a Jan Novák (200) = 250.'),
    sql('Kolik bodů průměrně nashromáždily jednotlivé specializace? Sloupec pojmenuj Prumerne.', ['DOCTOR'], 'SELECT SPECIALIZATION, AVG(POINTS) AS Prumerne FROM DOCTOR GROUP BY SPECIALIZATION;', 'Každý neagregovaný sloupec v SELECT musí být v GROUP BY.'),
    sql('Vypiš specializace, které nashromáždily víc než 500 bodů, a jejich součet (GROUP BY a HAVING).', ['DOCTOR'], 'SELECT SPECIALIZATION, SUM(POINTS) AS BODU FROM DOCTOR GROUP BY SPECIALIZATION HAVING SUM(POINTS) > 500;', 'Výsledek: practicioner 650, psychologist 1500.'),
    sql('Které diagnózy diagnostikoval Dr. Asklepios?', O, "SELECT DISTINCT v.DIAGNOSIS FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID WHERE d.SURNAME = 'Asklepios';", 'Spojení přes VISITATION.DOCTOR = DOCTOR.ID.'),
    sql('Vypiš data vyšetření pacienta Milana Zeleného.', O, "SELECT v.VISITDATE FROM PATIENT p JOIN VISITATION v ON v.PATIENT = p.ID WHERE p.FIRSTNAME = 'Milan' AND p.SURNAME = 'Zeleny';", 'Pozor, Zelený je i doktor. Proto filtruj v tabulce PATIENT.'),
    sql('Vypiš jména a příjmení doktorů, kteří už někoho diagnostikovali (bez opakování).', O, 'SELECT DISTINCT d.FIRSTNAME, d.SURNAME FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID;', 'DISTINCT, jinak by se doktor opakoval u každé návštěvy.'),
    sql('Vypiš jména a příjmení pacientů Dr. Jana Nováka.', O, "SELECT p.FIRSTNAME, p.SURNAME FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID JOIN PATIENT p ON p.ID = v.PATIENT WHERE d.FIRSTNAME = 'Jan' AND d.SURNAME = 'Novak';", 'Jméno a příjmení mají doktor i pacient, proto aliasy d. a p.'),
    sql('Vypiš jména, příjmení a data narození pacientů Dr. Jana Nováka, kteří byli 26. 10. 2005 mladší než 30 let.', O, "SELECT p.FIRSTNAME, p.SURNAME, p.BIRTHDATE FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID JOIN PATIENT p ON p.ID = v.PATIENT WHERE d.FIRSTNAME = 'Jan' AND d.SURNAME = 'Novak' AND p.BIRTHDATE > '1975-10-26';", 'Mladší než 30 = narozen po 26. 10. 1975. Výsledek: Michal Čapek, Milan Zelený.'),
    sql('Kolikrát byl u doktora pan Joe Smith?', O, "SELECT COUNT(*) FROM PATIENT p JOIN VISITATION v ON v.PATIENT = p.ID WHERE p.FIRSTNAME = 'Joe' AND p.SURNAME = 'Smith';", 'Výsledek: 2.'),
    sql('Vytvoř pohled PRAKTICI s praktickými lékaři (jméno, příjmení) a jejich diagnózami (diagnóza, datum návštěvy). Pak z něj vyber jen řádky Dr. Asklepia.', O, "CREATE VIEW PRAKTICI AS SELECT d.FIRSTNAME, d.SURNAME, v.DIAGNOSIS, v.VISITDATE FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID WHERE d.SPECIALIZATION = 'practicioner';\nSELECT * FROM PRAKTICI WHERE SURNAME = 'Asklepios';", 'Úloha z CV5. Pohled se chová jako virtuální tabulka, dotaz se uloží, data ne.')
  ] },
  { id: 'hs8', name: 'Klíče a uzávěry', items: [
    mc('Co je uzávěr X+ množiny atributů X?', ['Všechny atributy, které X určuje (přímo i přes další závislosti)', 'Všechny klíče relace', 'Atributy, které určují X', 'Primární klíč doplněný o X'], 0, 'Začni s X, a dokud to jde, přidávej pravé strany závislostí, jejichž levá strana už je celá v uzávěru.', { exam: 1 }),
    mc('Jaký je rozdíl mezi kandidátním klíčem a superklíčem?', ['Kandidátní klíč je minimální, superklíč může obsahovat atributy navíc', 'Žádný', 'Superklíč je vždy jednoatributový', 'Kandidátní klíč může obsahovat NULL'], 0, 'Superklíč určuje všechny atributy. Když z něj nejde nic odebrat, je to kandidátní (minimální) klíč.', { exam: 1 }),
    fill('R(a,b,c,d,e), FD {a→b, b→c, c→d, d→e}. Napiš uzávěr B+ (písmena za sebou, např. xyz).', ['bcde', 'b c d e'], 'B → C → D → E, takže B+ = BCDE. A+ = ABCDE, proto je klíčem A.'),
    fill('R(a,b,c,d,e), FD {a→b, b→c, c→d, d→e}. Jaký je kandidátní klíč?', ['a'], 'A+ = ABCDE. Superklíče jsou třeba AB, AC nebo ABCDE.'),
    fill('R(a,b,c,d,e), FD {a→b, d→e}. Jaký je kandidátní klíč? (písmena za sebou)', ['acd', 'a c d'], 'C se nedá odvodit ničím, A a D taky ne. ACD+ = ABCDE.'),
    mc('R(a,b,c,d,e), FD {c→de, a→c, e→a, d→b}. Které atributy jsou kandidátní klíče?', ['A, C i E', 'Jen A', 'Jen C', 'CD'], 0, 'A+ = ACDEB, C+ = CDEAB, E+ = EACDB. B+ = B a D+ = DB klíče nejsou.', { hard: 1 }),
    fill('R(a,b,c,d,e,f), FD {f→ab, f→e, a→f}. Napiš uzávěr A+ (písmena za sebou v abecedním pořadí).', ['abef', 'a b e f'], 'A → F → A, B, E. C ani D se odvodit nedají.'),
    mc('R(a,b,c,d,e,f), FD {f→ab, f→e, a→f}. Je ACDF kandidátní klíč?', ['Ne, je to superklíč. Kandidátní klíče jsou ACD a CDF', 'Ano, je minimální', 'Není ani superklíč', 'Ano, je to jediný klíč'], 0, 'A a F se navzájem určují, takže stačí jeden z nich. C a D musí být v každém klíči.', { hard: 1 }),
    mc('Co platí podle pravidla sjednocení pro funkční závislosti?', ['a → bc je totéž jako a → b a zároveň a → c', 'a → b a b → c dává c → a', 'Každý atribut určuje sám sebe', 'ab → c znamená a → c'], 0, 'Pravidlo reflexivity je to, že každý atribut určuje sám sebe (a → a). Tranzitivita: a → b a b → c dává a → c.')
  ] },
  { id: 'hs7', name: 'Pravidla zkoušky z Moodle', items: [
    mc('Kolik bodů je za zkoušku podle Cookbooku a jaké je minimum?', ['30 bodů, minimum 10', '60 bodů, minimum 30', '20 bodů, minimum 8', '50 bodů, minimum 25'], 0, '20 bodů s minimem 8 je midterm (u nás ústní), zkouška má 30 bodů s minimem 10.'),
    mc('Co se stane, když máš dost bodů celkem, ale jednu oblast (třeba RA) skoro celou špatně?', ['Zkouška je neúspěšná a opakuje se, minimum se hlídá v každé oblasti', 'Nic, rozhodují celkové body', 'Odečte se 5 bodů', 'Dostaneš E'], 0, 'Cookbook: dobrý celkový výsledek nevyváží výrazný výpadek v jednotlivé oblasti.'),
    mc('Kolik bodů celkem potřebuješ na známku A?', ['Aspoň 90', 'Aspoň 80', 'Aspoň 95', 'Aspoň 85'], 0, 'A ≥ 90, B 80–89, C 70–79, D 60–69, E 50–59, F pod 50 nebo méně než 8 bodů z midtermu.'),
    mc('Kdy dostaneš F, i když máš celkem přes 50 bodů?', ['Když máš z midtermu méně než 8 bodů', 'Když máš ze zkoušky méně než 20 bodů', 'Když neodevzdáš 1. iteraci včas', 'Nikdy'], 0, 'Tabulka závěrečného hodnocení: méně než 49 bodů nebo méně než 8 bodů z midtermu = F.'),
    mc('Která oblast podle Cookbooku NEPATŘÍ mezi okruhy zkouškového testu?', ['Programování triggerů v PL/SQL', 'Klíče a tranzitivní uzávěr', 'Normální formy', 'Transakce a ACID'], 0, 'Okruhy: konceptuální schéma, transformace, RA, SQL (DML, DDL), teorie: modelování, RA psaná forma, normální formy, klíče a uzávěr, transakce, fyzické uložení dat.'),
    mc('Kolik bodů je za semestrální práci celkem (všechny tři iterace)?', ['50 (5 + 15 + 30)', '30', '60', '20'], 0, '1. iterace 5 b, 2. iterace 15 b, 3. iterace 30 b.'),
    mc('Které dva typy dotazů musí pokrýt 2. iterace semestrálky aspoň jedním dotazem?', ['C („pouze“) a D1', 'Agregaci a řazení', 'UNION a INTERSECT', 'Vnořený dotaz a pohled'], 0, 'Kategorie z kuchařky: C = „pouze“, D1–D9 = různé typy existence a „všechny“.'),
    mc('Jak se hodnota textu zapíše v podmínce v editoru RA na DBS portálu?', ["V obyčejných apostrofech a přesně, jak je v databázi: 'Jones'", 'Bez uvozovek: Jones', 'V typografických uvozovkách ‘Jones’', 'Velkými písmeny vždy: JONES'], 0, 'Typografické uvozovky nástroj nebere a hodnoty rozlišují velikost písmen.'),
    mc('Jaká minimální podoba má semestrální práce na ČZU?', ['Aspoň 9 entit (prostá vazební se nepočítá), 10 dotazů v RA a 24 SQL', 'Aspoň 3 tabulky a 5 dotazů', 'Aspoň 20 entit', 'Jen konceptuální schéma'], 0, 'Podle úvodu kurzu v Moodle. 10 dotazů je společných pro RA i SQL.')
  ] }
] };

export const HOSPITAL_INTROS = {
  hs8: [
    { h: 'Uzávěr a klíč', p: 'Uzávěr X+ spočítáš tak, že začneš s X a přidáváš pravé strany závislostí, jejichž levá strana už je celá v uzávěru. Když X+ obsahuje všechny atributy, je X **superklíč**. Když z něj nejde nic odebrat, je to **kandidátní klíč**. Úlohy jsou ze cvičení „uzávěry a klíče“ v Moodle, okruh „Key and Transitive Closure“ je přímo v zadání zkoušky.' },
    { h: 'Rychlý trik', p: 'Atributy, které nejsou na pravé straně žádné závislosti, musí být v **každém** klíči. Například u FD {a→b, d→e} jsou to A, C a D, a ACD už klíčem je.' }
  ],
  hs1: [
    { h: 'Databáze hospital', p: 'Tuhle databázi používají cvičení Lab 3 a Lab 4 na DBS portálu. **PAT** (pacienti: PID, jméno PNA, adresa PAD, telefon PTE, narození PDB), **DOC** (doktoři: DID, jméno DNA, specializace SPE) a **VIS** (návštěvy: PID, DID, datum DVI, diagnóza DIA, typ TYP, cena PRI). Cizí klíče: VIS[PID] ⊆ PAT[PID], VIS[DID] ⊆ DOC[DID].', tb: H },
    { h: 'Notace editoru', p: '`R(podmínka)` = selekce, `R[A,B]` = projekce, `R[A->B]` = přejmenování, `{ }` = priorita. Text a data piš v apostrofech, data jako `\'01.01.1920\'`. Hodnoty rozlišují velikost písmen: `\'SCOTT\'`, `\'orthoped\'`.', ra: "{DOC(SPE='orthoped')}[DNA]" },
    { h: 'Na co se v datech dívat', p: 'CLARK (8) nemá žádnou návštěvu, Simon (6) nikoho neošetřil, WARD byl jen u Jonese (zubař) a ALLEN u všech pěti doktorů, kteří někoho ošetřili. Na těchhle případech se pozná, jestli je dotaz správně.' }
  ],
  hs2: [
    { h: 'Spojení', p: '`R*S` = přirozené spojení přes stejně pojmenované atributy (PAT*VIS přes PID, VIS*DOC přes DID). `R[podmínka]S` = Θ-spojení, `R×S` = kartézský součin. Když mají obě relace stejný atribut, píšeš `PAT.PID`.', ra: "{PAT*{VIS*DOC(DNA='Jones')}}[PNA,PAD]" },
    { h: 'Množinové operace', p: '`∪` sjednocení, `∩` průnik, `\\` rozdíl. Obě strany musí mít stejné sloupce, proto se předtím promítá. „Měl D1 **i** D2“ je průnik, ne selekce s ∧.', ra: "VIS(DIA='D1')[PID] ∩ VIS(DIA='D2')[PID]" }
  ],
  hs3: [
    { h: 'Polospojení a antispojení', p: '`R<*S` = řádky R, které **mají** partnera v S (∃). `R!<*S` = řádky R, které **nemají** partnera (¬∃). Varianty zprava: `*>` a `!*>`. Θ-varianty: `R<p]S`, `R[p>S`, `R!<p]S`, `R![p>S`.', ra: 'DOC!<*VIS' },
    { h: 'Negace rozdílem, ne přes !=', p: 'Podmínka se hodnotí pro **jeden řádek**. „Nikdy neměl D1“ proto nejde napsat jako `VIS(DIA!=\'D1\')`. Správně: všichni KROMĚ těch, kdo D1 měli.', ra: "VIS[PID] \\ VIS(DIA='D1')[PID]" }
  ],
  hs4: [
    { h: '„Pouze“ (kategorie C)', p: 'Ti, kdo splňují X, KROMĚ těch, kdo splňují i něco jiného. Pacienti ošetření pouze Jonesem = ošetření Jonesem minus ošetření někým jiným.', ra: "VIS[PID] \\ {VIS[PID,DID] !<* DOC(DNA='Jones')[DID]}[PID]" },
    { h: '„Všechny“ (kategorie D) = dělení', p: '`R ÷ S`: dělenec (PID, DID), dělitel (DID), výsledek PID. Stejné je to dvojitou negací: pacienti KROMĚ těch, kteří některého vynechali.', ra: "VIS[PID,DID] ÷ DOC(SPE='orthoped')[DID]" },
    { h: 'Mezikroky', p: 'Složitější dotaz můžeš v editoru rozepsat: `X := výraz` na každý řádek, poslední řádek je výsledek. Tady v aplikaci to funguje stejně.' }
  ],
  hs5: [
    { h: 'Z RA do SQL', p: 'Projekce = `SELECT DISTINCT`, selekce = `WHERE`, `*` = `NATURAL JOIN` nebo `JOIN … ON`, `<*` = `EXISTS`, `!<*` = `NOT EXISTS`, `∪ ∩ \\` = `UNION`, `INTERSECT`, `EXCEPT`. Dělení přímý ekvivalent nemá, píše se dvojitým NOT EXISTS.', sql: 'SELECT * FROM DOC d WHERE NOT EXISTS (SELECT * FROM VIS v WHERE v.DID = d.DID);' },
    { h: 'Co umí jen SQL', p: 'Agregace (`COUNT`, `SUM`, `AVG`), `GROUP BY` a `HAVING`, řazení a vnější spojení. Na zkoušce se píše PostgreSQL, např. `EXTRACT(YEAR FROM DVI)`.', sql: 'SELECT d.DNA, COUNT(v.PID) AS POCET FROM DOC d LEFT JOIN VIS v ON v.DID = d.DID GROUP BY d.DID, d.DNA;' },
    { h: 'EXISTS a NOT EXISTS', p: '`EXISTS (vnořený dotaz)` platí, když vnořený dotaz vrátí **aspoň jeden** řádek. `NOT EXISTS` platí, když nevrátí **žádný**. Podmínka uvnitř musí obě tabulky propojit. Příklad: pacienti, kteří měli návštěvu typu H.', sql: "SELECT p.PNA FROM PAT p WHERE EXISTS (SELECT * FROM VIS v WHERE v.PID = p.PID AND v.TYP = 'H');" },
    { h: '„Všechny“ dvojitým NOT EXISTS', p: 'Větu „navštívil **všechny** internisty“ otoč: „**neexistuje** internista, u kterého by **nebyl**“. Vnější NOT EXISTS hledá takového internistu, vnitřní ověřuje, že u něj pacient nebyl.', sql: "SELECT p.PNA FROM PAT p WHERE NOT EXISTS (SELECT * FROM DOC d WHERE d.SPE = 'internist' AND NOT EXISTS (SELECT * FROM VIS v WHERE v.PID = p.PID AND v.DID = d.DID));" }
  ],
  hs6: [
    { h: 'Ordinace (doctors_office)', p: 'Starší databáze ze cvičení SQL v Moodle: **DOCTOR** (ID, jméno, příjmení, specializace, adresa, narození, body), **PATIENT** a **VISITATION** (DOCTOR → DOCTOR.ID, PATIENT → PATIENT.ID, diagnóza, datum, další návštěva). Úlohy jsou ze stránky „priklady2“ a počítají se k datu 26. 10. 2005.', tb: O },
    { h: 'Stejná jména, různé tabulky', p: 'Jméno a příjmení má doktor i pacient (dokonce Zelený a Novák jsou v obou). Proto používej aliasy a piš, ze které tabulky sloupec je.', sql: "SELECT p.FIRSTNAME, p.SURNAME FROM DOCTOR d JOIN VISITATION v ON v.DOCTOR = d.ID JOIN PATIENT p ON p.ID = v.PATIENT WHERE d.SURNAME = 'Asklepios';" },
    { h: 'Připomenutí: LIKE, AS a HAVING', p: "`LIKE 'B%'` = text začíná na B. `AS` pojmenuje sloupec ve výsledku; název s mezerou patří do **uvozovek**, ne do apostrofů. `HAVING` je podmínka na skupiny z `GROUP BY`.", sql: 'SELECT SPECIALIZATION, COUNT(*) AS "Pocet doktoru" FROM DOCTOR GROUP BY SPECIALIZATION HAVING COUNT(*) > 1;' }
  ],
  hs7: [
    { h: 'Body podle Cookbooku', p: 'Semestrálka 5 + 15 + 30 b, midterm (u nás ústní) 20 b s minimem 8, zkouška 30 b s minimem 10. Minimum se hlídá **v každé oblasti** zvlášť. Známky: A ≥ 90, B 80–89, C 70–79, D 60–69, E 50–59.' },
    { h: 'Co se zkouší', p: 'Konceptuální schéma, převod ER do tabulek, relační algebra, SQL (DML, DDL) a teorie: normální formy, klíče a tranzitivní uzávěr, transakce a ACID, fyzické uložení dat. Celý přehled je na stránce **Zkouška 2026**.' }
  ]
};
