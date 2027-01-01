/* Rozhraní úloh z němčiny: výslovnost, párování, der/die/das, skládání vět, rozhovory a mluvení.
   Zadání tvoří src/nemcina.js. Každá funkce vrací { ready, given, check } jako v econui.js. */
import { hideWrong } from './mathui.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const li = rows => '<ul class="tips">' + rows.map(x => '<li>' + x + '</li>').join('') + '</ul>';

/* ---------- výslovnost (hlas prohlížeče) ---------- */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
const voice = () => synth ? synth.getVoices().find(v => /^de/i.test(v.lang)) : null;
if (synth) synth.getVoices(); // některé prohlížeče načítají hlasy až po prvním dotazu
export function speak(text) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text), v = voice();
  u.lang = 'de-DE'; u.rate = .85; if (v) u.voice = v;
  synth.speak(u);
}
const WAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export const sayBtn = (t, big) => synth ? '<button type="button" class="say' + (big ? ' big' : '') + '" data-say="' + esc(t) + '" aria-label="Přehrát německy' + (big ? '' : ': ' + esc(t)) + '">' + WAVE + (big ? 'Přehrát' : '') + '</button>' : '';
if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

/* ---------- tabulky ve výkladu ---------- */
const artClass = w => ({ der: ' de-der', die: ' de-die', das: ' de-das' }[w.split(' ')[0]] || '');
export const vocTable = v => '<ul class="voc">' + v.map(w => '<li>' + sayBtn(w.de) + '<span><b class="de' + (w.art ? artClass(w.de) : '') + '" lang="de">' + esc(w.de) + '</b>' + (w.pl ? '<small lang="de">' + esc(w.pl) + '</small>' : '') + '</span><span>' + esc(w.cz) + '</span></li>').join('') + '</ul>';
export const grid = t => '<div class="scroll"><table class="res degrid"><thead><tr>' + t[0].map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + t.slice(1).map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';

/* ---------- úlohy ---------- */
export const DE_UI = { pairs, art, order, dialog, say, choose, type };

// q.p: [[německy, česky], …]; klikáš slovo vlevo a význam vpravo, jeden omyl se promíjí
function pairs(q, el) {
  const L = mix(q.p.map((_, i) => i)), P = mix(q.p.map((_, i) => i));
  const btn = (side, i) => '<button class="opt" data-side="' + side + '" data-i="' + i + '"' + (side ? '' : ' lang="de"') + '><span>' + esc(q.p[i][side]) + '</span></button>';
  el.innerHTML = '<div class="pairs"><div>' + L.map(i => btn(0, i)).join('') + '</div><div>' + P.map(i => btn(1, i)).join('') + '</div></div><p class="muted small" aria-live="polite"></p>';
  const msg = el.querySelector('p'); let a = null, left = q.p.length, bad = 0;
  el.onclick = e => {
    const b = e.target.closest('[data-side]'); if (!b || b.disabled) return;
    if (b.dataset.side === '0') speak(q.p[+b.dataset.i][0]);
    if (!a || a.dataset.side === b.dataset.side) { if (a) a.classList.remove('sel'); a = b; b.classList.add('sel'); return; }
    const ok = a.dataset.i === b.dataset.i, both = [a, b]; a.classList.remove('sel'); a = null;
    if (ok) { left--; both.forEach(x => { x.classList.add('right'); x.disabled = true; }); }
    else { bad++; both.forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 600); }); }
    msg.textContent = left ? 'Zbývá ' + left + (bad ? ', omylů ' + bad : '') : 'Všechno spárované' + (bad ? ', omylů ' + bad : '') + '.';
  };
  return {
    ready: () => left ? 'Spáruj všechny dvojice, zbývá ' + left + '.' : '',
    given: () => 'Omylů: ' + bad,
    check(skip) { el.onclick = null; el.querySelectorAll('button').forEach(b => { b.disabled = true; }); return { ok: !skip && !left && bad < 2, score: skip ? 0 : Math.max(0, 1 - bad / q.p.length), sol: li(q.p.map(x => '<b lang="de">' + esc(x[0]) + '</b> ' + esc(x[1]))), note: bad ? 'Omylů: ' + bad + (bad < 2 ? ', jeden se promíjí.' : '.') : '' }; }
  };
}

