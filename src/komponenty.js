/* Kurz Komponentová tvorba softwaru (C#): pojmy a významy jako slovíčka + základní otázky.
   Vlastní formulace podle témat přednášek; doslovné otázky ze školy sem nepatří (repo je veřejné).
   p: [pojem, význam], m: otázky s výběrem [otázka, [správně, špatně…], proč, kód] */
import { deck, mc } from './drill.js';
import { KTS_HINTS } from './komponenty-napovedy.js';

export const KTS_PACKS = [
  { id: 'oop', name: 'Objekty a třídy', p: [
    ['Objekt', 'celek, který v sobě spojuje data a chování'],
    ['Identita objektu', 'to, čím se objekt liší od všech ostatních, i když mají stejná data'],
    ['Stav objektu', 'hodnoty, které má objekt právě uložené'],
    ['Chování objektu', 'všechno, co objekt umí udělat; tvoří ho metody'],
    ['Protokol objektu', 'množina zpráv, na které objekt umí reagovat'],
    ['Třída', 'šablona, podle které se vytvářejí objekty'],
    ['Instance', 'konkrétní objekt vytvořený podle třídy'],
    ['Zapouzdření', 'vnitřek objektu není zvenku vidět, přístup je jen přes povolené metody a vlastnosti'],
    ['Abstrakce', 'hledání společných rysů a vynechání podrobností'],
    ['Virtuální stroj', 'vrstva mezi operačním systémem a aplikací, díky které program nezávisí na platformě']
  ], m: [
    ['Z jakých tří složek se skládá objekt?', ['identita, stav a chování', 'třída, metoda a konstruktor', 'dědičnost, polymorfismus a abstrakce', 'namespace, třída a instance'], 'Identita ho odlišuje od ostatních, stav jsou jeho data a chování jeho metody.'],
    ['Třída Student popisuje jméno, ročník a metodu Studuj(). Co je student Karel?', ['instance třídy', 'podtřída', 'rozhraní', 'statická třída'], 'Karel je konkrétní objekt vytvořený podle šablony Student.'],
    ['Čím se liší dvě instance stejné třídy?', ['stavem a identitou', 'seznamem metod', 'protokolem', 'nadtypem'], 'Metody i strukturu mají stejné, liší se hodnotami a tím, že jde o dva různé objekty.']
  ] },
  { id: 'ded', name: 'Dědění a polymorfismus', p: [
    ['Dědění', 'nová třída převezme vše od existující třídy a může přidat něco navíc'],
    ['Nadtyp', 'třída, ze které se dědí'],
    ['Podtyp', 'třída, která dědí z jiné'],
    ['Polymorfismus', 'různé objekty reagují na stejnou zprávu každý po svém'],
    ['Ad-hoc polymorfismus', 'metoda stejného jména existuje ve více verzích pro různé typy argumentů'],
    ['Parametrický polymorfismus', 'kód je napsaný obecně bez vazby na konkrétní typ, v C# přes generika'],
    ['Subtypový polymorfismus', 'podtyp reaguje na stejné zprávy jako nadtyp, v C# přes dědění a rozhraní'],
    ['Substituční princip Liskové', 'instanci nadtypu lze nahradit instancí podtypu a program bude fungovat dál'],
    ['Overriding (přebití)', 'podtyp změní tělo zděděné metody, hlavička zůstane stejná'],
    ['Overloading (přetížení)', 'více metod se stejným názvem, ale jinými parametry'],
    ['Upcasting', 'převod reference na podtyp na referenci na nadtyp; projde vždy a sám'],
    ['Downcasting', 'převod reference na nadtyp na podtyp; musí se napsat výslovně a může selhat']
  ], m: [
    ['Co program vypíše?', ['Haf', 'Zvuk', 'nic', 'program se nepřeloží'], 'Metoda je virtual a pes ji přebil přes override, takže rozhoduje skutečný typ objektu.', 'class Zvire { public virtual void Ozvi() => Console.WriteLine("Zvuk"); }\nclass Pes : Zvire { public override void Ozvi() => Console.WriteLine("Haf"); }\n\nZvire z = new Pes();\nz.Ozvi();'],
    ['Co program vypíše, když u metod chybí virtual a override?', ['Zvuk', 'Haf', 'Zvuk i Haf', 'nic, vyhodí výjimku'], 'Bez virtual rozhoduje typ proměnné, tedy Zvire. Metoda v Pes tu z nadtypu jen skryje a překladač na to upozorní varováním.', 'class Zvire { public void Ozvi() => Console.WriteLine("Zvuk"); }\nclass Pes : Zvire { public void Ozvi() => Console.WriteLine("Haf"); }\n\nZvire z = new Pes();\nz.Ozvi();'],
    ['Které dvě hlavičky ukazují přetížení (overloading)?', ['Secti(int a, int b) a Secti(double a, double b)', 'virtual Secti() a override Secti()', 'Secti(int a) a Odecti(int a)', 'public Secti() ve dvou různých třídách bez dědění'], 'Přetížení znamená stejný název a jiné parametry. Rozdíl může být v počtu i v typu.'],
    ['Která dvě tvrzení o třídách v C# platí současně?', ['třída má jednu nadtřídu a může mít více rozhraní', 'třída má více nadtříd i více rozhraní', 'třída má více nadtříd, ale jen jedno rozhraní', 'třída má jednu nadtřídu a jen jedno rozhraní'], 'C# nemá vícenásobné dědění tříd, rozhraní ale může třída implementovat libovolně mnoho.']
  ] },
  { id: 'net', name: '.NET a zápis kódu', p: [
    ['CLR', 'běhové prostředí .NET, ve kterém běží všechny spravované jazyky'],
    ['BCL', 'základní knihovna tříd .NET: typy, kolekce, vlákna, vstup a výstup'],
    ['Namespace', 'jmenný prostor; odděluje názvy, takže dvě třídy se můžou jmenovat stejně'],
    ['using na začátku souboru', 'dovolí psát názvy z jmenného prostoru zkráceně'],
    ['Assembly (sestava)', 'přeložený celek, soubor .dll nebo .exe'],
    ['PascalCase', 'každé slovo začíná velkým písmenem; třídy, metody, vlastnosti'],
    ['camelCase', 'první písmeno malé, další slova velkým; parametry a lokální proměnné'],
    ['Předpona I', 'takhle začíná název rozhraní'],
    ['Předpona _', 'takhle podle konvence začínají soukromé proměnné třídy'],
    ['Blok { }', 'spojí více příkazů do jednoho; proměnná v něm deklarovaná platí jen uvnitř'],
    ['///', 'dokumentační (XML) komentář']
  ], m: [
    ['Který název odpovídá konvenci .NET pro rozhraní?', ['IUloziste', 'iUloziste', 'uloziste', '_Uloziste'], 'Rozhraní začíná velkým I a pokračuje PascalCase.'],
    ['Proč se tento kód nepřeloží?', ['proměnná x platí jen uvnitř bloku', 'chybí using', 'x musí být static', 'if nemůže mít blok'], 'Proměnná deklarovaná v bloku { } za jeho koncem neexistuje.', 'if (true)\n{\n    int x = 5;\n}\nConsole.WriteLine(x);'],
    ['Co platí o velikosti písmen v C#?', ['cislo a Cislo jsou dva různé názvy', 'na velikosti písmen nezáleží', 'nezáleží na ní jen u metod', 'názvy musí být celé malými písmeny'], 'C# rozlišuje velikost písmen u všech názvů, proto console.writeline nefunguje.']
  ] },
  { id: 'typ', name: 'Datové typy', p: [
    ['Hodnotový typ', 'proměnná drží přímo hodnotu a při přiřazení se kopíruje'],
    ['Referenční typ', 'proměnná drží jen odkaz na objekt v paměti'],
    ['int', '32bitové celé číslo se znaménkem'],
    ['long', '64bitové celé číslo se znaménkem'],
    ['byte', '8bitové celé číslo od 0 do 255'],
    ['double', '64bitové desetinné číslo o základu 2, u desetinných čísel může být nepřesné'],
    ['decimal', '128bitové číslo o základu 10, vhodné pro peníze'],
    ['bool', 'jen true, nebo false'],
    ['char', 'jeden 16bitový znak Unicode'],
    ['string', 'neměnný text; je to referenční typ, ale == porovnává obsah'],
    ['object', 'nejvyšší nadtyp všech typů'],
    ['Boxing', 'zabalení hodnotového typu do object; děje se samo'],
    ['Unboxing', 'vybalení hodnoty z object zpět; musí se napsat výslovně']
  ], m: [
    ['Který typ zvolíš pro částky v korunách a haléřích?', ['decimal', 'float', 'double', 'int s desetinnou čárkou'], 'decimal má základ 10, takže 0,1 uloží přesně. float a double ne.'],
    ['Který z typů je referenční?', ['string', 'int', 'bool', 'struct'], 'string je třída. int, bool i každý struct jsou hodnotové typy.'],
    ['Co je v proměnné s?', ['Hodina má 60 minut.', 'Hodina má {x} minut.', 'Hodina má x minut.', 'nic, kód se nepřeloží'], 'Znak $ před uvozovkami zapne interpolaci, do složených závorek se dosadí hodnota.', 'int x = 60;\nstring s = $"Hodina má {x} minut.";'],
    ['K čemu je @ před uvozovkami, třeba @"c:\\data\\a.txt"?', ['zpětná lomítka se berou doslova', 'text se přeloží jako cesta k souboru', 'do textu se dosadí proměnné', 'text půjde později změnit'], 'V doslovném řetězci není \\ únikový znak, nemusí se zdvojovat.']
  ] },
  { id: 'rid', name: 'Podmínky, cykly, operátory', p: [
    ['if / else', 'větvení podle podmínky true/false'],
    ['switch', 'větvení podle hodnoty jedné proměnné'],
    ['Ternární operátor ? :', 'zkrácená podmínka, která vrátí jednu ze dvou hodnot'],
    ['while', 'cyklus s podmínkou na začátku, nemusí proběhnout ani jednou'],
    ['do while', 'cyklus s podmínkou na konci, proběhne aspoň jednou'],
    ['for', 'cyklus s inicializací, podmínkou a krokem v hlavičce'],
    ['foreach', 'cyklus přes všechny prvky kolekce'],
    ['break', 'okamžitě ukončí cyklus nebo větev switch'],
    ['&&', '„a zároveň“, pravá strana se nevyhodnotí, když je levá false'],
    ['||', '„nebo“, pravá strana se nevyhodnotí, když je levá true'],
    ['?.', 'přistoupí k členu, jen když objekt není null, jinak vrátí null'],
    ['??', 'vrátí levou hodnotu, a když je null, tak pravou'],
    ['??=', 'přiřadí pravou hodnotu, jen když je v proměnné null']
  ], m: [
    ['Kolikrát se vypíše řádek?', ['jednou', 'ani jednou', 'desetkrát', 'pořád dokola'], 'do while nejdřív provede tělo a podmínku ověří až potom.', 'int i = 10;\ndo\n{\n    Console.WriteLine(i);\n    i++;\n} while (i < 10);'],
    ['Co je v proměnné v?', ['neznámé', 'null', 'prázdný text', 'program vyhodí výjimku'], 'Levá strana je null, takže ?? vrátí pravou.', 'string jmeno = null;\nstring v = jmeno ?? "neznámé";'],
    ['Jakou hodnotu má m?', ['3', '7', 'true', 'false'], 'Podmínka a < b platí, vrátí se hodnota před dvojtečkou, tedy a.', 'int a = 3, b = 7;\nint m = (a < b) ? a : b;']
  ] },
  { id: 'tri', name: 'Stavba třídy v C#', p: [
    ['Field', 'proměnná uvnitř třídy, do které se ukládají data'],
    ['Property (vlastnost)', 'používá se jako proměnná, ale uvnitř běží get a set'],
    ['get', 'přístupová metoda, která hodnotu vrací'],
    ['set', 'přístupová metoda, která hodnotu ukládá'],
    ['Konstruktor', 'spustí se při vytvoření instance a nastaví její výchozí stav'],
    ['Implicitní konstruktor', 'prázdný a bez parametrů; překladač ho doplní, když žádný nenapíšeš'],
    ['Dekonstruktor (Deconstruct)', 'rozloží objekt do samostatných proměnných'],
    ['new', 'vytvoří novou instanci'],
    ['static', 'prvek patří celému typu, ne jednotlivým instancím'],
    ['Statická třída', 'nejde z ní vytvořit instance ani dědit a všechny členy má statické'],
    ['void', 'metoda nic nevrací'],
    ['private', 'přístupné jen uvnitř stejné třídy'],
    ['protected', 'přístupné ve třídě a v jejích potomcích'],
    ['internal', 'přístupné jen uvnitř stejné sestavy (assembly)'],
    ['public', 'přístupné odkudkoli'],
    ['partial', 'definice jedné třídy je rozdělená do více souborů']
  ], m: [
    ['Proč se první řádek nepřeloží?', ['třída má jen konstruktor s parametrem', 'třída nemá metodu Main', 'Jmeno musí být private', 'chybí slovo static'], 'Jakmile napíšeš vlastní konstruktor, prázdný už se sám nedoplní.', 'Osoba o = new Osoba();\n\nclass Osoba\n{\n    public string Jmeno { get; set; }\n    public Osoba(string jmeno) { Jmeno = jmeno; }\n}'],
    ['Jak se volá statická metoda Secti třídy Vypocty?', ['Vypocty.Secti(1, 2)', 'new Vypocty().Secti(1, 2)', 'this.Secti(1, 2) z jiné třídy', 'base.Secti(1, 2)'], 'Statický prvek se volá přes název typu, ne přes instanci.'],
    ['Co dělá this?', ['odkazuje na aktuální instanci', 'odkazuje na nadtyp', 'vytvoří kopii objektu', 'označí statický prvek'], 'Na nadtyp míří base. this se hodí, když se parametr jmenuje stejně jako proměnná třídy.']
  ] },
  { id: 'abs', name: 'Rozhraní a abstraktní třídy', p: [
    ['Rozhraní (interface)', 'seznam metod a vlastností, které musí třída mít; název začíná I'],
    ['Abstraktní třída', 'slouží jen jako nadtyp, nejde z ní vytvořit instance, ale může mít hotové metody i data'],
    ['abstract u metody', 'metoda nemá tělo, doplní ho podtyp'],
    ['virtual', 'metoda má tělo a podtyp ho smí změnit'],
    ['override', 'podtyp tímto nahrazuje metodu z nadtypu'],
    ['sealed u třídy', 'z třídy už nejde dědit'],
    ['base', 'odkaz na nadtyp, třeba na jeho konstruktor nebo původní metodu'],
    ['is', 'ověří, jestli je objekt daného typu; vrátí true nebo false'],
    ['as', 'zkusí převod na jiný typ, při neúspěchu vrátí null'],
    ['(Typ)promenna', 'výslovný převod, který při neúspěchu vyhodí výjimku']
  ], m: [
    ['Čím se abstraktní třída liší od rozhraní?', ['může mít vlastní data a konstruktor', 'jde z ní vytvořit instance', 'třída jich může zdědit několik', 'nesmí mít žádnou hotovou metodu'], 'Rozhraní popisuje hlavně to, co má třída umět. Abstraktní třída může nést i společná data, ale zdědit jde jen jednu.'],
    ['Co musí udělat třída, která implementuje rozhraní?', ['mít všechno, co rozhraní předepisuje', 'mít aspoň jednu jeho metodu', 'být abstraktní', 'mít stejný název bez I'], 'Bez všech předepsaných členů se třída nepřeloží. Výjimkou jsou členy, kterým rozhraní samo dalo výchozí tělo.'],
    ['Co bude v proměnné p?', ['null', 'objekt typu Pes', 'výjimka InvalidCastException', 'false'], 'Kocka není Pes. Operátor as výjimku nevyhodí, jen vrátí null.', 'Zvire z = new Kocka();\nPes p = z as Pes;']
  ] },
  { id: 'gen', name: 'Výjimky, delegáty, generika', p: [
    ['Výjimka', 'objekt, který popisuje chybu nebo nečekanou situaci za běhu'],
    ['throw', 'vyhodí výjimku'],
    ['try', 'blok s kódem, který může selhat'],
    ['catch', 'blok, který výjimku zachytí a ošetří'],
    ['finally', 'blok, který proběhne vždy, ať chyba nastane, nebo ne'],
    ['using s IDisposable', 'po skončení bloku objekt samo uklidí, nahradí try/finally'],
    ['Delegát', 'typ, který drží odkaz na metodu s danou signaturou'],
    ['Událost (event)', 'oznámení, že se něco stalo; přihlášené metody se zavolají'],
    ['Func', 'hotový delegát pro metody, které něco vracejí'],
    ['Action', 'hotový delegát pro metody bez návratové hodnoty'],
    ['Generika', 'třída nebo metoda pracuje se zástupným typem T, konkrétní typ se doplní až při použití'],
    ['Typová inference', 'překladač si typ odvodí sám, nemusíš ho psát'],
    ['where u generik', 'omezí, jaké typy lze za T dosadit'],
    ['Rozšiřující metoda', 'přidá metodu k hotovému typu; je statická a první parametr má this'],
    ['ref', 'parametr se předá odkazem, změna se projeví i venku']
  ], m: [
    ['Co program vypíše?', ['A, C, D', 'A, B, C, D', 'A, D', 'A, C'], 'Dělení nulou skočí rovnou do catch, takže B se přeskočí. Pak proběhne finally.', 'int nula = 0;\ntry\n{\n    Console.WriteLine("A");\n    int x = 1 / nula;\n    Console.WriteLine("B");\n}\ncatch (DivideByZeroException) { Console.WriteLine("C"); }\nfinally { Console.WriteLine("D"); }'],
    ['Jak seřadíš více bloků catch?', ['od nejkonkrétnější výjimky po Exception', 'od Exception po nejkonkrétnější', 'podle abecedy', 'na pořadí nezáleží'], 'Použije se první blok, který sedí. Exception sedí na všechno, proto patří na konec.'],
    ['Co program vypíše?', ['5', '25', '10', '0'], 'int se předává hodnotou, metoda změní jen svou kopii. S ref by vyšlo 25.', 'void NaDruhou(int x) { x *= x; }\n\nint cislo = 5;\nNaDruhou(cislo);\nConsole.WriteLine(cislo);'],
    ['Který delegát sedí na metodu int Delka(string s)?', ['Func<string, int>', 'Func<int, string>', 'Action<string>', 'Action<string, int>'], 'U Func je návratový typ vždy poslední. Action nic nevrací.']
  ] },
  { id: 'kol', name: 'Kolekce a data', p: [
    ['Pole (array)', 'pevný počet prvků stejného typu, velikost se už nezmění'],
    ['List<T>', 'seznam s indexem, který může růst i se zmenšovat'],
    ['Dictionary<TKey, TValue>', 'dvojice klíč a hodnota, hledá se podle klíče'],
    ['Queue<T>', 'fronta: první dovnitř, první ven (FIFO)'],
    ['Stack<T>', 'zásobník: poslední dovnitř, první ven (LIFO)'],
    ['IEnumerable<T>', 'rozhraní, díky kterému jde kolekce procházet přes foreach'],
    ['Enumerátor', 'ukazatel, který postupuje kolekcí; má MoveNext() a Current'],
    ['yield return', 'vrací prvky sekvence postupně po jednom'],
    ['IComparable<T>', 'rozhraní s metodou CompareTo, podle které se objekty řadí'],
    ['struct', 'podobá se třídě, ale je to hodnotový typ a nejde z něj dědit'],
    ['enum', 'pojmenované číselné konstanty'],
    ['Tuple (n-tice)', 'několik hodnot pohromadě, hodí se pro návrat více hodnot z metody'],
    ['record', 'typ pro neměnná data, porovnává se podle obsahu'],
    ['with u recordu', 'vytvoří kopii se změněnými hodnotami'],
    ['Serializace', 'převod objektů do podoby, kterou jde uložit, třeba JSON nebo XML']
  ], m: [
    ['Jaký index má poslední prvek pole o 5 prvcích?', ['4', '5', '1', '0'], 'Pole se indexuje od nuly, takže má indexy 0 až 4.'],
    ['Potřebuješ rychle najít studenta podle osobního čísla. Co zvolíš?', ['Dictionary', 'Stack', 'Queue', 'dvourozměrné pole'], 'Dictionary hledá podle klíče, tady je klíčem osobní číslo.'],
    ['Co znamená, když a.CompareTo(b) vrátí záporné číslo?', ['a patří před b', 'a patří za b', 'a a b jsou stejné', 'b je null'], 'Záporné číslo = a je dřív, nula = stejné pořadí, kladné = a je později.'],
    ['Co program vypíše?', ['1', '9', '0', 'nic, vyhodí výjimku'], 'struct je hodnotový typ, do b se zkopírovala hodnota. U třídy by vyšlo 9.', 'struct Bod { public int X; }\n\nBod a = new Bod(); a.X = 1;\nBod b = a;\nb.X = 9;\nConsole.WriteLine(a.X);']
  ] },
  { id: 'lin', name: 'LINQ', p: [
    ['LINQ', 'dotazování na data přímo v C#, stejně pro kolekce, XML i databázi'],
    ['from … in', 'určí zdroj dat a název pro jeden prvek'],
    ['where', 'vybere jen prvky, které splní podmínku'],
    ['select', 'určí, co z každého prvku bude ve výsledku (projekce)'],
    ['orderby', 'seřadí výsledek'],
    ['descending', 'řadí sestupně'],
    ['group … by', 'rozdělí prvky do skupin podle klíče'],
    ['join … on … equals', 'spojí prvky ze dvou zdrojů podle shodného klíče'],
    ['let', 'uloží mezivýsledek do proměnné uvnitř dotazu'],
    ['into', 'pojmenuje dosavadní výsledek, aby se s ním dalo pokračovat'],
    ['Anonymní typ', 'objekt bez pojmenované třídy, new { Jmeno = … }, jen pro čtení']
  ], m: [
    ['Jaký bude výsledek?', ['8, 5', '5, 8', '3, 1', '8, 5, 3, 1'], 'where nechá čísla větší než 3 a descending je seřadí od největšího.', 'int[] cisla = { 5, 1, 8, 3 };\nvar v = from c in cisla\n        where c > 3\n        orderby c descending\n        select c;'],
    ['Které klíčové slovo stojí v dotazu LINQ jako první?', ['from', 'select', 'where', 'orderby'], 'Na rozdíl od SQL se začíná zdrojem dat, select je až na konci.'],
    ['Která metoda odpovídá klíčovému slovu where?', ['Where()', 'Select()', 'GroupBy()', 'OrderBy()'], 'Select() mění podobu prvků, Where() je filtruje.']
  ] },
  { id: 'vzo', name: 'Návrhové vzory', p: [
    ['Návrhový vzor', 'obecné ověřené řešení častého problému při návrhu, ne hotový kód'],
    ['Tvořivé vzory', 'řeší vytváření objektů'],
    ['Strukturální vzory', 'řeší uspořádání tříd a komponent'],
    ['Behaviorální vzory', 'řeší chování a spolupráci objektů'],
    ['Singleton (Jedináček)', 'třída má jen jednu instanci a jeden přístup k ní'],
    ['Builder', 'skládá složitý objekt postupně po krocích'],
    ['Factory Method', 'o tom, jaký objekt vznikne, rozhodne podtyp tvůrce'],
    ['Factory', 'jedna továrna vyrábí podle zadání různé typy objektů'],
    ['Abstract Factory', 'zastřešuje továrny, které vyrábějí celou rodinu souvisejících objektů'],
    ['Adapter (Adaptér)', 'převádí rozhraní třídy na jiné, které klient očekává'],
    ['Decorator (Dekorátor)', 'za běhu přidá objektu další vlastnosti, bez tvorby podtypů'],
    ['Facade (Fasáda)', 'jedna jednoduchá třída, která zakryje složitý subsystém'],
    ['Composite (Skladba)', 'strom z částí a celků, se kterými se pracuje stejně'],
    ['State (Stav)', 'objekt mění chování podle svého vnitřního stavu'],
    ['Strategy (Strategie)', 'více řešení stejného problému, klient vybere, které se použije']
  ], m: [
    ['Do které skupiny patří Singleton, Builder a Abstract Factory?', ['tvořivé', 'strukturální', 'behaviorální', 'databázové'], 'Všechny tři řeší, jak a kdy objekty vznikají.'],
    ['Do které skupiny patří Adapter, Decorator, Facade a Composite?', ['strukturální', 'tvořivé', 'behaviorální', 'testovací'], 'Řeší, jak jsou třídy a objekty poskládané dohromady.'],
    ['Který vzor je v kódu?', ['Singleton', 'Builder', 'Adapter', 'Strategy'], 'Soukromý konstruktor a jediná instance dostupná přes statickou metodu jsou typické pro Singleton.', 'public sealed class Log\n{\n    private static Log _log;\n    private Log() { }\n    public static Log Get() => _log ??= new Log();\n}'],
    ['Navigace umí trasu nejkratší, nejrychlejší a bez dálnic a uživatel si vybere. Který vzor se hodí?', ['Strategy', 'Singleton', 'Composite', 'Facade'], 'Jsou to různá řešení stejného úkolu a volí mezi nimi klient.'],
    ['Složka obsahuje soubory a další složky a velikost se počítá u obou stejně. Který vzor to je?', ['Composite', 'State', 'Adapter', 'Factory'], 'Soubor je list, složka je větev a obojí má stejné rozhraní.']
  ] },
  { id: 'tst', name: 'Refaktoring a testování', p: [
    ['Refaktoring', 'úprava struktury kódu beze změny toho, co kód dělá'],
    ['Pach v kódu', 'příznak, že je kód špatně navržený'],
    ['Božský objekt', 'příliš velká třída, která dělá skoro všechno'],
    ['Líná třída', 'třída, která skoro nic nedělá'],
    ['Pull up', 'přesun metody nebo proměnné do nadtřídy'],
    ['Push down', 'přesun metody nebo proměnné do podtřídy'],
    ['Vyčlenění metody', 'kus dlouhé metody se přesune do nové samostatné metody'],
    ['Unit test', 'automatický test jedné malé části kódu, obvykle třídy nebo metody'],
    ['Aserce (Assert)', 'ověření, že se skutečný výsledek shoduje s očekávaným'],
    ['Arrange', 'příprava testu: vstupy, instance a očekávaný výsledek'],
    ['Act', 'spuštění testované činnosti'],
    ['Pokrytí kódu', 'jak velkou část kódu testy vůbec projdou'],
    ['Cyklomatická složitost', 'počet nezávislých cest algoritmem'],
    ['PVC (parameter value coverage)', 'sleduje, jestli testy zkouší různé hodnoty parametrů']
  ], m: [
    ['Co znamená 100% pokrytí testy?', ['testy prošly celým kódem, chyby v něm ale být můžou', 'v kódu není žádná chyba', 'každá metoda je bez parametrů', 'program jde nasadit bez kontroly'], 'Metoda Vydel(a, b) může být pokrytá testem 10 / 2, a přesto spadne při b = 0.'],
    ['Kdy se má při refaktoringu testovat?', ['před začátkem a po každém kroku', 'jen úplně na konci', 'vůbec, chování se nemění', 'jen když se kód nepřeloží'], 'Testy ověří, že se chování opravdu nezměnilo.'],
    ['V jakém pořadí jdou části testu podle AAA?', ['Arrange, Act, Assert', 'Assert, Act, Arrange', 'Act, Arrange, Assert', 'Arrange, Assert, Act'], 'Připrav, proveď, ověř.'],
    ['Stejných 10 řádků je na třech místech programu. Jak se takový problém jmenuje?', ['duplikovaný kód', 'líná třída', 'přetížení', 'zapouzdření'], 'Je to pach v kódu a řeší se vyčleněním společné metody.']
  ] },
  { id: 'gui', name: 'Grafika a okna', p: [
    ['WinForms', 'okna a ovládací prvky ve Windows, vykreslované přes GDI+'],
    ['WPF', 'novější okna s XAML a kreslením přes grafickou kartu'],
    ['XAML', 'značkovací jazyk pro popis vzhledu okna'],
    ['Form', 'okno, plocha pro zobrazení informací'],
    ['Control', 'základ pro ovládací prvek, který si celý vykreslíš sám'],
    ['UserControl', 'vlastní prvek složený z už hotových prvků'],
    ['GDI+', 'základní kreslení ve Windows bez akcelerace, v .NET System.Drawing'],
    ['Graphics', 'kreslicí plocha, na které se volají kreslicí metody'],
    ['Pen', 'pero na čáry a obrysy'],
    ['Brush', 'štětec na výplně'],
    ['Událost Paint', 'nastane, když je potřeba prvek překreslit'],
    ['Double buffering', 'nejdřív se kreslí do paměti a pak se obraz ukáže najednou, takže nebliká']
  ], m: [
    ['Chceš spojit textové pole a tlačítko do jednoho opakovaně použitelného prvku. Co zvolíš?', ['UserControl', 'Control', 'Pen', 'Singleton'], 'UserControl skládá hotové prvky. Od Control se dědí, když si prvek kreslíš sám.'],
    ['Jak se metoda přihlásí k události?', ['operátorem +=', 'operátorem ==', 'slovem new', 'operátorem ??'], 'Přes += se metoda přidá, přes −= odebere.']
  ] }
];

