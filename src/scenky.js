// Krátké scénky na úvodní stránce: občas se samy odehrají mezi domy a zase zmizí. Postavičky jsou vlastní, ze světa kolejí a databází.
import { actor } from './pandulak.js';
const svg = (w, h, body) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + body + '</svg>';
const eyes = (x1, x2, y, r) => '<g fill="#2c1a40"><circle cx="' + x1 + '" cy="' + y + '" r="' + r + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '"/></g>';

// Patička, síťařka na žlutém kabelu; drží se nahoře uprostřed
const PATICKA = svg(60, 84, '<path d="M30 0v26" stroke="#ffd23f" stroke-width="4"/><rect x="25" y="24" width="10" height="13" rx="2" fill="#e8f4f4" stroke="#7fa3a6" stroke-width="1.5"/>' +
  '<path d="M22 45Q17 28 28 17M38 45Q43 26 32 11" fill="none" stroke="#ff9b71" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M27 62Q20 70 9 70M33 62Q31 74 20 80" fill="none" stroke="#17665f" stroke-width="6.5" stroke-linecap="round"/><path d="M9 66v8M17 77l5 6" stroke="#ff7f6b" stroke-width="6" stroke-linecap="round"/>' +
  '<rect x="20" y="42" width="20" height="23" rx="8" fill="#1f8a80"/><path d="M22 56h16" stroke="#ffd23f" stroke-width="3"/>' +
  '<path d="M20 38Q9 42 6 52" fill="none" stroke="#b4532a" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="36" r="10" fill="#ffd9b8"/>' +
  '<path d="M19 34a11 11 0 0 1 22 0z" fill="#ff7f6b"/><circle cx="36" cy="29" r="3.4" fill="#fff6c9"/>' + eyes(31, 37, 38, 1.4) + '<path d="M31 42q3 2.4 6 0" fill="none" stroke="#2c1a40" stroke-width="1.3" stroke-linecap="round"/>');
// noční hlídač kolejí: reflexní vesta, čepice s kšiltem a baterka namířená přes domy
const HLIDAC = svg(48, 52, '<path d="M8 52V38q0-9 10-9h8q10 0 10 9v14z" fill="#b5543c"/><path d="M12 52V31l7-2 3 6 3-6 7 2v21z" fill="#ffe04a"/><path d="M12 42h20" stroke="#fffaf5" stroke-width="4"/>' +
  '<circle cx="22" cy="19" r="10" fill="#f0c09a"/><g class="blink">' + eyes(22, 29, 18, 1.6) + '</g><path d="M20 24q5-4 10 0-5 3-10 0z" fill="#8f8a94"/><path d="M11 14q0-11 11-11t11 10z" fill="#b5543c"/><path d="M11 14h26" stroke="#7d3425" stroke-width="3.500" stroke-linecap="round"/><circle cx="24" cy="8" r="2.200" fill="#ffe04a"/>' +
  '<path d="M30 38l6-4" stroke="#b5543c" stroke-width="6" stroke-linecap="round"/><rect x="34" y="30" width="9" height="7" rx="2" fill="#5d6a86"/>');
// student vtipálek v pruhovaném tričku stříhá kabel
const VTIPALEK = svg(64, 52, '<path d="M18 52V38q0-9 10-9h8q10 0 10 9v14z" fill="#fffaf5"/><path d="M18 38h28M18 45h28" stroke="#ff6f91" stroke-width="3.500"/>' +
  '<circle cx="32" cy="18" r="10" fill="#ffd9b8"/><g fill="#7a452b"><circle cx="24" cy="10" r="5"/><circle cx="31" cy="6.500" r="5.500"/><circle cx="39" cy="9" r="5"/><circle cx="42" cy="15" r="3.500"/></g>' + eyes(26, 33, 18, 1.6) + '<path d="M23 15l4 1M36 14l-4 1.500" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/><path d="M25 23q5 3 9-1" fill="none" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/>' +
  '<path d="M0 42q8-8 16-4" fill="none" stroke="#6fd79a" stroke-width="4" stroke-linecap="round"/><g class="chew"><path d="M20 40L8 34M20 36L8 42" stroke="#aab4c8" stroke-width="3" stroke-linecap="round"/></g><path d="M26 42l-6-4" stroke="#ffd9b8" stroke-width="6" stroke-linecap="round"/><path d="M4 28l3 4-4 1 3 4" fill="none" stroke="#ffd23f" stroke-width="1.800"/>');
