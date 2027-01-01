/* Kurz němčiny A1: výklad, úlohy, rozhovory a zápočet nanečisto. Slovíčka jsou v nemcina-slovicka.js,
   rozhraní úloh v deui.js (a gaps, match z econui.js). Úlohy mají gen(), takže se pokaždé losuje jiné slovo. */
import { DE_HINTS } from './nemcina-napovedy.js';
import { VOC } from './nemcina-slovicka.js';

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const one = a => a[R(0, a.length - 1)];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = (a, k) => a.filter((x, i) => a.findIndex(y => k(y) === k(x)) === i);

// „Arbeitest“ → „A·b·i·e·t“: druhá nápověda u psaní
const peek = s => s.split(' ').map(w => [...w].map((c, i) => i % 2 ? '·' : c).join('')).join('  ');
// úloha s jednou textovou nápovědou dostane druhý krok: u výběru skrytí možností, u psaní každé druhé písmeno
const aid = x => Array.isArray(x.hint) ? x : x.ui === 'choose' ? { ...x, hide: true } : x.ui === 'type' ? { ...x, hint: [x.hint, 'Každé druhé písmeno: ' + peek(x.a[0])] } : x;
const g = (q, kind, f) => ({ t: 'm', q, gen: () => aid({ q, kind, ...f() }) });
const st = (q, d) => ({ t: 'm', q, st: true, gen: () => aid({ q, ...d }) });
const ch = (big, o, ex, hint) => ({ ui: 'choose', kind: 'Vyber jednu možnost', big, o, a: 0, ex, hint: DE_HINTS[big] || DE_HINTS[big + '|' + o[0]] || hint });
const fill = (big, o, ex, hint) => st('Doplň větu: ' + big, { q: 'Co patří na volné místo?', ...ch(big, o, ex, hint) });
const pool = (q, list) => g(q, 'Vyber jednu možnost', () => { const [big, o, ex, hint] = one(list); return ch(big, o, ex, hint); });
const gaps = (q, lines, ex, hint) => st(q, { ui: 'gaps', kind: 'Doplň tvary', lines, ex, hint });
const order = (q, s, ex, alt, extra) => st(q, { ui: 'order', kind: 'Poskládej větu', s: s.split(' '), alt, extra, ex, hint: [/\?$/.test(s) ? /^(Wie viel|Welche)/.test(s) ? 'Začni tím, na co se ptáš (dvě nebo tři slova), a pak přidej sloveso.' : /^W/.test(s) ? 'Začni tázacím slovem, hned za ním je sloveso.' : 'Otázka, na kterou se odpovídá ano nebo ne, začíná slovesem.' : 'Je to oznámení, takže sloveso patří na druhé místo.', 'Začátek: ' + s.split(' ').slice(0, 2).join(' ') + ' …'] });
const say = list => g('Řekni to německy nahlas', 'Mluvení', () => { const [cz, de, ex] = one(list); return { ui: 'say', cz, de, ex: ex || 'Pusť si vzor a zopakuj ho po něm ještě jednou.', hint: 'Začíná to: ' + de.split(' ').slice(0, 2).join(' ') + ' …' }; });
const dialog = (q, d, ex) => st(q, { ui: 'dialog', kind: 'Rozhovor', d, ex: ex || 'Přečti si celý rozhovor nahlas v obou rolích.', hint: 'Podívej se, na co se partner ptá: wo = kde, woher = odkud, wann = kdy, wie = jak.' });
const typ = (q, big, a, ex, hint) => st(q, { ui: 'type', kind: 'Napiš německy', big, a, ex, hint });

/* ---------- úlohy ze slovíček: osm typů nad jedním seznamem ---------- */
function voc(...lists) {
  const all = lists.flat(), nouns = all.filter(w => w.art), some = n => mix(uniq(mix(all), w => w.cz)).slice(0, n);
  const line = w => w.de + ' = ' + w.cz + (w.pl ? ', množné číslo ' + w.pl : '') + '.';
  const start = w => { const b = w.art ? w.de.slice(4) : w.de; return 'Začíná na „' + b.slice(0, Math.min(2, b.length - 1)) + '“ a má ' + b.length + ' znaků' + (w.art ? ', nezapomeň na člen.' : '.'); };
  const four = () => { const s = some(4); return s; };
  const pairs = () => { const s = some(5); return { ui: 'pairs', p: s.map(w => [w.de, w.cz]), ex: 'Jeden omyl se promíjí. Slova si při klikání přehraj a řekni nahlas.', hint: 'První dvojice: ' + s[0].de + ' = ' + s[0].cz + '.' }; };
  const wr = () => { const w = one(all); return { ui: 'type', big: w.cz, a: uniq(all.filter(x => x.cz === w.cz).flatMap(x => [x.de, ...x.alt]), x => x), ex: line(w), hint: [start(w), 'Každé druhé písmeno: ' + peek(w.de)] }; };
  const items = [
    g('Spáruj slova s překladem', 'Párování', pairs),
    g('Co to znamená?', 'Vyber překlad', () => { const s = four(); return { ui: 'choose', big: s[0].de, o: s.map(w => w.cz), a: 0, ex: line(s[0]), hint: 'Není to „' + s[1].cz + '“.' }; }),
    g('Jak se to řekne německy?', 'Vyber slovo', () => { const s = four(); return { ui: 'choose', big: s[0].cz, lang: 'cs', o: s.map(w => w.de), a: 0, ex: line(s[0]), hint: 'Není to „' + s[1].de + '“.' }; }),
    g('Které slovo slyšíš?', 'Poslech', () => { const s = four(); return { ui: 'choose', hear: s[0].de, alt: s[0].cz, o: s.map(w => w.de), a: 0, ex: line(s[0]), hint: 'Znamená to „' + s[0].cz + '“.' }; }),
    g(nouns.length ? 'Napiš to německy, podstatná jména i se členem' : 'Napiš to německy', 'Psaní', wr),
    g('Spáruj další dvojice', 'Párování', pairs),
    g(nouns.length ? 'A ještě jedno slovo, zase i se členem' : 'A ještě jedno slovo', 'Psaní', wr),
    g('Řekni to německy nahlas', 'Mluvení', () => { const w = one(all); return { ui: 'say', cz: w.cz, de: w.de, ex: line(w), hint: start(w) }; })
  ];
  if (nouns.length > 7) items.splice(3, 0, g('Der, die, nebo das?', 'Rychlé kolo', () => ({ ui: 'art', n: mix(nouns.filter(w => !/^die Möbel/.test(w.de))).slice(0, 7), ex: 'Uč se slovo vždycky i se členem, z významu se rod poznat nedá.', hint: 'Slova na -ung, -heit, -keit, -tät, -ion a -in jsou vždy die.' })));
  return items;
}
const vl = (id, name, h, p, lists, more = []) => ({ id, name, intro: [{ h, p }, ...lists.map((v, i) => ({ h: i ? 'Další slova' : 'Slova k naučení', p: 'Klikni na reproduktor a opakuj nahlas.', voc: v }))], items: voc(...lists).concat(more) });

/* ---------- číslovky, hodiny a datum ---------- */
const N = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TEN = { 2: 'zwanzig', 3: 'dreißig', 4: 'vierzig', 5: 'fünfzig', 6: 'sechzig', 7: 'siebzig', 8: 'achtzig', 9: 'neunzig' };
export function zahl(n) {
  if (n < 20) return N[n];
  const u = n % 10;
  if (n < 100) return (u ? (u === 1 ? 'ein' : N[u]) + 'und' : '') + TEN[Math.floor(n / 10)];
  if (n < 1000) return (n < 200 ? 'ein' : N[Math.floor(n / 100)]) + 'hundert' + (n % 100 ? zahl(n % 100) : '');
  return (n < 2000 ? 'ein' : zahl(Math.floor(n / 1000))) + 'tausend' + (n % 1000 ? zahl(n % 1000) : '');
}
export const jahr = y => y >= 1100 && y < 2000 ? zahl(Math.floor(y / 100)) + 'hundert' + (y % 100 ? zahl(y % 100) : '') : zahl(y);
export const ord = n => ({ 1: 'erste', 3: 'dritte', 7: 'siebte', 8: 'achte' }[n] || zahl(n) + (n < 20 ? 'te' : 'ste'));
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MCZ = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// hovorový čas: h 1–12, m po pěti minutách
export function uhr(h, m) {
  const H = N[h], X = N[h % 12 + 1];
  return m === 0 ? (h === 1 ? 'ein' : H) + ' Uhr' : m === 15 ? 'Viertel nach ' + H : m === 30 ? 'halb ' + X : m === 45 ? 'Viertel vor ' + X : m <= 20 ? zahl(m) + ' nach ' + H : m === 25 ? 'fünf vor halb ' + X : m === 35 ? 'fünf nach halb ' + X : zahl(60 - m) + ' vor ' + X;
}
const clock = (h, m) => h + '.' + String(m).padStart(2, '0');
const rTime = () => [R(1, 12), one([0, 5, 10, 15, 30, 45, 50, 55])];
// tři jiné časy, které s tím správným člověk snadno splete
const nearTimes = (h, m) => mix(uniq([[h, 30], [h % 12 + 1, 30], [h, 15], [h, 45], [(h + 10) % 12 + 1, 45], [h % 12 + 1, m], [(h + 10) % 12 + 1, m], [h, 10]].filter(t => t[0] !== h || t[1] !== m), String)).slice(0, 3);
const timeEx = 'Halb zehn je 9.30: Němci počítají půlku hodiny, která přijde. Viertel nach = čtvrt po, Viertel vor = tři čtvrtě.';
const swap = n => n % 10 * 10 + Math.floor(n / 10);

