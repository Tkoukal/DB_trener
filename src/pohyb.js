// Zařízení s omezením pohybu nepouští animace na úvodu, dokud si je člověk sám nezapne tlačítkem.
const KEY = 'dbtrener-pohyb', reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let on = false;
try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
export const calm = () => !!reduce?.matches && !on;
const mark = () => document.documentElement.toggleAttribute('data-klid', calm()); // kolej.css
export const motionControl = () => reduce?.matches ? '<button class="pill" data-pohyb>' + (on ? 'Vypnout animace' : 'Pustit animace') + '</button>' : '';
export function startMotion(redraw) {
  mark(); reduce?.addEventListener?.('change', () => { mark(); if (document.getElementById('eggs')) redraw(); });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-pohyb]')) return;
    on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { }
    mark(); redraw(); document.querySelector('[data-pohyb]')?.focus();
  });
}
