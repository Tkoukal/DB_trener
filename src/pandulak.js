// Panďulák jménem Tomáš (ve dne žák s batohem, v noci hlídač s baterkou, přepíná kolej.css podle data-cas), který se na úvodní stránce prochází před kolejemi a pokaždé řekne jeden IT vtip. Klepnutím řekne další.
export const JOKES = [
  'Přijde SQL dotaz do baru, dojde ke dvěma stolům a ptá se: „Můžu se k vám připojit?“',
  'Existuje 10 druhů lidí: ti, co rozumí dvojkové soustavě, a ti, co ne.',
  'Kolik programátorů je potřeba na výměnu žárovky? Žádný. To je problém hardwaru.',
  'Proč si programátoři pletou Halloween s Vánoci? Protože OCT 31 = DEC 25.',
  '„U mě to funguje.“ „Dobře, tak zákazníkovi pošleme tvůj počítač.“',
  'Máma pošle programátora na nákup: „Kup chleba, a když budou mít vejce, vezmi deset.“ Přinesl deset chlebů.',
  'Řekl bych ti vtip o UDP, ale nevím, jestli by dorazil.',
  '„Chceš slyšet vtip o TCP?“ „Ano, chci slyšet vtip o TCP.“ „Dobře, teď ti řeknu vtip o TCP.“',
  'Nastavil jsem si heslo „nesprávné“. Když se spletu, počítač mi poradí: Heslo je nesprávné.',
  'Cloud neexistuje. Je to jen počítač někoho jiného.',
  'V informatice jsou jen dvě těžké věci: pojmenovávání, mazání cache a chyby o jedničku.',
  'Lidi se dělí na ty, co zálohují, a na ty, co s tím teprve začnou.',
  'DELETE FROM starosti; A jsou pryč všechny. Tady to WHERE fakt nechybí.',
  'Víš, jak se řekne osmi hobitům? Hobajt.',
  'NULL přijde do baru. Barman se ptá: „Je ti osmnáct?“ „Neznámo.“',
  'V kódu je 99 chyb. Jednu opravíš, spustíš to a v kódu je 117 chyb.',
  'Zkoušel jsi to vypnout a zapnout? Zkoušku bohužel restartovat nejde.',
  'Každý atribut závisí na klíči, celém klíči a ničem jiném než na klíči. K tomu mi dopomáhej Codd.',
  'Proč se rozešly dvě tabulky? Neměly mezi sebou žádný vztah.',
  'Programátor jde spát a dá si na stolek dvě sklenice. Plnou, kdyby měl žízeň, a prázdnou, kdyby neměl.',
  'Primární klíč hledá vztah. Prý ale jen vážný, žádné NULL.',
  'Na kolejích máme transakční lednici: buď tam zůstane celý oběd, nebo nic. Zatím vždycky nic.',
  'Můj spánek je jako LEFT JOIN: já přijdu vždycky, on jen někdy.',
  'Udělal jsem si index na ponožky. Vyhledávání je rychlé, ale praní trvá dvakrát déle.',
  'Zapomněl jsem WHERE u UPDATE. Teď se celá kolej jmenuje Tomáš.',
  '„Máš to zálohované?“ „Jasně, na stejném disku.“',
  'Kartézský součin: pozveš tři kluky a čtyři holky a najednou řešíš dvanáct vztahů.',
  'Můj kód nemá chyby. Má jen nečekané funkce.',
  'GROUP BY kamarádi HAVING COUNT(piva) > 0. Vrátilo to celé patro.',
  'Test jsem psal v ROLLBACKu. Po odevzdání si nic nepamatuju.',
  'Wi-Fi na koleji je jako NULL: nevíš, jestli je, a porovnávat ji nemá smysl.',
  'Učím se normalizaci. Pokoj už mám ve třetí normální formě: každá ponožka je v jiné tabulce.',
  'Proč šel cizí klíč k psychologovi? Pořád se na někoho odkazoval.',
  'Debugování je detektivka, ve které jsi vyšetřovatel, svědek i pachatel.',
  '„Kdy to bude hotové?“ „Už jen poslední procento.“ To bylo v říjnu.',
  'Komentář v kódu: „Tohle nemazat, nevím proč.“ Autor: já, včera.',
  'Napsal jsem rekurzivní nákupní seznam. První položka: koupit věci z tohoto seznamu.',
  'Můj počítač má uspávání. Já mám přednášku od osmi. Výsledek je stejný.',
  'Deadlock na koleji: já čekám na sprchu, spolubydlící na můj ručník.',
  'Projekce je, když z celého skripta umíš jen názvy kapitol.'
];
const KEY = 'dbtrener-vtip'; // pořadí posledního vtipu, ať se po otevření neopakuje
let bag = [], last = -1;
try { last = +(localStorage.getItem(KEY) ?? -1); } catch (e) { }
export function nextJoke() {
  if (!bag.length) {
    bag = JOKES.map((_, i) => i).filter(i => i !== last);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  last = bag.pop();
  try { localStorage.setItem(KEY, last); } catch (e) { }
  return JOKES[last];
}
// čepice zvlášť, kopírují ji i agenti ve scenky.js
export const CAP = '<g class="den"><path d="M12.5 12a10.5 10.5 0 0 1 21 0z" fill="#ffc05c"/><rect x="11.5" y="10" width="23" height="4.5" rx="2.2" fill="#f09a2c"/><circle cx="23" cy="1.8" r="2.6" fill="#f09a2c"/></g>' +
  '<g class="noc"><path d="M12 12q-1-9 11-9.500 11 .5 11 9.500z" fill="#2f7f8f"/><path d="M12 12h26" stroke="#1d5663" stroke-width="3.500" stroke-linecap="round"/><path d="M23 5l1 2 2.200.300-1.600 1.500.4 2.200-2-1-2 1 .4-2.200-1.600-1.500 2.200-.300z" fill="#ffe04a"/></g>';
const BODY = '<svg viewBox="0 0 44 66" aria-hidden="true"><path class="noc beam" d="M42 38L150 8v62z" fill="#ffe27a"/><path class="leg a" d="M19 43v18h5" /><path class="leg b" d="M25 43v18h5"/>' +
  '<g class="den"><rect x="8" y="26" width="10" height="15" rx="4" fill="#3f8f86"/><rect x="13" y="24" width="18" height="22" rx="7" fill="#e4513d"/><path class="arm" d="M23 29v11h6"/></g>' +
  '<g class="noc"><rect x="13" y="24" width="18" height="22" rx="7" fill="#2f7f8f"/><path d="M15 25h5l2.500 5 2.500-5h4v20H15z" fill="#ffe04a"/><path d="M15 37h14" stroke="#fffaf5" stroke-width="3.500"/><path d="M22 32l9 6" stroke="#2f7f8f" stroke-width="5" stroke-linecap="round"/><rect x="31" y="35" width="11" height="6" rx="2" fill="#5d6a86"/><rect x="39" y="34" width="3.500" height="8" rx="1" fill="#ffe27a"/></g>' +
  '<circle cx="23" cy="14" r="9.5" fill="#ffd9b8"/>' + CAP +
  '<g fill="#2c1a40"><circle cx="25" cy="17" r="1.4"/><circle cx="30" cy="17" r="1.4"/></g><path d="M25 20.5q2.5 1.8 5 0" fill="none" stroke="#2c1a40" stroke-width="1.3" stroke-linecap="round"/></svg>';
export const guy = () => '<p class="bubble" id="bubble" aria-live="polite" hidden><b>Tomáš</b><span></span></p><button class="guy" id="guy" aria-label="Tomáš, říct další vtip">' + BODY + '</button>';

const SPEED = 34, HALF = 22; // px za sekundu, půl šířky postavy
const wait = ms => new Promise(r => setTimeout(r, ms));
export let actor = null; // scénky (scenky.js) si přes něj Tomáše na chvíli půjčí
export function startGuy() {
  const el = document.getElementById('guy'), bub = document.getElementById('bubble'); if (!el) return;
  const yard = el.parentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  let turn = 0, walking = null; // každé klepnutí ukončí předchozí krok
  const width = () => yard.clientWidth, here = () => el.getBoundingClientRect().left - yard.getBoundingClientRect().left + HALF;
  const place = x => { el.style.left = x + 'px'; };
  function stop() { const x = here(); walking?.cancel(); walking = null; place(x); el.classList.remove('walk'); return x; }
  async function walk(to, my) {
    const from = here(); el.classList.toggle('left', to < from);
    if (still.matches) { place(Math.min(Math.max(to, HALF), width() - HALF)); return; }
    el.classList.add('walk');
    walking = el.animate([{ left: from + 'px' }, { left: to + 'px' }], { duration: Math.abs(to - from) / SPEED * 1000, easing: 'linear' });
    const w = walking; place(to);
    await w.finished.catch(() => { });
    if (my === turn) { el.classList.remove('walk'); walking = null; }
  }
  async function say(my) {
    const x = here(), text = nextJoke();
    bub.lastChild.textContent = text; bub.hidden = false;
    const w = bub.offsetWidth, left = Math.min(Math.max(x - w / 2, 0), width() - w);
    bub.style.left = left + 'px'; bub.style.setProperty('--tip', Math.min(Math.max(x - left, 20), w - 20) + 'px');
    await wait(5000 + text.length * 90);
    if (my === turn && el.isConnected) bub.hidden = true;
  }
  async function stroll(my) {
    while (el.isConnected && my === turn && !still.matches) {
      const x = here(), w = width();
      await walk(x > w / 2 ? HALF + Math.random() * w * .25 : w - HALF - Math.random() * w * .25, my);
      if (my === turn) await wait(1200 + Math.random() * 1500);
    }
  }
  actor = {
    el, hold() { turn++; stop(); bub.hidden = true; },
    walk: async by => { const from = here(), to = Math.min(Math.max(from + by, HALF), width() - HALF); await walk(to, turn); },
    release() { stroll(++turn); }
  };
  el.addEventListener('click', async () => { const my = ++turn; stop(); await say(my); if (my === turn) stroll(my); });
  addEventListener('resize', () => { if (el.isConnected && here() > width() - HALF) { stop(); bub.hidden = true; place(width() - HALF); } });
  (async () => {
    const my = ++turn; place(still.matches ? width() * .3 : -HALF);
    if (!still.matches) await walk(Math.min(width() * .3, 220), my);
    if (my === turn && el.isConnected) await say(my);
    if (my === turn) stroll(my);
  })();
}
