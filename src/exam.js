/* Sekce „Zkouška 2026“: teorie k ústní části, popis zkoušky od spolužáků a lekce přesně podle struktury testu. */
import { ESHOP_TABLES as E, EN_TABLES as EN } from './eshop.js';

const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const fill = (q, a, ex, x = {}) => ({ t: 'fill', q, a, ex, ...x });
const sql = (q, tb, sol, ex, x = {}) => ({ t: 'sql', q, tb, sol, ex, ...x });
const ra = (q, tb, sol, ex, x = {}) => ({ t: 'ra', q, tb, sol, ex, ...x });
const txt = (q, checks, sol, ex, x = {}) => ({ t: 'txt', q, checks, sol, ex, ...x });
const cmds = (q, need, ex, x = {}) => ({ t: 'cmds', q, need, ex, sol: CMD_SAMPLE, ...x });
const schema = (q, attrs, tables, ex, x = {}) => ({ t: 'norm', schema: 1, q, attrs, tables, ex, ...x });

/* ---------- databázové příkazy mimo dotazování ---------- */
// [zobrazený název, regulární výraz nad textem velkými písmeny, skupina]
export const COMMANDS = [
  ['CREATE TABLE', /\bCREATE\s+(GLOBAL\s+TEMPORARY\s+|TEMP(ORARY)?\s+)?TABLE\b/, 'DDL'],
  ['ALTER TABLE', /\bALTER\s+TABLE\b/, 'DDL'],
  ['DROP TABLE', /\bDROP\s+TABLE\b/, 'DDL'],
  ['TRUNCATE', /\bTRUNCATE\b/, 'DDL'],
  ['RENAME', /\bRENAME\b/, 'DDL'],
  ['CREATE VIEW', /\bCREATE\s+(OR\s+REPLACE\s+)?(MATERIALIZED\s+)?VIEW\b/, 'DDL'],
  ['DROP VIEW', /\bDROP\s+(MATERIALIZED\s+)?VIEW\b/, 'DDL'],
  ['CREATE INDEX', /\bCREATE\s+(UNIQUE\s+)?INDEX\b/, 'DDL'],
  ['DROP INDEX', /\bDROP\s+INDEX\b/, 'DDL'],
  ['CREATE SEQUENCE', /\bCREATE\s+SEQUENCE\b/, 'DDL'],
  ['CREATE TRIGGER', /\bCREATE\s+(OR\s+REPLACE\s+)?TRIGGER\b/, 'DDL'],
  ['CREATE FUNCTION', /\bCREATE\s+(OR\s+REPLACE\s+)?FUNCTION\b/, 'DDL'],
  ['CREATE PROCEDURE', /\bCREATE\s+(OR\s+REPLACE\s+)?PROCEDURE\b/, 'DDL'],
  ['CREATE SCHEMA', /\bCREATE\s+SCHEMA\b/, 'DDL'],
  ['CREATE DATABASE', /\bCREATE\s+DATABASE\b/, 'DDL'],
  ['DROP DATABASE', /\bDROP\s+DATABASE\b/, 'DDL'],
  ['CREATE TYPE', /\bCREATE\s+TYPE\b/, 'DDL'],
  ['CREATE DOMAIN', /\bCREATE\s+DOMAIN\b/, 'DDL'],
  ['COMMENT ON', /\bCOMMENT\s+ON\b/, 'DDL'],
  ['INSERT', /\bINSERT\b/, 'DML'],
  ['UPDATE', /\bUPDATE\b/, 'DML'],
  ['DELETE', /\bDELETE\b/, 'DML'],
  ['MERGE', /\bMERGE\b/, 'DML'],
  ['COPY', /\bCOPY\b/, 'DML'],
  ['CREATE USER', /\bCREATE\s+USER\b/, 'DCL'],
  ['ALTER USER', /\bALTER\s+USER\b/, 'DCL'],
  ['DROP USER', /\bDROP\s+USER\b/, 'DCL'],
  ['CREATE ROLE', /\bCREATE\s+ROLE\b/, 'DCL'],
  ['DROP ROLE', /\bDROP\s+ROLE\b/, 'DCL'],
  ['GRANT', /\bGRANT\b/, 'DCL'],
  ['REVOKE', /\bREVOKE\b/, 'DCL'],
  ['BEGIN / START TRANSACTION', /\bBEGIN\b|\bSTART\s+TRANSACTION\b/, 'TCL'],
  ['COMMIT', /\bCOMMIT\b/, 'TCL'],
  ['ROLLBACK', /\bROLLBACK\b(?!\s+TO)/, 'TCL'],
  ['SAVEPOINT', /\bSAVEPOINT\b/, 'TCL'],
  ['ROLLBACK TO SAVEPOINT', /\bROLLBACK\s+TO\b/, 'TCL'],
  ['RELEASE SAVEPOINT', /\bRELEASE\b/, 'TCL'],
  ['SET TRANSACTION', /\bSET\s+TRANSACTION\b/, 'TCL'],
  ['LOCK TABLE', /\bLOCK\s+TABLE\b|\bLOCK\b/, 'TCL'],
  ['EXPLAIN', /\bEXPLAIN\b/, 'jiné'],
  ['ANALYZE', /\bANALY[SZ]E\b/, 'jiné'],
  ['VACUUM', /\bVACUUM\b/, 'jiné']
];
const CMD_SAMPLE = 'CREATE TABLE\nALTER TABLE\nDROP TABLE\nCREATE VIEW\nCREATE INDEX\nINSERT\nUPDATE\nDELETE\nGRANT\nREVOKE\nCOMMIT\nROLLBACK\nSAVEPOINT';
export function countCommands(src, grp) {
  const s = String(src).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ');
  const found = COMMANDS.filter(([, re, g]) => (!grp || g === grp) && re.test(s)).map(c => c[0]);
  return { found, n: found.length };
}