const VLASTOVKA = svg(26, 16, '<path d="M0 8L26 0 12 16l-2-6z" fill="#fffaf5"/><path d="M10 10L26 0 7 7z" fill="#d8c9d6"/>');
// obří klávesa na kolečkách, kterou Tomáš přivolá zálohu
const KLAVESA = svg(76, 48, '<path d="M4 42h68" stroke="#8a5436" stroke-width="5" stroke-linecap="round"/><g fill="#2c1a40"><circle cx="16" cy="43" r="5"/><circle cx="60" cy="43" r="5"/></g><rect x="6" y="14" width="64" height="26" rx="6" fill="#c98f86"/><g class="cap"><rect x="9" y="6" width="58" height="26" rx="6" fill="#fffaf5"/><text x="38" y="24" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="14" fill="#b42f52">Ctrl+Z</text></g>');
// tajný agent: pořád ten samý, v tmavě modrém baloňáku a klobouku, schovaný za novinami s dírami na oči; v okně je po prsa, na dvoře celý
const HAT = '<path d="M5.5 7.500Q6 1 12 2t6.500 5.500z" fill="#39418a"/><path d="M5.600 7.500l.4-2.200h12l.4 2.200z" fill="#ffc46b"/><ellipse cx="12" cy="7.800" rx="10.500" ry="1.900" fill="#39418a"/>';
const FACE = '<circle cx="12" cy="10.500" r="6.500" fill="#ffd0ad"/>' + eyes(9.6, 14.4, 11, 1.3) + '<path d="M3 24l2.500-9 6.500 4 6.500-4L21 24z" fill="#39418a"/><path d="M5.500 15l6.500 4 6.500-4-1.500 7-5-2-5 2z" fill="#6f79c9"/>';
const AGENT = '<svg viewBox="0 0 24 24" aria-hidden="true">' + FACE + HAT + '</svg>';
const agent = helmet => svg(44, 66, '<path d="M17 52v11h-5M27 52v11h5" fill="none" stroke="#6b4a86" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 28h20l5 28H7z" fill="#39418a"/><path d="M9 44h26" stroke="#ffc46b" stroke-width="3.500"/>' +
  '<circle cx="22" cy="16" r="9.500" fill="#ffd0ad"/><path d="M11 24l11 6 11-6-2 9H13z" fill="#6f79c9"/>' +
  // noviny s dírami, kterými kouká
  '<path d="M5 13l17 2 17-2v20l-17 2-17-2z" fill="#fffaf5"/><path d="M22 15v20" stroke="#c9b7ab" stroke-width="1.200"/><path d="M8 25l11 1.200M8 29l11 1.200M25 26.200l11-1.200M25 30.200l11-1.200" stroke="#a893a3" stroke-width="1.600"/>' +
  '<g fill="#ffd0ad"><circle cx="16" cy="19.500" r="3.200"/><circle cx="28" cy="19.500" r="3.200"/></g>' + eyes(16.6, 28.6, 19.5, 1.6) + '<g fill="#ffd0ad"><circle cx="5" cy="27" r="3"/><circle cx="39" cy="27" r="3"/></g>' +
  (helmet ? '<path d="M11.500 11a10.500 10.500 0 0 1 21 0z" fill="#ffc05c"/><rect x="10.500" y="9" width="23" height="4.500" rx="2.200" fill="#f09a2c"/>' : '<g transform="translate(5.200 0) scale(1.400)">' + HAT + '</g>'));
// hrdina s raketovým batohem z hasicích přístrojů a obří gumou, letí doprava
const HRDINA = svg(110, 84, '<g class="jet"><path d="M20 44L0 50l18 6z" fill="#ff7f3d"/><path d="M20 47l-11 3 10 3z" fill="#ffe27a"/></g>' +
  '<path d="M44 54L26 64l-12-2M46 58L34 72l-12 2" fill="none" stroke="#3b67c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 58v8M23 70v8" stroke="#fffaf5" stroke-width="6" stroke-linecap="round"/>' +
  '<rect x="18" y="36" width="34" height="13" rx="6.500" transform="rotate(-8 35 42)" fill="#d63a3a"/><path d="M44 34v13" stroke="#fffaf5" stroke-width="3"/>' +
  '<path d="M38 56q2-18 20-22 14-2 14 9 0 10-14 14-12 4-20-1z" fill="#ff9d2e"/><path d="M45 57q3-14 14-22" fill="none" stroke="#fffaf5" stroke-width="3.500"/>' +
  '<circle cx="74" cy="25" r="11.500" fill="#e8b48c"/><path d="M62 27Q58 10 70 9q3-7 8-2 8-2 8 7-9 0-13 4-4 3-5 10z" fill="#2fa39a"/>' + eyes(77, 83, 25, 1.5) + '<path d="M74 21l5 1M82 22l4-1" stroke="#2c1a40" stroke-width="1.600" stroke-linecap="round"/><path d="M75 30q4 4 8 0" fill="#fff" stroke="#2c1a40" stroke-width="1.200"/>' +
  '<path d="M64 42q10 8 24 8" fill="none" stroke="#ff9d2e" stroke-width="7" stroke-linecap="round"/><circle cx="91" cy="50" r="4" fill="#e8b48c"/>' +
'<g transform="rotate(-14 94 64)"><rect x="80" y="52" width="28" height="30" rx="5" fill="#ff8fb0"/><path d="M80 66V57a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v9z" fill="#4f8fe0"/><path d="M80 66h28" stroke="#fffaf5" stroke-width="3"/></g>');

