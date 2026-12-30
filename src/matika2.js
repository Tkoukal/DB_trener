/* Matika, druhá část: slovní úlohy na soustavy, vektory, inverzní matice, grafické řešení, simplex
   a dopravní úloha až do optima. Tvar zadání, které gen() vrací, čte src/mathui.js. */
import { R, nz, one, M, until, sub, mc, m, h, inp, asInputs, par, equation, sel, REL, transport, D, S, cname, maxOf, g, pickOne, shuffled } from './mathgen.js';
import { matAdd, matMul, transpose, rank, jordan, reduce, show, fr, add, mul, sub as minus, isZero, key, vogel, northWest, regular, potentials, tests, loop, theta, shift, cost, epsCells, simplex, simplexStart, zc, entering, leaving, omegas, pivot, pivotMoves, values, objective } from './math.js';
import { simplexTable, simplexSteps, indexSteps, modiSteps } from './mathsteps.js';

const E3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const FM = 'Dopočítej matici', FN = 'Doplň čísla', FO = 'Vyber správnou odpověď';
const mat = (q, pre, label, A, hint, ex) => g(FM, q, asInputs(A), hint, ex, { pre, label, mat: true });

/* ---------- matice: přídavky k lekcím 1–4 ---------- */
export const MORE = {
  ma1: [
    m('Rovnice s maticí', () => { const A = M(2, 2), X = M(2, 2, -5, 6); return mat('Najdi matici X, pro kterou platí A + X = B.', [{ n: 'A', m: A }, { n: 'B', m: matAdd(A, X) }], 'X', X, 'X = B − A, prvek po prvku.', 'Matici A převedeš na druhou stranu s opačným znaménkem.'); }),
    m('Transpozice a součet', () => { const A = M(2, 3, -3, 5), B = M(3, 2, -3, 5); return mat('Spočítej Aᵀ + B.', [{ n: 'A', m: A }, { n: 'B', m: B }], 'Aᵀ + B', matAdd(transpose(A), B), 'Nejdřív matici A překlop, potom sčítej. Výsledek je typu 3 × 2.', 'Bez transpozice by to sečíst nešlo, typy 2 × 3 a 3 × 2 se liší.'); }),
    m('Kombinace tří matic', () => { const A = M(2, 2, -3, 4), B = M(2, 2, -3, 4), C = M(2, 2, -3, 4); return mat('Spočítej 3A − 2B + C.', [{ n: 'A', m: A }, { n: 'B', m: B }, { n: 'C', m: C }], '3A − 2B + C', A.map((r, i) => r.map((x, j) => 3 * x - 2 * B[i][j] + C[i][j])), 'Levý horní prvek: 3 · ' + par(A[0][0]) + ' − 2 · ' + par(B[0][0]) + ' + ' + par(C[0][0]) + '.', 'Pozor na minus před 2B: záporný prvek se tím změní na plus.'); })
  ],
  ma2: [
    m('Součin 3 × 3', () => { const A = M(3, 3, -2, 4), B = M(3, 3, -2, 4); return mat('Spočítej A · B.', [{ n: 'A', m: A }, { n: 'B', m: B }], 'A · B', matMul(A, B), 'Levý horní prvek: ' + A[0].map((x, k) => par(x) + ' · ' + par(B[k][0])).join(' + ') + '.', 'Devět prvků, každý je jeden řádek krát jeden sloupec.'); }),
    m('Druhá mocnina matice', () => { const A = M(2, 2, -3, 4); return mat('Spočítej A².', [{ n: 'A', m: A }], 'A²', matMul(A, A), 'A² je A · A, ne umocněné jednotlivé prvky.', 'Častá chyba je umocnit každý prvek zvlášť. Mocnina matice je součin.'); }),
    m('Spotřeba materiálu', () => { const A = [[R(2, 6), R(1, 4), R(1, 5)], [R(1, 5), R(2, 6), R(0, 3)]], p = [[R(2, 9) * 10], [R(2, 9) * 10], [R(2, 9) * 10]]; return g(FN, 'Kolik dřeva a kolik kovu je potřeba na celý plán? Je to součin matice spotřeby a vektoru výroby.', [[h('dřevo'), inp(matMul(A, p)[0][0])], [h('kov'), inp(matMul(A, p)[1][0])]], 'Dřevo: ' + A[0].map((x, i) => x + ' · ' + p[i][0]).join(' + ') + '.', 'Tohle je důvod, proč se matice násobí řádek krát sloupec.', { text: 'V prvním řádku matice je spotřeba dřeva, ve druhém kovu na jeden stůl, židli a polici. Ve vektoru je plánovaný počet kusů.', pre: [{ n: 'Spotřeba na kus', m: A }, { n: 'Plán výroby', m: p }] }); }),
    mc('Co udělá násobení jednotkovou maticí, tedy A · E?', ['Matice A se nezmění', 'Vyjde nulová matice', 'Vyjde inverzní matice', 'Matice A se transponuje'], 0, 'Jednotková matice má na diagonále jedničky a jinde nuly. Při násobení se chová jako číslo 1.'),
    m('Oba součiny', () => { const [A, B] = until(() => [M(2, 2, -2, 4), M(2, 2, -2, 4)], ([a, b]) => String(matMul(a, b)) !== String(matMul(b, a))); return g(FN, 'Spočítej levý horní prvek součinu A · B a potom B · A.', [[h('A · B'), inp(matMul(A, B)[0][0])], [h('B · A'), inp(matMul(B, A)[0][0])]], 'U B · A bereš první řádek matice B a první sloupec matice A.', 'Součiny A · B a B · A se tady liší. Na pořadí záleží.', { pre: [{ n: 'A', m: A }, { n: 'B', m: B }] }); })
  ],
  ma3: [
    m('Soustava s neceločíselným řešením', () => { const sol = [fr(nz(-5, 7), 2), nz(-3, 4), fr(nz(-5, 7), 2)], A = until(() => M(3, 3, -2, 4), A => rank(A, 3) === 3 && A.every(r => r.filter(Boolean).length > 1 && r.reduce((s, a, j) => add(s, mul(a, sol[j])), fr(0)).d === 1)), Q = A.map(r => r.concat(r.reduce((s, a, j) => add(s, mul(a, sol[j])), fr(0)).n)); return jord(Q, sol, 'Zlomky se nelekej, na papíře i v Excelu se s nimi počítá stejně.'); }),
    m('Soustava s nulou na diagonále', () => { const sol = [nz(-3, 5), nz(-3, 5), nz(-3, 5)], A = until(() => { const A = M(3, 3, -2, 4); A[0][0] = 0; return A; }, A => rank(A, 3) === 3 && A.every(r => r.filter(Boolean).length > 1)); return jord(rhs(A, sol), sol, 'V prvním řádku je u x₁ nula, takže tam pivot být nemůže. Vyber jedničku z jiného řádku.'); }),
    m('Velká čísla ze zadání', () => { const sol = [R(2, 9), R(2, 9), R(2, 9)], A = until(() => M(3, 3, 1, 9), A => rank(A, 3) === 3); return jord(rhs(A, sol), sol, 'Tak nějak vypadá soustava ze slovní úlohy. Zkoušku uděláš dosazením do rovnic.'); }),
    m('Který prvek může být pivot', () => { const B = [[1, nz(-3, 4), nz(-3, 4), R(1, 9)], [0, 0, nz(-3, 5), R(1, 9)], [0, nz(-4, 5), nz(-3, 4), R(1, 9)]]; return pickOne(FO, 'První sloupec je hotový. Které číslo bude pivot pro druhý sloupec?', ['a₃₂ = ' + B[2][1], 'a₂₂ = 0', 'a₁₂ = ' + B[0][1], 'a₂₃ = ' + B[1][2]], 0, 'Nula být pivotem nemůže a první řádek už jednou řídící byl.', 'Z a₂₂ to nejde, je tam nula. Ve třetím řádku je číslo nenulové, takže si řádky klidně prohoď.', { pre: [{ n: '', m: B, bar: 3 }] }); })
  ],
  ma4: [
    m('Kolik parametrů', () => { const n = R(3, 6), r = R(1, n - 1); return g(FN, 'Soustava má ' + n + (n > 4 ? ' neznámých' : ' neznámé') + ' a h(A) = h(A | b) = ' + r + '. Kolik neznámých si můžeš zvolit jako parametr?', [[h('parametrů'), inp(n - r)]], 'Počet neznámých mínus hodnost.', n + ' − ' + r + ' = ' + (n - r) + '. Zbylé neznámé se z parametrů dopočítají.'); }),
    m('Hodnost bez eliminace na papíře', () => { const r = R(1, 3), A = until(() => { const a = M(1, 3, -3, 4)[0], b = M(1, 3, -3, 4)[0], c = M(1, 3, -3, 4)[0], k = nz(-2, 3), l = nz(-2, 2); return r === 1 ? [a, a.map(x => k * x || 0), a.map(x => l * x || 0)] : r === 2 ? [a, b, a.map((x, i) => x * k + b[i])] : [a, b, c]; }, A => rank(A, 3) === r && A.every(x => x.some(Boolean))); return g(FN, 'Urči hodnost matice A.', [[h('h(A) ='), inp(r)]], 'Zkus, jestli není některý řádek násobkem jiného nebo součtem násobků ostatních.', r === 3 ? 'Žádný řádek se nedá složit z ostatních, všechny tři jsou nezávislé.' : r === 1 ? 'Všechny řádky jsou násobkem prvního.' : 'Třetí řádek se dá složit z prvních dvou, po eliminaci z něj budou samé nuly.', { pre: [{ n: 'A', m: A }] }); }),
    m('Pro které číslo nemá soustava řešení', () => { const a = [nz(-3, 4), nz(-3, 4)], k = one([2, 3, -2]), b = nz(-5, 8), q = k * b; return g(FN, 'Pro jakou hodnotu p má soustava nekonečně mnoho řešení?', [[h('p ='), inp(q)]], 'Druhá rovnice má levou stranu ' + show(k) + 'krát větší než první. Aby byla stejná celá, musí to platit i vpravo.', 'Pro p = ' + show(q) + ' je druhá rovnice jen násobek první. Pro každé jiné p si rovnice odporují a řešení není žádné.', { eqs: [equation([a[0], a[1], b]), equation([k * a[0], k * a[1], 0]).replace(/0$/, 'p')] }); }),
    m('Obecné řešení s parametrem', () => { const c1 = nz(-4, 4), c2 = nz(-4, 4), b1 = R(-5, 9), b2 = R(-5, 9); return g(FN, 'Soustava má nekonečně mnoho řešení. Zvol x₃ = t a dopiš, čemu se rovnají ostatní neznámé.', [[h('x₁ ='), inp(b1), h('+'), inp(-c1), h('· t')], [h('x₂ ='), inp(b2), h('+'), inp(-c2), h('· t')], [h('x₃ ='), { v: 't' }, h(''), { v: '' }, h('')]], 'První řádek říká x₁ + ' + par(c1) + ' · x₃ = ' + show(b1) + '. Člen s x₃ převeď doprava.', 'Při převodu na druhou stranu se mění znaménko u t.', { pre: [{ n: 'Po eliminaci', m: [[1, 0, c1, b1], [0, 1, c2, b2], [0, 0, 0, 0]], bar: 3 }] }); }),
    m('Jedno konkrétní řešení', () => { const c1 = nz(-3, 3), c2 = nz(-3, 3), b1 = R(-4, 9), b2 = R(-4, 9), t = nz(-2, 3); return g(FN, 'Obecné řešení je x₁ = ' + show(b1) + ' + ' + par(c1) + 't, x₂ = ' + show(b2) + ' + ' + par(c2) + 't, x₃ = t. Vypiš řešení pro t = ' + show(t) + '.', [[h('x₁ ='), inp(b1 + c1 * t)], [h('x₂ ='), inp(b2 + c2 * t)], [h('x₃ ='), inp(t)]], 'Za t dosaď ' + show(t) + '.', 'Pro každé t vyjde jiné řešení, proto jich je nekonečně mnoho.'); })
  ],
  dp1: [
    m('Tabulka s fiktivním dodavatelem', () => { const T = short(3, 3); return g(FN, 'Úloha je vyvážená fiktivním dodavatelem VDF. Kolik má kapacitu a jaké má sazby?', [[h('kapacita VDF'), inp(T.a[T.fict])], [h('sazba'), inp(0)], [h('polí obsadit'), inp(T.a.length + T.b.length - 1)]], 'Součet požadavků je ' + T.b.reduce((a, b) => a + b, 0) + ', skuteční dodavatelé mají ' + T.a.slice(0, -1).reduce((a, b) => a + b, 0) + '.', 'Fiktivní řádek se počítá do rozměru tabulky, takže zvýší i počet obsazených polí.', { tabs: [{ n: '', rows: [[h('')].concat(T.b.map((_, j) => h(S(j))), h('kapacita')), ...T.c.slice(0, -1).map((r, i) => [h(D(i))].concat(r.map(v => ({ v })), { v: T.a[i] })), [h('požadavek')].concat(T.b.map(v => ({ v })), { v: '' })] }] }); }),
    mc('Co znamená množství v řádku fiktivního dodavatele?', ['Tolik odběrateli ve skutečnosti nepřijde', 'Tolik se převeze zadarmo', 'Tolik zůstane na skladě dodavatele', 'Je to chyba výpočtu'], 0, 'Fiktivní dodavatel nic nemá. Odběratel, kterému „veze“, dostane o tolik méně, než chtěl.')
  ]
};
function rhs(A, sol) { return A.map(r => r.concat(r.reduce((s, a, j) => s + a * sol[j], 0))); }
function jord(Q, sol, ex) { return { ui: 'jordan', kind: 'Vyřeš soustavu klikáním', q: 'Vyřeš soustavu a zapiš výsledek.', eqs: Q.map(equation), start: Q, n: sol.length, sol, hint: 'Každý řádek i sloupec neznámé vyber jako pivot jen jednou.', ex }; }