/* ---------- lekce 1 ---------- */
const L1 = { id: 'de1', name: 'Lekce 1: Seznámení a vizitky', desc: 'Pozdravit, představit se, zeptat se na jméno a původ.', lessons: [
  { id: 'de11', name: 'Pozdravy a první věty', intro: [
    { h: 'Jak se němčina čte', p: '**ei** čti aj (heißen), **ie** dlouhé í (Wien), **eu** a **äu** oj (Deutsch), **sch** š, **st** a **sp** na začátku slova št a šp, **z** jako c, **v** většinou f, **w** jako v, **s** před samohláskou z, **ß** jako s. Přehlásky: **ä** e, **ö** a **ü** se zakulacenými rty.' },
    { h: 'Vykání a tykání', p: 'Vyká se slovem **Sie**, vždycky s velkým S. Tyká se **du**, víc lidem **ihr**. Proto existují dvě verze: Wie geht es **Ihnen**? (vykání) a Wie geht’s **dir**? (tykání).' },
    { h: 'Fráze', p: 'Klikni na reproduktor a opakuj nahlas.', voc: VOC.pozdravy },
    { h: 'Jinde se zdraví jinak', p: 'V Rakousku uslyšíš **Grüß Gott** a mezi kamarády **Servus**, ve Švýcarsku **Grüezi**.' }
  ], items: voc(VOC.pozdravy).concat([
    pool('Co řekneš?', [
      ['Je osm ráno a potkáš učitelku.', ['Guten Morgen!', 'Gute Nacht!', 'Tschüss!'], 'Guten Morgen se říká zhruba do desíti.'],
      ['Odcházíš z úřadu.', ['Auf Wiedersehen!', 'Hallo!', 'Guten Tag!'], 'Tschüss je neformální, na úřad patří Auf Wiedersehen.'],
      ['Kamarád ti představil svou sestru.', ['Freut mich!', 'Bis bald!', 'Gute Nacht!'], 'Freut mich je zkrácené Es freut mich.'],
      ['Loučíš se s kolegou, zítra jste zase v práci.', ['Bis morgen!', 'Guten Morgen!', 'Herzlich willkommen!'], 'Bis morgen = do zítřka, Guten Morgen = dobré ráno. Stejné slovo, jiný význam.']
    ].map(([a, b, c]) => [a, b, c, 'Rozhoduje, jestli přicházíš, nebo odcházíš.'])),
    fill('Wie ___ Ihnen? – Danke, sehr gut.', ['geht es', 'geht', 'sind', 'heißen'], 'Fráze je Wie geht es Ihnen? Slovo es vynechat nejde.')
  ]) },
  vl('de12', 'Slovíčka: osobní údaje', 'Uč se se členem', 'Každé podstatné jméno se píše s velkým písmenem a má člen: **der** mužský, **die** ženský, **das** střední rod. Rod se často liší od češtiny.', [VOC.osobni]),
  vl('de13', 'Slovíčka: škola a slovesa', 'Slovesa v infinitivu', 'Německá slovesa končí v infinitivu na **-en** (kommen, lernen), jen pár na -n (sein).', [VOC.skola1, VOC.slovesa1]),
  { id: 'de14', name: 'Časování a sloveso sein', intro: [
    { h: 'Zájmeno nejde vynechat', p: 'Česky stačí „jmenuji se Anna“. Německy musí být podmět vždycky: **Ich** heiße Anna.' },
    { h: 'Koncovky v přítomném čase', p: 'Odtrhni -en a přidej koncovku. Pomůcka: **-e, -st, -t, -en, -t, -en**.', grid: [['', 'kommen', 'heißen', 'sein'], ['ich', 'komme', 'heiße', 'bin'], ['du', 'kommst', 'heißt', 'bist'], ['er, sie, es', 'kommt', 'heißt', 'ist'], ['wir', 'kommen', 'heißen', 'sind'], ['ihr', 'kommt', 'heißt', 'seid'], ['sie, Sie', 'kommen', 'heißen', 'sind']] },
    { h: 'Pozor na heißen', p: 'Kmen končí na ß, takže se u **du** přidá jen -t: du **heißt**. Sloveso **sein** je nepravidelné celé, to se nauč nazpaměť.' }
  ], items: [
    g('Doplň správný tvar', 'Časování', () => { const [v, k] = one([['kommen', 'komm'], ['lernen', 'lern'], ['machen', 'mach'], ['hören', 'hör'], ['fragen', 'frag'], ['studieren', 'studier'], ['wohnen', 'wohn']]), [p, e] = one([['ich', 'e'], ['du', 'st'], ['er', 't'], ['wir', 'en'], ['ihr', 't'], ['Sie', 'en']]); return { ui: 'choose', big: p + ' ___ (' + v + ')', o: [k + e, ...['e', 'st', 't', 'en'].filter(x => x !== e).map(x => k + x)], a: 0, ex: p + ' ' + k + e + '. Koncovky jdou -e, -st, -t, -en, -t, -en.', hint: 'Odtrhni -en a přidej koncovku pro ' + p + '.' }; }),
    g('Sloveso sein', 'Časování', () => { const [p, a] = one([['ich', 'bin'], ['du', 'bist'], ['er', 'ist'], ['wir', 'sind'], ['ihr', 'seid'], ['Sie', 'sind']]); return { ui: 'choose', big: p + ' ___ aus Prag.', o: [a, ...mix(['bin', 'bist', 'ist', 'sind', 'seid'].filter(x => x !== a)).slice(0, 3)], a: 0, ex: 'sein: ich bin, du bist, er ist, wir sind, ihr seid, sie sind.', hint: 'sein je nepravidelné, řekni si celou řadu od ich.' }; }),
    gaps('Doplň celé časování slovesa sein', ['ich {bin|bist|ist|sind|seid}', 'du {bist|bin|ist|sind|seid}', 'er {ist|bin|bist|sind|seid}', 'wir {sind|bin|bist|ist|seid}', 'ihr {seid|bin|bist|ist|sind}', 'Sie {sind|bin|bist|ist|seid}'], 'wir i sie/Sie mají stejný tvar sind, ihr má seid.', 'Tvar sind se použije dvakrát.'),
    gaps('Doplň do textu o Martinovi', ['Er {heißt|heiße|heißen} Martin.', 'Er {kommt|komme|kommst} aus der Slowakei.', 'Er {ist|sind|bin} Student.', 'Wir {lernen|lernt|lernst} zusammen Deutsch.'], 'U er je koncovka -t, u wir -en.', 'První tři věty jsou o něm (er), poslední o nás (wir).'),
    typ('Napiš celou větu', 'Pocházím z Prahy.', ['Ich komme aus Prag', 'Ich bin aus Prag'], 'Jde to dvěma způsoby: Ich komme aus Prag, nebo Ich bin aus Prag.', 'Nezapomeň na ich. „Z“ je aus.'),
    typ('Napiš, jak se to řekne', 'Jmenuješ se Anna? (tykání)', ['Heißt du Anna', 'Bist du Anna'], 'Otázka ano/ne začíná slovesem: Heißt du Anna?', 'Začni slovesem heißen ve tvaru pro du.'),
    pool('Kdo to dělá?', [['___ kommst aus Wien.', ['Du', 'Er', 'Ihr', 'Ich'], 'Koncovka -st patří k du.'], ['___ seid Studenten.', ['Ihr', 'Wir', 'Sie', 'Du'], 'seid patří jen k ihr.'], ['___ heiße Eva.', ['Ich', 'Sie', 'Du', 'Wir'], 'Koncovka -e patří k ich.'], ['Was macht ___?', ['Anna', 'Anna und Bernd', 'du', 'Sie'], 'macht je třetí osoba jednotného čísla. Anna a Bernd jsou dva, tam by bylo machen.']]),
    say([['Jmenuji se … a pocházím z Česka.', 'Ich heiße … und ich komme aus Tschechien.'], ['Jsem student. / Jsem studentka.', 'Ich bin Student. / Ich bin Studentin.', 'U povolání a studia se člen neříká.'], ['On se jmenuje Martin.', 'Er heißt Martin.'], ['Jste z Německa? (vykání)', 'Sind Sie aus Deutschland?']])
  ] },
  { id: 'de15', name: 'Slovosled a otázky', intro: [
    { h: 'Sloveso je druhé', p: 'V oznamovací větě stojí sloveso **vždycky na druhém místě**: Ich **komme** aus Tschechien.' },
    { h: 'Otázka s tázacím slovem', p: 'I tady je sloveso druhé, hned po tázacím slově: Woher **kommen** Sie?' },
    { h: 'Otázka na ano a ne', p: 'Sloveso jde na **první** místo: **Kommen** Sie aus Deutschland? – Nein, ich komme aus Tschechien.' },
    { h: 'Tázací a další malá slova', p: 'Pozor na trojici **wo** (kde), **woher** (odkud), **wohin** (kam) a na falešného kamaráda **wer** = kdo.', voc: VOC.otazky }
  ], items: [
    ...voc(VOC.otazky).slice(0, 1),
    g('Které tázací slovo?', 'Doplň otázku', () => { const [q, a, r] = one([['___ heißen Sie?', 'Wie', 'Ich heiße Meier.'], ['___ kommst du?', 'Woher', 'Aus Brno.'], ['___ wohnst du?', 'Wo', 'In Prag.'], ['___ ist das?', 'Wer', 'Das ist mein Kollege.'], ['___ machst du?', 'Was', 'Ich studiere.'], ['___ ist das Meeting?', 'Wann', 'Am Montag.']]); return ch(q + ' – ' + r, [a, ...mix(['Wie', 'Woher', 'Wo', 'Wer', 'Was', 'Wann'].filter(x => x !== a)).slice(0, 3)], 'wie = jak, woher = odkud, wo = kde, wer = kdo, was = co, wann = kdy.', 'Podívej se na odpověď. Je to místo, člověk, nebo čas?'); }),
    order('Odkud pocházíte?', 'Woher kommen Sie ?', 'Tázací slovo, sloveso, podmět.'),
    order('Pocházíte z Německa?', 'Kommen Sie aus Deutschland ?', 'Otázka ano/ne začíná slovesem.'),
    order('Jmenuji se Eva a jsem studentka.', 'Ich heiße Eva und ich bin Studentin .', 'Po und začíná nová věta s běžným pořadím.', ['Ich bin Studentin und ich heiße Eva .']),
    st('Přiřaď k otázce odpověď', { ui: 'match', kind: 'Přiřaď', p: [['Wie heißen Sie?', 'Ich heiße Novák.'], ['Woher sind Sie?', 'Aus Tschechien.'], ['Sind Sie Student?', 'Nein, ich arbeite.'], ['Wie ist Ihre Handynummer?', '789 456 123.'], ['Wer ist das?', 'Das ist meine Kollegin.']], ex: 'Na otázku se slovesem na začátku se odpovídá ja nebo nein.', hint: 'Wer se ptá na člověka, wie na jméno i číslo.' }),
    fill('Herr Krause, ___ aus Leipzig?', ['kommen Sie', 'kommst du', 'kommt ihr', 'kommt sie'], 'Oslovuješ pana Krauseho, takže vykáš: kommen Sie.', 'Na „Herr“ se vyká.'),
    say([['Jak se jmenujete?', 'Wie heißen Sie?'], ['Odkud jsi?', 'Woher kommst du?', 'Jde i Woher bist du?'], ['Kdo je to?', 'Wer ist das?'], ['Jaké je vaše číslo na mobil?', 'Wie ist Ihre Handynummer?', 'Ptáš se slovem wie, ne was.']])
  ] },
  { id: 'de16', name: 'Rozhovor: seznámení', intro: [
    { h: 'Co budeš umět', p: 'Představíš se, zeptáš se na jméno a původ a představíš někoho dalšího. Odpovědi si **říkej nahlas**, teprve pak klikej.' },
    { h: 'Dej si do věty sebe', p: 'Ich heiße … Ich komme aus Tschechien, aus … Ich studiere Informatik. Meine Handynummer ist …' },
    { h: 'Jeho a její', p: '**mein** můj, **dein** tvůj, **sein** jeho, **ihr** její, **Ihr** váš. Před ženským rodem a množným číslem s **-e**: meine Adresse, seine Nummer.' }
  ], items: [
    dialog('Na konferenci (vykání)', [
      { de: 'Guten Tag! Mein Name ist Müller.', cz: 'Dobrý den! Jmenuji se Müller.', o: ['Guten Tag! Ich heiße Novák.', 'Tschüss! Ich heiße Novák.', 'Gute Nacht, Herr Müller!'], t: 'Dobrý den! Jmenuji se Novák.', why: 'Tím by ses rozloučil. Právě jste se potkali.' },
      { de: 'Freut mich! Woher kommen Sie?', cz: 'Těší mě! Odkud pocházíte?', o: ['Ich komme aus Tschechien.', 'Ich komme um neun Uhr.', 'Ich wohne gut.'], t: 'Pocházím z Česka.', why: 'Woher se ptá odkud.' },
      { de: 'Und was machen Sie?', cz: 'A co děláte?', o: ['Ich bin Student.', 'Ich bin aus Prag.', 'Es geht mir gut.'], t: 'Jsem student.', why: 'Ptá se na práci nebo studium.' },
      { de: 'Interessant! Auf Wiedersehen!', cz: 'Zajímavé! Na shledanou!', o: ['Auf Wiedersehen, Herr Müller!', 'Hallo, Herr Müller!', 'Freut mich!'], t: 'Na shledanou, pane Müllere!', why: 'Pan Müller se loučí.' }]),
    dialog('Na koleji (tykání)', [
      { de: 'Hallo! Wie heißt du?', cz: 'Ahoj! Jak se jmenuješ?', o: ['Hi! Ich bin Tom. Und du?', 'Er heißt Tom.', 'Guten Tag, wie heißen Sie?'], t: 'Ahoj! Já jsem Tom. A ty?', why: 'Ptá se na tebe a tyká ti.' },
      { de: 'Ich bin Lena. Wie geht’s dir?', cz: 'Já jsem Lena. Jak se máš?', o: ['Danke, gut. Und dir?', 'Danke, gut. Und Ihnen?', 'Ich gehe nach Prag.'], t: 'Díky, dobře. A ty?', why: 'Lena ti tyká, tak jí nevykej.' },
      { de: 'Auch gut. Studierst du hier?', cz: 'Taky dobře. Studuješ tady?', o: ['Ja, ich studiere Informatik.', 'Nein, ich heiße Tom.', 'Ja, du studierst.'], t: 'Ano, studuji informatiku.', why: 'Odpověz ja nebo nein a řekni něco o sobě.' },
      { de: 'Super! Bis bald!', cz: 'Super! Brzy na viděnou!', o: ['Tschüss, bis bald!', 'Guten Morgen!', 'Herzlich willkommen!'], t: 'Ahoj, brzy na viděnou!', why: 'Lena odchází.' }]),
    gaps('Představ kolegyni', ['Das ist {meine|mein|ich} Kollegin.', '{Sie|Er|Du} heißt Jana Holzmann.', 'Sie kommt {aus|in|von} Österreich.', '{Ihre|Seine|Dein} Telefonnummer ist 456 789 123.'], 'Kollegin je žena: meine, sie, ihre.', 'Mluvíš o ženě.'),
    say([['Jmenuji se … a studuji informatiku.', 'Ich heiße … und ich studiere Informatik.'], ['Bydlím v Praze.', 'Ich wohne in Prag.'], ['Moje číslo na mobil je …', 'Meine Handynummer ist …'], ['Těší mě.', 'Freut mich.']]),
    say([['To je můj kolega.', 'Das ist mein Kollege.'], ['Ona pochází z Německa.', 'Sie kommt aus Deutschland.'], ['Jeho telefonní číslo je …', 'Seine Telefonnummer ist …'], ['Jak se máte?', 'Wie geht es Ihnen?']]),
    order('Moje e-mailová adresa je …', 'Meine E-Mail-Adresse ist info@post.de', 'Zavináč se čte et a tečka Punkt.', [], ['Mein'])
  ] }
] };

