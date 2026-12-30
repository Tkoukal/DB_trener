/* Matika, čtvrtá část: tabulky a matice vypsané ze slovního zadání. Příběhy i čísla jsou vymyšlené.
   tap: čísla v textu jdou naklikat do tabulky, { mir: n } opakuje políčko n (souměrná tabulka). */
import { R, one, until, uniq, m, h, inp, sel, g, shuffled, transport, num } from './mathgen.js';
import { fr, ap, neighbour, tourLen } from './math.js';
import { dist, far, uniqNear } from './matika3.js';

const FT = 'Vypiš tabulku ze zadání';
const fill = (q, text, rows, hint, ex, more = {}) => g(FT, q, rows, hint, ex, { text, tap: true, ...more });
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1];
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- vzdálenosti a okruh ---------- */
const PLACES = [['Pekárna', 'Škola', 'Nemocnice', 'Hotel', 'Úřad'], ['Sklad', 'Lékárna', 'Kavárna', 'Knihovna', 'Bazén'], ['Depo', 'Mlýn', 'Zámek', 'Pivovar', 'Přehrada']];
function okruh(n) {
  const D = until(() => dist(n), D => far(D) && uniqNear(D, 0)), N = one(PLACES).slice(0, n), t = neighbour(D, 0), pairs = [];
  let k = 0; const at = {};
  const rows = N.map((x, i) => [h(x)].concat(N.map((_, j) => { if (i === j) return { v: '–' }; if (i < j) { at[i + ',' + j] = k++; pairs.push([i, j]); return inp(D[i][j]); } return { mir: at[j + ',' + i] }; })));
  const said = shuffled(pairs).map(([i, j]) => { const [a, b] = Math.random() < .5 ? [i, j] : [j, i]; return N[a] + ' – ' + N[b] + ' ' + D[i][j] + ' km'; });
  return fill('Přepiš vzdálenosti do matice a najdi okruh nejbližším sousedem z místa ' + N[0] + '.', 'Rozvoz objíždí tahle místa: ' + list(N) + '. Vzdálenosti: ' + said.join(', ') + '. Auto vyjíždí z místa ' + N[0] + ' a zase se tam vrací.', [[h('')].concat(N.map(h)), ...rows],
    'Stačí vyplnit půlku nad úhlopříčkou, druhá se doplní sama. Z místa ' + N[0] + ' jeď na ' + N[t[1]] + '.', t.map(i => N[i]).join(' → ') + ': ' + t.slice(1).map((j, i) => D[t[i]][j]).join(' + ') + ' = ' + tourLen(D, t) + ' km.', { rows2: [[h('délka okruhu ='), inp(tourLen(D, t))]], label2: 'A teď okruh' });
}

/* ---------- doprava ---------- */
const HAUL = [['Pila', ['Horní Ves', 'Lomnice', 'Podhájí'], 'dřevo', 'm³'], ['Mlékárna', ['Louky', 'Brod', 'Stráň'], 'mléko', 'hl'], ['Pískovna', ['Jih', 'Sever', 'Západ'], 'písek', 't']];
function doprava() {
  const [who, names, , unit] = one(HAUL), T = transport(2, 3), F = [who + ' A', who + ' B'];
  const text = F.map((f, i) => f + ' má k odvozu ' + T.a[i] + ' ' + unit + '.').join(' ') + ' Odběratelé chtějí: ' + shuffled([0, 1, 2]).map(j => names[j] + ' ' + T.b[j] + ' ' + unit).join(', ') + '. ' +
    F.map((f, i) => 'Odvoz 1 ' + unit + ' z místa ' + f + ' stojí ' + list(shuffled([0, 1, 2]).map(j => T.c[i][j] + ' Kč do místa ' + names[j])) + '.').join(' ');
  return fill('Sestav dopravní tabulku: sazby, kapacity a požadavky.', text, [[h('')].concat(names.map(h), h('kapacita')), ...F.map((f, i) => [h(f)].concat(T.c[i].map(inp), inp(T.a[i]))), [h('požadavek')].concat(T.b.map(inp), { v: '' })],
    'Dodavatelé jsou řádky, odběratelé sloupce. Pozor, místa jdou v textu v jiném pořadí než v tabulce.', 'Kapacity i požadavky dají dohromady ' + T.a.reduce((x, y) => x + y, 0) + ' ' + unit + ', úloha je vyvážená.');
}

