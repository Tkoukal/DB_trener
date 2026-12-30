/* Matika, třetí část: okružní problém, teorie her, rozhodování, vícekriteriální analýza, AHP, teorie
   k testu a zkouška nanečisto. Příběhy i čísla jsou vymyšlené. */
import { R, one, M, until, sub, mc, m, h, inp, sel, S, D, g, pickOne, num, cz, val, tab, shuffled, transport } from './mathgen.js';
import { show, fr, ap, div, key, tspState, tspPenalties, tspMoves, tspGo, tour, tourLen, neighbour, saddle, best, regret, dot, geoWeights, lambdaMax, simplex, values, objective, zc, isZero, regular } from './math.js';
import { distTable, neighbourSteps, tspSteps, mayerSteps, simplexTable } from './mathsteps.js';
import { lpGen, simplexItem, modiItem, greedy } from './matika2.js';

const FN = 'Doplň čísla', FO = 'Vyber správnou odpověď', RZ = 'Rozhodni';
const last = a => a[a.length - 1];
const w2 = x => ap(x, 2, 0.0061), w3 = x => ap(x, 3, 0.0061);
const letters = 'ABCDEFG'.split('');

/* ---------- okružní problém ---------- */
export const dist = n => { const P = Array.from({ length: n }, () => [R(0, 60), R(0, 60)]); return P.map(p => P.map(q => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1])))); };
export const far = D => D.every((r, i) => r.every((d, j) => i === j || d > 5));
export const uniqNear = (D, s) => { const t = [s]; while (t.length < D.length) { const i = last(t), f = D.map((_, j) => j).filter(j => !t.includes(j)).sort((a, b) => D[i][a] - D[i][b]); if (f.length > 1 && D[i][f[0]] === D[i][f[1]]) return false; t.push(f[0]); } return true; };
// délky všech okruhů, ke kterým může Vogelova metoda dojít (při shodě diferencí je cest víc)
export function vogelTours(D) {
  const out = new Set(), go = st => { if (!st.rows.length) return out.add(tourLen(D, tour(st.next))); if (out.size < 2) for (const k of tspMoves(st)) go(tspGo(st, ...k.split(',').map(Number))); };
  go(tspState(D)); return [...out];
}
const nearItem = n => { const D = until(() => dist(n), D => far(D) && uniqNear(D, 0)), t = neighbour(D, 0), N = letters.slice(0, n); return { ui: 'steps', kind: 'Projdi celou metodu', q: 'Vyjeď z A a najdi okruh metodou nejbližšího souseda.', m: neighbourSteps(D, N, 0), fin: [[h('délka okruhu ='), inp(tourLen(D, t))]], hint: 'V řádku místa, kde právě jsi, hledej nejkratší cestu na místo, kde jsi ještě nebyl.', ex: t.map(i => N[i]).join(' → ') + ': ' + t.slice(1).map((j, k) => D[t[k]][j]).join(' + ') + ' = ' + tourLen(D, t) + ' km.' }; };
const tspItem = n => { const D = until(() => dist(n), D => far(D) && vogelTours(D).length === 1), N = letters.slice(0, n); return { ui: 'steps', kind: 'Projdi celou metodu', q: 'Najdi okruh Vogelovou aproximační metodou.', m: tspSteps(D, N), fin: [[h('délka okruhu ='), inp(vogelTours(D)[0])]], hint: 'Největší diference, v jejím řádku nebo sloupci nejkratší cesta. Šedá pole nejdou použít.', ex: 'Vybrané cesty slož za sebe do jednoho okruhu a sečti jejich délky.' }; };
const mayer = (n, cap) => { const D = until(() => dist(n), D => far(D) && new Set(D.flatMap((r, i) => r.slice(i + 1))).size === n * (n - 1) / 2); return { ui: 'steps', kind: 'Projdi celou metodu', q: 'Rozděl místa do okruhů Mayerovou metodou. Jedno auto zvládne ' + cap + ' místa.', m: mayerSteps(D, ['Sklad', ...letters.slice(0, n - 1)], cap), fin: [[h('počet okruhů ='), inp(Math.ceil((n - 1) / cap))]], hint: 'Okruh začíná místem nejdál od skladu. Další je vždycky to, které je nejblíž některému už vybranému.', ex: 'Mayerova metoda jen rozdělí místa. Pořadí v každém okruhu pak najdeš třeba Vogelem.' }; };
export const OKRUH = {
  id: 'ok', name: 'Okružní problém', desc: 'Objet všechna místa a vrátit se. Nejbližší soused, Vogel pro okruhy a Mayerova metoda pro víc aut.', lessons: [
    { id: 'ok1', name: 'Nejbližší soused', intro: [
      { h: 'O co jde', p: 'Kurýr má objet všechna místa, každé **právě jednou**, a vrátit se tam, kde začal. Okruh má být co nejkratší. Říká se tomu taky problém obchodního cestujícího.' },
      { h: 'Metoda nejbližšího souseda', p: 'Začni v jednom místě a jeď vždycky tam, kam je to nejblíž a kde jsi ještě nebyl. Nakonec se vrať. **Zkus to z každého místa** a vezmi nejkratší okruh.' },
      { h: 'Přibližná metoda', p: 'Výsledek nemusí být nejkratší možný. Na konci často zbude dlouhá cesta domů. Přesné řešení větších úloh trvá dlouho, proto se používají přibližné metody.' }
    ], items: [
      mc('Kolikrát navštíví cestující v okružním problému každé místo?', ['Právě jednou', 'Aspoň jednou', 'Nejvýš dvakrát', 'Kolikrát chce'], 0, 'Neopakují se místa ani cesty mezi nimi. Do výchozího místa se jen vrátí.'),
      mc('Metoda nejbližšího souseda najde:', ['Přibližné řešení', 'Vždycky nejkratší okruh', 'Nejdelší okruh', 'Rozdělení míst do aut'], 0, 'Je rychlá, ale nejlepší výsledek nezaručí.'),
      m('Okruh ze čtyř míst', () => nearItem(4)), m('Okruh z pěti míst', () => nearItem(5)), m('Okruh ze šesti míst', () => nearItem(6)),
      m('Zkus všechny začátky', () => { const n = 4, D = until(() => dist(n), D => far(D) && D.every((_, s) => uniqNear(D, s))), l = D.map((_, s) => tourLen(D, neighbour(D, s))), N = letters.slice(0, n); return g('Projdi všechny začátky', 'Spočítej délku okruhu z každého místa a vyber nejkratší.', N.map((x, i) => [h('z ' + x), inp(l[i])]).concat([[h('nejkratší ='), inp(Math.min(...l))]]), 'Z A: ' + neighbour(D, 0).map(i => N[i]).join(' → ') + '.', 'Okruhy: ' + N.map((_, s) => neighbour(D, s).map(i => N[i]).join('') + ' ' + l[s]).join(', ') + '.', { svg: distTable(D, N) }); }),
      m('Délka okruhu', () => { const n = 5, D = until(() => dist(n), far), t = [0, ...shuffled([1, 2, 3, 4]), 0], N = letters.slice(0, n); return g(FN, 'Kolik kilometrů má okruh ' + t.map(i => N[i]).join(' → ') + '?', [[h('délka ='), inp(tourLen(D, t))]], 'Nezapomeň na cestu zpátky do A.', t.slice(1).map((j, k) => D[t[k]][j]).join(' + ') + ' = ' + tourLen(D, t) + '.', { svg: distTable(D, N) }); })
    ] },
    { id: 'ok2', name: 'Vogel pro okruh', intro: [
      { h: 'Stejná myšlenka jako u dopravy', p: 'Pro každý řádek a sloupec spočítej **diferenci**, rozdíl dvou nejkratších cest. Kde je největší, tam vyber nejkratší cestu.' },
      { h: 'Co po výběru škrtnout', p: 'Vybral jsi cestu **B → D**. Škrtni **řádek B** (z B už se jede), **sloupec D** (do D už se přijelo) a **zpáteční cestu D → B**.' },
      { h: 'Pozor na krátké okruhy', p: 'Když máš B → D a D → A, nesmíš vybrat A → B. Okruh by se zavřel dřív, než objedeš všechno. Takové cesty se zakazují až do posledního kroku.' }
    ], items: [
      mc('Vybral jsi cestu C → A. Co škrtneš?', ['Řádek C, sloupec A a cestu A → C', 'Řádek A a sloupec C', 'Jen cestu C → A', 'Řádek C a řádek A'], 0, 'Z C už odjezd je, do A už příjezd je a hned zpátky se jet nesmí.'),
      mc('Vybrané jsou A → B a B → C, míst je pět. Kterou cestu nesmíš použít?', ['C → A', 'C → D', 'D → A', 'E → A'], 0, 'Uzavřela by okruh A, B, C a zbylá dvě místa by zůstala stranou.'),
      m('Diference v matici vzdáleností', () => { const n = 4, D = until(() => dist(n), far), p = tspPenalties(tspState(D)), N = letters.slice(0, n); return g('Spočítej diference', 'Spočítej diference všech řádků.', N.map((x, i) => [h('řádek ' + x), inp(p.r[i])]), 'V každém řádku odečti nejkratší cestu od druhé nejkratší.', 'Matice je souměrná, takže sloupce mají na začátku stejné diference jako řádky.', { svg: distTable(D, N) }); }),
      m('Vogel ze čtyř míst', () => tspItem(4)), m('Vogel z pěti míst', () => tspItem(5)), m('Vogel ještě jednou', () => tspItem(5)),
      m('Která cesta je zakázaná', () => { const n = 5, D = until(() => dist(n), far), p = shuffled([0, 1, 2, 3, 4]); let st = tspGo(tspGo(tspState(D), p[0], p[1]), p[1], p[2]); const N = letters.slice(0, n), ns = (i, j) => N[p[i]] + ' → ' + N[p[j]]; return pickOne(FO, 'Už máš ' + ns(0, 1) + ' a ' + ns(1, 2) + '. Kterou cestu teď nesmíš vybrat, i když její řádek ani sloupec škrtnutý není?', [ns(2, 0), ns(2, 3), ns(3, 0), ns(3, 4)], 0, 'Která by okruh uzavřela moc brzo?', ns(2, 0) + ' by uzavřela trojici ' + [0, 1, 2].map(i => N[p[i]]).join(', ') + '.', { svg: distTable(D, N, { cls: (i, j) => st.next[i] === j ? 'hl' : st.rows.includes(i) && st.cols.includes(j) ? '' : 'off' }) }); })
    ] },
    { id: 'ok3', name: 'Víc aut: Mayerova metoda', intro: [
      { h: 'Když se to nevejde do jednoho auta', p: 'Auto uveze jen několik zákazníků, takže z centra vyjede víc okruhů. To je **víceokruhový** problém.' },
      { h: 'Mayer rozdělí místa', p: '**1.** Najdi místo **nejdál od skladu**, to je první v okruhu. **2.** Přidej místo, které je **nejblíž některému už vybranému**. **3.** Když je auto plné, začni nový okruh zase nejvzdálenějším místem, které zbylo.' },
      { h: 'Pak ještě pořadí', p: 'Mayer řekne jen, **kdo patří do kterého okruhu**. V jakém pořadí je objet, najdeš v každém okruhu zvlášť nejbližším sousedem nebo Vogelem. Sklad je v každém.' }
    ], items: [
      mc('Čím začíná každý okruh v Mayerově metodě?', ['Místem nejdál od skladu', 'Místem nejblíž skladu', 'Prvním místem podle abecedy', 'Místem s největší diferencí'], 0, 'Daleká místa se obslouží dřív, aby nezbyla na konec každé samo.'),
      m('Kolik aut', () => { const n = R(7, 16), c = R(3, 5); return g(FN, n + ' zákazníků, auto zvládne ' + c + '. Kolik okruhů bude nejméně potřeba?', [[h('okruhů'), inp(Math.ceil(n / c))]], 'Vyděl a zaokrouhli nahoru.', n + ' ÷ ' + c + ' = ' + cz(n / c) + ', nahoru ' + Math.ceil(n / c) + '.'); }),
      m('Mayer: šest míst po třech', () => mayer(7, 3)), m('Mayer: čtyři místa po dvou', () => mayer(5, 2)), m('Mayer: pět míst po třech', () => mayer(6, 3)),
      m('Délka všech okruhů', () => { const D = until(() => dist(5), far), N = ['Sklad', 'A', 'B', 'C', 'D'], a = tourLen(D, [0, 1, 2, 0]), b = tourLen(D, [0, 3, 4, 0]); return g(FN, 'První auto veze A a B, druhé C a D. Kolik najezdí?', [[h('1. okruh'), inp(a)], [h('2. okruh'), inp(b)], [h('celkem'), inp(a + b)]], '1. okruh: Sklad → A → B → Sklad.', 'Do každého okruhu patří cesta ze skladu i zpátky.', { svg: distTable(D, N) }); })
    ] }
  ]
};

