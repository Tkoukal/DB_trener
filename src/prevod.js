/* Převod ER modelu na tabulky (relační schéma): výklad a úlohy. Notace diagramu a zápisu viz src/erd.js.
   Příklady jsou vlastní. Lekce se vkládají do sekce Návrh a teorie za Datové modelování (src/content.js). */
const mc = (q, o, a, ex, x = {}) => ({ t: 'mc', q, o, a, ex, ...x });
const gap = (q, sol, ex, x = {}) => ({ t: 'gap', q, sol, ex, lang: 'sql', ...x });
// a = nabízené atributy, sol = vzorový zápis, bad = neplatné cizí klíče na výběr
const rel = (q, er, a, sol, bad, hint, ex) => { const m = { ui: 'rel', kind: 'Převeď diagram na tabulky', q, er, a, sol, bad, hint, ex }; return { t: 'm', st: 1, q, rel: m, gen: () => m }; };

/* ---------- diagramy ---------- */
const TRIDA = { e: [{ n: 'trida', a: ['#oznaceni', 'patro'] }, { n: 'zak', a: ['#cislo_zaka', '*jmeno', 'prezdivka'] }], r: [{ a: 0, b: 1, c: '1:N', m: [0, 1], n: 'navštěvuje' }] };
const AUTO = { e: [{ n: 'ridic', a: ['#id', '*jmeno'] }, { n: 'auto', a: ['#id', '*znacka'] }], r: [{ a: 0, b: 1, c: '1:N', m: [0, 0], n: 'řídí' }] };
const PRUKAZ = { e: [{ n: 'osoba', a: ['#rodne_cislo', '*jmeno'] }, { n: 'prukaz', a: ['#cislo_prukazu', '*platnost'] }], r: [{ a: 0, b: 1, c: '1:1', m: [0, 1], n: 'má' }] };
const KROUZEK = { e: [{ n: 'student', a: ['#os_cislo', '*jmeno'] }, { n: 'krouzek', a: ['#nazev', 'mistnost'] }], r: [{ a: 0, b: 1, c: 'M:N', m: [0, 0], n: 'chodi_do' }] };
const SEF = { e: [{ n: 'zamestnanec', a: ['#id', '*jmeno'] }], r: [{ a: 0, b: 0, c: '1:N', m: [0, 0], n: 'vede' }] };
const KOLA = { e: [{ n: 'zakaznik', a: ['#email', '*jmeno'] }, { n: 'vypujcka', a: ['#cislo', '*od', 'do'] }, { n: 'kolo', a: ['#vyrobni_cislo', '*typ'] }],
  r: [{ a: 0, b: 1, c: '1:N', m: [0, 1], n: 'si půjčí' }, { a: 2, b: 1, c: '1:N', m: [0, 1], n: 'je půjčeno' }] };
const FAKTURA = { e: [{ n: 'faktura', a: ['#cislo_faktury', '*datum'] }, { n: 'radek', a: ['#poradi', '*popis', '*castka'] }], r: [{ a: 0, b: 1, c: '1:N', m: [1, 1], id: 1, n: 'obsahuje' }] };
const LETISTE = { e: [{ n: 'letiste', a: ['#kod', '*mesto'] }, { n: 'terminal', a: ['#pismeno', 'kapacita'] }, { n: 'prepazka', a: ['#cislo_prepazky', '*spolecnost'] }],
  r: [{ a: 0, b: 1, c: '1:N', m: [1, 1], id: 1, n: 'má' }, { a: 1, b: 2, c: '1:N', m: [0, 1], n: 'stojí v' }] };
const VOZIDLO = { e: [{ n: 'vozidlo', a: ['#spz', '*znacka'], sub: [{ n: 'osobni', a: ['*pocet_mist'] }, { n: 'nakladni', a: ['*nosnost'] }] }] };
const ZAPAS = { e: [{ n: 'tym', a: ['#nazev', '*mesto'] }, { n: 'zapas', a: ['#cislo', '*datum'] }], r: [{ a: 0, b: 1, c: '1:N', m: [0, 1], n: 'domácí' }, { a: 0, b: 1, c: '1:N', m: [0, 1], n: 'hosté' }] };
const SMYCKA = { e: [{ n: 'oddeleni', a: ['#kod', '*nazev'] }, { n: 'pracovnik', a: ['#os_cislo', '*jmeno'] }, { n: 'projekt', a: ['#zkratka', '*rozpocet'] }],
  r: [{ a: 0, b: 1, c: '1:N', m: [0, 1], n: 'zaměstnává' }, { a: 1, b: 2, c: '1:N', m: [0, 1], n: 'řídí' }, { a: 0, b: 2, c: '1:N', m: [0, 1], n: 'platí' }] };