/* ---------- lekce 2 ---------- */
const L2 = { id: 'de2', name: 'Lekce 2: Kolegové a maily', desc: 'Čísla, povolání, rod podstatných jmen, země a jazyky.', lessons: [
  { id: 'de21', name: 'Čísla 0 až 1000', intro: [
    { h: 'Do dvanácti nazpaměť', p: 'null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn, elf, zwölf.' },
    { h: 'Od 13 do 19', p: 'Číslo + **zehn**: dreizehn, vierzehn. Dvě výjimky se zkracují: **sech**zehn (bez s) a **sieb**zehn (bez en).' },
    { h: 'Od 21 naopak', p: 'Nejdřív jednotky, pak desítky: 24 = **vier**und**zwanzig**, tedy čtyřiadvacet. Desítky: zwanzig, dreißig (s ß), vierzig, fünfzig, sechzig, siebzig, achtzig, neunzig.' },
    { h: 'Stovky a tisíce', p: '100 (ein)hundert, 350 dreihundertfünfzig, 1000 (ein)tausend. Všechno se píše dohromady.' },
    { h: 'Letopočty', p: 'Do roku 1999 po stovkách: 1998 = neunzehn**hundert**achtundneunzig. Od 2000 normálně: 2026 = zweitausendsechsundzwanzig.' }
  ], items: [
    g('Které číslo to je?', 'Čísla', () => { const n = R(21, 98), o = uniq([n, swap(n) > 9 ? swap(n) : n + 10, n + 1, n > 30 ? n - 10 : n + 20], x => x); return { ui: 'choose', big: zahl(n), o: o.map(String), a: 0, ex: zahl(n) + ' = ' + n + '. Jednotky se říkají první.', hint: 'Číslice před „und“ jsou jednotky.' }; }),
    g('Které číslo slyšíš?', 'Poslech', () => { const n = R(21, 98), o = uniq([n, swap(n) > 9 ? swap(n) : n + 10, n + 1, n > 30 ? n - 10 : n + 20], x => x); return { ui: 'choose', hear: zahl(n), alt: 'číslo o jedna větší než ' + (n - 1), o: o.map(String), a: 0, ex: n + ' = ' + zahl(n) + '.', hint: 'První slyšíš jednotky, po „und“ desítky.' }; }),
    g('Napiš číslo slovy', 'Čísla', () => { const n = R(0, 20); return { ui: 'type', big: String(n), a: [zahl(n)], ex: n + ' = ' + zahl(n) + '.', hint: n > 12 && n < 20 ? 'Je to jednotka + zehn.' : 'Začíná na ' + zahl(n)[0] + '.' }; }),
    g('Napiš číslo slovy, dohromady', 'Čísla', () => { const n = R(21, 99); return { ui: 'type', big: String(n), a: [zahl(n)], ex: n + ' = ' + zahl(n) + '. ' + (n % 10 === 1 ? 'U jedničky se říká ein, ne eins.' : ''), hint: 'Jednotky + und + desítky.' }; }),
    g('Poskládej číslo', 'Čísla', () => { const n = R(2, 9) * 100 + R(2, 9) * 10 + R(2, 9), u = n % 10; const t = Math.floor(n / 10) % 10; return { ui: 'order', glue: '', s: [N[Math.floor(n / 100)], 'hundert', N[u], 'und', TEN[t]], ex: n + ' = ' + zahl(n) + '.', hint: 'Stovky, pak jednotky, und a desítky. Číslo je ' + n + '.', q: 'Poskládej číslo ' + n }; }),
    g('Který je to rok?', 'Letopočty', () => { const y = R(1950, 2025); return { ui: 'choose', big: jahr(y), o: uniq([y, y + 1, y + 10, y - 10], x => x).map(String), a: 0, ex: y + ' = ' + jahr(y) + '.', hint: 'neunzehnhundert… jsou roky 19xx, zweitausend… roky 20xx.' }; }),
    g('Řekni telefonní číslo nahlas po číslicích', 'Mluvení', () => { const d = Array.from({ length: 9 }, () => R(0, 9)); return { ui: 'say', cz: d.join('').replace(/(...)(?=.)/g, '$1 '), de: d.map(zahl).join(', '), ex: 'Místo zwei se do telefonu často říká zwo, aby se nepletlo s drei.', hint: 'Začíná ' + zahl(d[0]) + ', ' + zahl(d[1]) + '.' }; }),
    fill('siebzehn', ['17', '70', '7', '71'], 'sieb-zehn je 17, sieb-zig je 70.', '-zehn jsou „-náct“, -zig desítky.')
  ] },
  vl('de22', 'Slovíčka: povolání a kolegové', 'Muži a ženy', 'Ženský tvar se tvoří koncovkou **-in** (Lehrer, Lehrerin), často s přehláskou: Arzt, **Ä**rztin. V množném čísle se zdvojí n: Lehrerin**nen**.', [VOC.povolani], [
    fill('Ist sie ___? – Ja, sie arbeitet in Prag.', ['Ärztin', 'eine Ärztin', 'die Ärztin', 'einen Ärztin'], 'Když říkáš, čím kdo je, povolání stojí bez členu.', 'U povolání se člen neříká.')]),
  vl('de23', 'Slovíčka: firma a běžná slova', 'Firma, práce, vlastnosti', 'Přídavná jména se uč ve dvojicích opaků: gut a schlecht, schnell a langsam, lang a kurz, schön a hässlich.', [VOC.firma, VOC.slova2]),
  { id: 'de24', name: 'Der, die, das a množné číslo', intro: [
    { h: 'Určitý člen', p: '**der** mužský, **die** ženský, **das** střední rod. V množném čísle je člen vždycky **die**.' },
    { h: 'Kdy rod poznáš', p: '**die**: slova na -ung, -heit, -keit, -tät, -ion, -in, často na -e. **der**: muži a povolání na -er, dny, měsíce, roční období. **das**: slova na -chen a -um, většina přejatých jako Büro, Team, Notebook.' },
    { h: 'Množné číslo', p: 'Učí se ke každému slovu zvlášť, vzorů je pár.', grid: [['Přípona', 'Jednotné', 'Množné'], ['žádná', 'der Leiter', 'die Leiter'], ['-e', 'der Kurs', 'die Kurse'], ['přehláska + -e', 'die Stadt', 'die Städte'], ['přehláska + -er', 'das Buch', 'die Bücher'], ['-en', 'die Abteilung', 'die Abteilungen'], ['-nen', 'die Ärztin', 'die Ärztinnen'], ['-s', 'das Büro', 'die Büros']] },
    { h: 'Složeniny', p: 'Rod určuje **poslední** slovo: das Personal + **die** Abteilung = **die** Personalabteilung.' }
  ], items: [
    g('Der, die, nebo das?', 'Rychlé kolo', () => ({ ui: 'art', n: mix([...VOC.osobni, ...VOC.skola1, ...VOC.firma].filter(w => w.art)).slice(0, 8), ex: 'Jedno zaváhání se promíjí.', hint: 'Slova na -ung, -keit a -in jsou vždy die.' })),
    g('Der, die, nebo das? Kancelář', 'Rychlé kolo', () => ({ ui: 'art', n: mix([...VOC.kancelar, ...VOC.povolani]).slice(0, 8), ex: 'Povolání na -er jsou der, na -in die.', hint: 'Muž der, žena die.' })),
    g('Vyber množné číslo', 'Množné číslo', () => { const w = one([['die Stadt', 'die Städte', 'die Stadte', 'die Stadts'], ['das Buch', 'die Bücher', 'die Buche', 'die Buchs'], ['das Büro', 'die Büros', 'die Büroen', 'die Büroe'], ['die Firma', 'die Firmen', 'die Firmas', 'die Firme'], ['der Kurs', 'die Kurse', 'die Kursen', 'die Kürser'], ['die Abteilung', 'die Abteilungen', 'die Abteilunge', 'die Abteilungs'], ['der Leiter', 'die Leiter', 'die Leiters', 'die Leitern'], ['die Kollegin', 'die Kolleginnen', 'die Kolleginen', 'die Kollegins'], ['die Maus', 'die Mäuse', 'die Mausen', 'die Mäuser'], ['der Stuhl', 'die Stühle', 'die Stuhle', 'die Stühler']]); return { ui: 'choose', big: w[0], o: w.slice(1), a: 0, ex: w[0] + ', množné číslo ' + w[1] + '.', hint: 'Zkus, jestli slovo nedostane přehlásku.' }; }),
    g('Poskládej složeninu', 'Složeniny', () => { const [cz, a, b, x, r] = one([['personální oddělení', 'Personal', 'abteilung', 'buch', 'die'], ['číslo domu', 'Haus', 'nummer', 'tisch', 'die'], ['psací stůl', 'Schreib', 'tisch', 'karte', 'der'], ['příjmení', 'Familien', 'name', 'zahl', 'der'], ['učebnice', 'Lehr', 'buch', 'name', 'das'], ['vizitka', 'Visiten', 'karte', 'tisch', 'die']]); return { q: 'Poskládej slovo: ' + cz, ui: 'order', glue: '', s: [a, b], extra: [x], ex: r + ' ' + a + b + '. Rod určuje poslední část.', hint: 'První část začíná na ' + a[0] + '.' }; }),
    pool('Jaký člen má složenina?', [['___ Hausnummer', ['die', 'das', 'der'], 'das Haus + die Nummer = die Hausnummer.'], ['___ Schreibtisch', ['der', 'das', 'die'], 'Rozhoduje der Tisch.'], ['___ Telefonnummer', ['die', 'das', 'der'], 'Rozhoduje die Nummer, ne das Telefon.'], ['___ Deutschbuch', ['das', 'der', 'die'], 'Rozhoduje das Buch.']]),
    gaps('Doplň členy v jednotném čísle', ['{Die|Der|Das} Firma ist groß.', '{Das|Der|Die} Team ist super.', '{Der|Die|Das} Chef ist neu.', '{Die|Der|Das} Kollegin kommt aus Wien.'], 'die Firma, das Team, der Chef, die Kollegin.', 'Chef je muž, Kollegin žena.'),
    typ('Napiš množné číslo i se členem', 'das Buch', ['die Bücher'], 'Přehláska a -er: die Bücher.', 'Člen v množném čísle je vždycky die.')
  ] },
  { id: 'de25', name: 'Arbeiten, wohnen a obrácený slovosled', intro: [
    { h: 'Vložené -e-', p: 'Když kmen končí na **t** nebo **d** (arbeiten, reden), přidá se u du, er a ihr ještě **-e-**, jinak by to nešlo vyslovit.', grid: [['', 'wohnen', 'arbeiten'], ['ich', 'wohne', 'arbeite'], ['du', 'wohnst', 'arbeitest'], ['er, sie, es', 'wohnt', 'arbeitet'], ['wir', 'wohnen', 'arbeiten'], ['ihr', 'wohnt', 'arbeitet'], ['sie, Sie', 'wohnen', 'arbeiten']] },
    { h: 'Sprechen a lesen', p: 'Mění samohlásku u du a er: du **sprichst**, er **spricht**; du **liest**, er **liest**.' },
    { h: 'Bei, in, aus', p: 'Pracuju **bei** Siemens (u firmy), **in** Prag (ve městě), pocházím **aus** Tschechien.' },
    { h: 'Obrácený slovosled', p: 'Na první místo můžeš dát, co chceš zdůraznit. Sloveso ale zůstane **druhé** a podmět jde za něj: **Heute** arbeite ich in Prag.' }
  ], items: [
    g('Doplň tvar slovesa arbeiten', 'Časování', () => { const [p, a] = one([['ich', 'arbeite'], ['du', 'arbeitest'], ['er', 'arbeitet'], ['wir', 'arbeiten'], ['ihr', 'arbeitet'], ['Sie', 'arbeiten']]); return { ui: 'choose', big: p + ' ___ bei Siemens.', o: [a, ...['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitst'].filter(x => x !== a).slice(0, 3)], a: 0, ex: 'Kmen arbeit- končí na t, proto du arbeitest, er arbeitet, ihr arbeitet.', hint: 'Bez vloženého -e- by to nešlo vyslovit.' }; }),
    gaps('Bei, in, nebo aus?', ['Anna arbeitet {bei|in|aus} Siemens.', 'Sie wohnt {in|bei|aus} München.', 'Sie kommt {aus|in|bei} Österreich.', 'Ihr Mann studiert {in|bei|aus} Wien.'], 'bei + firma, in + město, aus + původ.', 'Siemens je firma.'),
    order('Dnes pracuji v Praze.', 'Heute arbeite ich in Prag .', 'Sloveso je druhé, i když věta začíná slovem heute.', ['Ich arbeite heute in Prag .']),
    order('Z Česka pochází 20 procent.', 'Aus Tschechien kommen 20 Prozent .', 'Zdůrazněné místo je první, sloveso druhé.', ['20 Prozent kommen aus Tschechien .']),
    pool('Který tvar je správně?', [['Wo ___ ihr?', ['wohnt', 'wohnen', 'wohnst', 'wohne'], 'ihr má koncovku -t.'], ['Tom und Petra ___ am Freitag.', ['kommen', 'kommt', 'kommst', 'komme'], 'Jsou dva, tedy oni: kommen.'], ['Warum ___ du so viel?', ['arbeitest', 'arbeitst', 'arbeitet', 'arbeite'], 'du arbeitest, s vloženým -e-.'], ['Maria ___ drei Sprachen.', ['spricht', 'sprecht', 'spreche', 'sprichst'], 'sprechen mění e na i: er/sie spricht.'], ['Wir ___ in Brno.', ['leben', 'lebt', 'lebe', 'lebst'], 'wir má koncovku -en.']]),
    typ('Napiš celou větu', 'Pracuješ v Praze?', ['Arbeitest du in Prag'], 'Otázka ano/ne: sloveso je první a má vložené -e-.', 'Začni slovesem.'),
    say([['Bydlím v … a pracuji v …', 'Ich wohne in … und ich arbeite in …'], ['Kde bydlíte?', 'Wo wohnen Sie?'], ['Čím jste?', 'Was sind Sie von Beruf?', 'Jde i Was machen Sie beruflich?'], ['Pracuji ve firmě …', 'Ich arbeite bei …']])
  ] },
  { id: 'de26', name: 'Rozhovor: nový kolega a mail', intro: [
    { h: 'Země a jazyky', p: 'Jazyky se píšou s velkým písmenem. Většina zemí je bez členu, výjimky jsou **die** Schweiz, **die** Slowakei, **die** Ukraine.', grid: [['Země', 'Jazyk'], ['Deutschland', 'Deutsch'], ['Österreich', 'Deutsch'], ['die Schweiz', 'Deutsch, Französisch, Italienisch'], ['Tschechien', 'Tschechisch'], ['die Slowakei', 'Slowakisch'], ['England', 'Englisch']] },
    { h: 'Neformální mail', p: 'Začátek **Liebe** Marie, nebo **Lieber** Pavel, (žena -e, muž -er). Pak Danke für deine E-Mail. Konec **Bis bald!** a **Liebe Grüße**.' }
  ], items: [
    dialog('První den v práci', [
      { de: 'Guten Morgen! Sind Sie Herr Novák?', cz: 'Dobré ráno! Jste pan Novák?', o: ['Ja, ich bin Jan Novák.', 'Ja, Sie sind Novák.', 'Nein, danke.'], t: 'Ano, jsem Jan Novák.', why: 'Mluv o sobě: ich bin.' },
      { de: 'Herzlich willkommen! In welcher Abteilung arbeiten Sie?', cz: 'Srdečně vítejte! V jakém oddělení pracujete?', o: ['Ich arbeite in der IT-Abteilung.', 'Ich arbeite am Montag.', 'Ich komme aus der Abteilung.'], t: 'Pracuji v oddělení IT.', why: 'Ptá se kde, ne kdy.' },
      { de: 'Schön! Welche Sprachen sprechen Sie?', cz: 'Hezké! Jakými jazyky mluvíte?', o: ['Ich spreche Tschechisch, Englisch und ein bisschen Deutsch.', 'Ich spreche sehr schnell.', 'Ich bin tschechisch.'], t: 'Mluvím česky, anglicky a trochu německy.', why: 'Ptá se na jazyky.' },
      { de: 'Sehr gut! Das ist Frau Berger, unsere Teamleiterin.', cz: 'Výborně! To je paní Bergerová, vedoucí našeho týmu.', o: ['Guten Tag, Frau Berger. Freut mich!', 'Auf Wiedersehen, Frau Berger!', 'Ich verstehe Frau Berger nicht.'], t: 'Dobrý den, paní Bergerová. Těší mě!', why: 'Právě ti ji představili.' }]),
    gaps('Doplň mail kamarádce', ['{Liebe|Lieber|Guten} Marie,', 'danke {für|aus|bei} deine E-Mail. Mir geht {es|ich|er} gut.', 'Ich {arbeite|arbeitet|arbeiten} jetzt in Wien. Das Team ist super.', '{Bis bald|Guten Morgen|Wie bitte}! Liebe Grüße, Tom'], 'Žena: Liebe. Muž by byl Lieber.', 'Marie je žena.'),
    st('Přiřaď zemi k jazyku', { ui: 'match', kind: 'Přiřaď', p: [['Tschechien', 'Tschechisch'], ['Österreich', 'Deutsch'], ['Deutschland', 'Deutsch'], ['England', 'Englisch'], ['die Slowakei', 'Slowakisch']], ex: 'V Rakousku se mluví německy, žádná „rakouština“ na papíře není.', hint: 'Jeden jazyk použiješ dvakrát.' }),
    order('Kolik procent pochází z Česka?', 'Wie viel Prozent kommen aus Tschechien ?', 'Prozent je množné číslo, proto kommen.'),
    say([['Mluvím česky, anglicky a trochu německy.', 'Ich spreche Tschechisch, Englisch und ein bisschen Deutsch.'], ['Pracuji v oddělení IT.', 'Ich arbeite in der IT-Abteilung.'], ['Studuji na univerzitě v Praze.', 'Ich studiere an der Universität in Prag.']]),
    say([['To je má kolegyně. Je programátorka.', 'Das ist meine Kollegin. Sie ist Programmiererin.'], ['Jakými jazyky mluvíte?', 'Welche Sprachen sprechen Sie?'], ['Mám českou státní příslušnost.', 'Ich habe die tschechische Staatsangehörigkeit.']])
  ] }
] };

