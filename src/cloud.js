/* Účet bez registrace a bez hesla: jméno nebo e-mail se v prohlížeči zahashuje a hash je
   adresa záznamu. Kdo zná jméno, dostane se k postupu, to je záměr (pomůcka pro pár spolužáků).
   Záznam, do kterého se půl roku nic neuložilo, se smaže (viz cleanup a database.rules.json). */
import { encodeProgress, decodeProgress } from './backup.js';
import { mergeProgress, normalize, same } from './merge.js';

const TIMEOUT = 10000, DAY = 86400000;
export const KEEP_DAYS = 183; // stejná hodnota v ms je v database.rules.json

export const normName = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');

export async function accountId(name) {
  const data = new TextEncoder().encode('dbtrener|' + normName(name));
  const h = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const newRev = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');

export function createStore(baseUrl) {
  const root = baseUrl.replace(/\/+$/, ''), q = new URL(root).search;
  const url = id => root.replace(/\?.*$/, '') + '/progress' + (id ? '/' + id : '') + '.json' + q;
  async function call(id, opts, extra = '') {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const res = await fetch(url(id) + (extra && (q ? '&' : '?') + extra), { cache: 'no-store', signal: ctl.signal, ...opts });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  }
  return {
    async load(id) {
      const o = await call(id);
      return o && o.t > Date.now() - KEEP_DAYS * DAY ? { S: decodeProgress(o.c), rev: o.r } : null;
    },
    save: (id, S, rev) => call(id, { method: 'PUT', keepalive: true, body: JSON.stringify({ c: encodeProgress(S), r: rev, t: { '.sv': 'timestamp' } }) }),
    // „.0“ je nutné: celé číslo v endAt pravidla Firebase neumí porovnat přes <=
    // pravidla databáze dovolí vypsat a smazat jen prošlé záznamy; den rezervy kvůli hodinám zařízení
    async cleanup() {
      const old = await call('', {}, 'orderBy=%22t%22&limitToFirst=20&endAt=' + (Date.now() - (KEEP_DAYS + 1) * DAY) + '.0');
      const ids = Object.keys(old || {});
      await Promise.all(ids.map(id => call(id, { method: 'DELETE' })));
      return ids.length;
    }
  };
}

/* Jedna synchronizace. acc = { id, base, pending } se mění na místě; getS/setS čtou a zapisují
   živý stav, persist uloží acc. pending řeší zápis, u kterého se ztratila jen odpověď serveru. */
export async function syncOnce(store, acc, getS, setS, persist) {
  const remote = await store.load(acc.id);
  if (acc.pending) {
    if (remote && remote.rev === acc.pending.rev) {
      const { snap, merged } = acc.pending;
      setS(mergeProgress(snap, getS(), merged));
      acc.base = merged;
    }
    acc.pending = null;
    persist();
  }
  const snap = normalize(getS());
  const merged = remote ? mergeProgress(acc.base, snap, remote.S) : snap;
  if (!remote || !same(merged, remote.S)) {
    acc.pending = { rev: newRev(), snap, merged };
    persist();
    await store.save(acc.id, merged, acc.pending.rev);
  }
  // mezitím mohl uživatel odpovědět na další úlohu
  setS(mergeProgress(snap, getS(), merged));
  acc.base = merged; acc.pending = null;
  persist();
}
