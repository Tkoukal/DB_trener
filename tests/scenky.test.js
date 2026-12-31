import { it, expect } from 'vitest';
import { spread } from '../src/scenky.js';
it('agenti přibývají od prvního do posledního a ke konci čím dál rychleji', () => {
  const t = Array.from({ length: 50 }, (_, k) => spread(k, 50));
  expect(t[0]).toBe(0); expect(t.at(-1)).toBeCloseTo(1);
  const gaps = t.slice(1).map((v, i) => v - t[i]);
  gaps.forEach((g, i) => { expect(g).toBeGreaterThan(0); if (i) expect(g).toBeLessThan(gaps[i - 1]); });
});