/* ---------- lekce 3 ---------- */
const L3 = { id: 'de3', name: 'Lekce 3: Pracovní místo a firma', desc: 'Co je na stole, barvy, haben, členy a čtvrtý pád.', lessons: [
  vl('de31', 'Slovíčka: na stole a v kanceláři', 'Rozhlédni se kolem sebe', 'Nejrychleji si slova zapamatuješ, když na věc ukážeš a řekneš ji nahlas i se členem.', [VOC.kancelar, VOC.mistnost]),
  vl('de32', 'Slovíčka: barvy a vlastnosti', 'Po slovese se nic nemění', 'Za slovesem sein zůstane přídavné jméno bez koncovky: Der Tisch ist **braun**. Die Lampe ist **braun**. Na barvu se ptáš **Welche Farbe hat …?**', [VOC.vlastnosti], [
    order('Jakou barvu má stůl?', 'Welche Farbe hat der Tisch ?', 'Doslova: jakou barvu má stůl.'),
    fill('Die Wohnung ist ___.', ['groß', 'große', 'großen', 'großes'], 'Po ist nemá přídavné jméno koncovku.')]),
  vl('de33', 'Slovíčka: slovesa v práci', 'Kennen, nebo wissen', '**kennen** znát člověka nebo věc (Ich kenne Peter), **wissen** vědět fakt. Wissen se časuje nepravidelně: ich weiß, du weißt, er weiß. Pozor na **bekommen**, znamená dostat, ne stát se.', [VOC.slovesa3], [
    gaps('Doplň mail kolegyni', ['{Sehr geehrte|Sehr geehrter|Lieber} Frau Müller,', 'der Drucker {funktioniert|funktioniere|funktionieren} nicht.', 'Ich {brauche|braucht|brauchst} Hilfe.', '{Mit freundlichen Grüßen|Bis bald|Tschüss}, Jan Novák'], 'Oficiální mail: Sehr geehrte Frau, Sehr geehrter Herr a na konci Mit freundlichen Grüßen.', 'Je to oficiální mail ženě.')]),
  { id: 'de34', name: 'Haben a členy ein, der, nic', intro: [
    { h: 'Sloveso haben', p: 'Mít. U du a er vypadne b.', grid: [['', 'haben'], ['ich', 'habe'], ['du', 'hast'], ['er, sie, es', 'hat'], ['wir', 'haben'], ['ihr', 'habt'], ['sie, Sie', 'haben']] },
    { h: 'Neurčitý a určitý člen', p: 'Poprvé o věci mluvíš s **ein** (mužský a střední rod) nebo **eine** (ženský): Martin hat **eine** Firma. Podruhé už s určitým: **Die** Firma ist klein.' },
    { h: 'Kdy člen není', p: 'U **povolání** (Ich bin Student), u **množství a materiálu** (Ich brauche Papier), u **abstraktních slov** (Ich habe Zeit) a v **množném čísle** místo ein (Ich habe Probleme).' },
    { h: 'Welcher, welche, welches', p: 'Který. Koncovka kopíruje člen: de**r** Tisch, welche**r** Tisch; di**e** Lampe, welch**e** Lampe; da**s** Regal, welche**s** Regal.' }
  ], items: [
    g('Doplň tvar slovesa haben', 'Časování', () => { const [p, a] = one([['ich', 'habe'], ['du', 'hast'], ['er', 'hat'], ['wir', 'haben'], ['ihr', 'habt'], ['Sie', 'haben']]); return { ui: 'choose', big: p + ' ___ Zeit.', o: [a, ...mix(['habe', 'hast', 'hat', 'haben', 'habt'].filter(x => x !== a)).slice(0, 3)], a: 0, ex: 'ich habe, du hast, er hat, wir haben, ihr habt, sie haben.', hint: 'du a er jsou bez b.' }; }),
    gaps('Haben, nebo sein?', ['Ich {habe|bin} einen Computer.', 'Wir {sind|haben} Studenten.', 'Er {hat|ist} keine Zeit.', '{Bist|Hast} du aus Brno?'], 'haben = mít, sein = být.', 'Přelož si věty: mám, jsme, nemá, jsi.'),
    pool('Ein, eine, nebo nic?', [['Das ist ___ Lampe.', ['eine', 'ein', 'einen', '–'], 'die Lampe, tedy eine.'], ['Das ist ___ Büro.', ['ein', 'eine', 'einen', '–'], 'das Büro, tedy ein.'], ['Ich bin ___ Programmierer.', ['–', 'ein', 'einen', 'eine'], 'Povolání je bez členu.'], ['Ich brauche ___ Papier.', ['–', 'eine', 'einen', 'der'], 'Neurčité množství je bez členu.'], ['Das sind ___ Probleme.', ['–', 'eine', 'ein', 'einen'], 'Neurčitý člen v množném čísle neexistuje.'], ['Auf dem Tisch ist ___ Notebook.', ['ein', 'eine', 'einen', 'die'], 'das Notebook, tedy ein.']].map(x => [...x, 'Urči rod slova. U povolání, materiálu a množného čísla člen není.'])),
    gaps('Poprvé ein, podruhé der', ['Frau Klein hat {eine|die|der} Firma. {Die|Eine|Das} Firma ist neu.', 'Hier ist {ein|der|eine} Drucker. {Der|Ein|Die} Drucker ist kaputt.'], 'Nová věc má neurčitý člen, známá určitý.', 'die Firma, der Drucker.'),
    pool('Welcher, welche, welches?', [['___ Tisch ist groß?', ['Welcher', 'Welche', 'Welches'], 'der Tisch, welcher Tisch.'], ['___ Lampe ist kaputt?', ['Welche', 'Welcher', 'Welches'], 'die Lampe, welche Lampe.'], ['___ Regal ist klein?', ['Welches', 'Welcher', 'Welche'], 'das Regal, welches Regal.'], ['___ Kollegen sind nett?', ['Welche', 'Welcher', 'Welches'], 'Množné číslo má die, tedy welche.']]),
    pool('Der, die, nebo das?', [['___ Computer ist alt.', ['Der', 'Die', 'Das'], 'der Computer.'], ['___ Handynummer ist neu.', ['Die', 'Der', 'Das'], 'Rozhoduje die Nummer.'], ['___ Fenster ist klein.', ['Das', 'Der', 'Die'], 'das Fenster.'], ['___ Bildschirm ist kaputt.', ['Der', 'Die', 'Das'], 'der Bildschirm.']]),
    say([['Máš čas?', 'Hast du Zeit?'], ['Mám problém.', 'Ich habe ein Problem.'], ['Tiskárna je rozbitá.', 'Der Drucker ist kaputt.'], ['Potřebuji papír.', 'Ich brauche Papier.']])
  ] },
  { id: 'de35', name: 'Čtvrtý pád', intro: [
    { h: 'Koho, co', p: 'Po haben, brauchen, bestellen, suchen, kennen a hören je **4. pád**. Dobrá zpráva: mění se **jen mužský rod**.' },
    { h: 'Tabulka, kterou musíš umět', p: 'Mužský rod dostane **-en**, zbytek zůstane stejný.', grid: [['', 'mužský', 'ženský', 'střední', 'množné'], ['1. pád', 'der / ein', 'die / eine', 'das / ein', 'die / –'], ['4. pád', 'den / einen', 'die / eine', 'das / ein', 'die / –']] },
    { h: 'Kdy je 1. pád', p: 'Po **Das ist …** a po „je tam“ zůstává 1. pád: Das ist **ein** Tisch. Im Büro ist **ein** Tisch. Ale: Ich habe **einen** Tisch.' }
  ], items: [
    g('Doplň člen ve 4. pádě', 'Čtvrtý pád', () => { const w = one([...VOC.kancelar, ...VOC.terminy].filter(x => x.art && x.pl && x.de !== 'das Papier' && x.de !== 'die Zeit' && x.de !== 'die Uhr')), [a, n] = [w.de.slice(0, 3), w.de.slice(4)], good = { der: 'einen', die: 'eine', das: 'ein' }[a]; return { ui: 'choose', big: 'Ich habe ___ ' + n + '.', o: [good, ...['ein', 'eine', 'einen', 'einem'].filter(x => x !== good)], a: 0, ex: w.de + ', 4. pád ' + good + ' ' + n + '.', hint: 'Slovo ' + n + ' má člen ' + a + '.' }; }),
    g('A teď s určitým členem', 'Čtvrtý pád', () => { const w = one(VOC.kancelar.filter(x => x.pl.slice(4) !== x.de.slice(4))), [a, n] = [w.de.slice(0, 3), w.de.slice(4)], good = { der: 'den', die: 'die', das: 'das' }[a]; return { ui: 'choose', big: 'Ich brauche ___ ' + n + '.', o: [good, ...['der', 'den', 'die', 'das'].filter(x => x !== good)], a: 0, ex: w.de + ', 4. pád ' + good + ' ' + n + '.', hint: 'Slovo ' + n + ' má člen ' + a + '. Mění se jen mužský rod.' }; }),
    gaps('První, nebo čtvrtý pád?', ['Das ist {ein|einen} Tisch.', 'Ich habe {einen|ein} Tisch.', '{Der|Den} Computer ist neu.', 'Wir brauchen {den|der} Computer.'], 'Po ist je 1. pád, po haben a brauchen 4. pád.', 'Zeptej se: kdo co, nebo koho co?'),
    order('Objednávám tiskárnu a myš.', 'Ich bestelle einen Drucker und eine Maus .', 'der Drucker, einen Drucker; die Maus, eine Maus.', ['Ich bestelle eine Maus und einen Drucker .'], ['ein']),
    pool('Pozor na past', [['Hier sind drei Lampen und ___ Schrank.', ['ein', 'einen', 'eine', 'den'], 'Je tu skříň, der Schrank: 1. pád, žádné „mám“.'], ['Sie plant ___ Meeting.', ['das', 'der', 'den', 'dem'], 'das Meeting se ve 4. pádě nemění.'], ['Wir brauchen ___ neuen Computer.', ['einen', 'ein', 'eine', 'der'], 'der Computer, 4. pád einen.'], ['Ich suche ___ Stift.', ['den', 'der', 'das', 'dem'], 'der Stift, 4. pád den.'], ['Ich brauche ___ Buch.', ['ein', 'einen', 'eine', 'den'], 'das Buch se nemění: ein Buch.']]),
    typ('Napiš celou větu', 'Potřebuji židli.', ['Ich brauche einen Stuhl'], 'der Stuhl je mužský rod, proto einen.', 'židle = der Stuhl'),
    typ('Napiš celou větu', 'Máš otázku?', ['Hast du eine Frage'], 'die Frage se ve 4. pádě nemění.', 'otázka = die Frage')
  ] },
  { id: 'de36', name: 'Rozhovor: v kanceláři a o firmě', intro: [
    { h: 'Popiš svůj stůl', p: 'Auf dem Tisch ist ein Notebook. Das Notebook ist schwarz. Ich habe noch eine Maus und einen Drucker.' },
    { h: 'Popiš firmu', p: 'Die Firma existiert **seit** 1966. Die Firma ist in München. Die Firma produziert Fenster. 200 Personen arbeiten in der Firma. Herr Klein leitet die Firma.' }
  ], items: [
    dialog('Nefunguje mi počítač', [
      { de: 'IT-Service, guten Tag. Was kann ich für Sie tun?', cz: 'IT servis, dobrý den. Co pro vás můžu udělat?', o: ['Guten Tag. Mein Computer funktioniert nicht.', 'Guten Tag. Mein Computer ist schön.', 'Danke, sehr gut.'], t: 'Dobrý den. Můj počítač nefunguje.', why: 'Voláš, protože máš problém.' },
      { de: 'Haben Sie noch andere Probleme?', cz: 'Máte ještě jiné problémy?', o: ['Ja, die Maus ist auch kaputt.', 'Ja, der Tisch ist braun.', 'Nein, ich bin Techniker.'], t: 'Ano, myš je taky rozbitá.', why: 'Řekni, co dalšího nefunguje.' },
      { de: 'Gut. Wie ist Ihre Zimmernummer?', cz: 'Dobře. Jaké je číslo vaší kanceláře?', o: ['Zimmer 24.', 'Um 24 Uhr.', 'Zwei Zimmer.'], t: 'Pokoj 24.', why: 'Chce číslo dveří.' },
      { de: 'Ich komme sofort.', cz: 'Hned přijdu.', o: ['Vielen Dank!', 'Freut mich!', 'Gute Nacht!'], t: 'Mnohokrát děkuji!', why: 'Pomůže ti, tak poděkuj.' }]),
    dialog('Vyprávěj o firmě', [
      { de: 'Was produziert die Firma?', cz: 'Co firma vyrábí?', o: ['Sie produziert Möbel.', 'Sie arbeitet gern.', 'Seit 1966.'], t: 'Vyrábí nábytek.', why: 'Was se ptá co.' },
      { de: 'Wie lange existiert die Firma?', cz: 'Jak dlouho firma existuje?', o: ['Seit 1990.', 'In Berlin.', '200 Personen.'], t: 'Od roku 1990.', why: 'Wie lange se ptá jak dlouho.' },
      { de: 'Wie viele Personen arbeiten in der Firma?', cz: 'Kolik lidí ve firmě pracuje?', o: ['Etwa fünfzig.', 'Um fünf Uhr.', 'Frau Klein.'], t: 'Asi padesát.', why: 'Chce počet lidí.' },
      { de: 'Und wer leitet die Firma?', cz: 'A kdo firmu vede?', o: ['Frau Klein ist die Geschäftsführerin.', 'Die Firma ist groß.', 'Ich weiß, danke.'], t: 'Ředitelkou je paní Kleinová.', why: 'Wer se ptá kdo.' }]),
    gaps('Doplň popis stolu', ['Auf dem Tisch ist {ein|einen|eine} Notebook.', 'Ich habe noch {eine|einen|ein} Maus und {einen|ein|eine} Drucker.', 'Der Drucker {ist|sind|hat} grau.', 'Die Maus und die Tastatur {sind|ist|haben} schwarz.'], 'Po ist 1. pád, po haben 4. pád. Dvě věci mají sind.', 'das Notebook, die Maus, der Drucker.'),
    say([['Na stole je notebook a lampa.', 'Auf dem Tisch sind ein Notebook und eine Lampe.'], ['Notebook je černý.', 'Das Notebook ist schwarz.'], ['Mám myš, klávesnici a tiskárnu.', 'Ich habe eine Maus, eine Tastatur und einen Drucker.']]),
    say([['Firma je v Praze.', 'Die Firma ist in Prag.'], ['Můj počítač nefunguje.', 'Mein Computer funktioniert nicht.'], ['Chtěl bych objednat tiskárnu.', 'Ich möchte einen Drucker bestellen.', 'Druhé sloveso jde na konec věty.']]),
    order('Chtěl bych objednat myš.', 'Ich möchte eine Maus bestellen .', 'Po möchte jde druhé sloveso v infinitivu až na konec.')
  ] }
] };