/* ---------- soustavy ze slovních úloh ---------- */
// { text, names, eqs: [[název, koeficienty, pravá strana]], sol, unit }
const WORDS = [
  ['Tři podílníci', () => { const p = [1, 2, 3].map(() => R(2, 9)), r = shuffled([2, 3, 4, 5]).slice(0, 2), s = p[0] + p[1] + p[2], k = p[2] - p[0];
    return { text: 'Tři sourozenci si koupili chatu za ' + s * 100 + ' tis. Kč. Petra a Hugo si na svou část půjčili: Petra za ' + r[0] + ' % ročně, Hugo za ' + r[1] + ' % ročně, dohromady platí na úrocích ' + (p[0] * r[0] + p[1] * r[1]) + ' tis. Kč za rok. Iva nic nepůjčovala a dala o ' + Math.abs(k) * 100 + ' tis. Kč ' + (k >= 0 ? 'víc' : 'méně') + ' než Petra.', names: ['Petra', 'Hugo', 'Iva'], unit: 'stovky tisíc Kč', note: 'Počítej ve stovkách tisíc, tedy celá chata je ' + s + '. Úrok 1 % ze sta tisíc je 1 tisíc.', eqs: [['celkem', [1, 1, 1], s], ['úroky', [r[0], r[1], 0], p[0] * r[0] + p[1] * r[1]], ['rozdíl', [-1, 0, 1], k]], sol: p }; }],
  ['Směna na linkách', () => { const x = [R(3, 9), R(2, 8)], a = [R(20, 40), R(41, 60)], w = [R(2, 4), R(5, 7)];
    return { text: 'Stará linka zabalí ' + a[0] + ' krabic za hodinu a potřebuje ' + w[0] + ' lidi. Nová zabalí ' + a[1] + ' krabic za hodinu a potřebuje ' + w[1] + ' lidí. Za směnu se zabalilo ' + (a[0] * x[0] + a[1] * x[1]) + ' krabic a odpracovalo ' + (w[0] * x[0] + w[1] * x[1]) + ' člověkohodin.', names: ['stará', 'nová'], unit: 'hodiny', note: 'Neznámé jsou hodiny, kdy linky běžely.', eqs: [['krabice', a, a[0] * x[0] + a[1] * x[1]], ['lidi', w, w[0] * x[0] + w[1] * x[1]]], sol: x }; }],
  ['Směs kávy', () => { const x = [R(2, 8), R(2, 8), R(2, 8)], c = [R(20, 26) * 10, R(28, 34) * 10, R(36, 45) * 10], s = x[0] + x[1] + x[2];
    return { text: 'Pražírna namíchala ' + s + ' kg směsi ze tří druhů kávy: brazilská stojí ' + c[0] + ' Kč, kolumbijská ' + c[1] + ' Kč a etiopská ' + c[2] + ' Kč za kilo. Suroviny stály celkem ' + c.reduce((t, v, i) => t + v * x[i], 0) + ' Kč. ' + (x[2] >= x[1] ? 'Etiopské je o ' + (x[2] - x[1]) + ' kg víc než kolumbijské.' : 'Etiopské je o ' + (x[1] - x[2]) + ' kg méně než kolumbijské.'), names: ['brazilská', 'kolumbijská', 'etiopská'], unit: 'kg', note: 'Neznámé jsou kila jednotlivých druhů.', eqs: [['hmotnost', [1, 1, 1], s], ['cena', c, c.reduce((t, v, i) => t + v * x[i], 0)], ['rozdíl', [0, -1, 1], x[2] - x[1]]], sol: x }; }],
  ['Vstupné', () => { const x = [R(3, 12) * 10, R(3, 12) * 10], c = [R(12, 25) * 10, R(5, 10) * 10];
    return { text: 'Na koncert přišlo ' + (x[0] + x[1]) + ' lidí. Dospělý platil ' + c[0] + ' Kč, student ' + c[1] + ' Kč a v pokladně je ' + (c[0] * x[0] + c[1] * x[1]) + ' Kč.', names: ['dospělí', 'studenti'], unit: 'počet', note: 'Jedna rovnice hlídá lidi, druhá peníze.', eqs: [['lidé', [1, 1], x[0] + x[1]], ['peníze', c, c[0] * x[0] + c[1] * x[1]]], sol: x }; }],
  ['Plné vytížení strojů', () => { const x = [R(2, 9), R(2, 9), R(2, 9)], A = until(() => M(3, 3, 1, 6), A => rank(A, 3) === 3), b = matMul(A, x.map(v => [v]));
    return { text: 'Dílna vyrábí tři typy lamp: stolní, stojací a závěsnou. Řezání jim trvá po řadě ' + A[0].join(', ') + ' h, lakování ' + A[1].join(', ') + ' h a montáž ' + A[2].join(', ') + ' h. Všechny stroje mají být využité přesně: řezání ' + b[0][0] + ' h, lakování ' + b[1][0] + ' h, montáž ' + b[2][0] + ' h.', names: ['stolní', 'stojací', 'závěsná'], unit: 'kusy', note: 'Přesně znamená rovnost, proto je to soustava rovnic a ne simplex.', eqs: [['řezání', A[0], b[0][0]], ['lakování', A[1], b[1][0]], ['montáž', A[2], b[2][0]]], sol: x }; }]
];
export const wordItem = w => g('Sestav a vyřeš soustavu', 'Přepiš zadání do rovnic a spočítej neznámé (' + w.unit + ').', [[h('')].concat(w.names.map((n, i) => h('x' + sub(i + 1) + ' ' + n)), h('=')), ...w.eqs.map(e => [h(e[0])].concat(e[1].map(inp), inp(e[2]))), [h('řešení')].concat(w.sol.map(inp), { v: '' })], w.note, 'Hotová soustava: ' + w.eqs.map(e => equation(e[1].concat(e[2]))).join('; ') + '. Řešení vždycky dosaď zpátky do textu.', { text: w.text });

