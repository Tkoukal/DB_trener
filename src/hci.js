/* Kurz interakce člověka s počítačem: pojmy k drilování a základní otázky.
   Všechno je napsané vlastními slovy podle přednášek; pojmy přidávej na konec lekce (viz drill.js). */
import { deck, mc } from './drill.js';

const GROUPS = [
  { id: 'ha', name: 'Základy HCI a rozhraní', desc: 'O čem obor je, co dělá dobré rozhraní a jak se počítače ovládaly dřív.', lessons: [
    { name: 'Co je HCI', words: [
      ['HCI', 'Obor o vztahu lidí a interaktivních technologií: jak je vnímáme, ovládáme a kde chybujeme', 'Zkratka Human–Computer Interaction: člověk, počítač a interakce mezi nimi.'],
      ['Interaction Design', 'Navrhování konkrétního průběhu ovládání, užší disciplína než HCI', 'Řeší třeba kroky nákupu jízdenky v aplikaci.'],
      ['Mentální model', 'Představa uživatele o tom, jak systém funguje', 'Když neodpovídá skutečnosti, uživatel dělá chyby.'],
      ['Affordance', 'Vlastnost objektu, která nabízí, co se s ním dá dělat', 'Tlačítko se dá stisknout, posuvník táhnout.'],
      ['Signifier', 'Viditelné vodítko, kde a jak akci provést', 'Text, ikona, podtržení odkazu nebo zvýraznění.'],
      ['Feedback', 'Odezva systému na akci uživatele', 'Změna stavu, zpráva, zvuk nebo animace.'],
      ['Konzistence', 'Stejné věci vypadají a chovají se všude stejně', 'Uživatel se nemusí učit nic dvakrát.'],
      ['Usability', 'Jak snadno, rychle a spokojeně se se systémem pracuje', 'Česky použitelnost: naučit se, zapamatovat si, málo chyb.'],
      ['Utility', 'Zda systém vůbec umí to, co uživatel potřebuje', 'Česky užitečnost. Potřebuješ ji spolu s použitelností.'],
      ['UX', 'Celkový prožitek: očekávání před použitím, samotné použití i dojem po něm', 'Zkratka User Experience, širší pojem než použitelnost.'],
      ['Přístupnost', 'Systém mohou používat lidé s různými schopnostmi', 'Anglicky accessibility, třeba ovládání jen klávesnicí.'],
      ['Kontext použití', 'Kde, kdy a za jakých okolností člověk systém používá', 'Doma v klidu, v autě, v nemocnici nebo ve stresu.']
    ], items: [
      mc('Která trojice nejlépe shrnuje, čeho chce HCI dosáhnout?', ['Účinnost, efektivita, spokojenost', 'Rychlost, cena, vzhled', 'Bezpečnost, výkon, kapacita', 'Originalita, barvy, animace'], 0, 'Uživatel cíle dosáhne, nestojí ho to zbytečné úsilí a je spokojený.'),
      mc('Program umí exportovat fakturu, ale nikdo tu funkci nenajde. Co mu chybí?', ['Použitelnost', 'Užitečnost', 'Výkon', 'Funkce exportu'], 0, 'Funkce existuje, takže užitečnost je v pořádku. Lidé ji ale nedokážou použít.'),
      mc('Čím má návrh rozhraní začít?', ['Cílem uživatele', 'Výběrem technologie', 'Strukturou databáze', 'Barvami a logem'], 0, 'Funkce, obrazovky a technologie jsou až prostředek.')
    ] },
    { name: 'Principy dobrého rozhraní', words: [
      ['UI', 'Prostředek komunikace mezi člověkem a systémem', 'Zkratka User Interface. Může být grafické, hlasové i dotykové.'],
      ['Vizuální hierarchie', 'Velikost, kontrast, mezery a poloha určují, čeho si všimneš nejdřív', 'Hlavní nadpis je větší než popisek.'],
      ['Minimalismus', 'Každý prvek má svůj důvod, zbytečné se odstraní', 'Důležité pak víc vynikne.'],
      ['Whitespace', 'Prázdné místo, které odděluje skupiny a zlepšuje čitelnost', 'Není to promarněná plocha.'],
      ['Progressive disclosure', 'Nejdřív vidíš základ, pokročilé možnosti až na vyžádání', 'Typicky odkaz „Další nastavení“.'],
      ['Recognition over recall', 'Poznat možnost na obrazovce je snazší než si ji vybavit z paměti', 'Nabídka je pro nováčka lehčí než příkazový řádek.'],
      ['Foolproof', 'Návrh počítá s běžnými omyly a nepustí tě do nesmyslného stavu', 'Datum návratu nejde zvolit před odjezdem.'],
      ['Forgiving', 'Omyl jde vzít zpátky', 'Undo, Cancel, Back a potvrzení nevratných akcí.'],
      ['Familiar', 'Rozhraní používá zvyklosti, které už člověk zná', 'Lupa znamená hledání, koš mazání.'],
      ['Pravidlo 80:20', 'Většina lidí používá hlavně malou část funkcí, tu dej nejvíc na oči', 'Je to pomůcka pro stanovení priorit, ne přesný zákon.'],
      ['Dialog', 'Okno, které přeruší práci, protože je potřeba rozhodnutí', 'Na běžné informace se nehodí.'],
      ['Chybová zpráva', 'Řekne, co se stalo, kde je problém a co s tím', '„Invalid input“ nestačí.']
    ], items: [
      mc('Které rozhraní se řídí principem Forgiving?', ['Po smazání zprávy nabídne „Vrátit zpět“', 'Smaže zprávu hned a navždy', 'Tlačítko Smazat schová do menu', 'Místo textu ukáže neznámou ikonu'], 0, 'Dobré rozhraní počítá s tím, že se člověk splete.'),
      mc('Čím se UI design liší od grafického designu?', ['Řeší i chování, úkoly a stavy', 'Nepoužívá barvy', 'Týká se jen webu', 'Neřeší vzhled'], 0, 'Grafický design řeší vizuální sdělení. Pěkné ještě neznamená použitelné.'),
      mc('Co musí člověk u dobré navigace vždy poznat?', ['Kde je, kam může jít a jak se vrátit', 'Kolik má web stránek', 'Kdo web vytvořil', 'Jaký je název databáze'], 0, 'Tyhle tři odpovědi drží orientaci.')
    ] },
    { name: 'Vývoj počítačů a rozhraní', words: [
      ['0. generace', 'Relé a mechanické části, programuje se fyzicky', 'Patří sem počítače Konrada Zuseho.'],
      ['1. generace', 'Elektronky, vstup přes přepínače, karty nebo pásky', '40. a 50. léta, třeba ENIAC.'],
      ['2. generace', 'Tranzistory: menší a spolehlivější stroje pro odbornou obsluhu', 'Vznikají první programovací jazyky a kompilátory.'],
      ['3. generace', 'Integrované obvody a sdílení jednoho počítače více lidmi (time-sharing)', 'Počítače se dál zmenšují a zlevňují.'],
      ['4. generace', 'Mikroprocesor, díky němu vznikají osobní počítače', 'Uživatel sedí doma nebo v kanceláři, ne ve výpočetním středisku.'],
      ['Dávkové zpracování', 'Úlohu odevzdáš operátorovi a čekáš na výsledek', 'Anglicky batch processing. S počítačem přímo nepracuješ.'],
      ['CLI', 'Ovládání psanými příkazy', 'Pro experta rychlé, ale příkazy si musíš pamatovat.'],
      ['WIMP', 'Okna, ikony, menu a ukazatel', 'Zkratka Windows, Icons, Menus, Pointer. Základ klasického grafického rozhraní.'],
      ['Sketchpad', 'Kreslení přímo na obrazovku světelným perem (Ivan Sutherland, 1963)', 'První ukázka přímé grafické manipulace.'],
      ['Douglas Engelbart', 'V systému NLS ukázal myš, hypertext a okna', 'Interakce se tím stala samostatným tématem výzkumu.'],
      ['Xerox Alto', 'Počítač ze 70. let, který spojil bitmapový displej, myš, okna a síť', 'Z laboratoře Xerox PARC, předchůdce dnešní plochy.'],
      ['Konverzační rozhraní', 'Řekneš nebo napíšeš záměr běžným jazykem a systém ho vyloží', 'Je pružné, ale hůř předvídatelné.']
    ], items: [
      mc('Jak šla rozhraní za sebou?', ['Dávky, příkazový řádek, grafické, dotykové, konverzační', 'Příkazový řádek, dávky, dotykové, grafické, konverzační', 'Grafické, dávky, příkazový řádek, dotykové, konverzační', 'Dávky, grafické, příkazový řádek, konverzační, dotykové'], 0, 'Ovládání se postupně přibližuje tomu, jak komunikují lidé.'),
      mc('Která součástka patří ke které generaci? Vyber správné pořadí od 1. do 4.', ['Elektronky, tranzistory, integrované obvody, mikroprocesor', 'Tranzistory, elektronky, mikroprocesor, integrované obvody', 'Relé, tranzistory, elektronky, mikroprocesor', 'Elektronky, integrované obvody, tranzistory, mikroprocesor'], 0, 'Relé patří ještě před ně, do nulté generace.'),
      mc('Jaká je hlavní slabina hlasového ovládání?', ['Není vidět, co všechno můžeš říct', 'Nejde používat bez rukou', 'Vyžaduje myš', 'Funguje jen v kanceláři'], 0, 'Možnosti nejsou na očích, takže si je musíš vybavit. Výhodou jsou naopak volné ruce.')
    ] }
  ] },
  { id: 'hb', name: 'Člověk', desc: 'Co lidé potřebují, jak myslí, jak si pamatují a jak vidí.', lessons: [
    { name: 'Brainstorming a potřeby', words: [
      ['Brainstorming', 'Skupina vymýšlí co nejvíc nápadů a hodnotí je až potom', 'Metodu popsal Alex Osborn.'],
      ['Divergence', 'Fáze, kdy se možnosti rozšiřují a jde o množství', 'Kritika čeká, i divoké nápady jsou vítané.'],
      ['Konvergence', 'Fáze, kdy se nápady třídí a vybírá se podle kritérií', 'Hodnota pro uživatele, proveditelnost, cena, riziko.'],
      ['Potřeba', 'Čeho chce uživatel dosáhnout, bez hotového řešení', '„Chci rychle najít spoj“ je potřeba, „chci modré tlačítko“ už návrh.'],
      ['Brainwriting', 'Každý nejdřív sepíše nápady sám', 'Hlasitější členové pak nepřeválcují ostatní.'],
      ['Crazy 8s', 'Osm rychlých skic za sebou', 'Donutí tě opustit první řešení.'],
      ['How Might We', 'Problém přeformulovaný na otevřenou otázku „Jak bychom mohli…?“', 'Nesmí v sobě mít schované řešení.'],
      ['Affinity grouping', 'Podobné nápady se dají k sobě a skupina dostane název', 'Vzniknou témata, se kterými se dá dál pracovat.'],
      ['Dot voting', 'Rychlé hlasování týmu puntíky', 'Nenahradí argumenty a data.'],
      ['Impact × Effort', 'Matice, která porovná přínos nápadu s jeho pracností', 'Najdeš v ní věci s velkým přínosem a malou prací.'],
      ['Facilitátor', 'Hlídá čas, pravidla a zapojení všech', 'Vlastní řešení neprosazuje.'],
      ['Timeboxing', 'Práce v krátkých pevných časových blocích', 'Udrží tempo a zabrání nekonečné debatě.']
    ], items: [
      mc('Kdo při brainstormingu navrhl nápad a vedoucí hned vysvětlil, proč to nepůjde. Co je špatně?', ['Hodnotí se už během vymýšlení', 'Nápadů je moc', 'Chybí prototyp', 'Skupina je malá'], 0, 'Předčasná kritika lidi umlčí. Vybírá se až ve druhé fázi.'),
      mc('Co z toho je potřeba, a ne řešení?', ['Potřebuji vědět, kdy balík dorazí', 'Chci mapu s kurýrem', 'Chci vyskakovací okno', 'Chci zelené tlačítko'], 0, 'Mapa, okno i tlačítko už jsou konkrétní návrhy.')
    ] },
    { name: 'Paměť, pozornost a ovládání', words: [
      ['Pracovní paměť', 'Krátkodobá, pojme zhruba 4 celky a rychle se vyprázdní', 'Starší údaj 7 ± 2 se v předmětu už nepoužívá.'],
      ['Dlouhodobá paměť', 'Nemá známý pevný limit, ale vybavování je pomalejší', 'Ukládají se v ní návyky a mentální modely.'],
      ['Chunking', 'Seskupení informací do menších celků', '24 35 63 78 si zapamatuješ snáz než 24356378.'],
      ['Kognitivní zátěž', 'Kolik přemýšlení úkol nebo rozhraní vyžaduje', 'Zvyšuje ji každé rozhodnutí, nejasnost a výjimka.'],
      ['Hickův zákon', 'Čím víc možností, tím déle se rozhoduješ', 'Pomáhá rozdělit menu do skupin.'],
      ['Fittsův zákon', 'Velký a blízký cíl zasáhneš rychleji než malý a vzdálený', 'Proto jsou hlavní tlačítka velká.'],
      ['Selektivní pozornost', 'Vybíráme si důležité podněty a ostatní potlačíme', 'Výrazná reklama může pozornost ukrást.'],
      ['Change blindness', 'Nevšimneš si ani velké změny, když se děje mimo střed pozornosti', 'Důležitou zprávu proto dej tam, kam se uživatel dívá.'],
      ['Slip', 'Cíl je správný, ale provedeš špatnou akci', 'Chceš Uložit a klikneš vedle na Zrušit.'],
      ['Mistake', 'Zvolíš špatný plán nebo cíl', 'Myslíš si, že archivace soubor smaže, a proto ji použiješ.'],
      ['Ergonomie', 'Přizpůsobení práce, prostředí a zařízení člověku', 'Patří sem fyzická i duševní zátěž.'],
      ['Human factors', 'Zkoumá, jak přizpůsobit technologii lidským schopnostem a omezením', 'Technologie se přizpůsobuje člověku, ne naopak.']
    ], items: [
      mc('Hlasové menu má 12 voleb. Proč je to problém?', ['Přetíží pracovní paměť', 'Poruší Fittsův zákon', 'Způsobí chromatickou aberaci', 'Má malý kontrast'], 0, 'Volby nevidíš, musíš je držet v hlavě. V hlasovém menu jich má být nejvýš kolem pěti.'),
      mc('Proč se myší dobře trefuje tlačítko na kraji obrazovky?', ['Kurzor se o okraj zastaví, cíl je jakoby větší', 'Na kraji je lepší kontrast', 'Okraj je vždy blíž', 'Na kraji je méně možností'], 0, 'Plyne to z Fittsova zákona. U dotyku to neplatí.'),
      mc('Uživatel přepíše heslo o jeden znak vedle, i když ho zná. Co to je?', ['Slip', 'Mistake', 'Change blindness', 'Chunking'], 0, 'Věděl, co chce, jen to špatně provedl.')
    ] },
    { name: 'Vidění a barvy', words: [
      ['Tyčinky', 'Buňky v sítnici pro vidění za šera, barvy nerozliší', 'Je jich asi 120 milionů.'],
      ['Čípky', 'Buňky v sítnici pro barvy a detail za denního světla', 'Je jich asi 6 milionů a mají tři typy: S, M a L.'],
      ['Fovea', 'Střed sítnice s největší hustotou čípků a nejostřejším viděním', 'Okraj zorného pole se víc spoléhá na tyčinky.'],
      ['Purkyňův jev', 'Za šera působí modrozelené odstíny světleji než červené', 'Vidění přechází od čípků k tyčinkám.'],
      ['Chromatická aberace', 'Každá vlnová délka se v oku láme jinak, takže nejde zaostřit na všechny naráz', 'Modrá se láme víc než červená.'],
      ['Chromostereopse', 'Červená a modrá vedle sebe vypadají, jako by byly v různé hloubce', 'Hrany drobného textu pak nepříjemně kmitají.'],
      ['RGB', 'Aditivní míchání světla na displeji', 'Všechny tři složky naplno dají bílou.'],
      ['CMYK', 'Subtraktivní míchání barev pro tisk', 'Pigment část světla pohltí.'],
      ['RYB', 'Tradiční malířský model: červená, žlutá, modrá', 'Doplňkem modré je v něm oranžová.'],
      ['Hue', 'Odstín, tedy poloha na barevném kruhu', 'První písmeno ve zkratce HSV.'],
      ['Saturation', 'Sytost, tedy čistota barvy', 'Když klesá, barva se blíží šedé.'],
      ['Komplementární barva', 'Leží naproti na barevném kruhu', 'V RGB ji spočítáš tak, že každý kanál odečteš od 255.'],
      ['Afterimage', 'Po dlouhém pohledu na sytou barvu vidíš na bílé její doplněk', 'Po červené se objeví azurová.'],
      ['Metamerismus', 'Dvě různá světelná spektra vypadají jako stejná barva', 'Oba podněty podráždí čípky podobně.']
    ], items: [
      mc('Jaká barva je v RGB doplňkem k FF0000?', ['00FFFF', '00FF00', 'FFFF00', 'FF00FF'], 0, 'Každý kanál odečti od 255 (FF): FF → 00, 00 → FF, 00 → FF. Vyjde azurová.'),
      mc('Jaká barva je v RGB doplňkem k 0000FF?', ['FFFF00', 'FFA500', '00FFFF', 'FF0000'], 0, 'Doplňkem modré je žlutá. Oranžová je doplněk jen v malířském modelu RYB.'),
      mc('Jaká barva je v RGB doplňkem k 00FF00?', ['FF00FF', 'FF0000', '00FFFF', 'FFFF00'], 0, 'Doplňkem zelené je purpurová.'),
      mc('Na kterou barvu je oko za denního světla nejcitlivější?', ['Žlutozelenou', 'Modrou', 'Fialovou', 'Tmavě červenou'], 0, 'Vrchol je kolem 555 nm.'),
      mc('Proč nepsat červený text na modré pozadí?', ['Oko nezaostří obě barvy naráz a hrany kmitají', 'Červená na displeji nejde zobrazit', 'Modrá vždy znamená odkaz', 'Tiskárna takové barvy neumí'], 0, 'Může za to chromatická aberace a chromostereopse, často i malý rozdíl v jasu.')
    ] }
  ] },
  { id: 'hd', name: 'Návrh', desc: 'Od poznání uživatele přes prototyp po mobil a formuláře.', lessons: [
    { name: 'Od uživatele k prototypu', words: [
      ['Product Statement', 'Krátká věta, co je produkt, co dělá a pro koho je', 'Vzor: „<Název> je <co>, které umí <co> pro <koho>.“'],
      ['Persona', 'Profil typického uživatele založený na výzkumu', 'Tým pak mluví o konkrétních potřebách, ne o „uživateli“.'],
      ['Persona A', 'Hlavní uživatel, pro kterého se systém navrhuje', 'Jeho cíle musí návrh podporovat nejlépe.'],
      ['Persona B', 'Příležitostný nebo doplňkový uživatel', 'I on musí zvládnout důležité úkoly.'],
      ['Persona C', 'Antipersona: člověk, pro kterého systém určený není', 'Pomáhá vymezit hranice návrhu.'],
      ['Scénář', 'Příběh použití: situace, kontext a kroky za sebou', 'Jana stojí v tramvaji, má minutu a hledá spoj.'],
      ['User story', 'Jedna věta: role, cíl a přínos', '„Jako cestující chci uložit trasu, abych ji nemusel hledat.“'],
      ['Storyboard', 'Sled obrázků, jak řešení zapadne do skutečné situace', 'Vypadá jako jednoduchý komiks.'],
      ['Wireframe', 'Kostra obrazovky: rozložení a struktura bez vzhledu', 'Často jen šedé rámečky.'],
      ['Mockup', 'Statický vizuální vzhled obrazovky', 'Barvy, písmo a obrázky, ale nedá se proklikat.'],
      ['Prototyp', 'Model, na kterém se dá vyzkoušet interakce', 'Ověřuje předpoklady dřív, než se začne programovat.'],
      ['Lo-fi', 'Rychlé a levné provedení, třeba na papíře', 'Hodí se na začátku pro otázky o struktuře a průchodu.'],
      ['Hi-fi', 'Detailní provedení blízké hotovému produktu', 'Umožní realističtější test vzhledu a chování.'],
      ['Iterace', 'Opakované kolo: navrhnout, ověřit, zlepšit', 'Návrh není nikdy hotový na první pokus.']
    ], items: [
      mc('Jaké pořadí kroků návrhu dává smysl?', ['Účel a uživatelé, výzkum, požadavky, návrh, prototyp, evaluace', 'Prototyp, výzkum, návrh, evaluace, požadavky, účel', 'Návrh, prototyp, účel, požadavky, výzkum, evaluace', 'Evaluace, účel, prototyp, návrh, požadavky, výzkum'], 0, 'Po evaluaci se vracíš zpět a zlepšuješ, tedy iteruješ.'),
      mc('„Jako student chci tmavý režim, aby mě v noci nebolely oči.“ Co to je?', ['User story', 'Scénář', 'Persona', 'Product Statement'], 0, 'Má roli, cíl i přínos v jedné větě.'),
      mc('Máš proklikávací šedé rámečky na papíře. Co to je?', ['Lo-fi prototyp', 'Hi-fi prototyp', 'Mockup', 'Antipersona'], 0, 'Dá se na něm zkoušet průchod, ale vzhled neřeší.')
    ] },
    { name: 'Responzivní návrh', words: [
      ['Responzivní UI', 'Rozložení se plynule přizpůsobuje dostupnému prostoru', 'Není to jen zmenšený desktop, mění se i priority.'],
      ['Adaptivní UI', 'Používá několik předem připravených variant rozložení', 'Vybere se ta, která se pro zařízení hodí.'],
      ['Viewport', 'Plocha, ve které se stránka právě zobrazuje', 'Na mobilu se mění i otočením.'],
      ['Breakpoint', 'Šířka, při které se rozložení změní', 'Má vycházet z obsahu, ne z jednoho modelu telefonu.'],
      ['Mobile first', 'Začíná se malou obrazovkou a potom se přidává', 'Nutí tým rozhodnout, co je opravdu důležité.'],
      ['Fluid layout', 'Šířky jsou relativní, ne pevně v pixelech', 'Sloupec má třeba 50 % šířky.'],
      ['Column drop', 'Sloupce se při zúžení postupně skládají pod sebe', 'Ze tří vedle sebe je na mobilu jeden pruh.'],
      ['Off canvas', 'Vedlejší obsah čeká mimo obrazovku a vysune se na požádání', 'Typicky boční menu.'],
      ['Hamburger menu', 'Tři čárky, které šetří místo, ale schovají možnosti', 'Vyplatí se, když je místo důležitější než viditelnost.'],
      ['Spodní navigace', 'Pár hlavních sekcí v dosahu palce', 'Na mobilu je pohodlnější než lišta nahoře.'],
      ['Hover', 'Reakce na najetí myší, na dotykovém displeji chybí', 'Důležitá funkce proto nesmí být jen na něm.'],
      ['Touch target', 'Plocha, kterou má trefit prst', 'Musí být větší než prvek pro myš a mít rozestupy.']
    ], items: [
      mc('Kolik rozložení má mít responzivní web?', ['Není to pevně dané, záleží na obsahu', 'Přesně dvě', 'Přesně tři', 'Pro každý telefon jedno'], 0, 'Zlom patří tam, kde se obsah přestane vejít.'),
      mc('Tlačítko Smazat se ukáže jen po najetí myší. Kde to selže?', ['Na dotykovém telefonu', 'Na velkém monitoru', 'Na notebooku s myší', 'Nikde'], 0, 'Prst nad obrazovkou nenajíždí, takže tlačítko nikdo neuvidí.')
    ] },
    { name: 'Formuláře', words: [
      ['Label', 'Stálý popisek, který říká, co do pole patří', 'Nejlépe nad polem, tam se čte nejrychleji.'],
      ['Placeholder', 'Šedý text uvnitř pole, který po napsání zmizí', 'Popisek nenahradí, člověk zapomene, co má vyplnit.'],
      ['Radio button', 'Výběr jedné z několika možností, které jsou všechny vidět', 'Hodí se pro malý počet voleb.'],
      ['Checkbox', 'Zapnutí nebo vypnutí volby, vybrat jich můžeš víc', 'Přílohy k pizze.'],
      ['Dropdown', 'Rozbalovací seznam pro delší výběr', 'Třeba stát v adrese.'],
      ['Inline validace', 'Kontrola údaje přímo u pole, ještě před odesláním', 'Neruš ale uživatele, dokud píše.'],
      ['Primární akce', 'Hlavní a nejvýraznější tlačítko formuláře', 'Odeslat nebo Pokračovat.'],
      ['Sekundární akce', 'Méně výrazné tlačítko, aby se nestisklo omylem', 'Zrušit nebo Zpět.'],
      ['Reset', 'Tlačítko, které smaže všechno vyplněné, většinou zbytečné a nebezpečné', 'Jeden omyl a práce je pryč.'],
      ['Double emphasis', 'Chyba je označená víc způsoby, ne jen červenou', 'Barva, ikona i text.'],
      ['Autofill', 'Prohlížeč sám doplní jméno, adresu nebo e-mail', 'Formulář tomu nesmí bránit.'],
      ['Input mask', 'Předepsaný tvar údaje, který pole hlídá při psaní', 'Nesmí bránit vložení ze schránky.']
    ], items: [
      mc('Uživatel udělal chybu v PSČ. Co má formulář udělat?', ['Ukázat chybu u PSČ a ostatní údaje nechat', 'Vymazat celý formulář', 'Napsat nahoře „Neplatný vstup“', 'Jen obarvit pole na červeno'], 0, 'Konkrétní zpráva u pole, žádná ztráta dat a víc než jen barva.'),
      mc('Vybíráš velikost trička: S, M, L. Který prvek se hodí?', ['Radio button', 'Dropdown', 'Checkbox', 'Textové pole'], 0, 'Je jich málo, vybíráš jednu a všechny jsou hned vidět.'),
      mc('Které umístění popisků se vyplňuje nejrychleji?', ['Nad polem', 'Vlevo, zarovnané doleva', 'Uvnitř pole', 'Pod polem'], 0, 'Oko nemusí přeskakovat a vejde se i delší překlad.')
    ] }
  ] },
  { id: 'he', name: 'Ověření a přístupnost', desc: 'Jak najít chyby v rozhraní a jak ho otevřít všem.', lessons: [
    { name: 'Evaluace a testování', words: [
      ['Heuristická evaluace', 'Experti porovnají rozhraní s obecnými principy použitelnosti', 'Bez uživatelů, obvykle podle deseti Nielsenových heuristik.'],
      ['Cognitive walkthrough', 'Expert prochází úkol krok za krokem očima nového uživatele', 'Zkoumá hlavně, jak snadno se systém naučíš.'],
      ['Usability testing', 'Skuteční uživatelé plní úkoly a ty je pozoruješ', 'Ukáže, co se opravdu stane, ne co expert čeká.'],
      ['Think aloud', 'Účastník nahlas říká, co hledá a čeká', 'Odhalí jeho mentální model.'],
      ['Moderátor', 'Zadává úkoly, zůstává neutrální a nenapovídá', 'Na začátku řekne, že se testuje návrh, ne člověk.'],
      ['Pozorovatel', 'Zapisuje chování, chyby a váhání', 'Co viděl, odděluje od toho, co si o tom myslí.'],
      ['Kvalitativní data', 'Důvody, problémy a vzorce chování', 'Stačí méně účastníků.'],
      ['Kvantitativní data', 'Čísla: čas, úspěšnost, počet chyb', 'Potřebuješ víc účastníků.'],
      ['Severity', 'Závažnost nálezu: jak častý je, co způsobí a jde-li se z něj zotavit', 'Podle ní se určí, co opravit první.'],
      ['Laboratorní test', 'Kontrolované podmínky, záznam a pozorování', 'Chybí mu ale běžné prostředí uživatele.'],
      ['Terénní studie', 'Test ve skutečném prostředí i s vyrušováním', 'Anglicky field study.'],
      ['Vzdálený test', 'Účastník je u sebe a připojí se přes internet', 'Ušetří cestu, ale hůř ohlídáš techniku.']
    ], items: [
      mc('Kolik expertů předmět doporučuje na heuristickou evaluaci?', ['5–8', '1–2', '10–15', 'Aspoň 30'], 0, 'Je to kompromis mezi pokrytím a cenou.'),
      mc('Kolik problémů podle grafu z předmětu najde jeden expert a kolik pět?', ['Asi 35 % a asi 75 %', 'Asi 10 % a asi 50 %', 'Asi 75 % a asi 100 %', 'Asi 50 % a asi 55 %'], 0, 'Čísla jsou orientační. Každý další expert přidá méně nových nálezů.'),
      mc('Který úkol je pro test použitelnosti zadaný správně?', ['Kup si lístek do Brna na zítra ráno', 'Klikni vpravo nahoře na Koupit', 'Řekni, jestli je aplikace hezká', 'Najdi modré tlačítko a stiskni ho'], 0, 'Úkol je realistický a neprozrazuje postup.'),
      mc('Co kognitivní průchod neukáže?', ['Jak se zachová skutečný uživatel', 'Jestli je vidět správná akce', 'Jestli je po akci odezva', 'Jestli je jasný cíl kroku'], 0, 'Expert chování jen předpovídá. Zbylé tři věci jsou otázky, které si u každého kroku klade.')
    ] },
    { name: 'Deset heuristik podle Nielsena', words: [
      ['Viditelnost stavu systému', 'Uživatel pořád ví, co se právě děje', 'Ukazatel průběhu nahrávání.'],
      ['Shoda s reálným světem', 'Systém mluví jazykem uživatele, ne programátora', '„Košík“ místo „objektu objednávky“.'],
      ['Kontrola a svoboda', 'Z nechtěného kroku vede jasná cesta ven', 'Zpět, Zrušit, Vrátit.'],
      ['Konzistence a standardy', 'Stejná slova a prvky znamenají všude totéž', 'Dodržuj i zvyklosti platformy.'],
      ['Prevence chyb', 'Návrh omylu zabrání, ještě než nastane', 'Obsazené sedadlo nejde vybrat.'],
      ['Rozpoznání místo vybavování', 'Možnosti jsou vidět, nemusíš si je pamatovat', 'Naposledy hledané výrazy pod polem.'],
      ['Flexibilita a efektivita', 'Zkušení mají zkratky, které nováčka neruší', 'Ctrl+C vedle položky Kopírovat.'],
      ['Estetika a minimalismus', 'Na obrazovce není nic zbytečného', 'Každá informace navíc soutěží s tou důležitou.'],
      ['Pomoc při chybách', 'Zpráva srozumitelně řekne, co je špatně a jak to napravit', 'Bez kódů typu „Error 0x80“.'],
      ['Nápověda a dokumentace', 'Když je potřeba návod, jde snadno najít a řeší konkrétní úkol', 'Nejlepší je, když ho nikdo nepotřebuje.']
    ], items: [
      mc('Web po odeslání platby nic neukáže a ty nevíš, jestli prošla. Která heuristika je porušená?', ['Viditelnost stavu systému', 'Estetika a minimalismus', 'Flexibilita a efektivita', 'Nápověda a dokumentace'], 0, 'Systém má dát vědět, co se děje.'),
      mc('Aplikace zobrazí „NullPointerException“. Která heuristika je porušená nejvíc?', ['Pomoc při chybách', 'Kontrola a svoboda', 'Flexibilita a efektivita', 'Konzistence a standardy'], 0, 'Zpráva má říct lidsky, co se stalo a co s tím.')
    ] },
    { name: 'Přístupnost', words: [
      ['WCAG', 'Mezinárodní doporučení pro přístupný obsah webu', 'Stojí na čtyřech principech POUR.'],
      ['POUR', 'Čtyři principy: vnímatelnost, ovladatelnost, srozumitelnost, robustnost', 'Perceivable, Operable, Understandable, Robust.'],
      ['Perceivable', 'Informaci zachytíš víc než jedním smyslem', 'Titulky u videa, textový popis obrázku.'],
      ['Operable', 'Všechno jde ovládat různými způsoby, hlavně klávesnicí', 'Tab, Shift+Tab, Enter a mezerník.'],
      ['Understandable', 'Jazyk a chování jsou předvídatelné a jasné', 'Navigace je na každé stránce stejná.'],
      ['Robust', 'Obsah správně přečtou různé prohlížeče i pomocné technologie', 'Pomáhá správné HTML.'],
      ['Alt text', 'Textová náhrada obrázku, která popisuje jeho účel', 'Čistě ozdobný obrázek ji má prázdnou.'],
      ['Focus', 'Viditelné označení prvku, na kterém právě jsi', 'Bez něj se na klávesnici ztratíš.'],
      ['Skip link', 'Odkaz, který přeskočí navigaci rovnou k obsahu', 'Ušetří desítky stisků klávesy Tab.'],
      ['Screen reader', 'Program, který čte obsah obrazovky nahlas', 'Používají ho hlavně nevidomí.'],
      ['ARIA', 'Atributy, které doplní význam tam, kde nestačí HTML', 'Správný HTML prvek má přednost.'],
      ['Sémantické HTML', 'Značky podle významu, ne podle vzhledu', 'Tlačítko je button, ne obarvený div.'],
      ['Reflow', 'Při zvětšení se obsah přeskládá a nemusíš posouvat do stran', 'Zkus stránku na 200 % a víc.']
    ], items: [
      mc('Jaký nejmenší kontrast má mít běžný text?', ['4,5 : 1', '3 : 1', '2 : 1', '10 : 1'], 0, 'Pro velký text stačí 3 : 1.'),
      mc('Automatický nástroj jako WAVE nenašel žádnou chybu. Je web přístupný?', ['Ne nutně, chybí ruční kontrola', 'Ano, určitě', 'Ano, pokud má tmavý režim', 'Ne, WAVE kontroluje jen rychlost'], 0, 'Nástroj najde jen část problémů. Zkus i klávesnici, zvětšení a čtečku.'),
      mc('Pro koho je přístupnost?', ['I pro lidi s dočasným nebo situačním omezením', 'Jen pro nevidomé', 'Jen pro seniory', 'Jen pro úřady'], 0, 'Zlomená ruka, slunce na displeji nebo hlučná tramvaj omezí kohokoli.')
    ] },
    { name: 'Navíc: starší přednášky z Moodle', words: [
      ['UI specifikace', 'Dokument, který popisuje vzhled a chování rozhraní', 'U zkoušky ji obhajuješ, zopakuj si tu svou.'],
      ['Use case', 'Kroky mezi rolí a systémem, které vedou k cíli', 'Rolí (actor) může být člověk i jiný systém.'],
      ['Informace', 'Zpráva, která změní míru našeho poznání', 'Data jsou zpráva, která to dokázat nemusí.'],
      ['Části informačního systému', 'Hardware, programy, data, pracovní postupy a lidé', 'Na lidi a postupy se nejčastěji zapomíná.'],
      ['Uživatel', 'Každý, kdo je se systémem v kontaktu a čeká od něj podporu', 'Nejen ten, kdo systém platí.'],
      ['Papírový prototyp', 'Obrazovky nakreslené na papíře, které se dají hned měnit', 'Šetří čas i peníze a snadno zapojí ostatní.'],
      ['ASCII art', 'Náčrt obrazovky složený ze znaků textu', 'Rychlý způsob, jak do specifikace dát rozložení.'],
      ['Usability lab', 'Místnost se záznamem, kde se sleduje práce s produktem', 'Měří se čas, sledují se reakce i mimika.'],
      ['Goal-oriented design', 'Návrh vedený k tomu, aby uživatel došel k cíli co nejsnáz', 'Prosazoval ho Alan Cooper.'],
      ['Vektorový font', 'Písmo z křivek, které jde zvětšit bez ztráty kvality', 'Opakem je rastrový, tedy bitmapový font.']
    ] }
  ] }
];
export const HCI = deck('hc', GROUPS, { mix: 'Všechno dohromady' });