/* ---------- lekce 4 ---------- */
const rDate = () => { const m = R(0, 11); return [R(1, DAYS[m]), m]; };
const L4 = { id: 'de4', name: 'Lekce 4: Termíny', desc: 'Dny, hodiny, datum, zápor a domlouvání schůzky.', lessons: [
  vl('de41', 'Slovíčka: dny a části dne', 'Všechno der', 'Dny i části dne jsou mužského rodu, jen **die Nacht** a **das Wochenende** ne. Otázka kdy: **am** Montag, **am** Abend, ale **in der** Nacht.', [VOC.dny]),
  vl('de42', 'Slovíčka: měsíce a roční období', 'Taky všechno der', 'Měsíce i roční období jsou mužského rodu. Kdy: **im** Mai, **im** Winter.', [VOC.mesice]),
  vl('de43', 'Slovíčka: škola a schůzky', 'Tři slova pro hodinu', '**die Stunde** je 60 minut, **die Uhr** přesný čas nebo hodiny na zdi, **der Unterricht** výuka.', [VOC.terminy, VOC.slova4], [
    pool('Uhr, Zeit, nebo Stunde?', [['Wie viel ___ ist es?', ['Uhr', 'Zeit', 'Stunde', 'spät'], 'Kolik je hodin: Wie viel Uhr ist es? nebo Wie spät ist es?'], ['Ich habe heute keine ___.', ['Zeit', 'Uhr', 'Stunde', 'Termin'], 'Nemám čas = keine Zeit.'], ['Das Seminar ist um neun ___.', ['Uhr', 'Zeit', 'Stunden', 'Stunde'], 'V devět hodin = um neun Uhr.']])]),
  { id: 'de44', name: 'Kolik je hodin', intro: [
    { h: 'Otázka', p: '**Wie spät ist es?** nebo **Wie viel Uhr ist es?** Odpověď začíná **Es ist …**' },
    { h: 'Hovorový čas', p: '**nach** = po, **vor** = před, **Viertel** = čtvrt, **halb** = půl.', grid: [['Čas', 'Německy'], ['9.00', 'neun Uhr'], ['9.05', 'fünf nach neun'], ['9.15', 'Viertel nach neun'], ['9.30', 'halb zehn'], ['9.45', 'Viertel vor zehn'], ['9.58', 'zwei vor zehn']] },
    { h: 'Halb je jako v češtině', p: 'Půl desáté = **halb zehn** = 9.30. Myslíš na hodinu, která přijde.' }
  ], items: [
    g('Kolik je hodin?', 'Hodiny', () => { const [h, m] = rTime(); return { ui: 'choose', big: 'Es ist ' + uhr(h, m) + '.', o: [clock(h, m), ...nearTimes(h, m).map(t => clock(...t))], a: 0, ex: clock(h, m) + ' = ' + uhr(h, m) + '. ' + timeEx, hint: 'nach = po, vor = před, halb = půl.' }; }),
    g('Jak to řekneš?', 'Hodiny', () => { const [h, m] = rTime(); return { ui: 'choose', big: clock(h, m), lang: 'cs', o: [uhr(h, m), ...nearTimes(h, m).map(t => uhr(...t))], a: 0, ex: clock(h, m) + ' = ' + uhr(h, m) + '. ' + timeEx, hint: 'nach = po, vor = před, halb = půl.' }; }),
    g('Kolik hodin slyšíš?', 'Poslech', () => { const [h, m] = rTime(); return { ui: 'choose', hear: 'Es ist ' + uhr(h, m) + '.', alt: 'čas ' + clock(h, m), o: [clock(h, m), ...nearTimes(h, m).map(t => clock(...t))], a: 0, ex: clock(h, m) + ' = ' + uhr(h, m) + '.', hint: 'Zachyť nejdřív nach, vor, nebo halb.' }; }),
    g('Napiš, kolik je hodin', 'Hodiny', () => { const [h, m] = [R(1, 11), one([15, 30, 45])]; return { ui: 'type', big: clock(h, m), a: [uhr(h, m), 'Es ist ' + uhr(h, m)], ex: 'Es ist ' + uhr(h, m) + '. ' + timeEx, hint: m === 30 ? 'halb + hodina, která přijde' : m === 15 ? 'Viertel nach + hodina' : 'Viertel vor + hodina, která přijde' }; }),
    fill('Es ist halb acht.', ['7.30', '8.30', '8.00', '7.45'], 'halb acht = půl osmé = 7.30.'),
    order('Schůzka je od devíti do deseti hodin.', 'Das Meeting ist von neun bis zehn Uhr .', 'od – do = von – bis.'),
    g('Řekni nahlas, kolik je hodin', 'Mluvení', () => { const [h, m] = rTime(); return { ui: 'say', cz: clock(h, m), de: 'Es ist ' + uhr(h, m) + '.', ex: timeEx, hint: 'Začni Es ist …' }; })
  ] },
  { id: 'de45', name: 'Am, um, im a datum', intro: [
    { h: 'Kdy', p: 'Na tohle se cvičný test ptá několikrát.', grid: [['Předložka', 'S čím', 'Příklad'], ['am', 'den, část dne, datum', 'am Montag, am Abend, am 7. Juli'], ['um', 'přesná hodina', 'um neun Uhr'], ['im', 'měsíc, roční období', 'im Mai, im Winter'], ['von – bis', 'od – do', 'von 8 bis 10 Uhr'], ['vom – bis', 'od data do data', 'vom 1. bis 15. Mai'], ['–', 'rok', 'Ich bin 2005 geboren.']] },
    { h: 'Výjimky', p: 'V noci je **in der** Nacht. Slova **morgens, abends, nachmittags** (s -s na konci) jsou bez předložky.' },
    { h: 'Řadové číslovky', p: 'Do 19 přidej **-te**, od 20 **-ste**. Nepravidelné: **erste, dritte, siebte, achte**.' },
    { h: 'Datum', p: 'Kolikátého je: Heute ist **der** fünfzehn**te** Dezember. Kdy: **am** fünfzehn**ten** Dezember.' }
  ], items: [
    g('Am, um, im, nebo nic?', 'Předložky', () => { const [x, a] = one([['___ Montag', 'am'], ['___ Abend', 'am'], ['___ Wochenende', 'am'], ['___ neun Uhr', 'um'], ['___ halb vier', 'um'], ['___ Oktober', 'im'], ['___ Sommer', 'im'], ['___ 7. Juli', 'am'], ['___ nachmittags', '–'], ['___ abends', '–']]); return ch('Wann? ' + x, [a, ...['am', 'um', 'im', '–'].filter(y => y !== a)], 'am + den, část dne, datum; um + hodina; im + měsíc a období; slova na -s bez předložky.', 'Je to den, hodina, nebo měsíc?'); }),
    gaps('Doplň předložky do plánu', ['Das Seminar ist {am|im|um} Dienstag {um|am|im} zehn Uhr.', '{Im|Am|Um} Juli habe ich Urlaub.', 'Der Kurs ist {von|um|am} 9 {bis|nach|im} 12 Uhr.', 'Ich arbeite {in der|am|um} Nacht.'], 'V noci je jediná část dne bez am: in der Nacht.', 'Den am, hodina um, měsíc im.'),
    g('Kolikátého je dnes?', 'Datum', () => { const [d, m] = rDate(), o = uniq([d, d === 1 ? 2 : d - 1, d % DAYS[m] + 1, d > 10 ? d - 10 : d + 10], x => x); return { ui: 'choose', big: 'Heute ist der ' + ord(d) + ' ' + MON[m] + '.', o: o.map(x => x + '. ' + MCZ[m]), a: 0, ex: d + '. ' + MCZ[m] + ' = der ' + ord(d) + ' ' + MON[m] + '.', hint: MON[m] + ' znamená měsíc v „' + MCZ[m] + '“, číslovku přečti po částech.' }; }),
    g('Napiš řadovou číslovku se členem der', 'Datum', () => { const d = one([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20, 21, 30]); return { ui: 'type', big: d + '. (dnes je …)', a: ['der ' + ord(d)], ex: d + '. = der ' + ord(d) + '. Do 19 -te, od 20 -ste.', hint: [1, 3, 7, 8].includes(d) ? 'Tahle je nepravidelná.' : 'der + číslo + ' + (d < 20 ? 'te' : 'ste') }; }),
    fill('Morgen ist der ___ März.', ['erste', 'erster', 'eins', 'ein'], 'Po der je koncovka -e: der erste März.'),
    fill('Die Prüfung ist am ___ Januar.', ['fünfzehnten', 'fünfzehnte', 'fünfzehn', 'fünfzehnter'], 'Po am dostane řadová číslovka -en.'),
    order('Narozeniny mám v květnu.', 'Ich habe im Mai Geburtstag .', 'Mít narozeniny = Geburtstag haben.', ['Im Mai habe ich Geburtstag .']),
    g('Řekni datum nahlas', 'Mluvení', () => { const [d, m] = rDate(); return { ui: 'say', cz: 'Dnes je ' + d + '. ' + MCZ[m] + '.', de: 'Heute ist der ' + ord(d) + ' ' + MON[m] + '.', ex: 'Na otázku kdy by bylo am ' + ord(d) + 'n ' + MON[m] + '.', hint: 'Heute ist der …' }; })
  ] },
  { id: 'de46', name: 'Zápor: kein, nebo nicht', intro: [
    { h: 'Kein', p: 'Neguje **podstatné jméno**, které by mělo ein, nebo žádný člen. Koncovky má jako ein: **kein** Tisch, **keine** Zeit, 4. pád mužský **keinen** Computer, množné číslo **keine** Termine.' },
    { h: 'Nicht', p: 'Neguje **všechno ostatní**: sloveso, přídavné jméno, čas, místo a podstatné jméno s určitým členem. Bývá na konci, nebo před tím, co popíráš.' },
    { h: 'Příklady', p: 'Ich habe Zeit, ich habe **keine** Zeit. Ich verstehe, ich verstehe **nicht**. Der Tisch ist **nicht** groß.' }
  ], items: [
    pool('Kein, nebo nicht?', [['Ich weiß das ___.', ['nicht', 'kein', 'keine', 'nichts'], 'Neguješ sloveso: nicht.'], ['Ich habe ___ Zeit.', ['keine', 'nicht', 'kein', 'keinen'], 'die Zeit, tedy keine.'], ['Ich habe ___ Drucker.', ['keinen', 'kein', 'keine', 'nicht'], 'der Drucker ve 4. pádě: keinen.'], ['Linz ist ___ Dorf, Linz ist groß.', ['kein', 'keine', 'keinen', 'nicht'], 'das Dorf (vesnice), 1. pád: kein.'], ['Der Tisch ist ___ groß.', ['nicht', 'kein', 'keine', 'nein'], 'Přídavné jméno se neguje slovem nicht.'], ['Er arbeitet ___ am Sonntag.', ['nicht', 'kein', 'keinen', 'nein'], 'Neguješ časový údaj: nicht.']].map(x => [...x, 'Je za mezerou podstatné jméno bez určitého členu? Pak kein.'])),
    pool('Ještě jednou zápor', [['Wir haben ___ Termine.', ['keine', 'keinen', 'kein', 'nicht'], 'Množné číslo: keine.'], ['Das ist ___ Büro.', ['kein', 'keine', 'keinen', 'nicht'], 'das Büro: kein.'], ['Karl kommt heute ___.', ['nicht', 'kein', 'nein', 'keiner'], 'Neguješ sloveso.'], ['Hast du ein Problem? – Nein, ich habe ___ Problem.', ['kein', 'keine', 'keinen', 'nicht'], 'das Problem se nemění: kein.']]),
    gaps('Doplň zápory', ['Ich habe {keinen|kein|nicht} Computer.', 'Sie wohnt {nicht|keine|kein} in Prag.', 'Wir brauchen {keine|keinen|nicht} Hilfe.', 'Das Notebook ist {nicht|kein|keine} neu.'], 'Computer a Hilfe jsou podstatná jména bez určitého členu, tam patří kein.', 'der Computer, die Hilfe.'),
    order('Nemám čas.', 'Ich habe keine Zeit .', 'die Zeit, keine Zeit.', [], ['nicht']),
    typ('Napiš celou větu', 'Nerozumím.', ['Ich verstehe nicht'], 'Tuhle větu budeš potřebovat nejvíc.', 'rozumět = verstehen'),
    typ('Napiš celou větu', 'Nemám otázku.', ['Ich habe keine Frage'], 'die Frage, keine Frage.', 'otázka = die Frage'),
    say([['Bohužel nemám čas.', 'Ich habe leider keine Zeit.'], ['To nejde.', 'Das geht nicht.'], ['V pondělí nepracuji.', 'Am Montag arbeite ich nicht.', 'Věta začíná časem, sloveso je druhé.'], ['Nemluvím dobře německy.', 'Ich spreche nicht gut Deutsch.']])
  ] },
  { id: 'de47', name: 'Mich, dich, ihn a spojky', intro: [
    { h: 'Zájmena ve 4. pádě', p: 'Po slovesech hören, kennen, verstehen, besuchen, treffen. Es, sie a Sie se nemění.', grid: [['1. pád', '4. pád', 'česky'], ['ich', 'mich', 'mě'], ['du', 'dich', 'tebe'], ['er', 'ihn', 'jeho'], ['sie', 'sie', 'ji'], ['es', 'es', 'to'], ['wir', 'uns', 'nás'], ['ihr', 'euch', 'vás'], ['sie / Sie', 'sie / Sie', 'je / Vás']] },
    { h: 'I věci mají rod', p: 'Wo ist **der** Stift? Ich suche **ihn**. Stůl je er, lampa sie, okno es.' },
    { h: 'Spojky', p: 'Po **und** (a), **aber** (ale), **oder** (nebo), **denn** (protože) zůstane běžný slovosled: podmět, sloveso, zbytek. Ich kann nicht, **denn ich habe** einen Termin.' }
  ], items: [
    g('Převeď zájmeno do 4. pádu', 'Zájmena', () => { const [a, b] = one([['ich', 'mich'], ['du', 'dich'], ['er', 'ihn'], ['wir', 'uns'], ['ihr', 'euch'], ['es', 'es']]); return { ui: 'choose', big: a, o: [b, ...mix(['mich', 'dich', 'ihn', 'uns', 'euch', 'es'].filter(x => x !== b)).slice(0, 3)], a: 0, ex: 'ich mich, du dich, er ihn, sie sie, es es, wir uns, ihr euch, sie sie.', hint: 'mich a dich se rýmují.' }; }),
    pool('Které zájmeno sedí?', [['Wo ist Tom? Siehst du ___?', ['ihn', 'er', 'sie', 'ihm'], 'Tom je er, 4. pád ihn.'], ['Wo ist der Stift? Ich suche ___.', ['ihn', 'es', 'er', 'sie'], 'der Stift, tedy ihn.'], ['Eva kommt morgen. Ich treffe ___ um acht.', ['sie', 'ihn', 'er', 'es'], 'Eva je sie a ve 4. pádě se nemění.'], ['Wir sind hier! Siehst du ___?', ['uns', 'wir', 'euch', 'ihn'], 'wir, 4. pád uns.'], ['Das Buch ist gut. Ich lese ___ gern.', ['es', 'ihn', 'sie', 'er'], 'das Buch, tedy es.']]),
    pool('Která spojka?', [['Das Büro ist hell, ___ zu klein.', ['aber', 'und', 'denn', 'oder'], 'Světlá, ale moc malá.'], ['Ich komme nicht, ___ ich habe keine Zeit.', ['denn', 'aber', 'oder', 'und'], 'Druhá část vysvětluje proč.'], ['Trinkst du Kaffee ___ Tee?', ['oder', 'denn', 'aber', 'wann'], 'Vybíráš z možností.'], ['Ich heiße Tom ___ ich bin Student.', ['und', 'oder', 'denn', 'aber'], 'Prostě připojuješ další informaci.']]),
    order('Nemůžu, protože mám termín.', 'Ich kann nicht , denn ich habe einen Termin .', 'Po denn je běžný slovosled: ich habe.'),
    st('Spáruj zájmena', { ui: 'pairs', kind: 'Párování', p: [['mich', 'mě'], ['dich', 'tebe'], ['ihn', 'jeho'], ['uns', 'nás'], ['euch', 'vás (tykání)']], ex: 'Tahle pětice je jediné, co se mění.', hint: 'uns = nás, podobně jako anglické us.' }),
    gaps('Doplň zprávu', ['Hi Eva, hast du morgen Zeit? Ich besuche {dich|du|mich} gern.', 'Am Vormittag arbeite ich, {aber|oder|denn} am Abend habe ich frei.', 'Peter kommt auch. Kennst du {ihn|er|es}?', '{Und|Denn|Aber} wo wohnst du jetzt?'], 'dich = tebe, ihn = jeho.', 'Peter je muž.'),
    say([['Rozumíš mi?', 'Verstehst du mich?'], ['Znám ho.', 'Ich kenne ihn.'], ['Navštívím tě v sobotu.', 'Ich besuche dich am Samstag.']])
  ] },
  { id: 'de48', name: 'Rozhovor: domluv si schůzku', intro: [
    { h: 'Fráze na domluvu', p: '**Geht es am Montag um zehn?** Jde to v pondělí v deset? **Ja, das passt.** Ano, to se hodí. **Nein, das geht leider nicht.** Ne, to bohužel nejde. **Um wie viel Uhr?** V kolik hodin?' },
    { h: 'Výmluva', p: 'Ich kann nicht, denn ich habe **einen Termin / Unterricht / keine Zeit**.' }
  ], items: [
    dialog('Schůzka v práci (vykání)', [
      { de: 'Guten Tag, Herr Novák. Wann haben Sie Zeit?', cz: 'Dobrý den, pane Nováku. Kdy máte čas?', o: ['Am Montag habe ich Zeit.', 'Im Montag habe ich Zeit.', 'Ich habe eine Uhr.'], t: 'Čas mám v pondělí.', why: 'Se dnem se pojí am.' },
      { de: 'Geht es um neun Uhr?', cz: 'Jde to v devět hodin?', o: ['Nein, das geht leider nicht. Geht es um elf?', 'Ja, ich gehe.', 'Nein, ich bin neun.'], t: 'Ne, to bohužel nejde. Jde to v jedenáct?', why: 'Potřebuješ říct, že se to nehodí, a navrhnout jiný čas.' },
      { de: 'Ja, um elf passt es gut.', cz: 'Ano, v jedenáct se to hodí.', o: ['Sehr gut. Bis Montag!', 'Leider bis Montag.', 'Guten Montag!'], t: 'Výborně. Do pondělí!', why: 'Potvrď a rozluč se.' },
      { de: 'Auf Wiedersehen, Herr Novák!', cz: 'Na shledanou, pane Nováku!', o: ['Auf Wiedersehen!', 'Herzlich willkommen!', 'Guten Morgen!'], t: 'Na shledanou!', why: 'Loučíte se.' }]),
    dialog('Kino s kamarádkou (tykání)', [
      { de: 'Hi! Gehen wir am Freitag ins Kino?', cz: 'Ahoj! Jdeme v pátek do kina?', o: ['Am Freitag kann ich nicht, denn ich arbeite.', 'Am Freitag ist mein Name.', 'Ja, das Kino ist grün.'], t: 'V pátek nemůžu, protože pracuji.', why: 'Řekni, jestli můžeš, nebo ne.' },
      { de: 'Schade. Hast du am Samstag Zeit?', cz: 'Škoda. Máš čas v sobotu?', o: ['Ja, am Samstag habe ich frei.', 'Ja, ich habe Samstag Uhr.', 'Nein, ich bin Samstag.'], t: 'Ano, v sobotu mám volno.', why: 'Mít volno = frei haben.' },
      { de: 'Super! Um wie viel Uhr?', cz: 'Super! V kolik hodin?', o: ['Um halb acht?', 'Am halb acht?', 'Acht Stunden.'], t: 'V půl osmé?', why: 'S hodinou se pojí um.' },
      { de: 'Das passt. Bis Samstag!', cz: 'To se hodí. Do soboty!', o: ['Tschüss, bis Samstag!', 'Bis gestern!', 'Danke, sehr geehrte Frau!'], t: 'Ahoj, do soboty!', why: 'Vidíte se až v sobotu.' }]),
    order('Máš v pátek čas?', 'Hast du am Freitag Zeit ?', 'Otázka ano/ne začíná slovesem.'),
    gaps('Doplň mail o termínu', ['Liebe Eva, {kannst|kann|können} du am 18. Oktober?', 'Ich habe {am|um|im} Nachmittag frei, {von|vom|um} 14 {bis|am|nach} 17 Uhr.', 'Am Vormittag geht es {nicht|kein|keine}.'], 'du kannst, am Nachmittag, von 14 bis 17 Uhr.', 'Část dne je s am, od – do je von – bis.'),
    say([['V kolik hodin můžeš?', 'Um wie viel Uhr kannst du?'], ['Hodí se to v úterý v deset?', 'Geht es am Dienstag um zehn?'], ['To se hodí.', 'Das passt.'], ['Do zítřka!', 'Bis morgen!']]),
    say([['Kdy máš narozeniny?', 'Wann hast du Geburtstag?'], ['Bohužel nemůžu, mám výuku.', 'Ich kann leider nicht, ich habe Unterricht.'], ['Večer jdu do kina.', 'Am Abend gehe ich ins Kino.']])
  ] }
] };