const inverse = A => { const n = A.length, Q = reduce(A.map((r, i) => r.concat(A.map((_, j) => i === j ? 1 : 0))), n); return Q.map(r => r.slice(n)); };
const det2 = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
const vec = v => '(' + v.map(show).join('; ') + ')';
const combo = (n = 3) => { const a = M(1, n, -3, 4)[0], b = M(1, n, -3, 4)[0], k = nz(-2, 3), l = nz(-2, 3); return { a, b, k, l, c: a.map((x, i) => k * x + l * b[i]) }; };
export const MA_LESSONS = [
  { id: 'ma5', name: 'Soustavy ze slovních úloh', intro: [
    { h: 'Jak z textu udělat rovnice', p: '**1.** Pojmenuj neznámé, tedy to, na co se úloha ptá. **2.** Každá věta s „dohromady“, „celkem“ nebo „o tolik víc“ je jedna rovnice. **3.** Rovnic potřebuješ tolik, kolik je neznámých.' },
    { h: 'O kolik víc', p: 'Věta „Iva dala o 200 víc než Petra“ je rovnice Iva − Petra = 200. Kdo má víc, stojí s plusem.', code: 'x₁ + x₂ + x₃ = 21       celkem\n0,01x₁ + 0,016x₂ = 0,156   úroky' },
    { h: 'Hlídej jednotky', p: 'Když je dědictví v milionech a úrok v tisících, převeď to na stejnou jednotku dřív, než začneš počítat. Na tomhle se ve zkoušce ztrácí body.' }
  ], items: [
    mc('„Jana má o 5 víc než Karel.“ Jana je x₁, Karel x₂. Která rovnice sedí?', ['x₁ − x₂ = 5', 'x₂ − x₁ = 5', 'x₁ + x₂ = 5', 'x₁ = 5x₂'], 0, 'Jana má víc, takže od jejího čísla odečteš Karlovo a zbyde 5.'),
    mc('Úrok 1,6 % ročně z částky x₂. Jaký koeficient bude v rovnici u x₂, když je úrok ve stejných jednotkách jako částka?', ['0,016', '1,6', '0,16', '16'], 0, '1,6 % je 1,6 ÷ 100 = 0,016.'),
    ...WORDS.map(([n, f]) => m(n, () => wordItem(f())))
  ] },
  { id: 'ma6', name: 'Vektory, závislost a báze', intro: [
    { h: 'Lineární kombinace', p: 'Vektory vynásobíš čísly a sečteš. Vektor **w = 2u − 3v** je lineární kombinace vektorů u a v.' },
    { h: 'Závislé a nezávislé', p: 'Vektory jsou **závislé**, když se dá aspoň jeden složit z ostatních. Zjistíš to hodností: napiš je do řádků matice a když je hodnost menší než počet vektorů, jsou závislé.' },
    { h: 'Báze a dimenze', p: '**Báze** je sada nezávislých vektorů, ze kterých složíš každý vektor prostoru. Počet vektorů v bázi je **dimenze**. Prostor trojic čísel má dimenzi 3.' }
  ], items: [
    mc('Jak vyjádříš každý vektor vektorového prostoru?', ['Jako lineární kombinaci vektorů báze', 'Jako dimenzi prostoru', 'Jako součin všech vektorů', 'Jako hodnost matice'], 0, 'Právě k tomu báze je.'),
    mc('Můžou být 4 vektory o třech složkách lineárně nezávislé?', ['Ne, nikdy', 'Ano, vždycky', 'Ano, když žádný není nulový', 'Ano, když jsou kolmé'], 0, 'Prostor má dimenzi 3, víc než tři nezávislé vektory v něm nejsou.'),
    m('Lineární kombinace', () => { const { a, b, k, l, c } = combo(); return g(FN, 'u = ' + vec(a) + ', v = ' + vec(b) + '. Spočítej ' + show(k) + 'u + ' + par(l) + 'v.', [[h('výsledek')].concat(c.map(inp))], 'První složka: ' + show(k) + ' · ' + par(a[0]) + ' + ' + par(l) + ' · ' + par(b[0]) + '.', 'Počítá se složka po složce.'); }),
    m('Najdi koeficienty kombinace', () => { const q = until(() => combo(2), q => rank([q.a, q.b], 2) === 2); return { ui: 'jordan', kind: 'Vyřeš klikáním', q: 'Vyjádři w = ' + vec(q.c) + ' jako x₁ · u + x₂ · v, kde u = ' + vec(q.a) + ' a v = ' + vec(q.b) + '.', eqs: [], start: [0, 1].map(i => [q.a[i], q.b[i], q.c[i]]), n: 2, sol: [q.k, q.l], hint: 'Vektory u a v jsou ve sloupcích, w na pravé straně.', ex: 'Hledání koeficientů je obyčejná soustava rovnic.' }; }),
    ...['Závislé, nebo nezávislé', 'Ještě jednou závislost'].map(t => m(t, () => { const dep = Math.random() < .5, A = until(() => { const q = combo(); return [q.a, q.b, dep ? q.c : M(1, 3, -3, 5)[0]]; }, A => rank(A, 3) === (dep ? 2 : 3)); return pickOne('Rozhodni', 'Jsou vektory v řádcích matice lineárně závislé?', ['Ano, jsou závislé', 'Ne, jsou nezávislé'], dep ? 0 : 1, 'Zjisti hodnost. Tři nezávislé vektory mají hodnost 3.', 'Hodnost je ' + (dep ? 2 : 3) + ', vektory jsou 3.', { pre: [{ n: '', m: A }], fixed: true }); })),
    m('Doplň závislý vektor', () => { const a = [nz(-3, 4), nz(-3, 4), nz(-3, 4)], k = one([-3, -2, 2, 3]); return g(FN, 'Doplň vektor v tak, aby byl s u = ' + vec(a) + ' lineárně závislý.', [[h('v ='), { v: k * a[0] }, inp(k * a[1]), inp(k * a[2])]], 'Dva vektory jsou závislé, když je jeden násobkem druhého. Kolikrát se zvětšila první složka?', 'v = ' + show(k) + ' · u.'); }),
    m('Dimenze', () => { const r = R(1, 3), A = until(() => { const { a, b, c } = combo(); return r === 1 ? [a, a.map(x => 2 * x), a.map(x => -x || 0)] : r === 2 ? [a, b, c] : [a, b, M(1, 3, -3, 5)[0]]; }, A => rank(A, 3) === r); return g(FN, 'Jakou dimenzi má prostor, který tvoří všechny kombinace vektorů v řádcích?', [[h('dimenze'), inp(r)]], 'Dimenze je počet nezávislých vektorů, tedy hodnost.', 'h = ' + r + ', nezávislých vektorů je ' + r + '.', { pre: [{ n: '', m: A }] }); })
  ] },
  { id: 'ma7', name: 'Inverzní matice', intro: [
    { h: 'Co to je', p: 'Inverzní matice A⁻¹ je pro matice to, co převrácené číslo pro čísla: **A · A⁻¹ = E**. Má ji jen čtvercová matice s plnou hodností, říká se jí **regulární**.' },
    { h: 'Jak ji spočítat', p: 'Vedle matice A napiš jednotkovou matici a dělej Jordanovu eliminaci, dokud nebude vlevo E. Co vznikne vpravo, je A⁻¹.', code: '| 2 1 | 1 0 |      | 1 0 |  1 −1 |\n| 1 1 | 0 1 |  →   | 0 1 | −1  2 |' },
    { h: 'K čemu je', p: 'Soustavu A · x = b vyřešíš jako **x = A⁻¹ · b**. Vyplatí se, když se mění jen pravá strana. V Excelu na to jsou funkce INVERZE a SOUČIN.MATIC.' }
  ], items: [
    mc('Která matice nemá inverzní matici?', ['Čtvercová s hodností menší než počet řádků', 'Jednotková', 'Každá se zápornými čísly', 'Každá 3 × 3'], 0, 'Taková matice se jmenuje singulární. Při eliminaci v ní vyjde nulový řádek.'),
    mc('Čemu se rovná A · A⁻¹?', ['Jednotkové matici', 'Nulové matici', 'Matici A', 'Číslu 1'], 0, 'Výsledek je matice s jedničkami na diagonále.'),
    m('Přečti inverzní matici', () => { const A = until(() => M(2, 2, -3, 4), A => Math.abs(det2(A)) === 1), I = inverse(A), Q = [[1, 0, ...I[0]], [0, 1, ...I[1]]]; return pickOne(FO, 'Eliminace matice (A | E) je hotová. Co je vpravo od čáry?', ['Inverzní matice A⁻¹', 'Řešení soustavy', 'Transponovaná matice', 'Hodnost matice A'], 0, 'Vlevo vznikla jednotková matice.', 'Vpravo je A⁻¹, ověříš ji součinem A · A⁻¹ = E.', { pre: [{ n: 'Na začátku', m: A.map((r, i) => r.concat(i ? [0, 1] : [1, 0])), bar: 2 }, { n: 'Na konci', m: Q, bar: 2 }] }); }),
    m('Inverzní matice 2 × 2', () => { const A = until(() => M(2, 2, -3, 5), A => Math.abs(det2(A)) === 1); return mat('Spočítej A⁻¹.', [{ n: 'A', m: A }], 'A⁻¹', inverse(A), 'Napiš (A | E) a dělej eliminaci. První řádek vyděl ' + (A[0][0] ? 'číslem ' + show(A[0][0]) : 'až po prohození řádků') + '.', 'Zkouška: A · A⁻¹ musí dát jednotkovou matici.'); }),
    m('Inverzní matice se zlomky', () => { const A = until(() => M(2, 2, -3, 5), A => [2, 4].includes(Math.abs(det2(A)))); return mat('Spočítej A⁻¹. Zlomky piš jako 1/2 nebo 0,5.', [{ n: 'A', m: A }], 'A⁻¹', inverse(A), 'Napiš (A | E) a dělej eliminaci.', 'Pro kontrolu: u matice 2 × 2 prohodíš čísla na diagonále, u druhých dvou změníš znaménko a všechno vydělíš číslem ' + show(det2(A)) + ' (determinant).'); }),
    m('Soustava přes inverzní matici', () => { const A = until(() => M(2, 2, -3, 4), A => Math.abs(det2(A)) === 1), x = [nz(-4, 5), nz(-4, 5)], b = matMul(A, x.map(v => [v])); return g(FN, 'Soustava je A · x = b. Spočítej x = A⁻¹ · b.', [[h('x₁ ='), inp(x[0])], [h('x₂ ='), inp(x[1])]], 'Je to součin matice a vektoru: první řádek A⁻¹ krát sloupec b.', 'Inverzní matice je pořád stejná, i když se b změní.', { pre: [{ n: 'A⁻¹', m: inverse(A) }, { n: 'b', m: b }] }); }),
    m('Je to opravdu inverzní matice', () => { const A = until(() => M(2, 2, -3, 4), A => Math.abs(det2(A)) === 1), I = inverse(A).map(r => r.map(x => x.n)), ok = Math.random() < .5; if (!ok) I[R(0, 1)][R(0, 1)] += one([-1, 1]); return pickOne('Rozhodni', 'Je matice B inverzní k matici A?', ['Ano', 'Ne'], ok ? 0 : 1, 'Spočítej A · B.', ok ? 'A · B je jednotková matice.' : 'A · B nevyjde jednotková matice.', { pre: [{ n: 'A', m: A }, { n: 'B', m: I }], fixed: true }); }),
    m('Inverzní matice 3 × 3', () => { const A = until(() => M(3, 3, -1, 2), A => rank(A, 3) === 3 && inverse(A).flat().every(x => x.d === 1) && A.every(r => r.filter(Boolean).length > 1)); return mat('Spočítej A⁻¹.', [{ n: 'A', m: A }, { n: 'E', m: E3 }], 'A⁻¹', inverse(A), 'Eliminace (A | E) má tři kroky, jeden pro každý sloupec. Všechna čísla vyjdou celá.', 'Stejný postup jako 2 × 2, jen je v něm víc počítání.'); })
  ] }
];

/* ---------- grafické řešení ---------- */
const NAMES = 'ABCDEFG';
const at = (r, p) => r.a[0] * p[0] + r.a[1] * p[1];
// rohy množiny přípustných řešení pro omezení ≤ a nezápornost, seřazené dokola
export function corners(rows) {
  const L = rows.map(r => [...r.a, r.b]).concat([[1, 0, 0], [0, 1, 0]]), P = [];
  L.forEach((p, i) => L.slice(i + 1).forEach(q => { const d = p[0] * q[1] - p[1] * q[0]; if (!d) return; const x = (p[2] * q[1] - p[1] * q[2]) / d, y = (p[0] * q[2] - p[2] * q[0]) / d; if (x > -1e-9 && y > -1e-9 && rows.every(r => at(r, [x, y]) <= r.b + 1e-9) && !P.some(o => Math.abs(o[0] - x) + Math.abs(o[1] - y) < 1e-6)) P.push([x || 0, y || 0]); }));
  const c = [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / P.length);
  P.sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0]));
  const o = P.findIndex(p => !p[0] && !p[1]);
  return P.slice(o).concat(P.slice(0, o));
}
export function graph(rows, o = {}) {
  const W = 340, H = 270, L = 34, B = 28, P = corners(rows), mx = Math.max(...rows.map(r => r.a[0] ? r.b / r.a[0] : 0)) * 1.1, my = Math.max(...rows.map(r => r.a[1] ? r.b / r.a[1] : 0)) * 1.1;
  const X = x => (L + x / mx * (W - L - 12)).toFixed(1), Y = y => (H - B - y / my * (H - B - 12)).toFixed(1), step = v => { const s = 10 ** Math.floor(Math.log10(v / 3)); return [1, 2, 5, 10].map(k => k * s).find(k => v / k <= 6); };
  let t = ''; for (let x = step(mx); x < mx; x += step(mx)) t += '<text x="' + X(x) + '" y="' + (H - 10) + '" text-anchor="middle">' + +x.toFixed(2) + '</text>'; for (let y = step(my); y < my; y += step(my)) t += '<text x="' + (L - 6) + '" y="' + (+Y(y) + 4) + '" text-anchor="end">' + +y.toFixed(2) + '</text>';
  return '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graf omezení a množiny přípustných řešení"><polygon points="' + P.map(p => X(p[0]) + ',' + Y(p[1])).join(' ') + '"/><path class="ax" d="M' + L + ' 6V' + (H - B) + 'H' + (W - 4) + '"/>' + t +
    rows.map((r, i) => { const a = r.a[1] ? [0, r.b / r.a[1]] : [r.b / r.a[0], my], b = r.a[0] ? [r.b / r.a[0], 0] : [mx, r.b / r.a[1]]; return '<line x1="' + X(a[0]) + '" y1="' + Y(a[1]) + '" x2="' + X(b[0]) + '" y2="' + Y(b[1]) + '" class="l' + i + '"/>'; }).join('') +
    (o.plain ? '' : P.map((p, i) => '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4"/><text class="pt" x="' + (+X(p[0]) + 8) + '" y="' + (+Y(p[1]) - 7) + '">' + NAMES[i] + '</text>').join('')) + '<text x="' + (W - 6) + '" y="' + (H - B - 6) + '" text-anchor="end">x₁</text><text x="' + (L + 6) + '" y="14">x₂</text></svg>';
}
const line = r => equation(r.a.concat(r.b)).replace('=', REL[r.rel || 0]);
const whole = P => P.every(p => p.every(v => Math.abs(v - Math.round(v)) < 1e-9));
const poly = () => until(() => { const p = [R(2, 8), R(2, 8)], a = [R(2, 5), R(1, 3)], b = [R(1, 3), R(2, 5)]; return [{ a, rel: 0, b: at({ a }, p) }, { a: b, rel: 0, b: at({ a: b }, p) }]; }, q => q[0].a[0] * q[1].a[1] > q[0].a[1] * q[1].a[0] && corners(q).length === 4 && whole(corners(q)));
const goal = (P, ok) => until(() => [R(2, 9), R(2, 9)], c => { const v = P.map(p => c[0] * p[0] + c[1] * p[1]); return ok(v, c); });
// ke každé množině účelová funkce nevyjde (třeba když by musela být strmější, než dovolí rozsah čísel), proto se množina losuje s ní
const polyGoal = ok => { for (let k = 0; k < 200; k++) { const q = poly(), P = corners(q); try { return [q, P, goal(P, ok)]; } catch (e) { /* jiná množina */ } } throw Error('Úlohu se nepodařilo vytvořit'); };
const top1 = v => v.filter(x => x === Math.max(...v)).length === 1;
const uf = c => 'z = ' + c[0] + 'x₁ + ' + c[1] + 'x₂ → max';
export const MO_LESSONS = [
  { id: 'mo3', name: 'Grafické řešení', intro: [
    { h: 'Kdy to jde', p: 'Když má úloha **dvě proměnné**. Každé omezení je v grafu přímka a povolená je jen jedna její strana. Společná část všech omezení je **množina přípustných řešení**.' },
    { h: 'Jak nakreslit přímku', p: 'Dosaď nulu za x₁ a spočítej x₂, pak naopak. Dostaneš dva průsečíky s osami a ty spojíš.', code: '2x₁ + 4x₂ ≤ 40\nx₁ = 0  →  x₂ = 10\nx₂ = 0  →  x₁ = 20' },
    { h: 'Kde je optimum', p: 'Vždycky **v rohu** množiny. Stačí tedy dosadit rohy do účelové funkce a vzít nejlepší. Když vyjdou dva sousední rohy stejně, je optimální celá úsečka mezi nimi a řešení je nekonečně mnoho.' }
  ], items: [
    mc('Kolik proměnných může mít úloha, kterou řešíš v běžném grafu?', ['Dvě', 'Libovolný počet', 'Tolik, kolik má omezení', 'Jednu'], 0, 'Graf má dvě osy, na každé je jedna proměnná.'),
    mc('Oblasti povolené jednotlivými omezeními nemají žádný společný bod. Co to znamená?', ['Úloha nemá přípustné řešení', 'Řešení je nekonečně mnoho', 'Optimum je v počátku', 'Účelová funkce roste do nekonečna'], 0, 'Neexistuje bod, který by splnil všechna omezení najednou.'),
    m('Průsečíky s osami', () => { const r = { a: [R(2, 6), R(2, 6)], rel: 0 }; r.b = r.a[0] * r.a[1] * R(1, 4); return g(FN, 'Kde přímka ' + equation(r.a.concat(r.b)) + ' protne osy?', [[h('na ose x₁'), inp(r.b / r.a[0])], [h('na ose x₂'), inp(r.b / r.a[1])]], 'Na ose x₁ je x₂ = 0, takže zbude ' + r.a[0] + 'x₁ = ' + r.b + '.', 'Dva body stačí, přímku z nich nakreslíš pravítkem.'); }),
    m('Průsečík dvou omezení', () => { const q = poly(), P = corners(q)[2]; return g(FN, 'Roh C je průsečík obou přímek. Jaké má souřadnice?', [[h('x₁ ='), inp(Math.round(P[0]))], [h('x₂ ='), inp(Math.round(P[1]))]], 'Je to soustava dvou rovnic: ' + q.map(r => equation(r.a.concat(r.b))).join(' a ') + '.', 'V rohu platí obě omezení jako rovnosti, žádná rezerva tam není.', { eqs: q.map(line), svg: graph(q) }); }),
    m('Hodnoty v rozích', () => { const q = poly(), P = corners(q), c = goal(P, top1), v = P.map(p => Math.round(c[0] * p[0] + c[1] * p[1])); return g(FN, 'Dosaď rohy do účelové funkce ' + uf(c) + '.', [[h('roh'), h('x₁'), h('x₂'), h('z')], ...P.map((p, i) => [h(NAMES[i]), { v: Math.round(p[0]) }, { v: Math.round(p[1]) }, inp(v[i])]), [h('nejlepší roh'), sel(NAMES.slice(0, P.length).split(''), v.indexOf(Math.max(...v)))]], 'Roh B: ' + c[0] + ' · ' + Math.round(P[1][0]) + ' + ' + c[1] + ' · ' + Math.round(P[1][1]) + '.', 'Vyhrává roh s největší hodnotou z.', { eqs: q.map(line), svg: graph(q) }); }),
    m('Celé grafické řešení', () => { const q = poly(), P = corners(q), c = goal(P, top1), v = P.map(p => Math.round(c[0] * p[0] + c[1] * p[1])), b = P[v.indexOf(Math.max(...v))]; return g(FN, 'Najdi optimum: ' + uf(c) + '.', [[h('x₁ ='), inp(Math.round(b[0]))], [h('x₂ ='), inp(Math.round(b[1]))], [h('z ='), inp(Math.max(...v))]], 'Spočítej souřadnice všech rohů a dosaď je do z.', 'Rohy a hodnoty z: ' + P.map((p, i) => NAMES[i] + ' ' + v[i]).join(', ') + '.', { eqs: q.map(line).concat('x₁, x₂ ≥ 0'), svg: graph(q) }); }),
    m('Rezerva v optimu', () => { const [q, P, c] = polyGoal(v => top1(v) && v.indexOf(Math.max(...v)) !== 2), v = P.map(p => c[0] * p[0] + c[1] * p[1]), b = P[v.indexOf(Math.max(...v))].map(Math.round); return g(FN, 'Optimum je x₁ = ' + b[0] + ', x₂ = ' + b[1] + '. Kolik z každého omezení zbude nevyužito?', q.map((r, i) => [h('rezerva ' + (i + 1) + '. omezení'), inp(r.b - at(r, b))]), 'Dosaď do levé strany a odečti od pravé: ' + q[0].b + ' − ' + at(q[0], b) + '.', 'Omezení s nulovou rezervou drží optimum na místě. Říká se mu aktivní nebo úzké místo.', { eqs: q.map(line) }); }),
    m('Kolik optimálních řešení', () => { const many = Math.random() < .5, q = poly(), P = corners(q), c = many ? q[R(0, 1)].a.map(x => x * R(1, 1)) : goal(P, (v, c) => top1(v) && q.every(r => r.a[0] * c[1] !== r.a[1] * c[0])); return pickOne(FO, 'Kolik optimálních řešení má úloha ' + uf(c) + '?', ['Právě jedno', 'Nekonečně mnoho', 'Žádné'], many ? 1 : 0, 'Porovnej poměr koeficientů v účelové funkci a v omezeních.', many ? 'Účelová funkce je rovnoběžná s jedním omezením, takže optimální je celá hrana množiny.' : 'Účelová funkce není rovnoběžná s žádným omezením, optimum je jediný roh.', { eqs: q.map(line), svg: graph(q), fixed: true }); })
  ] }
];

