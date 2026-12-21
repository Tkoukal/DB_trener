import { describe, it, expect } from 'vitest';
import { mergeProgress, emptyProgress, same } from '../src/merge.js';
import { accountId, normName, syncOnce } from '../src/cloud.js';

const P = o => ({ ...emptyProgress(), ...o });
const base = P({ xp: 100, streak: 2, last: '2026-12-20', day: '2026-12-20', dayXp: 30, lessons: { a: { done: 1, best: 80 } }, ok: { 'a:0': 1 }, wrong: { 'a:1': 1 }, exams: [{ d: '2026-12-20', pct: 50 }] });

// úložiště v paměti; loseReply = zápis projde, ale odpověď se ztratí
const memStore = () => {
  const db = {};
  const st = { db, loseReply: false, load: async id => db[id] ? structuredClone(db[id]) : null, save: async (id, S, rev) => { db[id] = structuredClone({ S, rev }); if (st.loseReply) { st.loseReply = false; throw new Error('síť'); } } };
  return st;
};
const device = (store, S = emptyProgress()) => {
  const d = { S, acc: { id: 'x', base: null, pending: null } };
  d.sync = () => syncOnce(store, d.acc, () => d.S, s => { d.S = s; }, () => { });
  return d;
};

describe('slučování postupu', () => {
  it('sečte XP získané na dvou zařízeních od společného stavu', () => {
    const l = P({ ...base, xp: 120, dayXp: 50, lessons: { a: { done: 2, best: 90 } } });
    const r = P({ ...base, xp: 110, dayXp: 40, lessons: { a: { done: 1, best: 80 }, b: { done: 1 } } });
    const m = mergeProgress(base, l, r);
    expect(m.xp).toBe(130); expect(m.dayXp).toBe(60);
    expect(m.lessons).toEqual({ a: { done: 2, best: 90 }, b: { done: 1 } });
  });
  it('opravená chyba se nevrátí z druhého zařízení', () => {
    const l = P({ ...base, wrong: {}, ok: { 'a:0': 1, 'a:1': 1 } }), r = P({ ...base, xp: 105 });
    expect(mergeProgress(base, l, r).wrong).toEqual({});
  });
  it('první sloučení bez společného stavu nic nezdvojí ani neztratí', () => {
    const m = mergeProgress(null, base, P({ xp: 40, lessons: { b: { done: 3 } }, exams: base.exams }));
    expect(m.xp).toBe(100); expect(Object.keys(m.lessons).sort()).toEqual(['a', 'b']); expect(m.exams).toHaveLength(1);
    expect(m.last).toBe('2026-12-20'); expect(m.streak).toBe(2);
  });
  it('smazání postupu se přenese', () => expect(same(mergeProgress(base, emptyProgress(), base), emptyProgress())).toBe(true));
});

describe('synchronizace', () => {
  it('druhé zařízení pokračuje tam, kde první skončilo', async () => {
    const st = memStore(), a = device(st, base), b = device(st);
    await a.sync(); await b.sync();
    expect(same(b.S, base)).toBe(true);
    b.S = { ...b.S, xp: 150 }; await b.sync(); await a.sync();
    expect(a.S.xp).toBe(150);
  });
  it('ztracená odpověď serveru nezapočítá XP dvakrát', async () => {
    const st = memStore(), a = device(st, base);
    await a.sync();
    a.S = { ...a.S, xp: 120 }; st.loseReply = true;
    await expect(a.sync()).rejects.toThrow();
    a.S = { ...a.S, xp: 125 };
    await a.sync();
    expect(a.S.xp).toBe(125); expect(st.db.x.S.xp).toBe(125);
  });
  it('odpověď během ukládání se neztratí', async () => {
    const st = memStore(), a = device(st, base), orig = st.save;
    st.save = async (...x) => { await orig(...x); a.S = { ...a.S, xp: 115 }; st.save = orig; };
    await a.sync(); expect(a.S.xp).toBe(115);
    await a.sync(); expect(st.db.x.S.xp).toBe(115);
  });
});

describe('účet', () => {
  it('jméno nerozlišuje velikost písmen, diakritiku ani mezery', async () => {
    expect(normName('  Jan  Nový ')).toBe('jan novy');
    expect(await accountId('Jan Nový')).toBe(await accountId('jan novy'));
    expect(await accountId('jana')).not.toBe(await accountId('jan'));
    expect(await accountId('jan')).toMatch(/^[0-9a-f]{64}$/);
  });
});