/* ---------- mluvení navíc ---------- */
const SP = { id: 'dm', name: 'Mluvení do života', desc: 'Krátké situace a otázky na tělo. Příští rok se ti budou hodit u mluvení.', lessons: [
  { id: 'dm1', name: 'V kavárně', intro: [
    { h: 'Objednáš si', p: '**Ich möchte einen Kaffee, bitte.** Chtěl bych kávu, prosím. **Ich nehme …** Dám si … **Zahlen, bitte!** Zaplatím! **Was kostet das?** Kolik to stojí?' },
    { h: 'Rod nápojů', p: 'der Kaffee, der Tee, das Wasser, die Cola, das Bier. Objednávka je 4. pád: **einen** Kaffee, **ein** Wasser, **eine** Cola.' }
  ], items: [
    dialog('Objednávka', [
      { de: 'Guten Tag! Was möchten Sie?', cz: 'Dobrý den! Co si dáte?', o: ['Ich möchte einen Kaffee, bitte.', 'Ich möchte ein Kaffee, bitte.', 'Ich bin ein Kaffee.'], t: 'Dám si kávu, prosím.', why: 'der Kaffee je ve 4. pádě einen Kaffee.' },
      { de: 'Mit Milch?', cz: 'S mlékem?', o: ['Ja, bitte.', 'Ja, um neun.', 'Nein, bitte Milch nicht gut.'], t: 'Ano, prosím.', why: 'Stačí krátká odpověď.' },
      { de: 'Noch etwas?', cz: 'Ještě něco?', o: ['Nein, das ist alles, danke.', 'Nein, ich heiße Tom.', 'Ja, auf Wiedersehen.'], t: 'Ne, to je všechno, děkuji.', why: 'Ptá se, jestli chceš ještě něco.' },
      { de: 'Das macht drei Euro fünfzig.', cz: 'Dělá to tři eura padesát.', o: ['Hier sind vier Euro. Danke!', 'Es ist halb vier.', 'Drei Tage, bitte.'], t: 'Tady jsou čtyři eura. Děkuji!', why: 'Platíš.' }]),
    pool('Einen, eine, nebo ein?', [['Ich möchte ___ Tee, bitte.', ['einen', 'ein', 'eine'], 'der Tee, einen Tee.'], ['Ich nehme ___ Cola.', ['eine', 'einen', 'ein'], 'die Cola, eine Cola.'], ['Ich möchte ___ Wasser, bitte.', ['ein', 'einen', 'eine'], 'das Wasser, ein Wasser.'], ['Wir nehmen ___ Bier.', ['ein', 'einen', 'eine'], 'das Bier, ein Bier. Ano, pivo je střední rod.']]),
    g('Kolik to stojí?', 'Ceny', () => { const e = R(2, 19), c = one([20, 30, 50, 80]); return { ui: 'choose', big: zahl(e) + ' Euro ' + zahl(c), o: [e + ',' + c + ' €', (e + 1) + ',' + c + ' €', e + ',' + (c + 10) + ' €', (e + 10) + ',' + c + ' €'], a: 0, ex: 'Centy se říkají až za slovem Euro.', hint: 'Číslo před Euro jsou celá eura.' }; }),
    order('Chtěla bych zaplatit.', 'Ich möchte zahlen , bitte .', 'möchte + infinitiv na konci.'),
    say([['Dám si kávu, prosím.', 'Ich möchte einen Kaffee, bitte.'], ['Zaplatím!', 'Zahlen, bitte!'], ['Kolik to stojí?', 'Was kostet das?']]),
    say([['Ještě něco? – Ne, děkuji.', 'Noch etwas? – Nein, danke.'], ['Vodu, prosím.', 'Ein Wasser, bitte.'], ['Čaj s mlékem, prosím.', 'Einen Tee mit Milch, bitte.']])
  ] },
  { id: 'dm2', name: 'Když nerozumíš', intro: [
    { h: 'Záchranné věty', p: '**Wie bitte?** Prosím? **Noch einmal, bitte.** Ještě jednou, prosím. **Bitte langsam.** Pomalu, prosím. **Wie heißt das auf Deutsch?** Jak se to řekne německy? **Ich spreche nur ein bisschen Deutsch.** Mluvím jen trochu německy.' }
  ], items: [
    dialog('Telefon z Německa', [
      { de: 'Firma Klein, Berger, guten Tag!', cz: 'Firma Klein, Bergerová, dobrý den!', o: ['Guten Tag, hier ist Novák.', 'Ich bin hier Telefon.', 'Tschüss, Frau Berger!'], t: 'Dobrý den, tady Novák.', why: 'Do telefonu se představíš hier ist …' },
      { de: 'Möchten Sie Herrn Klein oder Frau Klein sprechen?', cz: 'Chcete mluvit s panem Kleinem, nebo paní Kleinovou?', o: ['Wie bitte? Bitte langsam.', 'Ja, sehr gut.', 'Ich möchte Klein.'], t: 'Prosím? Pomalu, prosím.', why: 'Byla to otázka „nebo“. Když nerozumíš, řekni si o zopakování.' },
      { de: 'Entschuldigung. Herr Klein oder Frau Klein?', cz: 'Promiňte. Pan Klein, nebo paní Kleinová?', o: ['Frau Klein, bitte.', 'Ja, bitte.', 'Oder, bitte.'], t: 'Paní Kleinovou, prosím.', why: 'Na otázku s oder se neodpovídá ja.' },
      { de: 'Einen Moment, bitte.', cz: 'Moment, prosím.', o: ['Vielen Dank!', 'Einen Kaffee, bitte.', 'Auf Wiedersehen!'], t: 'Mnohokrát děkuji!', why: 'Přepojují tě, ještě neskládej.' }]),
    st('Spáruj záchranné věty', { ui: 'pairs', kind: 'Párování', p: [['Wie bitte?', 'Prosím? Cože?'], ['Noch einmal, bitte.', 'Ještě jednou, prosím.'], ['Bitte langsam.', 'Pomalu, prosím.'], ['Ich verstehe nicht.', 'Nerozumím.'], ['Entschuldigung!', 'Promiňte!']], ex: 'S těmihle pěti větami přežiješ každý rozhovor.', hint: 'langsam = pomalu, noch = ještě.' }),
    order('Jak se to řekne německy?', 'Wie heißt das auf Deutsch ?', 'Doslova: jak se to jmenuje v němčině.'),
    order('Mluvím jen trochu německy.', 'Ich spreche nur ein bisschen Deutsch .', 'nur = jen, ein bisschen = trochu.'),
    say([['Prosím? Ještě jednou, prosím.', 'Wie bitte? Noch einmal, bitte.'], ['Mluvím jen trochu německy.', 'Ich spreche nur ein bisschen Deutsch.'], ['Mluvíte anglicky?', 'Sprechen Sie Englisch?']]),
    say([['Pomalu, prosím.', 'Bitte langsam.'], ['Jak se to řekne německy?', 'Wie heißt das auf Deutsch?'], ['Promiňte, nerozumím.', 'Entschuldigung, ich verstehe nicht.']])
  ] },
  { id: 'dm3', name: 'Otázky na tělo', intro: [
    { h: 'Jak na to', p: 'Dostaneš německou otázku. **Odpověz nahlas celou větou o sobě**, pak si ukaž příklad odpovědi a ohodnoť se. Takhle ústní zkoušení často začíná.' }
  ], items: [
    ['Kdo jsi', [['Wie heißen Sie?', 'Ich heiße Tomáš Novák.'], ['Woher kommen Sie?', 'Ich komme aus Tschechien, aus Prag.'], ['Wo wohnen Sie?', 'Ich wohne in Liberec.']]],
    ['Práce a studium', [['Was sind Sie von Beruf?', 'Ich bin Techniker.'], ['Wo arbeiten Sie?', 'Ich arbeite bei Škoda in Mladá Boleslav.'], ['Was studieren Sie?', 'Ich studiere Informatik an der Universität in Prag.']]],
    ['Jazyky a kontakt', [['Welche Sprachen sprechen Sie?', 'Ich spreche Tschechisch, Englisch und ein bisschen Deutsch.'], ['Wie ist Ihre E-Mail-Adresse?', 'Meine E-Mail-Adresse ist novak at post Punkt cz.'], ['Wie ist Ihre Handynummer?', 'Meine Handynummer ist sieben, acht, neun …']]],
    ['Tvůj stůl', [['Was ist auf dem Tisch?', 'Auf dem Tisch sind ein Computer, eine Maus und eine Lampe.'], ['Welche Farbe hat das Notebook?', 'Das Notebook ist schwarz.'], ['Haben Sie einen Drucker?', 'Nein, ich habe keinen Drucker.']]],
    ['Čas a termíny', [['Wann haben Sie Geburtstag?', 'Ich habe am dritten Mai Geburtstag.'], ['Wann haben Sie Unterricht?', 'Ich habe am Samstag von acht bis vierzehn Uhr Unterricht.'], ['Was machen Sie am Wochenende?', 'Am Wochenende lerne ich und ich gehe ins Kino.']]],
    ['Dnešek', [['Der Wievielte ist heute?', 'Heute ist der dreißigste Dezember.'], ['Wie spät ist es?', 'Es ist halb neun.'], ['Wie geht es Ihnen?', 'Danke, es geht mir gut. Und Ihnen?']]]
  ].map(([n, l]) => g('Odpověz nahlas: ' + n, 'Mluvení', () => { const [q, a] = one(l); return { ui: 'say', cz: q, de: a, ex: 'Je to jen příklad, tvoje odpověď může být jiná. Důležité je sloveso na druhém místě.', hint: 'Můžeš začít: ' + a.split(' ').slice(0, 2).join(' ') + ' …' }; })) }
] };