// q.n: [{ de: 'der Tisch', cz }]; rychlé hádání členu, jedno slovo po druhém
function art(q, el) {
  let i = 0; const got = [];
  const show = () => {
    const w = q.n[i], last = got.length ? q.n[i - 1] : null;
    el.innerHTML = '<ol class="dots">' + q.n.map((_, k) => '<li class="' + (k < got.length ? got[k] ? 'ok' : 'no' : k === i ? 'now' : '') + '"></li>').join('') + '</ol>' +
      (w ? '<p class="bigw" lang="de">' + esc(w.de.slice(4)) + '</p><p class="muted center">' + esc(w.cz) + '</p>' : '<p class="bigw">' + got.filter(Boolean).length + ' z ' + q.n.length + '</p>') +
      '<div class="arts">' + ['der', 'die', 'das'].map(a => '<button class="de-' + a + '" data-art="' + a + '"' + (w ? '' : ' disabled') + '>' + a + '</button>').join('') + '</div>' +
      '<p class="lastw" aria-live="polite">' + (last ? (got[i - 1] ? 'Správně: ' : 'Vedle, správně je ') + '<b class="' + artClass(last.de).trim() + '" lang="de">' + esc(last.de) + '</b>' : '') + '</p>';
  };
  show();
  el.onclick = e => { const b = e.target.closest('[data-art]'); if (!b || !q.n[i]) return; const ok = q.n[i].de.startsWith(b.dataset.art + ' '); got.push(ok); speak(q.n[i].de); i++; show(); const f = el.querySelector('[data-art="' + b.dataset.art + '"]'); if (f && !f.disabled) f.focus(); };
  return {
    ready: () => q.n[i] ? 'Projdi všechna slova, zbývá ' + (q.n.length - i) + '.' : '',
    given: () => got.filter(Boolean).length + ' z ' + q.n.length,
    check(skip) { el.onclick = null; const n = got.filter(Boolean).length, wrong = q.n.filter((_, k) => !got[k]); return { ok: !skip && n >= q.n.length - 1, score: n / q.n.length, sol: li((skip ? q.n : wrong).map(w => '<b class="' + artClass(w.de).trim() + '" lang="de">' + esc(w.de) + '</b> ' + esc(w.cz))), note: skip ? '' : n + ' z ' + q.n.length + (n === q.n.length - 1 ? ', jeden omyl se promíjí. Chyba byla u: ' + wrong[0].de + '.' : '.') }; }
  };
}

// q.s: [správné pořadí dílků]; q.alt: další uznané věty; q.extra: dílky navíc; q.glue = ''  u skládání slov
function order(q, el) {
  const glue = q.glue ?? ' ', T = mix(q.s.concat(q.extra || [])), pick = [];
  const good = [q.s.join(glue)].concat(q.alt || []);
  const text = () => pick.map(i => T[i]).join(glue);
  const draw = () => {
    el.innerHTML = '<div class="slot' + (glue ? '' : ' tight') + '" lang="de">' + (pick.length ? pick.map((i, k) => '<button class="tok on" data-off="' + k + '">' + esc(T[i]) + '</button>').join('') : '<span class="muted" lang="cs">Klikej na dílky níže…</span>') + '</div><div class="bank" lang="de">' + T.map((t, i) => '<button class="tok' + (pick.includes(i) ? ' used' : '') + '" data-on="' + i + '"' + (pick.includes(i) ? ' disabled' : '') + '>' + esc(t) + '</button>').join('') + '</div>';
  };
  draw();
  el.onclick = e => { const b = e.target.closest('[data-on],[data-off]'); if (!b) return; if (b.dataset.on !== undefined) pick.push(+b.dataset.on); else pick.splice(+b.dataset.off, 1); draw(); };
  return {
    ready: () => pick.length ? '' : 'Nejdřív něco poskládej.', given: text,
    check(skip) { el.onclick = null; const ok = !skip && good.includes(text()); const show = good[0].replace(/ ([.,?!])/g, '$1'); speak(show); return { ok, sol: '<b lang="de">' + esc(show) + '</b> ' + sayBtn(show) }; }
  };
}

