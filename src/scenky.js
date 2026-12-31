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
// sova Záloha s disketou a šálou
const SOVA = svg(48, 52, '<path d="M8 52V24Q8 6 24 6T40 24V52z" fill="#8d6bb0"/><path d="M9 16L8 3l10 6M39 16l1-13-10 6" fill="#8d6bb0"/><path d="M15 52V38q9-7 18 0v14z" fill="#e9d9f2"/>' +
  '<g fill="#fff6e6"><circle cx="17" cy="20" r="8"/><circle cx="31" cy="20" r="8"/></g><g class="blink">' + eyes(18, 30, 20, 3.4) + '</g><path d="M21 25h6l-3 5z" fill="#ff9d45"/>' +
  '<path d="M9 32q15 7 30 0" stroke="#84d8cf" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M14 35v11" stroke="#84d8cf" stroke-width="6" stroke-linecap="round"/>' +
  '<g transform="translate(24 38)"><rect width="14" height="13" rx="1.5" fill="#3b67c9"/><rect x="3" width="8" height="4.5" fill="#dfe6f5"/><rect x="2.5" y="7" width="9" height="6" fill="#fff"/></g>');
// kuna Výpadek ohlodává kabel
const KUNA = svg(64, 52, '<path d="M52 50Q66 40 58 22q-4-6-8 0 5 12-6 22z" fill="#5b3524"/><path d="M14 52Q12 28 28 26t24 26z" fill="#8a5436"/><path d="M17 52q0-18 9-19 7 6 4 19z" fill="#fff0cf"/>' +
  '<g fill="#8a5436"><circle cx="14" cy="9" r="5"/><circle cx="32" cy="9" r="5"/><ellipse cx="23" cy="19" rx="14" ry="12"/></g><ellipse cx="18" cy="24" rx="9" ry="6.5" fill="#fff0cf"/>' + eyes(16, 27, 17, 2.1) +
  '<path d="M12 13l6 2M31 13l-6 2" stroke="#2c1a40" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="21.5" r="2" fill="#2c1a40"/>' +
  '<g class="chew"><path d="M0 34q9-10 18-6t18 6" fill="none" stroke="#6fd79a" stroke-width="4" stroke-linecap="round"/><path d="M1 27l3 4-4 1 3 4" fill="none" stroke="#ffd23f" stroke-width="1.8"/></g><path d="M24 38l6-5" stroke="#5b3524" stroke-width="6" stroke-linecap="round"/>');
// obří klávesa na kolečkách, kterou Tomáš přivolá zálohu
const KLAVESA = svg(76, 48, '<path d="M4 42h68" stroke="#8a5436" stroke-width="5" stroke-linecap="round"/><g fill="#2c1a40"><circle cx="16" cy="43" r="5"/><circle cx="60" cy="43" r="5"/></g><rect x="6" y="14" width="64" height="26" rx="6" fill="#c98f86"/><g class="cap"><rect x="9" y="6" width="58" height="26" rx="6" fill="#fffaf5"/><text x="38" y="24" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="14" fill="#b42f52">Ctrl+Z</text></g>');
// tajný agent: pořád ten samý, v baloňáku a klobouku, schovaný za novinami s dírami na oči; v okně je po prsa, na dvoře celý
const HAT = '<path d="M5.5 7.500Q6 1 12 2t6.500 5.500z" fill="#8a4f9e"/><path d="M5.600 7.500l.4-2.200h12l.4 2.200z" fill="#ffc46b"/><ellipse cx="12" cy="7.800" rx="10.500" ry="1.900" fill="#8a4f9e"/>';
const FACE = '<circle cx="12" cy="10.500" r="6.500" fill="#ffd0ad"/>' + eyes(9.6, 14.4, 11, 1.3) + '<path d="M3 24l2.500-9 6.500 4 6.500-4L21 24z" fill="#d9b382"/><path d="M5.500 15l6.500 4 6.500-4-1.500 7-5-2-5 2z" fill="#b98c58"/>';
const AGENT = '<svg viewBox="0 0 24 24" aria-hidden="true">' + FACE + HAT + '</svg>';
const agent = helmet => svg(44, 66, '<path d="M17 52v11h-5M27 52v11h5" fill="none" stroke="#6b4a86" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 28h20l5 28H7z" fill="#d9b382"/><path d="M9 44h26" stroke="#8a5436" stroke-width="3.500"/>' +
  '<circle cx="22" cy="16" r="9.500" fill="#ffd0ad"/><path d="M11 24l11 6 11-6-2 9H13z" fill="#b98c58"/>' +
  // noviny s dírami, kterými kouká
  '<path d="M5 13l17 2 17-2v20l-17 2-17-2z" fill="#fffaf5"/><path d="M22 15v20" stroke="#c9b7ab" stroke-width="1.200"/><path d="M8 25l11 1.200M8 29l11 1.200M25 26.200l11-1.200M25 30.200l11-1.200" stroke="#a893a3" stroke-width="1.600"/>' +
  '<g fill="#ffd0ad"><circle cx="16" cy="19.500" r="3.200"/><circle cx="28" cy="19.500" r="3.200"/></g>' + eyes(16.6, 28.6, 19.5, 1.6) + '<g fill="#ffd0ad"><circle cx="5" cy="27" r="3"/><circle cx="39" cy="27" r="3"/></g>' +
  (helmet ? '<path d="M11.500 11a10.500 10.500 0 0 1 21 0z" fill="#ffc05c"/><rect x="10.500" y="9" width="23" height="4.500" rx="2.200" fill="#f09a2c"/>' : '<g transform="translate(5.200 0) scale(1.400)">' + HAT + '</g>'));
