/* Kurz matiky (matice, model úlohy, dopravní úloha). Úlohy typu „m“ mají gen(): při každém
   otevření vzniknou nová čísla. Tvar zadání, které gen() vrací, čte src/mathui.js. */
import { R, nz, one, M, until, sub, mc, m, h, inp, S, asInputs, par, xs, equation, system, echelon, tableau, REL, sel, transport, plan, D, cname, maxOf } from './mathgen.js';
import { matAdd, matMul, transpose, jordan, rank, show, vogelState, penalties, vogelMoves, vogel, northWest, potentials, tests, loop, theta, shift, cost, key } from './math.js';
import { MORE, MA_LESSONS, MO_LESSONS, SIMPLEX, DP_LESSONS } from './matika2.js';
import { EXCEL } from './matika5.js';
import { TABULKY, ZE_ZADANI } from './matika4.js';
import { OKRUH, HRY, ROZHOD, KRIT, TEORIE, NANECISTO } from './matika3.js';

/* ---------- 1. matice ---------- */
const MATICE = {
  id: 'ma', name: 'Matice a soustavy rovnic', desc: 'Od toho, co je prvek matice, po Jordanovu eliminaci, kterou si naklikáš přímo v tabulce.', lessons: [
    { id: 'ma1', name: 'Matice od nuly', intro: [
      { h: 'Matice je tabulka čísel', p: 'Typ matice říká, kolik má řádků a kolik sloupců. Matice **2 × 3** má 2 řádky a 3 sloupce. Vždycky nejdřív řádky, potom sloupce.', mat: [[4, 1, 7], [0, 5, 2]] },
      { h: 'Prvek a₂₃', p: 'První index je řádek, druhý sloupec. V matici nahoře je **a₂₃ = 2**: druhý řádek, třetí sloupec.' },
      { h: 'Sčítání a násobení číslem', p: 'Sčítá se prvek po prvku, takže obě matice musí mít stejný typ. Když násobíš matici číslem, vynásobíš jím každý prvek.' },
      { h: 'Transponovaná matice', p: 'Řádky se stanou sloupci. Z prvního řádku je první sloupec, z typu 2 × 3 je typ 3 × 2. Značí se Aᵀ.' }
    ], items: [
      mc('Matice má 3 řádky a 4 sloupce. Jaký je její typ?', ['3 × 4', '4 × 3', '12', '3 + 4'], 0, 'Nejdřív počet řádků, potom počet sloupců.'),
      mc('Kdy můžeš dvě matice sečíst?', ['Když mají stejný typ', 'Když jsou obě čtvercové', 'Vždycky', 'Když má první tolik sloupců jako druhá řádků'], 0, 'Sčítá se prvek po prvku, takže každý prvek musí mít ve druhé matici protějšek. Poslední možnost je podmínka pro násobení.'),
      m('Najdi prvek matice', () => { const A = M(3, 4), i = R(0, 2), j = R(0, 3); return { ui: 'cell', kind: 'Klikni do matice', q: 'Klikni na prvek a' + sub(i + 1) + sub(j + 1) + '.', mat: true, rows: A.map((r, a) => r.map((v, b) => ({ v, k: key(a, b) }))), ok: [key(i, j)], hint: 'První index je řádek, druhý sloupec.', ex: 'a' + sub(i + 1) + sub(j + 1) + ' leží v ' + (i + 1) + '. řádku a ' + (j + 1) + '. sloupci.' }; }),
      m('Součet matic', () => { const A = M(2, 2), B = M(2, 2); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej A + B.', pre: [{ n: 'A', m: A }, { n: 'B', m: B }], label: 'A + B', mat: true, rows: asInputs(matAdd(A, B)), hint: 'Levý horní prvek: ' + A[0][0] + ' + ' + par(B[0][0]) + '.', ex: 'Sečteš prvky, které leží na stejném místě.' }; }),
      m('Násobení matice číslem', () => { const k = one([-3, -2, 2, 3, 4]), A = M(2, 3); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej ' + show(k) + ' · A.', pre: [{ n: 'A', m: A }], label: show(k) + ' · A', mat: true, rows: asInputs(A.map(r => r.map(x => k * x || 0))), hint: 'Každý prvek vynásob číslem ' + show(k) + '. Pozor na znaménka.', ex: 'Číslem se násobí úplně každý prvek.' }; }),
      m('Transponovaná matice', () => { const A = M(2, 3); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Zapiš transponovanou matici Aᵀ.', pre: [{ n: 'A', m: A }], label: 'Aᵀ', mat: true, rows: asInputs(transpose(A)), hint: 'První řádek matice A napiš do prvního sloupce.', ex: 'Řádky matice A jsou sloupce matice Aᵀ.' }; }),
      m('Kombinace matic', () => { const A = M(2, 2, -3, 5), B = M(2, 2, -3, 5); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej 2A − B.', pre: [{ n: 'A', m: A }, { n: 'B', m: B }], label: '2A − B', mat: true, rows: asInputs(A.map((r, i) => r.map((x, j) => 2 * x - B[i][j]))), hint: 'Levý horní prvek: 2 · ' + par(A[0][0]) + ' − ' + par(B[0][0]) + '.', ex: 'Nejdřív vynásob A dvěma, potom odečti B prvek po prvku.' }; })
    ] },
    { id: 'ma2', name: 'Násobení matic', intro: [
      { h: 'Řádek krát sloupec', p: 'Prvek výsledku v řádku i a sloupci j dostaneš z **i-tého řádku první matice** a **j-tého sloupce druhé**: první krát první, druhý krát druhý a všechno sečti.', code: '| 1  2 |   | 5 |   | 1·5 + 2·6 |   | 17 |\n| 3  4 | · | 6 | = | 3·5 + 4·6 | = | 39 |' },
      { h: 'Kdy to jde', p: 'První matice musí mít tolik sloupců, kolik má druhá řádků. Typ **(2 × 3) · (3 × 4)** dá výsledek **2 × 4**: vnitřní čísla se musí rovnat, vnější jsou typ výsledku.' },
      { h: 'Na pořadí záleží', p: 'A · B většinou není totéž co B · A. Někdy druhý součin ani neexistuje.' }
    ], items: [
      mc('Platí pro matice vždy A · B = B · A?', ['Ne, na pořadí záleží', 'Ano, vždycky', 'Ano, když jsou čtvercové', 'Ano, když mají stejný typ'], 0, 'Násobení matic není komutativní ani u čtvercových matic.'),
      m('Typ součinu', () => { const a = R(2, 4), b = R(2, 5), c = R(2, 4), d = Math.random() < .35 ? until(() => R(2, 5), x => x !== b) : b, ok = b === d; const opts = [...new Set([a + ' × ' + c, 'Vynásobit nejdou', b + ' × ' + d, c + ' × ' + a, a + ' × ' + d])].slice(0, 4); return { ui: 'mc', kind: 'Vyber správnou odpověď', q: 'Matice A je typu ' + a + ' × ' + b + ', matice B typu ' + d + ' × ' + c + '. Jakého typu je A · B?', o: opts, a: ok ? 0 : 1, hint: 'Porovnej vnitřní čísla: ' + b + ' a ' + d + '.', ex: ok ? 'Vnitřní čísla se rovnají (' + b + '), vnější dají typ výsledku ' + a + ' × ' + c + '.' : 'A má ' + b + ' sloupců a B má ' + d + ' řádků. Čísla se nerovnají, součin neexistuje.' }; }),
      m('Jeden prvek součinu', () => { const A = M(2, 3, -2, 5), B = M(3, 2, -2, 5), i = R(0, 1), j = R(0, 1), t = A[i].map((x, k) => par(x) + ' · ' + par(B[k][j])).join(' + '); return { ui: 'grid', kind: 'Spočítej jeden prvek', q: 'C = A · B. Kolik je c' + sub(i + 1) + sub(j + 1) + '?', pre: [{ n: 'A', m: A, row: i }, { n: 'B', m: B, col: j }], rows: [[h('c' + sub(i + 1) + sub(j + 1) + ' ='), inp(matMul(A, B)[i][j])]], hint: 'Vyznačený řádek krát vyznačený sloupec: ' + t + '.', ex: t + ' = ' + show(matMul(A, B)[i][j]) }; }),
      m('Matice krát vektor', () => { const A = M(2, 2, -2, 6), B = M(2, 1, 1, 6); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej A · B.', pre: [{ n: 'A', m: A }, { n: 'B', m: B }], label: 'A · B', mat: true, rows: asInputs(matMul(A, B)), hint: 'První řádek: ' + A[0].map((x, k) => par(x) + ' · ' + par(B[k][0])).join(' + ') + '.', ex: 'Každý řádek matice A vynásobíš se sloupcem B.' }; }),
      m('Součin matic 2 × 2', () => { const A = M(2, 2, -2, 5), B = M(2, 2, -2, 5); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej A · B.', pre: [{ n: 'A', m: A }, { n: 'B', m: B }], label: 'A · B', mat: true, rows: asInputs(matMul(A, B)), hint: 'Levý horní prvek: ' + A[0].map((x, k) => par(x) + ' · ' + par(B[k][0])).join(' + ') + '.', ex: 'Řádek první matice krát sloupec druhé.' }; }),
      m('Součin matic 2 × 3 a 3 × 2', () => { const A = M(2, 3, -2, 4), B = M(3, 2, -2, 4); return { ui: 'grid', kind: 'Dopočítej matici', q: 'Spočítej A · B.', pre: [{ n: 'A', m: A }, { n: 'B', m: B }], label: 'A · B', mat: true, rows: asInputs(matMul(A, B)), hint: 'Výsledek je typu 2 × 2. Levý horní prvek: ' + A[0].map((x, k) => par(x) + ' · ' + par(B[k][0])).join(' + ') + '.', ex: 'Vnitřní trojky se spárují, zůstane typ 2 × 2.' }; })
    ] },
    { id: 'ma3', name: 'Jordanova eliminace', intro: [
      { h: 'Ze soustavy tabulka', p: 'Do řádku opíšeš čísla u neznámých a za čáru pravou stranu. Když neznámá v rovnici chybí, napiš **0**.', code: '2x₁ +  x₂ = 5      | 2  1 | 5 |\n x₁ − 3x₂ = −1     | 1 −3 | −1 |' },
      { h: 'Pivot', p: 'Pivot (řídící prvek) je nenulový prvek, ze kterého chceš udělat **jedničku** a ve zbytku jeho sloupce **nuly**. Obvykle jdeš po diagonále.' },
      { h: 'Krok má dvě části', p: '**1. Řídící řádek** vyděl pivotem. **2. Každý další řádek**: starý řádek mínus (jeho číslo ve sloupci pivotu) krát nový řídící řádek.' },
      { h: 'Konec', p: 'V každém sloupci neznámé je jedna jednička a jinak nuly. Řešení přečteš na pravé straně.' }
    ], items: [
      mc('Co uděláš s řídícím řádkem?', ['Vydělím ho pivotem', 'Vynuluju ho', 'Odečtu od něj ostatní řádky', 'Nechám ho být'], 0, 'Tím vznikne na místě pivotu jednička.'),
      m('Soustava do tabulky', () => { const { S } = system(3); S[R(0, 2)][R(0, 2)] = 0; return { ui: 'grid', kind: 'Přepiš do tabulky', q: 'Zapiš soustavu rovnic do tabulky.', eqs: S.map(equation), rows: [xs(3).map(h).concat(h('=')), ...asInputs(S)], bar: 3, hint: 'Chybějící neznámá má koeficient 0. Samotné x₁ znamená 1.', ex: 'Do sloupce opisuješ číslo u neznámé i se znaménkem.' }; }),
      m('Nový řídící řádek', () => { const p = one([2, 3, 4, -2]), row = [p, p * nz(-3, 3), p * R(1, 5)], B = [row, [nz(-3, 4), R(-3, 4), R(1, 9)]]; return { ui: 'grid', kind: 'První část kroku', q: 'Pivot je vyznačený. Spočítej nový řídící řádek.', pre: [{ n: '', m: B, cell: key(0, 0), bar: 2 }], rows: [[...xs(2), '='].map(h), ...asInputs([jordan(B, 0, 0)[0]])], bar: 2, hint: 'Celý řádek vyděl číslem ' + show(p) + '.', ex: 'Na místě pivotu musí vyjít 1.' }; }),
      m('Přepočet dalšího řádku', () => { const B = [[1, nz(-3, 4), R(1, 6)], [nz(-3, 4), R(-3, 5), R(1, 9)]], k = B[1][0]; return { ui: 'grid', kind: 'Druhá část kroku', q: 'Řídící řádek už je hotový. Přepočítej druhý řádek tak, aby pod jedničkou byla nula.', pre: [{ n: '', m: B, cell: key(0, 0), bar: 2 }], rows: [[...xs(2), '='].map(h), ...asInputs([jordan(B, 0, 0)[1]])], bar: 2, hint: 'Druhý řádek mínus ' + par(k) + ' krát první. Druhé číslo: ' + show(B[1][1]) + ' − ' + par(k) + ' · ' + par(B[0][1]) + '.', ex: 'Starý řádek − ' + par(k) + ' · řídící řádek.' }; }),
      m('Celý krok eliminace', () => { const B = [[one([1, 2, -1]), 0, 0], [nz(-2, 3), R(-3, 4), R(0, 8)], [nz(-2, 3), R(-3, 4), R(0, 8)]]; B[0][1] = B[0][0] * nz(-2, 3); B[0][2] = B[0][0] * R(1, 5); return { ui: 'grid', kind: 'Celý krok najednou', q: 'Udělej jeden krok Jordanovy eliminace s vyznačeným pivotem.', pre: [{ n: 'Před krokem', m: B, cell: key(0, 0), bar: 2 }], label: 'Po kroku', rows: [[...xs(2), '='].map(h), ...asInputs(jordan(B, 0, 0))], bar: 2, hint: 'Nejdřív vyděl první řádek číslem ' + show(B[0][0]) + '. Potom od druhého řádku odečti ' + par(B[1][0]) + ' krát nový první řádek.', ex: 'Sloupec pivotu skončí jako 1, 0, 0.' }; }),
      m('Vyřeš soustavu 2 × 2', () => jordanItem(2)),
      m('Vyřeš soustavu 3 × 3', () => jordanItem(3)),
      m('Další soustava 3 × 3', () => jordanItem(3))
    ] },
    { id: 'ma4', name: 'Hodnost a Frobeniova věta', intro: [
      { h: 'Hodnost', p: 'Hodnost matice je počet **nenulových řádků** po eliminaci. Říká, kolik rovnic je opravdu nezávislých.' },
      { h: 'Frobeniova věta', p: 'Soustava má řešení právě tehdy, když je hodnost matice soustavy **stejná** jako hodnost rozšířené matice (i s pravou stranou).' },
      { h: 'Kolik řešení', p: 'Hodnosti se liší: **žádné**. Stejné a rovné počtu neznámých: **právě jedno**. Stejné, ale menší než počet neznámých: **nekonečně mnoho**.' },
      { h: 'Podle čeho to poznáš v tabulce', p: 'Řádek **0 0 0 | 5** říká 0 = 5, to nejde. Řádek **0 0 0 | 0** je v pořádku, jen jsi přišel o jednu rovnici.' }
    ], items: [
      mc('Po eliminaci vyjde řádek 0 0 0 | 4. Co to znamená?', ['Soustava nemá řešení', 'Soustava má nekonečně mnoho řešení', 'x₃ = 4', 'Řádek můžeš škrtnout'], 0, 'Řádek říká 0 = 4, což neplatí nikdy. Hodnost rozšířené matice je o jedna větší.'),
      mc('Hodnost matice soustavy je 2, rozšířené matice taky 2 a neznámé jsou 3. Kolik je řešení?', ['Nekonečně mnoho', 'Právě jedno', 'Žádné', 'Dvě'], 0, 'Hodnosti se rovnají, takže řešení existuje. Jsou menší než počet neznámých, takže jednu neznámou si můžeš zvolit.'),
      m('Hodnost z upravené matice', () => { const E = echelon(R(1, 3)); return { ui: 'grid', kind: 'Doplň číslo', q: 'Matice je už po eliminaci. Jaká je její hodnost?', pre: [{ n: '', m: E }], rows: [[h('h(A) ='), inp(rank(E, 4))]], hint: 'Spočítej řádky, ve kterých je aspoň jedno nenulové číslo.', ex: 'Hodnost je počet nenulových řádků.' }; }),
      m('Hodnost obou matic', () => { const { E, r, e } = tableau(one(['0', '1', 'n'])); return { ui: 'grid', kind: 'Doplň čísla', q: 'Soustava po eliminaci. Urči hodnost matice soustavy (vlevo od čáry) a rozšířené matice.', pre: [{ n: '', m: E, bar: 3 }], rows: [[h('h(A) ='), inp(r)], [h('h(A | b) ='), inp(e)]], hint: 'U h(A) koukej jen na čísla vlevo od čáry.', ex: r === e ? 'Hodnosti se rovnají, soustava má řešení.' : 'Hodnosti se liší, soustava řešení nemá.' }; }),
      ...['Počet řešení soustavy', 'Počet řešení ještě jednou'].map(q => m(q, () => { const k = one(['0', '1', 'n']), { E, r, e } = tableau(k); return { ui: 'mc', kind: 'Vyber správnou odpověď', q: 'Soustava tří neznámých po eliminaci. Kolik má řešení?', pre: [{ n: '', m: E, bar: 3 }], o: ['Žádné', 'Právě jedno', 'Nekonečně mnoho'], a: '01n'.indexOf(k), fixed: true, hint: 'Porovnej h(A) a h(A | b), pak je srovnej s počtem neznámých (3).', ex: 'h(A) = ' + r + ', h(A | b) = ' + e + ', neznámé jsou 3.' }; }))
    ] }
  ]
};
function jordanItem(n) {
  const { sol, S } = system(n);
  return { ui: 'jordan', kind: 'Vyřeš soustavu klikáním', q: 'Klikni na pivot, aplikace krok přepočítá. Pokračuj, dokud řešení nepřečteš z tabulky, a zapiš ho.', eqs: S.map(equation), start: S, n, sol, hint: 'V každém řádku i sloupci neznámé vyber pivot jen jednou. Nejlíp se počítá s jedničkou.', ex: 'Dosaď výsledek do původních rovnic a ověř si, že sedí.' };
}
/* ---------- 2. ze zadání do tabulky ---------- */
// res: [název, koeficienty, znak, pravá strana]
const STORIES = [
  () => { const a = [R(4, 8), R(1, 3)], b = [R(3, 6), R(2, 5)], w = R(12, 30) * 10, l = R(10, 20) * 10, k = R(5, 15), z = [R(8, 15) * 100, R(3, 6) * 100];
    return { text: 'Truhlárna vyrábí stoly a židle. Na jeden stůl padne ' + a[0] + ' m² dřeva a ' + b[0] + ' h práce, na jednu židli ' + a[1] + ' m² dřeva a ' + b[1] + ' h práce. Ve skladu je ' + w + ' m² dřeva a truhláři mají k dispozici ' + l + ' h. Restaurace už si objednala, takže židlí musí být aspoň ' + k + '. Zisk ze stolu je ' + z[0] + ' Kč, ze židle ' + z[1] + ' Kč. Chce co největší zisk.', vars: ['stoly', 'židle'], res: [['dřevo', a, 0, w], ['práce', b, 0, l], ['objednávka židlí', [0, 1], 1, k]], goal: 'zisk', obj: z, max: true }; },
  () => { const p = [R(2, 5) * 10, R(6, 9) * 10], v = [R(4, 6), R(1, 2)], P = R(20, 40) * 100, V = R(10, 20) * 10, m = R(11, 15) * 10, c = [R(6, 9), R(10, 15)];
    return { text: 'Farmář míchá krmnou dávku ze dvou krmiv. Kilo krmiva A stojí ' + c[0] + ' Kč a má ' + p[0] + ' g bílkovin a ' + v[0] + ' mg vitamínů. Kilo krmiva B stojí ' + c[1] + ' Kč a má ' + p[1] + ' g bílkovin a ' + v[1] + ' mg vitamínů. Zvířata potřebují alespoň ' + P + ' g bílkovin a alespoň ' + V + ' mg vitamínů. Do násypky se vejde nejvýše ' + m + ' kg. Směs má být co nejlevnější.', vars: ['krmivo A', 'krmivo B'], res: [['bílkoviny', p, 1, P], ['vitamíny', v, 1, V], ['násypka', [1, 1], 0, m]], goal: 'náklady', obj: c, max: false }; },
  () => { const c = [R(2, 4), R(6, 9), R(10, 14)], B = R(15, 30) * 10, r = R(8, 16), t = R(3, 6), z = [R(4, 8), R(12, 18), R(20, 30)];
    return { text: 'E-shop plánuje kampaň. Příspěvek na síti stojí ' + c[0] + ' tis. Kč a osloví ' + z[0] + ' tisíc lidí. Spot v rádiu stojí ' + c[1] + ' tis. Kč a osloví ' + z[1] + ' tisíc lidí. Billboard stojí ' + c[2] + ' tis. Kč a osloví ' + z[2] + ' tisíc lidí. Rozpočet je ' + B + ' tis. Kč. Rádio nabízí maximálně ' + r + ' spotů a šéfka chce mít aspoň ' + t + ' billboardů. Kampaň má oslovit co nejvíc lidí.', vars: ['příspěvky', 'spoty', 'billboardy'], res: [['rozpočet', c, 0, B], ['spoty v rádiu', [0, 1, 0], 0, r], ['billboardy', [0, 0, 1], 1, t]], goal: 'oslovení lidé', obj: z, max: true }; },
  () => { const h1 = [R(1, 3), R(4, 6)], ink = [R(2, 5), R(6, 9)], H = R(8, 16) * 10, I = R(37, 50) * 10, z = [R(15, 30), R(50, 80)];
    return { text: 'Tiskárna tiskne série letáků a plakátů. Série letáků zabere ' + h1[0] + ' h a ' + ink[0] + ' l barvy, série plakátů ' + h1[1] + ' h a ' + ink[1] + ' l barvy. Stroj je pronajatý a musí běžet přesně ' + H + ' h. Barvy je nejvýš ' + I + ' l. Série letáků vynese ' + z[0] + ' tis. Kč, série plakátů ' + z[1] + ' tis. Kč. Zisk má být co největší.', vars: ['letáky', 'plakáty'], res: [['čas stroje', h1, 2, H], ['barva', ink, 0, I]], goal: 'zisk', obj: z, max: true }; },
  () => { const w = [R(2, 4), R(3, 6), R(1, 3)], t = [R(1, 3), R(2, 5), R(1, 2)], W = R(15, 30) * 10, T = R(12, 20) * 10, s = R(20, 40), z = [R(20, 40), R(45, 70), R(12, 22)];
    return { text: 'Pekárna peče chleba, dorty a bagety. Na chleba potřebuje ' + w[0] + ' kg mouky a ' + t[0] + ' h pece, na dort ' + w[1] + ' kg mouky a ' + t[1] + ' h pece, na várku baget ' + w[2] + ' kg mouky a ' + t[2] + ' h pece. Mouky má ' + W + ' kg, pec běží nejvýše ' + T + ' h. Dohromady musí upéct aspoň ' + s + ' kusů a várek. Na chlebu vydělá ' + z[0] + ' Kč, na dortu ' + z[1] + ' Kč, na várce baget ' + z[2] + ' Kč. Chce vydělat co nejvíc.', vars: ['chleba', 'dorty', 'bagety'], res: [['mouka', w, 0, W], ['pec', t, 0, T], ['celkem', [1, 1, 1], 1, s]], goal: 'zisk', obj: z, max: true }; }
];
function modelItem(st, given) {
  const n = st.vars.length, head = [h('')].concat(st.vars.map((v, i) => h('x' + sub(i + 1) + ' ' + v)), h('typ'), h('b'));
  const rows = st.res.map((r, i) => [h(r[0])].concat(r[1].map(x => given && i === 0 ? { v: x } : inp(x)), given && i === 0 ? { v: REL[r[2]] } : sel(REL, r[2]), given && i === 0 ? { v: r[3] } : inp(r[3])));
  rows.unshift([h('ÚF: ' + st.goal)].concat(st.obj.map(inp), sel(['MAX', 'MIN'], st.max ? 0 : 1), { v: '' }));
  return { ui: 'grid', kind: 'Vyplň tabulku modelu', q: given ? 'První omezení máš hotové. Doplň zbytek modelu.' : 'Přepiš zadání do tabulky.', tap: true, text: st.text, rows: [head, ...rows], hint: 'Jeden řádek tabulky je jedno omezení. „Nejvýše“ a „má k dispozici“ je ≤, „aspoň“ je ≥, „přesně“ je =. Když se omezení proměnné netýká, patří k ní 0.', ex: 'A nezapomeň na podmínky nezápornosti: ' + st.vars.map((_, i) => 'x' + sub(i + 1)).join(', ') + ' ≥ 0.' };
}
const MODEL = {
  id: 'mo', name: 'Ze zadání do tabulky', desc: 'Z odstavce textu vytáhneš proměnné, omezení a cíl. Přesně to, na čem se slovní úlohy zasekávají.', lessons: [
    { id: 'mo1', name: 'Proměnné, omezení, cíl', intro: [
      { h: '1. O čem rozhoduješ?', p: 'Proměnná je to, co si firma **může sama zvolit**: kolik stolů vyrobí, kolik kilo krmiva koupí. Dřevo ve skladu proměnná není, to je dané.' },
      { h: '2. Co tě omezuje?', p: 'Každé „má k dispozici“, „nejvýše“, „aspoň“ nebo „přesně“ je **jedno omezení**, tedy jeden řádek tabulky.', code: 'nejvýše, maximálně, má k dispozici   →  ≤\naspoň, minimálně, potřebuje          →  ≥\npřesně, musí se rovnat               →  =' },
      { h: '3. Co chceš?', p: 'Zisk a tržby se **maximalizují**, náklady a čas se **minimalizují**. Tohle je účelová funkce.' }
    ], items: [
      mc('Truhlárna má 200 m² dřeva a vyrábí stoly a židle. Co jsou proměnné?', ['Počet stolů a počet židlí', 'Množství dřeva', 'Zisk ze stolu a ze židle', 'Počet truhlářů'], 0, 'Proměnná je to, o čem se rozhoduje. Dřevo i zisky jsou zadaná čísla.'),
      mc('„Ve skladu je 200 m² dřeva.“ Jaký znak patří do omezení?', ['≤', '≥', '='], 0, 'Spotřebovat můžeš nejvýš to, co máš. Nemusíš ale spotřebovat všechno.'),
      mc('„Zvířata potřebují alespoň 300 g bílkovin.“ Jaký znak patří do omezení?', ['≥', '≤', '='], 0, 'Alespoň znamená 300 nebo víc.'),
      mc('„Stroj musí běžet přesně 80 hodin.“ Jaký znak patří do omezení?', ['=', '≤', '≥'], 0, 'Přesně znamená rovnost.'),
      mc('Na stůl padne 5 m² dřeva, na židli 2 m², k dispozici je 200 m². Které omezení je správně?', ['5x₁ + 2x₂ ≤ 200', '5x₁ + 2x₂ ≥ 200', 'x₁ + x₂ ≤ 200', '200x₁ + 200x₂ ≤ 7'], 0, 'x₁ je počet stolů, takže stoly spotřebují 5x₁ m². Přičteš židle a součet nesmí přesáhnout zásobu.'),
      mc('Zadání mluví o ceně krmiv a chce co nejlevnější směs. Jaká je účelová funkce?', ['Náklady, minimalizovat', 'Náklady, maximalizovat', 'Množství krmiva, maximalizovat', 'Bílkoviny, minimalizovat'], 0, 'Co nejlevnější znamená nejmenší náklady.'),
      mc('„Židlí musí být aspoň 10.“ Stoly jsou x₁, židle x₂. Jak vypadá řádek tabulky?', ['0 · x₁ + 1 · x₂ ≥ 10', '1 · x₁ + 1 · x₂ ≥ 10', '0 · x₁ + 10 · x₂ ≥ 1', '1 · x₁ + 0 · x₂ ≥ 10'], 0, 'Omezení se týká jen židlí, stoly proto mají koeficient 0.'),
      mc('Co jsou podmínky nezápornosti?', ['Proměnné nesmí být menší než 0', 'Zisk nesmí být záporný', 'Pravé strany musí být kladné', 'V tabulce nesmí být mínus'], 0, 'Záporný počet stolů vyrobit nejde, proto x₁, x₂ ≥ 0.')
    ] },
    { id: 'mo2', name: 'Celý model do tabulky', intro: [
      { h: 'Jak se tabulka čte', p: 'Sloupec = proměnná, řádek = omezení, první řádek = účelová funkce (ÚF), sloupec b = kolik je k dispozici. Každé číslo ze zadání má v tabulce **jen jedno místo**.', code: '        x₁   x₂  typ    b\nÚF     900  400  MAX\ndřevo    5    2   ≤   200\nžidle    0    1   ≥    10' },
      { h: 'Postup, který funguje', p: 'Nejdřív si řekni proměnné. Pak čti větu po větě a ptej se: **je to spotřeba na kus, zásoba, nebo zisk?** Čísla patřící k jednomu výrobku jdou pod sebe, čísla o jedné surovině vedle sebe.' }
    ], items: STORIES.map((s, i) => m(['Truhlárna', 'Krmná směs', 'Reklamní kampaň', 'Tiskárna', 'Pekárna'][i], () => modelItem(s(), i === 0))) }
  ]
};

/* ---------- 3. dopravní úloha ---------- */
const DOPRAVA = {
  id: 'dp', name: 'Dopravní úloha', desc: 'Dodavatelé, odběratelé a sazby. Vogelova metoda, MODI a uzavřený obvod, které si naklikáš přímo v tabulce.', lessons: [
    { id: 'dp1', name: 'Dopravní tabulka', intro: [
      { h: 'Co je v tabulce', p: 'Řádky jsou **dodavatelé** (VD) a na konci řádku je jejich kapacita. Sloupce jsou **odběratelé** (S) a dole je jejich požadavek. Malé číslo v rohu pole je **sazba** za jednotku, velké číslo je převážené množství.' },
      { h: 'Vyvážená úloha', p: 'Součet kapacit se musí rovnat součtu požadavků. Když ne, přidá se **fiktivní** dodavatel nebo odběratel s nulovými sazbami, který rozdíl vyrovná.' },
      { h: 'Náklady', p: 'U každého obsazeného pole vynásob množství sazbou a všechno sečti.' }
    ], items: [
      mc('Kapacity dají dohromady 120, požadavky 100. Co přidáš?', ['Fiktivního odběratele s požadavkem 20', 'Fiktivního dodavatele s kapacitou 20', 'Nic, dodavatelé mají dost', 'Fiktivního odběratele s požadavkem 120'], 0, 'Zboží přebývá, takže ho někdo musí „odebrat“. Fiktivní sloupec má nulové sazby.'),
      mc('Jaké sazby má fiktivní dodavatel nebo odběratel?', ['Samé nuly', 'Průměr ostatních sazeb', 'Co největší', 'Jedničky'], 0, 'Nic se ve skutečnosti neveze, takže to nic nestojí.'),
      mc('Kolik polí má být obsazených v tabulce 3 × 4, aby řešení nebylo degenerované?', ['6', '7', '12', '4'], 0, 'Počet řádků + počet sloupců − 1, tedy 3 + 4 − 1 = 6.'),
      m('Vyrovnej úlohu', () => { const a = [R(4, 9) * 10, R(4, 9) * 10, R(4, 9) * 10], d = R(1, 4) * 10, more = Math.random() < .5, S0 = a.reduce((x, y) => x + y, 0), B = S0 + (more ? d : -d), b1 = R(3, 6) * 10, b2 = R(3, 5) * 10, b = [b1, b2, B - b1 - b2]; return { ui: 'grid', kind: 'Vyvaž úlohu', q: 'Kapacity a požadavky nesedí. Koho přidáš a kolik mu dáš?', pre: [{ n: 'Kapacity', m: [a] }, { n: 'Požadavky', m: [b] }], rows: [[h('součet kapacit'), inp(S0)], [h('součet požadavků'), inp(B)], [h('přidám fiktivního'), sel(['dodavatele', 'odběratele'], more ? 0 : 1)], [h('v množství'), inp(d)]], hint: 'Fiktivní přijde na tu stranu, kde je součet menší.', ex: more ? 'Požadavky jsou větší, chybí zboží, proto dodavatel.' : 'Kapacity jsou větší, zboží přebývá, proto odběratel.' }; }),
      m('Celkové náklady', () => { const { T, x } = plan(2, 3, vogel); return { ui: 'grid', kind: 'Spočítej náklady', q: 'Kolik stojí tenhle přepravní plán?', tp: { T, x }, rows: [[h('náklady ='), inp(cost(T, x))]], hint: 'První obsazené pole: ' + (k => x[k] + ' · ' + T.c[k.split(',')[0]][k.split(',')[1]])(Object.keys(x)[0]) + '.', ex: Object.keys(x).sort().map(k => { const [i, j] = k.split(','); return x[k] + ' · ' + T.c[i][j]; }).join(' + ') + ' = ' + cost(T, x) }; })
    ] },
    { id: 'dp2', name: 'Vogelova metoda', intro: [
      { h: 'Myšlenka', p: 'Kde by tě nejvíc bolelo, kdybys nedostal nejlevnější pole? Tam obsadíš jako první. Tu „bolest“ měří **diference**, tedy rozdíl **dvou nejmenších sazeb** v řádku nebo sloupci.' },
      { h: 'Jeden krok', p: '**1.** U každého řádku a sloupce spočítej diferenci. **2.** Najdi největší diferenci. **3.** V tom řádku nebo sloupci vezmi pole s nejnižší sazbou. **4.** Dej tam, co jde: menší z kapacity a požadavku. **5.** Co je vyčerpané, vyškrtni a počítej znovu.' },
      { h: 'Konec', p: 'Když zbývá jediný řádek nebo sloupec, zbytek jen dopíšeš. Vyjde **výchozí řešení**, které je většinou blízko optima, ale ověřit ho musíš MODI metodou.' }
    ], items: [
      mc('Sazby v řádku jsou 4, 9, 6, 11. Jaká je Vogelova diference?', ['2', '5', '7', '3'], 0, 'Dvě nejmenší jsou 4 a 6, rozdíl je 2.'),
      m('Diference řádků a sloupců', () => { const T = transport(3, 3), p = penalties(vogelState(T)); return { ui: 'grid', kind: 'Spočítej diference', q: 'Doplň diference (rozdíl dvou nejmenších sazeb) pro všechny řádky a sloupce.', tp: { T, x: {} }, rows: [[h('')].concat([0, 1, 2].map(i => h(D(i)))), [h('řádky')].concat([0, 1, 2].map(i => inp(p.r[i]))), [h('')].concat([0, 1, 2].map(j => h(S(j)))), [h('sloupce')].concat([0, 1, 2].map(j => inp(p.c[j])))], hint: 'V řádku VD₁ jsou dvě nejmenší sazby ' + T.c[0].slice().sort((x, y) => x - y).slice(0, 2).join(' a ') + '.', ex: 'Když jsou dvě nejmenší sazby stejné, diference je 0.' }; }),
      m('Které pole obsadíš první', () => { const T = transport(3, 4), st = vogelState(T), p = penalties(st); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'Diference už jsou spočítané. Klikni na pole, které obsadíš jako první.', tp: { T, x: {}, p }, ok: [...vogelMoves(st)], hint: 'Největší diference je ' + p.max + '. V tom řádku nebo sloupci hledej nejnižší sazbu.', ex: 'Největší diference je ' + p.max + ', tam bereš pole s nejnižší sazbou: ' + [...vogelMoves(st)].map(cname).join(' nebo ') + '.' }; }),
      m('Celý Vogel 3 × 3', () => ({ ui: 'vogel', kind: 'Projdi celou metodu', q: 'Obsazuj pole podle Vogelovy metody, dokud nerozdělíš všechno.', T: transport(3, 3), hint: VH, ex: VX })),
      m('Celý Vogel 3 × 4', () => ({ ui: 'vogel', kind: 'Projdi celou metodu', q: 'Obsazuj pole podle Vogelovy metody, dokud nerozdělíš všechno.', T: transport(3, 4), hint: VH, ex: VX }))
    ] },
    { id: 'dp3', name: 'Uzavřený obvod', intro: [
      { h: 'K čemu to je', p: 'Chceš něco poslat přes pole, které je teď prázdné. Tím ale rozhodíš součty řádku a sloupce, takže musíš jinde ubrat a přidat. **Obvod** ukazuje kde.' },
      { h: 'Pravidla', p: 'Začni v prázdném poli. Choď **jen vodorovně a svisle**, zahýbej **jen v obsazených polích** a vrať se na začátek. Pole můžeš přeskakovat. Z každého prázdného pole vede právě jeden obvod.' },
      { h: 'Znaménka', p: 'Začátek má **+** a pak se střídají: +, −, +, −. V každém řádku i sloupci obvodu je jedno plus a jedno mínus, proto součty zůstanou sedět.' },
      { h: 'Kolik přesunout', p: 'Nejmenší množství z polí se znaménkem **−**. Kdybys vzal víc, někde by vyšlo záporné množství.' }
    ], items: [
      mc('Kde smí obvod zahnout?', ['Jen v obsazených polích', 'V libovolném poli', 'Jen v prázdných polích', 'Jen v rohu tabulky'], 0, 'Výjimka je jediná: začátek je prázdné pole, které chceš obsadit.'),
      mc('V polích se znaménkem − jsou množství 30, 10 a 25. Kolik přesuneš?', ['10', '30', '25', '65'], 0, 'Nejmenší z polí s mínusem. Víc odebrat nejde.'),
      m('Naklikej obvod 3 × 3', () => loopItem(3, 3, 4)),
      m('Naklikej obvod 3 × 4', () => loopItem(3, 4, 4)),
      m('Delší obvod', () => loopItem(3, 4, 6)),
      m('Přesuň po obvodu', () => { const { T, x } = plan(3, 3, northWest), e = one(Object.keys(tests(T, x))), lp = loop(x, e), y = shift(x, lp); return { ui: 'grid', kind: 'Přesuň zboží', q: 'Obvod je vyznačený. Kolik jednotek přesuneš a jaká budou nová množství?', tp: { T, x, lp }, rows: [[h('přesunu'), inp(theta(x, lp))]].concat(lp.map((k, i) => [h(cname(k) + ' (' + (i % 2 ? '−' : '+') + ')'), inp(y[k] || 0)])), hint: 'Vezmi nejmenší množství z polí s mínusem: ' + lp.filter((_, i) => i % 2).map(k => x[k]).join(', ') + '.', ex: 'K polím s + přičteš, od polí s − odečteš stejné číslo.' }; })
    ] },
    { id: 'dp4', name: 'MODI metoda', intro: [
      { h: 'Na co odpovídá', p: 'Je tenhle plán už nejlevnější? A když ne, které prázdné pole ho zlevní?' },
      { h: '1. Potenciály U a V', p: 'Každý řádek dostane číslo **U**, každý sloupec **V**. Začni **U₁ = 0**. Pro každé **obsazené** pole musí platit **U + V = sazba**, takže zbytek dopočítáš jedno po druhém.' },
      { h: '2. Perspektivita', p: 'To je test prázdných polí. Pro každé **prázdné** pole spočítej **U + V − sazba**. Když nic nevyjde kladné, plán je optimální.' },
      { h: '3. Zlepšení', p: 'Vyber pole s **největším kladným** číslem, udělej z něj uzavřený obvod a přesuň zboží. Pak celý test zopakuj.' }
    ], items: [
      mc('Pro která pole musí platit U + V = sazba?', ['Pro obsazená', 'Pro prázdná', 'Pro všechna', 'Jen pro první řádek'], 0, 'Z obsazených polí se U a V počítají, prázdná se pak testují.'),
      mc('U prázdných polí vyšlo U + V − sazba: −3, 0, −5, −1. Co to znamená? (náklady se minimalizují)', ['Plán je optimální', 'Obsadím pole s −5', 'Obsadím pole s 0, jinak plán optimální není', 'Úloha nemá řešení'], 0, 'Žádné číslo není kladné, takže žádné pole náklady nesníží. Nula znamená, že existuje jiný plán se stejnou cenou.'),
      m('Dopočítej U a V', () => { const { T, x } = plan(3, 3, vogel), { u, v } = potentials(T, x); return { ui: 'grid', kind: 'Spočítej U a V', q: 'Dopočítej U a V tak, aby pro obsazená pole platilo U + V = sazba.', tp: { T, x }, rows: [[h('')].concat([0, 1, 2].map(i => h('U' + sub(i + 1)))), [h('řádky'), { v: 0 }, inp(u[1]), inp(u[2])], [h('')].concat([0, 1, 2].map(j => h('V' + sub(j + 1)))), [h('sloupce')].concat(v.map(inp))], hint: 'U₁ = 0, takže v obsazených polích prvního řádku je V rovné sazbě: ' + Object.keys(x).filter(k => k[0] === '0').map(k => 'V' + sub(+k[2] + 1) + ' = ' + T.c[0][k[2]]).join(', ') + '.', ex: 'Vždycky hledej obsazené pole, kde jedno z čísel už znáš.' }; }),
      m('Test prázdných polí', () => { const { T, x } = plan(3, 3, northWest), t = tests(T, x), { u, v } = potentials(T, x), k0 = Object.keys(t)[0], [i, j] = k0.split(',').map(Number); return { ui: 'grid', kind: 'Otestuj prázdná pole', q: 'Pro každé prázdné pole spočítej U + V − sazba.', tp: { T, x, u, v }, rows: Object.keys(t).map(k => [h(cname(k)), inp(t[k])]), hint: cname(k0) + ': ' + show(u[i]) + ' + ' + par(v[j]) + ' − ' + T.c[i][j] + '.', ex: maxOf(t) > 0 ? 'Aspoň jedno číslo je kladné, plán jde zlepšit.' : 'Nic není kladné, plán je optimální.' }; }),
      m('Vyber pole pro zlepšení', () => { const { T, x } = plan(3, 4, northWest, (T, x) => maxOf(tests(T, x)) > 0), t = tests(T, x), mx = maxOf(t), { u, v } = potentials(T, x), ok = Object.keys(t).filter(k => t[k] === mx); return { ui: 'cell', kind: 'Klikni do tabulky', q: 'V prázdných polích je perspektivita U + V − sazba. Klikni na pole, které teď obsadíš.', tp: { T, x, u, v, t }, ok, hint: 'Hledej největší kladné číslo.', ex: 'Největší kladné číslo je ' + mx + ' v poli ' + ok.map(cname).join(' nebo ') + '. Každá jednotka přesunutá tam ušetří ' + mx + '.' }; }),
      m('Je plán optimální?', () => { const good = Math.random() < .5, { T, x } = plan(3, 3, good ? vogel : northWest, (T, x) => (maxOf(tests(T, x)) <= 0) === good), t = tests(T, x), { u, v } = potentials(T, x); return { ui: 'mc', kind: 'Rozhodni', q: 'V prázdných polích je perspektivita U + V − sazba. Je plán optimální?', tp: { T, x, u, v, t }, o: ['Ano, je optimální', 'Ne, jde zlepšit'], a: good ? 0 : 1, fixed: true, hint: 'Optimální je, když není žádné číslo kladné.', ex: good ? 'Žádné číslo není kladné.' : 'Kladné je ' + Object.keys(t).filter(k => t[k] > 0).map(cname).join(', ') + ', přes to se dá ušetřit.' }; })
    ] }
  ]
};
const VH = 'Najdi největší diferenci a v jeho řádku nebo sloupci pole s nejnižší sazbou.';
const VX = 'Po každém obsazení se diference počítají znovu, protože vyškrtnutý řádek nebo sloupec už se nepočítá.';
function loopItem(mm, n, len) {
  let start = null;
  const { T, x } = plan(mm, n, T => one([vogel, northWest])(T), (T, x) => { const ks = Object.keys(tests(T, x)).filter(k => { const l = loop(x, k); return l && l.length === len; }); start = ks.length ? one(ks) : null; return !!start; });
  const lp = loop(x, start);
  return { ui: 'loop', kind: 'Naklikej obvod', q: 'Obsazuješ pole ' + cname(start) + '. Naklikej postupně rohy uzavřeného obvodu.', tp: { T, x }, start, lp, hint: 'Obvod má ' + len + ' rohů i se začátkem. Z ' + cname(start) + ' jdi třeba na ' + cname(lp[1]) + '.', ex: 'Obvod: ' + lp.map(cname).join(' → ') + ' a zpátky. Znaménka se střídají od +.' };
}

for (const s of [MATICE, MODEL, DOPRAVA]) for (const l of s.lessons) if (MORE[l.id]) l.items.push(...MORE[l.id]);
MATICE.lessons.push(...MA_LESSONS); MODEL.lessons.push(...MO_LESSONS); DOPRAVA.lessons.push(...DP_LESSONS);
MODEL.lessons.push(TABULKY);
// tytéž úlohy i u témat, kam patří
for (const [s, id, keys] of [[DOPRAVA, 'dp1', ['doprava']], [OKRUH, 'ok1', ['okruh']], [HRY, 'th1', ['hra']], [ROZHOD, 'ro1', ['stavy']], [KRIT, 'vk1', ['kriteria']], [KRIT, 'vk4', ['saaty']]]) s.lessons.find(l => l.id === id).items.push(...keys.map(k => ZE_ZADANI[k]));
export const MATH_SECTIONS = [MATICE, MODEL, SIMPLEX, DOPRAVA, OKRUH, HRY, ROZHOD, KRIT, TEORIE, EXCEL, NANECISTO];
export const MATH_CHEAT = [
  ['Matice', [['Typ m × n', 'm řádků, n sloupců'], ['Prvek aᵢⱼ', 'řádek i, sloupec j'], ['Součin A · B', 'sloupce A = řádky B; řádek krát sloupec'], ['Nový řídící řádek', 'starý řádek ÷ pivot'], ['Ostatní řádky', 'starý řádek − číslo ve sloupci pivotu × nový řídící řádek'], ['Hodnost', 'počet nenulových řádků po eliminaci'], ['Frobeniova věta', 'řešení existuje, když h(A) = h(A | b)'], ['Právě jedno řešení', 'h(A) = h(A | b) = počet neznámých'], ['Nekonečně mnoho', 'h(A) = h(A | b) < počet neznámých'], ['Parametrů', 'počet neznámých − hodnost'], ['Závislé vektory', 'hodnost < počet vektorů'], ['Inverzní matice', '(A | E) eliminací na (E | A⁻¹); x = A⁻¹ · b']]],
  ['Model úlohy', [['Proměnná', 'to, o čem rozhoduješ'], ['nejvýše, k dispozici', '≤'], ['aspoň, potřebuje', '≥'], ['přesně', '='], ['zisk, tržby', 'MAX'], ['náklady, čas', 'MIN'], ['Nezápornost', 'x₁, x₂, … ≥ 0'], ['Grafické řešení', 'optimum je v rohu; stejná hodnota ve dvou rozích = nekonečně mnoho']]],
  ['Simplex', [['≤', '+ d, cena d je 0'], ['≥', '− d + p'], ['=', '+ p'], ['Cena p', 'MAX −1000, MIN +1000'], ['z − c', 'sloupec c B krát sloupec tabulky, mínus cⱼ'], ['Vstupuje', 'MAX nejvíc záporné z − c, MIN nejvíc kladné'], ['Vystupuje', 'nejmenší ω = b ÷ kladné číslo v klíčovém sloupci'], ['Optimum', 'MAX: všechna z − c ≥ 0, MIN: všechna ≤ 0'], ['Alternativní řešení', 'z − c = 0 u proměnné mimo bázi'], ['Bez řešení', 'v optimu zůstalo p > 0'], ['Neomezená', 'v klíčovém sloupci není kladné číslo'], ['d u ≤ / ≥', 'zbylá rezerva / překročení požadavku'], ['Duální cena', 'z − c pod d: změna z za jednotku suroviny'], ['z − c u nevyráběného', 'o kolik klesne z za kus, o kolik musí zdražit']]],
  ['Dopravní úloha', [['Vyvážená', 'součet kapacit = součet požadavků, jinak fiktivní řádek nebo sloupec se sazbami 0'], ['Obsazených polí', 'řádky + sloupce − 1'], ['Vogel', 'největší diference (rozdíl dvou nejmenších sazeb), tam nejnižší sazba'], ['MODI, obsazená pole', 'U + V = sazba, U₁ = 0'], ['MODI, perspektivita prázdných polí', 'U + V − sazba; optimum (MIN), když nic není kladné'], ['Vstupuje', 'pole s největším kladným číslem'], ['Obvod', 'vodorovně a svisle, rohy v obsazených polích, znaménka + − + −'], ['Přesun', 'nejmenší množství z polí se znaménkem −'], ['Indexová metoda', 'pořád nejnižší sazba, fiktivní řádek nakonec'], ['Degenerace', 'chybí obsazené pole: eps tam, odkud nejde uzavřít obvod'], ['Alternativní plán', 'perspektivita 0 v optimu'], ['Vynucená trasa', 'náklady + množství × |perspektivita|']]],
  ['Okružní problém', [['Nejbližší soused', 'vždy nejbližší nenavštívené místo, zkusit ze všech začátků'], ['Vogel', 'největší diference, nejkratší cesta; škrtnout řádek, sloupec a předčasné uzavření'], ['Mayer', 'začít nejdál od skladu, přidávat nejbližší k vybraným, dokud je místo v autě']]],
  ['Teorie her', [['Dolní cena', 'největší z řádkových minim'], ['Horní cena', 'nejmenší ze sloupcových maxim'], ['Sedlový bod', 'dolní = horní, čisté strategie'], ['alfa', '|nejmenší prvek| + 1'], ['Model', 'MIN x₁ + x₂ + …, každý sloupec ≥ 1'], ['Pravděpodobnost Aᵢ', 'xᵢ ÷ ÚF'], ['Soupeř', '|z − c| pod d ÷ ÚF'], ['Cena hry', '1 ÷ ÚF − alfa']]],
  ['Rozhodování', [['Maximax', 'největší z maxim'], ['Wald', 'největší z minim'], ['Laplace', 'největší průměr'], ['Hurwicz', 't · max + (1 − t) · min'], ['Savage', 'matice ztrát (max sloupce − hodnota), nejmenší z maxim'], ['EMV', 'zisk × pravděpodobnost, největší'], ['EOL', 'ztráta × pravděpodobnost, nejmenší'], ['EVPI', 'zisk s jistotou − nejlepší EMV'], ['Dominance podle výplat', 'min A ≥ max B'], ['Podle stavů', 'A ≥ B v každém sloupci'], ['Profil rizika', 'pravděpodobnost, že dostanu aspoň x']]],
  ['Kritéria a AHP', [['min na max', 'největší ve sloupci − hodnota'], ['Ideální / bazální', 'nejlepší / nejhorší v každém kritériu'], ['Váha', 'body ÷ součet bodů'], ['Vážený součet', 'u = (y − D) ÷ (H − D), krát váhy'], ['Saaty', '1 stejně, 3 slabě, 5 silně, 7 velmi silně, 9 absolutně'], ['Naproti', 'převrácená hodnota'], ['Váhy', 'geometrický průměr řádku ÷ součet průměrů'], ['CI', '(λ − n) ÷ (n − 1) ≤ 0,1'], ['Syntéza', 'součet váha kritéria × dílčí váha varianty']]]
];