const NAVSTEVA = { e: [{ n: 'pacient', a: ['#rodne_cislo', '*jmeno'] }, { n: 'navsteva', a: ['#datum', 'diagnoza'] }, { n: 'lekar', a: ['#cislo_lekare', '*obor'] }],
  r: [{ a: 0, b: 1, c: '1:N', m: [0, 1], id: 1, n: 'přijde na' }, { a: 2, b: 1, c: '1:N', m: [0, 1], id: 1, n: 'vyšetřuje' }] };

const er1 = { id: 'er1', name: 'Převod ER na tabulky', items: [
  mc('Jak se v zápisu relačního schématu označí primární klíč?', ['Podtržením', 'Hvězdičkou *', 'Velkými písmeny', 'Šipkou'], 0, 'Hvězdička patří povinným atributům mimo klíč. Klíč je povinný automaticky, proto ji nedostane.'),
  mc('Co v zápisu zak(cislo_zaka, *jmeno, prezdivka) znamená hvězdička u jmeno?', ['Atribut je povinný, v SQL NOT NULL', 'Atribut je součást klíče', 'Atribut je cizí klíč', 'Atribut se může opakovat'], 0, 'U prezdivka hvězdička není, může tedy zůstat prázdná.'),
  mc('Vztah na obrázku je 1:N. Kam patří cizí klíč?', ['Do tabulky zak', 'Do tabulky trida', 'Do obou tabulek', 'Do nové tabulky navstevuje'], 0, 'Žák chodí do jedné třídy, takže stačí jeden sloupec u žáka. Třída má žáků mnoho a do jednoho sloupce by se nevešli.', { er: TRIDA }),
  mc('Půlka čáry u entity auto je čárkovaná. Co to znamená pro cizí klíč v tabulce auto?', ['Smí být prázdný (NULL), v zápisu je bez hvězdičky', 'Musí být vyplněný, v zápisu má hvězdičku', 'Bude součást primárního klíče', 'Cizí klíč nevznikne'], 0, 'Čárkovaná půlka = nepovinná účast. Auto zrovna řidiče mít nemusí.', { er: AUTO }),
  mc('Co správně říká zápis auto[id_ridic] ⊆ ridic[id]?', ['Každá vyplněná hodnota id_ridic v tabulce auto existuje jako id v tabulce ridic', 'Každý řidič musí mít auto', 'Tabulka auto je součást tabulky ridic', 'id_ridic je primární klíč tabulky auto'], 0, 'Vlevo je vždy tabulka s cizím klíčem, vpravo klíč tabulky, na kterou se odkazuje.'),
  mc('Kolik tabulek vznikne z tohoto diagramu?', ['Tři, přibude vazební tabulka', 'Dvě', 'Jedna', 'Čtyři'], 0, 'Vztah M:N potřebuje vlastní tabulku, která má v klíči klíče obou stran.', { er: KROUZEK }),
  mc('Ve vztahu 1:1 mezi osoba a prukaz je cizí klíč v tabulce prukaz. Čím v SQL zajistíš, že jeden člověk nebude mít dva průkazy?', ['Omezením UNIQUE na cizím klíči', 'Omezením NOT NULL na cizím klíči', 'Omezením CHECK', 'Ničím, cizí klíč to hlídá sám'], 0, 'Bez UNIQUE by to byl vztah 1:N. V textovém zápisu se UNIQUE nepíše, v CREATE TABLE ano.', { er: PRUKAZ }),
  gap('Doplň příkaz podle zápisu auto(spz, *znacka, *cislo_rp) a auto[cislo_rp] ⊆ ridic[cislo_rp]. Klíčem je spz.', 'CREATE TABLE auto (\n  spz VARCHAR(10) ⟦PRIMARY KEY⟧,\n  znacka VARCHAR(30) ⟦NOT NULL⟧,\n  cislo_rp INTEGER NOT NULL ⟦REFERENCES⟧ ridic (cislo_rp)\n);', 'Podtržení → PRIMARY KEY, hvězdička → NOT NULL, inkluze ⊆ → REFERENCES.'),
  rel('Převeď vztah 1:N. Každý žák musí patřit do nějaké třídy.', TRIDA, ['oznaceni', 'patro', 'cislo_zaka', 'jmeno', 'prezdivka'],
    'trida(#oznaceni, patro)\nzak(#cislo_zaka, *jmeno, prezdivka, *oznaceni)\nzak[oznaceni] ⊆ trida[oznaceni]', ['trida[oznaceni] ⊆ zak[oznaceni]'],
    'Cizí klíč patří na stranu N, tedy k žákovi. Půlka čáry u žáka je plná, proto bude povinný.', 'Převzatý klíč si nechává svůj název oznaceni, protože v tabulce zak se nic takového neopakuje.'),
  rel('Převeď vztah 1:N, kde se obě entity identifikují atributem id. Auto řidiče mít nemusí.', AUTO, ['id', 'jmeno', 'znacka', 'id_ridic', 'id_auto'],
    'ridic(#id, *jmeno)\nauto(#id, *znacka, id_ridic)\nauto[id_ridic] ⊆ ridic[id]', ['ridic[id_auto] ⊆ auto[id]', 'auto[id] ⊆ ridic[id]'],
    'V tabulce auto už id je, převzatý klíč se proto přejmenuje podle tabulky, ze které pochází.', 'Dva atributy se v jedné tabulce nesmí jmenovat stejně, proto id_ridic. Účast auta je nepovinná, takže bez hvězdičky.'),
  rel('Převeď vztah 1:1. Průkaz vždy někomu patří, ale ne každý průkaz má.', PRUKAZ, ['rodne_cislo', 'jmeno', 'cislo_prukazu', 'platnost'],
    'osoba(#rodne_cislo, *jmeno)\nprukaz(#cislo_prukazu, *platnost, *rodne_cislo)\nprukaz[rodne_cislo] ⊆ osoba[rodne_cislo]', ['osoba[cislo_prukazu] ⊆ prukaz[cislo_prukazu]'],
    'U 1:1 dej cizí klíč na tu stranu, kde je účast povinná. Nezůstanou pak prázdné hodnoty.', 'Kdyby byl cizí klíč v tabulce osoba, lidé bez průkazu by v něm měli NULL.'),
  rel('Převeď vztah M:N. Nová tabulka se jmenuje podle vztahu.', KROUZEK, ['os_cislo', 'jmeno', 'nazev', 'mistnost'],
    'student(#os_cislo, *jmeno)\nkrouzek(#nazev, mistnost)\nchodi_do(#os_cislo, #nazev)\nchodi_do[os_cislo] ⊆ student[os_cislo]\nchodi_do[nazev] ⊆ krouzek[nazev]', ['student[os_cislo] ⊆ chodi_do[os_cislo]', 'krouzek[nazev] ⊆ student[nazev]'],
    'Vazební tabulka převezme klíče obou stran a oba dohromady tvoří její klíč.', 'Klíčem je dvojice: student chodí do více kroužků a kroužek má více studentů, ale každá dvojice je v tabulce jen jednou.'),
  rel('Převeď rekurzivní vztah: zaměstnanec může mít nejvýš jednoho vedoucího.', SEF, ['id', 'jmeno', 'id_vedouci'],
    'zamestnanec(#id, *jmeno, id_vedouci)\nzamestnanec[id_vedouci] ⊆ zamestnanec[id]', ['zamestnanec[id] ⊆ zamestnanec[id_vedouci]'],
    'Nová tabulka nevznikne. Cizí klíč ukazuje zpátky do stejné tabulky a potřebuje jiný název než id.', 'Ředitel vedoucího nemá, proto je id_vedouci nepovinný.'),
  rel('Převeď půjčovnu kol na tři tabulky. Výpůjčka má vlastní číslo.', KOLA, ['email', 'jmeno', 'cislo', 'od', 'do', 'vyrobni_cislo', 'typ'],
    'zakaznik(#email, *jmeno)\nvypujcka(#cislo, *od, do, *email, *vyrobni_cislo)\nkolo(#vyrobni_cislo, *typ)\nvypujcka[email] ⊆ zakaznik[email]\nvypujcka[vyrobni_cislo] ⊆ kolo[vyrobni_cislo]', ['kolo[vyrobni_cislo] ⊆ vypujcka[vyrobni_cislo]', 'zakaznik[email] ⊆ vypujcka[email]'],
    'Výpůjčka je na straně N u obou vztahů, takže dostane dva cizí klíče.', 'Výpůjčka má svůj klíč cislo, proto jsou oba cizí klíče jen povinné a do klíče nepatří.')
] };

