# DB trenér

Trenažér na písemku z databází ve stylu Duolinga: **SQL**, **relační algebra** (notace z kuchařky: `R(podmínka)`, `R[a, b]`, `*`, `!<*`, `÷` …), **normalizace** a **teorie**.

- 18 lekcí, 217 úloh od prvního `SELECT` po expertní dotazy
- SQL se spouští přímo v prohlížeči (SQLite přes [sql.js](https://sql.js.org)), relační algebru vyhodnocuje vlastní parser
- okamžitá zpětná vazba: tvůj výsledek vedle očekávaného
- zkouškový simulátor (8 otázek, známka), opakování chyb, pískoviště, tahák
- XP, denní cíl a série dní; postup se ukládá v prohlížeči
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
| `src/data.js` | ukázková data tabulek a všechny lekce/úlohy |
| `src/ra.js` | parser a vyhodnocovač relační algebry |
| `src/grade.js` | vyhodnocování odpovědí (porovnání výsledků, převod Oracle zápisu) |
| `src/app.js` | rozhraní aplikace |

### Přidání úlohy

V `src/data.js` přidej do pole `items` některé lekce třeba:

```js
sql('Vypiš psy rasy labrador.', PK, "SELECT * FROM PSI WHERE Rasa = 'labrador';", 'Vysvětlení.'),
ra('Vypiš psy rasy labrador.', PK, "PSI(Rasa = 'labrador')", 'Vysvětlení.'),
mc('Otázka?', ['správně', 'špatně', 'špatně'], 0, 'Vysvětlení.'),
```

Úloha se kontroluje porovnáním výsledku odpovědi s výsledkem vzorového řešení. `npm test` ověří, že každé řešení vrací data.

## Nasazení

Push do `main` spustí testy, build a nasazení na GitHub Pages (Settings → Pages → Source: *GitHub Actions*).