/* ---------- teorie her ---------- */
const DUO = [['Kavárna Zrnko', 'kavárna Lógr', ['snídaně', 'rozvoz', 'obojí']], ['Půjčovna lodí', 'konkurenční půjčovna', ['kajaky', 'paddleboardy', 'obojí']], ['Fitko Činka', 'fitko naproti', ['jóga', 'crossfit', 'obojí']]];
const rowsN = (n, p = 'A') => Array.from({ length: n }, (_, i) => p + sub(i + 1));
const pay = A => ({ tabs: [{ n: '', rows: tab(rowsN(A[0].length, 'B'), rowsN(A.length), A, 'výplaty') }] });
const game = (mm, n, ok) => until(() => M(mm, n, -6, 12), A => ok(saddle(A), A));
const cnt = (A, s) => A.flat().filter((_, k) => { const i = Math.floor(k / A[0].length), j = k % A[0].length; return A[i][j] === s.r[i] && A[i][j] === s.c[j]; }).length;
// smíšené strategie přes simplex: matice + alfa, sloupce jako omezení, MIN součet x
export function mixed(A) {
  const alfa = Math.abs(Math.min(...A.flat())) + 1, B = A.map(r => r.map(x => x + alfa)), lp = { max: false, c: A.map(() => 1), rows: A[0].map((_, j) => ({ a: B.map(r => r[j]), rel: 1, b: 1 })) };
  const st = last(simplex(lp)), v = values(st), z = objective(st), zz = zc(st);
  return { alfa, B, lp, st, z, x: A.map((_, i) => v['x' + (i + 1)]), p: A.map((_, i) => div(v['x' + (i + 1)], z)), q: A[0].map((_, j) => div(zz[st.names.indexOf('d' + (j + 1))], z)).map(f => fr(Math.abs(f.n), f.d)), price: show(fr(z.d, z.n)) && fr(z.d - alfa * z.n, z.n) };
}
const noSaddle = (mm, n) => until(() => { const A = M(mm, n, -4, 8), s = saddle(A); return { A, s, r: s.low < s.high ? mixed(A) : null }; }, q => q.r && [...q.r.p, ...q.r.q, ...q.r.x, q.r.price].every(f => f.d <= 60) && q.r.p.filter(isZero).length <= mm - 2);
const two = f => ap(f.n / f.d, 2, 0.0061);
const PD = () => { const t = R(7, 10), r = R(4, 6), p = R(1, 3), s = 0; return [[[r, r], [s, t]], [[t, s], [p, p]]]; };
const biTab = (B, a, b) => ({ tabs: [{ n: '', rows: [[h('my / oni')].concat(b.map(h)), ...B.map((r, i) => [h(a[i])].concat(r.map(c => ({ v: c.join(' ; ') }))))] }] });
const nash = B => B.flatMap((r, i) => r.map((c, j) => B.every(q => q[j][0] <= c[0]) && r.every(q => q[1] <= c[1]) ? key(i, j) : null)).filter(Boolean);
export const HRY = {
  id: 'th', name: 'Teorie her', desc: 'Dva hráči, každý chce co nejvíc. Výplatní matice, sedlový bod, dominance a smíšené strategie přes simplex.', lessons: [
    { id: 'th1', name: 'Výplatní matice', intro: [
      { h: 'Kdo hraje', p: 'Řádky jsou strategie **našeho** hráče, sloupce strategie **soupeře**. V poli je, kolik získáme my. Co získáme, to soupeř ztratí, proto se tomu říká hra s **nulovým součtem** a stačí jedna matice.' },
      { h: 'Z příběhu do matice', p: 'Hledej věty „když my … a oni …“. Každá taková dvojice je jedno pole. Úbytek zákazníků je **záporné číslo**, „vyrovná se to“ je **nula**.' }
    ], items: [
      mc('V matici výplat je v poli A₁, B₂ číslo −5. Co to znamená?', ['Prohrajeme 5 a soupeř je získá', 'Oba prohrajeme 5', 'Získáme 5', 'Soupeř prohraje 5'], 0, 'Matice je psaná z pohledu řádkového hráče a součet je nulový.'),
      ...[0, 1, 2].map(k => m(['Příběh kavárny do matice', 'Příběh půjčovny do matice', 'Příběh fitka do matice'][k], () => { const [a, b, s] = DUO[k], x = R(3, 9), y = R(2, 7), z = R(2, 8), A = [[x, -x, 0], [2 * x, 0, y], [3 * x, z, 0]], say = v => v > 0 ? 'získá ' + v + ' % zákazníků navíc' : v < 0 ? 'přijde o ' + -v + ' % zákazníků' : 'počty se vyrovnají'; return g('Sestav matici', 'Sestav matici výplat z pohledu našeho hráče (řádky).', [[h('')].concat(s.map(h)), ...A.map((r, i) => [h(s[i])].concat(r.map(inp)))], 'Řádek je to, co uděláme my. Ztráta zákazníků má mínus, vyrovnání je 0.', 'Příběh se čte po řádcích: naše strategie a k ní tři možnosti soupeře.', { text: a + ' zvažuje, co přidat do nabídky: ' + s.join(', ') + '. O tomtéž přemýšlí i ' + b + '. ' + A.map((r, i) => 'Když my zvolíme „' + s[i] + '“ a oni „' + s[0] + '“, ' + say(r[0]) + '. Pokud oni zvolí „' + s[1] + '“, ' + say(r[1]) + ', a při volbě „' + s[2] + '“ ' + say(r[2]).replace('počty se', 'se počty') + '.').join(' ').replace(/získá/g, 'získáme').replace(/přijde o/g, 'přijdeme o') }); })),
      m('Výplata z tržeb a nákladů', () => { const T = M(2, 2, 20, 60), c = [R(5, 15), R(16, 30)]; return g(FN, 'V tabulce jsou naše tržby. Strategie A₁ stojí ' + c[0] + ', A₂ stojí ' + c[1] + '. Sestav matici zisků.', [[h('')].concat(rowsN(2, 'B').map(h)), ...T.map((r, i) => [h(rowsN(2)[i])].concat(r.map(x => inp(x - c[i]))))], 'Zisk = tržby − náklady. Od celého řádku odečti náklady té strategie.', 'Náklady platíme podle vlastní strategie, soupeř je neovlivní.', pay(T)); })
    ] },
    { id: 'th2', name: 'Sedlový bod', intro: [
      { h: 'Dolní cena hry', p: 'V každém řádku najdi **nejmenší** číslo, to nejhorší, co nás může potkat. Z nich vezmi **největší**. Tolik máme jisté. Je to **maximin**.' },
      { h: 'Horní cena hry', p: 'V každém sloupci najdi **největší** číslo, nejhorší případ pro soupeře. Z nich vezmi **nejmenší**. Víc nás soupeř nenechá získat. Je to **minimax**.' },
      { h: 'Sedlový bod', p: 'Když se dolní a horní cena **rovnají**, hra má sedlový bod a oba hrají **čistou strategii**, pořád tu samou. Když se nerovnají, je potřeba strategie míchat.' }
    ], items: [
      mc('Dolní cena hry je 0, horní 7,1. Co to znamená?', ['Hra nemá sedlový bod', 'Sedlový bod je 7,1', 'Sedlový bod je 0', 'Hra je nespravedlivá'], 0, 'Ceny se liší, takže řešení je ve smíšených strategiích. Cena hry bude někde mezi.'),
      ...['Dolní a horní cena hry', 'Ceny hry 3 × 4'].map((t, k) => m(t, () => { const A = game(3, 3 + k, () => true), s = saddle(A); return g(FN, 'Spočítej řádková minima, sloupcová maxima a obě ceny hry.', [[h('')].concat(rowsN(3).map(h)), [h('minima řádků')].concat(s.r.map(inp)), [h('')].concat(rowsN(3 + k, 'B').map(h)), [h('maxima sloupců')].concat(s.c.map(inp)), [h('dolní cena'), inp(s.low)], [h('horní cena'), inp(s.high)]], 'Dolní cena je největší z řádkových minim, horní nejmenší ze sloupcových maxim.', s.low === s.high ? 'Ceny se rovnají, hra má sedlový bod.' : 'Ceny se liší, sedlový bod tu není.', pay(A)); })),
      m('Klikni na sedlový bod', () => { const A = game(3, 3, (s, A) => s.low === s.high && cnt(A, s) === 1), s = saddle(A), rows = tab(rowsN(3, 'B'), rowsN(3), A, 'výplaty'); const ok = []; A.forEach((r, i) => r.forEach((v, j) => { rows[i + 1][j + 1] = { v, k: key(i, j) }; if (v === s.r[i] && v === s.c[j]) ok.push(key(i, j)); })); return { ui: 'cell', kind: 'Klikni do matice', q: 'Tahle hra má sedlový bod. Klikni na něj.', rows, ok, hint: 'Je to číslo, které je nejmenší ve svém řádku a zároveň největší ve svém sloupci.', ex: 'Cena hry je ' + s.low + '. Kdo se odchýlí, pohorší si.' }; }),
      ...['Má hra sedlový bod', 'Ještě jednou sedlový bod'].map(t => m(t, () => { const y = Math.random() < .5, A = game(3, 3, s => (s.low === s.high) === y), s = saddle(A); return pickOne(RZ, 'Má tahle hra řešení v čistých strategiích?', ['Ano', 'Ne'], y ? 0 : 1, 'Porovnej dolní a horní cenu.', 'Dolní cena je ' + s.low + ', horní ' + s.high + '.', { ...pay(A), fixed: true }); })),
      m('Doporuč strategii', () => { const A = game(3, 3, (s, A) => s.low === s.high && cnt(A, s) === 1), s = saddle(A); return g(FN, 'Co mají oba hráči hrát a jaká je cena hry?', [[h('náš hráč'), sel(rowsN(3), s.r.indexOf(s.low))], [h('soupeř'), sel(rowsN(3, 'B'), s.c.indexOf(s.high))], [h('cena hry'), inp(s.low)]], 'Najdi řádek s největším minimem a sloupec s nejmenším maximem.', 'Ve zkoušce k tomu připiš větu, co ta strategie znamená v příběhu a proč je bezpečná.', pay(A)); })
    ] },
    { id: 'th3', name: 'Dominance ve hře', intro: [
      { h: 'Zbytečná strategie', p: 'Řádek, který je **ve všech sloupcích horší nebo stejný** než jiný řádek, nikdy hrát nebudeš. Můžeš ho škrtnout.' },
      { h: 'U soupeře obráceně', p: 'Soupeř chce, aby čísla byla **malá**. Škrtne proto sloupec, který má **všude větší nebo stejná** čísla než jiný.' },
      { h: 'Proč to dělat', p: 'Z velké matice se často stane 2 × 2 a tu spočítáš rychle.' }
    ], items: [
      m('Který řádek škrtneš', () => { const [A, i] = until(() => { const A = M(3, 3, -5, 10), d = [0, 1, 2].filter(i => A.some((r, k) => k !== i && r.every((v, j) => v >= A[i][j]) && String(r) !== String(A[i]))); return [A, d.length === 1 ? d[0] : -1]; }, q => q[1] >= 0); const o = rowsN(3); return pickOne(FO, 'Která naše strategie je dominovaná?', o, i, 'Hledej řádek, který je v každém sloupci horší nebo stejný než některý jiný.', o[i] + ' nikdy nedá víc než ' + o[A.findIndex((r, k) => k !== i && r.every((v, j) => v >= A[i][j]))] + '.', { ...pay(A), fixed: true }); }),
      m('Který sloupec škrtne soupeř', () => { const [A, i] = until(() => { const A = M(3, 3, -5, 10), c = [0, 1, 2].map(j => A.map(r => r[j])), d = [0, 1, 2].filter(i => c.some((r, k) => k !== i && r.every((v, j) => v <= c[i][j]) && String(r) !== String(c[i]))); return [A, d.length === 1 ? d[0] : -1]; }, q => q[1] >= 0); const o = rowsN(3, 'B'); return pickOne(FO, 'Která strategie soupeře je dominovaná?', o, i, 'Soupeř chce malá čísla. Hledej sloupec, který má všude větší nebo stejná než jiný.', 'Ve sloupci ' + o[i] + ' soupeř vždycky ztratí aspoň tolik co v jiném sloupci.', { ...pay(A), fixed: true }); }),
      mc('Sloupec B₁ má čísla 5, 8 a sloupec B₂ čísla 3, 2. Který soupeř nebude hrát?', ['B₁', 'B₂', 'Ani jeden', 'Oba bude střídat'], 0, 'V B₁ by soupeř vždycky zaplatil víc.'),
      m('Zmenši matici na 2 × 2', () => { const { A, i } = until(() => { const A = M(3, 2, -5, 9), d = [0, 1, 2].filter(i => A.some((r, k) => k !== i && r.every((v, j) => v >= A[i][j]) && String(r) !== String(A[i]))); return { A, i: d.length === 1 ? d[0] : -1 }; }, q => q.i >= 0), k = [0, 1, 2].filter(x => x !== i); return g(FN, 'Škrtni dominovaný řádek a opiš zbylou matici (řádky nech ve stejném pořadí).', [[h('')].concat(rowsN(2, 'B').map(h)), ...k.map((r, n) => [h((n + 1) + '. řádek')].concat(A[r].map(inp)))], 'Jeden řádek je v obou sloupcích horší nebo stejný než jiný.', 'Škrtá se A' + sub(i + 1) + '.', pay(A)); })
    ] },
    { id: 'th4', name: 'Smíšené strategie', intro: [
      { h: 'Proč míchat', p: 'Bez sedlového bodu by soupeř tvoji pevnou strategii odhalil. Proto je střídáš náhodně, každou s určitou **pravděpodobností**. Dohromady dají 1.' },
      { h: 'Matice 2 × 2', p: 'Pro matici a, b v prvním řádku a c, d ve druhém: pravděpodobnost první strategie je **p = (d − c) ÷ (a + d − b − c)**. Cena hry = p · a + (1 − p) · c.' },
      { h: 'Větší matice přes simplex', p: '**1.** Najdi nejmenší číslo a spočítej **alfa = |min| + 1**. Přičti ho ke všem prvkům, aby byly kladné. **2.** Každý **sloupec** matice je jedno omezení **≥ 1**. **3.** Minimalizuj **x₁ + x₂ + …**', code: 'matice + alfa        model\n| 2  9 |             x₁ + x₂ → min\n| 7  4 |             2x₁ + 7x₂ ≥ 1\n                     9x₁ + 4x₂ ≥ 1' },
      { h: 'Zpátky z výsledku', p: 'Naše pravděpodobnosti: **Aᵢ = xᵢ ÷ ÚF**. Cena hry: **1 ÷ ÚF − alfa**. Soupeř: čísla z − c pod doplňkovými d, bez znaménka, **vydělená ÚF**.' }
    ], items: [
      mc('Nejmenší číslo v matici je −6. Jaké bude alfa?', ['7', '6', '−6', '5'], 0, 'alfa = |−6| + 1 = 7. Po přičtení je nejmenší prvek 1, takže všechno je kladné.'),
      m('Matice posunutá o alfa', () => { const { A, r } = noSaddle(2, 3); return g(FN, 'Spočítej alfa a novou matici.', [[h('alfa ='), inp(r.alfa)], ...r.B.map((q, i) => [h('A' + sub(i + 1))].concat(q.map(inp)))], 'alfa = |' + Math.min(...A.flat()) + '| + 1.', 'Posun nezmění, jak se má hrát, jen cenu hry. Proto se alfa nakonec zase odečte.', pay(A)); }),
      m('Model pro simplex', () => { const { A, r } = noSaddle(2, 3); return g('Sestav model', 'K matici je už přičtené alfa = ' + r.alfa + '. Doplň model pro našeho hráče.', [[h(''), h('x₁'), h('x₂'), h('typ'), h('b')], [h('ÚF'), inp(1), inp(1), sel(['MAX', 'MIN'], 1), { v: '' }], ...r.lp.rows.map((q, j) => [h('B' + sub(j + 1))].concat(q.a.map(inp), sel(['≤', '≥', '='], 1), inp(1)))], 'Každé omezení je jeden sloupec matice. Proto se v postupu mluví o transpozici.', 'Tenhle model už je obyčejný minimalizační simplex.', pay(r.B)); }),
      m('Pravděpodobnosti v matici 2 × 2', () => { const { A, r } = noSaddle(2, 2), [[a, b], [c, d]] = A; return g(FN, 'Hra nemá sedlový bod. S jakou pravděpodobností hrát A₁ a A₂ a jaká je cena hry? Zaokrouhli aspoň na dvě místa.', [[h('A₁'), inp(two(r.p[0]))], [h('A₂'), inp(two(r.p[1]))], [h('cena hry'), inp(two(r.price))]], 'A₁ = (d − c) ÷ (a + d − b − c), tady (' + d + ' − ' + cz(c) + ') ÷ (' + (a + d - b - c) + ').', 'A₁ = ' + show(r.p[0]) + ', A₂ = ' + show(r.p[1]) + ', cena ' + show(r.price) + '.', pay(A)); }),
      m('Přečti výsledek simplexu', () => { const { A, r } = noSaddle(3, 3); return g(FN, 'Matice byla posunutá o alfa = ' + r.alfa + '. V tabulce je konec simplexu. Urči pravděpodobnosti našeho hráče a cenu hry.', r.p.map((p, i) => [h('A' + sub(i + 1)), inp(two(p))]).concat([[h('cena hry'), inp(two(r.price))]]), 'ÚF je ' + show(r.z) + '. Hodnotu každého x jí vyděl, x mimo bázi je 0. Cena je 1 ÷ ÚF − ' + r.alfa + '.', 'Pravděpodobnosti: ' + r.p.map(show).join(', ') + '. Cena hry ' + show(r.price) + '.', { svg: simplexTable(r.st) }); }),
      m('Strategie soupeře', () => { const { A, r } = noSaddle(2, 3); return g(FN, 'Z poslední tabulky přečti i pravděpodobnosti soupeře.', r.q.map((p, i) => [h('B' + sub(i + 1)), inp(two(p))]), 'Vezmi z − c pod d₁, d₂, d₃ bez znaménka a vyděl ÚF = ' + show(r.z) + '.', 'Vyšlo ' + r.q.map(show).join(', ') + ', dohromady 1. Nula znamená, že tu strategii soupeř nehraje.', { svg: simplexTable(r.st) }); }),
      m('Celá hra přes simplex', () => { const { A, r } = until(() => noSaddle(2, 2), q => simplex(q.r.lp).length <= 5); return simplexItem(r.lp, 'K matici je přičtené alfa = ' + r.alfa + '. Vyřeš model a dopočítej strategii.', { ...pay(A), fin: r.p.map((p, i) => [h('A' + sub(i + 1) + ' ='), inp(two(p))]).concat([[h('cena hry ='), inp(two(r.price))]]), ex: 'A₁ = ' + show(r.p[0]) + ', A₂ = ' + show(r.p[1]) + ', cena = 1 ÷ ' + show(r.z) + ' − ' + r.alfa + ' = ' + show(r.price) + '.' }); }),
      mc('Vyšlo A₁ = 0,75 a A₂ = 0,25. Jak to vysvětlíš firmě?', ['První strategii používat ve třech ze čtyř případů, náhodně střídat', 'Vybrat vždycky první strategii', 'První strategie vydělá 75 %', 'Nejdřív třikrát druhou, pak jednou první'], 0, 'Důležité je i to náhodné střídání, aby soupeř nemohl hádat.')
    ] },
    { id: 'th5', name: 'Nash a vězňovo dilema', intro: [
      { h: 'Když zisk jednoho není ztráta druhého', p: 'Pak potřebuješ v každém poli **dvě čísla**: první je naše výplata, druhé soupeřova.' },
      { h: 'Nashova rovnováha', p: 'Pole, ze kterého se **nikomu nevyplatí uhnout sám**. Hledá se tak, že v každém sloupci označíš naše největší číslo a v každém řádku soupeřovo největší. Kde jsou označená obě, je rovnováha.' },
      { h: 'Vězňovo dilema', p: 'Oba by si polepšili, kdyby spolupracovali. Každému se ale zvlášť víc vyplatí zradit, takže skončí oba hůř. Rovnováha tedy **nemusí být nejlepší společný výsledek**.' }
    ], items: [
      mc('Co platí v Nashově rovnováze?', ['Nikdo si nepolepší, když změní strategii sám', 'Oba mají největší možný zisk', 'Součet zisků je nula', 'Oba hrají náhodně'], 0, 'Polepšit by si mohli leda společnou změnou, na té se ale musí domluvit.'),
      ...['Najdi rovnováhu', 'Rovnováha ve hře 3 × 3'].map((t, k) => m(t, () => { const n = 2 + k, B = until(() => Array.from({ length: n }, () => Array.from({ length: n }, () => [R(0, 9), R(0, 9)])), B => nash(B).length === 1), rows = [[h('my / oni')].concat(rowsN(n, 'B').map(h)), ...B.map((r, i) => [h(rowsN(n)[i])].concat(r.map((c, j) => ({ v: c.join(' ; '), k: key(i, j) }))))]; return { ui: 'cell', kind: 'Klikni do tabulky', q: 'První číslo je naše výplata, druhé soupeřova. Klikni na Nashovu rovnováhu.', rows, ok: nash(B), hint: 'V každém sloupci najdi naše největší číslo, v každém řádku soupeřovo největší.', ex: 'V tomhle poli jsou největší obě čísla najednou.' }; })),
      m('Vězňovo dilema s cenami', () => { const B = PD(), s = ['držet cenu', 'zlevnit']; return g(FN, 'Dvě pumpy naproti sobě. Jak to dopadne, když každá myslí jen na sebe? A kolik by měla každá, kdyby se obě držely?', [[h('my'), sel(s, 1)], [h('oni'), sel(s, 1)], [h('každá získá'), inp(B[1][1][0])], [h('kdyby obě držely'), inp(B[0][0][0])]], 'Porovnej naše čísla v každém sloupci. Která strategie je lepší bez ohledu na druhou pumpu?', 'Zlevnit je dominantní strategie pro obě, i když by jim držet cenu společně vyneslo víc.', biTab(B, s, s)); })
    ] }
  ]
};

