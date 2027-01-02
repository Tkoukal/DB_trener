# Zkouškovník

Trenažér ve stylu Duolinga na **databáze**, **matiku**, **ekonomii**, **němčinu** a **interakci člověka s počítačem**. Databázová část připravuje na písemku: **SQL**, **relační algebra** (notace z kuchařky: `R(podmínka)`, `R[a, b]`, `*`, `!<*`, `÷` …), **normalizace** a **teorie**. Název aplikace je na jednom místě v `src/name.js`.

- úvodní menu s výběrem předmětu: **Databáze** a **Matika** (celý semestr: matice, model a grafické řešení, simplex a postoptimalizace, doprava, okružní problém, teorie her, rozhodování, kritéria a AHP, teorie, matika v Excelu; 55 lekcí, zkouška nanečisto na čas a pět starých testů, čísla se generují pokaždé nová)
- **Ekonomie**: 15 lekcí mikro i makro (výklad, příklady s novými čísly, posouvání křivek a klikání v grafech), test nanečisto z 20 úloh a 63 otázek k ústní z mikra i makra s losováním
- **Komponentová tvorba SW** (C#): 167 pojmů jako kartičky a kvízy ve 14 lekcích, ukázky kódu a 37 základních otázek se stručnou odpovědí
- **Interakce člověk–počítač**: přes 150 pojmů jako slovíčka (kartičky, výběr významu, přiřazování) a 30 základních otázek ke zkoušce
- **Němčina A1**: 26 lekcí ke čtyřem lekcím zimního semestru (slovíčka s výslovností, lehká gramatika, rozhovory), k tomu 3 lekce mluvení, 3 sranda kvízy a zápočet nanečisto (30 otázek, projde se od 20 správných)
- databáze: 30 lekcí, přes 400 úloh od úplných základů po expertní dotazy
- sekce **Zkouška 2026**: popis zkoušky od spolužáků, cvičný test jako na zkoušce (9 úloh, 90 minut, 30 bodů: 5× SQL nad e-shopem, 2× RA, 10 příkazů mimo SELECT, konceptuální schéma) a stránka **Teorie k ústní** (databáze, záznam, klíče, vztahy, transakce, ACID…)
- lekce **Převod ER na tabulky** a **Slabé entity, ISA a smyčky**: diagramy v notaci Data Modeleru, úlohy kontrolují klíče, povinnost atributů i cizí klíče a ukazují zápis relačního schématu jako v testu
- kontrola `GROUP BY` podle PostgreSQL: neseskupený sloupec ohlásí, i když ho SQLite pustí
- sekce **Nemocnice z Moodle (DBS portál)**: databáze hospital (PAT, DOC, VIS) z Labu 3 a 4 a ordinace (DOCTOR, PATIENT, VISITATION) ze cvičení SQL; RA v notaci editoru DBS portálu včetně Θ-polospojení `R<p]S`, `R[p>S`, mezikroků `X := …` a dat `'01.01.1920'`, SQL úlohy, klíče a uzávěry a kvíz s oficiálními pravidly zkoušky z Cookbooku
- většina úloh nad jednou velkou databází nemocnice, zkouškové úlohy nad e-shopem ze zkoušky 2026 (oddělení, lékaři, pacienti, pojišťovny, pokoje, hospitalizace, vyšetření, léky, předpisy)
- před každou lekcí krátký výklad s ukázkou dotazu a živým výsledkem
- postupná obtížnost: výběr a doplňování → skládání z dílků → psaní celých dotazů
- nápověda ve třech krocích (postrčení → kostra řešení → řešení) a vysvětlení, co je v odpovědi špatně
- SQL a relační algebra vedle sebe u výkladu i u řešení
- SQL se spouští přímo v prohlížeči (SQLite přes [sql.js](https://sql.js.org)), relační algebru vyhodnocuje vlastní parser
- špatný apostrof, velikost písmen v textu (`'BRNO'` místo `'Brno'`) nebo syntaktická chyba: poprvé jen upozornění a nový pokus, podruhé v téže úloze se počítá jako špatně
- na mobilu a tabletu lišta se znaky, klíčovými slovy a názvy sloupců; automatické opravy klávesnice jsou vypnuté
- okamžitá zpětná vazba: tvůj výsledek vedle očekávaného
- zkouškový simulátor (8 otázek, známka), opakování chyb, pískoviště, tahák
- XP, denní cíl a série dní; postup se ukládá v prohlížeči
- účet jen na jméno, bez hesla: stejné jméno na jiném zařízení načte stejný postup (viz [Účty](#účty))
- záloha pokroku jako kód ke zkopírování a přeskočení na libovolnou lekci (hodí se na PC, kde se mažou data prohlížeče)
- instalovatelná aplikace (PWA) – funguje na mobilu i PC a i offline

## Instalace do mobilu / PC

Otevři adresu aplikace (GitHub Pages) a:

- **Android (Chrome):** menu ⋮ → *Přidat na plochu* / *Nainstalovat aplikaci*
- **iPhone (Safari):** Sdílet → *Přidat na plochu*
- **PC (Chrome/Edge):** ikona instalace v adresním řádku

## Vývoj

```bash
npm install
npm run dev      # vývojový server
npm test         # ověří řešení všech úloh + parser relační algebry
npm run build    # produkční build do dist/
```

| Soubor | Obsah |
| --- | --- |
| `src/data.js` | databáze nemocnice a všechny lekce/úlohy |
| `src/hospital.js` | databáze hospital z DBS portálu a doctors_office z Moodle ČZU |
| `src/moodle.js` | sekce Nemocnice z Moodle a oficiální pravidla zkoušky (`MOODLE_INFO`) |
| `src/eshop.js` | databáze e-shopu ze zkoušky 2026 a malý anglický model (klíče `pk`/`fk`) |
| `src/exam.js` | teorie k ústní, popis zkoušky a tipy (`EXAM_INFO` – sem doplňuj další zkušenosti) a lekce sekce Zkouška 2026 |
| `src/ra.js` | parser a vyhodnocovač relační algebry |
| `src/grade.js` | vyhodnocování odpovědí (porovnání výsledků, převod Oracle a PostgreSQL zápisu) |
| `src/groupby.js` | kontrola `GROUP BY` podle pravidel PostgreSQL |
| `src/prevod.js` | lekce převodu ER modelu na tabulky: výklad, diagramy a úlohy |
| `src/erd.js`, `src/relui.js` | kreslení ER diagramu, zápis relačního schématu, kontrola a ovládání úlohy |
| `src/content.js` | výklad před lekcemi, lekce od nuly, snadné úlohy a SQL ↔ RA dvojice |
| `src/coach.js` | nápovědy, vysvětlení chyb, doplňovačky |
| `src/matika.js`, `src/matika2.js`, `src/matika3.js`, `src/matika4.js`, `src/matika5.js` | kurz matiky: výklad, generátory úloh, zkouška nanečisto a tahák |
| `src/sheet.js`, `src/sheetui.js`, `src/xlsx.js` | tabulka se vzorci jako v Excelu: výpočet, ovládání a stažení úlohy do .xlsx |
| `src/calc.js` | kalkulačka k úlohám s čísly |
| `src/mathgen.js` | pomůcky pro generátory úloh |
| `src/mathsteps.js` | metody po krocích (simplex, MODI, okruhy) |
| `src/stare-testy.js` | staré testy z matiky s původním zadáním a dopočítaným řešením |
| `src/local/*.js` | nepovinné soukromé kapitoly matiky, nejsou v repu; export `SECTIONS` (matika), `ECON` (ekonomie) nebo `DE` (němčina) |
| `src/math.js` | výpočty pro matiku (zlomky, matice, simplex, doprava, okruhy, hry, kritéria) |
| `src/mathui.js` | klikací tabulky a kontrola odpovědí v matice |
| `src/ekonomie.js`, `src/ekonomie-ustni.js` | kurz ekonomie: výklad, úlohy, tahák a otázky k ústní |
| `src/komponenty.js` | kurz komponentové tvorby SW: pojmy, otázky s kódem a základní otázky (lekce skládá `src/drill.js`) |
| `src/econui.js`, `src/ekonomie.css` | grafy, posun křivky, klikání v grafu a přiřazování |
| `src/drill.js`, `src/drill.css` | drilování pojmů: z dvojic pojem–význam udělá lekce a kartičky |
| `src/hci.js` | kurz interakce člověka s počítačem: pojmy a otázky ke zkoušce |
| `src/nemcina.js`, `src/nemcina-slovicka.js` | kurz němčiny: výklad, úlohy, rozhovory, zápočet, tahák a slovní zásoba |
| `src/deui.js`, `src/nemcina.css` | výslovnost, párování, der/die/das, skládání vět, rozhovory a psaní s přehláskami |
| `src/app.js` | rozhraní aplikace; předměty v úvodním menu jsou v `COURSES` |
| `src/kolej.css` | vzhled „Kolej v noci“: barvy pro den a noc, domy a okna; na výrazné ploše má text barvu `--onb` |
| `src/obloha.js` | slunce, měsíc a barvy nebe podle času v Praze |
| `src/pandulak.js` | Tomáš na úvodní stránce (ve dne žák, v noci hlídač) a jeho IT vtipy (`JOKES`) |
| `src/aktualizace.js` | načtení nové verze webu po návratu do aplikace, jen na úvodní stránce |
| `src/scenky.js` | krátké scénky mezi domy na úvodu (houpačka na kabelu, souboj na střechách, agenti v oknech, faraon, učitelé, pár v okně) a kolemjdoucí (ve dne žáci, v noci loupežníci) |
| `public/jak-funguje.html` | samostatná stránka s přehledem stavby aplikace a ER diagramy |

### Přidání úlohy

V `src/data.js` přidej do pole `items` některé lekce třeba:

```js
sql('Vypiš kardiology.', OL, "SELECT * FROM LEKAR WHERE Specializace = 'kardiolog';", 'Vysvětlení.', { eq: "LEKAR(Specializace = 'kardiolog')" }),
ra('Vyber kardiology.', OL, "LEKAR(Specializace = 'kardiolog')", 'Vysvětlení.'),
mc('Otázka?', ['správně', 'špatně', 'špatně'], 0, 'Vysvětlení.'),
```

Řádek „Co vypsat“ pod zadáním (celé řádky, nebo které sloupce) se skládá sám ze vzorového řešení (`outputNote` v `src/coach.js`). Když nestačí, přepiš ho vlastností `out`.

Úloha se kontroluje porovnáním výsledku odpovědi s výsledkem vzorového řešení. `npm test` ověří, že každé řešení vrací data.

## Účty

Postup se ukládá do Firebase Realtime Database (bezplatný tarif Spark). Adresa databáze je v `src/config.js`; když je prázdná, účty jsou vypnuté.

- Jméno se v prohlížeči zahashuje a hash je adresa záznamu. Heslo není, takže kdo zná jméno, dostane se k postupu.
- Změny ze dvou zařízení slučuje `src/merge.js`, komunikaci řeší `src/cloud.js`.
- Záznam, do kterého se půl roku nic neuložilo, smaže aplikace při dalším spuštění u kohokoli.
- Pravidla databáze jsou v `database.rules.json` a vkládají se ručně ve Firebase konzoli (Realtime Database → Rules).

## Nasazení

Push do `main` spustí testy, build a nasazení na GitHub Pages (Settings → Pages → Source: *GitHub Actions*).
