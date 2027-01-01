/* Drilování pojmů jako slovíček. Kurz dodá jen data, lekce i kartičky vzniknou tady.
   deck(prefix, groups) → { sections, cards }
   groups: [{ id, name, desc, lessons: [{ name, words: [[pojem, význam, příklad?], …], items?: [hotové úlohy, třeba mc()] }] }]
   mix: název poslední lekce, která namíchá pojmy ze všech; bez něj se nepřidá.
   Postup se ukládá podle pořadí (id lekce = prefix + číslo, úloha = číslo). Nové lekce i pojmy proto přidávej na konec. */
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const mc = (q, o, a, ex, code) => ({ t: 'mc', q, o, a, ex, ...(code ? { code } : {}) });

/* Jedna otázka na pojem. side 0 = znám pojem, hledám význam; 1 = naopak.
   Špatné možnosti jsou nejdřív ze stejné lekce (jsou si podobnější), pak z celého balíčku. */
function ask(w, side, near, all, clue) {
  const give = w[side], want = w[1 - side], used = new Set([want]), wrong = [];
  for (const x of mix(near).concat(mix(all))) {
    if (wrong.length === 3) break;
    if (x === w || x[side] === give || used.has(x[1 - side])) continue;
    used.add(x[1 - side]); wrong.push(x[1 - side]);
  }
  return {
    t: 'm', st: true, q: side ? 'Který pojem to je? ' + give : 'Co znamená: ' + give + '?', gen: () => ({
      ui: 'mc', kind: side ? 'Najdi pojem k významu' : 'Vyber význam pojmu', q: give, o: [want, ...wrong], a: 0,
      hide: !!clue, hint: clue ? clue : side ? 'Pojem začíná na „' + want[0].toUpperCase() + '“.' : w[2] || 'Vyluč nejdřív významy, u kterých poznáš jiný pojem.',
      ex: w[0] + ': ' + w[1] + (/[.!?]$/.test(w[1]) ? '' : '.') + (w[2] ? ' ' + w[2] : '')
    })
  };
}
// možnosti se losují při každém zobrazení znovu
const live = (w, side, near, all, clue) => { const it = ask(w, side, near, all, clue); it.gen = () => ask(w, side, near, all, clue).gen(); return it; };
const pairs = (ws, clues) => ({ t: 'm', st: true, q: 'Přiřaď významy: ' + ws.map(w => w[0]).join(', '), gen: () => ({ ui: 'match', kind: 'Přiřaď', q: 'Přiřaď pojmům jejich význam.', p: ws.map(w => [w[0], w[1]]), hint: clues ? [ws[0][0] + ': ' + clues[ws[0][0]], 'Jedna dvojice: ' + ws[1][0] + ' = ' + ws[1][1] + '.'] : 'Začni pojmem, kterým si jsi jistý, a pokračuj vylučováním.', ex: 'Co nesedělo, si projdi znovu v kartičkách.' }) });

// clues: { pojem: nápověda }; s nimi má každá otázka dva kroky, nejdřív příklad a pak skrytí dvou možností
export function deck(prefix, groups, { mix: mixName, clues } = {}) {
  const clue = w => clues && clues[w[0]];
  const all = groups.flatMap(g => g.lessons.flatMap(l => l.words || []));
  const cards = []; let n = 0;
  const sections = groups.map(g => ({
    id: g.id, name: g.name, desc: g.desc, lessons: g.lessons.map(l => {
      const id = prefix + (++n), ws = l.words || [], quads = [];
      for (let i = 0; i + 4 <= ws.length; i += 4) quads.push(ws.slice(i, i + 4));
      if (ws.length) cards.push({ id, name: l.name, words: ws });
      return {
        id, name: l.name, n: 12, intro: (l.intro || []).concat(ws.length ? [{ h: 'Pojmy v téhle lekci', p: 'Projdi si je a pak se nech vyzkoušet.', words: ws }] : []),
        items: ws.flatMap(w => [live(w, 0, ws, all, clue(w)), live(w, 1, ws, all, clue(w))]).concat(quads.map(q => pairs(q, clues)), l.items || [])
      };
    })
  }));
  if (mixName) sections[sections.length - 1].lessons.push({ id: prefix + 'x', name: mixName, n: 20, items: groups.flatMap(g => g.lessons).flatMap(l => (l.words || []).map((w, i) => live(w, i % 2, l.words, all, clue(w)))) });
  return { sections, cards };
}