/* Základní otázky: stručná odpověď, jakou stačí říct u zkoušky */
export const KTS_ORAL = [
  { name: 'Objektové programování', items: [
    ['Co je objekt a jaké má složky?', '**Objekt** spojuje data a chování.', 'Má **identitu** (čím se liší od ostatních), **stav** (uložené hodnoty) a **chování** (metody). Zprávy, na které umí reagovat, tvoří jeho **protokol**.'],
    ['Co je třída a jaký má vztah k objektu?', '**Třída** je šablona. Určuje, jaká data a metody bude objekt mít.', '**Instance** je konkrétní objekt podle té šablony: třída Student, instance Karel.'],
    ['Co říká substituční princip Liskové?', 'Kde program čeká nadtyp, tam musí jít použít i podtyp a nic se nerozbije.', 'Důsledek: podtyp smí přidávat, ale nesmí porušit to, co nadtyp slibuje.'],
    ['Co je dědění a k čemu je?', 'Podtyp převezme vše od nadtypu a může přidat nebo přebít chování.', 'Kód se neopakuje a třídy se dají členit. V C# má třída jen jednu nadtřídu.'],
    ['Co je polymorfismus a jaké má druhy?', 'Různé objekty reagují na stejnou zprávu po svém.', '**Ad-hoc** = přetěžování, **parametrický** = generika, **subtypový** = dědění a rozhraní.', 'Jiný pohled: klasický (různé objekty), stavový (podle stavu), subjektivní (podle odesílatele).']
  ] },
  { name: 'Základy C#', items: [
    ['Jaké jsou konvence pro názvy v .NET?', '**PascalCase**: třídy, metody, vlastnosti, jmenné prostory. **camelCase**: parametry a lokální proměnné.', 'Rozhraní začíná **I**, soukromé proměnné třídy **_**, výjimky končí na Exception.'],
    ['K čemu je namespace?', 'Odděluje názvy, takže můžou existovat dvě třídy se stejným jménem.', 'Přes **using** se názvy píšou zkráceně.'],
    ['Co je blok a jaké jsou druhy komentářů?', 'Blok **{ }** spojuje příkazy a omezuje platnost proměnných.', 'Komentáře: `//` řádkový, `/* */` víceřádkový, `///` dokumentační.'],
    ['Jaké druhy proměnných a typů rozlišujeme?', '**Hodnotové** typy (int, bool, struct, enum) drží přímo hodnotu. **Referenční** (třídy, string, pole) drží odkaz.', 'Podle umístění: lokální proměnná v metodě, instanční proměnná v objektu, statická pro celý typ.'],
    ['Jaké podmínky má C#?', '**if / else**, **switch** podle hodnoty a **ternární operátor** podmínka ? a : b.'],
    ['Jaké cykly má C#?', '**while** (podmínka na začátku), **do while** (proběhne aspoň jednou), **for** (počítadlo), **foreach** (všechny prvky kolekce).']
  ] },
  { name: 'Třídy a rozhraní', items: [
    ['K čemu je konstruktor?', 'Spustí se při **new** a nastaví výchozí stav.', 'Může jich být víc s různými parametry (přetížení). Když žádný nenapíšeš, doplní se prázdný.'],
    ['Overriding a overloading, jaký je rozdíl?', '**Overriding**: podtyp změní metodu nadtypu, stejná hlavička, virtual a override.', '**Overloading**: stejný název, ale jiný počet nebo typy parametrů.'],
    ['Co je statická třída?', 'Nejde z ní vytvořit instance ani dědit a všechny členy musí být statické.', 'Volá se přes název: Console.WriteLine(). Hodí se pro pomocné metody.'],
    ['Co je rozhraní?', 'Předpis metod a vlastností, které třída musí mít.', 'Název začíná I. Třída může implementovat více rozhraní.'],
    ['Co je abstraktní třída a čím se liší od rozhraní?', 'Slouží jen jako nadtyp, instanci z ní nevytvoříš.', 'Na rozdíl od rozhraní může mít data, konstruktor a hotové metody. Zdědit ale jde jen jednu.'],
    ['Co jsou přístupové metody?', '**get** hodnotu vrací, **set** ji ukládá.', 'Díky nim zůstane proměnná soukromá a přístup k ní jde hlídat.']
  ] },
  { name: 'Delegáty, výjimky, generika', items: [
    ['Co je delegát?', 'Typ, který drží odkaz na metodu se shodnou signaturou. Může jich držet i víc najednou.', 'Stojí na něm **události**. Hotové delegáty jsou **Func** (vrací hodnotu) a **Action** (nevrací).'],
    ['Jak se ošetřují výjimky?', '**try** zkouší, **catch** chytá, **finally** proběhne vždy. Výjimka se vyhazuje přes **throw**.', 'Bloky catch se řadí od konkrétní výjimky po obecnou Exception.'],
    ['Co jsou generika a typová inference?', 'Třída nebo metoda pracuje se zástupným typem **T**, například List<T>.', 'Kód je znovupoužitelný a typově bezpečný. **Inference**: překladač typ odvodí sám.']
  ] },
  { name: 'Data, kolekce, LINQ', items: [
    ['Pole a kolekce, jaký je rozdíl?', '**Pole** má pevnou velikost a může být vícerozměrné.', '**Kolekce** (třeba List) za běhu roste i se zmenšuje. Obojí má prvky daného typu.'],
    ['Jaká jsou základní generická rozhraní kolekcí?', '**IEnumerable<T>** procházení, **ICollection<T>** přidávání a mazání, **IList<T>** přístup indexem, **IDictionary<TKey, TValue>** přístup klíčem.'],
    ['Čím se struct liší od třídy?', 'Je to **hodnotový** typ, při přiřazení se kopíruje, nedědí a sám nemůže být null.', 'Hodí se pro malé hodnoty, třeba bod nebo barvu.'],
    ['Co je LINQ a jak vypadá dotaz?', 'Dotazy na data přímo v C#, stejně pro kolekce, XML i databázi.', 'Pořadí: **from** x **in** data, **where** podmínka, **orderby** klíč, **select** výsledek.']
  ] },
  { name: 'Grafika', items: [
    ['Jak lze v C# pracovat s grafikou?', '**GDI+** přes System.Drawing (WinForms), **WPF** s XAML a akcelerací, **UWP** pro Windows 10.', 'Na hry MonoGame, které navazuje na ukončené XNA.'],
    ['UserControl a Control, jaký je rozdíl?', '**UserControl** skládá hotové prvky.', '**Control** je základ pro úplně nový prvek, který si vykreslíš sám v OnPaint.']
  ] },
  { name: 'Návrhové vzory', items: [
    ['Co jsou návrhové vzory a jak se dělí?', 'Obecná řešení častých problémů při návrhu, ne hotový kód.', '**Tvořivé** (vznik objektů), **strukturální** (uspořádání), **behaviorální** (chování).'],
    ['Singleton', 'Tvořivý. Jen jedna instance, soukromý konstruktor, přístup přes statickou metodu.'],
    ['Abstract Factory', 'Tvořivý. Zastřešuje továrny na rodinu souvisejících objektů. Klient nezná konkrétní třídy.'],
    ['Adapter', 'Strukturální. Převede rozhraní třídy na takové, jaké klient očekává.'],
    ['Decorator', 'Strukturální. Za běhu obalí objekt a přidá mu vlastnosti, místo tvorby podtypů.'],
    ['Facade', 'Strukturální. Jedna třída s jednoduchým přístupem ke složitému subsystému. Není to interface.'],
    ['Composite', 'Strukturální. Strom z listů a větví, se všemi se pracuje stejně. Příklad: soubory a složky.'],
    ['State', 'Behaviorální. Objekt se chová jinak podle svého stavu, každý stav má svou třídu.'],
    ['Strategy', 'Behaviorální. Více řešení stejného problému se stejným rozhraním, vybírá klient.']
  ] },
  { name: 'Refaktoring a testy', items: [
    ['Co je refaktoring a kdy ho dělat?', 'Změna struktury kódu beze změny chování.', 'Důvodem jsou **pachy**: duplicitní kód, dlouhá metoda, velká třída, moc parametrů. Testuje se před začátkem a po každém kroku.'],
    ['Co je unit test?', 'Automatický test jedné části kódu. Skládá se z **Arrange, Act, Assert**.', '**Cyklomatická složitost** = počet nezávislých cest. **PVC** = jestli testy zkouší různé hodnoty parametrů.', '100% pokrytí neznamená, že je kód bez chyb.']
  ] }
];