// vrátná paní Distinktová na vysavači s razítkem
const VRATNA = svg(110, 84, '<path d="M88 66q18 2 17-14t-18-13" fill="none" stroke="#6a4564" stroke-width="5" stroke-linecap="round"/><path d="M20 74q0-20 24-20h30q20 0 20 20z" fill="#3b67c9"/><path d="M30 63h26" stroke="#9fc0ff" stroke-width="4" stroke-linecap="round"/>' +
  '<g fill="#2c1a40"><circle cx="34" cy="75" r="7"/><circle cx="82" cy="75" r="7"/></g><path d="M62 52q14 2 14 14" fill="none" stroke="#ffd9b8" stroke-width="7" stroke-linecap="round"/><path d="M75 67h9" stroke="#ff7fb0" stroke-width="8" stroke-linecap="round"/>' +
  '<path d="M42 57q-1-27 13-27t14 27z" fill="#e58a2e"/><g fill="#fff0cf"><circle cx="50" cy="42" r="2"/><circle cx="59" cy="38" r="2"/><circle cx="56" cy="50" r="2"/><circle cx="64" cy="48" r="2"/></g>' +
  '<circle cx="50" cy="8" r="6.5" fill="#d9d3e3"/><circle cx="57" cy="20" r="11" fill="#ffd9b8"/><path d="M46 21q-1-13 11-13 9 0 11 8-13 0-22 5z" fill="#d9d3e3"/>' +
  '<g fill="none" stroke="#b42f52" stroke-width="1.6"><circle cx="58" cy="21" r="3.6"/><circle cx="66" cy="21" r="3.6"/></g>' + eyes(58.5, 66, 21, 1.2) + '<path d="M59 27.5h6" stroke="#2c1a40" stroke-width="1.4" stroke-linecap="round"/>' +
  '<path d="M61 38l19-7" stroke="#e58a2e" stroke-width="7" stroke-linecap="round"/><path d="M84 18v12" stroke="#8a5436" stroke-width="6" stroke-linecap="round"/><rect x="74" y="30" width="21" height="8" rx="2" fill="#b42f52"/>');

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
  await done(el.animate([{ transform: 'translateX(' + from + 'px) rotate(' + 80 * dir + 'deg)' }, { transform: 'translateX(' + (W - from) + 'px) rotate(' + -80 * dir + 'deg)' }], { duration: 3200, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }));
}