/* ---------- soustava rovnic ---------- */
const SHOP = [['Do zoo', ['dospělý', 'dětský', 'seniorský']], ['Do papírnictví', ['sešit', 'pero', 'pravítko']]];
function soustava() {
  const [where, cols] = one(SHOP), price = [R(3, 9) * 10, R(2, 8) * 10, R(1, 6) * 10], who = ['První', 'Druhá', 'Třetí'];
  const A = until(() => [0, 1, 2].map(() => [R(0, 4), R(0, 4), R(0, 4)]), A => A.flat().filter(x => !x).length === 2 && A.every(r => r.filter(Boolean).length > 1) && Math.abs(A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])) > 0);
  const b = A.map(r => r.reduce((s, x, j) => s + x * price[j], 0));
  const text = where + ' přišly tři skupiny. ' + A.map((r, i) => who[i] + ' skupina: ' + shuffled([0, 1, 2]).filter(j => r[j]).map(j => cols[j] + ' ' + r[j] + '×').join(', ') + ', dohromady ' + b[i] + ' Kč.').join(' ') + ' Kolik stojí jeden kus od každého?';
  return fill('Sestav rozšířenou matici soustavy pro neznámé ceny.', text, [cols.map(h).concat(h('b')), ...A.map((r, i) => r.map(inp).concat(inp(b[i])))],
    'Každá skupina je jedna rovnice, tedy jeden řádek. Co si nekoupila, má v tabulce 0.', 'Po eliminaci by vyšly ceny ' + cols.map((c, j) => c + ' ' + price[j] + ' Kč').join(', ') + '.', { mat: true, bar: 3 });
}

/* ---------- spotřeba krát objednávka ---------- */
function spotreba() {
  const [names, mats, unit] = one([[['police', 'stolička', 'bedýnka'], ['prkna', 'šrouby'], 'ks'], [['svíčka', 'mýdlo', 'šampon'], ['olej', 'vosk'], 'dkg']]);
  const A = names.map(() => mats.map(() => R(2, 9))), x = names.map(() => R(2, 12)), need = mats.map((_, j) => A.reduce((s, r, i) => s + r[j] * x[i], 0));
  const text = names.map((n, i) => 'Na 1 kus (' + n + ') padne ' + shuffled(mats.map((_, j) => j)).map(j => mats[j] + ' ' + A[i][j] + ' ' + unit).join(' a ') + '.').join(' ') + ' Zákazník si objednal: ' + shuffled([0, 1, 2]).map(i => names[i] + ' ' + x[i] + '×').join(', ') + '.';
  return fill('Vypiš matici spotřeby a spočítej, kolik materiálu je potřeba celkem.', text, [[h('')].concat(mats.map(h), h('objednáno')), ...names.map((n, i) => [h(n)].concat(A[i].map(inp), inp(x[i])))],
    cap(mats[0]) + ': ' + A.map((r, i) => r[0] + ' · ' + x[i]).join(' + ') + '.', 'Je to součin matic: řádek objednávky krát matice spotřeby.', { rows2: mats.map((t, j) => [h(t + ' celkem ='), inp(need[j])]), label2: 'A teď celková spotřeba' });
}

/* ---------- výplatní matice ---------- */
function hra() {
  const [a, b, A1, B1] = one([['Bistro Lžička', 'Bistro Vidlička', ['akce na oběd', 'věrnostní karta'], ['leták', 'rozvoz', 'hudba']], ['Kino Orion', 'Kino Luna', ['levné pondělky', 'noční maraton'], ['popcorn zdarma', 'slevy pro studenty', 'nový sál']]]);
  const A = until(() => A1.map(() => B1.map(() => R(-8, 12))), A => A.flat().every(Boolean) && A.flat().some(x => x < 0) && A.flat().some(x => x > 0) && uniq(A.flat()));
  const said = shuffled(A.flatMap((r, i) => r.map((x, j) => A1[i] + ' proti „' + B1[j] + '“: ' + (x > 0 ? 'získá ' : 'přijde o ') + Math.abs(x))));
  return fill('Sestav výplatní matici pro hráče ' + a + '.', a + ' a ' + b + ' bojují o stejné zákazníky, co jeden získá, druhý ztratí. Výsledky pro ' + a + ' v desítkách zákazníků podle toho, co kdo zvolí: ' + said.join(', ') + '.', [[h('')].concat(B1.map(h)), ...A1.map((x, i) => [h(x)].concat(A[i].map(inp)))],
    'Řádky jsou strategie hráče ' + a + '. Když hráč o zákazníky přijde, patří do matice mínus.', 'Matice se píše z pohledu prvního hráče. Výplaty druhého jsou stejná čísla s opačným znaménkem.');
}

