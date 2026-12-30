/* Úloha v tabulce jako v Excelu. q: { cells: zadané buňky, sol: { adresa: vzorec }, show: [[adresa, poznámka]], text, name }
   Vzorce v kódu mají anglické názvy funkcí a středníky, na obrazovku se překládají podle zvoleného jazyka. */
import { calc, read, shift, lock, isFormula, addr, at, colName, text, same, fromClipboard, Err, WHY } from './sheet.js';
import { makeXlsx } from './xlsx.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const CZECH = { SUM: 'SUMA', SUMPRODUCT: 'SOUČIN.SKALÁRNÍ', AVERAGE: 'PRŮMĚR', IF: 'KDYŽ', MMULT: 'SOUČIN.MATIC', MINVERSE: 'INVERZE', MDETERM: 'DETERMINANT', TRANSPOSE: 'TRANSPOZICE', ROUND: 'ZAOKROUHLIT' };
let lang = 'cs'; try { lang = localStorage.getItem('xl-lang') || 'cs'; } catch (e) { }
export const localize = (f, l = lang) => l === 'cs' ? f.replace(/[A-Z]{2,}(?=\()/g, n => CZECH[n] || n) : f;
const REFS = /(?<![\p{L}\d.$])\$?[A-Za-z]{1,2}\$?\d+(?::\$?[A-Za-z]{1,2}\$?\d+)?(?![\p{L}\d.(])/gu;
const box = (a, b) => { const [r1, c1] = a, [r2, c2] = b; return { r1: Math.min(r1, r2), r2: Math.max(r1, r2), c1: Math.min(c1, c2), c2: Math.max(c1, c2) }; };
const each = (b, f) => { for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) f(r, c, addr(r, c)); };

export function wanted(q) { const v = calc({ ...q.cells, ...q.sol }).v; return Object.fromEntries((q.ans || Object.keys(q.sol)).map(a => [a, v[a] ?? 0])); }
const clean = v => typeof v === 'number' ? +v.toFixed(10) : v;

export function sheetUi(q, el, top, onEdit) {
  const want = wanted(q), ans = Object.keys(want), all = Object.keys(q.cells).concat(ans).map(at);
  const R = Math.max(...all.map(x => x[0])) + 2, C = Math.max(...all.map(x => x[1])) + 2;
  let mine = {}, hist = [], a = at(ans[0]), b = a, editing = false, over = false, live = null, pasted = false, told = false, msg = '', mouse = null, touch = false, asked = '';
  const fns = q.fn || [];
  el.innerHTML = top + '<div class="xl"><div class="xbar"><b class="xname"></b><input type="text" class="xin" aria-label="Obsah buňky" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></div>' +
    '<div class="xtools" role="group" aria-label="Znaky a funkce"></div><div class="scroll xwrap"><table class="xs"><thead><tr><th></th>' + Array.from({ length: C }, (_, c) => '<th>' + colName(c) + '</th>').join('') + '</tr></thead><tbody>' +
    Array.from({ length: R }, (_, r) => '<tr><th>' + (r + 1) + '</th>' + Array.from({ length: C }, (_, c) => '<td data-c="' + addr(r, c) + '"></td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
    '<p class="xmsg small" aria-live="polite"></p><div class="runrow"><button class="btn ghost" data-xa="right">Roztáhnout →</button><button class="btn ghost" data-xa="down">Roztáhnout ↓</button><button class="btn ghost" data-xa="undo">Zpět</button><button class="btn ghost" data-xa="del">Smazat</button></div>' +
    '<p class="small muted xfoot"><button class="linkbtn" data-xa="file">Stáhnout .xlsx</button> <button class="linkbtn" data-xa="lang"></button></p></div>';
  const inp = el.querySelector('.xin'), tds = Object.fromEntries([...el.querySelectorAll('[data-c]')].map(t => [t.dataset.c, t]));
  const cellsNow = () => ({ ...q.cells, ...mine });
  const cur = () => addr(...a), raw = k => String((k in mine ? mine[k] : q.cells[k]) ?? '').replace('.', isFormula(mine[k]) ? '.' : ',');
  const tools = () => {
    el.querySelector('.xtools').innerHTML = ['=', '+', '−', '*', '/', '(', ')', ':', ';'].map(s => '<button data-xs="' + s + '">' + s + '</button>').join('') + '<button data-xa="lock" aria-label="Zamknout odkaz dolary">$</button>' + fns.map(f => localize(f + '(')).map(f => '<button data-xs="' + f + '">' + f.slice(0, -1) + '</button>').join('');
    el.querySelector('[data-xa=lang]').textContent = lang === 'cs' ? 'Funkce anglicky' : 'Funkce česky';
  };
  const paint = () => {
    const { v, spill } = calc(cellsNow()), s = box(a, b), used = new Set();
    if (editing && isFormula(inp.value)) for (const m of inp.value.matchAll(REFS)) { const [x, y = x] = m[0].toUpperCase().replace(/\$/g, '').split(':'); each(box(at(x), at(y)), (r, c, k) => used.add(k)); }
    for (const k in tds) {
      const t = tds[k], [r, c] = at(k), x = v[k], given = k in q.cells, act = k === cur();
      t.textContent = act && editing ? inp.value : text(x);
      t.className = [given ? typeof x === 'number' ? 'gv' : 'hd' : k in want ? 'an' : '', typeof x === 'number' ? 'n' : '', x instanceof Err ? 'er' : '', spill[k] ? 'sp' : '', used.has(k) ? 'rf' : '',
        !over && r >= s.r1 && r <= s.r2 && c >= s.c1 && c <= s.c2 ? 'se' : '', !over && act ? 'ac' : '', over && k in want ? same(x, want[k]) ? 'gok' : 'gbad' : ''].filter(Boolean).join(' ');
      if (!over && r === s.r2 && c === s.c2 && !editing) t.insertAdjacentHTML('beforeend', '<i class="xh" data-xh></i>');
    }
    el.querySelector('.xname').textContent = s.r1 === s.r2 && s.c1 === s.c2 ? cur() : addr(s.r1, s.c1) + ':' + addr(s.r2, s.c2);
    const x = v[cur()]; el.querySelector('.xmsg').textContent = msg || (x instanceof Err && !editing ? x.code + ' ' + (WHY[x.code] || '') : spill[cur()] && !editing ? 'Tahle hodnota sem přetekla ze vzorce v ' + spill[cur()] + '.' : editing && isFormula(inp.value) ? 'Klepni na buňku a její adresa se vloží do vzorce. Enter vzorec potvrdí.' : '');
    msg = '';
  };
  const load = () => { editing = false; live = null; inp.value = raw(cur()); if (document.activeElement === inp) inp.select(); paint(); };
  const keep = () => { hist.push({ ...mine }); if (hist.length > 60) hist.shift(); };
  const put = (k, t) => { if (k in q.cells || !(k in tds)) return false; if (t === '' || t === null) delete mine[k]; else mine[k] = t; return true; };
  const commit = () => {
    if (!editing) return true;
    let t = inp.value.trim(); editing = false; live = null;
    if (isFormula(t)) { const s = t.replace(/"[^"]*"/g, ''), miss = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length; if (miss > 0) t += ')'.repeat(miss); }
    if (t === raw(cur()).trim()) return true;
    if (cur() in q.cells) { msg = 'Tahle buňka patří k zadání, ta se nemění.'; inp.value = raw(cur()); return false; }
    keep(); put(cur(), t); onEdit(); return true;
  };
  const go = (r, c, ext) => { commit(); r = Math.max(0, Math.min(R - 1, r)); c = Math.max(0, Math.min(C - 1, c)); b = [r, c]; if (!ext) a = b; load(); tds[addr(r, c)].scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  // zapíše text do řádku vzorců na místo kurzoru
  const type = (s, from = inp.selectionStart, to = inp.selectionEnd) => {
    if (!editing) { editing = true; if (!isFormula(inp.value) || cur() in q.cells) { inp.value = ''; } from = to = inp.value.length; if (!inp.value && s !== '=') s = '=' + s; }
    inp.value = inp.value.slice(0, from) + s + inp.value.slice(to); const e = from + s.length; inp.setSelectionRange(e, e); return [e - s.length, e];
  };
  const wantsRef = () => editing && isFormula(inp.value) && (live && live[1] === inp.selectionStart || /[=+\-−–*×/÷^(;:,<>&]\s*$/.test(inp.value.slice(0, inp.selectionStart)));
  const point = (p, r) => { const s = box(p, r), n = addr(s.r1, s.c1) + (s.r1 === s.r2 && s.c1 === s.c2 ? '' : ':' + addr(s.r2, s.c2)), at0 = live && live[1] === inp.selectionStart ? live : [inp.selectionStart, inp.selectionEnd]; live = type(n, ...at0); paint(); };
  const fill = (src, dst) => {
    keep(); let skip = 0; const h = src.r2 - src.r1 + 1, w = src.c2 - src.c1 + 1, now = { ...cellsNow() }, mod = (x, n) => ((x % n) + n) % n, vals = calc(now).spill;
    each(dst, (r, c, k) => {
      if (r >= src.r1 && r <= src.r2 && c >= src.c1 && c <= src.c2) return;
      const r0 = src.r1 + mod(r - src.r1, h), c0 = src.c1 + mod(c - src.c1, w), f = addr(r0, c0);
      if (vals[f]) return; if (!put(k, isFormula(now[f]) ? shift(now[f], r - r0, c - c0) : now[f] ?? '')) skip++;
    });
    a = [Math.min(src.r1, dst.r1), Math.min(src.c1, dst.c1)]; b = [Math.max(src.r2, dst.r2), Math.max(src.c2, dst.c2)]; onEdit();
    if (skip) msg = 'Buňky ze zadání zůstaly beze změny.'; load();
  };
  const stretch = d => {
    commit(); const s = box(a, b); let n = 0;
    const has = k => { let y = false; each(d === 'right' ? { ...s, c1: s.c2 + k, c2: s.c2 + k } : { ...s, r1: s.r2 + k, r2: s.r2 + k }, (r, c, x) => { y ||= x in want; }); return y; };
    if (!Object.keys(mine).length || cur() in q.cells) { msg = 'Nejdřív napiš vzorec do žluté buňky a nech ji vybranou.'; return load(); }
    while (has(n + 1)) n++; if (!n) { msg = d === 'right' ? 'Vpravo už žlutá buňka není.' : 'Dole už žlutá buňka není.'; return load(); }
    fill(s, d === 'right' ? { ...s, c2: s.c2 + n } : { ...s, r2: s.r2 + n });
  };
  const acts = {
    right: () => stretch('right'), down: () => stretch('down'), undo: () => { if (editing) return load(); if (!hist.length) { msg = 'Není co vracet.'; return paint(); } mine = hist.pop(); load(); },
    del: () => { editing = false; keep(); each(box(a, b), (r, c, k) => put(k, '')); load(); },
    lock: () => { if (!editing) { if (!isFormula(inp.value) || cur() in q.cells) return; editing = true; } const p = inp.selectionStart, list = [...inp.value.matchAll(/\$?[A-Za-z]{1,2}\$?\d+/g)], m = list.find(m => m.index <= p && m.index + m[0].length >= p) || list.at(-1); if (!m) return; const n = lock(m[0]), e = m.index + n.length; inp.value = inp.value.slice(0, m.index) + n + inp.value.slice(m.index + m[0].length); inp.setSelectionRange(e, e); live = null; paint(); },
    lang: () => { lang = lang === 'cs' ? 'en' : 'cs'; try { localStorage.setItem('xl-lang', lang); } catch (e) { } tools(); paint(); },
    file: () => {
      if (self.origin === 'null') { msg = 'V náhledu stahování nejde, na webu ano.'; return paint(); }
      const url = URL.createObjectURL(new Blob([makeXlsx([{ name: 'Úloha', q: q.q, text: q.text, cells: q.cells, want: Object.fromEntries(ans.map(k => [k, clean(want[k])])) }])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const l = document.createElement('a'); l.href = url; l.download = (q.name || 'uloha') + '.xlsx'; l.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg = 'Spočítej to v Excelu, zkopíruj žlutý blok a vlož ho sem do první žluté buňky.'; paint();
    }
  };
  const tdAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY), d = t && t.closest('[data-c]'); return d && el.contains(d) ? at(d.dataset.c) : null; };
  const wrap = el.querySelector('.xwrap'), xl = el.querySelector('.xl');
  const tap = p => { if (wantsRef()) { point(p, p); inp.focus(); return true; } go(...p); return false; };
  // myš označuje tažením, prst klepnutím; úchyt v rohu výběru vzorec roztáhne
  wrap.addEventListener('pointerdown', e => {
    touch = e.pointerType !== 'mouse'; if (over) return;
    if (e.target.closest('[data-xh]')) { mouse = { fill: box(a, b), to: null }; try { wrap.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); return; }
    if (touch || e.button) return; const p = tdAt(e); if (!p) return;
    const ref = !e.shiftKey && wantsRef(); if (ref) point(p, p); else go(...p, e.shiftKey); mouse = { ref, p }; inp.focus(); if (!editing) inp.select();
  });
  wrap.addEventListener('pointermove', e => {
    if (!mouse || over) return; const p = tdAt(e); if (!p) return;
    if (mouse.fill) { const s = mouse.fill, dr = Math.max(p[0] - s.r2, s.r1 - p[0], 0), dc = Math.max(p[1] - s.c2, s.c1 - p[1], 0); mouse.to = !dr && !dc ? null : dr >= dc ? { ...s, r1: Math.min(s.r1, p[0]), r2: Math.max(s.r2, p[0]) } : { ...s, c1: Math.min(s.c1, p[1]), c2: Math.max(s.c2, p[1]) }; for (const k in tds) tds[k].classList.remove('fi'); if (mouse.to) each(mouse.to, (r, c, k) => tds[k].classList.add('fi')); }
    else if (mouse.ref) { if (String(mouse.last) !== String(p)) { mouse.last = p; point(mouse.p, p); } } else if (String(b) !== String(p)) { b = p; paint(); }
  });
  const end = () => { const m = mouse; mouse = null; if (m && m.fill && m.to) fill(m.fill, m.to); };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', () => { mouse = null; paint(); });
  // ať řádek vzorců neztratí kurzor
  xl.addEventListener('mousedown', e => { if (!e.target.closest('.xin')) e.preventDefault(); });
  xl.addEventListener('click', e => {
    if (over) return; const s = e.target.closest('[data-xs]'), x = e.target.closest('[data-xa]'), d = e.target.closest('[data-c]');
    if (s) { type(s.dataset.xs); live = null; paint(); inp.focus(); return; }
    if (x) { acts[x.dataset.xa](); if (x.dataset.xa === 'lock') inp.focus(); return; }
    if (d && touch && !e.target.closest('[data-xh]')) { const k = d.dataset.c; if (!tap(at(k))) { if (k in want && !(k in mine)) inp.focus(); else inp.blur(); } }
  });
  inp.addEventListener('input', () => { editing = true; live = null; paint(); });
  inp.addEventListener('focus', () => { if (!editing) inp.select(); });
  inp.addEventListener('copy', e => { if (editing) return; const { v } = calc(cellsNow()), s = box(a, b), out = []; for (let r = s.r1; r <= s.r2; r++) { const w = []; for (let c = s.c1; c <= s.c2; c++) w.push(text(v[addr(r, c)]).replace('−', '-')); out.push(w.join('\t')); } e.preventDefault(); e.clipboardData.setData('text/plain', out.join('\n')); });
  inp.addEventListener('paste', e => {
    const t = e.clipboardData.getData('text/plain'); if (editing && !/[\t\n]/.test(t.trim())) return;
    e.preventDefault(); const m = fromClipboard(t); editing = false; keep(); let skip = 0;
    m.forEach((r, i) => r.forEach((x, j) => { if (!put(addr(a[0] + i, a[1] + j), x.trim())) skip++; })); pasted = true; onEdit();
    b = [Math.min(R - 1, a[0] + m.length - 1), Math.min(C - 1, a[1] + m[0].length - 1)]; msg = 'Vloženo' + (skip ? ', buňky ze zadání zůstaly.' : '.'); load();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { commit(); return; }
    e.stopPropagation(); const [r, c] = a, mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (e.key === 'Enter') { e.preventDefault(); go(r + (e.shiftKey ? -1 : 1), c); } else if (e.key === 'Tab' && editing) { e.preventDefault(); go(r, c + (e.shiftKey ? -1 : 1)); }
    else if (e.key === 'F4') { e.preventDefault(); acts.lock(); } else if (e.key === 'Escape') { if (editing) { e.preventDefault(); load(); } }
    else if (e.key === 'F2') { e.preventDefault(); editing = true; inp.setSelectionRange(inp.value.length, inp.value.length); paint(); }
    else if (mv && !editing) { e.preventDefault(); const p = e.shiftKey ? b : a; go(p[0] + mv[0], p[1] + mv[1], e.shiftKey); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && !editing) { e.preventDefault(); acts.del(); }
    else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && !editing) { e.preventDefault(); acts.undo(); }
  });
  tools(); load();
  const lines = () => '<p>Vzorec, který stačí roztáhnout:</p>' + q.show.map(([k, n]) => '<p><b>' + k + '</b> <code>' + esc(localize(q.sol[k])) + '</code>' + (n ? ' ' + esc(n) : '') + '</p>').join('');
  return {
    ready: () => { commit(); paint(); const v = calc(cellsNow()).v, miss = ans.filter(k => v[k] === undefined || v[k] === null), st = JSON.stringify(mine); if (miss.length && miss.length < ans.length) { if (asked === st) return ''; asked = st; } return miss.length ? 'Ještě chybí ' + (miss.length > 4 ? miss.slice(0, 4).join(', ') + ' a další (' + miss.length + ')' : miss.join(', ')) + '.' + (miss.length < ans.length ? ' Dalším klepnutím odevzdáš, co máš.' : '') : ''; },
    check(skip) {
      if (!skip) commit(); const v = calc(cellsNow()).v, bad = ans.filter(k => !same(v[k], want[k])), given = ans.filter(k => k in mine).slice(0, 12).map(k => k + ' ' + mine[k]).join('\n');
      if (skip) { mine = { ...q.sol }; a = b = at(ans[0]); inp.value = localize(q.sol[ans[0]] || ''); }
      if (!skip && !bad.length && !pasted && !told && !ans.some(k => isFormula(mine[k])) && !q.plain) { told = true; paint(); return { ok: true, given, sol: lines(), retry: ['Výsledky sedí, ale jsou napsané jako čísla. Zkus aspoň jeden vzorec začínající =, o ten tady jde.'] }; }
      over = true; editing = false; inp.disabled = true; paint(); el.querySelectorAll('button').forEach(x => { x.disabled = true; });
      return { ok: !skip && !bad.length, score: 1 - bad.length / ans.length, given, sol: lines() + (skip || !bad.length ? '' : '<p>Správné hodnoty: ' + bad.slice(0, 6).map(k => k + ' = ' + esc(text(want[k]))).join('; ') + (bad.length > 6 ? ' …' : '') + '</p>'), note: skip || !bad.length ? '' : 'Správně ' + (ans.length - bad.length) + ' z ' + ans.length + ' buněk, chybné jsou červeně.' };
    }
  };
}