const er2 = { id: 'er2', name: 'Slabé entity, ISA a smyčky', items: [
  mc('Jaký bude klíč tabulky radek?', ['cislo_faktury a poradi dohromady', 'Jen poradi', 'Jen cislo_faktury', 'Nové umělé id'], 0, 'Řádek číslo 1 je na každé faktuře. Jednoznačný je až spolu s číslem faktury.', { er: FAKTURA }),
  mc('Co v diagramu říká krátká příčka přes čáru u entity?', ['Vztah je identifikační, entita převezme klíč druhé strany do svého klíče', 'Vztah je nepovinný', 'Vztah je 1:1', 'Vztah se do tabulek nepřevádí'], 0, 'Tak se v Data Modeleru pozná slabá entita.', { er: FAKTURA }),
  mc('Tabulka terminal má klíč (kod, pismeno). Jak na ni odkáže prepazka?', ['prepazka[kod, pismeno] ⊆ terminal[kod, pismeno]', 'prepazka[pismeno] ⊆ terminal[pismeno]', 'prepazka[kod] ⊆ letiste[kod]', 'terminal[kod, pismeno] ⊆ prepazka[kod, pismeno]'], 0, 'Cizí klíč ukazuje vždy na celý klíč. Samotné písmeno A má terminál na spoustě letišť.'),
  mc('Celou ISA hierarchii převedeš do jedné tabulky. Co se stane s povinnými atributy podtypů?', ['Musí být nepovinné, protože u druhého podtypu zůstanou prázdné', 'Zůstanou povinné', 'Stanou se součástí klíče', 'Do tabulky se nedají'], 0, 'U nákladního auta není co vyplnit do pocet_mist. Navíc přidej atribut, který říká, o jaký druh jde.', { er: VOZIDLO }),
  mc('Kdy se pro ISA hodí jen tabulky podtypů, bez tabulky nadtypu?', ['Když každý záznam patří do některého podtypu', 'Vždy, je to nejúspornější', 'Když podtypy nemají vlastní atributy', 'Když na nadtyp odkazuje hodně jiných tabulek'], 0, 'Vozidlo, které není osobní ani nákladní, by nebylo kam uložit. Odkaz na „jakékoli vozidlo“ by navíc neměl kam ukazovat.', { er: VOZIDLO }),
  mc('Mezi zapas a tym jsou dva vztahy. Proč musíš převzatý klíč nazev přejmenovat?', ['V tabulce zapas by byly dva atributy se stejným názvem', 'Protože nazev je vyhrazené slovo', 'Protože cizí klíč se přejmenovává vždy', 'Protože tým není slabá entita'], 0, 'Přejmenuj ho podle role: nazev_domaci a nazev_hoste. Když se nic neopakuje, nech název původní.', { er: ZAPAS }),
  mc('Diagram tvoří smyčku. Co samotné cizí klíče neohlídají?', ['Že projekt řídí člověk z oddělení, které ho platí', 'Že projekt řídí existující pracovník', 'Že projekt platí existující oddělení', 'Že pracovník patří do existujícího oddělení'], 0, 'Dvě cesty od projektu k oddělení mohou skončit jinde. Takové pravidlo se dopisuje zvlášť jako další integritní omezení.', { er: SMYCKA }),
  rel('Převeď fakturu a její řádky. Řádek je slabá entita.', FAKTURA, ['cislo_faktury', 'datum', 'poradi', 'popis', 'castka'],
    'faktura(#cislo_faktury, *datum)\nradek(#cislo_faktury, #poradi, *popis, *castka)\nradek[cislo_faktury] ⊆ faktura[cislo_faktury]', ['faktura[cislo_faktury] ⊆ radek[cislo_faktury]', 'radek[poradi] ⊆ faktura[cislo_faktury]'],
    'Klíč slabé entity = klíč vlastníka + její vlastní označení.', 'Převzaté cislo_faktury je zároveň část klíče i cizí klíč.'),
  rel('Převeď letiště, terminály a přepážky. Přepážka má vlastní číslo platné pro celý svět.', LETISTE, ['kod', 'mesto', 'pismeno', 'kapacita', 'cislo_prepazky', 'spolecnost'],
    'letiste(#kod, *mesto)\nterminal(#kod, #pismeno, kapacita)\nprepazka(#cislo_prepazky, *spolecnost, *kod, *pismeno)\nterminal[kod] ⊆ letiste[kod]\nprepazka[kod, pismeno] ⊆ terminal[kod, pismeno]', ['prepazka[pismeno] ⊆ terminal[pismeno]', 'letiste[kod] ⊆ terminal[kod]'],
    'Terminál je slabý, takže má složený klíč. Přepážka ho musí převzít celý.', 'Odkaz z přepážky rovnou na letiště je zbytečný, plyne už z odkazu na terminál.'),
  rel('Převeď ISA hierarchii tak, že nadtyp i každý podtyp má svou tabulku.', VOZIDLO, ['spz', 'znacka', 'pocet_mist', 'nosnost'],
    'vozidlo(#spz, *znacka)\nosobni(#spz, *pocet_mist)\nnakladni(#spz, *nosnost)\nosobni[spz] ⊆ vozidlo[spz]\nnakladni[spz] ⊆ vozidlo[spz]', ['vozidlo[spz] ⊆ osobni[spz]', 'nakladni[spz] ⊆ osobni[spz]'],
    'Podtyp převezme klíč nadtypu. Společné atributy zůstanou jen v nadtypu.', 'Značku osobního auta zjistíš spojením tabulek osobni a vozidlo přes spz.'),
  rel('Převeď tutéž ISA hierarchii do jediné tabulky. Přibude atribut druh.', VOZIDLO, ['spz', 'znacka', 'druh', 'pocet_mist', 'nosnost'],
    'vozidlo(#spz, *znacka, *druh, pocet_mist, nosnost)', [],
    'Atributy podtypů nemůžou být povinné. Druh ano, jinak nepoznáš, o jaké vozidlo jde.', 'Výhoda je, že nemusíš nic spojovat. Nevýhoda jsou prázdné hodnoty.'),
  rel('Převeď dva vztahy mezi stejnými entitami: zápas má domácí tým a hosty.', ZAPAS, ['nazev', 'mesto', 'cislo', 'datum', 'nazev_domaci', 'nazev_hoste'],
    'tym(#nazev, *mesto)\nzapas(#cislo, *datum, *nazev_domaci, *nazev_hoste)\nzapas[nazev_domaci] ⊆ tym[nazev]\nzapas[nazev_hoste] ⊆ tym[nazev]', ['zapas[nazev_domaci] ⊆ zapas[nazev_hoste]', 'tym[nazev] ⊆ zapas[nazev_domaci]'],
    'Každý vztah dá vlastní cizí klíč. Pojmenuj je podle role.', 'Oba cizí klíče ukazují na stejný sloupec tym[nazev], jen mají jinou roli.'),
  rel('Převeď smyčku: pracovník patří do oddělení, projekt platí oddělení a řídí ho pracovník.', SMYCKA, ['kod', 'nazev', 'os_cislo', 'jmeno', 'zkratka', 'rozpocet'],
    'oddeleni(#kod, *nazev)\npracovnik(#os_cislo, *jmeno, *kod)\nprojekt(#zkratka, *rozpocet, *kod, *os_cislo)\npracovnik[kod] ⊆ oddeleni[kod]\nprojekt[kod] ⊆ oddeleni[kod]\nprojekt[os_cislo] ⊆ pracovnik[os_cislo]', ['projekt[kod] ⊆ pracovnik[kod]', 'oddeleni[kod] ⊆ pracovnik[kod]'],
    'Převeď každý vztah zvlášť, jako by smyčka nebyla. Projekt je dvakrát na straně N.', 'Že řídící pracovník je z platícího oddělení, už tabulky nezaručí. To je potřeba dopsat jako další omezení.'),
  rel('Převeď návštěvy u lékaře. Návštěva je slabá a závisí na pacientovi i na lékaři.', NAVSTEVA, ['rodne_cislo', 'jmeno', 'datum', 'diagnoza', 'cislo_lekare', 'obor'],
    'pacient(#rodne_cislo, *jmeno)\nnavsteva(#datum, #rodne_cislo, #cislo_lekare, diagnoza)\nlekar(#cislo_lekare, *obor)\nnavsteva[rodne_cislo] ⊆ pacient[rodne_cislo]\nnavsteva[cislo_lekare] ⊆ lekar[cislo_lekare]', ['pacient[rodne_cislo] ⊆ navsteva[rodne_cislo]', 'navsteva[rodne_cislo] ⊆ lekar[cislo_lekare]'],
    'Návštěva má dva vlastníky, do klíče převezme oba klíče a přidá datum.', 'Díky datu v klíči může stejný pacient přijít ke stejnému lékaři víckrát. Stejně je postavená tabulka VIS z Moodlu.')
] };