/* ---------- teorie k ústní zkoušce ---------- */
// term, def (definice na jednu větu), more (jak to rozvést), ask (doplňující otázky s odpovědí), oral = ptal se na ústní
export const THEORY = [
  { term: 'Databáze', oral: 1,
    def: 'Databáze je uspořádaná kolekce vzájemně souvisejících, trvale uložených dat, ke které se přistupuje přes systém řízení báze dat (SŘBD).',
    more: ['DBS (databázový systém) = databáze + SŘBD.', 'SŘBD (DBMS) je software, který data ukládá, hlídá integritu, řídí přístup více uživatelů, transakce, zálohy a práva. Příklady: PostgreSQL, Oracle, MySQL, MS SQL Server.', 'Relační databáze ukládá data v tabulkách (relacích), které jsou propojené klíči. Dotazuje se jazykem SQL.', 'Výhody oproti souborům: menší redundance, konzistence, nezávislost dat na programech, souběžný přístup, bezpečnost.'],
    ask: [['Jaký je rozdíl mezi databází a SŘBD?', 'Databáze jsou samotná data, SŘBD je program, který je spravuje. Dohromady tvoří DBS.'], ['Co je nezávislost dat?', 'Fyzická: změna uložení dat nevyžaduje změnu aplikace. Logická: změna schématu (přidání sloupce) nevyžaduje změnu aplikace.'], ['Jaké znáš databázové modely?', 'Hierarchický, síťový, relační, objektový, objektově-relační, NoSQL (dokumentový, klíč-hodnota, grafový).']] },
  { term: 'Záznam', oral: 1,
    def: 'Záznam je jeden řádek tabulky (v relační teorii n-tice, anglicky record/row/tuple): popisuje jeden konkrétní výskyt entity, např. jednoho zákazníka.',
    more: ['Záznam se skládá z hodnot atributů (sloupců). Sloupec = atribut = jedna vlastnost.', 'Každý atribut má doménu – množinu přípustných hodnot (datový typ + omezení).', 'Žádné dva záznamy v tabulce nesmí být stejné – odliší je primární klíč.', 'Pořadí záznamů ani sloupců v relaci nehraje roli.', 'Počet sloupců = stupeň relace, počet řádků = kardinalita relace.'],
    ask: [['Co je atribut a co doména?', 'Atribut je pojmenovaná vlastnost (sloupec). Doména je množina hodnot, které může nabývat (např. celé číslo 1–5).'], ['Co je NULL?', 'Chybějící nebo neznámá hodnota. Není to nula ani prázdný řetězec. Testuje se IS NULL, ne = NULL.'], ['Jak záznam vložíš, změníš a smažeš?', 'INSERT INTO … VALUES …, UPDATE … SET … WHERE …, DELETE FROM … WHERE …']] },
  { term: 'Primární klíč', oral: 1,
    def: 'Primární klíč (PK) je atribut nebo minimální skupina atributů, jejichž hodnota jednoznačně identifikuje každý záznam v tabulce. Nesmí být NULL a nesmí se opakovat.',
    more: ['Kandidátní klíč = každá minimální jednoznačná kombinace atributů; jeden z nich vybereme jako primární, ostatní jsou alternativní.', 'Složený klíč = PK z více sloupců, např. POLOZKA_OBJEDNAVKY(id_objednavka, id_produkt).', 'Přirozený klíč (rodné číslo, ISBN) vs. umělý/náhradní klíč (id, SERIAL, sekvence).', 'Entitní integrita = PK je jedinečný a není NULL; SŘBD to hlídá automaticky.', 'SQL: id INTEGER PRIMARY KEY nebo PRIMARY KEY (a, b). Nad PK se automaticky vytvoří index.'],
    ask: [['Jaké znáš druhy klíčů?', 'Superklíč, kandidátní, primární, alternativní (unikátní), cizí, složený, přirozený a umělý (náhradní).'], ['Proč raději umělý klíč než rodné číslo?', 'Přirozená hodnota se může změnit nebo nemusí existovat (cizinec bez RČ), je dlouhá a je to osobní údaj. Umělé id je krátké a neměnné.'], ['Může mít tabulka dva primární klíče?', 'Ne. Může mít jeden PK (i složený) a další unikátní kandidátní klíče (UNIQUE).'], ['Co je superklíč?', 'Libovolná množina atributů, která identifikuje řádek – i neminimální. Klíč je minimální superklíč.']] },
  { term: 'Cizí klíč', oral: 1,
    def: 'Cizí klíč (FK) je atribut tabulky, jehož hodnoty odkazují na primární (nebo unikátní) klíč jiné (nebo téže) tabulky. Tím realizuje vztah mezi tabulkami.',
    more: ['Příklad: OBJEDNAVKA.id_zakaznik odkazuje na ZAKAZNIK.id_zakaznik.', 'Referenční integrita: hodnota FK musí existovat v odkazované tabulce, nebo být NULL.', 'Co při smazání/změně nadřízeného záznamu: RESTRICT / NO ACTION (zakázat), CASCADE (smazat i podřízené), SET NULL, SET DEFAULT.', 'Cizí klíč se dává na stranu „N“ vztahu 1:N. U M:N jsou oba FK ve vazební tabulce.', 'SQL: FOREIGN KEY (id_zakaznik) REFERENCES zakaznik(id_zakaznik) ON DELETE CASCADE.'],
    ask: [['Může být cizí klíč NULL?', 'Ano, pokud vztah není povinný (a sloupec nemá NOT NULL). Pak záznam „k ničemu nepatří“.'], ['Musí se FK jmenovat stejně jako PK?', 'Nemusí, jen musí mít kompatibilní datový typ. Stejné jméno se ale hodí (a přirozené spojení v RA s ním počítá).'], ['Co je rekurzivní (unární) vztah?', 'FK odkazuje do stejné tabulky, např. ZAMESTNANEC.id_vedouciho → ZAMESTNANEC.id.']] },
  { term: 'Vztahy (vazby)', oral: 1,
    def: 'Vztah (vazba) popisuje souvislost mezi entitami, např. zákazník VYTVÁŘÍ objednávku. V relační databázi se realizuje cizími klíči.',
    more: ['Kardinalita (násobnost): 1:1 (osoba – občanka), 1:N (zákazník – objednávky), M:N (objednávka – produkty).', 'Počet tabulek: 1:1 lze sloučit do jedné, 1:N potřebuje min. 2, M:N min. 3 (vazební/asociační tabulka).', 'Parcialita (povinnost/volitelnost): musí mít zákazník objednávku? Ne → vztah je z jeho strany nepovinný.', 'Identifikační vztah (identifying): PK slabé entity obsahuje FK rodiče, např. POLOZKA_OBJEDNAVKY(id_objednavka, id_produkt). Neidentifikační: FK je obyčejný sloupec.', 'Stupeň vztahu: unární (rekurzivní), binární, ternární.'],
    ask: [['Jak rozložíš vztah M:N?', 'Přidám vazební tabulku, která obsahuje cizí klíče obou tabulek (většinou jako složený PK) a případné atributy vztahu (počet kusů, známka).'], ['Co je slabá entita?', 'Entita, která nemá vlastní identifikátor a bez rodiče nedává smysl (položka objednávky). Je připojená identifikačním vztahem.'], ['Kam dáš FK u vztahu 1:N?', 'Do tabulky na straně N (objednávka nese id_zakaznik).']] },
  { term: 'Transakce', oral: 1,
    def: 'Transakce je posloupnost databázových operací, která se provede buď celá, nebo vůbec. Převádí databázi z jednoho konzistentního stavu do jiného.',
    more: ['Klasický příklad: převod peněz – odečíst z účtu A a přičíst na účet B. Nesmí se stát jen polovina.', 'Příkazy: BEGIN / START TRANSACTION, COMMIT (potvrdí), ROLLBACK (zruší), SAVEPOINT a ROLLBACK TO SAVEPOINT (částečné vrácení).', 'Oracle začíná transakci automaticky prvním DML příkazem; DDL příkaz (CREATE…) provede implicitní COMMIT.', 'Vlastnosti transakce shrnuje zkratka ACID.', 'SŘBD k tomu používá transakční log (žurnál) a zámky.'],
    ask: [['Kdo může transakci odvolat a kdy nastane automatický ROLLBACK?', 'Odvolat (ROLLBACK) může jen uživatel, který změny provedl. Automatický rollback proběhne při havárii nebo nečekané chybě – vrátí vše od posledního COMMIT.'], ['Co se stane s transakcí při výpadku proudu?', 'Nepotvrzená transakce se při obnově vrátí (rollback), potvrzené se podle logu dopíšou (durability).'], ['Co je deadlock?', 'Dvě transakce na sebe čekají kvůli zámkům. SŘBD to pozná a jednu z nich zruší.'], ['Jaké problémy hrozí při souběhu transakcí?', 'Ztracená aktualizace, špinavé čtení (dirty read), neopakovatelné čtení, fantomy. Řeší je úrovně izolace a zamykání.']] },
  { term: 'ACID', oral: 1,
    def: 'ACID jsou čtyři vlastnosti, které musí splňovat transakce: Atomicity, Consistency, Isolation, Durability.',
    more: ['A – Atomicita (nedělitelnost): provede se vše, nebo nic.', 'C – Konzistence: transakce převede DB z jednoho konzistentního stavu do jiného; dodrží všechna integritní omezení.', 'I – Izolovanost: souběžné transakce se navzájem neovlivňují, výsledek je jako by běžely postupně. Úrovně: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE.', 'D – Trvanlivost (durabilita): po COMMIT změny přetrvají i výpadek systému (zapsáno v logu).', 'Na příkladu převodu peněz umět ukázat každou vlastnost.'],
    ask: [['Která úroveň izolace je výchozí v PostgreSQL?', 'READ COMMITTED.'], ['Jak SŘBD zajišťuje atomicitu a trvanlivost?', 'Transakčním logem (write-ahead log): podle něj lze nedokončené změny vrátit a potvrzené obnovit.'], ['Vysvětli ACID na převodu peněz.', 'A: odečtení i přičtení proběhne obojí, nebo nic. C: součet peněz na účtech se nezmění a zůstatek nesmí být záporný. I: jiná transakce nevidí stav mezi odečtením a přičtením. D: po potvrzení převod přežije pád serveru.'], ['Jak se zajišťuje izolace?', 'Zamykáním (sdílené a výlučné zámky, dvoufázové zamykání) nebo multiverzováním (MVCC) – PostgreSQL používá MVCC.']] },
  { term: 'Entita a atribut',
    def: 'Entita je objekt reálného světa, o kterém chceme uchovávat data (zákazník, produkt). Atribut je její vlastnost (jméno, cena). V databázi z entity vznikne tabulka, z atributů sloupce.',
    more: ['Entitní typ (třída) vs. výskyt entity (konkrétní zákazník Jan Novák).', 'Atributy: jednoduché/složené (adresa), jednohodnotové/vícehodnotové (telefony), odvozené (věk z data narození).', 'Identifikátor entity se stane primárním klíčem.'],
    ask: [['Jak z textu zadání poznáš entity a atributy?', 'Podstatná jména, o kterých se eviduje víc údajů, jsou entity; jejich vlastnosti jsou atributy; slovesa mezi nimi jsou vztahy.']] },
  { term: 'Integritní omezení',
    def: 'Integritní omezení jsou pravidla, která vymezují korektnost uložených dat a rozhodují, zda je operace (INSERT, UPDATE, DELETE) přípustná.',
    more: ['Měla by být realizována na straně serveru (v databázi), ne v aplikaci – hůř se obchází a snáz se udržuje.', 'Entitní integrita – PK jedinečný a ne NULL.', 'Doménová integrita – hodnota z domény: datový typ, NOT NULL, CHECK, DEFAULT.', 'Referenční integrita – cizí klíče.', 'Uživatelská (business) pravidla – CHECK, triggery.', 'Deklarativně v CREATE TABLE, procedurálně triggerem.'],
    ask: [['Jak udržet referenční integritu při mazání nadřízeného záznamu?', 'Restrikcí (zakázat), nastavením NULL do cizích klíčů, nebo kaskádově (smazat i podřízené).'], ['Jaký je rozdíl mezi CHECK a triggerem?', 'CHECK je deklarativní podmínka na řádek. Trigger je procedura, která se spustí při INSERT/UPDATE/DELETE a zvládne i složitější pravidla přes více tabulek.']] },
  { term: 'Normalizace',
    def: 'Normalizace je postup, kterým rozložíme tabulky tak, aby neobsahovaly zbytečnou redundanci a nevznikaly anomálie při vkládání, změně a mazání.',
    more: ['Vlastnosti (otázka na zkoušce): umožňuje ověřit správnost modelu, slouží k dekompozici tabulek s minimální redundancí, není deterministická (víc správných řešení), dá se kombinovat se syntézou.', 'Přínosy: zabrání duplicitě, šetří místo, zjednoduší aktualizaci a vyhledávání. Rozložené tabulky jde zase spojit (JOIN).', '1NF – atributy jsou atomické (žádné seznamy v buňce).', '2NF – 1NF + každý neklíčový atribut závisí na celém klíči (ne jen na části složeného).', '3NF – 2NF + žádné tranzitivní závislosti (neklíčový atribut nezávisí na jiném neklíčovém).', 'BCNF – každý determinant je kandidátní klíč.', 'Anomálie: vložení (nelze vložit nakladatelství bez knihy), aktualizace (změna na více místech), smazání (smažu poslední knihu → zmizí nakladatelství).'],
    ask: [['Ukaž porušení 2NF.', 'POLOZKA(id_objednavka, id_produkt, pocet, nazev_produktu): nazev_produktu závisí jen na id_produkt, tedy na části klíče → vyčlenit do PRODUKT.'], ['Ukaž porušení 3NF.', 'ZAMESTNANEC(id, jmeno, id_oddeleni, nazev_oddeleni): nazev_oddeleni závisí na id_oddeleni, ne přímo na klíči → tranzitivní závislost.'], ['Co je funkční závislost?', 'A → B: hodnota A jednoznačně určuje hodnotu B (id_produkt → cena).'], ['Je denormalizace někdy správná?', 'Ano, kvůli výkonu (datové sklady, reporty), za cenu redundance.']] },
  { term: 'SQL a skupiny příkazů',
    def: 'SQL (Structured Query Language) je standardní neprocedurální jazyk relačních databází. Příkazy se dělí do skupin DDL, DML, DCL a TCL.',
    more: ['DDL (definice dat): CREATE, ALTER, DROP, TRUNCATE.', 'DML (manipulace s daty): SELECT, INSERT, UPDATE, DELETE (někdy se SELECT vyčleňuje jako DQL).', 'DCL (řízení přístupu): GRANT, REVOKE.', 'TCL (řízení transakcí): COMMIT, ROLLBACK, SAVEPOINT, SET TRANSACTION.', 'Neprocedurální = říkám CO chci, ne JAK to najít; o postupu rozhoduje optimalizátor.'],
    ask: [['Jaký je rozdíl mezi DELETE, TRUNCATE a DROP?', 'DELETE maže vybrané řádky (lze vrátit ROLLBACKem), TRUNCATE rychle smaže všechny řádky, DROP odstraní celou tabulku i se strukturou.'], ['Jaký je rozdíl mezi WHERE a HAVING?', 'WHERE filtruje řádky před seskupením, HAVING filtruje skupiny po GROUP BY a smí obsahovat agregační funkce.']] },
  { term: 'Pohled (VIEW)',
    def: 'Pohled je uložený dotaz, který se chová jako virtuální tabulka – data nemá, počítá je při každém použití.',
    more: ['Použití: zjednodušení složitých dotazů, bezpečnost (uživatel vidí jen některé sloupce), logická nezávislost dat.', 'Jednoduchý pohled (1 tabulka) bývá aktualizovatelný, komplexní (více tabulek, agregace) obvykle ne.', 'Materializovaný pohled výsledek fyzicky ukládá a obnovuje (REFRESH).'],
    ask: [['Kdy se pohledu raději vyhnout?', 'Když se vrství pohledy na pohledech a dotaz je pak pomalý a nepřehledný, nebo když potřebuješ do dat zapisovat přes komplexní pohled.'], ['Lze do pohledu vkládat?', 'Do jednoduchého ano (pokud obsahuje všechny povinné sloupce), do komplexního obecně ne.']] },
  { term: 'Index',
    def: 'Index je pomocná datová struktura (nejčastěji B-strom), která zrychluje vyhledávání řádků podle hodnot sloupce, podobně jako rejstřík v knize.',
    more: ['Zrychlí SELECT s WHERE, JOIN a ORDER BY, ale zpomalí INSERT/UPDATE/DELETE a zabírá místo.', 'Nad PK a UNIQUE se vytváří automaticky.', 'CREATE INDEX idx_prijmeni ON zakaznik(prijmeni);'],
    ask: [['Jaké znáš typy indexů?', 'B-strom (obecný, i rozsahy a řazení), hash (jen rovnost), bitmapový (málo různých hodnot), shlukovaný (clustered – podle něj jsou řádky fyzicky seřazené), unikátní, složený z více sloupců.'], ['Proč neindexovat všechno?', 'Každá změna dat musí aktualizovat i všechny indexy, a indexy zabírají místo.']] },
  { term: 'Relační algebra',
    def: 'Relační algebra je formální jazyk nad relacemi: každá operace vezme relace a vrátí novou relaci. Je teoretickým základem SQL.',
    more: ['Selekce R(podmínka) = WHERE, projekce R[a, b] = SELECT a, b, přirozené spojení R * S = JOIN přes stejně pojmenované sloupce.', 'Množinové operace ∪, ∩, \\ (rozdíl), kartézský součin ×, dělení ÷ („pro všechny“).', 'Výsledek nemá duplicity a nemá pořadí. Agregace ani řazení v čisté RA nejsou.', 'Jazyk je relačně úplný, když umí vyjádřit všechny operace relační algebry (SQL to umí).'],
    ask: [['Jaký je rozdíl mezi selekcí a projekcí?', 'Selekce vybírá řádky podle podmínky, projekce vybírá sloupce.'], ['K čemu je dělení?', 'K dotazům typu „zákazníci, kteří koupili všechny knihy“.']] },
  { term: 'Konceptuální, logický a fyzický model',
    def: 'Návrh databáze jde ve třech úrovních: konceptuální model (entity, atributy, vztahy – ER diagram), logický model (tabulky, klíče pro konkrétní typ DB) a fyzický model (datové typy, indexy, uložení v konkrétním SŘBD).',
    more: ['Konceptuální schéma nezávisí na technologii – na zkoušce se kreslí v klikacím nástroji jako v projektu.', 'Z M:N vztahu vznikne v logickém modelu vazební tabulka.', 'ANSI/SPARC architektura: externí (pohledy uživatelů), konceptuální, interní (fyzické uložení) úroveň.'],
    ask: [['Co popisuje interní schéma?', 'Fyzické uložení dat – soubory, stránky, indexy.']] },
  { term: 'Souběh transakcí a zamykání',
    def: 'Když běží víc transakcí najednou, SŘBD musí zajistit, aby výsledek byl stejný, jako kdyby běžely jedna po druhé (serializovatelnost). Používá k tomu zámky nebo multiverze (MVCC).',
    more: ['Problémy souběhu: ztracená aktualizace, špinavé čtení (dirty read), neopakovatelné čtení, fantomové řádky.', 'Sdílený zámek (S, pro čtení) mohou mít víc transakcí najednou; výlučný zámek (X, pro zápis) má jen jedna.', 'Dvoufázové zamykání (2PL): transakce nejdřív zámky jen získává, pak jen uvolňuje – zaručí serializovatelnost.', 'Úrovně izolace podle SQL: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE – čím vyšší, tím méně anomálií, ale méně souběhu.', 'Uváznutí (deadlock) SŘBD detekuje grafem čekání a jednu transakci zruší (rollback).'],
    ask: [['Co je sériový a serializovatelný rozvrh?', 'Sériový: transakce běží jedna po druhé. Serializovatelný: běží proložené, ale výsledek je stejný jako u nějakého sériového.'], ['Jaký je rozdíl mezi sdíleným a výlučným zámkem?', 'Sdílený (čtení) může držet víc transakcí, výlučný (zápis) jen jedna a nikdo jiný mezitím nečte ani nepíše.'], ['Co je neopakovatelné čtení a fantom?', 'Neopakovatelné čtení: stejný řádek přečtu dvakrát a podruhé má jinou hodnotu. Fantom: stejný dotaz vrátí podruhé nové řádky.']] },
  { term: 'Druhy spojení (JOIN)',
    def: 'Spojení kombinuje řádky dvou tabulek podle podmínky, typicky rovnosti cizího a primárního klíče.',
    more: ['INNER JOIN – jen řádky, které mají protějšek v obou tabulkách.', 'LEFT / RIGHT OUTER JOIN – navíc všechny řádky levé (pravé) tabulky; chybějící protějšek doplní NULL.', 'FULL OUTER JOIN – všechny řádky z obou stran.', 'CROSS JOIN = kartézský součin (každý s každým). NATURAL JOIN spojuje přes stejně pojmenované sloupce.', 'Self-join: tabulka spojená sama se sebou (zaměstnanec a jeho vedoucí).'],
    ask: [['Jak najdeš zákazníky bez objednávky pomocí JOIN?', 'LEFT JOIN objednavka … WHERE objednavka.id_objednavka IS NULL.'], ['Jaký je rozdíl mezi IN a EXISTS?', 'IN porovná hodnotu se seznamem z poddotazu, EXISTS jen testuje, zda poddotaz vrátí aspoň jeden řádek (často korelovaný). Pozor: NOT IN s NULL v poddotazu nevrátí nic.']] },
  { term: 'Trigger a uložená procedura',
    def: 'Trigger je kód, který se automaticky spustí při události nad tabulkou (INSERT, UPDATE, DELETE). Uložená procedura nebo funkce je pojmenovaný kód uložený v databázi, který se volá explicitně.',
    more: ['Trigger: BEFORE / AFTER, pro každý řádek (FOR EACH ROW) nebo jednou za příkaz.', 'Použití triggeru: složitá integritní omezení, audit (kdo co změnil), automatické dopočty.', 'Procedura vs. funkce: funkce vrací hodnotu a jde použít v SELECT, procedura provádí akci.', 'V PostgreSQL PL/pgSQL, v Oracle PL/SQL (bloky, kurzory, balíčky).', 'Výhoda: logika je u dat, sdílí ji všechny aplikace, méně komunikace po síti.'],
    ask: [['Kdy použiješ trigger místo CHECK?', 'Když pravidlo potřebuje data z jiných řádků nebo tabulek, nebo když chci při změně provést další akci (audit).'], ['Co je kurzor?', 'Ukazatel na výsledek dotazu, kterým v procedurálním kódu procházím řádky jeden po druhém.']] },
  { term: 'Práva a bezpečnost',
    def: 'Přístup k datům řídí SŘBD pomocí uživatelů, rolí a práv (DCL: GRANT, REVOKE). Uživatel smí jen to, co mu bylo přiděleno.',
    more: ['GRANT SELECT, UPDATE ON tabulka TO uzivatel; REVOKE … FROM …', 'Role = pojmenovaná skupina práv, kterou přidělím více uživatelům (CREATE ROLE, GRANT role TO uzivatel).', 'WITH GRANT OPTION – uživatel smí právo předat dál.', 'Pohled jako bezpečnost: uživatel dostane právo jen na pohled s vybranými sloupci a řádky.', 'SQL injection: útok podstrčením SQL do vstupu – brání se parametrizovanými dotazy.'],
    ask: [['Proč přidělovat práva rolím a ne uživatelům?', 'Snazší správa: při změně pozice stačí uživateli změnit roli.'], ['Kdo je správce databáze (DBA)?', 'Spravuje SŘBD: uživatele a práva, zálohy a obnovu, výkon, úložiště.']] },
  { term: 'Architektura SŘBD a uživatelé',
    def: 'Architektura ANSI/SPARC dělí databázi do tří úrovní: externí (pohledy uživatelů), konceptuální (logická struktura celé DB) a interní (fyzické uložení).',
    more: ['Oddělení úrovní dává logickou a fyzickou nezávislost dat.', 'Části SŘBD: zpracování dotazů a optimalizátor, správa transakcí a zotavení, správa úložiště a vyrovnávací paměti, datový slovník (katalog).', 'Uživatelé: koncový uživatel, aplikační programátor, správce databáze (DBA), návrhář databáze.', 'Architektury nasazení: centralizovaná, klient–server, třívrstvá (aplikační server), distribuovaná.'],
    ask: [['Co je datový slovník (katalog)?', 'Tabulky s metadaty: jaké tabulky, sloupce, typy, indexy, uživatelé a práva v DB jsou.'], ['K čemu je optimalizátor dotazů?', 'Vybere nejlevnější plán provedení dotazu (pořadí spojení, použití indexů). Plán ukáže EXPLAIN.']] },
  { term: 'Databázové modely a NoSQL',
    def: 'Datový model určuje, jak jsou data organizována: hierarchický (strom), síťový (graf), relační (tabulky), objektový a NoSQL modely.',
    more: ['Hierarchický a síťový model – starší, data se procházejí navigací po ukazatelích.', 'Relační model (Codd 1970) – tabulky, klíče, relační algebra, SQL.', 'NoSQL: klíč–hodnota (Redis), dokumentový (MongoDB), sloupcový (Cassandra), grafový (Neo4j).', 'ACID vs. BASE: NoSQL často obětuje okamžitou konzistenci kvůli škálování (Basically Available, Soft state, Eventual consistency).', 'CAP teorém: distribuovaný systém nezaručí současně konzistenci, dostupnost a odolnost vůči rozdělení sítě.'],
    ask: [['Kdy bys zvolil NoSQL místo relační DB?', 'Obrovské objemy dat, volná nebo měnící se struktura, potřeba horizontálního škálování, kde nevadí slabší konzistence.']] },
  { term: 'IO v konceptuálním modelu a generalizace',
    def: 'Konceptuální model vyjadřuje integritní omezení kardinalitou, povinností účasti (parcialitou), identifikační závislostí a hierarchií ISA (generalizace/specializace).',
    more: ['Kardinalita 1:1, 1:N, M:N; parcialita povinná/nepovinná (v diagramu plná vs. přerušovaná čára nebo kolečko).', 'Identifikační závislost: slabá entita je identifikována přes vlastníka (položka objednávky).', 'ISA (generalizace): nadtyp OSOBA, podtypy STUDENT a ZAMESTNANEC dědí atributy nadtypu.', 'Převod ISA do tabulek: jedna tabulka pro všechno, tabulka pro každý podtyp, nebo nadtyp + podtypy propojené 1:1.'],
    ask: [['Co znamená, že vztah je povinný?', 'Každý výskyt entity musí mít aspoň jeden protějšek – v tabulce cizí klíč NOT NULL.']] },
  { term: 'OLTP, OLAP a datový sklad',
    def: 'OLTP jsou běžné provozní databáze s mnoha krátkými transakcemi (e-shop). OLAP slouží k analýzám nad velkým množstvím historických dat, typicky v datovém skladu.',
    more: ['OLTP: normalizovaná data, rychlé INSERT/UPDATE, ACID.', 'Datový sklad: integrovaná, historická, neměnná data z více zdrojů, plněná procesem ETL.', 'Hvězdicové schéma: tabulka faktů (prodeje) a dimenze (čas, produkt, zákazník); data bývají záměrně denormalizovaná.', 'OLAP kostka: roll-up, drill-down, slice, dice.'],
    ask: [['Proč je datový sklad denormalizovaný?', 'Kvůli rychlosti analytických dotazů – méně spojení; data se tam jen čtou, takže anomálie při změnách nevadí.']] },
  { term: 'Zálohování, zotavení a distribuované DB',
    def: 'Zotavení po chybě zajišťuje transakční log a zálohy: nepotvrzené transakce se vrátí (UNDO), potvrzené se dopíšou (REDO).',
    more: ['Druhy chyb: chyba transakce, pád systému, poškození média.', 'Kontrolní bod (checkpoint) zkracuje obnovu – po něm stačí projít jen část logu.', 'Zálohy: plná, inkrementální, rozdílová; obnova = záloha + log.', 'Distribuovaná DB: data na více uzlech (fragmentace, replikace). Potvrzení přes uzly zajišťuje dvoufázový commit (2PC): příprava, pak potvrzení.'],
    ask: [['Co je dvoufázový commit?', 'Koordinátor se nejdřív zeptá všech uzlů, zda jsou připravené (fáze 1), a jen když všechny souhlasí, pošle COMMIT (fáze 2), jinak ROLLBACK.']] },
  { term: 'Datové modelování (E-R)',
    def: 'Datové modelování převádí realitu na model dat: konceptuální model (Chenův E-R diagram, nezávislý na SŘBD) → logický model (tabulky pro daný SŘBD) → definice v SQL.',
    more: ['Značky (Chen): obdélník = entitní množina, kosočtverec = vztahová množina, puntíky = atributy (tmavý puntík = primární klíč).', 'Kardinalita: 1:1 obyčejná čára, 1:N šipka na jednu stranu, M:N šipky na obě strany. Přerušovaná spojnice = nepovinný vztah.', '„Zdola nahoru“: z univerzální relace U se všemi atributy a funkčních závislostí – jen do cca 25 atributů, neprofesionální.', '„Shora dolů“: nejdřív entitní množiny podle popisu zadavatele, pak vztahy – profesionální, nad 25 atributů.', 'Kroky návrhu: entity a vztahy → kardinalita a povinnost → primární klíče → převod do tabulek (1:1 = 1 tabulka, 1:N = 2, M:N = 3) → kontrola normalizací → domény (typy) → analýza budoucího vývoje.', 'Typické chyby E-R diagramu: kreslení cizích klíčů jako atributů, vztah propojující víc než 2 entity, zbytečná složitost.'],
    ask: [['Proč se v konceptuálním modelu nekreslí cizí klíče?', 'Vztah je vyjádřen spojnicí (kosočtvercem). Cizí klíče vzniknou až při převodu do logického modelu.'], ['Jaký typ je vhodný pro umělý primární klíč?', 'Číslo (NUMBER/INTEGER, sekvence) nebo krátký kód CHAR; dlouhý VARCHAR je nevhodný.']] },
  { term: 'Kritika SQL',
    def: 'SQL je standard relačních databází, má ale výhody i nevýhody, na které se zkouška ptá.',
    more: ['Výhody: nižší náklady na zaškolení (univerzální znalost), přenositelnost aplikací, delší život aplikací, společný přístup v heterogenním prostředí.', 'Nevýhody: normu ANSI dodržují jen někteří výrobci (dialekty), nelogická konstrukce výrazů, nelze definovat vlastní funkce a proměnné (→ PL/SQL), problematická existence WHERE a HAVING, nelogická duplicita konstruktů.'],
    ask: [['Čím se obchází, že v SQL nejdou proměnné a vlastní funkce?', 'Procedurálním rozšířením: PL/SQL v Oracle, PL/pgSQL v PostgreSQL.']] },
  { term: 'SQL*Plus (Oracle)',
    def: 'SQL*Plus je řádkový klient Oracle, ve kterém se na cvičeních psaly příkazy. Kromě SQL má vlastní řídicí příkazy pro buffer a formátování výstupu.',
    more: ['Buffer: LIST (vypíše), RUN (vypíše a provede), DEL (smaže aktuální řádek), INPUT (přidává řádky, ukončí se prázdným řádkem), CLEAR BUFFER, CHANGE /staré/nové/.', 'Skripty: SAVE soubor [REPLACE], START soubor. Parametr: PROMPT text, ACCEPT promenna CHAR, v dotazu &promenna.', 'Formátování: COLUMN sloupec HEADING \'Nadpis\', TTITLE / BTITLE (nadpis a patička), SET UNDERLINE *, BREAK ON sloupec SKIP n, CLEAR COLUMNS.', 'DESCRIBE tabulka vypíše sloupce a jejich typy.'],
    ask: [['Jak udělat parametrický dotaz?', 'PROMPT Zadej obor\nACCEPT obor CHAR\nSELECT … WHERE obor = \'&obor\';']] },
  { term: 'Coddova pravidla',
    def: 'Codd sepsal pravidla, která musí splňovat plně relační SŘBD – data jen v tabulkách, přístup přes název tabulky, sloupce a primární klíč, podpora NULL, katalog v tabulkách a nezávislost dat.',
    more: ['Pořadí podle skript ze cvičení: 1) pravidlo SŘBD (data se spravují jen relačními operacemi), 2) informační (data jsou hodnoty v tabulkách), 3) pravidlo přístupu (tabulka + sloupec + hodnota PK), 4) zpracování neznámých hodnot (NULL), 5) relační katalog (metadata v tabulkách), 6) pravidlo pro jazyk (DDL, DML, DCL), 7) pravidlo pohledů, 8) pravidlo operací (INSERT/UPDATE/DELETE nad množinami řádků), 9) fyzická a logická nezávislost dat, 10) nezávislost integritních omezení, 11) nezávislost na distribuci.', 'Fyzická nezávislost: aplikace je izolovaná od změn fyzické struktury uložení. Logická nezávislost: aplikace je izolovaná od změn schématu.'],
    ask: [['Co říká pravidlo nezávislosti integrity?', 'Integritní omezení se definují v databázi (v katalogu), ne v aplikačních programech.']] }
];