const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const done = a => a.finished.catch(() => { });
export const stageLayer = () => '<div class="eggs" id="eggs" aria-hidden="true"></div>';

function add(layer, cls, html, x, y) {
  const el = document.createElement('div'); el.className = cls; el.innerHTML = html;
  el.style.left = x + 'px'; el.style.top = y + 'px'; layer.append(el); return el;
}
// domy v souřadnicích vrstvy
function town(layer) {
  const o = layer.getBoundingClientRect(), box = el => { const r = el.getBoundingClientRect(); return { el, x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
  const houses = [...layer.parentElement.querySelectorAll('.house')];
  return { W: o.width, H: o.height, houses: houses.map(box), wins: houses.flatMap(h => [...h.querySelectorAll('i')]).map(box) };
}

async function swing(layer) {
  const { W, houses } = town(layer), dir = Math.random() < .5 ? 1 : -1, top = -40;
  const len = Math.min(...houses.map(h => h.y)) - top + 10, reach = len * Math.sin(80 * Math.PI / 180) - 60;
  const a = reach < W / 2 ? reach : W / 2, from = dir > 0 ? a : W - a, el = add(layer, 'swing', '<i style="height:' + len + 'px"></i><div>' + PATICKA + '</div>', 0, top);
  el.style.setProperty('--len', len + 'px'); el.lastChild.style.transform = 'scaleX(' + dir + ')';
  // přiletí, dvakrát se zhoupne nad domy a odletí na druhé straně
  const wide = Math.asin(Math.min(.8, W * .32 / len)) * 180 / Math.PI, pose = (x, deg) => 'translateX(' + x + 'px) rotate(' + deg * dir + 'deg)', mid = W / 2;
  const steps = [[from, 80, 0], [mid, -wide, 3000], [mid, wide, 2600], [mid, -wide, 2600], [mid, wide, 2600], [W - from, -80, 3200]], total = steps.reduce((t, k) => t + k[2], 0);
  let t = 0;
  await done(el.animate(steps.map(([x, deg, ms]) => ({ transform: pose(x, deg), offset: (t += ms) / total, easing: 'cubic-bezier(.45,.05,.55,.95)' })), { duration: total, fill: 'both' }));
}

// Tomáš přitáhne klávesu Ctrl+Z, vtipálek zhasne dům, Tomáš na ni skočí a hlídač zase rozsvítí
// přestřelka papírovými vlaštovkami přes domy: hlídač posvítí, vtipálek hází, třetí vlaštovku mu hlídač pošle zpátky
async function duel(layer, guard, prank) {
  const at = (el, dx, dy) => ({ x: el.offsetLeft + dx, y: el.offsetTop + dy }), g = at(guard, 43, 33), p = at(prank, 10, 24), H = layer.clientHeight, W = layer.clientWidth;
  const beam = add(layer, 'beam', '<svg width="' + W + '" height="' + H + '"><polygon points="' + [g.x, g.y - 2, p.x + 44, p.y - 30, p.x + 44, p.y + 28, g.x, g.y + 2].join(' ') + '" fill="#ffe27a"/></svg>', 0, 0);
  const hop = el => done(el.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' }));
  const fly = async (a, b, arc, ms) => {
    const el = add(layer, 'plane', VLASTOVKA, 0, 0), left = b.x < a.x ? -1 : 1, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - arc, n = 12;
    const pt = t => [(1 - t) ** 2 * a.x + 2 * t * (1 - t) * mx + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * my + t * t * b.y];
    await done(el.animate(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = pt(i / n); return { transform: 'translate(' + (x - 13) + 'px,' + (y - 8) + 'px) scaleX(' + left + ') rotate(' + (i / n - .5) * 50 + 'deg)' }; }), { duration: ms, easing: 'linear', fill: 'both' })); el.remove();
  };
  await done(beam.animate([{ opacity: 0 }, { opacity: .4 }, { opacity: .1 }, { opacity: .4 }], { duration: 500, fill: 'both' })); await wait(300);
  const face = { x: g.x - 14, y: g.y - 14 }, over = { x: -40, y: g.y - 60 };
  for (let i = 0; i < 2; i++) { hop(prank); const f = fly(p, i ? over : { x: -40, y: g.y - 20 }, 40 + 25 * i, 1900); await wait(1300); hop(guard); await f; await wait(500); } // dvakrát vedle
  hop(prank); await fly(p, face, 60, 1800); hop(guard); await fly(face, { x: p.x + 24, y: p.y - 4 }, 70, 1500);
  const bonk = prank.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '-9deg' }, { rotate: '0deg' }], { duration: 900 }); await done(bonk);
  await done(beam.animate([{ opacity: .4 }, { opacity: 0 }], { duration: 250, fill: 'both' })); beam.remove();
}