/* ---------- rozhodování ---------- */
const ALT = [['Stánek na festivalu', ['malý stánek', 'velký stánek', 'dva stánky'], ['déšť', 'zataženo', 'slunce']], ['Tisk kalendářů', ['200 kusů', '500 kusů', '800 kusů'], ['malý zájem', 'střední zájem', 'velký zájem']], ['Nový kurz', ['online', 'v učebně', 'kombinovaný'], ['málo lidí', 'středně', 'plno']]];
const dec = (ok = () => true) => { const s = one(ALT); return { s, A: until(() => { const b = [R(20, 45), R(10, 35), R(-20, 15)]; return b.map((x, i) => [x, x + R(3, 12) + i * R(4, 14), x + R(12, 20) + i * R(15, 30)]).map(r => r.map(Math.round)); }, ok) }; };
const dTab = ({ s, A }, P) => ({ tabs: [{ n: s[0] + ', zisk v tis. Kč', rows: tab(s[2], s[1], A).concat(P ? [[h('pravděpodobnost')].concat(P.map(p => ({ v: ap(p, 2) })))] : []) }] });
const bestOf = (v, min) => { const b = best(v, min); return b.length > 1 ? b : b[0]; };
const rule = (q, f, hint, ex, min, extra = () => []) => () => { const d = dec(A => best(f(A), min).length === 1), v = f(d.A); return g(FN, q, extra(d).concat(d.s[1].map((n, i) => [h(n), inp(num(v[i]))]), [[h('vybereš'), sel(d.s[1], bestOf(v, min))]]), hint(d), ex, dTab(d)); };
const probs = () => one([[.2, .5, .3], [.3, .4, .3], [.1, .6, .3], [.25, .5, .25], [.4, .35, .25], [.15, .45, .4]]);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const risk = A => { const x = [...new Set(A.flat())].sort((a, b) => a - b); return x; };
const atLeast = (r, P, x) => r.reduce((s, v, j) => s + (v >= x ? P[j] : 0), 0);
export const ROZHOD = {
  id: 'ro', name: 'Rozhodování', desc: 'Co vybrat, když nevíš, co přijde. Pravidla od optimisty po pesimistu, ztráty, pravděpodobnosti a cena informace.', lessons: [
    { id: 'ro1', name: 'Tabulka rozhodování', intro: [
      { h: 'Kdo je kdo', p: 'Řádky jsou tvoje **alternativy** (rozhodnutí). Sloupce jsou **stavy okolností**, které neovlivníš: počasí, zájem zákazníků. Soupeřem je příroda, **neinteligentní hráč**: neškodí ti schválně.' },
      { h: 'Jistota, nejistota, riziko', p: '**Jistota:** víš, který stav nastane. **Riziko:** nevíš, ale znáš pravděpodobnosti. **Nejistota:** neznáš ani pravděpodobnosti.' },
      { h: 'Odkud se vezmou čísla', p: 'Zisk = tržby − náklady. Prodáš jen tolik, kolik je zájem, ale náklady platíš za všechno, co jsi připravil.' }
    ], items: [
      mc('Znáš možné stavy i jejich pravděpodobnosti. O jaké rozhodování jde?', ['Za rizika', 'Za nejistoty', 'Za jistoty', 'Teorii her'], 0, 'Pravděpodobnosti jsou přesně to, čím se riziko liší od nejistoty.'),
      mc('Čím se rozhodovací model liší od hry dvou hráčů?', ['Příroda si stavy nevybírá, aby ti uškodila', 'Nemá výplatní matici', 'Má vždycky sedlový bod', 'Hrají tři hráči'], 0, 'Příroda je neinteligentní hráč.'),
      m('Výplatní matice ze zásoby a zájmu', () => { const c = R(3, 6) * 5, p = c + R(3, 8) * 5, q = [20, 40, 60]; return g('Sestav matici', 'Sestav matici zisků.', [[h('připraveno / zájem')].concat(q.map(x => h(String(x)))), ...q.map(k => [h(String(k))].concat(q.map(d => inp(Math.min(k, d) * p - k * c))))], 'Prodané kusy = menší z obou čísel. Zisk = prodané · ' + p + ' − připravené · ' + c + '.', 'Pod diagonálou zbývá neprodané zboží, proto je tam zisk nejmenší.', { text: 'Stánek peče trdelníky. Jeden stojí ' + c + ' Kč, prodává se za ' + p + ' Kč a co se neprodá, vyhodí se. Připravit může 20, 40 nebo 60 kusů a stejně velký může být i zájem.' }); }),
      m('Rozhodování za jistoty', () => { const d = dec(A => best(A.map(r => r[1])).length === 1), j = 1; return pickOne(FO, 'Víš jistě, že nastane „' + d.s[2][j] + '“. Co vybereš?', d.s[1], best(d.A.map(r => r[j]))[0], 'Koukej jen na jeden sloupec.', 'Za jistoty prostě vezmeš největší číslo ve sloupci, který nastane.', dTab(d)); })
    ] },
    { id: 'ro2', name: 'Pravidla za nejistoty', intro: [
      { h: 'Optimista a pesimista', p: '**Maximax:** z každého řádku největší číslo, z nich největší. **Waldovo pravidlo (maximin):** z každého řádku nejmenší číslo, z nich největší.' },
      { h: 'Laplace', p: 'Neznáš pravděpodobnosti, tak je bereš **stejné**. Z každého řádku uděláš **průměr** a vybereš největší.' },
      { h: 'Hurwicz', p: 'Něco mezi optimistou a pesimistou. Zadaný je **index optimismu t**: hodnota = **t · největší + (1 − t) · nejmenší**. Pro t = 1 je to maximax, pro t = 0 Wald.', code: 'řádek 84, 80, 80 a t = 0,3\n0,3 · 84 + 0,7 · 80 = 81,2' }
    ], items: [
      mc('Které pravidlo si vybere největší pesimista?', ['Waldovo (maximin)', 'Maximax', 'Laplaceovo', 'Hurwiczovo s t = 0,8'], 0, 'Počítá s tím, že nastane to nejhorší, a chce, aby to bylo co nejméně špatné.'),
      mc('Hurwiczovo pravidlo s t = 1 je totéž co:', ['Maximax', 'Waldovo pravidlo', 'Laplaceovo pravidlo', 'Savageovo pravidlo'], 0, 'Celá váha je na největším čísle v řádku.'),
      m('Maximax', rule('Spočítej ohodnocení podle pravidla maximax a vyber alternativu.', A => A.map(r => Math.max(...r)), () => 'Z každého řádku největší číslo.', 'Optimista věří, že dopadne všechno dobře.')),
      m('Waldovo pravidlo', rule('Spočítej ohodnocení podle Waldova pravidla (maximin) a vyber alternativu.', A => A.map(r => Math.min(...r)), () => 'Z každého řádku nejmenší číslo, vyber největší z nich.', 'Je to stejný výpočet jako dolní cena hry.')),
      m('Laplaceovo pravidlo', rule('Spočítej ohodnocení podle Laplaceova pravidla a vyber alternativu.', A => A.map(mean), d => 'První řádek: (' + d.A[0].map(cz).join(' + ') + ') ÷ 3.', 'Průměr řádku, protože všechny stavy bereš jako stejně pravděpodobné.')),
      ...[.3, .6].map(t => m('Hurwiczovo pravidlo s t = ' + String(t).replace('.', ','), rule('Spočítej ohodnocení podle Hurwiczova pravidla s indexem optimismu t = ' + String(t).replace('.', ',') + ' a vyber alternativu.', A => A.map(r => Math.round((t * Math.max(...r) + (1 - t) * Math.min(...r)) * 100) / 100), d => 'První řádek: ' + cz(t) + ' · ' + cz(Math.max(...d.A[0])) + ' + ' + cz(1 - t) + ' · ' + cz(Math.min(...d.A[0])) + '.', 't patří k největší hodnotě, zbytek do jedné k nejmenší.'))),
      m('Jedna tabulka, tři pravidla', () => { const d = dec(A => [A.map(r => Math.max(...r)), A.map(r => Math.min(...r)), A.map(mean)].every(v => best(v).length === 1)); return g(FN, 'Co vybere které pravidlo?', [['maximax', A => A.map(r => Math.max(...r))], ['Wald', A => A.map(r => Math.min(...r))], ['Laplace', A => A.map(mean)]].map(([n, f]) => [h(n), sel(d.s[1], best(f(d.A))[0])]), 'Spočítej pro každý řádek největší, nejmenší a průměrnou hodnotu.', 'Pravidla se klidně neshodnou. Do závěru proto vždycky napiš, podle kterého ses rozhodl.', dTab(d)); })
    ] },
    { id: 'ro3', name: 'Savage: matice ztrát', intro: [
      { h: 'Kolik budu litovat', p: 'Ztráta je rozdíl mezi **nejlepším číslem ve sloupci** a tím, co jsi dostal. Kdo trefil nejlepší alternativu pro daný stav, má nulu.' },
      { h: 'Savageovo pravidlo', p: 'Z každého **řádku matice ztrát** vezmi **největší** ztrátu a vyber alternativu, kde je **nejmenší**. Říká se tomu minimax ztrát.' },
      { h: 'Na co si dát pozor', p: 'Nejdřív se jde **po sloupcích** (matice ztrát), teprve potom **po řádcích** (maximum). A na konci chceš minimum, protože jde o ztráty.' }
    ], items: [
      mc('Ve sloupci jsou zisky 40, 65 a 20. Jaká je ztráta u třetí alternativy?', ['45', '20', '25', '65'], 0, 'Nejlepší je 65, takže 65 − 20 = 45.'),
      m('Sestav matici ztrát', () => { const d = dec(); return g('Sestav matici', 'Převeď zisky na matici ztrát.', [[h('')].concat(d.s[2].map(h)), ...regret(d.A).map((r, i) => [h(d.s[1][i])].concat(r.map(inp)))], 'V prvním sloupci je nejlepší ' + cz(Math.max(...d.A.map(r => r[0]))) + ', od něj odečítej.', 'V každém sloupci musí být aspoň jedna nula a nic záporného.', dTab(d)); }),
      ...['Savageovo pravidlo', 'Savage ještě jednou'].map(t => m(t, rule(t === 'Savageovo pravidlo' ? 'Spočítej ohodnocení podle Savageova pravidla a vyber alternativu.' : 'Najdi největší ztrátu v každém řádku a rozhodni podle Savage.', A => regret(A).map(r => Math.max(...r)), d => 'Ztráty prvního řádku: ' + regret(d.A)[0].map(cz).join(', ') + '. Vezmi největší.', 'Vybírá se nejmenší z největších ztrát.', true)))
    ] },
    { id: 'ro4', name: 'EMV, EOL a cena informace', intro: [
      { h: 'Očekávaný zisk (EMV)', p: 'Znáš pravděpodobnosti. Každý zisk v řádku vynásob pravděpodobností jeho stavu a sečti. Vyber **největší**.' },
      { h: 'Očekávaná ztráta (EOL)', p: 'Totéž, ale z **matice ztrát**. Vyber **nejmenší**. EMV a EOL vždycky doporučí **stejnou** alternativu, takže si jím můžeš výsledek zkontrolovat.' },
      { h: 'Cena dokonalé informace (EVPI)', p: 'Kolik se vyplatí zaplatit za jistotu, co nastane? S jistotou bys v každém stavu vybral nejlepší: **Σ nejlepší ve sloupci · pravděpodobnost**. Od toho odečti nejlepší EMV. Vyjde přesně **nejmenší EOL**.' }
    ], items: [
      mc('Podle EMV vyšla nejlepší druhá alternativa. Co vyjde podle EOL?', ['Taky druhá', 'První', 'Nedá se říct', 'Ta s největším EOL'], 0, 'Obě kritéria dávají stejné pořadí. Když ti vyjdou různě, je někde chyba.'),
      m('Očekávaný zisk EMV', () => { const P = probs(), d = dec(A => best(A.map(r => dot(r, P))).length === 1), v = d.A.map(r => dot(r, P)); return g(FN, 'Spočítej očekávaný zisk (EMV) a vyber alternativu.', d.s[1].map((n, i) => [h(n), inp(num(+v[i].toFixed(4)))]).concat([[h('vybereš'), sel(d.s[1], best(v)[0])]]), 'První řádek: ' + d.A[0].map((x, j) => cz(x) + ' · ' + cz(P[j])).join(' + ') + '.', 'V Excelu na to je SOUČIN.SKALÁRNÍ.', dTab(d, P)); }),
      m('Očekávaná ztráta EOL', () => { const P = probs(), d = dec(A => best(regret(A).map(r => dot(r, P)), true).length === 1), v = regret(d.A).map(r => dot(r, P)); return g(FN, 'Spočítej očekávanou ztrátu (EOL) a vyber alternativu.', d.s[1].map((n, i) => [h(n), inp(num(+v[i].toFixed(4)))]).concat([[h('vybereš'), sel(d.s[1], best(v, true)[0])]]), 'Nejdřív matice ztrát. První řádek ztrát: ' + regret(d.A)[0].map(cz).join(', ') + '.', 'U ztrát vybíráš nejmenší číslo.', dTab(d, P)); }),
      m('Cena dokonalé informace', () => { const P = probs(), d = dec(A => best(A.map(r => dot(r, P))).length === 1), v = Math.max(...d.A.map(r => dot(r, P))), c = d.s[2].map((_, j) => Math.max(...d.A.map(r => r[j]))), w = dot(c, P), n = x => num(+x.toFixed(4)); return g(FN, 'Kolik nejvíc se vyplatí dát za přesnou předpověď?', [[h('nejlepší EMV'), inp(n(v))], [h('zisk s jistotou'), inp(n(w))], [h('EVPI'), inp(n(w - v))]], 'S jistotou: ' + c.map((x, j) => cz(x) + ' · ' + cz(P[j])).join(' + ') + '.', 'EVPI je rozdíl obou čísel a rovná se nejmenší očekávané ztrátě.', dTab(d, P)); }),
      m('Rozhodovací strom', () => { const p = one([.3, .4, .6, .7]), a = R(6, 12) * 10, b = -R(1, 4) * 10, c = R(1, 4) * 10, e = Math.round((p * a + (1 - p) * b) * 10) / 10; return g(FN, 'Projdi strom od konce: spočítej očekávanou hodnotu uzlu „spustit“ a rozhodni.', [[h('hodnota „spustit“'), inp(num(e))], [h('hodnota „prodat“'), inp(c)], [h('vybereš'), sel(['spustit', 'prodat'], e > c ? 0 : e < c ? 1 : [0, 1])]], cz(p) + ' · ' + a + ' + ' + cz(1 - p) + ' · (' + cz(b) + ').', 'V uzlu náhody počítáš průměr podle pravděpodobností, v uzlu rozhodnutí bereš lepší větev.', { text: 'Máš hotovou aplikaci. Můžeš ji sám spustit: s pravděpodobností ' + cz(p) + ' se chytne a vydělá ' + a + ' tis. Kč, jinak proděláš ' + -b + ' tis. Kč. Nebo ji hned prodáš za ' + c + ' tis. Kč.' }); })
    ] },
    { id: 'ro5', name: 'Dominance a profil rizika', intro: [
      { h: 'Podle výplat', p: 'Nejslabší. Alternativa A dominuje B, když je **nejhorší výsledek A aspoň takový jako nejlepší výsledek B**. Stačí porovnat minimum a maximum.' },
      { h: 'Podle stavů okolností', p: 'A dominuje B, když je **v každém sloupci** aspoň stejně dobrá a někde lepší.' },
      { h: 'Podle pravděpodobností: profil rizika', p: 'Pro každou hodnotu zisku se ptáš: **s jakou pravděpodobností dostanu aspoň tolik?** Kdo má tuhle pravděpodobnost všude stejnou nebo vyšší, dominuje. V grafu je jeho čára celá nahoře.', code: 'zisk        10    20    40\npravděp.   0,3   0,5   0,2\naspoň      1     0,7   0,2' }
    ], items: [
      mc('Nejhorší výsledek alternativy A je 30, nejlepší výsledek B je 25. Co platí?', ['A dominuje B podle výplat', 'B dominuje A podle výplat', 'Žádná nedominuje', 'Musíš znát pravděpodobnosti'], 0, 'I v nejhorším případě je A lepší než B v nejlepším.'),
      m('Dominance podle stavů', () => { const s = one(ALT), [A, i] = until(() => { const A = M(3, 3, 5, 40), d = [0, 1, 2].filter(i => A.some((r, k) => k !== i && r.every((v, j) => v >= A[i][j]) && String(r) !== String(A[i]))); return [A, d.length === 1 ? d[0] : d.length ? -1 : 3]; }, q => q[1] >= 0); return pickOne(FO, 'Která alternativa je dominovaná podle stavů okolností?', s[1].concat('žádná'), i, 'Hledej řádek, který je v každém sloupci horší nebo stejný než jiný.', i === 3 ? 'Každá alternativa je aspoň v jednom stavu lepší než ostatní.' : 'Dominovanou alternativu můžeš rovnou vyřadit.', { ...dTab({ s, A }), fixed: true }); }),
      m('Profil rizika jedné alternativy', () => { const P = probs(), r = until(() => M(1, 3, 1, 9)[0].map(x => x * 10), r => new Set(r).size === 3), x = r.slice().sort((a, b) => a - b); return g(FN, 'S jakou pravděpodobností bude zisk aspoň tak velký?', [[h('zisk aspoň')].concat(x.map(v => h(String(v)))), [h('pravděpodobnost')].concat(x.map(v => inp(num(+atLeast(r, P, v).toFixed(4)))))], 'Začni nejmenším ziskem, tam je to 1. Pak postupně odečítej pravděpodobnosti těch menších.', 'Profil rizika začíná jedničkou a klesá.', { tabs: [{ n: '', rows: [[h('zisk')].concat(r.map(v => ({ v }))), [h('pravděpodobnost')].concat(P.map(p => ({ v: ap(p, 2) })))] }] }); }),
      m('Srovnej dva profily', () => { const P = probs(), s = one(ALT), A = until(() => M(2, 3, 1, 6).map(r => r.map(x => x * 10)), A => String(A[0]) !== String(A[1])), x = risk(A), f = A.map(r => x.map(v => +atLeast(r, P, v).toFixed(4))), ge = (a, b) => a.every((v, i) => v >= b[i]) && a.some((v, i) => v > b[i]), a = ge(f[0], f[1]) ? 0 : ge(f[1], f[0]) ? 1 : 2; return g(FN, 'Doplň profil rizika obou alternativ a rozhodni o dominanci.', [[h('zisk aspoň')].concat(x.map(v => h(String(v)))), ...f.map((r, i) => [h(s[1][i])].concat(r.map(v => inp(num(v))))), [h('dominuje'), sel([s[1][0], s[1][1], 'žádná'], a)]], 'U každé hodnoty sečti pravděpodobnosti stavů, kde je zisk aspoň takový.', a === 2 ? 'Čáry profilů se kříží, takže nedominuje ani jedna.' : 'Její pravděpodobnost je u každé hodnoty stejná nebo vyšší.', dTab({ s: [s[0], s[1].slice(0, 2), s[2]], A }, P)); })
    ] }
  ]
};