/* ---------- popis zkoušky (doplňuj sem další zkušenosti) ---------- */
export const EXAM_INFO = {
  parts: [
    ['Ústní část (místo midtermu)', '0–20 b (povinné minimum 8)', 'Dva základní pojmy na osobu: databáze, záznam, primární klíč, cizí klíč, vztahy/vazby, transakce, ACID. Pojem je potřeba definovat a rozvést, padají doplňující otázky.'],
    ['Písemný test', '0–30 b (minimum 10), 90 minut, 9 úloh', 'Odpovědi se píšou na počítači. Část se hodnotí automaticky, část opravuje vyučující ručně.']
  ],
  test: [
    ['5× SQL dotaz nad ER diagramem e-shopu', '5 × 3 b', 'Jeden diagram pro všech pět dotazů, zadání textem. Čtyři lehčí, jeden těžký. Dotaz jde jen zkontrolovat na syntaxi – výsledky nevidíš. K dispozici je celá dokumentace PostgreSQL.'],
    ['2× dotaz v relační algebře', '2 × 3 b', 'Model je pokaždé jiný, ale jednoduchý. Jeden příklad byl celý v angličtině.'],
    ['Vypiš 10 databázových příkazů mimo dotazování', '3 b', 'Např. CREATE TABLE, ROLLBACK, UPDATE. Dají se dohledat v dokumentaci.'],
    ['Konceptuální schéma z textového zadání', '6 b', 'Stejná „klikačka“ jako u projektu.']
  ],
  tips: [
    'Názvy sloupců ber ze seznamu tabulek pod editorem SQL, ne jen z diagramu. V diagramu mezi položkou objednávky a produktem nebyla vidět šipka cizího klíče – vztah byl jen označený jako Identifying (id produktu je součástí klíče položky). Kdo se podíval do seznamu sloupců, ušetřil půl hodiny.',
    'Identifikační vztah = cizí klíč je součástí primárního klíče. Spojuj tedy POLOZKA_OBJEDNAVKY.id_produkt = PRODUKT.id_produkt, i když šipka v obrázku chybí.',
    'Výsledek dotazu neuvidíš, takže si v hlavě ověř: správné tabulky ve FROM, spojovací podmínky, GROUP BY ke všem neagregovaným sloupcům, ORDER BY a LIMIT.',
    'PostgreSQL: spojení textu jmeno || \' \' || prijmeni nebo CONCAT(…), rok z data EXTRACT(YEAR FROM datum), prvních 10 řádků LIMIT 10.',
    'Na ústní si pro každý pojem připrav definici jednou větou, příklad z e-shopu a dvě tři věci navíc (viz stránka Teorie).',
    'Vyučující říkal, že zadání bude obměňovat, ale struktura bude nejspíš podobná.'
  ],
  remembered: [
    ['Lehčí SQL', 'Vyber všechny zákazníky, kteří neudělali žádnou objednávku a zároveň nevložili žádný komentář. Z atributů jméno a příjmení slož fullname. Seřaď podle fullname od A do Z.'],
    ['Těžký SQL', 'Zobraz zákazníky s objednávkami založenými v roce 2023 a později, ale jen ty objednávky, které obsahují dva různé produkty. U každé objednávky zobraz celkový počet kusů všech produktů. Seřaď podle počtu kusů a vyber jen top 10 záznamů.']
  ],
  sources: 'Podle zkušeností spolužáků ze zkoušky v prosinci 2026 (Antonín, Nanya a další).',
  older: 'Materiály z roku 2021 (taháky, zkouškové otázky a poznámky ze cvičení) jsou zapracované v Teorii, v lekci „Ze starších zkoušek (2021)“ a v sekci Návrh a teorie.',
  web: 'Rozšířené okruhy na stránce Teorie jsou doplněné podle zkouškových témat jiných českých škol (např. ČVUT FIT – témata ke zkoušce DBS) a běžných otázek k databázím.'
};