// q.d: [{ de, cz, o: [správná odpověď, špatná, …], t: překlad správné, why }]; bublina po bublině
function dialog(q, el) {
  let i = 0, bad = 0, miss = false, hist = ''; const O = q.d.map(s => mix(s.o));
  const draw = tip => {
    const s = q.d[i];
    el.innerHTML = '<div class="chat">' + hist + (s ? '<div class="bub">' + sayBtn(s.de) + '<span><b lang="de">' + esc(s.de) + '</b><small>' + esc(s.cz) + '</small></span></div>' : '') + '</div>' +
      (s ? '<div class="opts" lang="de">' + O[i].map((o, k) => '<button class="opt" data-r="' + k + '"><span>' + esc(o) + '</span></button>').join('') + '</div>' : '') + '<p class="lastw" aria-live="polite">' + esc(tip || (s ? 'Vyber, co odpovíš.' : 'Konec rozhovoru. Zkus si ho ještě jednou nahlas.')) + '</p>';
    const c = el.querySelector('.chat'); c.scrollTop = c.scrollHeight;
  };
  draw();
  el.onclick = e => {
    const b = e.target.closest('[data-r]'); if (!b || b.disabled) return;
    const s = q.d[i], t = O[i][+b.dataset.r];
    if (t !== s.o[0]) { if (!miss) bad++; miss = true; b.classList.add('wrong'); b.disabled = true; el.querySelector('.lastw').textContent = s.why || 'Tohle na otázku neodpovídá. Zkus jinou odpověď.'; return; }
    hist += '<div class="bub"><span><b lang="de">' + esc(s.de) + '</b><small>' + esc(s.cz) + '</small></span></div><div class="bub me">' + sayBtn(t) + '<span><b lang="de">' + esc(t) + '</b><small>' + esc(s.t) + '</small></span></div>';
    speak(t); miss = false; i++; draw();
  };
  return {
    ready: () => q.d[i] ? 'Dokonči rozhovor.' : '', given: () => 'Omylů: ' + bad,
    check(skip) { el.onclick = null; el.querySelectorAll('[data-r]').forEach(b => { b.disabled = true; }); return { ok: !skip && bad < 2, score: skip ? 0 : 1 - bad / q.d.length, sol: li(q.d.map(s => '<span lang="de">' + esc(s.de) + '</span> <b lang="de">' + esc(s.o[0]) + '</b>')), note: bad ? 'Napoprvé vedle: ' + bad + (bad < 2 ? ', to se ještě promíjí.' : '.') : '' }; }
  };
}

// mluvení: q.cz co máš říct, q.de vzor; hodnotíš se sám
function say(q, el) {
  let mark = null;
  el.innerHTML = '<div class="speak"><p class="bigw cz">' + esc(q.cz) + '</p><button class="btn primary" data-show>Ukázat vzor</button><div hidden><p class="bigw" lang="de">' + esc(q.de) + '</p>' + sayBtn(q.de, true) + '<div class="runrow" role="group" aria-label="Jak ti to šlo"><button class="btn ghost" data-m="1">Povedlo se</button><button class="btn ghost" data-m="0">Ještě ne</button></div></div></div>';
  el.onclick = e => {
    const s = e.target.closest('[data-show]'), m = e.target.closest('[data-m]');
    if (s) { s.hidden = true; el.querySelector('.speak>div').hidden = false; speak(q.de); }
    if (m) { mark = +m.dataset.m; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b === m)); }
  };
  return {
    ready: () => mark === null ? 'Řekni větu nahlas, ukaž si vzor a ohodnoť se.' : '', given: () => mark === null ? '' : mark ? 'Povedlo se' : 'Ještě ne',
    check(skip) { el.onclick = null; el.querySelectorAll('[data-m],[data-show]').forEach(b => { b.disabled = true; }); return { ok: !skip && !!mark, sol: '<b lang="de">' + esc(q.de) + '</b> ' + sayBtn(q.de), note: '' }; }
  };
}

