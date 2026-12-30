/* Slovní zásoba němčiny A1 (rozsah lekcí 1–4 zimního semestru). Řádek: německy | česky | množné číslo | jiné uznané tvary */
const W = s => s.trim().split('\n').map(l => { const [de, cz, pl, alt] = l.split('|').map(x => x.trim()); return { de, cz, pl: pl || '', alt: alt ? alt.split(', ') : [], art: /^(der|die|das) /.test(de) }; });

export const VOC = {
  osobni: W(`der Name|jméno|die Namen
der Vorname|křestní jméno|die Vornamen
der Familienname|příjmení|die Familiennamen|der Nachname
die Adresse|adresa|die Adressen
die E-Mail-Adresse|e-mailová adresa|die E-Mail-Adressen
die Straße|ulice|die Straßen
die Stadt|město|die Städte
die Hausnummer|číslo domu|die Hausnummern
die Postleitzahl|PSČ|die Postleitzahlen
die Telefonnummer|telefonní číslo|die Telefonnummern
die Handynummer|číslo na mobil|die Handynummern|die Mobilfunknummer
die Visitenkarte|vizitka|die Visitenkarten
die Sprache|jazyk|die Sprachen
der Herr|pan|die Herren
die Frau|paní, žena|die Frauen
die Zahl|číslo, číslice|die Zahlen`),
  skola1: W(`die Frage|otázka|die Fragen
die Antwort|odpověď|die Antworten
die Aufgabe|úkol|die Aufgaben
die Hausaufgabe|domácí úkol|die Hausaufgaben
das Buch|kniha|die Bücher
das Lehrbuch|učebnice|die Lehrbücher
das Übungsbuch|pracovní sešit|die Übungsbücher
das Büro|kancelář|die Büros
das Foto|fotka|die Fotos
das Gespräch|rozhovor|die Gespräche
das Studium|studium|die Studien
die Vorstellung|představení, seznámení|die Vorstellungen`),
  slovesa1: W(`arbeiten|pracovat
antworten|odpovídat
fragen|ptát se
haben|mít
heißen|jmenovat se
hören|poslouchat, slyšet
kommen|přijít, pocházet
lernen|učit se
lesen|číst
machen|dělat
sein|být
schreiben|psát
sprechen|mluvit
studieren|studovat
verstehen|rozumět`),
  otazky: W(`was|co
wer|kdo
wie|jak
wo|kde
woher|odkud
wohin|kam
wann|kdy
warum|proč
wie viel|kolik
und|a
aber|ale
oder|nebo
denn|neboť, protože
ja|ano
nein|ne
groß|velký
klein|malý
richtig|správně
falsch|nesprávně
zu zweit|ve dvou`),
  pozdravy: W(`Guten Morgen!|Dobré ráno.
Guten Tag!|Dobrý den.
Guten Abend!|Dobrý večer.
Gute Nacht!|Dobrou noc.
Hallo!|Ahoj (na uvítanou).
Tschüss!|Ahoj (na rozloučenou).
Auf Wiedersehen!|Na shledanou.
Bis bald!|Brzy na viděnou.
Bis morgen!|Zítra na viděnou.
Freut mich!|Těší mě.
Wie geht es Ihnen?|Jak se máte?
Wie geht's dir?|Jak se máš?||Wie geht es dir?
Es geht mir gut.|Mám se dobře.
Es geht mir schlecht.|Mám se špatně.
Herzlich willkommen!|Srdečně vítejte.
Ich verstehe nicht.|Nerozumím.`),
  povolani: W(`der Arzt|lékař|die Ärzte
die Ärztin|lékařka|die Ärztinnen
der Lehrer|učitel|die Lehrer
die Lehrerin|učitelka|die Lehrerinnen
der Ingenieur|inženýr|die Ingenieure
der Anwalt|právník|die Anwälte
die Anwältin|právnička|die Anwältinnen
der Kaufmann|obchodník|die Kaufleute
die Kauffrau|obchodnice|die Kauffrauen
der Programmierer|programátor|die Programmierer
die Programmiererin|programátorka|die Programmiererinnen
der Assistent|asistent|die Assistenten
der Praktikant|praktikant|die Praktikanten
der Geschäftsführer|ředitel firmy|die Geschäftsführer
der Leiter|vedoucí (muž)|die Leiter
die Leiterin|vedoucí (žena)|die Leiterinnen
der Kollege|kolega|die Kollegen
die Kollegin|kolegyně|die Kolleginnen
der Mitarbeiter|zaměstnanec|die Mitarbeiter
der Chef|šéf|die Chefs`),
  firma: W(`die Firma|firma|die Firmen
die Abteilung|oddělení|die Abteilungen
die Geschäftsführung|vedení firmy
die Arbeit|práce|die Arbeiten
der Beruf|povolání|die Berufe
die E-Mail|mail|die E-Mails
das Team|tým|die Teams
der Mensch|člověk|die Menschen
das Jahr|rok|die Jahre
das Prozent|procento|die Prozente
die Feier|oslava|die Feiern
die Staatsangehörigkeit|státní příslušnost|die Staatsangehörigkeiten
die Vorwahl|telefonní předvolba|die Vorwahlen
der Wohnort|bydliště|die Wohnorte`),
  slova2: W(`glauben|myslet si, věřit
leben|žít
sagen|říct
wohnen|bydlet
gut|dobrý
schlecht|špatný
schnell|rychlý
langsam|pomalý
schön|hezký
hässlich|ošklivý
lang|dlouhý
kurz|krátký
auch|také
dort|tam
hier|tady
jetzt|teď
leider|bohužel
noch einmal|ještě jednou
schon|už
sehr|velmi
bitte|prosím
danke|děkuji`),
  kancelar: W(`der Tisch|stůl|die Tische
der Schreibtisch|psací stůl|die Schreibtische
der Stuhl|židle|die Stühle
der Computer|počítač|die Computer
der Bildschirm|obrazovka|die Bildschirme|der Monitor
die Tastatur|klávesnice|die Tastaturen
die Maus|myš|die Mäuse
der Drucker|tiskárna|die Drucker
das Notebook|notebook|die Notebooks
das Telefon|telefon|die Telefone
der Kugelschreiber|propiska|die Kugelschreiber|der Kuli
der Stift|tužka|die Stifte|der Bleistift
der Radiergummi|guma|die Radiergummis
das Heft|sešit|die Hefte
das Papier|papír|die Papiere
der Kalender|kalendář|die Kalender
die Lampe|lampa|die Lampen
das Regal|police|die Regale
der Schrank|skříň|die Schränke`),
  mistnost: W(`das Zimmer|pokoj|die Zimmer
die Wohnung|byt|die Wohnungen
das Haus|dům|die Häuser
das Fenster|okno|die Fenster
die Tür|dveře|die Türen
die Möbel|nábytek (množné číslo)
das Gerät|přístroj|die Geräte
die Liste|seznam|die Listen
der Fehler|chyba|die Fehler
das Problem|problém|die Probleme
die Hilfe|pomoc|die Hilfen
der Kundenservice|zákaznický servis
die Tätigkeit|činnost|die Tätigkeiten
der Techniker|technik|die Techniker`),
  slovesa3: W(`bekommen|dostat
benutzen|používat
bestellen|objednat
brauchen|potřebovat
finden|najít
funktionieren|fungovat
kennen|znát (někoho, něco)
leiten|vést, řídit
produzieren|vyrábět
reparieren|opravovat
suchen|hledat
telefonieren|telefonovat
wissen|vědět`),
  vlastnosti: W(`weiß|bílý
schwarz|černý
grau|šedý
blau|modrý
gelb|žlutý
grün|zelený
rot|červený
braun|hnědý
alt|starý
neu|nový
breit|široký
schmal|úzký
hell|světlý
dunkel|tmavý
bekannt|známý
unbekannt|neznámý
kaputt|rozbitý, nefunkční`),
  dny: W(`der Montag|pondělí
der Dienstag|úterý
der Mittwoch|středa
der Donnerstag|čtvrtek
der Freitag|pátek
der Samstag|sobota||der Sonnabend
der Sonntag|neděle
das Wochenende|víkend|die Wochenenden
der Morgen|ráno|die Morgen
der Vormittag|dopoledne|die Vormittage
der Mittag|poledne|die Mittage
der Nachmittag|odpoledne|die Nachmittage
der Abend|večer|die Abende
die Nacht|noc|die Nächte`),
  mesice: W(`der Januar|leden
der Februar|únor
der März|březen
der April|duben
der Mai|květen
der Juni|červen
der Juli|červenec
der August|srpen
der September|září
der Oktober|říjen
der November|listopad
der Dezember|prosinec
der Frühling|jaro
der Sommer|léto
der Herbst|podzim
der Winter|zima`),
  terminy: W(`der Termin|termín|die Termine
das Treffen|setkání|die Treffen|das Meeting
die Konferenz|konference|die Konferenzen
die Präsentation|prezentace|die Präsentationen
die Vorlesung|přednáška|die Vorlesungen
das Seminar|seminář|die Seminare
der Unterricht|výuka
der Kurs|kurz|die Kurse
die Universität|univerzita|die Universitäten
die Fakultät|fakulta|die Fakultäten
das Fach|předmět, obor|die Fächer
das Datum|datum|die Daten
der Tag|den|die Tage
die Woche|týden|die Wochen
der Monat|měsíc|die Monate
die Stunde|hodina (60 minut)|die Stunden
die Uhr|hodiny (přístroj)|die Uhren
die Zeit|čas|die Zeiten`),
  slova4: W(`besuchen|navštívit
essen gehen|jít na jídlo
zu Mittag essen|obědvat
zu Abend essen|večeřet
ins Kino gehen|jít do kina
planen|plánovat
treffen|potkat
gestern|včera
heute|dnes
morgen|zítra
oft|často
selten|zřídka
früh|brzy
spät|pozdě
frei|volný
beschäftigt|zaneprázdněný`)
};