// Tomáš přitáhne klávesu Ctrl+Z, Výpadek zhasne dům, Tomáš na ni skočí a přiletí Záloha
async function roofs(layer) {
  const { W, H, houses } = town(layer), l = houses[0], r = houses.at(-1), tom = actor; if (!tom?.el.isConnected) return;
  const up = (h, html, x, w, hgt) => { const el = add(layer, 'perch', html, x, h.y - hgt); el.style.cssText += 'width:' + w + 'px;height:' + hgt + 'px'; return el; };
  const move = (el, show) => done(el.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 450, easing: 'ease-out', fill: 'both', direction: show ? 'normal' : 'reverse' }));
  const tx = () => { const b = tom.el.getBoundingClientRect(); return b.left + b.width / 2 - layer.getBoundingClientRect().left; };
  tom.hold();
  const dir = tx() < W / 2 ? 1 : -1, off = -dir * 66, key = add(layer, 'key', KLAVESA + '<i></i>', tx() + off - 38, H - 48); // klávesa jede za Tomášem na provázku
  key.classList.toggle('left', dir < 0);
  await done(key.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 300 }));
  let pull = true; (function follow() { if (!pull || !layer.isConnected) return; key.style.left = tx() + off - 38 + 'px'; requestAnimationFrame(follow); })();
  await tom.walk(dir * 90); pull = false; key.classList.add('parked');
  const marten = up(r, KUNA, r.x + r.w - 64, 64, 52); await move(marten, true); await wait(900);
  r.el.classList.add('out'); await wait(1100);
  const kx = key.offsetLeft + 38 - tx(), hop = tom.el.animate([{ translate: '0 0' }, { translate: kx / 2 + 'px -70px', offset: .5 }, { translate: kx + 'px -36px', offset: .9 }, { translate: kx + 'px -32px' }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
  await done(hop); key.classList.add('down');
  const owl = up(l, SOVA, l.x, 48, 52); await move(owl, true); await wait(400);
  owl.classList.add('hop'); await wait(700); r.el.classList.remove('out'); await wait(900);
  await move(marten, false); await wait(700);
  await done(tom.el.animate([{ translate: kx + 'px -32px' }, { translate: kx / 2 + 'px -60px' }, { translate: '0 0' }], { duration: 500 })); hop.cancel(); tom.release();
  await Promise.all([move(owl, false), done(key.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 350, fill: 'forwards' }))]);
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
  let b = say('Pane Tomáši! Vás si vložíme ještě jednou.'); await wait(1900);
  const n = Math.min(6, Math.floor((W - 40) / 62)), step = (W - 40) / n;
  for (let i = 0; i < n; i++) {
    const cx = 20 + step * (i + .5), el = add(layer, 'guy copy', agent(true), cx, 0); el.style.top = 'auto'; if (i % 2) el.classList.add('left');
    pop(el); out.push({ el, x: cx, y: H, s: 66 }); await wait(230);
  }
  b.remove(); b = say('Hotovo. Vloženo řádků: ' + n + '. Unikátní klíč nikdo nehlídal.'); await wait(2600); b.remove();
  return out;
}
async function clones(layer) {
  const { W, houses, wins } = town(layer), spots = wins.map(w => ({ x: w.x + w.w / 2, y: w.y + w.h, s: Math.min(w.h * 1.25, Math.max(w.w, 11)) }));
  for (const h of houses) for (let x = h.x + 14; x < h.x + h.w - 8; x += 30) spots.push({ x, y: h.y, s: 22 });
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const T = 9000;
  const all = spots.map((p, i) => {
    const el = add(layer, 'clone', AGENT, p.x - p.s / 2, p.y - p.s); el.style.width = el.style.height = p.s + 'px';
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .7 }, { transform: 'none' }], { duration: 260, delay: spread(i, spots.length) * T, fill: 'both' });
    return { el, ...p };
  });
  await wait(3000); const copies = await copyGuy(layer); all.push(...copies);
  await Promise.all(all.flatMap(c => c.el.getAnimations().map(done))); await wait(500);
  const cx = W / 2, cy = Math.max(Math.min(...houses.map(h => h.y)) - 34, 60), lady = add(layer, 'lady', VRATNA, 0, 0);
  const at = (x, y, r) => 'translate(' + (x - 55) + 'px,' + (y - 42) + 'px) rotate(' + r + 'deg)';
  await done(lady.animate([{ transform: at(-70, cy - 50, 8) }, { transform: at(cx, cy, 0) }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
  await done(lady.animate([{ transform: at(cx, cy, 0) }, { transform: at(cx, cy - 16, -14), offset: .6 }, { transform: at(cx, cy + 8, 10) }], { duration: 480, fill: 'both' }));
  const R = Math.hypot(Math.max(cx, W - cx), layer.clientHeight);
  add(layer, 'stamp', 'DISTINCT', cx, cy + 44).animate([{ opacity: 0, transform: 'translateX(-50%) rotate(-6deg) scale(1.8)' }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .15 }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .8 }, { opacity: 0, transform: 'translateX(-50%) rotate(-6deg)' }], { duration: 1700, fill: 'both' });
  // každý řádek jen jednou: vysavač vtáhne všechny kopie, od nejbližších
  const nx = cx + 48, ny = cy + 22, gone = all.map(c => {
    const dx = nx - c.x, dy = ny - c.y, d = Math.hypot(dx, dy);
    return done(c.el.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .12 + 'px,' + (dy * .12 - 14) + 'px) rotate(' + rnd(-30, 30) + 'deg) scale(1.1)', offset: .3 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rnd(-540, 540) + 'deg) scale(0)' }], { duration: 800, delay: 300 + d / R * 1400, easing: 'ease-in', fill: 'both' }));
  });
  const shake = lady.animate([{ transform: at(cx, cy + 8, -2) }, { transform: at(cx, cy + 5, 3) }], { duration: 90, iterations: Infinity, direction: 'alternate' });
  await Promise.all(gone); shake.cancel();
  await Promise.all([done(lady.animate([{ transform: at(cx, cy + 8, 0) }, { transform: at(W + 80, cy - 70, -10) }], { duration: 1200, easing: 'ease-in', fill: 'both' }))]);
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