async function roofs(layer) {
  const { W, H, houses } = town(layer), l = houses[0], r = houses.at(-1), tom = actor; if (!tom?.el.isConnected) return;
  const up = (h, html, x, w, hgt) => { const el = add(layer, 'perch', html, x, h.y - hgt); el.style.cssText += 'width:' + w + 'px;height:' + hgt + 'px'; return el; };
  const move = (el, show) => done(el.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out', fill: 'both', direction: show ? 'normal' : 'reverse' }));
  const tx = () => { const b = tom.el.getBoundingClientRect(); return b.left + b.width / 2 - layer.getBoundingClientRect().left; };
  tom.hold();
  const dir = tx() < W / 2 ? 1 : -1, off = -dir * 66, key = add(layer, 'key', KLAVESA + '<i></i>', tx() + off - 38, H - 48); // klávesa jede za Tomášem na provázku
  key.classList.toggle('left', dir < 0);
  await done(key.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 300 }));
  let pull = true; (function follow() { if (!pull || !layer.isConnected) return; key.style.left = tx() + off - 38 + 'px'; requestAnimationFrame(follow); })();
  await tom.walk(dir * 90); pull = false; key.classList.add('parked');
  const prank = up(r, VTIPALEK, r.x + r.w - 64, 64, 52); await move(prank, true); await wait(1500);
  r.el.classList.add('out'); await wait(1700);
  const kx = key.offsetLeft + 38 - tx(), hop = tom.el.animate([{ translate: '0 0' }, { translate: kx / 2 + 'px -70px', offset: .5 }, { translate: kx + 'px -36px', offset: .9 }, { translate: kx + 'px -32px' }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
  await done(hop); key.classList.add('down');
  const guard = up(l, HLIDAC, l.x, 48, 52); await move(guard, true); await wait(400);
  await duel(layer, guard, prank);
  guard.classList.add('hop'); await wait(700); r.el.classList.remove('out'); await wait(900);
  await move(prank, false); await wait(700);
  await done(tom.el.animate([{ translate: kx + 'px -32px' }, { translate: kx / 2 + 'px -60px' }, { translate: '0 0' }], { duration: 500 })); hop.cancel(); tom.release();
  await Promise.all([move(guard, false), done(key.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 350, fill: 'forwards' }))]);
}

