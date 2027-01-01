// Obloha podle skutečného času: slunce a měsíc v Praze, barvy nebe, světlý režim ve dne a tmavý v noci.
import { motionControl } from './pohyb.js';
const RAD = Math.PI / 180, DAY = 864e5, LAT = 50.08, LON = 14.42;

// výška slunce nad obzorem ve stupních (přesnost zhruba na desetinu stupně)
export function sunAltitude(ms) {
  const d = ms / DAY + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
  const h = (280.46062 + 360.98564737 * d + LON) * RAD - ra;
  return Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) + Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(h)) / RAD;
}
const HORIZON = -0.833, STEP = 6e5;
const isUp = ms => sunAltitude(ms) > HORIZON;
// nejbližší východ nebo západ před časem (dir -1) a po něm (dir 1)
function edge(ms, dir) {
  const up = isUp(ms); let a = ms, b = ms;
  while (isUp(b) === up) { a = b; b += dir * STEP; }
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (isUp(m) === up) a = m; else b = m; }
  return b;
}
// 0 = nov, 0,5 = úplněk
export const moonPhase = ms => { const p = (ms - Date.UTC(2000, 0, 6, 18, 14)) / DAY / 29.530588853; return p - Math.floor(p); };

// výška slunce, horní a dolní barva nebe
const NIGHT = [[-14, '#24143a', '#40245a'], [-6, '#3b2052', '#a14c66'], [HORIZON, '#5a2f63', '#ff8f6b']];
const LIGHT = [[HORIZON, '#ffc3a1', '#ffdf9e'], [8, '#ffd3b8', '#ffe9c9'], [25, '#ffdcc6', '#fff0d8']];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function colors(alt, day) {
  const s = day ? LIGHT : NIGHT;
  if (alt <= s[0][0]) return s[0].slice(1);
  for (let i = 1; i < s.length; i++) if (alt <= s[i][0]) { const t = (alt - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return [1, 2].map(k => mix(s[i - 1][k], s[i][k], t)); }
  return s[s.length - 1].slice(1);
}
export function skyAt(ms) {
  const alt = sunAltitude(ms), day = alt > HORIZON, from = edge(ms, -1), to = edge(ms, 1), f = (ms - from) / (to - from);
  const [top, bottom] = colors(alt, day);
  // těleso jde po oblouku zleva doprava; měsíc je na nebi celou noc, i když ve skutečnosti vychází jindy
  return { day, from, to, x: 6 + 88 * f, y: 74 - 62 * Math.sin(Math.PI * f), top, bottom, stars: day ? 0 : Math.min(1, Math.max(0, (-alt - 3) / 9)), phase: moonPhase(ms) };
}
export function moonSVG(p) {
  const wane = p > 0.5, k = Math.cos(2 * Math.PI * (wane ? 1 - p : p));
  return '<svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="22" fill="#fff1d6" opacity=".16"/><path' + (wane ? ' transform="scale(-1 1)"' : '') +
    ' d="M0-22A22 22 0 0 1 0 22A' + (22 * Math.abs(k)).toFixed(2) + ' 22 0 0 ' + (k > 0 ? 0 : 1) + ' 0-22z" fill="#ffecc8"/></svg>';
}
const SUN = '<svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="24" fill="#ff9d45" opacity=".28"/><circle r="17" fill="#ff8a3d"/></svg>';

const clock = new Intl.DateTimeFormat('cs-CZ', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Prague' });
export const hm = ms => clock.format(ms);
let shift = 0, open = false; // posunutý čas pro vyzkoušení, po obnovení stránky zmizí
const now = () => Date.now() + shift;

const STARS = Array.from({ length: 34 }, (_, i) => '<circle cx="' + (i * 61.8 % 100).toFixed(1) + '%" cy="' + (i * 37.3 % 78).toFixed(1) + '%" r="' + (i % 5 ? 1 : 1.7) + '"/>').join('');
export const skyLayer = () => '<svg class="stars" aria-hidden="true" fill="#fff1df">' + STARS + '</svg>';
export const orb = () => '<button class="orb" id="orb" data-sky aria-label="Posunout čas na obloze"></button>';
export const skyControl = () => '<div class="skyctl"><button class="pill" data-sky id="skynow"></button><label id="skyrange"' + (open ? '' : ' hidden') + '><span class="sr">Posun času</span><input type="range" min="0" max="1435" step="5" value="' + Math.round(shift / 6e4) + '"></label><button class="pill" data-skyreset id="skyreset"' + (open ? '' : ' hidden') + '>Teď</button>' + motionControl() + '</div>';

export function paintSky() {
  const ms = now(), s = skyAt(ms), root = document.documentElement, set = (k, v) => root.style.setProperty(k, v);
  root.dataset.cas = s.day ? 'den' : 'noc'; // barvy přepíná kolej.css
  set('--sky1', s.top); set('--sky2', s.bottom); set('--stars', s.stars); set('--ox', s.x + '%'); set('--oy', s.y + '%');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', s.top);
  const o = document.getElementById('orb'); if (!o) return;
  o.innerHTML = s.day ? SUN : moonSVG(s.phase);
  document.getElementById('skynow').textContent = hm(ms) + (s.day ? ', západ slunce ' : ', východ slunce ') + hm(s.to);
}
export function startSky() {
  paintSky(); setInterval(paintSky, 3e4);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paintSky(); });
  document.addEventListener('input', e => { if (e.target.closest('#skyrange')) { shift = e.target.value * 6e4; paintSky(); } });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-sky],[data-skyreset]'); if (!t) return;
    if (t.matches('[data-skyreset]')) { shift = 0; open = false; document.querySelector('#skyrange input').value = 0; } else open = !open;
    document.getElementById('skyrange').hidden = document.getElementById('skyreset').hidden = !open;
    paintSky();
  });
}
