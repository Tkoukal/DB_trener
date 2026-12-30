import { describe, it, expect } from 'vitest';
import { skyAt, moonPhase, hm } from '../src/obloha.js';
const at = s => Date.parse(s);
describe('obloha', () => {
  it('v zimě v Praze vychází slunce kolem osmé a zapadá po čtvrté', () => {
    const s = skyAt(at('2026-12-30T12:00:00+01:00'));
    expect(s.day).toBe(true);
    expect(Math.abs(s.from - at('2026-12-30T08:01:00+01:00'))).toBeLessThan(5 * 6e4);
    expect(Math.abs(s.to - at('2026-12-30T16:08:00+01:00'))).toBeLessThan(5 * 6e4);
  });
  it('v létě zapadá po deváté a večer v devět je ještě den', () => {
    const s = skyAt(at('2027-06-21T21:00:00+02:00'));
    expect(s.day).toBe(true);
    expect(Math.abs(s.to - at('2027-06-21T21:15:00+02:00'))).toBeLessThan(5 * 6e4);
    expect(hm(at('2027-06-21T21:00:00+02:00'))).toBe('21:00');
  });
  it('večer je noc a měsíc je v první půlce cesty', () => {
    const s = skyAt(at('2026-12-30T20:41:00+01:00'));
    expect(s.day).toBe(false); expect(s.stars).toBe(1); expect(s.x).toBeGreaterThan(25); expect(s.x).toBeLessThan(45);
  });
  it('fáze měsíce sedí na známý úplněk a nov', () => {
    expect(Math.abs(moonPhase(at('2026-12-24T01:28:00Z')) - 0.5)).toBeLessThan(0.03);
    const n = moonPhase(at('2026-08-12T17:37:00Z')); expect(Math.min(n, 1 - n)).toBeLessThan(0.03);
  });
  it('barvy i poloha jsou platné po celý rok', () => {
    for (let h = 0; h < 8760; h += 7) {
      const s = skyAt(at('2027-01-01T00:00:00Z') + h * 36e5);
      expect(s.top).toMatch(/^#[0-9a-f]{6}$/); expect(s.bottom).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.x).toBeGreaterThanOrEqual(5.9); expect(s.x).toBeLessThanOrEqual(94.1);
    }
  });
});
