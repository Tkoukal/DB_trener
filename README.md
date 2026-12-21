# DB trenér

Trenažér na písemku z databází ve stylu Duolinga: **SQL**, **relační algebra** (notace z kuchařky: `R(podmínka)`, `R[a, b]`, `*`, `!<*`, `÷` …), **normalizace** a **teorie**.

- 30 lekcí, přes 400 úloh od úplných základů po expertní dotazy
- sekce **Zkouška 2026**: popis zkoušky od spolužáků, cvičný test jako na zkoušce (9 úloh, 90 minut, 30 bodů: 5× SQL nad e-shopem, 2× RA, 10 příkazů mimo SELECT, konceptuální schéma) a stránka **Teorie k ústní** (databáze, záznam, klíče, vztahy, transakce, ACID…)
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
| `src/content.js` | výklad před lekcemi, lekce od nuly, snadné úlohy a SQL ↔ RA dvojice |
| `src/coach.js` | nápovědy, vysvětlení chyb, doplňovačky |
| `src/app.js` | rozhraní aplikace |

### Přidání úlohy

V `src/data.js` přidej do pole `items` některé lekce třeba:

```js
sql('Vypiš kardiology.', OL, "SELECT * FROM LEKAR WHERE Specializace = 'kardiolog';", 'Vysvětlení.', { eq: "LEKAR(Specializace = 'kardiolog')" }),
ra('Vyber kardiology.', OL, "LEKAR(Specializace = 'kardiolog')", 'Vysvětlení.'),
mc('Otázka?', ['správně', 'špatně', 'špatně'], 0, 'Vysvětlení.'),
```

Úloha se kontroluje porovnáním výsledku odpovědi s výsledkem vzorového řešení. `npm test` ověří, že každé řešení vrací data.

## Nasazení

Push do `main` spustí testy, build a nasazení na GitHub Pages (Settings → Pages → Source: *GitHub Actions*).
