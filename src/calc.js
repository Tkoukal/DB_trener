/* Jednoduchá kalkulačka k úlohám s čísly. Výraz je text, třeba „12+7×3“; press() je čistá funkce, takže jde testovat. */
const OPS = '+−×÷';
const num = s => /^−?\d+(?:,\d+)?(?:\/\d+)?$/.test(s);

// spočítá výraz; rozepsané znaménko na konci nevadí, nesmysl nebo dělení nulou vrátí null
export function evaluate(text) {
  const s = text.replace(/[+−×÷(]+$/, ''); let i = 0;
  const atom = () => {
    if (s[i] === '−') { i++; const x = atom(); return x === null ? null : -x; }
    if (s[i] === '(') { i++; const x = sum(); if (s[i] !== ')') return null; i++; return x; }
    const m = /^\d+(?:,\d*)?/.exec(s.slice(i)); if (!m) return null;
    i += m[0].length; return Number(m[0].replace(',', '.'));
  };
  const chain = (next, ops, f) => () => { let x = next(); while (x !== null && s[i] && ops.includes(s[i])) { const o = s[i++], y = next(); x = y === null ? null : f(o, x, y); } return x; };
  const prod = chain(atom, '×÷', (o, x, y) => o === '×' ? x * y : y ? x / y : null);
  const sum = chain(prod, '+−', (o, x, y) => o === '+' ? x + y : x - y);
  const r = s ? sum() : null;
  return r === null || i < s.length || !Number.isFinite(r) ? null : r;
}
export const format = x => x === null ? '' : String(+x.toFixed(6)).replace('.', ',').replace('-', '−');

/* st: { e výraz, done: právě padlo = }; k: číslice, znaménko, „,“ „=“ „C“ „⌫“ nebo { n: číslo ze zadání } */
export function press(st, k) {
  let { e, done } = st;
  if (typeof k === 'object') {
    // číslo klepnuté v zadání se samo přičte
    let n = k.n; if (n.includes('/')) n = '(' + n.replace('/', '÷') + ')';
    if (done || !e) return { e: n, done: false };
    if (/[\d,)]$/.test(e)) e += '+';
    return { e: e + (n[0] === '−' ? '(' + n + ')' : n), done: false };
  }
  if (k === 'C') return { e: '', done: false };
  if (k === '⌫') return { e: done ? '' : /\)$/.test(e) ? e.replace(/\([^()]*\)$/, '') : e.slice(0, -1), done: false };
  if (k === '=') { const r = evaluate(e); return r === null ? st : { e: format(r), done: true }; }
  if (OPS.includes(k)) {
    if (!e) return k === '−' ? { e: k, done: false } : st;
    if (k === '−' && /[×÷]$/.test(e)) return { e: e + k, done: false };
    e = e.replace(/[+−×÷]+$/, '');
    return { e: e ? e + k : k === '−' ? k : '', done: false };
  }
  if (done) e = '';
  if (/\)$/.test(e)) e += '×';
  if (k === ',') { const last = /[\d,]*$/.exec(e)[0]; return last.includes(',') ? { e, done: false } : { e: e + (last ? ',' : '0,'), done: false }; }
  return { e: e + k, done: false };
}

const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', '⌫', '+'];
const NAMES = { '÷': 'děleno', '×': 'krát', '−': 'mínus', '+': 'plus', '⌫': 'smazat poslední', ',': 'desetinná čárka' };
let st = { e: '', done: false }, open = false;

/* Zapojí kalkulačku k úloze. btn = tlačítko v horní liště, host = prázdný prvek pro panel, math = úloha, bar = spodní lišta */
export function mountCalc(btn, host, math, bar) {
  let field = null;
  const fine = matchMedia('(pointer:fine)').matches;
  const boxes = () => [...math.querySelectorAll('input.mi:not(:disabled)')];
  const paint = () => {
    host.querySelector('.cx').textContent = st.e || '0';
    const r = evaluate(st.e); host.querySelector('.cr').textContent = st.done || r === null || num(st.e) ? '' : '= ' + format(r);
    host.querySelector('.cx').scrollLeft = 1e5;
    const p = host.querySelector('[data-cput]'); p.hidden = !boxes().length; p.disabled = r === null;
  };
  const go = k => { st = press(st, k); paint(); };
  const place = () => { host.style.bottom = bar.offsetHeight + 8 + 'px'; };
  const show = on => {
    open = on; host.hidden = !on; btn.setAttribute('aria-expanded', on); math.classList.toggle('calcon', on); math.closest('.lesson').classList.toggle('calcpad', on);
    if (!on) return;
    if (!host.firstChild) host.innerHTML = '<div class="chead"><div class="cout" aria-live="polite"><span class="cx"></span><b class="cr"></b></div><button class="iconbtn" data-cx aria-label="Zavřít kalkulačku">✕</button></div>' +
      '<div class="ckeys">' + KEYS.map(k => '<button data-ck="' + k + '"' + (NAMES[k] ? ' aria-label="' + NAMES[k] + '" class="op"' : '') + '>' + k + '</button>').join('') + '<button class="op" data-ck="C" aria-label="Smazat všechno">C</button><button class="eq" data-ck="=" aria-label="rovná se">=</button></div>' +
      '<button class="btn ghost cput" data-cput>Vložit<span> do políčka</span></button><p class="small muted">Klepni na číslo v tabulce a samo se přičte.</p>';
    place(); paint();
  };
  btn.onclick = () => { if (!open && document.activeElement) document.activeElement.blur(); show(!open); if (open && fine) host.focus(); };
  math.addEventListener('focusin', e => { if (e.target.matches('input.mi')) field = e.target; });
  math.addEventListener('click', e => {
    if (!open || e.target.closest('button,input,select')) return;
    const x = [e.target, e.target.closest('td')].find(x => x && num(x.textContent.trim())); if (!x) return;
    go({ n: x.textContent.trim() });
    x.classList.add('took'); setTimeout(() => x.classList.remove('took'), 350);
  });
  host.onclick = e => {
    const k = e.target.closest('[data-ck]'); if (k) return go(k.dataset.ck);
    if (e.target.closest('[data-cx]')) { show(false); btn.focus(); return; }
    if (!e.target.closest('[data-cput]')) return;
    const all = boxes(), r = evaluate(st.e), f = field && all.includes(field) ? field : all.find(x => !x.value.trim()) || all[0];
    if (!f || r === null) return;
    f.value = format(r); f.dispatchEvent(new Event('input', { bubbles: true })); st = { e: format(r), done: true }; paint();
    field = all[all.indexOf(f) + 1] || null; f.classList.add('took'); setTimeout(() => f.classList.remove('took'), 500);
  };
  host.onkeydown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { '-': '−', '*': '×', '/': '÷', '.': ',', Backspace: '⌫', Delete: 'C' }[e.key] || e.key;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); show(false); btn.focus(); return; }
    // Enter na tlačítku ho normálně zmáčkne
    if (e.key === 'Enter') { e.stopPropagation(); if (e.target === host) { e.preventDefault(); go('='); } return; }
    if (/^[\d,+−×÷=⌫C]$/.test(k)) { e.preventDefault(); e.stopPropagation(); go(k); }
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(place).observe(bar);
  if (open) show(true);
}
export const resetCalc = () => { st = { e: '', done: false }; };