/* ---------- simplex ---------- */
const last = a => a[a.length - 1];
const nm = n => sub(n);
/* náhodná úloha LP, která se počítá hezky: malé zlomky, jednoznačné kroky, bez degenerace
   o: { n, rels, max, steps: [od, do], alt: true = optimum není jediné, ok(cesta) } */
export function lpGen({ n = 2, rels = [0, 0], max = true, steps = [1, 3], den = 4, alt = false, ok = () => true }) {
  return until(() => {
    const x = Array.from({ length: n }, () => R(1, 9));
    const rows = rels.map(rel => { const a = Array.from({ length: n }, () => R(rel ? 1 : 0, 5)), v = a.reduce((s, q, i) => s + q * x[i], 0); return { a, rel, b: v + (rel === 0 ? R(0, 9) : 0) }; });
    return { max, c: Array.from({ length: n }, () => R(2, 12)), rows };
  }, lp => {
    if (lp.rows.some(r => r.a.filter(Boolean).length < Math.min(2, n) && n < 3 || !r.b) || lp.rows.some((r, i) => lp.rows.slice(i + 1).some(q => q.a.every((v, j) => v * r.a[0] === r.a[j] * q.a[0])))) return false;
    let st = simplexStart(lp); const path = [st];
    for (let k = 0; k <= steps[1]; k++) {
      const e = entering(st); if (!e.length) break;
      const l = leaving(st, e[0]); if (e.length > 1 || l.length !== 1 || k === steps[1]) return false;
      st = pivot(st, l[0], e[0]); path.push(st);
      if (st.A.some(r => r.some(v => v.d > den)) || st.A.some(r => last(r).n <= 0)) return false;
    }
    if (path.length - 1 < steps[0]) return false;
    const z = zc(st), nb = st.names.map((_, j) => j).filter(j => !st.basis.includes(j) && st.names[j][0] !== 'p');
    if (st.basis.some(j => st.names[j][0] === 'p') || nb.some(j => isZero(z[j])) !== alt) return false;
    return ok(path, lp);
  });
}
const end = lp => last(simplex(lp));
const ufn = lp => 'z = ' + lp.c.map((c, i) => (i ? ' + ' : '') + show(c) + 'x' + sub(i + 1)).join('') + ' → ' + (lp.max ? 'max' : 'min');
export const eqsOf = lp => [ufn(lp), ...lp.rows.map(line)];
// simplexová tabulka jako buňky; click = 'z' (řádek z − c) nebo 'A' (vnitřek)
function cells(st, click, o = {}) {
  const z = zc(st), k = st.c.length;
  return [[h(''), h('cⱼ')].concat(st.c.map(c => h(show(c))), h('')), [h('báze'), h('c B')].concat(st.names.map(x => h(nm(x))), h('b')),
    ...st.A.map((r, i) => [h(nm(st.names[st.basis[i]])), { v: st.c[st.basis[i]] }].concat(r.map((v, j) => click === 'A' && j < k ? { v, k: key(i, j) } : { v, hl: o.col === j }))),
    ...(o.blind ? [] : [[h('z − c'), { v: '' }].concat(z.map((v, j) => click === 'z' && j < k ? { v, k: 'z,' + j } : { v, hl: o.col === j }))])];
}
// konec simplexu: hodnoty proměnných a účelové funkce k vyplnění
export function finRows(lp, all) {
  const st = end(lp), v = values(st), ns = st.names.filter(x => x[0] === 'x' || all && x[0] === 'd');
  return ns.map(x => [h(nm(x) + ' ='), inp(v[x])]).concat([[h('z ='), inp(objective(st))]]);
}
export const simplexItem = (lp, q, more = {}) => ({ ui: 'steps', kind: 'Projdi celou metodu', q, eqs: eqsOf(lp), lp, m: simplexSteps(lp), fin: finRows(lp), hint: lp.max ? 'Klíčový sloupec: nejvíc záporné z − c. Klíčový řádek: nejmenší kladné ω = b ÷ číslo v klíčovém sloupci.' : 'U minima je klíčový sloupec tam, kde je z − c nejvíc kladné. Klíčový řádek zase podle nejmenšího ω.', ex: 'Proměnná, která není v bázi, se rovná nule. Hodnoty ostatních čteš ve sloupci b.', ...more });
const SH = [
  ['Pekárna', ['koláče', 'chleby'], ['mouka (kg)', 'pec (h)', 'balení (min)'], 'Kč'], ['Dílna na kola', ['silniční', 'horské'], ['rám (h)', 'lakovna (h)', 'montáž (h)'], 'stokorun'],
  ['Svíčkárna', ['malé', 'velké'], ['vosk (kg)', 'knoty (m)', 'práce (h)'], 'Kč'], ['Květinářství', ['kytice', 'věnce'], ['růže (ks)', 'zeleň (svazky)', 'práce (h)'], 'desetikorun']
];
export function story(lp, s = one(SH)) {
  return s[0] + ' vyrábí dva produkty: ' + s[1].join(' a ') + '. Na jeden kus padne ' + lp.rows.map((r, i) => s[2][i] + ' ' + r.a[0] + ' a ' + r.a[1]).join(', ') + '. K dispozici je po řadě ' + lp.rows.map(r => r.b).join(', ') + '. Zisk z kusu je ' + lp.c[0] + ' a ' + lp.c[1] + ' ' + s[3] + '. Zisk má být co největší.';
}
const FINAL = 'V tabulce je optimální řešení.';
const dcol = (st, i) => st.names.indexOf('d' + (i + 1));
// o kolik jde změnit b[i], aby báze zůstala: [dolů, nahoru] (null = bez omezení)
export function rangeB(st, i) {
  const j = dcol(st, i); let lo = null, hi = null;
  st.A.forEach(r => { const a = r[j]; if (isZero(a)) return; const t = mul(last(r), fr(-a.d, a.n)), v = t.n / t.d; if (a.n > 0) { if (lo === null || v > lo.n / lo.d) lo = t; } else if (hi === null || v < hi.n / hi.d) hi = t; });
  return [lo, hi];
}
export function rangeC(st, j) {
  const r = st.A[st.basis.indexOf(j)], z = zc(st); let lo = null, hi = null;
  st.names.forEach((n, k) => { if (st.basis.includes(k) || n[0] === 'p' || isZero(r[k])) return; const t = mul(z[k], fr(-r[k].d, r[k].n)), v = t.n / t.d; if (r[k].n > 0) { if (lo === null || v > lo.n / lo.d) lo = t; } else if (hi === null || v < hi.n / hi.d) hi = t; });
  return [lo, hi];
}
const mixed = () => ({ max: Math.random() < .5, c: [R(3, 12), R(3, 12)], rows: shuffled([0, 1, 2]).map(rel => ({ a: [R(1, 6), R(1, 6)], rel, b: R(5, 30) })) });
export const SIMPLEX = {
  id: 'si', name: 'Simplex', desc: 'Od omezení k první tabulce, krok za krokem k optimu a pak hlavně to, co se dá z výsledku vyčíst. Nejvíc bodů ve zkoušce.', lessons: [
    { id: 'si1', name: 'Od modelu k první tabulce', intro: [
      { h: 'Z nerovnice rovnice', p: 'Simplex umí jen rovnice. U omezení **≤** přičteš **doplňkovou proměnnou d** (kolik zbylo). U **≥** ji **odečteš** (o kolik jsi požadavek překročil) a přidáš ještě **pomocnou p**. U **=** přidáš jen pomocnou p.', code: '2x₁ + 4x₂ ≤ 40   →   2x₁ + 4x₂ + d₁           = 40\n x₁ +  x₂ ≥  5   →    x₁ +  x₂      − d₂ + p₁  =  5\n x₁ + 3x₂ = 12   →    x₁ + 3x₂            + p₂ = 12' },
      { h: 'Ceny nových proměnných', p: 'Doplňkové d mají v řádku cⱼ **nulu**. Pomocné p mají **prohibitivní sazbu**, aby v řešení nezůstaly: u maxima **−1000**, u minima **+1000**. Číslo jen musí být o hodně větší než ostatní ceny.' },
      { h: 'První báze', p: 'V bázi je v každém řádku proměnná, která tam má jedničku a jinde nuly: u ≤ je to **d**, u ≥ a = je to **p**. Do sloupce c B opíšeš jejich ceny.' },
      { h: 'Řádek z − c', p: 'Pro každý sloupec: vynásob sloupec c B se sloupcem tabulky, sečti a odečti cⱼ. Ve sloupci b vyjde rovnou hodnota účelové funkce.' }
    ], items: [
      mc('Omezení je 3x₁ + 2x₂ ≤ 60. Jak z něj uděláš rovnici?', ['3x₁ + 2x₂ + d₁ = 60', '3x₁ + 2x₂ − d₁ = 60', '3x₁ + 2x₂ − d₁ + p₁ = 60', '3x₁ + 2x₂ + p₁ = 60'], 0, 'Levá strana je menší nebo stejná, takže se musí něco přičíst. To je nevyužitá rezerva.'),
      mc('Omezení je x₁ + x₂ ≥ 10. Jak z něj uděláš rovnici pro simplex?', ['x₁ + x₂ − d₁ + p₁ = 10', 'x₁ + x₂ + d₁ = 10', 'x₁ + x₂ − d₁ = 10', 'x₁ + x₂ + p₁ = 10'], 0, 'Odečteš přebytek d₁. Pomocná p₁ je tam proto, aby byla v řádku jednička pro první bázi.'),
      mc('Jakou cenu dostane pomocná proměnná p v minimalizační úloze?', ['Hodně velkou kladnou, třeba 1000', 'Nulu', 'Hodně velkou zápornou, třeba −1000', 'Stejnou jako x₁'], 0, 'Hledáš nejmenší náklady, takže drahá proměnná z řešení brzy vypadne. U maxima je to naopak −1000.'),
      m('Doplň řádek omezení', () => { const rel = R(0, 2), a = [R(1, 9), R(1, 9)], b = R(10, 60); return g(FN, 'Zapiš omezení ' + line({ a, rel, b }) + ' do řádku tabulky. Když proměnná v řádku není, napiš 0.', [['x₁', 'x₂', 'd₁', 'p₁', 'b'].map(h), [inp(a[0]), inp(a[1]), inp([1, -1, 0][rel]), inp(rel ? 1 : 0), inp(b)]], ['U ≤ se d přičítá.', 'U ≥ se d odečítá a přidá se p.', 'U = není žádné d, jen p.'][rel], ['≤: +d', '≥: −d a +p', '=: jen +p'][rel] + '.'); }),
      m('Celá první tabulka', () => { const lp = mixed(), st = simplexStart(lp), k = st.c.length; return g('Přepiš model do tabulky', 'Připrav první simplexovou tabulku. Pomocné proměnné mají cenu ' + (lp.max ? '−1000' : '1000') + '.', [[h('báze')].concat(st.names.map(x => h(nm(x))), h('b')), [h('cⱼ')].concat(st.c.map(inp), { v: '' }), ...st.A.map((r, i) => [sel(st.names.map(nm), st.basis[i])].concat(r.map((v, j) => j < 2 || j === k ? { v } : inp(v))))], 'Doplňkové d mají cenu 0. V bázi je u ≤ proměnná d, u ≥ a = proměnná p.', 'Sloupce d a p mají jedničku (nebo −1) jen ve svém řádku, jinde nuly.', { eqs: eqsOf(lp) }); }),
      m('Řádek z − c v první tabulce', () => { const lp = lpGen({}), st = simplexStart(lp); return g(FN, 'Spočítej řádek z − c. V bázi jsou jen doplňkové proměnné.', [st.names.map(nm).concat('b').map(h), zc(st).map(inp)], 'Ceny v bázi jsou nuly, takže z = 0 a zbude jen −c.', 'Když jsou v bázi samé d, je první řádek z − c vždycky mínus ceny.', { tabs: [{ n: '', rows: cells(st, '', { blind: true }) }] }); }),
      m('Řádek z − c s pomocnou proměnnou', () => { const lp = { max: false, c: [R(3, 12), R(3, 12)], rows: [{ a: [R(1, 6), R(1, 6)], rel: 1, b: R(5, 20) }, { a: [R(1, 6), R(1, 6)], rel: 0, b: R(20, 40) }] }, st = simplexStart(lp), z = zc(st); return g(FN, 'Spočítej z − c pro x₁, x₂ a hodnotu z ve sloupci b.', [[h('x₁'), h('x₂'), h('b')], [inp(z[0]), inp(z[1]), inp(last(z))]], 'x₁: 1000 · ' + lp.rows[0].a[0] + ' + 0 · ' + lp.rows[1].a[0] + ' − ' + lp.c[0] + '.', 'Obrovská čísla jsou v pořádku, jakmile p opustí bázi, zmizí.', { tabs: [{ n: '', rows: cells(st, '', { blind: true }) }] }); })
    ] },
    { id: 'si2', name: 'Jeden krok simplexu', intro: [
      { h: '1. Kdo vstupuje', p: 'Podívej se na řádek z − c. U **maxima** vstupuje proměnná s **nejvíc záporným** číslem, u **minima** s **nejvíc kladným**. Její sloupec je klíčový.' },
      { h: '2. Kdo vystupuje', p: 'Pro každý řádek spočítej **ω = b ÷ číslo v klíčovém sloupci**. Počítej jen s **kladnými** čísly, nulu a záporné přeskoč. Vystupuje řádek s **nejmenším ω**.' },
      { h: '3. Přepočet', p: 'Na průsečíku je pivot. Dál je to obyčejný krok Jordanovy eliminace: klíčový řádek vydělíš pivotem a ve zbytku sloupce uděláš nuly. Nakonec znovu spočítáš z − c.' }
    ], items: [
      mc('Maximalizuješ a v řádku z − c je −7, 2, −12, 0. Kdo vstupuje do báze?', ['Třetí proměnná', 'První proměnná', 'Druhá proměnná', 'Nikdo, je to optimum'], 0, 'Nejvíc záporné je −12.'),
      mc('V klíčovém sloupci jsou čísla 4, −2, 0 a ve sloupci b 20, 6, 8. Který řádek vystupuje?', ['První', 'Druhý', 'Třetí', 'Žádný'], 0, 'ω se počítá jen z kladných čísel, takže zbývá jediné: 20 ÷ 4 = 5.'),
      m('Najdi klíčový sloupec', () => { const max = Math.random() < .6, lp = lpGen({ n: 3, max, rels: max ? [0, 0] : [1, 0], steps: [1, 4], den: 9 }), st = simplexStart(lp), e = entering(st); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Úloha se ' + (lp.max ? 'maximalizuje' : 'minimalizuje') + '. Klikni v řádku z − c na proměnnou, která vstoupí do báze.', rows: cells(st, 'z'), ok: e.map(j => 'z,' + j), hint: lp.max ? 'Nejvíc záporné číslo.' : 'Nejvíc kladné číslo.', ex: 'Vstupuje ' + e.map(j => nm(st.names[j])).join(' nebo ') + ', každý její kus změní z nejvýhodněji.' }; }),
      m('Spočítej ω', () => { const lp = lpGen({ rels: [0, 0, 0], ok: p => p[0].A.every(r => r[entering(p[0])[0]].n > 0) }), st = simplexStart(lp), j = entering(st)[0], w = omegas(st, j), l = leaving(st, j)[0]; return g(FN, 'Vstupuje ' + nm(st.names[j]) + '. Spočítej ω pro každý řádek a vyber, kdo vystupuje.', w.map((x, i) => [h('ω pro ' + nm(st.names[st.basis[i]])), inp(x)]).concat([[h('vystupuje'), sel(st.basis.map(b => nm(st.names[b])), l)]]), 'První řádek: ' + show(last(st.A[0])) + ' ÷ ' + show(st.A[0][j]) + '.', 'Nejmenší ω říká, která surovina dojde první.', { tabs: [{ n: '', rows: cells(st, '', { col: j }) }] }); }),
      m('Najdi pivot', () => { const p = simplex(lpGen({ rels: [0, 0, 0], steps: [2, 3] })), st = p[R(0, p.length - 2)], ok = [...pivotMoves(st)], [i, j] = ok[0].split(',').map(Number); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Maximalizační úloha. Klikni na pivot, tedy průsečík klíčového sloupce a klíčového řádku.', rows: cells(st, 'A'), ok, hint: 'Vstupuje ' + nm(st.names[j]) + '. V jejím sloupci najdi řádek s nejmenším ω.', ex: 'ω: ' + omegas(st, j).map((w, r) => nm(st.names[st.basis[r]]) + ' ' + (w ? show(w) : '–')).join(', ') + '. Nejmenší má ' + nm(st.names[st.basis[i]]) + '.' }; }),
      m('Přepočítej tabulku', () => { const lp = lpGen({ steps: [1, 2], den: 3 }), st = simplexStart(lp), k = [...pivotMoves(st)][0], [i, j] = k.split(',').map(Number), nx = pivot(st, i, j); return g('Celý krok najednou', 'Do báze jde ' + nm(st.names[j]) + ' místo ' + nm(st.names[st.basis[i]]) + '. Přepočítej tabulku i řádek z − c.', [[h('báze')].concat(st.names.map(x => h(nm(x))), h('b')), ...nx.A.map((r, q) => [h(nm(st.names[nx.basis[q]]))].concat(r.map(inp))), [h('z − c')].concat(zc(nx).map(inp))], 'Nejdřív klíčový řádek vyděl číslem ' + show(st.A[i][j]) + '. Pak uprav ostatní řádky a nakonec spočítej z − c z nových čísel.', 'Nejčastější chyba je počítat z − c se starými cenami v bázi. ' + nm(st.names[j]) + ' tam má cenu ' + show(st.c[j]) + '.', { svg: simplexTable(st, { cell: k, col: j }) }); }),
      m('Je to už optimum', () => { const good = Math.random() < .5, p = simplex(lpGen({ steps: [2, 3], rels: [0, 0, 0] })), st = good ? last(p) : p[R(0, p.length - 2)]; return pickOne('Rozhodni', 'Maximalizační úloha. Je tahle tabulka optimální?', ['Ano', 'Ne'], good ? 0 : 1, 'Koukej na znaménka v řádku z − c.', good ? 'V řádku z − c není nic záporného.' : 'V řádku z − c je záporné číslo, výsledek jde ještě zlepšit.', { svg: simplexTable(st), fixed: true }); })
    ] },
    { id: 'si3', name: 'Celý simplex na maximum', intro: [
      { h: 'Opakuj, dokud to jde', p: 'Vstupuje, vystupuje, přepočet. Končíš, když u **maxima** není v řádku z − c **nic záporného**. V aplikaci klikáš jen na pivot, počítání udělá tabulka. Na papíře nebo v Excelu si pak stejnou úlohu zkus spočítat celou.' },
      { h: 'Přečti výsledek', p: 'Proměnné v bázi mají hodnotu ze sloupce b. **Všechno ostatní je nula.** Hodnota účelové funkce je dole ve sloupci b.' }
    ], items: [
      m('Dva výrobky, dvě suroviny', () => simplexItem(lpGen({ steps: [1, 2] }), 'Najdi maximum. Klikej na pivoty, dokud tabulka nebude optimální.')),
      m('Dva výrobky, tři suroviny', () => simplexItem(lpGen({ rels: [0, 0, 0], steps: [2, 3] }), 'Najdi maximum a zapiš výsledek.')),
      m('Tři výrobky', () => simplexItem(lpGen({ n: 3, rels: [0, 0], steps: [2, 3] }), 'Najdi maximum. Některý výrobek se nemusí vyplatit vůbec.')),
      m('Tři výrobky, tři suroviny', () => simplexItem(lpGen({ n: 3, rels: [0, 0, 0], steps: [2, 4], den: 6 }), 'Najdi maximum a zapiš výsledek.')),
      m('Zadání, model a simplex', () => { const lp = lpGen({ rels: [0, 0, 0], steps: [1, 3] }); return simplexItem(lp, 'Najdi výrobní plán s největším ziskem.', { text: story(lp) }); }),
      m('Spočítej to sám', () => { const lp = lpGen({ steps: [1, 2] }); return g(FN, 'Vyřeš úlohu na papíře nebo v Excelu a zapiš jen výsledek.', finRows(lp, true), 'První tabulka: báze d₁, d₂, ceny v bázi 0. Vstupuje proměnná s nejvyšší cenou.', 'Kontrola: hodnoty dosaď do omezení i do účelové funkce.', { eqs: eqsOf(lp) }); })
    ] },
    { id: 'si4', name: 'Minimum a pomocné proměnné', intro: [
      { h: 'Co je jinak', p: 'U **minima** vstupuje proměnná s **nejvíc kladným** z − c a končíš, když není **nic kladného**. Klíčový řádek hledáš pořád stejně, podle nejmenšího ω.' },
      { h: 'Proč p', p: 'Omezení ≥ a = nemají na začátku v čem začít, proto se přidá pomocná proměnná. První kroky ji z báze vyhodí. Jakmile je pryč, její sloupec už nepotřebuješ.' },
      { h: 'Když p zůstane', p: 'Tabulka je optimální, ale v bázi je pořád **p s kladnou hodnotou**: úloha **nemá přípustné řešení**. Omezení si odporují.' }
    ], items: [
      mc('Minimalizuješ. Kdy je tabulka optimální?', ['Když není v řádku z − c nic kladného', 'Když není v řádku z − c nic záporného', 'Když jsou všechna b kladná', 'Když je z = 0'], 0, 'U minima je to přesně obráceně než u maxima.'),
      mc('Tabulka je optimální, ale v bázi je p₁ = 4. Co to znamená?', ['Úloha nemá přípustné řešení', 'Je to alternativní řešení', 'Zbyla rezerva 4', 'Účelová funkce může růst donekonečna'], 0, 'Pomocná proměnná v řešení zůstala, takže se omezení nepodařilo splnit.'),
      m('Minimum se dvěma požadavky', () => simplexItem(lpGen({ max: false, rels: [1, 1], steps: [2, 3] }), 'Najdi minimum. Pomocné proměnné mají cenu 1000.')),
      m('Minimum se smíšenými omezeními', () => simplexItem(lpGen({ max: false, rels: [1, 0], steps: [1, 3] }), 'Najdi minimum.')),
      m('Maximum s požadavkem', () => simplexItem(lpGen({ max: true, rels: [0, 1], steps: [2, 4], den: 6 }), 'Najdi maximum. Pomocná proměnná má u maxima cenu −1000.')),
      m('Přesná rovnost', () => simplexItem(lpGen({ max: true, rels: [2, 0], steps: [2, 3], den: 6 }), 'Najdi maximum. První omezení musí platit přesně.')),
      m('Kdo vstupuje u minima', () => { const lp = lpGen({ max: false, rels: [1, 1], steps: [2, 3] }), st = simplexStart(lp), e = entering(st); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Minimalizační úloha. Klikni v řádku z − c na proměnnou, která vstoupí do báze.', rows: cells(st, 'z'), ok: e.map(j => 'z,' + j), hint: 'Nejvíc kladné číslo.', ex: 'Vstupuje ' + nm(st.names[e[0]]) + '.' }; })
    ] },
    { id: 'si5', name: 'Co výsledek říká', intro: [
      { h: 'Slovní interpretace', p: 'Ve zkoušce nestačí x₁ = 30. Napiš větu: **vyrábět 30 stolů, zbyde 20 m² dřeva, zisk bude 54 000 Kč.** U každé proměnné řekni, co znamená a v jakých jednotkách.' },
      { h: 'Doplňková proměnná', p: 'U omezení **≤** je d **nevyužitá rezerva**. U omezení **≥** je d to, o kolik jsi **požadavek překročil**. Když je d nula, omezení je využité do posledního kousku a je to **úzké místo**.' },
      { h: 'Kolik je optimálních řešení', p: 'Podívej se v poslední tabulce na z − c u proměnných **mimo bázi**. Je tam někde **nula**? Existuje **alternativní řešení** se stejným z, a tím pádem jich je nekonečně mnoho. Žádná nula znamená jediné optimum.' },
      { h: 'Neomezená úloha', p: 'Proměnná by měla vstoupit, ale v jejím sloupci není žádné kladné číslo. Účelová funkce může růst donekonečna, v zadání nejspíš chybí omezení.' }
    ], items: [
      m('Přečti výsledek', () => { const st = end(lpGen({ n: 3, rels: [0, 0, 0], steps: [2, 4] })), v = values(st); return g(FN, FINAL + ' Vypiš hodnoty proměnných.', st.names.map(x => [h(nm(x) + ' ='), inp(v[x])]).concat([[h('z ='), inp(objective(st))]]), 'Kdo není v bázi, je nula. Ostatní jsou ve sloupci b.', 'Nezapomeň na nebázické proměnné, ve zkoušce se na ně ptají taky.', { svg: simplexTable(st) }); }),
      m('Co zbude', () => { const lp = lpGen({ rels: [0, 0, 0], steps: [1, 3] }), s = one(SH), st = end(lp), v = values(st); return g(FN, FINAL + ' Kolik které suroviny zbude?', s[2].map((n, i) => [h(n), inp(v['d' + (i + 1)])]), 'Rezervu ukazují doplňkové proměnné d. Mimo bázi znamená nula.', 'Suroviny s nulovou rezervou brzdí výrobu, těch se vyplatí přikoupit.', { text: story(lp, s), svg: simplexTable(st) }); }),
      ...['Jedno optimum, nebo víc', 'Hledej alternativní řešení'].map(t => m(t, () => { const alt = Math.random() < .5, st = end(lpGen({ n: 3, alt, steps: [1, 3] })), z = zc(st); return pickOne(FO, FINAL + ' Kolik optimálních řešení úloha má?', ['Právě jedno', 'Nekonečně mnoho', 'Žádné'], alt ? 1 : 0, 'Hledej nulu v řádku z − c u proměnné, která není v bázi.', alt ? 'Mimo bázi je ' + st.names.filter((_, j) => !st.basis.includes(j) && isZero(z[j])).map(nm).join(', ') + ' a má z − c = 0. Může vstoupit a z se nezmění.' : 'Všechny proměnné mimo bázi mají z − c větší než nula.', { svg: simplexTable(st), fixed: true }); })),
      m('Najdi druhé optimální řešení', () => { const lp = lpGen({ n: 3, alt: true, steps: [1, 3], ok: p => { const st = last(p), z = zc(st), j = st.names.findIndex((_, j) => !st.basis.includes(j) && isZero(z[j])), l = leaving(st, j); if (l.length !== 1) return false; const y = pivot(st, l[0], j); return y.A.every(r => last(r).n > 0 && last(r).d <= 4); } }), st = end(lp), z = zc(st), j = st.names.findIndex((_, j) => !st.basis.includes(j) && isZero(z[j])), y = pivot(st, leaving(st, j)[0], j), v = values(y); return g(FN, FINAL + ' ' + nm(st.names[j]) + ' má z − c = 0. Udělej s ní ještě jeden krok a zapiš druhé řešení.', st.names.filter(x => x[0] === 'x').map(x => [h(nm(x) + ' ='), inp(v[x])]).concat([[h('z ='), inp(objective(y))]]), 'Vystupuje řádek s nejmenším ω ve sloupci ' + nm(st.names[j]) + '.', 'Hodnota z zůstala stejná. Optimální je i cokoliv mezi oběma řešeními.', { svg: simplexTable(st, { col: j }) }); }),
      m('Neomezená úloha', () => { const lp = { max: true, c: [R(3, 9), R(3, 9)], rows: [{ a: [1, -R(1, 3)], rel: 0, b: R(4, 12) }, { a: [-R(1, 2), 1], rel: 0, b: R(4, 12) }] }; lp.rows[1].a[0] = -1; lp.rows[0].a[1] = -1; const p = simplex(lp), st = last(p), e = entering(st)[0]; return pickOne(FO, 'Úloha se maximalizuje a skončila touhle tabulkou. Co o ní řekneš?', ['Účelová funkce může růst donekonečna', 'Je to optimum', 'Úloha nemá přípustné řešení', 'Má alternativní řešení'], 0, 'Kdo by měl vstoupit? A jde spočítat nějaké ω?', 'Vstoupit má ' + nm(st.names[e]) + ', ale v jejím sloupci není kladné číslo, takže ji nic neomezuje.', { svg: simplexTable(st, { col: e }) }); }),
      m('Interpretace doplňkové proměnné', () => { const ge = Math.random() < .5, v = R(3, 25); return pickOne(FO, ge ? 'Omezení „vyrobit aspoň 40 židlí“ má v optimu d = ' + v + '. Co to znamená?' : 'Omezení „dřeva je nejvýš 200 m²“ má v optimu d = ' + v + '. Co to znamená?', ge ? ['Vyrobí se o ' + v + ' židlí víc, než je nutné', 'Chybí ' + v + ' židlí', 'Vyrobí se ' + v + ' židlí', 'Židle stojí ' + v + ' Kč'] : ['Zbyde ' + v + ' m² dřeva', 'Chybí ' + v + ' m² dřeva', 'Spotřebuje se ' + v + ' m² dřeva', 'Další metr dřeva přinese ' + v + ' Kč'], 0, 'Rozhoduje, jestli je omezení ≤ nebo ≥.', ge ? 'U ≥ je d překročení požadavku.' : 'U ≤ je d nevyužitá rezerva.'); })
    ] },
    { id: 'si6', name: 'Postoptimalizace', intro: [
      { h: 'Duální (stínová) cena', p: 'V poslední tabulce je u doplňkové proměnné v řádku z − c číslo, které říká, **o kolik se změní z, když přidáš jednu jednotku** té suroviny. U suroviny, která zbývá, je nula: další kus ti nepomůže.' },
      { h: 'Výrobek, který se nevyrábí', p: 'Jeho z − c říká, **o kolik klesne z**, když ho přesto jeden kus vyrobíš. Zároveň je to částka, o kterou by musela **stoupnout cena**, aby se začal vyplácet. Druhý nejlepší výrobek má z − c nejmenší.' },
      { h: 'Rozsah stability', p: 'Duální cena platí jen v určitém rozsahu b. Hledáš, o kolik jde b změnit, aby byly všechny hodnoty v bázi **pořád nezáporné**: nová hodnota = b v řádku + změna · číslo ve sloupci d.', code: 'řádek x₁:  30 + t · 1/2  ≥ 0   →  t ≥ −60\nřádek d₂:  20 − t · 2    ≥ 0   →  t ≤ 10\ntakže t od −60 do 10' },
      { h: 'Duální úloha', p: 'Ke každé úloze patří druhá: z maxima je minimum, řádky a sloupce si vymění místa, ceny a pravé strany taky. Obě mají v optimu **stejnou hodnotu**.' }
    ], items: [
      mc('Surovina má v optimu rezervu 15 kg. Jaká je její duální cena?', ['0', '15', '1', 'Nejde určit'], 0, 'Když surovina zbývá, další kilo zisk nezvýší.'),
      mc('Primární úloha je na maximum a má 3 proměnné a 2 omezení. Jaká je duální?', ['Na minimum, 2 proměnné a 3 omezení', 'Na maximum, 2 proměnné a 3 omezení', 'Na minimum, 3 proměnné a 2 omezení', 'Na minimum, 5 proměnných'], 0, 'Řádky a sloupce se prohodí a mění se i směr optimalizace.'),
      m('Kolik přinese další jednotka', () => { const lp = lpGen({ rels: [0, 0, 0], steps: [2, 3] }), st = end(lp), z = zc(st), i = R(0, 2), t = 1; return g(FN, FINAL + ' O kolik se zvýší z, když bude k dispozici o jednu jednotku víc každé suroviny? (Ber je po jedné, mimo rozsah stability se nedostaneš.)', [0, 1, 2].map(i => [h((i + 1) + '. surovina'), inp(z[dcol(st, i)])]), 'Koukni do řádku z − c pod d₁, d₂, d₃.', 'Tohle číslo je zároveň nejvyšší příplatek, který se za další jednotku vyplatí.', { svg: simplexTable(st) }); }),
      m('Změna zásoby', () => { const lp = lpGen({ steps: [2, 3], den: 3, ok: p => { const st = last(p); return [0, 1].every(i => rangeB(st, i)[1] === null || rangeB(st, i)[1].n / rangeB(st, i)[1].d >= 2); } }), st = end(lp), i = R(0, 1), j = dcol(st, i), t = one([1, 2]), v = values(st), xsn = st.names.filter(x => x[0] === 'x'); return g(FN, FINAL + ' ' + (i + 1) + '. suroviny bude o ' + t + ' víc. Jak vypadá nové řešení?', xsn.map(x => [h(nm(x) + ' ='), inp(st.basis.includes(st.names.indexOf(x)) ? add(v[x], mul(t, st.A[st.basis.indexOf(st.names.indexOf(x))][j])) : 0)]).concat([[h('z ='), inp(add(objective(st), mul(t, zc(st)[j])))]]), 'V každém řádku: b + ' + t + ' · číslo ve sloupci ' + nm('d' + (i + 1)) + '. Stejně i v řádku z − c.', 'Nemusíš počítat celý simplex znovu, stačí poslední tabulka.', { svg: simplexTable(st, { col: j }) }); }),
      m('Vyrobit i to, co se nevyplatí', () => { const lp = lpGen({ n: 3, steps: [1, 3], den: 3, ok: p => { const st = last(p), j = [0, 1, 2].find(j => !st.basis.includes(j)); return j !== undefined && st.A.every(r => minus(last(r), r[j]).n >= 0); } }), st = end(lp), j = [0, 1, 2].find(j => !st.basis.includes(j)), z = zc(st); return g(FN, FINAL + ' Zákazník chce jeden kus výrobku ' + nm(st.names[j]) + ', který v plánu není. Co se změní?', [[h('z klesne o'), inp(z[j])], [h('nové z ='), inp(minus(objective(st), z[j]))]].concat(st.basis.map((b, i) => [h('nové ' + nm(st.names[b]) + ' ='), inp(minus(last(st.A[i]), st.A[i][j]))])), 'Od sloupce b odečti sloupec ' + nm(st.names[j]) + '. V řádku z − c čteš, kolik to stojí.', 'Pro dva kusy bys odečetl dvojnásobek, pokud by nic nevyšlo záporně.', { svg: simplexTable(st, { col: j }) }); }),
      m('O kolik musí zdražit', () => { const lp = lpGen({ n: 3, steps: [1, 3], ok: p => [0, 1, 2].some(j => !last(p).basis.includes(j)) }), st = end(lp), j = [0, 1, 2].find(j => !st.basis.includes(j)), z = zc(st); return g(FN, FINAL + ' Výrobek ' + nm(st.names[j]) + ' se nevyrábí a prodává se za ' + show(lp.c[j]) + '. Od jaké ceny by se vyplatil?', [[h('zdražit o'), inp(z[j])], [h('na cenu'), inp(add(lp.c[j], z[j]))]], 'Potřebuješ, aby jeho z − c kleslo na nulu.', 'Přesně při téhle ceně je z − c = 0, takže vznikne alternativní řešení. Nad ní se výrobek dostane do plánu.', { svg: simplexTable(st, { col: j }) }); }),
      m('Rozsah stability zásoby', () => { let i = 0; const lp = lpGen({ rels: [0, 0, 0], steps: [2, 3], den: 3, ok: p => { const k = [0, 1, 2].filter(i => rangeB(last(p), i).every(x => x && x.d <= 3)); if (!k.length) return false; i = k[0]; return true; } }), st = end(lp), [lo, hi] = rangeB(st, i), b = lp.rows[i].b; return g(FN, FINAL + ' V jakém rozsahu se může měnit zásoba ' + (i + 1) + '. suroviny (teď ' + b + '), aby zůstala stejná báze?', [[h('od'), inp(add(b, lo))], [h('do'), inp(add(b, hi))]], 'Pro každý řádek vyřeš b + t · číslo ve sloupci ' + nm('d' + (i + 1)) + ' ≥ 0. Změna t vyjde od ' + show(lo) + ' do ' + show(hi) + '.', 'V tomhle rozsahu platí i duální cena.', { svg: simplexTable(st, { col: dcol(st, i) }) }); }),
      m('Rozsah stability ceny', () => { let j = 0; const lp = lpGen({ steps: [2, 3], ok: p => { const st = last(p), k = [0, 1].filter(j => st.basis.includes(j) && rangeC(st, j).every(x => x && x.d <= 4)); if (!k.length) return false; j = k[0]; return true; } }), st = end(lp), [lo, hi] = rangeC(st, j); return g(FN, FINAL + ' V jakém rozsahu se může měnit cena výrobku ' + nm(st.names[j]) + ' (teď ' + show(lp.c[j]) + '), aby byl výrobní plán pořád optimální?', [[h('od'), inp(add(lp.c[j], lo))], [h('do'), inp(add(lp.c[j], hi))]], 'Pro proměnné mimo bázi musí platit (z − c) + t · číslo v řádku ' + nm(st.names[j]) + ' ≥ 0. Změna t vyjde od ' + show(lo) + ' do ' + show(hi) + '.', 'Plán zůstane stejný, mění se jen hodnota z.', { svg: simplexTable(st) }); }),
      m('Sestav duální úlohu', () => { const lp = lpGen({ n: 3, rels: [0, 0] }); return g('Přepiš do tabulky', 'Sestav k úloze duální model.', [[h(''), h('y₁'), h('y₂'), h('typ'), h('b')], [h('ÚF')].concat(lp.rows.map(r => inp(r.b)), sel(['MAX', 'MIN'], 1), { v: '' }), ...lp.c.map((c, j) => [h((j + 1) + '. omezení')].concat(lp.rows.map(r => inp(r.a[j])), sel(REL, 1), inp(c)))], 'Sloupec x₁ bude první řádek. Pravé strany se stanou cenami.', 'Hodnota účelové funkce bude v optimu stejná: ' + show(objective(end(lp))) + '.', { eqs: eqsOf(lp) }); })
    ] }
  ]
};

/* ---------- doprava až do optima ---------- */
const total = a => a.reduce((x, y) => x + y, 0);
// úloha, kde skuteční dodavatelé nemají dost: poslední řádek je VDF
export function short(mm, n) { return until(() => { const T = transport(mm + 1, n), k = T.a.length - 1; T.c[k] = T.c[k].map(() => 0); return { ...T, fict: k }; }, T => T.a[T.fict] <= Math.min(...T.a.slice(0, -1))); }
const best = x => { const t = maxOf(x); return Object.keys(x).filter(k => x[k] === t); };
const walk = (T, x) => { const p = [x]; for (let i = 0; i < 9; i++) { const t = tests(T, x); if (maxOf(t) <= 0) return p; x = shift(x, loop(x, best(t)[0])); p.push(x); } return null; };
export const optimum = T => last(walk(T, vogel(T)));
const planned = (gen, f, ok) => until(() => { const T = gen(); return { T, x: f(T) }; }, q => regular(q.T, q.x) && ok(q));
export const modiItem = (T, x, q, more = {}) => { const w = walk(T, x); return { ui: 'steps', kind: 'Projdi celou metodu', q, T, start: x, m: modiSteps(T, x), fin: [[h('náklady ='), inp(cost(T, last(w)))]], hint: 'Vyber prázdné pole s největší kladnou perspektivitou U + V − sazba (malé číslo vlevo nahoře). Obvod a přesun udělá tabulka.', ex: 'Optimum je tam, kde není žádná perspektivita kladná.', ...more }; };
const modi = (gen, f, lo, hi) => { const { T, x } = planned(gen, f, q => { const w = walk(q.T, q.x); return w && w.length > lo && w.length <= hi + 1 && w.every(y => regular(q.T, y)); }); return [T, x]; };
export const indexItem = T => ({ ui: 'steps', kind: 'Projdi celou metodu', q: 'Obsazuj pole podle indexové metody, dokud nerozdělíš všechno.', T, m: indexSteps(T), hint: 'Vždycky nejnižší sazba z polí, která ještě nejsou škrtnutá.', ex: 'Metoda je rychlá, ale nekouká dopředu. Poslední pole pak často vyjdou draze.' });
const degenerate = () => until(() => { const T = transport(3, 3); return { T, x: vogel(T) }; }, q => Object.keys(q.x).length === 4 && epsCells(q.T, q.x).length < 5);
const tpt = (T, x) => { const { u, v } = potentials(T, x); return { T, x, u, v, t: tests(T, x) }; };
const optPlan = ok => { const q = until(() => { const T = transport(3, 3); return { T, x: vogel(T) }; }, q => { if (!regular(q.T, q.x)) return false; const w = walk(q.T, q.x); if (!w || !w.every(y => regular(q.T, y) && Object.values(y).every(v => v))) return false; q.x = last(w); return ok(q, tests(q.T, q.x)); }); return q; };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
const assign = max => until(() => { const c = M(3, 3, 3, 20), P = perms([0, 1, 2]).map(p => [p, total(p.map((j, i) => c[i][j]))]).sort((a, b) => max ? b[1] - a[1] : a[1] - b[1]); return { c, P }; }, q => q.P[0][1] !== q.P[1][1]);
export const DP_LESSONS = [
  { id: 'dp5', name: 'Indexová metoda', intro: [
    { h: 'Nejrychlejší výchozí řešení', p: 'Najdi v celé tabulce **nejnižší sazbu**, dej tam, co jde, vyčerpaný řádek nebo sloupec škrtni a hledej další nejnižší. Žádné diference.' },
    { h: 'Pozor na fiktivní nuly', p: 'Fiktivní dodavatel má sazby 0, takže by vyhrál hned. **Nech ho až na konec**, jinak rozdělíš zboží, které neexistuje, a na skutečné trasy zbydou drahá pole.' },
    { h: 'Vogel je většinou lepší', p: 'Indexová metoda nehledí na to, co tě bude stát zbytek. Výsledek z obou metod ale ještě musíš ověřit MODI metodou.' }
  ], items: [
    mc('Která metoda pro dopravní úlohu najde jistě optimum?', ['MODI metoda', 'Indexová metoda', 'Vogelova metoda', 'Metoda nejbližšího souseda'], 0, 'Indexová a Vogelova metoda dají jen výchozí řešení. MODI ho dotáhne do optima.'),
    mc('Kdy obsadíš pole fiktivního dodavatele v indexové metodě?', ['Až nakonec', 'Jako první, má nejnižší sazbu', 'Nikdy', 'Vždycky druhé v pořadí'], 0, 'Nula u něj neznamená levnou dopravu, jen že se nic neveze.'),
    m('Indexová metoda 3 × 3', () => indexItem(transport(3, 3))),
    m('Indexová metoda 3 × 4', () => indexItem(transport(3, 4))),
    m('Indexová metoda s fiktivním dodavatelem', () => indexItem(short(2, 3))),
    m('Které pole první', () => { const T = short(3, 3), c = Math.min(...T.c.slice(0, -1).flat()), ok = []; T.c.slice(0, -1).forEach((r, i) => r.forEach((v, j) => v === c && ok.push(key(i, j)))); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Indexová metoda. Klikni na pole, které obsadíš jako první.', tp: { T, x: {} }, ok, hint: 'Nejnižší sazba u skutečných dodavatelů.', ex: 'Sazba ' + c + '. Nuly u VDF přijdou na řadu až nakonec.' }; }),
    m('O kolik je Vogel lepší', () => { const { T, x, y } = until(() => { const T = transport(3, 3); return { T, x: greedy(T), y: vogel(T) }; }, q => regular(q.T, q.x) && cost(q.T, q.x) > cost(q.T, q.y)); return g('Spočítej náklady', 'Tohle vyšlo indexovou metodou. Vogel by vyšel na ' + cost(T, y) + '. Kolik ušetří?', [[h('náklady indexové'), inp(cost(T, x))], [h('úspora'), inp(cost(T, x) - cost(T, y))]], 'Množství krát sazba, všechno sečíst.', 'Vogel nemusí být lepší pokaždé, ale většinou je.', { tp: { T, x } }); })
  ] },
  { id: 'dp6', name: 'Degenerace a eps', intro: [
    { h: 'Co se pokazilo', p: 'Plán má mít **řádky + sloupce − 1** obsazených polí. Když se při rozdělování vyčerpá **řádek i sloupec najednou**, jedno pole chybí. Říká se tomu **degenerace** a potenciály pak nejdou dopočítat.' },
    { h: 'Řešení: eps', p: 'Do jednoho prázdného pole dáš **eps**, nepatrné množství. Počítá se jako obsazené, ale ve výsledku je to nula.' },
    { h: 'Kam ho dát', p: 'Jen do pole, ze kterého **nejde uzavřít obvod** přes obsazená pole. Jinak potenciály stejně nespočítáš. Když je takových polí víc, vyber nejnižší sazbu.' }
  ], items: [
    mc('Tabulka 4 × 5 má 7 obsazených polí. Kolik eps potřebuješ?', ['1', '0', '2', '7'], 0, 'Má jich být 4 + 5 − 1 = 8, jedno chybí.'),
    mc('Kdy při přesunu po obvodu vznikne degenerace?', ['Když se vynulují dvě pole najednou', 'Když má obvod víc než 4 rohy', 'Když je perspektivita nula', 'Když se nevynuluje žádné pole'], 0, 'Jedno pole má z plánu vypadnout. Druhé vynulované si nech jako eps.'),
    m('Je plán degenerovaný', () => { const d = Math.random() < .5, { T, x } = d ? degenerate() : planned(() => transport(3, 3), vogel, () => true), n = Object.keys(x).length; return g(FN, 'Spočítej obsazená pole a řekni, jestli je plán degenerovaný.', [[h('má být'), inp(5)], [h('je'), inp(n)], [h('degenerovaný'), sel(['ano', 'ne'], d ? 0 : 1)]], 'Má být: řádky + sloupce − 1.', d ? 'Jedno pole chybí, doplní se eps.' : 'Počet sedí, můžeš rovnou počítat U a V.', { tp: { T, x } }); }),
    ...['Kam patří eps', 'Eps ještě jednou'].map(t => m(t, () => { const { T, x } = degenerate(), ok = epsCells(T, x); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Plán je degenerovaný. Klikni na některé pole, kam se dá dát eps.', tp: { T, x }, ok, hint: 'Zkus z pole udělat uzavřený obvod přes obsazená pole. Když to jde, eps tam nepatří.', ex: 'Eps může být v ' + ok.map(cname).join(', ') + '. Nejlepší je pole s nejnižší sazbou.' }; })),
    m('Potenciály s eps', () => { const { T, x } = degenerate(), e = epsCells(T, x).sort((a, b) => T.c[a[0]][a[2]] - T.c[b[0]][b[2]])[0], y = { ...x, [e]: 0 }, { u, v } = potentials(T, y); return g('Spočítej U a V', 'Eps je doplněné. Dopočítej U a V.', [[h('')].concat([0, 1, 2].map(i => h('U' + sub(i + 1)))), [h('řádky'), { v: 0 }, inp(u[1]), inp(u[2])], [h('')].concat([0, 1, 2].map(j => h('V' + sub(j + 1)))), [h('sloupce')].concat(v.map(inp))], 'Pole s eps ber jako obsazené: i pro něj platí U + V = sazba.', 'Bez eps by některé U nebo V nešlo určit.', { tp: { T, x: y } }); })
  ] },
  { id: 'dp7', name: 'MODI až do optima', intro: [
    { h: 'Celý kruh', p: '**1.** Potenciály z obsazených polí. **2.** Perspektivita prázdných polí. **3.** Největší kladná vstupuje. **4.** Uzavřený obvod a přesun nejmenšího množství z polí s mínusem. **5.** Zase od začátku, dokud je něco kladné.' },
    { h: 'O kolik to zlevní', p: 'Úspora = perspektivita × přesunuté množství. Díky tomu nové náklady poznáš bez přepočítávání celé tabulky.' },
    { h: 'V téhle lekci', p: 'Klikáš jen na vstupující pole. U, V, perspektivity i přesun udělá tabulka, takže vidíš celý postup v kuse.' }
  ], items: [
    m('Úspora jednoho kroku', () => { const { T, x } = planned(() => transport(3, 3), northWest, q => { const t = tests(q.T, q.x); return maxOf(t) > 0 && best(t).length === 1; }), t = tests(T, x), k = best(t)[0], lp = loop(x, k), q = theta(x, lp); return g(FN, 'Vstupuje pole ' + cname(k) + ', obvod je vyznačený. Jaké budou nové náklady? Teď jsou ' + cost(T, x) + '.', [[h('přesune se'), inp(q)], [h('perspektivita'), inp(t[k])], [h('úspora'), inp(q * t[k])], [h('nové náklady'), inp(cost(T, x) - q * t[k])]], 'Úspora je přesunuté množství krát perspektivita.', q + ' · ' + t[k] + ' = ' + q * t[k] + '.', { tp: { ...tpt(T, x), t: undefined, lp } }); }),
    m('MODI 3 × 3', () => modiItem(...modi(() => transport(3, 3), northWest, 1, 3), 'Dotáhni plán do optima.')),
    m('MODI 3 × 4', () => modiItem(...modi(() => transport(3, 4), northWest, 1, 4), 'Dotáhni plán do optima.')),
    m('MODI po indexové metodě', () => modiItem(...modi(() => transport(3, 4), greedy, 1, 4), 'Výchozí řešení je z indexové metody. Dotáhni ho do optima.')),
    m('MODI s fiktivním dodavatelem', () => modiItem(...modi(() => short(2, 3), greedy, 1, 3), 'Poslední řádek je fiktivní dodavatel. Dotáhni plán do optima.')),
    m('Optimum bez pomoci', () => { const T = until(() => transport(3, 3), T => regular(T, vogel(T)) && walk(T, vogel(T))); return g(FN, 'Najdi optimální plán na papíře nebo v Excelu a zapiš náklady.', [[h('náklady ='), inp(cost(T, optimum(T)))]], 'Začni Vogelem, pak spočítej potenciály a perspektivity.', 'Jeden z optimálních plánů: ' + Object.entries(optimum(T)).filter(e => e[1]).sort().map(([k, v]) => cname(k) + ' ' + v).join(', ') + '.', { tp: { T, x: {} } }); })
  ] },
  { id: 'dp8', name: 'Co vyčíst z optima', intro: [
    { h: 'Alternativní plán', p: 'Když má prázdné pole v optimu perspektivitu **0**, můžeš přes něj vozit taky a náklady zůstanou stejné. Existuje tedy alternativní řešení.' },
    { h: 'O kolik zlevnit trasu', p: 'Perspektivita **−4** říká, že trasa je o 4 dražší, než by se vyplatilo. Musela by zlevnit **aspoň o 4**, aby se začala používat.' },
    { h: 'Vynucená trasa', p: 'Když po ní přesto pošleš jednu jednotku, náklady **vzrostou o 4**. Za deset jednotek o 40, dokud to obvod dovolí.' }
  ], items: [
    mc('Dopravní úloha, která je vyvážená a má nezáporné sazby:', ['má vždycky aspoň jedno optimální řešení', 'nemusí mít optimální řešení', 'má vždycky právě jedno optimální řešení', 'má vždycky nekonečně mnoho řešení'], 0, 'Zboží vždycky nějak rozvézt jde a náklady nemůžou klesat donekonečna.'),
    m('Kolik řešení má tenhle plán', () => { const alt = Math.random() < .5, { T, x } = optPlan((q, t) => Object.values(t).some(v => v === 0) === alt); return pickOne(FO, 'Tohle je optimální plán. Existuje i jiný se stejnými náklady?', ['Ano', 'Ne'], alt ? 0 : 1, 'Hledej nulu mezi perspektivitami.', alt ? 'Pole ' + Object.keys(tests(T, x)).filter(k => tests(T, x)[k] === 0).map(cname).join(', ') + ' má perspektivitu 0.' : 'Všechny perspektivity jsou záporné.', { tp: tpt(T, x), fixed: true }); }),
    m('Která trasa má zlevnit nejméně', () => { const { T, x } = optPlan((q, t) => maxOf(t) < 0), t = tests(T, x), mx = maxOf(t), ok = best(t), [i, j] = ok[0].split(','); return g(FN, 'Plán je optimální. Pole ' + cname(ok[0]) + ' se nepoužívá, sazba je ' + T.c[i][j] + '. Pod jakou sazbu musí klesnout, aby se vyplatilo?', [[h('zlevnit o'), inp(-mx)], [h('na sazbu'), inp(T.c[i][j] + mx)]], 'Perspektivita se musí dostat na nulu.', 'Při sazbě ' + (T.c[i][j] + mx) + ' je perspektivita 0, pod ní se trasa začne používat.', { tp: tpt(T, x) }); }),
    m('Vynucená dodávka', () => { const { T, x } = optPlan((q, t) => maxOf(t) < 0), t = tests(T, x), k = one(Object.keys(t)), n = R(1, Math.min(4, theta(x, loop(x, k)))); return g(FN, 'Odběratel trvá na tom, že chce ' + n + ' ks trasou ' + cname(k) + '. O kolik stoupnou náklady?', [[h('stoupnou o'), inp(-n * t[k])], [h('nové náklady'), inp(cost(T, x) - n * t[k])]], 'Množství krát perspektivita, jen s opačným znaménkem.', n + ' · ' + -t[k] + ' = ' + -n * t[k] + '. Původní náklady jsou ' + cost(T, x) + '.', { tp: tpt(T, x) }); }),
    m('Kdo nedostane všechno', () => { const { T, x } = planned(() => short(2, 3), greedy, q => walk(q.T, q.x)), y = last(walk(T, x)); return g(FN, 'Optimální plán s fiktivním dodavatelem. Kolik ve skutečnosti chybí jednotlivým odběratelům?', T.b.map((_, j) => [h(S(j)), inp(y[key(T.fict, j)] || 0)]), 'Podívej se do řádku VDF.', 'Co „veze“ fiktivní dodavatel, to odběratel nedostane.', { tp: { T, x: y } }); })
  ] },
  { id: 'dp9', name: 'Přiřazovací úloha', intro: [
    { h: 'Každý jednu práci', p: 'Tři lidi, tři úkoly, každý dostane právě jeden. Je to dopravní úloha, kde jsou všechny **kapacity i požadavky 1**.' },
    { h: 'Proč je vždycky degenerovaná', p: 'V tabulce 3 × 3 má být 5 obsazených polí, ale přiřazení jsou jen 3. Dvě pole proto dostanou eps.' },
    { h: 'Malou úlohu projdeš ručně', p: 'Pro 3 × 3 existuje 6 možností. Sečti je a vyber nejlepší. Větší se řeší Vogelem a MODI metodou.' }
  ], items: [
    mc('Kolik přiřazení existuje pro 4 lidi a 4 úkoly?', ['24', '16', '8', '4'], 0, 'První má 4 možnosti, druhý 3, třetí 2: 4 · 3 · 2 · 1 = 24.'),
    mc('Jaké kapacity mají řádky v přiřazovací úloze?', ['Samé jedničky', 'Podle rychlosti pracovníka', 'Samé nuly', 'Počet úkolů'], 0, 'Každý člověk dělá právě jednu věc.'),
    ...[['Rozděl úkoly co nejrychleji', false], ['Rozděl prodejce podle zisku', true]].map(([t, max]) => m(t, () => { const { c, P } = assign(max), who = ['Alena', 'Bořek', 'Cyril'], w = ['A', 'B', 'C']; return g('Přiřaď', max ? 'V tabulce je zisk, který prodejce přinese v oblasti A, B a C. Rozděl je tak, aby byl zisk co největší.' : 'V tabulce jsou hodiny, které člověk potřebuje na úkol A, B a C. Rozděl úkoly tak, aby byl součet hodin co nejmenší.', who.map((n, i) => [h(n), sel(w, P[0][0][i])]).concat([[h('celkem'), inp(P[0][1])]]), 'Možností je jen 6, projdi je všechny.', 'Druhá nejlepší možnost má součet ' + P[1][1] + '.', { tabs: [{ n: '', rows: [[h('')].concat(w.map(h)), ...c.map((r, i) => [h(who[i])].concat(r.map(v => ({ v }))))] }] }); })),
    m('Kolik eps', () => { const n = R(3, 6); return g(FN, 'Přiřazovací úloha ' + n + ' × ' + n + '. Kolik polí má být obsazených a kolik jich dostane eps?', [[h('má být'), inp(2 * n - 1)], [h('skutečných přiřazení'), inp(n)], [h('eps'), inp(n - 1)]], 'Má být: řádky + sloupce − 1.', (2 * n - 1) + ' − ' + n + ' = ' + (n - 1) + '.'); })
  ] }
];
export function greedy(T) { const s = indexSteps(T); let st = s.st; while (!s.done(st)) st = s.go(st, [...s.moves(st)][0]); return st.x; }