/* ---------- lekce ---------- */
const NOR = ['ZAKAZNIK', 'OBJEDNAVKA', 'KOMENTAR'];
export const EXAM_SECTION = { id: 'zk', name: 'Zkouška 2026: teorie a test', desc: 'Pojmy z ústní části, SQL nad e-shopem, relační algebra (i anglicky), příkazy mimo SELECT a konceptuální schéma – přesně podle toho, co padlo na zkoušce.', lessons: [
  { id: 'zk1', name: 'Ústní: základní pojmy', items: [
    mc('Co je databáze?', ['Uspořádaná kolekce souvisejících, trvale uložených dat spravovaná SŘBD', 'Program na kreslení tabulek', 'Jedna tabulka v Excelu', 'Jazyk pro dotazy'], 0, 'Databáze = data. Program, který je spravuje, je SŘBD. Dohromady DBS.', { exam: 1 }),
    fill('Software, který spravuje databázi (zkratka česky), je ____.', ['srbd', 'system rizeni baze dat', 'dbms'], 'SŘBD = systém řízení báze dat (anglicky DBMS).'),
    mc('Co je záznam?', ['Jeden řádek tabulky – jeden výskyt entity', 'Jeden sloupec tabulky', 'Celá tabulka', 'Index nad tabulkou'], 0, 'Záznam = řádek = n-tice. Sloupec je atribut.', { exam: 1 }),
    mc('Které tvrzení o primárním klíči NEplatí?', ['Může obsahovat hodnotu NULL', 'Jednoznačně identifikuje záznam', 'Hodnoty se nesmí opakovat', 'Může se skládat z více sloupců'], 0, 'PK nesmí být NULL – to je entitní integrita.', { exam: 1 }),
    mc('Jaký je primární klíč tabulky POLOZKA_OBJEDNAVKY?', ['(id_objednavka, id_produkt)', 'id_objednavka', 'pocet', 'Nemá žádný'], 0, 'Složený klíč ze dvou cizích klíčů – identifikační vztah. Jedna objednávka může mít víc produktů a jeden produkt může být ve víc objednávkách, ale dvojice se neopakuje.', { tb: ['POLOZKA_OBJEDNAVKY'] }),
    mc('Jak bys u ústní definoval cizí klíč?', ['Atribut, jehož hodnoty odkazují na primární klíč jiné (nebo téže) tabulky', 'Klíč, který vytvořil jiný uživatel', 'Druhý primární klíč', 'Šifrovací klíč databáze'], 0, 'FK realizuje vztah mezi tabulkami a hlídá ho referenční integrita.', { exam: 1 }),
    mc('Které sloupce jsou v tabulce KOMENTAR cizí klíče?', ['id_zakaznik a id_produkt', 'id_komentar', 'hodnoceni a text', 'datum_vlozeni'], 0, 'Komentář patří zákazníkovi a týká se produktu.', { tb: ['KOMENTAR'] }),
    mc('Co znamená ON DELETE CASCADE u cizího klíče?', ['Smazáním nadřízeného záznamu se smažou i záznamy, které na něj odkazují', 'Smazání je zakázané', 'Do cizího klíče se zapíše NULL', 'Smaže se celá tabulka'], 0, 'Další možnosti: RESTRICT/NO ACTION (zakázat), SET NULL, SET DEFAULT.'),
    mc('Kolik tabulek minimálně potřebuješ pro vztah M:N?', ['3', '1', '2', '4'], 0, 'Dvě entity + vazební tabulka s oběma cizími klíči. 1:1 → 1 tabulka, 1:N → 2.', { exam: 1 }),
    mc('Jakou kardinalitu má vztah ZAKAZNIK – OBJEDNAVKA?', ['1:N', '1:1', 'M:N', 'N:1 z pohledu zákazníka'], 0, 'Zákazník může mít víc objednávek, objednávka patří jednomu zákazníkovi. FK je na straně N (OBJEDNAVKA.id_zakaznik).', { tb: ['ZAKAZNIK', 'OBJEDNAVKA'] }),
    mc('Co je transakce?', ['Posloupnost operací, která se provede celá, nebo vůbec', 'Jeden SELECT', 'Záloha databáze', 'Přenos dat po síti'], 0, 'Příklad: převod peněz mezi účty. Končí COMMIT nebo ROLLBACK.', { exam: 1 }),
    fill('Příkaz, který trvale potvrdí změny transakce, je ____.', ['commit'], 'COMMIT potvrdí, ROLLBACK vrátí.'),
    fill('Příkaz, který zruší (vrátí) změny nepotvrzené transakce, je ____.', ['rollback'], 'ROLLBACK. Částečně lze vrátit k SAVEPOINT.'),
    mc('Co znamená zkratka ACID?', ['Atomicity, Consistency, Isolation, Durability', 'Access, Control, Integrity, Data', 'Atomicity, Concurrency, Index, Durability', 'Analysis, Constraint, Insert, Delete'], 0, 'Čtyři vlastnosti transakce.', { exam: 1 }),
    mc('Která vlastnost ACID říká „všechno, nebo nic“?', ['Atomicita', 'Konzistence', 'Izolovanost', 'Trvanlivost'], 0, 'Atomicita = nedělitelnost.'),
    mc('Která vlastnost ACID zaručí, že potvrzená data přežijí výpadek proudu?', ['Trvanlivost (Durability)', 'Atomicita', 'Izolovanost', 'Konzistence'], 0, 'Po COMMIT je změna zapsaná v transakčním logu.'),
    mc('Která vlastnost ACID říká, že se souběžné transakce navzájem neovlivňují?', ['Izolovanost (Isolation)', 'Atomicita', 'Trvanlivost', 'Konzistence'], 0, 'Úrovně izolace: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE.'),
    mc('Která vlastnost ACID říká, že transakce dodrží integritní omezení a nechá DB v platném stavu?', ['Konzistence (Consistency)', 'Atomicita', 'Izolovanost', 'Trvanlivost'], 0, 'Konzistentní stav → konzistentní stav.')
  ] },
  { id: 'zk2', name: 'Ústní: doplňující otázky', items: [
    mc('Jaký je rozdíl mezi kandidátním a primárním klíčem?', ['Kandidátních klíčů může být víc, jeden z nich vybereme jako primární', 'Žádný', 'Kandidátní klíč může být NULL', 'Primární klíč je vždy složený'], 0, 'Ostatní kandidátní klíče jsou alternativní (UNIQUE).'),
    mc('Proč se často používá umělý klíč (id) místo rodného čísla?', ['Je krátký, neměnný a nenese osobní údaj', 'Je povinný ze zákona', 'Rodné číslo nelze uložit', 'Umělý klíč může být NULL'], 0, 'Přirozená hodnota se může změnit nebo chybět.'),
    mc('Co je identifikační (identifying) vztah?', ['Cizí klíč rodiče je součástí primárního klíče potomka', 'Vztah 1:1', 'Vztah bez cizího klíče', 'Vztah tabulky sama se sebou'], 0, 'Na zkoušce mezi položkou objednávky a produktem nebyla šipka FK, jen označení Identifying.', { exam: 1 }),
    mc('Co je slabá entita?', ['Entita bez vlastního identifikátoru, závislá na rodiči (např. položka objednávky)', 'Entita s málo atributy', 'Entita bez vztahů', 'Pohled'], 0, 'Připojuje se identifikačním vztahem.'),
    mc('Co je parcialita (povinnost) vztahu?', ['Zda každý výskyt entity musí být ve vztahu (povinný/nepovinný)', 'Počet atributů', 'Kardinalita 1:N', 'Velikost tabulky'], 0, 'Např. zákazník nemusí mít objednávku → vztah je z jeho strany nepovinný.'),
    mc('Co je špinavé čtení (dirty read)?', ['Transakce přečte data jiné transakce, která ještě nebyla potvrzena', 'Čtení smazaných dat', 'Čtení bez indexu', 'Chyba disku'], 0, 'Zabrání mu úroveň izolace READ COMMITTED a vyšší.'),
    mc('Co je deadlock (uváznutí)?', ['Dvě transakce na sebe navzájem čekají kvůli zámkům', 'Pád serveru', 'Smazání tabulky', 'Příliš mnoho indexů'], 0, 'SŘBD deadlock detekuje a jednu transakci zruší.'),
    mc('Jaká je výchozí úroveň izolace v PostgreSQL?', ['READ COMMITTED', 'SERIALIZABLE', 'READ UNCOMMITTED', 'REPEATABLE READ'], 0, 'PostgreSQL navíc používá MVCC – čtení neblokuje zápis.'),
    mc('Jak SŘBD zajistí atomicitu a trvanlivost?', ['Transakčním logem (žurnálem)', 'Indexy', 'Pohledy', 'Triggery'], 0, 'Write-ahead log: změny se nejdřív zapíšou do logu.'),
    mc('Co znamená SAVEPOINT?', ['Pojmenovaný bod v transakci, ke kterému lze vrátit ROLLBACK TO', 'Automatická záloha', 'Potvrzení transakce', 'Uložení dotazu'], 0, 'ROLLBACK TO SAVEPOINT x vrátí jen část transakce.'),
    mc('Jaký je rozdíl mezi DELETE a TRUNCATE?', ['DELETE maže vybrané řádky (WHERE), TRUNCATE rychle vyprázdní celou tabulku', 'Žádný', 'TRUNCATE smaže i strukturu tabulky', 'DELETE nelze vrátit'], 0, 'DROP TABLE odstraní i strukturu.'),
    mc('Co je NULL?', ['Neznámá nebo chybějící hodnota', 'Nula', 'Prázdný řetězec', 'Chyba'], 0, 'Porovnává se IS NULL / IS NOT NULL.'),
    mc('Které integritní omezení hlídá, že hodnota cizího klíče existuje v odkazované tabulce?', ['Referenční integrita', 'Entitní integrita', 'Doménová integrita', 'Žádné'], 0, 'Entitní = PK, doménová = typ/CHECK/NOT NULL.'),
    mc('Co je anomálie při mazání?', ['Smazáním jednoho údaje nechtěně přijdeme o jiný (smažu poslední knihu a zmizí nakladatelství)', 'Nelze smazat řádek', 'Smaže se celá tabulka', 'Rollback'], 0, 'Řeší ji normalizace.')
  ] },
  { id: 'zk7', name: 'Ústní: rozšířené okruhy', items: [
    mc('Jaký zámek může na stejném řádku držet více transakcí současně?', ['Sdílený (pro čtení)', 'Výlučný (pro zápis)', 'Žádný', 'Jakýkoli'], 0, 'Výlučný zámek drží jen jedna transakce.'),
    mc('Co zaručuje dvoufázové zamykání (2PL)?', ['Serializovatelnost rozvrhu', 'Že nevznikne deadlock', 'Rychlejší dotazy', 'Trvanlivost dat'], 0, 'Deadlock při 2PL vzniknout může.'),
    mc('Jak se jmenuje rozvrh, který dá stejný výsledek jako nějaké provedení transakcí jedna po druhé?', ['Serializovatelný', 'Sériový', 'Paralelní', 'Atomický'], 0, 'Sériový = opravdu jedna po druhé.'),
    mc('Která úroveň izolace jako jediná zabrání i fantomovým řádkům?', ['SERIALIZABLE', 'READ COMMITTED', 'REPEATABLE READ (podle standardu)', 'READ UNCOMMITTED'], 0, 'Podle standardu SQL fantomům zabrání jen SERIALIZABLE.'),
    mc('Který JOIN vrátí i zákazníky bez objednávky (s NULL ve sloupcích objednávky)?', ['ZAKAZNIK LEFT JOIN OBJEDNAVKA', 'ZAKAZNIK INNER JOIN OBJEDNAVKA', 'ZAKAZNIK CROSS JOIN OBJEDNAVKA', 'ZAKAZNIK RIGHT JOIN OBJEDNAVKA'], 0, 'LEFT JOIN zachová všechny řádky levé tabulky.'),
    mc('Proč je NOT IN nebezpečné, když poddotaz vrací NULL?', ['Podmínka pak není pravdivá pro žádný řádek a dotaz nevrátí nic', 'Způsobí chybu', 'Vrátí všechny řádky', 'Nic se nestane'], 0, 'x NOT IN (1, NULL) je neznámé (UNKNOWN). Bezpečnější je NOT EXISTS.'),
    mc('Kdy se spustí trigger?', ['Automaticky při INSERT, UPDATE nebo DELETE nad tabulkou', 'Jen když ho zavoláš příkazem CALL', 'Při každém SELECT', 'Při přihlášení správce'], 0, 'Proceduru voláš sám, trigger se spouští událostí.'),
    mc('Co znamená WITH GRANT OPTION?', ['Uživatel může přidělené právo předat dalším', 'Právo platí jen dočasně', 'Uživatel se stane správcem', 'Právo se nedá odebrat'], 0, 'GRANT SELECT ON t TO u WITH GRANT OPTION.'),
    mc('Které tři úrovně má architektura ANSI/SPARC?', ['Externí, konceptuální, interní', 'Klient, server, síť', 'Logická, fyzická, síťová', 'DDL, DML, DCL'], 0, 'Oddělení úrovní dává nezávislost dat.'),
    mc('Co znamená zkratka BASE u NoSQL databází?', ['Basically Available, Soft state, Eventual consistency', 'Backup, Archive, Store, Export', 'Basic Atomic Serializable Execution', 'Binary Access Storage Engine'], 0, 'Protiklad k ACID – volnější konzistence kvůli škálování.'),
    mc('Jak se nazývá hierarchie nadtyp – podtyp (OSOBA → STUDENT, ZAMESTNANEC) v ER modelu?', ['ISA (generalizace/specializace)', 'Identifikační vztah', 'Vztah M:N', 'Rekurzivní vztah'], 0, 'Podtypy dědí atributy nadtypu.'),
    mc('Čím se liší OLAP od OLTP?', ['OLAP slouží k analýzám nad historickými daty, OLTP k běžnému provozu s mnoha krátkými transakcemi', 'OLAP je rychlejší pro INSERT', 'OLTP nepoužívá SQL', 'Nijak'], 0, 'Datový sklad, hvězdicové schéma, ETL.'),
    mc('Co je dvoufázový commit (2PC)?', ['Protokol, kterým se transakce potvrdí na všech uzlech distribuované DB, nebo na žádném', 'Dvojí uložení zálohy', 'Commit a pak rollback', 'Zámek ve dvou fázích'], 0, 'Fáze přípravy a fáze potvrzení.'),
    mc('Co při obnově po pádu udělá SŘBD s transakcemi, které nebyly potvrzeny?', ['Vrátí je (UNDO) podle logu', 'Dopíše je (REDO)', 'Nechá je rozpracované', 'Potvrdí je'], 0, 'Potvrzené se dopíšou (REDO), nepotvrzené se vrátí (UNDO).'),
    mc('Která tabulka porušuje 2NF?', ['POLOZKA(id_objednavka, id_produkt, pocet, nazev_produktu)', 'PRODUKT(id_produkt, nazev_produktu, cena)', 'KATEGORIE(id_kategorie, nazev_kategorie)', 'ZAKAZNIK(id_zakaznik, jmeno, email)'], 0, 'nazev_produktu závisí jen na části složeného klíče (id_produkt).'),
    mc('Který typ indexu se hodí jen pro dotazy na rovnost (ne na rozsahy)?', ['Hash index', 'B-strom', 'Shlukovaný index', 'Složený index'], 0, 'B-strom zvládne i <, > a ORDER BY.'),
    mc('Co říká Coddovo pravidlo zaručeného přístupu?', ['Každá hodnota je dosažitelná přes název tabulky, sloupec a hodnotu primárního klíče', 'Každý uživatel má přístup ke všem datům', 'Přístup jen přes pohledy', 'Data musí být šifrovaná'], 0, 'Jedno z Coddových pravidel.')
  ] },
  { id: 'zk8', name: 'Ze starších zkoušek (2021)', items: [
    mc('Která z možností patří mezi NEvýhody SQL (kritika SQL)?', ['Problematická existence WHERE a HAVING', 'Přenositelnost aplikací', 'Nižší náklady na zaškolení', 'Společný přístup v heterogenním prostředí'], 0, 'Další nevýhody: dialekty výrobců, nelogické výrazy, nelze vlastní funkce a proměnné, duplicita konstruktů.', { exam: 1 }),
    mc('Kterým příkazem SQL*Plus vypíšeš názvy sloupců tabulky a jejich datové typy?', ['DESCRIBE student', 'LIST student', 'SHOW student', 'SELECT TYPES FROM student'], 0, 'DESCRIBE (zkráceně DESC).'),
    mc('Kterým příkazem SQL*Plus spustíš uložený skript h:\\vypis?', ['START h:\\vypis', 'RUN h:\\vypis', 'LIST h:\\vypis', 'EXEC h:\\vypis'], 0, 'SAVE soubor uloží buffer, START soubor ho spustí. RUN spouští obsah bufferu.'),
    mc('Jak v SQL*Plus vytvoříš dotaz, který se zeptá na obor?', ['PROMPT + ACCEPT promenna a v dotazu &promenna', 'INPUT promenna', 'DECLARE promenna', 'Nejde to'], 0, "PROMPT Zadej obor / ACCEPT obor CHAR / … WHERE obor = '&obor'."),
    mc('Co znázorňuje v Chenově E-R diagramu tmavý (vyplněný) puntík u entity?', ['Primární klíč', 'Cizí klíč', 'Nepovinný atribut', 'Vztah'], 0, 'Puntíky = atributy, tmavý = identifikátor (PK).'),
    mc('Kde by měla být realizována datová integrita?', ['Na straně serveru – v databázi', 'Jen v klientské aplikaci', 'V tabulkovém procesoru', 'Nikde, stačí školení uživatelů'], 0, 'Na serveru se pravidla hůř obejdou a snáz se udržují.'),
    mc('Proč je průměr stipendií přesnější s podmínkou WHERE stip > 0?', ['Studenti bez stipendia (0) by průměr zkreslili směrem dolů', 'AVG neumí nuly', 'Kvůli GROUP BY', 'Bez WHERE dotaz nefunguje'], 0, 'Ze cvičení: SELECT rocnik, AVG(stip) FROM student WHERE stip > 0 GROUP BY rocnik.'),
    mc('Jaký datový typ je pro umělý primární klíč nevhodný?', ['Dlouhý VARCHAR', 'NUMBER', 'Krátký kód CHAR', 'INTEGER se sekvencí'], 0, 'Podle skript: umělý klíč jako číslo nebo krátký kód.'),
    mc('Co je účelem datové normalizace?', ['Prověřit strukturální správnost a konzistenci datového modelu', 'Zrychlit síť', 'Zašifrovat data', 'Vytvořit zálohu'], 0, 'Nahrazuje relace relacemi s jednodušší strukturou, bez redundance.'),
    txt('Zvětši sloupec bydliste v tabulce STUDENT na VARCHAR2(15) (Oracle).', [/ALTER TABLE STUDENT MODIFY ?\(? ?BYDLISTE VARCHAR2? ?\( ?15 ?\)/], 'ALTER TABLE student MODIFY bydliste VARCHAR2(15);', 'V Oracle MODIFY, v PostgreSQL ALTER COLUMN … TYPE.'),
    txt('Přejmenuj tabulku STUDENT na STUDENTI.', [/RENAME STUDENT TO STUDENTI|ALTER TABLE STUDENT RENAME TO STUDENTI/], 'RENAME student TO studenti;', 'Oracle: RENAME, standardně ALTER TABLE … RENAME TO.'),
    txt('Přejmenuj sloupec STIP na STIPENDIUM tabulky STUDENT postupem ze cvičení: přidej nový sloupec NUMBER(4), zkopíruj hodnoty a starý sloupec zruš.', [/ALTER TABLE STUDENT ADD ?\(? ?STIPENDIUM NUMBER ?\( ?4 ?\)/, /UPDATE STUDENT SET STIPENDIUM ?= ?STIP/, /ALTER TABLE STUDENT DROP COLUMN STIP\b/], 'ALTER TABLE student ADD stipendium NUMBER(4);\nUPDATE student SET stipendium = stip;\nALTER TABLE student DROP COLUMN stip;', 'Dnes jde i ALTER TABLE student RENAME COLUMN stip TO stipendium.'),
    txt('Vytvoř savepoint RUSENI, smaž z tabulky STUD11 všechny studenty bez stipendia (stip = 0) a pak se vrať na savepoint.', [/SAVEPOINT RUSENI/, /DELETE FROM STUD11 WHERE STIP ?= ?0/, /ROLLBACK TO (SAVEPOINT )?RUSENI/], 'SAVEPOINT ruseni;\nDELETE FROM stud11 WHERE stip = 0;\nROLLBACK TO ruseni;', 'Cvičení 4: po ROLLBACK TO jsou smazaní studenti zpět.'),
    txt('Z tabulky ZKOUSKY(cind, cpred, znamka) vytvoř pohled SPATNISTUDENTI se sloupcem cislo_indexu se studenty, kteří dostali čtyřku.', [/CREATE (OR REPLACE )?VIEW SPATNISTUDENTI/, /SELECT CIND FROM ZKOUSKY WHERE ZNAMKA ?= ?4/], 'CREATE VIEW spatnistudenti (cislo_indexu) AS\n  SELECT cind FROM zkousky WHERE znamka = 4;', 'Pohled s vlastními názvy sloupců v závorce.'),
    txt('Tabulky STUD(cind, jm, kod) a OBORY(kod, nazev): vypiš název oboru, který nikdo nestuduje.', [/SELECT NAZEV FROM OBORY/, /NOT EXISTS ?\( ?SELECT \* FROM STUD WHERE STUD\.KOD ?= ?OBORY\.KOD ?\)|NOT EXISTS ?\( ?SELECT \* FROM STUD WHERE OBORY\.KOD ?= ?STUD\.KOD ?\)|KOD NOT IN ?\( ?SELECT KOD FROM STUD ?\)/], 'SELECT nazev FROM obory\nWHERE NOT EXISTS (SELECT * FROM stud WHERE stud.kod = obory.kod);', 'Klasika ze cvičení 2 i 3: korelovaný NOT EXISTS.', { exam: 1 }),
    txt('Tabulka STUD(cind, jm, datnar): vypiš jméno nejstaršího studenta.', [/SELECT JM FROM STUD WHERE DATNAR ?= ?\( ?SELECT MIN ?\( ?DATNAR ?\) FROM STUD ?\)/], 'SELECT jm FROM stud WHERE datnar = (SELECT MIN(datnar) FROM stud);', 'Nejstarší = nejmenší datum narození → MIN. Nejmladší by byl MAX.', { exam: 1 }),
    txt('Z tabulek AUTA(SPZ, Cena, RokVyroby, RodcisloMajitele) a MAJITELE(RodcisloMajitele, JmenoMajitele, Bydliste, DatumNar) vypiš SPZ a jméno majitelů, kteří bydlí v Praze 1.', [/SELECT SPZ ?, ?JMENOMAJITELE|SELECT JMENOMAJITELE ?, ?SPZ/, /AUTA\.RODCISLOMAJITELE ?= ?MAJITELE\.RODCISLOMAJITELE|MAJITELE\.RODCISLOMAJITELE ?= ?AUTA\.RODCISLOMAJITELE/, /BYDLISTE ?= ?'PRAHA 1'/], "SELECT SPZ, JmenoMajitele\nFROM auta, majitele\nWHERE auta.RodcisloMajitele = majitele.RodcisloMajitele AND Bydliste = 'Praha 1';", 'Zkouškový příklad: spojení dvou tabulek ve WHERE.', { exam: 1 }),
    txt('Tabulka STUD(cind, jm, roc): vypiš počty studentů za jednotlivé ročníky seřazené podle ročníku.', [/SELECT ROC ?, ?COUNT ?\( ?(\*|CIND) ?\) FROM STUD GROUP BY ROC ORDER BY ROC/], 'SELECT roc, COUNT(*) FROM stud GROUP BY roc ORDER BY roc;', 'Bez ORDER BY nemusí být ročníky seřazené.')
  ] },
  { id: 'zk3', name: 'SQL nad e-shopem', items: [
    sql('Vypiš jmeno, prijmeni a email všech zákazníků z Brna.', E, "SELECT jmeno, prijmeni, email FROM ZAKAZNIK WHERE mesto = 'Brno';", 'Rozehřívačka: SELECT – FROM – WHERE.'),
    sql('Vypiš nazev_produktu a cenu produktů, které nejsou skladem (skladem = 0).', E, 'SELECT nazev_produktu, cena FROM PRODUKT WHERE skladem = 0;', 'Číslo bez apostrofů.'),
    sql('Vypiš nazev_produktu a cenu všech produktů z kategorie Knihy.', E, "SELECT p.nazev_produktu, p.cena FROM PRODUKT p JOIN KATEGORIE k ON p.id_kategorie = k.id_kategorie WHERE k.nazev_kategorie = 'Knihy';", 'Název kategorie je v tabulce KATEGORIE → spojení přes id_kategorie.'),
    sql('Vyber všechny zákazníky, kteří neudělali žádnou objednávku a zároveň nevložili žádný komentář. Z atributů jmeno a prijmeni slož fullname. Seřaď podle fullname od A do Z.', E,
      "SELECT jmeno || ' ' || prijmeni AS fullname\nFROM ZAKAZNIK z\nWHERE NOT EXISTS (SELECT 1 FROM OBJEDNAVKA o WHERE o.id_zakaznik = z.id_zakaznik)\n  AND NOT EXISTS (SELECT 1 FROM KOMENTAR k WHERE k.id_zakaznik = z.id_zakaznik)\nORDER BY fullname;",
      'Ze zkoušky 2026. Jde to i přes NOT IN (SELECT id_zakaznik FROM …) nebo LEFT JOIN … WHERE o.id_objednavka IS NULL. Spojení textu: || nebo CONCAT(jmeno, \' \', prijmeni).', { exam: 1, ord: 1 }),
    sql('Vypiš názvy produktů (nazev_produktu), které si nikdo nikdy neobjednal.', E, 'SELECT nazev_produktu FROM PRODUKT WHERE id_produkt NOT IN (SELECT id_produkt FROM POLOZKA_OBJEDNAVKY);', 'Objednané produkty jsou v POLOZKA_OBJEDNAVKY (spojení přes id_produkt – identifikační vztah).', { exam: 1 }),
    sql('Vypiš jmeno a prijmeni zákazníků, kteří mají nějakou objednávku ve stavu nová. Každého jen jednou.', E, "SELECT DISTINCT z.jmeno, z.prijmeni FROM ZAKAZNIK z JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik WHERE o.stav = 'nová';", 'DISTINCT kvůli zákazníkům s více novými objednávkami.'),
    sql('Pro každého zákazníka, který má aspoň jednu objednávku, vypiš jmeno, prijmeni a počet jeho objednávek. Seřaď od největšího počtu.', E, 'SELECT z.jmeno, z.prijmeni, COUNT(*) AS pocet_objednavek\nFROM ZAKAZNIK z JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik\nGROUP BY z.id_zakaznik, z.jmeno, z.prijmeni\nORDER BY pocet_objednavek DESC;', 'GROUP BY přes zákazníka. V PostgreSQL musí být v GROUP BY všechny neagregované sloupce ze SELECT (nebo PK).', { exam: 1 }),
    sql('Pro každou kategorii vypiš nazev_kategorie a počet produktů v ní.', E, 'SELECT k.nazev_kategorie, COUNT(p.id_produkt) AS pocet\nFROM KATEGORIE k LEFT JOIN PRODUKT p ON p.id_kategorie = k.id_kategorie\nGROUP BY k.nazev_kategorie;', 'LEFT JOIN zachová i kategorie bez produktů (tady žádná není, ale na zkoušce může).'),
    sql('Kolik kusů produktu Hrnek se celkem prodalo (součet pocet přes všechny objednávky)?', E, "SELECT SUM(pol.pocet) FROM POLOZKA_OBJEDNAVKY pol JOIN PRODUKT p ON p.id_produkt = pol.id_produkt WHERE p.nazev_produktu = 'Hrnek';", 'Spojení položky s produktem přes id_produkt.'),
    sql('Vypiš id_objednavka a celkovou cenu objednávky (součet pocet × cena_za_kus) pro objednávky, jejichž celková cena přesahuje 5000 Kč.', E, 'SELECT id_objednavka, SUM(pocet * cena_za_kus) AS celkem\nFROM POLOZKA_OBJEDNAVKY\nGROUP BY id_objednavka\nHAVING SUM(pocet * cena_za_kus) > 5000;', 'Podmínka na součet skupiny → HAVING, ne WHERE.', { exam: 1 }),
    sql('Vypiš jmeno a prijmeni zákazníků z Prahy, kteří vytvořili objednávku v roce 2024. Každého jen jednou.', E, "SELECT DISTINCT z.jmeno, z.prijmeni\nFROM ZAKAZNIK z JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik\nWHERE z.mesto = 'Praha' AND EXTRACT(YEAR FROM o.datum_vytvoreni) = 2024;", "Rok z data v PostgreSQL: EXTRACT(YEAR FROM datum). Jde i datum BETWEEN '2024-01-01' AND '2024-12-31'."),
    sql('Pro produkty, které mají alespoň dva komentáře, vypiš nazev_produktu a průměrné hodnocení.', E, 'SELECT p.nazev_produktu, AVG(k.hodnoceni) AS prumer\nFROM PRODUKT p JOIN KOMENTAR k ON k.id_produkt = p.id_produkt\nGROUP BY p.id_produkt, p.nazev_produktu\nHAVING COUNT(*) >= 2;', 'AVG + HAVING COUNT(*) >= 2.'),
    sql('Vypiš id_objednavka a datum_vytvoreni všech objednávek zákazníka Jan Novák, od nejnovější.', E, "SELECT o.id_objednavka, o.datum_vytvoreni\nFROM OBJEDNAVKA o JOIN ZAKAZNIK z ON z.id_zakaznik = o.id_zakaznik\nWHERE z.jmeno = 'Jan' AND z.prijmeni = 'Novák'\nORDER BY o.datum_vytvoreni DESC;", 'Jméno a příjmení jsou dva sloupce.', { ord: 1 }),
    sql('Zobraz zákazníky s objednávkami vytvořenými v roce 2023 a později, ale jen ty objednávky, které obsahují alespoň dva různé produkty. Vypiš jmeno, prijmeni, id_objednavka a celkový počet kusů všech produktů v objednávce. Seřaď podle počtu kusů od největšího a vyber jen top 10 záznamů.', E,
      "SELECT z.jmeno, z.prijmeni, o.id_objednavka, SUM(pol.pocet) AS celkem_kusu\nFROM ZAKAZNIK z\n  JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik\n  JOIN POLOZKA_OBJEDNAVKY pol ON pol.id_objednavka = o.id_objednavka\nWHERE o.datum_vytvoreni >= '2023-01-01'\nGROUP BY z.jmeno, z.prijmeni, o.id_objednavka\nHAVING COUNT(DISTINCT pol.id_produkt) >= 2\nORDER BY celkem_kusu DESC\nLIMIT 10;",
      'Těžký dotaz ze zkoušky 2026. Postup: spoj tři tabulky → WHERE na datum → GROUP BY objednávka → HAVING počet různých produktů → ORDER BY součet DESC → LIMIT 10. Kdyby zadání znělo „přesně dva produkty“, dej HAVING COUNT(DISTINCT …) = 2. Rok můžeš psát i EXTRACT(YEAR FROM o.datum_vytvoreni) >= 2023.', { exam: 1, hard: 1, ord: 1 }),
    sql('Vypiš jmeno a prijmeni zákazníků, kteří si koupili všechny produkty z kategorie Knihy.', E,
      "SELECT z.jmeno, z.prijmeni\nFROM ZAKAZNIK z\n  JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik\n  JOIN POLOZKA_OBJEDNAVKY pol ON pol.id_objednavka = o.id_objednavka\n  JOIN PRODUKT p ON p.id_produkt = pol.id_produkt\n  JOIN KATEGORIE k ON k.id_kategorie = p.id_kategorie\nWHERE k.nazev_kategorie = 'Knihy'\nGROUP BY z.id_zakaznik, z.jmeno, z.prijmeni\nHAVING COUNT(DISTINCT p.id_produkt) = (\n  SELECT COUNT(*) FROM PRODUKT p2 JOIN KATEGORIE k2 ON k2.id_kategorie = p2.id_kategorie\n  WHERE k2.nazev_kategorie = 'Knihy');",
      '„Všechny“ = dělení. V SQL: počet různých koupených knih se rovná počtu všech knih. Jde i dvojitým NOT EXISTS.', { hard: 1 }),
    sql('Pro každou kategorii vypiš nazev_kategorie a tržbu (součet pocet × cena_za_kus) z doručených objednávek vytvořených v roce 2024. Seřaď od nejvyšší tržby.', E,
      "SELECT k.nazev_kategorie, SUM(pol.pocet * pol.cena_za_kus) AS trzba\nFROM KATEGORIE k\n  JOIN PRODUKT p ON p.id_kategorie = k.id_kategorie\n  JOIN POLOZKA_OBJEDNAVKY pol ON pol.id_produkt = p.id_produkt\n  JOIN OBJEDNAVKA o ON o.id_objednavka = pol.id_objednavka\nWHERE o.stav = 'doručená' AND o.datum_vytvoreni BETWEEN '2024-01-01' AND '2024-12-31'\nGROUP BY k.nazev_kategorie\nORDER BY trzba DESC;",
      'Čtyři tabulky v řetězu: kategorie → produkt → položka → objednávka.', { hard: 1, ord: 1 }),
    mc('V ER diagramu na zkoušce chyběla šipka cizího klíče mezi POLOZKA_OBJEDNAVKY a PRODUKT, vztah byl jen označený „Identifying“. Jak tabulky spojíš?', ['POLOZKA_OBJEDNAVKY.id_produkt = PRODUKT.id_produkt – id_produkt je součástí PK položky', 'Nejde je spojit', 'Přes KATEGORIE', 'Kartézským součinem bez podmínky'], 0, 'Identifikační vztah = FK je součástí primárního klíče. Názvy sloupců najdeš v seznamu tabulek pod editorem.', { tb: ['POLOZKA_OBJEDNAVKY', 'PRODUKT'], exam: 1 })
  ] },
  { id: 'zk4', name: 'Příkazy mimo SELECT', items: [
    mc('Do které skupiny patří CREATE, ALTER a DROP?', ['DDL – definice dat', 'DML – manipulace s daty', 'DCL – řízení přístupu', 'TCL – řízení transakcí'], 0, 'Data Definition Language.'),
    mc('Do které skupiny patří INSERT, UPDATE a DELETE?', ['DML – manipulace s daty', 'DDL – definice dat', 'DCL – řízení přístupu', 'TCL – řízení transakcí'], 0, 'Data Manipulation Language.'),
    mc('Do které skupiny patří COMMIT, ROLLBACK a SAVEPOINT?', ['TCL – řízení transakcí', 'DCL – řízení přístupu', 'DDL – definice dat', 'DML – manipulace s daty'], 0, 'Transaction Control Language.'),
    cmds('Vypiš 3 různé příkazy pro řízení transakcí (každý na nový řádek).', 3, 'Např. BEGIN, COMMIT, ROLLBACK, SAVEPOINT, SET TRANSACTION.', { grp: 'TCL' }),
    cmds('Vypiš 10 různých databázových příkazů mimo dotazování (tj. jiných než SELECT). Každý na nový řádek, stačí klíčová slova, např. CREATE TABLE.', 10, 'Ze zkoušky 2026 (3 body). Bezpečná desítka: CREATE TABLE, ALTER TABLE, DROP TABLE, INSERT, UPDATE, DELETE, GRANT, REVOKE, COMMIT, ROLLBACK. Navíc: CREATE VIEW, CREATE INDEX, TRUNCATE, SAVEPOINT, CREATE ROLE…', { exam: 1 }),
    txt('Napiš CREATE TABLE pro tabulku KATEGORIE: id_kategorie (celé číslo, primární klíč) a nazev_kategorie (text do 50 znaků, povinný).', [/CREATE TABLE KATEGORIE/, /ID_KATEGORIE (INTEGER|INT|SERIAL|NUMBER|BIGINT|SMALLINT)[^,]*PRIMARY KEY|PRIMARY KEY ?\( ?ID_KATEGORIE ?\)/, /NAZEV_KATEGORIE (VARCHAR2?|CHARACTER VARYING) ?\( ?50 ?\) NOT NULL/], 'CREATE TABLE kategorie (\n  id_kategorie INTEGER PRIMARY KEY,\n  nazev_kategorie VARCHAR(50) NOT NULL\n);', 'Povinný = NOT NULL.'),
    txt('Vlož do tabulky KATEGORIE novou kategorii s id 5 a názvem Hračky.', [/INSERT INTO KATEGORIE/, /VALUES ?\( ?5 ?, ?'HRACKY' ?\)/], "INSERT INTO kategorie (id_kategorie, nazev_kategorie) VALUES (5, 'Hračky');", 'INSERT INTO tabulka (sloupce) VALUES (hodnoty).'),
    txt('Zdraž všechny produkty kategorie s id 1 o 10 %.', [/UPDATE PRODUKT SET CENA ?= ?(CENA ?\* ?1\.1|CENA ?\* ?1\.10|1\.1 ?\* ?CENA|CENA ?\+ ?CENA ?\* ?0\.1)/, /WHERE ID_KATEGORIE ?= ?1/], 'UPDATE produkt SET cena = cena * 1.1 WHERE id_kategorie = 1;', 'Bez WHERE bys zdražil všechno.'),
    txt('Smaž všechny komentáře s hodnocením menším než 3.', [/DELETE FROM KOMENTAR WHERE HODNOCENI ?< ?3|DELETE FROM KOMENTAR WHERE HODNOCENI ?<= ?2/], 'DELETE FROM komentar WHERE hodnoceni < 3;', 'DELETE FROM tabulka WHERE podmínka.'),
    txt('Přidej do tabulky ZAKAZNIK sloupec telefon (text do 20 znaků).', [/ALTER TABLE ZAKAZNIK ADD (COLUMN )?TELEFON (VARCHAR2?|CHARACTER VARYING) ?\( ?20 ?\)/], 'ALTER TABLE zakaznik ADD COLUMN telefon VARCHAR(20);', 'ALTER TABLE … ADD [COLUMN] …'),
    txt('Dej uživateli analytik právo číst tabulku OBJEDNAVKA a pak mu ho zase odeber.', [/GRANT SELECT ON OBJEDNAVKA TO ANALYTIK/, /REVOKE SELECT ON OBJEDNAVKA FROM ANALYTIK/], 'GRANT SELECT ON objednavka TO analytik;\nREVOKE SELECT ON objednavka FROM analytik;', 'GRANT … TO, REVOKE … FROM.'),
    txt('Začni transakci, smaž objednávku 120 a pak změnu zruš.', [/BEGIN|START TRANSACTION/, /DELETE FROM OBJEDNAVKA WHERE ID_OBJEDNAVKA ?= ?120/, /ROLLBACK/], 'BEGIN;\nDELETE FROM objednavka WHERE id_objednavka = 120;\nROLLBACK;', 'Po ROLLBACK je objednávka zpět.'),
    txt('Vytvoř index nad sloupcem prijmeni tabulky ZAKAZNIK.', [/CREATE INDEX \w+ ON ZAKAZNIK ?\( ?PRIJMENI ?\)/], 'CREATE INDEX idx_zakaznik_prijmeni ON zakaznik (prijmeni);', 'CREATE INDEX název ON tabulka (sloupec).')
  ] },
  { id: 'zk5', name: 'Relační algebra jako na zkoušce', items: [
    ra('Vypiš jmeno a prijmeni zákazníků z Brna.', E, "ZAKAZNIK(mesto = 'Brno')[jmeno, prijmeni]", 'Selekce, pak projekce.'),
    ra('Vypiš nazev_produktu produktů z kategorie Knihy.', E, "{PRODUKT * KATEGORIE(nazev_kategorie = 'Knihy')}[nazev_produktu]", 'Přirozené spojení přes id_kategorie.'),
    ra('Vypiš nazev_produktu produktů, které si nikdo neobjednal.', E, '{PRODUKT !<* POLOZKA_OBJEDNAVKY}[nazev_produktu]', 'Antispojení: produkty bez protějšku v položkách.', { exam: 1 }),
    ra('Vypiš jmeno a prijmeni zákazníků, kteří nemají žádnou objednávku ani komentář.', NOR, '{{ZAKAZNIK !<* OBJEDNAVKA} !<* KOMENTAR}[jmeno, prijmeni]', 'Dvakrát antispojení.', { exam: 1 }),
    ra('Vypiš jmeno a prijmeni zákazníků, kteří mají stornovanou objednávku.', NOR, "{ZAKAZNIK <* OBJEDNAVKA(stav = 'stornovaná')}[jmeno, prijmeni]", 'Polospojení: zákazníci, kteří mají protějšek.'),
    ra('Vypiš jmeno a prijmeni zákazníků, kteří si koupili všechny knihy (produkty s id_kategorie = 2).', E, '{{{OBJEDNAVKA * POLOZKA_OBJEDNAVKY}[id_zakaznik, id_produkt] ÷ PRODUKT(id_kategorie = 2)[id_produkt]} * ZAKAZNIK}[jmeno, prijmeni]', '„Všechny“ → dělení. Dělenec (zákazník, produkt), dělitel (produkt).', { hard: 1 }),
    ra('Find the names of students enrolled in the course Databases.', EN, "{STUDENT * ENROLLMENT * COURSE(title = 'Databases')}[name]", 'Anglické zadání ze zkoušky: model je jiný, ale jednoduchý. Natural join přes student_id a course_id.', { exam: 1 }),
    ra('Find the titles of courses worth more than 4 credits.', EN, 'COURSE(credits > 4)[title]', 'Selection, then projection.', { exam: 1 }),
    ra('Find the names of students who are not enrolled in any course.', EN, '{STUDENT !<* ENROLLMENT}[name]', 'Antijoin (nebo STUDENT[student_id] \\ ENROLLMENT[student_id], pak spojit se STUDENT).', { exam: 1 }),
    ra('Find the names of students from Prague who got grade 1 in some course.', EN, "{STUDENT(city = 'Prague') <* ENROLLMENT(grade = 1)}[name]", 'Semijoin.'),
    ra('Find the names of students enrolled in all courses.', EN, '{{ENROLLMENT[student_id, course_id] ÷ COURSE[course_id]} * STUDENT}[name]', 'Division: „all“ → ÷.', { hard: 1, exam: 1 })
  ] },
  { id: 'zk6', name: 'Konceptuální schéma z textu', items: [
    mc('Jak z textového zadání nejlépe poznáš entity?', ['Podstatná jména, o kterých se eviduje víc údajů', 'Slovesa', 'Čísla v textu', 'Přídavná jména'], 0, 'Slovesa → vztahy, vlastnosti → atributy.'),
    mc('Zadání: „Student se zapisuje na předměty, u zápisu se eviduje známka.“ Kam patří atribut známka?', ['Do vazební entity ZAPIS (student × předmět)', 'K entitě STUDENT', 'K entitě PREDMET', 'Nikam'], 0, 'Známka je vlastnost vztahu M:N – patří do vazební tabulky.'),
    mc('Kam dáš cizí klíč u vztahu 1:N (oddělení má více zaměstnanců)?', ['Do tabulky na straně N (zaměstnanec)', 'Do tabulky na straně 1', 'Do obou', 'Do nové tabulky'], 0, 'Zaměstnanec nese id oddělení.'),
    mc('Zadání: „Každá objednávka obsahuje jeden nebo více produktů v určitém počtu kusů.“ Jak to namodeluješ?', ['Vazební entita POLOZKA s id objednávky, id produktu a počtem', 'Atribut produkty v OBJEDNAVKA', 'Sloupec pocet v PRODUKT', 'Jedna tabulka OBJEDNAVKA_PRODUKT_ZAKAZNIK'], 0, 'M:N s atributem vztahu → vazební (slabá) entita, identifikační vztahy.', { exam: 1 }),
    schema('Knihovna: čtenář (číslo průkazu, jméno, adresa) si půjčuje knihy (ISBN, název, autor). U každé výpůjčky se eviduje datum výpůjčky a datum vrácení. Čtenář má víc výpůjček a kniha se půjčuje opakovaně.', ['cislo_prukazu', 'jmeno', 'adresa', 'isbn', 'nazev', 'autor', 'datum_vypujcky', 'datum_vraceni'],
      [{ n: 'CTENAR', a: ['cislo_prukazu', 'jmeno', 'adresa'] }, { n: 'KNIHA', a: ['isbn', 'nazev', 'autor'] }, { n: 'VYPUJCKA', a: ['cislo_prukazu', 'isbn', 'datum_vypujcky', 'datum_vraceni'] }],
      'Výpůjčka je vazební entita mezi čtenářem a knihou (M:N) a nese data výpůjčky.', { exam: 1 }),
    schema('Autoservis: zákazník (id, jméno, telefon) vlastní jedno nebo více aut (SPZ, značka, model). Na každém autě se provádí opravy (id opravy, datum, popis, cena). Auto patří právě jednomu zákazníkovi.', ['id_zakaznika', 'jmeno', 'telefon', 'spz', 'znacka', 'model', 'id_opravy', 'datum', 'popis', 'cena'],
      [{ n: 'ZAKAZNIK', a: ['id_zakaznika', 'jmeno', 'telefon'] }, { n: 'AUTO', a: ['spz', 'znacka', 'model', 'id_zakaznika'] }, { n: 'OPRAVA', a: ['id_opravy', 'datum', 'popis', 'cena', 'spz'] }],
      'Dva vztahy 1:N: zákazník → auta, auto → opravy. FK vždy na straně N.', { exam: 1 }),
    schema('Kino: film (id, název, délka) se promítá v sálech (číslo sálu, kapacita). Každé představení má čas začátku, promítá jeden film v jednom sále.', ['id_filmu', 'nazev', 'delka', 'cislo_salu', 'kapacita', 'id_predstaveni', 'cas_zacatku'],
      [{ n: 'FILM', a: ['id_filmu', 'nazev', 'delka'] }, { n: 'SAL', a: ['cislo_salu', 'kapacita'] }, { n: 'PREDSTAVENI', a: ['id_predstaveni', 'cas_zacatku', 'id_filmu', 'cislo_salu'] }],
      'Představení odkazuje na film i sál.', { exam: 1 }),
    schema('Škola: student (osobní číslo, jméno) se zapisuje na předměty (kód, název, kredity). U každého zápisu se eviduje známka.', ['os_cislo', 'jmeno', 'kod_predmetu', 'nazev', 'kredity', 'znamka'],
      [{ n: 'STUDENT', a: ['os_cislo', 'jmeno'] }, { n: 'PREDMET', a: ['kod_predmetu', 'nazev', 'kredity'] }, { n: 'ZAPIS', a: ['os_cislo', 'kod_predmetu', 'znamka'] }],
      'M:N → vazební entita ZAPIS se složeným klíčem (os_cislo, kod_predmetu) a atributem známka.', { exam: 1 }),
    schema('E-shop: zákazník (id, jméno, e-mail) vytváří objednávky (id, datum vytvoření). Objednávka obsahuje produkty (id, název, cena) a u každého produktu v objednávce počet kusů.', ['id_zakaznik', 'jmeno', 'email', 'id_objednavka', 'datum_vytvoreni', 'id_produkt', 'nazev_produktu', 'cena', 'pocet'],
      [{ n: 'ZAKAZNIK', a: ['id_zakaznik', 'jmeno', 'email'] }, { n: 'OBJEDNAVKA', a: ['id_objednavka', 'datum_vytvoreni', 'id_zakaznik'] }, { n: 'PRODUKT', a: ['id_produkt', 'nazev_produktu', 'cena'] }, { n: 'POLOZKA', a: ['id_objednavka', 'id_produkt', 'pocet'] }],
      'Přesně struktura ze zkouškového e-shopu: POLOZKA je slabá entita s identifikačními vztahy k objednávce a produktu.', { exam: 1 }),
    schema('Hotel: host (id, jméno, e-mail) vytváří rezervace (id rezervace, příjezd, odjezd) na pokoje (číslo pokoje, počet lůžek, cena za noc). Jedna rezervace je na jeden pokoj.', ['id_hosta', 'jmeno', 'email', 'id_rezervace', 'prijezd', 'odjezd', 'cislo_pokoje', 'luzka', 'cena_za_noc'],
      [{ n: 'HOST', a: ['id_hosta', 'jmeno', 'email'] }, { n: 'REZERVACE', a: ['id_rezervace', 'prijezd', 'odjezd', 'id_hosta', 'cislo_pokoje'] }, { n: 'POKOJ', a: ['cislo_pokoje', 'luzka', 'cena_za_noc'] }],
      'Rezervace nese cizí klíče na hosta i pokoj.', { exam: 1 })
  ] }
] };

/* ---------- výklad před lekcemi ---------- */
export const EXAM_INTROS = {
  zk1: [
    { h: 'Jak vypadá ústní část', p: 'Místo midtermu byla **ústní zkouška**: dva pojmy na osobu z okruhu databáze, záznam, primární klíč, cizí klíč, vztahy/vazby, transakce a ACID. Pojem je potřeba **definovat a rozvést**, pak přijdou doplňující otázky. Hodnocení 0–20 bodů, povinné minimum 8.' },
    { h: 'Recept na odpověď', p: '1. **Definice jednou větou.** 2. **Příklad** – nejlépe z e-shopu (zákazník, objednávka, produkt). 3. **Dvě tři věci navíc** (druhy klíčů, ON DELETE, úrovně izolace…). Celý přehled je na stránce **Teorie** na hlavní stránce.' },
    { h: 'Příklad: cizí klíč v e-shopu', p: 'OBJEDNAVKA.id_zakaznik odkazuje na ZAKAZNIK.id_zakaznik – každá objednávka patří existujícímu zákazníkovi.', sql: 'SELECT o.id_objednavka, z.jmeno, z.prijmeni FROM OBJEDNAVKA o JOIN ZAKAZNIK z ON o.id_zakaznik = z.id_zakaznik LIMIT 5;' },
    { h: 'Cizí klíč při mazání', p: '`ON DELETE` říká, co se stane, když smažeš řádek, na který jiné odkazují. `CASCADE` smaže i je, `SET NULL` jim odkaz vyprázdní a `RESTRICT` mazání zakáže.', code: 'FOREIGN KEY (id_zakaznik) REFERENCES zakaznik (id_zakaznik)\n  ON DELETE CASCADE' },
    { h: 'COMMIT a ROLLBACK', p: '`COMMIT` změny transakce natrvalo potvrdí, `ROLLBACK` je vrátí zpátky.', code: 'BEGIN;\nUPDATE ucet SET zustatek = zustatek - 500 WHERE id = 1;\nUPDATE ucet SET zustatek = zustatek + 500 WHERE id = 2;\nCOMMIT;' }
  ],
  zk2: [
    { h: 'Doplňující otázky', p: 'Po definici se zkoušející ptá dál: druhy klíčů, co se stane při mazání, jak se řeší M:N, co je deadlock nebo úroveň izolace. Tady si to procvičíš.' },
    { h: 'DELETE, TRUNCATE, DROP', p: '`DELETE FROM t WHERE …` maže vybrané řádky. `TRUNCATE TABLE t` rychle vyprázdní celou tabulku, ale tabulka zůstane. `DROP TABLE t` odstraní tabulku i s její strukturou.' },
    { h: 'SAVEPOINT', p: '`SAVEPOINT x` si v transakci označí místo. `ROLLBACK TO SAVEPOINT x` pak vrátí jen to, co se stalo po něm.', code: 'BEGIN;\nINSERT INTO kategorie VALUES (8, \'Hry\');\nSAVEPOINT x;\nDELETE FROM komentar;\nROLLBACK TO SAVEPOINT x; -- komentáře jsou zpátky\nCOMMIT;                  -- kategorie zůstane' },
    { h: 'Úrovně izolace', p: 'Určují, jak moc se souběžné transakce ovlivňují. Od nejvolnější po nejpřísnější: `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`.' }
  ],
  zk8: [
    { h: 'Ze starších zkoušek a cvičení', p: 'Otázky a příklady z materiálů z roku 2021 (taháky, zkouškové otázky, poznámky ze cvičení v SQL*Plus), které ještě nebyly jinde v aplikaci. Spousta dalších otázek z těchto materiálů je už v sekci **Návrh a teorie** a v lekcích SQL.' },
    { h: 'Změna tabulky: ALTER TABLE a RENAME', p: '`ALTER TABLE` mění strukturu hotové tabulky: `ADD` přidá sloupec, `MODIFY` změní jeho typ (Oracle), `DROP COLUMN` ho zruší. `RENAME` přejmenuje celou tabulku.', code: 'ALTER TABLE predmet ADD kredity NUMBER(2);\nALTER TABLE predmet MODIFY nazev VARCHAR2(80);\nALTER TABLE predmet DROP COLUMN poznamka;\nRENAME predmet TO predmety;' },
    { h: 'Příkazy SQL*Plus', p: '`DESCRIBE tabulka` vypíše sloupce a jejich typy. `SAVE soubor` uloží příkaz do souboru, `START soubor` ho spustí. `PROMPT` vypíše text, `ACCEPT` načte odpověď do proměnné a v dotazu ji použiješ se znakem `&`.', code: "PROMPT Zadej mesto\nACCEPT mesto CHAR\nSELECT * FROM student WHERE bydliste = '&mesto';" },
    { h: 'Návrat na SAVEPOINT', p: '`SAVEPOINT jméno` označí místo, `ROLLBACK TO jméno` vrátí všechno, co se stalo po něm.', code: 'SAVEPOINT zaloha;\nUPDATE student SET stip = 0;\nROLLBACK TO zaloha;' },
    { h: 'NOT EXISTS', p: '`NOT EXISTS (vnořený dotaz)` platí, když vnořený dotaz **nevrátí žádný řádek**. Podmínka uvnitř musí obě tabulky propojit. Příklad: produkty bez jediného komentáře.', sql: 'SELECT nazev_produktu FROM PRODUKT WHERE NOT EXISTS (SELECT * FROM KOMENTAR WHERE KOMENTAR.id_produkt = PRODUKT.id_produkt);' }
  ],
  zk7: [
    { h: 'Rozšířené okruhy', p: 'Otázky, které se na ústních zkouškách z databází objevují i jinde: zamykání a souběh, druhy JOIN, triggery, práva, architektura SŘBD, NoSQL, generalizace, OLAP a zotavení. Vysvětlení najdeš na stránce **Teorie k ústní**.' },
    { h: 'Druhy JOIN', p: '`INNER JOIN` (stačí psát JOIN) nechá jen řádky s protějškem. `LEFT JOIN` přidá i řádky levé tabulky bez protějšku, `RIGHT JOIN` pravé. `CROSS JOIN` spojí každý řádek s každým.', sql: 'SELECT z.prijmeni, o.id_objednavka FROM ZAKAZNIK z LEFT JOIN OBJEDNAVKA o ON o.id_zakaznik = z.id_zakaznik;' },
    { h: 'WITH GRANT OPTION', p: 'Když tohle přidáš na konec `GRANT`, smí uživatel přidělené právo **předat dalším**.', code: 'GRANT SELECT ON produkt TO novak WITH GRANT OPTION;' },
    { h: 'Zámky a izolace', p: '**Sdílený** zámek (čtení) může držet víc transakcí, **výlučný** (zápis) jen jedna. **Dvoufázové zamykání** zámky nejdřív jen získává, pak jen uvolňuje. Nejpřísnější úroveň izolace je `SERIALIZABLE`, ta jediná podle standardu zabrání i nově přibylým (fantomovým) řádkům.' }
  ],
  zk3: [
    { h: 'E-shop ze zkoušky', p: 'Na zkoušce byl jeden ER diagram e-shopu a nad ním pět SQL dotazů (4 lehčí, 1 těžký, každý za 3 body). Výsledek dotazu **neuvidíš**, jen kontrolu syntaxe. Tady si výsledek zobrazit můžeš – zkus si ale nejdřív odpovědět bez spuštění.', tb: E },
    { h: 'Pozor na identifikační vztah', p: 'POLOZKA_OBJEDNAVKY nemá vlastní id – její primární klíč je **(id_objednavka, id_produkt)**. Na zkoušce v diagramu chyběla šipka k produktu, byl tam jen popisek „Identifying“. Spojuje se normálně přes id_produkt.', sql: 'SELECT pol.id_objednavka, p.nazev_produktu, pol.pocet FROM POLOZKA_OBJEDNAVKY pol JOIN PRODUKT p ON p.id_produkt = pol.id_produkt WHERE pol.id_objednavka = 103;' },
    { h: 'PostgreSQL zápis', p: "Spojení textu `jmeno || ' ' || prijmeni`, rok `EXTRACT(YEAR FROM datum)`, prvních 10 řádků `LIMIT 10`. V aplikaci běží SQLite, ale tyhle PostgreSQL zápisy se převedou automaticky.", sql: "SELECT jmeno || ' ' || prijmeni AS fullname FROM ZAKAZNIK WHERE EXTRACT(YEAR FROM datum_registrace) = 2024 ORDER BY fullname;" },
    { h: 'AS = vlastní název sloupce', p: '`AS` pojmenuje sloupec ve výsledku a podle toho názvu pak můžeš i řadit. Počítat jde i přímo v SELECT, třeba `pocet * cena_za_kus`.', sql: 'SELECT id_produkt, SUM(pocet * cena_za_kus) AS trzba FROM POLOZKA_OBJEDNAVKY GROUP BY id_produkt ORDER BY trzba DESC LIMIT 5;' },
    { h: 'Kdo nic nemá: NOT EXISTS', p: '`EXISTS (vnořený dotaz)` platí, když vnořený dotaz vrátí aspoň jeden řádek, `NOT EXISTS`, když nevrátí **žádný**. Uvnitř musí být podmínka, která obě tabulky propojí. Příklad: produkty, ke kterým nikdo nenapsal komentář.', sql: 'SELECT p.nazev_produktu FROM PRODUKT p WHERE NOT EXISTS (SELECT 1 FROM KOMENTAR k WHERE k.id_produkt = p.id_produkt);' },
    { h: 'COUNT(DISTINCT …) a „všechny“', p: '`COUNT(DISTINCT sloupec)` počítá jen **různé** hodnoty. Hodí se na „alespoň dva různé produkty“. Zadání typu „koupil **všechny**“ vyřešíš tak, že porovnáš počet různých koupených s počtem všech.', sql: 'SELECT id_objednavka, COUNT(DISTINCT id_produkt) AS ruznych FROM POLOZKA_OBJEDNAVKY GROUP BY id_objednavka HAVING COUNT(DISTINCT id_produkt) >= 3;' }
  ],
  zk4: [
    { h: 'Skupiny příkazů', p: '**DDL** (definice): CREATE, ALTER, DROP, TRUNCATE. **DML** (data): INSERT, UPDATE, DELETE (+ SELECT). **DCL** (práva): GRANT, REVOKE. **TCL** (transakce): BEGIN, COMMIT, ROLLBACK, SAVEPOINT.' },
    { h: 'Úloha za 3 body', p: 'Na zkoušce: „Vypiš deset databázových příkazů mimo dotazování.“ Stačí klíčová slova. Bezpečná desítka: CREATE TABLE, ALTER TABLE, DROP TABLE, INSERT, UPDATE, DELETE, GRANT, REVOKE, COMMIT, ROLLBACK.' },
    { h: 'Struktura: CREATE, ALTER, INDEX', p: '`CREATE TABLE` vytvoří tabulku, `ALTER TABLE … ADD COLUMN` přidá sloupec. `CREATE INDEX` vytvoří **index**, který zrychlí hledání podle sloupce, podobně jako rejstřík v knize.', code: 'CREATE TABLE sklad (\n  id_sklad INTEGER PRIMARY KEY,\n  adresa VARCHAR(80) NOT NULL\n);\nALTER TABLE sklad ADD COLUMN kapacita INTEGER;\nCREATE INDEX idx_sklad_adresa ON sklad (adresa);' },
    { h: 'Data: INSERT, UPDATE, DELETE', p: '`INSERT` přidá řádek, `UPDATE` změní hodnoty, `DELETE` smaže řádky. U `UPDATE` a `DELETE` nezapomeň na `WHERE`, jinak změníš celou tabulku.', code: "INSERT INTO sklad (id_sklad, adresa) VALUES (1, 'Praha 6');\nUPDATE sklad SET kapacita = kapacita * 2 WHERE id_sklad = 1;\nDELETE FROM sklad WHERE kapacita < 10;" },
    { h: 'Práva a transakce', p: '`GRANT … TO` právo dá, `REVOKE … FROM` ho vezme. `BEGIN` začne transakci, `COMMIT` ji potvrdí a `ROLLBACK` ji celou vrátí.', code: 'GRANT INSERT ON sklad TO skladnik;\nREVOKE INSERT ON sklad FROM skladnik;\n\nBEGIN;\nUPDATE sklad SET kapacita = 0;\nROLLBACK;' }
  ],
  zk5: [
    { h: 'RA na jednoduchém modelu', p: 'Na zkoušce byly dva dotazy v relační algebře, model pokaždé jiný, ale jednoduchý, a jeden byl **celý anglicky**. Tady procvičíš e-shop a malý anglický model studentů a kurzů.', tb: EN },
    { h: 'Slovníček', p: '**find the names of** → projekce [name], **who / where** → selekce ( ), **enrolled in** → spojení *, **not … any** → antispojení !<*, **all** → dělení ÷.', ra: "{STUDENT * ENROLLMENT * COURSE(title = 'Databases')}[name]" },
    { h: 'Značky pro „mají“, „nemají“ a „všechny“', p: '`R <* S` = řádky R, které v S **mají** protějšek. `R !<* S` = řádky R, které ho **nemají**. `R ÷ S` = ti, kdo jsou spojení se **všemi** řádky S. Před dělením si nech jen potřebné sloupce.', ra: 'ENROLLMENT[student_id, course_id] ÷ COURSE[course_id]' }
  ],
  zk6: [
    { h: 'Konceptuální schéma za 6 bodů', p: 'Poslední úloha zkoušky: z textového zadání nakreslit konceptuální schéma ve stejném nástroji jako u projektu. Tady si trénuješ hlavně rozhodnutí: **které entity, které atributy kam a kam jdou cizí klíče**.' },
    { h: 'Postup', p: '1. Podstatná jména s vlastnostmi → **entity**. 2. Jejich vlastnosti → **atributy**, označ identifikátor (PK). 3. Slovesa → **vztahy**, urči kardinalitu (1:1, 1:N, M:N) a povinnost. 4. **M:N** rozlož vazební entitou; atributy vztahu (počet, známka, datum) patří do ní. 5. U 1:N jde cizí klíč na stranu N.' }
  ]
};