// Základní otázky ke zkoušce: pořadí témat odpovídá seznamu předmětu, znění i odpovědi jsou naše
export const HCI_ORAL = [
  { name: 'Základy', items: [
    { n: 1, q: 'Co je HCI a o co mu jde?', a: ['Obor o tom, jak lidé pracují s technologiemi: **návrh a hodnocení interakce**.', 'Tři části: **člověk** (schopnosti a omezení), **počítač** (hardware a software) a **interakce** mezi nimi.', 'Cíle: **účinnost** (cíle dosáhnu), **efektivita** (bez zbytečného úsilí) a **spokojenost**.', 'Příklad: funkční program ještě nemusí být použitelný.'] },
    { n: 2, q: 'Použitelnost, užitečnost, UX a přístupnost: jaký je rozdíl?', a: ['**Utility**: umí systém to, co potřebuju?', '**Usability**: zvládnu to snadno, rychle a bez chyb?', '**UX**: celý prožitek před použitím, během něj i po něm.', '**Přístupnost**: zvládnou to i lidé s různými schopnostmi?'] },
    { n: 3, q: 'Co je mentální model?', a: ['**Představa uživatele o tom, jak systém funguje.** Vzniká ze zkušenosti a z podobných systémů.', 'Dobré rozhraní ji podporuje, takže jde předvídat další krok.', 'Nesoulad vede k chybám a nejistotě.', 'Příklad: kdo zná koš na ploše, čeká, že smazaný soubor jde vrátit.'] },
    { n: 4, q: 'Affordance, signifier, feedback a konzistence', a: ['**Affordance**: co se s prvkem dá dělat.', '**Signifier**: viditelné vodítko, kde a jak to udělat.', '**Feedback**: odezva systému po akci.', '**Konzistence**: stejné věci vypadají a fungují stejně.', 'Příklad na tlačítku: jde stisknout, má nápis a stín, po stisku se změní a všude v aplikaci vypadá stejně.'] },
    { n: 5, q: 'Jak se postupuje při návrhu UI a k čemu je Product Statement?', a: ['Postup: **účel a uživatelé → výzkum → požadavky → návrh → prototyp → evaluace → iterace**.', '**Product Statement** je krátká věta: co produkt je, co dělá a pro koho. Drží tým u stejného cíle.', 'Příklad: „Zkouškovník je webová aplikace, která studentům pomáhá trénovat na zkoušky.“'] },
    { n: 6, q: 'Podle čeho poznáš dobré UI?', a: ['**Vizuální hierarchie**: důležité je vidět první.', '**Minimalismus**: nic zbytečného.', '**Konzistence** a známé zvyklosti.', '**Prevence chyb** a možnost vrátit krok.', '**80:20**: nejpoužívanější funkce dej nejvíc na oči. Je to pomůcka, ne přesný zákon.'] },
    { n: 7, q: 'Jak se s generacemi počítačů měnilo ovládání?', a: ['**0.** relé, programuje se fyzicky.', '**1.** elektronky, přepínače a děrné štítky.', '**2.** tranzistory, menší a spolehlivější, pořád pro odborníky.', '**3.** integrované obvody, jeden počítač sdílí víc lidí.', '**4.** mikroprocesor, osobní počítače a běžný uživatel.', 'Trend: od obsluhy pro specialisty k ovládání pro každého.'] },
    { n: 8, q: 'Jak se vyvíjela uživatelská rozhraní?', a: ['**Dávky**: odevzdám úlohu a čekám.', '**CLI**: píšu příkazy, musím si je pamatovat.', '**GUI / WIMP**: okna, ikony, menu, ukazatel. Možnosti vidím.', '**Dotyk**: prst a gesta, malá obrazovka.', '**Konverzace**: hlas a AI, řeknu záměr. Nevýhodou je menší předvídatelnost.'] }
  ] },
  { name: 'Uživatel a jeho potřeby', items: [
    { n: 9, q: 'Co je brainstorming a jak probíhá?', a: ['**Divergence**: vymýšlí se co nejvíc nápadů, bez kritiky, nápady se kombinují.', '**Konvergence**: třídí se a vybírá podle kritérií (hodnota pro uživatele, proveditelnost, cena, riziko).', 'Facilitátor hlídá čas a pravidla.', 'Typická chyba: jeden navrhne řešení a ostatní ho jen komentují.'] },
    { n: 10, q: 'Co je persona?', a: ['**Profil typického uživatele** podložený výzkumem: potřeby, cíle, chování.', '**A** hlavní uživatel, **B** příležitostný, **C** antipersona, pro kterou systém není.', 'K čemu je: tým se rozhoduje podle konkrétního člověka, ne podle sebe.'] },
    { n: 11, q: 'Čím se liší scénář a user story?', a: ['**Scénář** vypráví situaci: kdo, kde, proč a jak postupuje.', '**User story** je jedna věta: role, cíl a přínos („jako kdo chci co, abych proč“).', 'Příklad story: „Jako cestující chci uložit trasu, abych ji nemusel hledat znovu.“'] },
    { n: 12, q: 'Jak se liší krátkodobá a dlouhodobá paměť?', a: ['**Pracovní (krátkodobá)**: asi **4 celky**, rychle se vyprázdní.', '**Dlouhodobá**: bez známého pevného limitu, vybavování je pomalejší.', 'Pro UI: neukládat uživateli nic k zapamatování, seskupovat a ukazovat možnosti.'] },
    { n: 13, q: 'Co je kognitivní zátěž a jak ji snížit?', a: ['**Kolik přemýšlení rozhraní vyžaduje.** Zvyšuje ji každé rozhodnutí, nejasnost a výjimka.', 'Snižuje ji **chunking** (seskupení) a **rozpoznání místo vybavování**.', 'Příklad: dlouhý formulář rozdělený na kontakt, adresu a platbu.'] },
    { n: 14, q: 'Co říká Hickův zákon?', a: ['**Čím víc možností a čím jsou složitější, tím déle se rozhoduješ.**', 'Pro UI: menu rozdělit do skupin, zvýraznit doporučenou volbu, zbytek schovat.'] },
    { n: 15, q: 'Co říká Fittsův zákon?', a: ['**Velký a blízký cíl zasáhneš rychleji** než malý a vzdálený.', 'Pro UI: velká hlavní tlačítka, související prvky blízko sebe, dost místa pro prst.', 'Myší pomáhá i **okraj obrazovky**, kurzor se o něj zastaví.'] }
  ] },
  { name: 'Vidění a barvy', items: [
    { n: 16, q: 'K čemu jsou tyčinky, čípky a fovea?', a: ['**Tyčinky**: vidění za šera, bez barev (asi 120 milionů).', '**Čípky**: barvy a detail za světla (asi 6 milionů).', '**Fovea**: střed sítnice, nejvíc čípků, nejostřejší vidění.', 'Pro UI: drobný text přečteš jen tam, kam se přímo díváš.'] },
    { n: 17, q: 'Na které barvy je oko citlivé?', a: ['Tři typy čípků: **S** krátké vlny (modrofialová), **M** střední (zelená), **L** dlouhé (žlutozelená až červená). Jejich rozsahy se **překrývají**.', 'Barvu mozek skládá z poměru jejich odpovědí.', 'Za denního světla vidíme nejlépe **žlutozelenou, kolem 555 nm**.'] },
    { n: 18, q: 'Proč se červený text na modrém pozadí špatně čte?', a: ['**Chromatická aberace**: oko nezaostří červenou i modrou zároveň.', '**Chromostereopse**: barvy vypadají, že jsou v různé hloubce, hrany kmitají.', 'Často je i **malý rozdíl v jasu**.', 'Řešení: jiná dvojice barev nebo výrazný jasový kontrast.'] },
    { n: 19, q: 'Které barevné modely znáš?', a: ['**RGB**: aditivní, míchá se světlo, displeje.', '**CMYK**: subtraktivní, pigmenty, tisk.', '**RYB**: tradiční malířský.', '**HSV**: odstín, sytost a hodnota (jas), pohodlné pro výběr barvy.'] },
    { n: 20, q: 'Jak najdeš komplementární barvu v RGB?', a: ['**Každý kanál odečti od 255.**', 'FF0000 ↔ 00FFFF (červená a azurová).', '00FF00 ↔ FF00FF (zelená a purpurová).', '0000FF ↔ FFFF00 (modrá a žlutá).', 'Pozor: v malířském RYB je doplňkem modré oranžová.'] }
  ] },
  { name: 'Návrh pro různá zařízení a formuláře', items: [
    { n: 21, q: 'Co je responzivní UI?', a: ['**Rozložení se přizpůsobí dostupnému prostoru**: relativní šířky a breakpointy.', '**Mobile first**: začít malou obrazovkou a určit priority.', 'Počet rozložení není pevný, řídí se obsahem.', 'Není to zmenšený desktop.'] },
    { n: 22, q: 'V čem se liší návrh pro desktop a pro mobil?', a: ['**Vstup**: přesná myš proti prstu, proto větší cíle a rozestupy.', '**Prostor**: na mobilu méně obsahu a jiná navigace, třeba dole u palce.', '**Hover** na dotyku není, nesmí být jediná cesta k funkci.', '**Kontext**: v pohybu, na slunci, s horším připojením.'] },
    { n: 23, q: 'Jak navrhnout použitelný formulář?', a: ['Jen potřebná pole v logickém pořadí a skupinách.', '**Viditelné popisky**, nejlépe nad polem. Placeholder je nenahradí.', 'Jasně označit, co je povinné.', '**Radio** pro pár voleb, které mají být vidět, **dropdown** pro dlouhý seznam.'] },
    { n: 24, q: 'Jak řešit validaci a tlačítka ve formuláři?', a: ['Chyba **přímo u pole**: co je špatně a jak to opravit. Ne jen červeně.', '**Správně vyplněné údaje zůstanou.**', 'Hlavní tlačítko výrazné, vedlejší (Zrušit) méně.', 'Držet se zvyklostí platformy, třeba pořadí tlačítek.'] },
    { n: 25, q: 'Wireframe, mockup a prototyp: jaký je rozdíl?', a: ['**Wireframe**: struktura a rozložení.', '**Mockup**: vizuální vzhled, statický.', '**Prototyp**: dá se vyzkoušet interakce.', '**Lo-fi** je rychlý a levný (papír), **hi-fi** detailní a blízký výsledku.'] }
  ] },
  { name: 'Evaluace a přístupnost', items: [
    { n: 26, q: 'Co je heuristická evaluace a kolik expertů je potřeba?', a: ['Experti porovnají rozhraní s **deseti Nielsenovými heuristikami**, bez uživatelů.', 'Doporučení předmětu: **5–8 expertů**.', 'Podle grafu z výuky najde 1 expert asi **35 %** a 5 expertů asi **75 %** problémů. Další přidávají čím dál méně.', 'Poměr přínosu a ceny je nejlepší kolem 4–5 expertů, 5–8 dává větší pokrytí. Čísla jsou orientační.'] },
    { n: 27, q: 'Co je Cognitive Walkthrough?', a: ['Expert prochází **konkrétní úkol krok za krokem** očima nového uživatele. Zkoumá **naučitelnost**.', 'U každého kroku: Ví, čeho chce dosáhnout? Všimne si správné akce? Pozná, že postupuje správně?', 'Limit: chování jen předpovídá.'] },
    { n: 28, q: 'Co je usability testing?', a: ['**Skuteční uživatelé plní úkoly a tým je pozoruje.**', '**Kvalitativně**: proč a kde je problém. **Kvantitativně**: čas, úspěšnost, chyby.', 'Kde: v **laboratoři**, v **terénu** nebo **na dálku**.', 'Moderátor nenapovídá. Testuje se návrh, ne člověk.'] },
    { n: 29, q: 'Co je digitální přístupnost a co znamená POUR?', a: ['Obsah mohou používat lidé s různými schopnostmi. Pravidla popisuje **WCAG**.', '**P**erceivable: vnímatelné.', '**O**perable: ovladatelné.', '**U**nderstandable: srozumitelné.', '**R**obust: robustní, funguje s různými technologiemi.', 'Omezení může být trvalé, dočasné i situační.'] },
    { n: 30, q: 'Jak konkrétně zlepšit přístupnost?', a: ['**Kontrast** textu aspoň 4,5 : 1, u velkého 3 : 1.', '**Alternativní text** u významných obrázků.', 'Ovládání **klávesnicí** a viditelný **focus**.', 'Skutečné **popisky** u polí formuláře.', 'Význam nenést jen barvou. Ověřit nástrojem i ručně.'] }
  ] }
];