/* ---------- vícekriteriální analýza a AHP ---------- */
const CARS = [['Výběr notebooku', ['Alfa', 'Beta', 'Gama', 'Delta'], [['cena (tis. Kč)', 1, 12, 35], ['výdrž (h)', 0, 5, 16], ['hmotnost (kg)', 1, 1, 4], ['recenze (body)', 0, 1, 10]]], ['Výběr dovolené', ['Tatry', 'Baltik', 'Istrie', 'Sardinie'], [['cena (tis. Kč)', 1, 8, 30], ['slunce (dny)', 0, 2, 10], ['cesta (h)', 1, 3, 18], ['zábava (body)', 0, 1, 10]]], ['Výběr dodavatele', ['Novák', 'Svoboda', 'Dvořák', 'Černý'], [['cena (Kč/ks)', 1, 40, 90], ['kvalita (body)', 0, 1, 10], ['dodání (dny)', 1, 2, 20], ['záruka (měs.)', 0, 6, 36]]]];
const vav = (n = 4, k = 4, ok = () => true) => { const s = one(CARS); return until(() => ({ s, v: s[1].slice(0, n), K: s[2].slice(0, k), A: Array.from({ length: n }, () => s[2].slice(0, k).map(c => R(c[2], c[3]))) }), q => q.K.every((_, j) => new Set(q.A.map(r => r[j])).size === n) && ok(q)); };
const vTab = (q, extra = []) => ({ tabs: [{ n: q.s[0], rows: tab(q.K.map(c => c[0]), q.v, q.A).concat([[h('typ')].concat(q.K.map(c => ({ v: c[1] ? 'min' : 'max' })))], extra) }] });
const col = (A, j) => A.map(r => r[j]);
const good = q => q.A.map(r => r.map((x, j) => q.K[j][1] ? Math.max(...col(q.A, j)) - x : x));
const domBy = (B, i) => B.findIndex((r, k) => k !== i && r.every((v, j) => v >= B[i][j]) && r.some((v, j) => v > B[i][j]));
const points = v => v.map(x => v.filter(y => y < x).length + 1);
const W4 = [[.4, .3, .2, .1], [.5, .2, .2, .1], [.3, .3, .3, .1], [.25, .35, .15, .25], [.1, .4, .3, .2]];
const wRow = (n, w) => [h(n)].concat(w.map(x => ({ v: ap(x, 2) })));
const saat = [1 / 9, 1 / 7, 1 / 5, 1 / 3, 1, 3, 5, 7, 9];
const FRA = x => x >= 1 ? fr(Math.round(x)) : fr(1, Math.round(1 / x));
const ci = A => (lambdaMax(A, geoWeights(A).w) - A.length) / (A.length - 1);
// Saatyho matice z náhodných preferencí; ok(CI)
export const saaty = (n, ok = c => c <= .1) => until(() => { const u = Array.from({ length: n }, () => R(0, 6)), A = u.map((a, i) => u.map((b, j) => i === j ? 1 : 0)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.max(-4, Math.min(4, u[i] - u[j] + R(-1, 1))); A[i][j] = saat[4 + d]; A[j][i] = 1 / A[i][j]; } return A; }, A => ok(ci(A)) && A.some(r => r.some(x => x > 1)));
const sTab = (A, N, n = '') => ({ tabs: [{ n, rows: [[h('')].concat(N.map(h)), ...A.map((r, i) => [h(N[i])].concat(r.map(x => ({ v: FRA(x) }))))] }] });
export const weightRows = (A, N, tol) => { const { g: G, w } = geoWeights(A); return [[h(''), h('geom. průměr'), h('váha')], ...N.map((n, i) => [h(n), inp(ap(G[i], 2, tol || 0.011)), inp(ap(w[i], 2, tol || 0.0061))])]; };
const KN = ['cena', 'kvalita', 'rychlost', 'vzhled'];
const WORDS = [['stejně důležité', 1], ['slabě', 3], ['silně', 5], ['velmi silně', 7], ['absolutně', 9]];
export const KRIT = {
  id: 'vk', name: 'Kritéria, Saaty a AHP', desc: 'Vybrat nejlepší variantu, když každá vyniká v něčem jiném. Váhy, bodování, Saatyho matice a celá metoda AHP.', lessons: [
    { id: 'vk1', name: 'Kriteriální tabulka', intro: [
      { h: 'Min a max', p: 'Řádky jsou varianty, sloupce kritéria. U každého kritéria si řekni, jestli chceš **co nejvíc** (kvalita, tržby), nebo **co nejméně** (cena, čas).' },
      { h: 'Převod min na max', p: 'Od **největší hodnoty ve sloupci** odečti každou hodnotu. Vyjde „o kolik je lepší než nejhorší“ a najednou platí: víc je lépe.' },
      { h: 'Ideální a bazální varianta', p: '**Ideální** má v každém kritériu nejlepší hodnotu, **bazální** nejhorší. Obě jsou většinou vymyšlené, jen ohraničují, co je možné. U minimalizačního kritéria je ideální hodnota ta **nejmenší**.' },
      { h: 'Dominance a Pareto', p: 'Varianta, kterou jiná překoná nebo dorovná **ve všem**, je **dominovaná** a můžeš ji vyřadit. Nedominovaným se říká **paretovské**.' }
    ], items: [
      mc('Které kritérium je minimalizační?', ['Doba dodání', 'Záruka', 'Kvalita', 'Tržby'], 0, 'Čím kratší dodání, tím lépe.'),
      m('Převeď minimum na maximum', () => { const v = until(() => M(1, 4, 10, 90)[0], v => new Set(v).size > 2), mx = Math.max(...v); return g(FN, 'Cena je minimalizační. Převeď ji na maximalizační kritérium.', [[h('cena')].concat(v.map(x => ({ v: x }))), [h('převedená')].concat(v.map(x => inp(mx - x)))], 'Největší hodnota je ' + mx + '. První bude ' + mx + ' − ' + v[0] + '.', 'Nejdražší varianta dostane 0, nejlevnější nejvíc.'); }),
      m('Ideální a bazální varianta', () => { const q = vav(); return g(FN, 'Urči ideální a bazální variantu.', [[h('')].concat(q.K.map(c => h(c[0]))), [h('ideální')].concat(q.K.map((c, j) => inp((c[1] ? Math.min : Math.max)(...col(q.A, j))))), [h('bazální')].concat(q.K.map((c, j) => inp((c[1] ? Math.max : Math.min)(...col(q.A, j)))))], 'U kritéria typu min je ideální nejmenší číslo.', 'Ideální variantu si nejde koupit, jen se s ní ostatní porovnávají.', vTab(q)); }),
      ...['Která varianta je dominovaná', 'Paretovské varianty'].map((t, k) => m(t, () => { const q = vav(4, 3, q => { const B = good(q); return q.v.filter((_, i) => domBy(B, i) >= 0).length === 1; }), B = good(q), i = q.v.findIndex((_, i) => domBy(B, i) >= 0); return k ? { ui: 'multi', kind: 'Vyber všechny správné', q: 'Které varianty jsou paretovské (nedominované)?', o: q.v, a: [0, 1, 2, 3].filter(x => x !== i), hint: 'Vyřaď tu, kterou jiná překoná nebo dorovná ve všech kritériích. Pozor na typ min.', ex: q.v[i] + ' je dominovaná variantou ' + q.v[domBy(B, i)] + '.', ...vTab(q) } : pickOne(FO, 'Která varianta je dominovaná?', q.v, i, 'Hledej dvojici, kde je jedna ve všem lepší nebo stejná. U typu min je lepší menší číslo.', q.v[domBy(B, i)] + ' je ve všem lepší než ' + q.v[i] + '.', vTab(q)); })),
      mc('Co je kompromisní varianta?', ['Skutečná varianta, která vyjde nejlépe podle všech kritérií dohromady', 'Varianta nejlepší v každém kritériu', 'Varianta nejhorší v každém kritériu', 'Průměr všech variant'], 0, 'To je výsledek vícekriteriální analýzy.')
    ] },
    { id: 'vk2', name: 'Váhy kritérií', intro: [
      { h: 'Co je váha', p: 'Číslo mezi 0 a 1, které říká, jak moc na kritériu záleží. **Součet vah je 1.** Vždycky vznikne tak, že body kritéria vydělíš součtem všech bodů.' },
      { h: 'Metoda pořadí', p: 'Seřaď kritéria podle důležitosti. Ze čtyř dostane první 4 body, druhé 3, třetí 2, čtvrté 1. Když jsou dvě stejně důležitá, dostanou stejně a další číslo se přeskočí.' },
      { h: 'Bodovací metoda', p: 'Každému kritériu dáš body, třeba 1 až 10, podle toho, **jak moc** je důležité. Proti pořadí vyjádříš i velikost rozdílu.' },
      { h: 'Fullerův trojúhelník', p: 'Porovnáš **každé s každým** a počítáš výhry. Kdo nevyhraje nikdy, měl by váhu 0, proto se někdy ke všem přičte 1.' }
    ], items: [
      m('Váhy z pořadí', () => { const p = shuffled([1, 2, 3, 4]); return g(FN, 'Kritéria máš seřazená. Dej jim body 4 až 1 a spočítej váhy.', [[h(''), h('pořadí'), h('body'), h('váha')], ...KN.map((n, i) => [h(n), { v: p[i] + '.' }, inp(5 - p[i]), inp(fr(5 - p[i], 10))])], 'První místo má 4 body, součet bodů je 10.', 'Váha = body ÷ součet bodů.'); }),
      m('Váhy z bodů', () => { const b = until(() => M(1, 4, 1, 10)[0], b => [10, 20, 25, 16].includes(b.reduce((x, y) => x + y, 0))), s = b.reduce((x, y) => x + y, 0); return g(FN, 'Kritéria dostala body. Spočítej váhy.', [[h(''), h('body'), h('váha')], ...KN.map((n, i) => [h(n), { v: b[i] }, inp(fr(b[i], s))])], 'Součet bodů je ' + s + '.', 'Kontrola: všechny váhy dají dohromady 1.'); }),
      ...[0, 1].map(plus => m(plus ? 'Fullerův trojúhelník s přičtenou jedničkou' : 'Fullerův trojúhelník', () => { const pr = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b]) => one([a, b]) === a ? [a, b] : [b, a]), w = KN.map((_, i) => pr.filter(p => p[0] === i).length + plus), s = 6 + 4 * plus; return g(FN, plus ? 'Spočítej výhry, ke každému přičti 1 a urči váhy.' : 'Spočítej výhry každého kritéria a váhy.', [[h(''), h(plus ? 'výhry + 1' : 'výhry'), h('váha')], ...KN.map((n, i) => [h(n), inp(w[i]), inp(fr(w[i], s))])], 'Porovnání je 6. ' + (plus ? 'Po přičtení jedniček je součet 10.' : 'Tolik je i součet výher.'), 'Počet dvojic je n · (n − 1) ÷ 2, tady 4 · 3 ÷ 2 = 6.', { tabs: [{ n: 'Kdo vyhrál', rows: [[h('dvojice')].concat(pr.map(p => ({ v: [p[0], p[1]].sort().map(i => KN[i]).join(' × ') }))), [h('důležitější')].concat(pr.map(p => ({ v: KN[p[0]] })))] }] }); })),
      m('Shodné pořadí', () => { const t = R(0, 1), v = t ? [4, 3, 3, 1] : [4, 4, 2, 1], w = shuffled([0, 1, 2, 3]), val = w.map(i => (t ? [150, 120, 120, 100] : [150, 150, 120, 100])[i]); return g(FN, 'Víc je lépe. Přiřaď hodnotám body 4 až 1. Stejné hodnoty dostanou stejně a další číslo se přeskočí.', [[h('hodnota')].concat(val.map(v => ({ v }))), [h('body')].concat(w.map(i => inp(v[i])))], t ? 'Obě 120 dostanou 3 body, dvojka se přeskočí.' : 'Obě 150 dostanou 4 body, trojka se přeskočí.', 'Nejhorší hodnota má pořád 1 bod.'); })
    ] },
    { id: 'vk3', name: 'Jak vybrat variantu', intro: [
      { h: 'Aspirační úrovně', p: 'U každého kritéria řekneš, co je ještě přijatelné. Projde jen varianta, která splní **všechny úrovně najednou** (konjunktivně).' },
      { h: 'Metoda pořadí a bodovací', p: 'V každém kritériu varianty **obodujeme** podle pořadí nebo na stupnici, body vynásobíme vahami a sečteme. Vyhrává největší součet.' },
      { h: 'Metoda váženého součtu (WSM)', p: 'Hodnoty převedeš na čísla od 0 do 1: **u = (y − D) ÷ (H − D)**, kde D je bazální a H ideální hodnota. Nejlepší má 1, nejhorší 0. Pak vynásobíš vahami a sečteš.' }
    ], items: [
      m('Aspirační úrovně', () => { const q = vav(4, 3), lim = until(() => q.K.map(c => R(c[2], c[3])), L => { const n = q.A.filter(r => r.every((x, j) => q.K[j][1] ? x <= L[j] : x >= L[j])).length; return n >= 1 && n <= 2; }); return { ui: 'multi', kind: 'Vyber všechny správné', q: 'Které varianty splní všechny aspirační úrovně?', o: q.v, a: q.A.map((r, i) => r.every((x, j) => q.K[j][1] ? x <= lim[j] : x >= lim[j]) ? i : -1).filter(i => i >= 0), hint: 'U typu min musí být hodnota nejvýš taková, u typu max aspoň taková.', ex: 'Stačí nesplnit jedinou úroveň a varianta vypadává.', ...vTab(q, [[h('úroveň')].concat(lim.map(v => ({ v })))]) }; }),
      m('Metoda pořadí s vahami', () => { const w = one(W4).slice(0, 3), t = w.reduce((a, b) => a + b, 0), W = [[.5, .3, .2], [.4, .4, .2], [.6, .3, .1], [.2, .3, .5]][R(0, 3)], q = vav(3, 3, q => { const B = good(q), p = q.K.map((_, j) => points(col(B, j))); return best(q.v.map((_, i) => dot(p.map(c => c[i]), W))).length === 1; }), B = good(q), p = q.K.map((_, j) => points(col(B, j))), s = q.v.map((_, i) => +dot(p.map(c => c[i]), W).toFixed(4)); return g(FN, 'V každém kritériu dej nejlepší variantě 3 body, prostřední 2, nejhorší 1. Pak spočítej vážený součet a vyber.', [[h('')].concat(q.K.map(c => h(c[0])), h('součet')), ...q.v.map((n, i) => [h(n)].concat(p.map(c => inp(c[i])), inp(num(s[i])))), [h('vybereš'), sel(q.v, best(s)[0])]], 'U typu min je nejlepší nejmenší číslo.', 'Součet = body krát váhy kritérií.', vTab(q, [wRow('váha', W)])); }),
      m('Převod na dílčí užitek', () => { const mn = Math.random() < .5, D0 = R(2, 8) * 10, st = R(1, 4) * 10, v = shuffled([0, 1, 2, 5]).map(k => D0 + k * st), H = (mn ? Math.min : Math.max)(...v), Dl = (mn ? Math.max : Math.min)(...v); return g(FN, 'Kritérium je typu ' + (mn ? 'min' : 'max') + '. Spočítej u = (y − D) ÷ (H − D).', [[h('hodnota')].concat(v.map(x => ({ v: x }))), [h('u')].concat(v.map(x => inp(fr(x - Dl, H - Dl))))], 'Ideální H = ' + H + ', bazální D = ' + Dl + '.', mn ? 'I u minima to funguje: čitatel i jmenovatel jsou záporné, podíl vyjde kladný.' : 'Ideální hodnota má 1, bazální 0.'); }),
      m('Celá metoda váženého součtu', () => { const W = [[.5, .3, .2], [.4, .4, .2], [.6, .3, .1]][R(0, 2)], u = until(() => { const c = [0, 1, 2].map(() => shuffled([0, 1, R(1, 9) / 10])); return [0, 1, 2].map(i => c.map(x => x[i])); }, u => best(u.map(r => dot(r, W))).length === 1), s = u.map(r => +dot(r, W).toFixed(4)), v = ['Alfa', 'Beta', 'Gama']; return g(FN, 'Hodnoty už jsou převedené na užitek od 0 do 1. Spočítej vážené součty a vyber variantu.', v.map((n, i) => [h(n), inp(num(s[i]))]).concat([[h('vybereš'), sel(v, best(s)[0])]]), 'Alfa: ' + u[0].map((x, j) => cz(x) + ' · ' + cz(W[j])).join(' + ') + '.', 'Vyhrává největší vážený součet, to je kompromisní varianta.', { tabs: [{ n: '', rows: tab(KN.slice(0, 3), v, u).concat([wRow('váha', W)]) }] }); }),
      mc('V metodě váženého součtu má varianta v kritériu užitek 1. Co to znamená?', ['Je v něm nejlepší ze všech', 'Je v něm nejhorší', 'Má váhu 1', 'Je dominovaná'], 0, 'Jednička patří ideální hodnotě.')
    ] },
    { id: 'vk4', name: 'Saatyho metoda', intro: [
      { h: 'Porovnávání po dvou', p: 'Do pole napíšeš, kolikrát je kritérium **v řádku** důležitější než to **ve sloupci**. Stupnice: **1** stejně, **3** slabě, **5** silně, **7** velmi silně, **9** absolutně.' },
      { h: 'Druhá polovina se dopočítá', p: 'Na diagonále jsou jedničky. Když je v poli řádek A, sloupec B číslo 5, patří do pole řádek B, sloupec A **převrácená hodnota 1/5**. Zadaná čísla můžou být kdekoliv, nejen nad diagonálou.' },
      { h: 'Váhy přes geometrický průměr', p: 'V každém řádku čísla **vynásob** a udělej **n-tou odmocninu** (u čtyř kritérií čtvrtou). Průměry sečti a každý vyděl součtem. V Excelu je to funkce GEOMEAN.' },
      { h: 'Konzistence', p: 'Kdo tvrdí A > B, B > C a zároveň C > A, plete se. Změří to index **CI = (λ − n) ÷ (n − 1)**. Do **0,1** je to v pořádku, jinak porovnání oprav.' }
    ], items: [
      mc('Prvek je slabě méně preferovaný než jiný. Jaké číslo zapíšeš?', ['1/3', '3', '1/5', '1'], 0, 'Slabá preference je 3, a protože je méně preferovaný, převrátí se na 1/3.'),
      mc('Cena je velmi silně důležitější než vzhled. Co bude v řádku vzhled a sloupci cena?', ['1/7', '7', '1/9', '5'], 0, 'V řádku cena je 7, v opačném poli převrácená hodnota.'),
      mc('Matice 4 × 4 má CI = 0,17. Co s tím?', ['Porovnání není konzistentní, je potřeba ho opravit', 'Je to v pořádku', 'Váhy vyjdou záporné', 'Musí se přidat kritérium'], 0, 'Hranice je 0,1.'),
      m('Slova na čísla', () => { const o = shuffled(WORDS).slice(0, 3); return g(FN, 'Doplň čísla do Saatyho matice podle vět.', o.map(([n, x], i) => [h(['cena je', 'kvalita je', 'rychlost je'][i] + ' ' + (x === 1 ? n + ' jako' : n + ' důležitější než') + ' vzhled'), inp(x)]), 'Stupnice je 1, 3, 5, 7, 9.', '1 stejně, 3 slabě, 5 silně, 7 velmi silně, 9 absolutně.'); }),
      m('Doplň Saatyho matici', () => { const n = 4, A = saaty(n, () => true), side = A.map((r, i) => r.map((_, j) => i < j ? Math.random() < .6 : false)); return g('Doplň matici', 'Doplň chybějící čísla. Zadané jsou jen některé, zbytek je 1 nebo převrácená hodnota.', [[h('')].concat(KN.map(h)), ...A.map((r, i) => [h(KN[i])].concat(r.map((x, j) => i !== j && (i < j ? side[i][j] : !side[j][i]) ? { v: FRA(x) } : inp(FRA(x)))))], 'Na diagonále je 1. Naproti číslu 5 je 1/5 a naproti 1/3 je 3.', 'Tohle je první krok, na kterém ve zkoušce stojí celý zbytek.'); }),
      m('Váhy ze tří kritérií', () => { const A = saaty(3), N = KN.slice(0, 3); return g(FN, 'Spočítej geometrické průměry a váhy. Zaokrouhli na dvě místa.', weightRows(A, N), 'První řádek: třetí odmocnina z ' + A[0].map(x => show(FRA(x))).join(' · ') + '.', 'Váhy musí dát dohromady 1 (až na zaokrouhlení).', sTab(A, N)); }),
      m('Váhy ze čtyř kritérií', () => { const A = saaty(4); return g(FN, 'Spočítej geometrické průměry a váhy. Zaokrouhli na dvě místa.', weightRows(A, KN), 'První řádek: čtvrtá odmocnina z ' + A[0].map(x => show(FRA(x))).join(' · ') + '.', 'Čtvrtou odmocninu uděláš na kalkulačce jako dvakrát odmocninu.', sTab(A, KN)); }),
      m('Index konzistence', () => { const n = R(3, 5), l = n + R(3, 80) / 100, c = (l - n) / (n - 1); return g(FN, 'Matice má ' + n + ' kritéria'.replace('5 kritéria', '5 kritérií') + ' a λ = ' + cz(l) + '. Spočítej CI a rozhodni.', [[h('CI ='), inp(ap(c, 3, 0.0051))], [h('konzistentní'), sel(['ano', 'ne'], c <= .1 ? 0 : 1)]], 'CI = (λ − n) ÷ (n − 1) = (' + cz(l) + ' − ' + n + ') ÷ ' + (n - 1) + '.', 'Konzistentní je do 0,1. λ v Excelu najdeš přes Hledání řešení, kde má determinant A − λE vyjít 0.'); })
    ] },
    { id: 'vk5', name: 'Celá metoda AHP', intro: [
      { h: 'Hierarchie', p: 'Nahoře je **cíl** (vybrat produkt), pod ním **kritéria** a dole **varianty**. Každá úroveň se porovnává vzhledem k té nad ní.' },
      { h: 'Kolik matic', p: 'Jedna Saatyho matice pro **kritéria** a pak pro **každé kritérium jedna** matice variant. Se čtyřmi kritérii je to 5 matic.' },
      { h: 'Syntéza', p: 'Váhu varianty v kritériu vynásob vahou kritéria a sečti přes všechna kritéria. Syntéza je **poslední krok** a součet za všechny varianty je 1. Vyhrává největší číslo.' },
      { h: 'Když nestíháš', p: 'Spočítej aspoň jednu matici celou a napiš, že ostatní se dělají stejně. Postup se boduje.' }
    ], items: [
      mc('Máš 4 kritéria a 3 varianty. Kolik Saatyho matic vyplníš?', ['5', '4', '7', '12'], 0, 'Jednu pro kritéria (4 × 4) a čtyři pro varianty (3 × 3).'),
      mc('Co je poslední krok metody AHP?', ['Syntéza preferencí', 'Výpočet CI', 'Určení kritérií', 'Porovnání kritérií'], 0, 'V ní se váhy kritérií spojí s vahami variant.'),
      mc('Jaké úrovně má hierarchie AHP odshora?', ['Cíl, kritéria, varianty', 'Varianty, kritéria, cíl', 'Kritéria, cíl, váhy', 'Cíl, váhy, body'], 0, 'Porovnává se vždycky nižší úroveň podle té vyšší.'),
      m('Matice variant podle ceny', () => { const N = ['Alfa', 'Beta', 'Gama'], A = saaty(3); return g(FN, 'Varianty jsou porovnané podle ceny. Spočítej jejich dílčí váhy na dvě místa.', weightRows(A, N), 'Stejný postup jako u kritérií: geometrický průměr řádku ÷ součet průměrů.', 'Tohle se zopakuje pro každé kritérium.', sTab(A, N, 'Podle ceny')); }),
      m('Syntéza', () => ahpSum(3)), m('Syntéza se čtyřmi kritérii', () => ahpSum(4)),
      m('AHP od začátku do konce', () => { const K = ['cena', 'kvalita', 'vzhled'], N = ['Alfa', 'Beta', 'Gama'], C = saaty(3), P = until(() => K.map(() => saaty(3)), P => { const s = syn(C, P); return s[best(s)[0]] - s.slice().sort((a, b) => b - a)[1] > .02; }), s = syn(C, P), w = geoWeights(C).w; return g('Projdi celou metodu', 'Spočítej váhy kritérií, dílčí váhy variant a výslednou preferenci. Stačí na dvě místa.', [[h('')].concat(K.map(h), h('celkem')), [h('váha')].concat(w.map(x => inp(ap(x, 2, .0101))), { v: '' }), ...N.map((n, i) => [h(n)].concat(P.map(A => inp(ap(geoWeights(A).w[i], 2, .0101))), inp(ap(s[i], 2, .0151)))), [h('vybereš'), sel(N, best(s)[0])]], 'Začni maticí kritérií. Celkem pro Alfu = součet (váha kritéria · váha Alfy v něm).', 'V dalším kroku bys zkontroloval konzistenci všech matic.', { tabs: [{ n: 'Kritéria', rows: sTab(C, K).tabs[0].rows }, ...P.map((A, k) => ({ n: 'Varianty podle: ' + K[k], rows: sTab(A, N).tabs[0].rows }))] }); })
    ] }
  ]
};
const syn = (C, P) => { const w = geoWeights(C).w; return [0, 1, 2].map(i => P.reduce((t, A, k) => t + w[k] * geoWeights(A).w[i], 0)); };
const share = n => { const a = Array.from({ length: n }, () => R(1, 6)), t = a.reduce((x, y) => x + y, 0), v = a.map(x => Math.round(x / t * 100) / 100); v[0] = Math.round((v[0] + 1 - v.reduce((x, y) => x + y, 0)) * 100) / 100; return v; };
function ahpSum(k) {
  const N = ['Alfa', 'Beta', 'Gama'], K = KN.slice(0, k), { w, P, s } = until(() => { const w = share(k), P = K.map(() => share(3)); return { w, P, s: N.map((_, i) => P.reduce((t, p, j) => t + p[i] * w[j], 0)) }; }, q => { const o = q.s.slice().sort((a, b) => b - a); return o[0] - o[1] > .02 && q.w.concat(...q.P).every(x => x > 0); });
  return g(FN, 'Váhy už máš. Udělej syntézu, vyber variantu a výsledky zapiš aspoň na dvě místa.', N.map((n, i) => [h(n), inp(ap(s[i], 3, 0.0051))]).concat([[h('vybereš'), sel(N, best(s)[0])]]), 'Alfa: ' + P.map((p, j) => cz(p[0]) + ' · ' + cz(w[j])).join(' + ') + '.', 'Součet všech tří musí být 1.', { tabs: [{ n: '', rows: [[h('')].concat(K.map(h)), wRow('váha kritéria', w), ...N.map((n, i) => [h(n)].concat(P.map(p => ({ v: ap(p[i], 2) }))))] }] });
}