/* ---------- sranda kvízy ---------- */
const FF = [['das Gift', 'jed', ['dárek', 'darování'], 'Dárek je das Geschenk. Anglické gift v Německu nerozdávej.'], ['bekommen', 'dostat', ['stát se', 'přicházet'], 'Ich bekomme ein Steak znamená, že steak dostaneš, ne že se jím staneš.'], ['wer', 'kdo', ['kde', 'kam'], 'Anglické where je německy wo, wer je who. Krásně naopak.'], ['also', 'tedy, takže', ['také', 'vždycky'], 'Také je auch.'], ['der Chef', 'šéf', ['šéfkuchař', 'kuchař'], 'Kuchař je der Koch.'], ['das Handy', 'mobil', ['šikovný člověk', 'rukojeť'], 'Vypadá anglicky, ale angličtina to v tomhle významu nezná.'], ['fast', 'skoro', ['rychle', 'pevně'], 'Rychle je schnell.'], ['der Rat', 'rada', ['krysa', 'rád'], 'Krysa je die Ratte.'], ['die Wand', 'zeď', ['vanda', 'hůlka'], 'Hůlka je anglicky wand, německy der Stab.'], ['hell', 'světlý', ['peklo', 'tmavý'], 'Peklo je die Hölle.'], ['der Igel', 'ježek', ['orel', 'jehla'], 'Orel je der Adler, jehla die Nadel.'], ['das Kraut', 'zelí, bylina', ['kravata', 'kůra'], 'Sauerkraut je kysané zelí.']];
const MW = [['rukavice', 'boty na ruce', 'Hand', 'schuh', 'der'], ['lednička', 'chladicí skříň', 'Kühl', 'schrank', 'der'], ['vysavač', 'prachosavač', 'Staub', 'sauger', 'der'], ['želva', 'žába se štítem', 'Schild', 'kröte', 'die'], ['lenochod', 'líné zvíře', 'Faul', 'tier', 'das'], ['žárovka', 'žhnoucí hruška', 'Glüh', 'birne', 'die'], ['netopýr', 'poletující myš', 'Fleder', 'maus', 'die'], ['nemocnice', 'dům nemocných', 'Kranken', 'haus', 'das'], ['letadlo', 'létací věc', 'Flug', 'zeug', 'das'], ['zapalovač', 'ohňová věc', 'Feuer', 'zeug', 'das'], ['kapesník', 'kapesní šátek', 'Taschen', 'tuch', 'das'], ['mýval', 'prací medvěd', 'Wasch', 'bär', 'der']];
const CZ = [['der Kübel', 'kýbl'], ['die Flasche', 'flaška'], ['fort', 'furt'], ['putzen', 'pucovat'], ['der Knödel', 'knedlík'], ['das Gesicht', 'ksicht'], ['die Schraube', 'šroub'], ['die Schublade', 'šuplík'], ['der Teller', 'talíř'], ['der Zucker', 'cukr'], ['die Tasche', 'taška'], ['der Schlauch', 'šlauch'], ['der Bahnhof', 'banhof (nádraží)'], ['der Speck', 'špek'], ['das Werkzeug', 'verkcajk (nářadí)']];
const FUN = { id: 'dq', name: 'Sranda kvízy', desc: 'Oddechovka: falešní přátelé, bláznivé složeniny a čeština, která je vlastně německá.', lessons: [
  { id: 'dq1', name: 'Falešní přátelé', intro: [{ h: 'Slova, která lžou', p: 'Vypadají jako česká nebo anglická, ale znamenají něco jiného. Tipni si, pak si přečti proč.' }], items: [0, 1, 2, 3, 4, 5].map(k => g(['Co to doopravdy znamená?', 'Nenech se nachytat', 'Další falešný kamarád', 'Tohle svádí k chybě', 'A co tohle?', 'Poslední past'][k], 'Falešní přátelé', () => { const [de, cz, bad, ex] = one([FF[2 * k], FF[2 * k + 1]]); return { ui: 'choose', big: de, o: [cz, ...bad], a: 0, ex: de + ' = ' + cz + '. ' + ex, hint: 'První, co tě napadne, je asi špatně.' }; })) },
  { id: 'dq2', name: 'Bláznivé složeniny', intro: [{ h: 'Němci lepí slova k sobě', p: 'Rukavice jsou „boty na ruce“, lednička „chladicí skříň“. Poskládej slovo z dílků a hádej, co znamená. Rod má složenina po posledním slově.' }], items: [
    ...[0, 1, 2, 3].map(k => g('Poskládej slovo ' + (k + 1), 'Složeniny', () => { const [cz, lit, a, b, r] = one(MW.slice(3 * k, 3 * k + 3)), x = one(MW.filter(y => y[3] !== b)); return { q: cz + ', doslova „' + lit + '“', ui: 'order', glue: '', s: [a, b], extra: [x[3]], ex: r + ' ' + a + b + ' = ' + cz + '.', hint: 'Začíná na ' + a.slice(0, 2) + '.' }; })),
    ...[0, 1, 2].map(k => g(['Co je to za slovo?', 'A tohle?', 'Ještě jedno'][k], 'Složeniny', () => { const s = mix(MW.slice(4 * k, 4 * k + 4)); return { ui: 'choose', big: s[0][4] + ' ' + s[0][2] + s[0][3], o: s.map(x => x[0]), a: 0, ex: 'Doslova „' + s[0][1] + '“.', hint: 'Doslova „' + s[0][1] + '“.' }; }))
  ] },
  { id: 'dq3', name: 'Čeština, která je německá', intro: [{ h: 'Už umíš víc, než tušíš', p: 'Spousta hovorových českých slov přišla z němčiny. Tahle slova si už nemusíš pamatovat, stačí je poznat.' }], items: [
    ...[0, 1, 2].map(k => g(['Spáruj, co patří k sobě', 'Další pětice', 'A poslední pětice'][k], 'Párování', () => ({ ui: 'pairs', p: CZ.slice(5 * k, 5 * k + 5), ex: 'Vidíš, půlku už jsi uměl z domova.', hint: 'Přečti si německé slovo nahlas.' }))),
    ...[0, 1, 2].map(k => g(['Z čeho vzniklo?', 'A odkud je tohle?', 'Poslední rodokmen'][k], 'Rodokmen slova', () => { const s = mix(CZ.slice(5 * k, 5 * k + 5)).slice(0, 4); return { ui: 'choose', big: s[0][1], lang: 'cs', o: s.map(x => x[0]), a: 0, ex: s[0][1] + ' je z německého ' + s[0][0] + '.', hint: 'Řekni si možnosti nahlas.' }; }))
  ] }
] };