// q.o možnosti, q.a index správné; q.big velké slovo, nebo q.hear slovo jen k poslechu (bez hlasu se ukáže q.alt)
function choose(q, el) {
  let sel = null; const ord = mix(q.o.map((_, i) => i));
  const noVoice = q.hear && !synth;
  el.innerHTML = (q.big ? '<p class="bigw" lang="' + (q.lang || 'de') + '">' + esc(q.big) + ' ' + ((q.lang || 'de') === 'de' ? q.big.includes('___') || / – |\(/.test(q.big) ? '' : sayBtn(q.big) : '') + '</p>' : '') +
    (q.hear ? '<div class="hear">' + (noVoice ? '<p>Tenhle prohlížeč neumí přehrát hlas. Hledej slovo s významem: <b>' + esc(q.alt) + '</b></p>' : sayBtn(q.hear, true) + '<details><summary>Neslyším nic</summary><p>Hledej slovo s významem: <b>' + esc(q.alt) + '</b></p></details>') + '</div>' : '') +
    '<div class="opts">' + ord.map(i => '<button class="opt" data-c="' + i + '"><span>' + esc(q.o[i]) + '</span></button>').join('') + '</div>';
  const bs = [...el.querySelectorAll('[data-c]')];
  if (q.hear) speak(q.hear);
  el.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; sel = +b.dataset.c; bs.forEach(x => x.classList.toggle('sel', x === b)); };
  return {
    ready: () => sel === null ? 'Vyber jednu možnost.' : '', given: () => sel === null ? '' : q.o[sel],
    hide(n) { if (hideWrong(bs, b => +b.dataset.c, q.a, n).includes(sel)) sel = null; },
    check(skip) { el.onclick = null; bs.forEach(b => { const i = +b.dataset.c; b.disabled = true; if (i === q.a) b.classList.add('right'); else if (i === sel) b.classList.add('wrong'); }); return { ok: !skip && sel === q.a, sol: esc(q.o[q.a]) }; }
  };
}

/* psaní: q.a uznané tvary. Chybějící přehláska, ß nebo velké písmeno = nejdřív upozornění, podruhé chyba */
const clean = s => s.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').replace(/[’`´]/g, "'");
const loose = s => clean(s).toLowerCase().replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function gradeWord(text, answers) {
  const t = clean(text);
  if (answers.some(a => clean(a) === t)) return { ok: true };
  const near = answers.find(a => loose(a) === loose(t));
  if (!near) return { ok: false };
  const caps = clean(near).toLowerCase() === t.toLowerCase();
  return { ok: false, near: caps ? 'Slovo máš dobře, nesedí velikost písmen. Německá podstatná jména se píšou s velkým.' : 'Skoro. Zkontroluj přehlásky (ä, ö, ü) a ostré ß.' };
}
function type(q, el, onEdit) {
  el.innerHTML = (q.big ? '<p class="bigw cz">' + esc(q.big) + '</p>' : '') + '<input class="inp" type="text" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Tvoje odpověď německy" placeholder="německy">' +
    '<div class="uml" role="group" aria-label="Německé znaky">' + [...'äöüßÄÖÜ'].map(c => '<button type="button" class="symb" data-u="' + c + '">' + c + '</button>').join('') + '</div>';
  const x = el.querySelector('input'); el.oninput = onEdit;
  el.onclick = e => { const b = e.target.closest('[data-u]'); if (!b || x.disabled) return; const p = x.selectionStart ?? x.value.length; x.setRangeText(b.dataset.u, p, x.selectionEnd ?? p, 'end'); x.focus(); if (onEdit) onEdit(); };
  return {
    ready: () => x.value.trim() ? '' : 'Nejdřív odpověz.', given: () => x.value,
    check(skip) {
      const r = gradeWord(x.value, q.a), sol = '<b lang="de">' + esc(q.a[0]) + '</b> ' + sayBtn(q.a[0]);
      if (!skip && r.near) return { ok: false, retry: [r.near], sol };
      x.disabled = true; if (r.ok) speak(q.a[0]);
      return { ok: !skip && r.ok, sol };
    }
  };
}