/* ---------- teorie k testu ---------- */
// co k modelu patří [prvky, metody, řešení]; špatné možnosti se berou z modelů, se kterými se nepřekrývá
export const MODELS = {
  soustava: { n: 'soustavy lineárních rovnic', p: ['proměnné', 'koeficienty proměnných', 'hodnoty pravých stran'], me: ['Jordanova eliminační metoda', 'Gaussova eliminační metoda'], r: ['hodnoty proměnných'] },
  lp: { n: 'úlohy lineárního programování', p: ['proměnné', 'účelová funkce', 'omezující podmínky', 'podmínky nezápornosti', 'koeficienty proměnných', 'hodnoty pravých stran'], me: ['simplexový algoritmus', 'grafické řešení'], r: ['optimální řešení', 'alternativní řešení', 'hodnoty proměnných'] },
  doprava: { n: 'dopravní úlohy', p: ['dodavatelé', 'spotřebitelé', 'kapacity', 'požadavky', 'trasy', 'ohodnocení tras', 'účelová funkce'], me: ['indexová metoda', 'Vogelova aproximační metoda', 'MODI metoda'], r: ['výchozí řešení', 'optimální řešení', 'alternativní řešení'] },
  okruh: { n: 'okružního problému', p: ['místa', 'ohodnocení tras', 'účelová funkce'], me: ['metoda nejbližšího souseda', 'Vogelova aproximační metoda'], r: ['přibližné řešení', 'optimální řešení'] },
  hra: { n: 'maticové hry', p: ['hráči', 'strategie', 'výplaty'], me: ['nalezení sedlového bodu', 'výpočet smíšených strategií', 'analýza dominance'], r: ['rovnovážné strategie'] },
  rozhodovani: { n: 'rozhodování za rizika', p: ['rozhodovatel', 'neinteligentní hráč (příroda)', 'stavy okolností', 'pravděpodobnosti stavů okolností', 'výplaty'], me: ['EMV', 'EOL', 'analýza profilu rizika'], r: ['nejvýhodnější rozhodnutí'] },
  vav: { n: 'vícekriteriální analýzy variant', p: ['varianty', 'kritéria', 'kriteriální matice', 'preference kritérií', 'rozhodovatel'], me: ['metoda AHP', 'bodovací metoda', 'metoda pořadí', 'metoda váženého součtu', 'metoda aspiračních úrovní'], r: ['kompromisní varianta', 'nedominovaná varianta'] }
};
const FOREIGN = { soustava: ['hra', 'vav', 'rozhodovani', 'doprava'], lp: ['hra', 'vav', 'rozhodovani'], doprava: ['hra', 'vav', 'rozhodovani'], okruh: ['hra', 'vav', 'rozhodovani'], hra: ['doprava', 'soustava', 'vav'], rozhodovani: ['doprava', 'soustava', 'lp'], vav: ['doprava', 'soustava', 'hra'] };
const ASK = { p: ['Které součásti patří k modelu ', 'prvky'], me: ['Kterými metodami se řeší model ', 'metody'], r: ['Co je řešením modelu ', 'řešení'] };
export function theory(id, k) {
  const M0 = MODELS[id], ok = shuffled(M0[k]).slice(0, 5), bad = shuffled([...new Set(FOREIGN[id].flatMap(f => MODELS[f][k]))].filter(x => !M0[k].includes(x))).slice(0, Math.max(4, 8 - ok.length));
  return { ui: 'multi', kind: 'Vyber všechny správné', q: ASK[k][0] + M0.n + '?', o: ok.concat(bad), a: ok.map((_, i) => i), hint: 'Správných je ' + ok.length + '. Nejdřív vyřaď to, co patří k jinému typu úlohy.', ex: 'K modelu ' + M0.n + ' patří ' + ok.join(', ') + '.' };
}
const thItems = k => Object.keys(MODELS).map(id => m(ASK[k][1] + ': ' + MODELS[id].n, () => theory(id, k)));
export const TEORIE = {
  id: 'te', name: 'Teorie k testu', desc: 'Otázky s více správnými odpověďmi, na kterých se v testu dají rychle získat body. Co k čemu patří, jaká metoda na co a co je řešení.', lessons: [
    { id: 'te1', name: 'Co patří k modelu', intro: [
      { h: 'Každý model má svoje slova', p: 'V testu dostaneš dlouhý seznam a vybíráš **všechny** správné. Pomůže představit si tabulku toho modelu a projít, co je v řádcích, ve sloupcích a uvnitř.' },
      { h: 'Kdo kam patří', p: '**Hráči, strategie, výplaty:** hry. **Stavy okolností, příroda:** rozhodování. **Varianty, kritéria, preference:** vícekriteriální analýza. **Dodavatelé, spotřebitelé, trasy:** doprava. **Místa a ohodnocení tras:** okružní problém. **Účelová funkce, omezující podmínky, nezápornost:** všechny optimalizační úlohy.' }
    ], items: thItems('p') },
    { id: 'te2', name: 'Která metoda na co', intro: [
      { h: 'Rychlá mapa', p: 'Soustavy: **Jordan, Gauss**. Lineární programování: **simplex**, pro dvě proměnné graf. Doprava: **indexová, Vogel, MODI**. Okruhy: **nejbližší soused, Vogel, Mayer** (víc okruhů).' },
      { h: 'Rozhodování a hry', p: 'Hry: **sedlový bod, smíšené strategie, dominance**. Nejistota: **maximax, Wald, Laplace, Hurwicz, Savage**. Riziko: **EMV, EOL, profil rizika**. Kritéria: **AHP, pořadí, bodovací, vážený součet, aspirační úrovně**.' }
    ], items: thItems('me').concat(mc('Kterou metodou rozdělíš místa mezi víc aut?', ['Mayerovou metodou', 'MODI metodou', 'Metodou AHP', 'Indexovou metodou'], 0, 'Mayerova metoda patří k víceokruhovému problému.')) },
    { id: 'te3', name: 'Co je řešení', intro: [
      { h: 'Každý model končí jinak', p: 'Soustava dá **hodnoty proměnných**. Optimalizace dá **optimální**, případně **alternativní** nebo **suboptimální** řešení. Okružní problém většinou jen **přibližné**. Hra dá **rovnovážné strategie**, rozhodování **nejvýhodnější rozhodnutí** a kritéria **kompromisní variantu**.' },
      { h: 'Ideální není řešení', p: 'Ideální a bazální varianta jsou jen hranice. Ideální varianta většinou neexistuje, takže ji nejde doporučit.' }
    ], items: thItems('r').concat(
      mc('Co je suboptimální řešení?', ['Přípustné řešení, které je horší než optimální', 'Nepřípustné řešení', 'Druhé optimální řešení', 'Řešení se zápornými proměnnými'], 0, 'Dá se použít, jen není nejlepší. Vybírá se třeba tehdy, když má jiné výhody.'),
      mc('Co je alternativní řešení?', ['Jiné řešení se stejnou hodnotou účelové funkce', 'Horší řešení', 'Řešení bez podmínek nezápornosti', 'Přibližné řešení'], 0, 'V tabulce ho poznáš podle nuly u proměnné mimo bázi.')) },
    { id: 'te4', name: 'Pojmy z algebry a optimalizace', intro: [
      { h: 'Grupa, okruh, těleso', p: '**Grupa** je množina s jednou operací, která je uzavřená, asociativní, má neutrální prvek a ke každému prvku inverzní. Komutativní grupě se říká **Abelova**. **Okruh** má operace dvě, sčítání a násobení. **Těleso** je okruh, kde jde i dělit čímkoliv kromě nuly, třeba reálná čísla.' },
      { h: 'Vektorový prostor', p: 'Množina prvků, které jde sčítat a násobit číslem, aniž bys z ní vypadl.' },
      { h: 'Extrémy', p: '**Volný extrém** hledáš bez omezení: derivace se rovná nule. **Vázaný extrém** má podmínku ve tvaru rovnice a řeší se **Lagrangeovou funkcí** L = f + λ · g.' },
      { h: 'Dualita', p: 'Ke každé maximalizační úloze patří minimalizační. Mají stejnou optimální hodnotu a z tabulky jedné přečteš řešení druhé.' }
    ], items: [
      mc('Co musí mít každý prvek grupy?', ['Inverzní prvek', 'Druhou mocninu', 'Bázi', 'Kladnou hodnotu'], 0, 'Ke každému prvku existuje jiný, se kterým dá neutrální prvek. U sčítání je to opačné číslo.'),
      mc('Jaký je neutrální prvek u sčítání matic?', ['Nulová matice', 'Jednotková matice', 'Inverzní matice', 'Transponovaná matice'], 0, 'A + 0 = A. Jednotková matice je neutrální u násobení.'),
      mc('Tvoří celá čísla se sčítáním grupu?', ['Ano', 'Ne, chybí neutrální prvek', 'Ne, chybí inverzní prvky', 'Ne, sčítání není asociativní'], 0, 'Neutrální je 0 a k číslu a je inverzní −a.'),
      mc('Tvoří přirozená čísla 1, 2, 3, … se sčítáním grupu?', ['Ne, chybí neutrální a inverzní prvky', 'Ano', 'Ano, ale jen Abelovu', 'Ne, součet by nebyl přirozené číslo'], 0, 'Nula ani záporná čísla mezi nimi nejsou.'),
      mc('Čím se těleso liší od okruhu?', ['Každý nenulový prvek má inverzní prvek i pro násobení', 'Má jen jednu operaci', 'Nemá nulu', 'Sčítání není komutativní'], 0, 'Díky tomu se v tělese dá dělit.'),
      mc('K čemu slouží Lagrangeova funkce?', ['K hledání vázaného extrému', 'K výpočtu hodnosti matice', 'K řešení maticové hry', 'K určení vah kritérií'], 0, 'Podmínka se přidá do funkce násobená číslem λ.'),
      m('Volný extrém', () => { const a = one([1, 2, 3]), x = nz1(), c = R(-5, 9); return g(FN, 'Najdi minimum funkce f(x) = ' + (a > 1 ? a : '') + 'x² ' + (x < 0 ? '+ ' : '− ') + Math.abs(2 * a * x) + 'x ' + (c < 0 ? '− ' + -c : '+ ' + c) + '.', [[h('x ='), inp(x)], [h('f(x) ='), inp(a * x * x - 2 * a * x * x + c)]], 'Derivace je ' + 2 * a + 'x ' + (x < 0 ? '+ ' : '− ') + Math.abs(2 * a * x) + '. Polož ji rovnu nule.', 'Druhá derivace je ' + 2 * a + ', kladná, takže je to minimum.'); }),
      m('Vázaný extrém', () => { const s = R(3, 12) * 2; return g(FN, 'Najdi maximum f(x, y) = x · y za podmínky x + y = ' + s + '.', [[h('x ='), inp(s / 2)], [h('y ='), inp(s / 2)], [h('f ='), inp(s * s / 4)]], 'L = x · y + λ · (x + y − ' + s + '). Derivace podle x dá y + λ = 0, podle y dá x + λ = 0, takže x = y.', 'Ze všech obdélníků se stejným obvodem má největší plochu čtverec.'); }),
      mc('Úloha má lineární účelovou funkci i omezení. Jak se jmenuje?', ['Úloha lineárního programování', 'Úloha nelineárního programování', 'Maticová hra', 'Volný extrém'], 0, 'Stačí jediný nelineární člen, třeba x², a je to nelineární programování.')
    ] }
  ]
};
function nz1() { return one([-4, -3, -2, -1, 1, 2, 3, 4, 5]); }