/* ---------- rozhodovací tabulka ---------- */
function stavy() {
  const [acts, st, intro] = one([[['zmrzlina', 'polévky', 'palačinky'], ['horko', 'zataženo', 'déšť'], 'Stánek na festivalu vybírá, co bude prodávat.'], [['lyže', 'kola', 'běžecké boty'], ['mnoho sněhu', 'málo sněhu', 'bez sněhu'], 'Půjčovna vybírá, do čeho investuje.']]);
  const p = one([[2, 5, 3], [3, 4, 3], [1, 6, 3], [4, 4, 2], [2, 3, 5]]), A = until(() => acts.map(() => st.map(() => R(-9, 30))), A => A.flat().every(Boolean) && A.some(r => r.some(x => x < 0)) && uniq(A.map(r => r.reduce((s, x, j) => s + x * p[j], 0))));
  const emv = A.map(r => r.reduce((s, x, j) => s + x * p[j], 0) / 10);
  const text = intro + ' Pravděpodobnosti: ' + st.map((s, j) => s + ' ' + p[j] * 10 + ' %').join(', ') + '. ' + acts.map((a, i) => cap(a) + ': ' + shuffled([0, 1, 2]).map(j => st[j] + ' ' + (A[i][j] < 0 ? 'ztráta ' : 'zisk ') + Math.abs(A[i][j])).join(', ') + '.').join(' ') + ' Vše v tisících Kč.';
  return fill('Sestav rozhodovací tabulku a spočítej očekávaný zisk (EMV).', text, [[h('')].concat(st.map(h)), [h('pravděpodobnost')].concat(p.map(x => inp(fr(x, 10)))), ...acts.map((a, i) => [h(a)].concat(A[i].map(inp)))],
    'Pravděpodobnost piš jako číslo od 0 do 1, tedy 30 % je 0,3. Ztráta je se znaménkem mínus.', 'Nejvyšší EMV má ' + acts[emv.indexOf(Math.max(...emv))] + '.', { rows2: acts.map((a, i) => [h('EMV ' + a + ' ='), inp(num(emv[i]))]), label2: 'A teď očekávané zisky' });
}

/* ---------- kriteriální tabulka ---------- */
function kriteria() {
  const V = one([['Byt Lipová', 'Byt Nábřežní', 'Byt Polní'], ['Notebook Alfa', 'Notebook Beta', 'Notebook Gama']]), flat = V[0].startsWith('Byt');
  const K = flat ? [['nájem', 'tis. Kč', 1], ['plocha', 'm²', 0], ['cesta do školy', 'min', 1]] : [['cena', 'tis. Kč', 1], ['výdrž', 'h', 0], ['váha', 'dkg', 1]];
  const A = V.map(() => flat ? [R(9, 19), R(28, 70), R(8, 50)] : [R(14, 35), R(5, 18), R(95, 240)]), pts = shuffled([5, 3, 2]), order = shuffled([0, 1, 2]);
  const text = V.map((v, i) => v + ': ' + order.map(k => K[k][0] + ' ' + A[i][k] + ' ' + K[k][1]).join(', ') + '.').join(' ') + ' Body důležitosti: ' + K.map((k, j) => k[0] + ' ' + pts[j]).join(', ') + '.';
  return fill('Sestav kriteriální tabulku, urči typ kritérií a váhy.', text, [[h('')].concat(K.map(k => h(k[0]))), ...V.map((v, i) => [h(v)].concat(A[i].map(inp))), [h('typ')].concat(K.map(k => sel(['MAX', 'MIN'], k[2]))), [h('váha')].concat(pts.map(x => inp(fr(x, 10))))],
    'Typ je MIN, když je lepší menší číslo. Váha = body ÷ součet bodů, tedy ÷ 10.', 'Součet vah musí být 1.');
}