/* ---------- zápočet nanečisto: 30 otázek A–D, stačí 20 správně ---------- */
const X = [
  [['Ihr ___ in Berlin.', ['wohnt', 'wohnen', 'wohnst', 'wohne'], 'ihr má -t.'], ['Du ___ in Wien.', ['wohnst', 'wohnt', 'wohnen', 'wohne'], 'du má -st.']],
  [['Wie ___ Ihnen? – Gut, danke.', ['geht es', 'geht', 'gehen', 'sind'], 'Wie geht es Ihnen?'], ['Wie ___ dir? – Sehr gut!', ['geht es', 'geht', 'bist', 'heißt'], 'Wie geht es dir?']],
  [['Am Freitag ___ ich keine Zeit.', ['habe', 'bin', 'hat', 'haben'], 'Zeit haben, ich habe.'], ['Am Dienstag ___ ihr keine Zeit.', ['habt', 'seid', 'haben', 'hat'], 'Zeit haben, ihr habt.']],
  [['Frau Berger, ___ aus Österreich?', ['sind Sie', 'bist du', 'seid ihr', 'ist sie'], 'Paní Bergerové vykáš.'], ['Eva und Jan, ___ aus Brno?', ['seid ihr', 'bist du', 'sind Sie', 'ist er'], 'Dvěma lidem křestním jménem: ihr.']],
  [['Wir kommen heute ___.', ['nicht', 'kein', 'keine', 'nichts'], 'Neguješ sloveso.'], ['Die Tür ist ___ neu.', ['nicht', 'keine', 'kein', 'nein'], 'Přídavné jméno neguje nicht.']],
  [['Peter arbeitet ___ Bosch.', ['bei', 'in', 'an', 'nach'], 'U firmy = bei.'], ['Frau Kraus arbeitet ___ Volkswagen.', ['bei', 'an', 'aus', 'nach'], 'U firmy = bei.']],
  [['Heute ist der ___ Mai.', ['dritte', 'drei', 'dritter', 'dreite'], 'Nepravidelná: der dritte.'], ['Heute ist der ___ August.', ['siebte', 'sieben', 'siebter', 'siebenste'], 'der siebte.']],
  [['Mein Kollege ___ Karl.', ['heißt', 'heiße', 'heißen', 'heiß'], 'er heißt.'], ['Wie ___ Sie?', ['heißen', 'heißt', 'heiße', 'heiß'], 'Sie heißen.']],
  [['Wir ___ einen neuen Drucker.', ['brauchen', 'braucht', 'brauche', 'brauchst'], 'wir má -en.'], ['Er ___ ein neues Notebook.', ['braucht', 'brauchen', 'brauche', 'brauchst'], 'er má -t.']],
  [['Die Studenten ___ ein Buch.', ['lesen', 'liest', 'lese', 'arbeiten'], 'Množné číslo: lesen.'], ['Anna ___ ein Buch.', ['liest', 'lesen', 'lese', 'lest'], 'lesen mění e na ie: sie liest.']],
  [['Der Kurs ist ___ vormittags.', ['–', 'am', 'im', 'um'], 'Slova na -s jsou bez předložky.'], ['Wir arbeiten ___ abends.', ['–', 'am', 'im', 'um'], 'abends je bez předložky.']],
  [['Entschuldigung, wie ___ ist es?', ['spät', 'Uhr', 'Zeit', 'Stunde'], 'Wie spät ist es?'], ['Das Meeting ist um zehn ___.', ['Uhr', 'Stunde', 'Zeit', 'spät'], 'um zehn Uhr.']],
  [['___ Wochenende lerne ich.', ['Am', 'Im', 'Um', 'In'], 'am Wochenende.'], ['___ Winter fahren wir nach Tirol.', ['Im', 'Am', 'Um', 'An'], 'Roční období: im.']],
  [['Sie hat ___ Computer.', ['keinen', 'kein', 'keine', 'nicht'], 'der Computer, 4. pád keinen.'], ['Ich habe ___ Lampe.', ['keine', 'kein', 'keinen', 'nicht'], 'die Lampe, keine.']],
  [['Sie organisiert ___ Seminar.', ['das', 'der', 'den', 'die'], 'das Seminar se nemění.'], ['Wir organisieren ___ Konferenz.', ['die', 'der', 'den', 'das'], 'die Konferenz se nemění.']],
  [['___ Drucker ist kaputt.', ['Der', 'Die', 'Das', 'Den'], 'der Drucker, 1. pád.'], ['___ Tastatur ist neu.', ['Die', 'Der', 'Das', 'Den'], 'die Tastatur.']],
  [['Wo wohnen ___?', ['Jana und Tom', 'Jana', 'ihr', 'er'], 'wohnen je množné číslo.'], ['Was macht ___?', ['Tom', 'Jana und Tom', 'du', 'Sie'], 'macht je er nebo ihr.']],
  [['Ich brauche ___ Papier.', ['–', 'eine', 'einen', 'der'], 'Materiál je bez členu.'], ['Wir haben heute ___ Unterricht.', ['–', 'ein', 'eine', 'das'], 'Unterricht haben je bez členu.']],
  [['Das Seminar ist ___ 8 bis 10 Uhr.', ['von', 'vom', 'um', 'am'], 'von – bis.'], ['Ich habe ___ 1. bis 15. Juli Urlaub.', ['vom', 'von', 'um', 'im'], 'S datem vom – bis.']],
  [['Mein Bruder ist ___ Lehrer.', ['–', 'der', 'einen', 'eine'], 'Povolání bez členu.'], ['Bist du ___ Studentin?', ['–', 'die', 'einen', 'ein'], 'Studium a povolání bez členu.']],
  [['Am Montag ___ du im Büro.', ['arbeitest', 'arbeite', 'arbeitet', 'arbeitst'], 'du arbeitest.'], ['Heute ___ er zu Hause.', ['arbeitet', 'arbeite', 'arbeitest', 'arbeiten'], 'er arbeitet.']],
  [['Wo ist Peter? Siehst du ___?', ['ihn', 'er', 'sie', 'ihm'], 'er, 4. pád ihn.'], ['Eva ist hier. Hörst du ___?', ['sie', 'ihn', 'er', 'ihr'], 'sie se nemění.']],
  [['Jan und Eva ___ morgen.', ['kommen', 'kommt', 'komme', 'kommst'], 'Jsou dva.'], ['Meine Kollegen ___ in Prag.', ['leben', 'lebt', 'lebe', 'lebst'], 'Množné číslo.']],
  [['Das Büro ist klein, ___ schön.', ['aber', 'denn', 'oder', 'wo'], 'Malá, ale hezká.'], ['Ich lerne, ___ ich habe morgen einen Test.', ['denn', 'oder', 'aber', 'wo'], 'Vysvětluješ proč.']],
  [['Wie viele Personen ___ im Büro?', ['sind', 'ist', 'seid', 'bin'], 'Množné číslo: sind.'], ['Wer ___ das?', ['ist', 'sind', 'bist', 'seid'], 'Wer ist das?']],
  [['Ich lese ___ E-Mail.', ['eine', 'ein', 'einen', 'einem'], 'die E-Mail, eine.'], ['Ich suche ___ Kugelschreiber.', ['einen', 'ein', 'eine', 'einem'], 'der Kugelschreiber, einen.']],
  [['Das ist ___ Lehrbuch.', ['kein', 'keine', 'keinen', 'nicht'], 'das Lehrbuch, kein.'], ['Das ist ___ Visitenkarte.', ['keine', 'kein', 'keinen', 'nicht'], 'die Visitenkarte, keine.']],
  [['___ Adresse ist Hauptstraße 5.', ['Die', 'Der', 'Mein', 'Das'], 'die Adresse. S mein by bylo meine.'], ['___ Name ist Klein.', ['Mein', 'Meine', 'Die', 'Das'], 'der Name, mein Name.']],
  [['Frau Weber kommt ___ Hamburg.', ['aus', 'in', 'im', 'bei'], 'Původ: aus.'], ['Herr Kurz wohnt ___ Leipzig.', ['in', 'aus', 'im', 'bei'], 'Bydlet v městě: in.']],
  [['Im Zimmer ist ___ Schrank.', ['ein', 'einen', 'eine', 'den'], '1. pád: ein Schrank.'], ['Auf dem Tisch ist ___ Maus.', ['eine', 'ein', 'einen', 'den'], 'die Maus, eine.']]
];
const EXAM_INTRO = [
  { h: 'Jak vypadá zápočtový test', p: 'Podle cvičného testu v Moodlu (zimní semestr 2026/27): **30 otázek** s možnostmi A až D, ke splnění stačí **20 správně**. Ptá se na lekce 1 až 4.' },
  { h: 'Co se v něm opakuje', p: 'Koncovky sloves, haben a sein, členy v 1. a 4. pádě, slova bez členu, kein a nicht, am – um – im, von – bis, zájmena ve 4. pádě a spojky.' },
  { h: 'Dvě verze', p: 'S kontrolou uvidíš vysvětlení hned po každé otázce. Na čas máš 30 minut, limit skutečného testu Moodle neuvádí.' }
];
const EX = { id: 'dt', name: 'Zápočet', desc: '30 otázek A až D jako v Moodlu, projdeš od 20 správných.', lessons: [
  { id: 'dt1', name: 'Zápočet nanečisto', test: { min: 30, pass: 65 }, intro: EXAM_INTRO, items: X.map((v, i) => ({ ...pool('Otázka ' + (i + 1), v), pts: 1 })) }
] };

export const DE_SECTIONS = [L1, L2, L3, L4, SP, FUN, EX];
export const DE_CHEAT = [
  ['Slovesa', [['Koncovky', 'ich -e, du -st, er -t, wir -en, ihr -t, sie -en'], ['sein', 'bin, bist, ist, sind, seid, sind'], ['haben', 'habe, hast, hat, haben, habt, haben'], ['Kmen na t nebo d', 'du arbeitest, er arbeitet, ihr arbeitet'], ['Změna samohlásky', 'du sprichst, er spricht; du liest, er liest'], ['wissen', 'ich weiß, du weißt, er weiß']]],
  ['Slovosled', [['Oznamovací věta', 'sloveso druhé: Heute arbeite ich.'], ['Otázka s wie, wo, wann', 'sloveso hned po tázacím slově'], ['Otázka ano/ne', 'sloveso první'], ['Po und, aber, oder, denn', 'běžný slovosled'], ['Po möchte, kann', 'druhé sloveso na konec']]],
  ['Členy', [['1. pád', 'der, die, das, množné die'], ['4. pád', 'den, die, das, množné die'], ['Neurčitý, 1. pád', 'ein, eine, ein, množné nic'], ['Neurčitý, 4. pád', 'einen, eine, ein, množné nic'], ['Bez členu', 'povolání, materiál, Zeit, Unterricht, většina zemí'], ['Vždy die', '-ung, -heit, -keit, -tät, -ion, -in'], ['Složenina', 'rod posledního slova']]],
  ['Zápor a zájmena', [['kein', 'před podstatným jménem místo ein nebo ničeho'], ['nicht', 'všechno ostatní'], ['4. pád zájmen', 'mich, dich, ihn, sie, es, uns, euch, sie'], ['Můj, tvůj, jeho, její, váš', 'mein, dein, sein, ihr, Ihr']]],
  ['Čas', [['am', 'den, část dne, datum'], ['um', 'hodina'], ['im', 'měsíc, roční období'], ['von – bis', 'hodiny, dny, měsíce'], ['vom – bis', 'datum'], ['V noci', 'in der Nacht'], ['Bez předložky', 'morgens, abends, rok'], ['halb zehn', '9.30'], ['Řadové', 'do 19 -te, od 20 -ste; erste, dritte, siebte, achte'], ['Dnes je / kdy', 'der erste Mai / am ersten Mai']]],
  ['Předložky místa', [['aus', 'původ: aus Prag'], ['in', 'město: in Prag'], ['bei', 'firma: bei Siemens']]]
];