// lekce se číslují podle pořadí (kt1, kt2, …), nové proto přidávej na konec poslední sekce
const lessons = ids => ids.split(' ').map(id => KTS_PACKS.find(x => x.id === id)).map(k => ({ name: k.name, words: k.p, items: k.m.map(([q, o, ex, code]) => mc(q, o, 0, ex, code)) }));
export const KTS = deck('kt', [
  { id: 'kto', name: 'Objekty a třídy', desc: 'Základ všeho: co je objekt, třída, dědění a rozhraní.', lessons: lessons('oop ded tri abs') },
  { id: 'ktc', name: 'Jazyk C#', desc: '.NET, datové typy, podmínky, cykly, výjimky a generika.', lessons: lessons('net typ rid gen') },
  { id: 'ktd', name: 'Data a okna', desc: 'Kolekce, dotazy LINQ a grafika ve Windows.', lessons: lessons('kol lin gui') },
  { id: 'ktv', name: 'Návrh a kvalita kódu', desc: 'Návrhové vzory, refaktoring a testy.', lessons: lessons('vzo tst') }
], { mix: 'Všechno dohromady', clues: KTS_HINTS });

let no = 0;
export const KTS_QUESTIONS = KTS_ORAL.map(g => ({ name: g.name, items: g.items.map(([q, ...a]) => ({ n: ++no, q, a })) }));
