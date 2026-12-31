// Nová verze webu: aplikace na ploše tabletu se po návratu nenačítá znovu, proto se na ni ptáme sami.
// Obnovujeme jen na úvodní stránce, ať to nikomu nepřeruší lekci.
let ready = false;
export function applyUpdate() {
  if (!ready || !document.getElementById('eggs') || document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea')) return false;
  ready = false; location.reload(); return true;
}
export function startUpdates() {
  const sw = navigator.serviceWorker; if (!sw) return;
  let had = !!sw.controller, asked = Date.now(); // první instalace není nová verze
  sw.addEventListener('controllerchange', () => { if (had) { ready = true; applyUpdate(); } had = true; });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || Date.now() - asked < 6e4) return;
    asked = Date.now();
    try { await (await sw.getRegistration())?.update(); } catch (e) { } // bez internetu zůstane stará verze
  });
}