/* ---------- Saaty ---------- */
const WORDS = { 3: 'slabě', 5: 'silně', 7: 'velmi silně', 9: 'absolutně' };
function saaty() {
  const K = one([['cena', 'kvalita', 'záruka'], ['poloha', 'nájem', 'hluk'], ['plat', 'náplň práce', 'dojíždění']]), pairs = [[0, 1], [0, 2], [1, 2]];
  const w = pairs.map(() => [one([3, 5, 7, 9]), Math.random() < .5]); if (w.every(x => x[1] === w[0][1])) w[1][1] = !w[1][1];
  const S = [0, 1, 2].map(i => [0, 1, 2].map(j => i === j ? 1 : null));
  pairs.forEach(([i, j], k) => { const [x, up] = w[k]; S[i][j] = up ? fr(x) : fr(1, x); S[j][i] = up ? fr(1, x) : fr(x); });
  const text = 'Porovnání kritérií: ' + pairs.map(([i, j], k) => { const [a, b] = w[k][1] ? [i, j] : [j, i]; return '„' + K[a] + '“ má ' + WORDS[w[k][0]] + ' větší význam než „' + K[b] + '“'; }).join('; ') + '.';
  return g(FT, 'Přepiš slovní porovnání do Saatyho matice.', [[h('')].concat(K.map(h)), ...S.map((r, i) => [h(K[i])].concat(r.map((x, j) => i === j ? { v: 1 } : inp(x))))], 'Slabě 3, silně 5, velmi silně 7, absolutně 9. Důležitější kritérium má číslo ve svém řádku, naproti je převrácená hodnota.', 'Naproti sobě jsou vždy převrácené hodnoty, třeba 5 a 1/5.', { text });
}

export const ZE_ZADANI = {
  okruh: m('Vzdálenosti ze zadání a okruh', () => okruh(4)), doprava: m('Dopravní tabulka ze zadání', doprava), hra: m('Výplatní matice ze zadání', hra),
  stavy: m('Rozhodovací tabulka ze zadání', stavy), kriteria: m('Kriteriální tabulka ze zadání', kriteria), saaty: m('Saatyho matice ze slov', saaty)
};
export const TABULKY = { id: 'mo4', name: 'Tabulky a matice ze zadání', intro: [
  { h: 'Nejdřív nadpisy, pak čísla', p: 'V testu dostaneš odstavec textu a tabulku si musíš udělat. Nejdřív si řekni, **co jsou řádky a co sloupce**. Čísla pak jen rozmístíš.' },
  { h: 'Co kam patří', p: 'Každá metoda má svoji tabulku:', code: 'doprava        dodavatelé × odběratelé, na kraji množství\nokruh          místo × místo, na úhlopříčce nic\nhra            moje strategie × strategie soupeře\nrozhodování    varianty × stavy, nahoře pravděpodobnosti\nkritéria       varianty × kritéria, dole typ a váha\nsoustava       rovnice × neznámé, za čarou pravá strana' },
  { h: 'Na čem se ztrácejí body', p: '**Ztráta** je záporné číslo. **Co v textu není**, je v matici 0. **Procenta** přepiš na desetinné číslo. A pozor na **pořadí**, v textu bývá jiné než v tabulce.' },
  { h: 'Jak se to kliká', p: 'Klepni na číslo v zadání a skočí do modrého políčka. Jiné políčko vybereš klepnutím do tabulky. Na sčítání je nahoře **Kalkulačka**.' }
], items: [m('Vzdálenosti čtyř míst', () => okruh(4)), m('Vzdálenosti pěti míst', () => okruh(5)), m('Dopravní tabulka', doprava), m('Soustava rovnic', soustava), m('Matice spotřeby', spotreba), m('Výplatní matice', hra), m('Rozhodovací tabulka', stavy), m('Kriteriální tabulka', kriteria), m('Saatyho matice', saaty)] };