// kdy se objeví k-tý agent z n: nejdřív po jedné, pak lavina (0 až 1)
export const spread = (k, n) => n < 2 ? 0 : Math.log2(1 + 31 * k / (n - 1)) / 5;
// jeden agent přijde k Tomášovi a nakopíruje se v jeho helmě po celém dvoře
async function copyGuy(layer) {
  const g = document.getElementById('guy'), W = layer.clientWidth, H = layer.clientHeight; if (!g) return [];
  const gx = g.getBoundingClientRect().left - layer.getBoundingClientRect().left + 22, side = gx < W / 2 ? 1 : -1, x = gx + side * 48;
  const pop = el => el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'none' }], { duration: 300, fill: 'both' });
  const boss = add(layer, 'clone', agent(), x - 22, H - 66); pop(boss);
  const out = [{ el: boss, x, y: H, s: 66 }];
  const say = text => {
    const b = add(layer, 'bubble', '<span>' + text + '</span>', 0, 0), left = Math.min(Math.max(x - b.offsetWidth / 2, 20), W - b.offsetWidth - 20);
    b.style.left = left + 'px'; b.style.top = 'auto'; b.style.setProperty('--tip', Math.min(Math.max(x - left, 20), b.offsetWidth - 20) + 'px'); return b;
  };
  let b = say('Pane Tomáši! Vás si vložíme ještě jednou.'); await wait(2800);
  const n = Math.min(6, Math.floor((W - 40) / 62)), step = (W - 40) / n;
  for (let i = 0; i < n; i++) {
    const cx = 20 + step * (i + .5), el = add(layer, 'guy copy', agent(true), cx, 0); el.style.top = 'auto'; if (i % 2) el.classList.add('left');
    pop(el); out.push({ el, x: cx, y: H, s: 66 }); await wait(380);
  }
  b.remove(); b = say('Hotovo. Vloženo řádků: ' + n + '. Unikátní klíč nikdo nehlídal.'); await wait(3600); b.remove();
  return out;
}
async function clones(layer) {
  const { W, houses, wins } = town(layer), spots = wins.map(w => ({ x: w.x + w.w / 2, y: w.y + w.h, s: Math.min(w.h * 1.25, Math.max(w.w, 11)) }));
  for (const h of houses) for (let x = h.x + 14; x < h.x + h.w - 8; x += 30) spots.push({ x, y: h.y, s: 22 });
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const T = 13000;
  const all = spots.map((p, i) => {
    const el = add(layer, 'clone', AGENT, p.x - p.s / 2, p.y - p.s); el.style.width = el.style.height = p.s + 'px';
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .7 }, { transform: 'none' }], { duration: 260, delay: spread(i, spots.length) * T, fill: 'both' });
    return { el, ...p };
  });
  await wait(3000); const copies = await copyGuy(layer); all.push(...copies);
  await Promise.all(all.flatMap(c => c.el.getAnimations().map(done))); await wait(500);
  // hrdina proletí přes celou scénu a gumou smaže každého, koho mine
  const T2 = 5000, cy = Math.max(Math.min(...houses.map(h => h.y)) - 20, 60), hero = add(layer, 'hero', HRDINA, 0, cy - 42), px = x => 'translateX(' + (x - 55) + 'px)';
  add(layer, 'stamp', 'DELETE', W / 2, cy + 50).animate([{ opacity: 0, transform: 'translateX(-50%) rotate(-6deg) scale(1.8)' }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .15 }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .8 }, { opacity: 0, transform: 'translateX(-50%) rotate(-6deg)' }], { duration: 2400, delay: T2 / 2, fill: 'both' });
  const gone = all.map(c => done(c.el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(5px) skewX(-14deg)', opacity: .7, offset: .3 }, { transform: 'translateX(-5px) skewX(14deg)', opacity: .35, offset: .65 }, { transform: 'translateX(8px) scaleY(.2)', opacity: 0 }], { duration: 700, delay: Math.max(0, (c.x + 40) / (W + 150) * T2), fill: 'both' })));
  await Promise.all([...gone, wait(T2 / 2 + 2400), done(hero.animate([{ transform: px(-70) }, { transform: px(W + 80) }], { duration: T2, easing: 'linear', fill: 'both' }))]);
}

const SCENES = [swing, roofs, clones], KEY = 'dbtrener-scenka'; // příště pokračuje další scénkou
function nextScene() {
  let i = 0; try { i = (+localStorage.getItem(KEY) || 0) % SCENES.length; localStorage.setItem(KEY, (i + 1) % SCENES.length); } catch (e) { i = Math.floor(Math.random() * SCENES.length); }
  return SCENES[i];
}
const FIRST = [12e3, 18e3], GAP = [45e3, 75e3];
const seen = el => { const r = el.getBoundingClientRect(); return !document.hidden && r.bottom > innerHeight * .25; };
export async function startScenes() {
  const layer = document.getElementById('eggs'), still = matchMedia('(prefers-reduced-motion: reduce)'); if (!layer) return;
  await wait(rnd(...FIRST));
  while (layer.isConnected) {
    if (seen(layer) && !still.matches) {
      const W = layer.clientWidth, turned = () => { if (layer.clientWidth !== W) layer.replaceChildren(); }; // po otočení telefonu by postavičky visely jinde
      addEventListener('resize', turned);
      await nextScene()(layer); removeEventListener('resize', turned); layer.replaceChildren();
      await wait(rnd(...GAP));
    } else await wait(4000);
  }
}