export const ER_LESSONS = [er1, er2];

export const ER_INTROS = {
  er1: [
    { h: 'Co se převádí na co', p: 'Převod jde po částech. Z **entity** je tabulka, z **identifikátoru** primární klíč a ze **vztahu** cizí klíč. Jen vztah M:N potřebuje novou tabulku.', grid: [['V diagramu', 'V tabulkách'], ['entita', 'tabulka'], ['atribut', 'sloupec'], ['identifikátor #', 'primární klíč'], ['povinný atribut *', 'NOT NULL'], ['vztah 1:N', 'cizí klíč na straně N'], ['vztah 1:1', 'cizí klíč + UNIQUE'], ['vztah M:N', 'nová tabulka']] },
    { h: 'Jak číst diagram', p: 'Značky u atributů: `#` klíč, `*` povinný, `o` nepovinný. Rozvětvený konec čáry znamená **mnoho** (N). Každá půlka čáry patří entitě, u které leží: **plná** = musí se účastnit, **čárkovaná** = nemusí. Tady žák třídu mít musí, ale třída může být prázdná.', er: TRIDA },
    { h: 'Zápis v testu', p: 'Názvy piš **malými písmeny**. Klíč **podtrhni**, složený klíč celý najednou. Ostatní povinné atributy mají `*`. Cizí klíč se píše pod tabulky jako `tabulka[sloupec] ⊆ tabulka[klíč]`, vlevo je vždy ta, která odkazuje. `UNIQUE` ani `CHECK` se nepíšou.', rel: 'kniha(#isbn, *nazev, rok, *id_nakladatel)\nnakladatel(#id_nakladatel, *jmeno)\nkniha[id_nakladatel] ⊆ nakladatel[id_nakladatel]', note: 'Pravidla zápisu jsou podle výukových materiálů k předmětu.' },
    { h: 'Vztah 1:N', p: 'Cizí klíč dej **na stranu N**. Když je půlka čáry u ní plná, je povinný (`*`), když čárkovaná, hvězdičku nemá. Název nech původní. Přejmenuj ho, jen když by se v tabulce opakoval: obě tabulky tu mají `id`, proto `id_ridic`.', er: AUTO, rel: 'ridic(#id, *jmeno)\nauto(#id, *znacka, id_ridic)\nauto[id_ridic] ⊆ ridic[id]' },
    { h: 'Vztah 1:1', p: 'Povinná účast na **jedné** straně: cizí klíč patří tam. Povinná na **obou**: stačí jedna společná tabulka. Nepovinná na obou: cizí klíč na kterékoli straně, bez hvězdičky. V SQL k němu přidej `UNIQUE`.', er: PRUKAZ, rel: 'osoba(#rodne_cislo, *jmeno)\nprukaz(#cislo_prukazu, *platnost, *rodne_cislo)\nprukaz[rodne_cislo] ⊆ osoba[rodne_cislo]' },
    { h: 'Vztah M:N', p: 'Vznikne **vazební tabulka** pojmenovaná podle vztahu. Její klíč tvoří klíče obou stran dohromady.', er: KROUZEK, rel: 'student(#os_cislo, *jmeno)\nkrouzek(#nazev, mistnost)\nchodi_do(#os_cislo, #nazev)\nchodi_do[os_cislo] ⊆ student[os_cislo]\nchodi_do[nazev] ⊆ krouzek[nazev]' },
    { h: 'Ze zápisu do SQL', p: 'Podtržení je `PRIMARY KEY`, hvězdička `NOT NULL`, cizí klíč `REFERENCES`. U složeného klíče se `PRIMARY KEY` píše až na konec, za sloupce.', code: 'CREATE TABLE prukaz (\n  cislo_prukazu INTEGER PRIMARY KEY,\n  platnost DATE NOT NULL,\n  rodne_cislo CHAR(10) NOT NULL UNIQUE REFERENCES osoba (rodne_cislo)\n);\nCREATE TABLE chodi_do (\n  os_cislo INTEGER REFERENCES student (os_cislo),\n  nazev VARCHAR(40) REFERENCES krouzek (nazev),\n  PRIMARY KEY (os_cislo, nazev)\n);' }
  ],
  er2: [
    { h: 'Slabá entita', p: 'Slabá entita se sama jednoznačně neurčí. Řádek číslo 1 má každá faktura. V diagramu ji poznáš podle **krátké příčky** přes čáru. Do klíče převezme klíč vlastníka.', er: FAKTURA, rel: 'faktura(#cislo_faktury, *datum)\nradek(#cislo_faktury, #poradi, *popis, *castka)\nradek[cislo_faktury] ⊆ faktura[cislo_faktury]' },
    { h: 'Odkaz na složený klíč', p: 'Kdo odkazuje na slabou entitu, musí převzít **celý** její klíč. Nejčastější chyba je vzít jen jeho část.', er: LETISTE, rel: 'letiste(#kod, *mesto)\nterminal(#kod, #pismeno, kapacita)\nprepazka(#cislo_prepazky, *spolecnost, *kod, *pismeno)\nterminal[kod] ⊆ letiste[kod]\nprepazka[kod, pismeno] ⊆ terminal[kod, pismeno]' },
    { h: 'ISA: nadtyp a podtypy', p: 'Podtypy jsou nakreslené **uvnitř** nadtypu. Převést je jde třemi způsoby. **Tabulka pro každou entitu**: podtyp převezme klíč nadtypu.', er: VOZIDLO, rel: 'vozidlo(#spz, *znacka)\nosobni(#spz, *pocet_mist)\nnakladni(#spz, *nosnost)\nosobni[spz] ⊆ vozidlo[spz]\nnakladni[spz] ⊆ vozidlo[spz]' },
    { h: 'ISA: zbylé dva způsoby', p: '**Jedna tabulka**: přidáš druh a atributy podtypů ztratí povinnost. **Jen podtypy**: společné atributy se zopakují v každém z nich. To funguje, jen když každý záznam do některého podtypu patří.', rel: 'vozidlo(#spz, *znacka, *druh, pocet_mist, nosnost)\n\nosobni(#spz, *znacka, *pocet_mist)\nnakladni(#spz, *znacka, *nosnost)' },
    { h: 'Víc vztahů mezi stejnými entitami', p: 'Každý vztah dá vlastní cizí klíč. Názvy by se opakovaly, tak je přejmenuj podle **role**.', er: ZAPAS, rel: 'tym(#nazev, *mesto)\nzapas(#cislo, *datum, *nazev_domaci, *nazev_hoste)\nzapas[nazev_domaci] ⊆ tym[nazev]\nzapas[nazev_hoste] ⊆ tym[nazev]' },
    { h: 'Smyčka', p: 'Když vztahy tvoří kruh, převeď každý zvlášť. Pak si polož otázku, jestli obě cesty musí vést na stejné místo. Tady projekt může řídit člověk z jiného oddělení, než které ho platí. Pokud to nesmí nastat, napiš to jako **další integritní omezení**, cizí klíče to neohlídají.', er: SMYCKA }
  ]
};