/* ---------- zkouška nanečisto ---------- */
let X = null;
function exam() {
  const lp = lpGen({ rels: [0, 0, 0], steps: [2, 3], den: 4 }), st = last(simplex(lp)), v = values(st), z = zc(st);
  const win = R(0, 1), other = lp.rows.map(r => Math.max(5, r.b + one([-6, -4, 5, 7]))), U = until(() => [M(1, 3, 10, 50)[0], M(1, 3, 10, 50)[0]], U => mean(U[win]) > mean(U[1 - win]) && Math.min(...U[win]) !== mean(U[win]));
  const K = ['cena', 'náročnost', 'trvanlivost'], C = saaty(3), P = until(() => K.map(() => share(3)), P => { const s = [0, 1, 2].map(i => P.reduce((t, p, k) => t + p[i] * geoWeights(C).w[k], 0)).sort((a, b) => b - a); return P.flat().every(x => x > 0) && s[0] - s[1] > .03; });
  const G = game(3, 3, s => s.low < s.high), T = until(() => transport(3, 3), T => regular(T, greedy(T)) && greedyWalk(T)), dd = until(() => dist(5), D => far(D) && uniqNear(D, 0));
  X = { lp, st, v, z, win, res: win ? [other, lp.rows.map(r => r.b)] : [lp.rows.map(r => r.b), other], U, K, C, P, G, T, dd, extra: R(1, 6) * 5, th: shuffled(Object.keys(MODELS)) };
}
const greedyWalk = T => { try { const q = modiItem(T, greedy(T), 'x'); return !q.m.done(q.m.st); } catch (e) { return false; } };
const need = f => () => { if (!X) exam(); return f(X); };
const VAR = ['varianta 1', 'varianta 2'], PR = ['hrnek', 'váza', 'miska'];
const T0 = 'Keramická dílna peče hrnky (x₁) a vázy (x₂). ';
const lpText = x => T0 + 'Hrnek potřebuje ' + x.lp.rows.map((r, i) => r.a[0] + ' ' + ['kg hlíny', 'h točení', 'h pece'][i]).join(', ') + ', váza ' + x.lp.rows.map((r, i) => r.a[1] + ' ' + ['kg hlíny', 'h točení', 'h pece'][i]).join(', ') + '. Na den je k dispozici ' + x.lp.rows.map((r, i) => r.b + ' ' + ['kg hlíny', 'h točení', 'h pece'][i]).join(', ') + '. Tržba je ' + x.lp.c[0] + ' stokorun za hrnek a ' + x.lp.c[1] + ' stokorun za vázu. Dílna chce co největší tržby.';
const e = (q, pts, f) => ({ t: 'm', q, pts, gen: need(f) });
export const NANECISTO = {
  id: 'mz', name: 'Zkouška nanečisto', desc: 'Jeden příběh, úlohy na sebe navazují a na konci teorie. 100 minut, 100 bodů, minimum 60. Čísla jsou pokaždé jiná.', lessons: [
    { id: 'mz1', name: 'Keramická dílna', test: { min: 100, pass: 60 }, start: exam, intro: [
      { h: 'Jak to probíhá', p: 'Máš **100 minut** a na složení potřebuješ **60 bodů ze 100**. Vedle si otevři Excel, kalkulačku a papír, stejně jako u zkoušky.' },
      { h: 'Zaokrouhlování', p: 'Výsledky zaokrouhli na **dvě desetinná místa**. U skutečné zkoušky si přečti pokyny, bývá tam jedno.' },
      { h: 'Dvě možnosti', p: '**S kontrolou** uvidíš výsledek a vysvětlení po každé úloze a čas neběží. **Na čas** je to jako u zkoušky: vyhodnocení dostaneš až na konci.' }
    ], items: [
      e('Laplaceovo ohodnocení', 5, x => g(FN, 'Úloha 1. Urči ohodnocení obou variant podle Laplaceova pravidla.', VAR.map((n, i) => [h(n), inp(num(+mean(x.U[i]).toFixed(6)))]), 'Průměr řádku.', 'Laplace bere všechny stavy jako stejně pravděpodobné.', { text: 'Keramická dílna chce zvýšit výrobu a vybírá ze dvou variant zásobování. V tabulce je odhad růstu zisku v procentech podle zájmu zákazníků.', tabs: [{ n: '', rows: tab(['malý zájem', 'střední', 'velký'], VAR, x.U) }] })),
      e('Volba varianty', 5, x => g(FN, 'Úloha 2. Kterou variantu dílna podle Laplace zvolí a kolik bude mít k dispozici?', [[h('zvolí'), sel(VAR, x.win)], ...['hlína (kg)', 'točení (h)', 'pec (h)'].map((n, i) => [h(n), inp(x.res[x.win][i])])], 'Větší průměr vyhrává.', 'S těmihle zásobami se počítá v dalších úlohách.', { tabs: [{ n: 'Růst zisku v %', rows: tab(['malý zájem', 'střední', 'velký'], VAR, x.U) }, { n: 'Zásoby na den', rows: tab(['hlína (kg)', 'točení (h)', 'pec (h)'], VAR, x.res) }] })),
      e('Optimalizace výroby', 10, x => simplexItem(x.lp, 'Úloha 3. Najdi výrobní program s nejvyššími tržbami.', { text: lpText(x) })),
      e('Co a kolik vyrábět', 5, x => g(FN, 'Úloha 4. Popiš výsledek: kolik čeho vyrobit, kolik zbude a jaké budou tržby.', [[h('hrnky'), inp(x.v.x1)], [h('vázy'), inp(x.v.x2)], [h('zbyde hlíny'), inp(x.v.d1)], [h('zbyde točení'), inp(x.v.d2)], [h('zbyde pece'), inp(x.v.d3)], [h('tržby'), inp(objective(x.st))]], 'Kdo není v bázi, je nula.', 'Proměnné d jsou nevyužité zásoby.', { svg: simplexTable(x.st) })),
      e('Počet optimálních řešení', 5, x => pickOne(FO, 'Úloha 5. Kolik optimálních řešení model má?', ['Právě jedno', 'Dvě', 'Nekonečně mnoho', 'Žádné'], 0, 'Koukni na z − c mimo bázi.', 'Mimo bázi není žádná nula, řešení je jediné.', { svg: simplexTable(x.st) })),
      e('Další jednotka suroviny', 5, x => g(FN, 'Úloha 6. O kolik vzrostou tržby, když bude o jednotku víc (v rozsahu stability)?', ['hlíny', 'točení', 'pece'].map((n, i) => [h(n), inp(x.z[x.st.names.indexOf('d' + (i + 1))])]), 'Duální ceny jsou v řádku z − c pod d.', 'Co zbývá, nemá cenu přikupovat.', { svg: simplexTable(x.st) })),
      e('Váhy kritérií', 10, x => g(FN, 'Úloha 7. Dílna vybírá nový výrobek. Spočítej váhy kritérií Saatyho metodou.', weightRows(x.C, x.K, .0101), 'Geometrický průměr řádku ÷ součet průměrů.', 'Váhy dají dohromady 1.', sTab(x.C, x.K))),
      e('Doporučený výrobek', 10, x => { const w = geoWeights(x.C).w, s = PR.map((_, i) => x.P.reduce((t, p, k) => t + p[i] * w[k], 0)); return g(FN, 'Úloha 8. Dokonči AHP a doporuč nový výrobek.', PR.map((n, i) => [h(n), inp(ap(s[i], 2, .0101))]).concat([[h('doporučíš'), sel(PR, best(s)[0])]]), 'Vynásob váhu kritéria a dílčí váhu výrobku a sečti.', 'Do závěru napiš, podle jaké metody a s jakým výsledkem jsi vybíral.', { tabs: [{ n: 'Váhy', rows: [[h('')].concat(x.K.map(h)), wRow('váha kritéria', w), ...PR.map((n, i) => [h(n)].concat(x.P.map(p => ({ v: ap(p[i], 2) }))))] }] }); }),
      e('Hra s konkurencí', 5, x => { const s = saddle(x.G); return g(FN, 'Úloha 9. Dílna soupeří s hrnčířem ze sousední ulice, v matici je přírůstek jejích zákazníků v %. Urči ceny hry.', [[h('dolní cena'), inp(s.low)], [h('horní cena'), inp(s.high)], [h('sedlový bod'), sel(['ano', 'ne'], 1)]], 'Maximum z řádkových minim, minimum ze sloupcových maxim.', 'Ceny se liší, řešení je ve smíšených strategiích.', pay(x.G)); }),
      e('Nevyvážená doprava', 5, x => { const a = x.T.a.reduce((p, c) => p + c, 0); return g(FN, 'Úloha 10. Sklady mají ' + a + ' beden, obchody chtějí ' + (a + x.extra) + '. Jak úlohu vyvážíš?', [[h('přidáš fiktivního'), sel(['dodavatele', 'odběratele'], 0)], [h('množství'), inp(x.extra)], [h('sazba'), inp(0)]], 'Doplňuje se menší strana.', 'Zboží chybí, proto fiktivní dodavatel.'); }),
      e('Optimální rozvoz', 10, x => modiItem(x.T, greedy(x.T), 'Úloha 11. Dílna rozváží bedny ze tří skladů do tří obchodů. Výchozí plán je z indexové metody. Dotáhni ho do optima.')),
      e('Okruh po galeriích', 5, x => ({ ...nearItemFrom(x.dd), q: 'Úloha 12. Najdi okruh po galeriích metodou nejbližšího souseda, vyjeď z A.' })),
      e('Prvky modelu', 5, x => theory(x.th[0], 'p')), e('Metody řešení', 5, x => theory(x.th[1], 'me')), e('Prvky dalšího modelu', 5, x => theory(x.th[2], 'p')),
      e('Pojem řešení', 5, x => theory(one(['lp', 'doprava', 'vav']), 'r'))
    ] }
  ]
};
function nearItemFrom(D) { const t = neighbour(D, 0), N = letters.slice(0, D.length); return { ui: 'steps', kind: 'Projdi celou metodu', q: '', m: neighbourSteps(D, N, 0), fin: [[h('délka okruhu ='), inp(tourLen(D, t))]], hint: 'V řádku místa, kde jsi, hledej nejkratší cestu.', ex: t.map(i => N[i]).join(' → ') + ', ' + tourLen(D, t) + ' km.' }; }
