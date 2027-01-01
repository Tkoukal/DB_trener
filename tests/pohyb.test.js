import { beforeEach, expect, test, vi } from 'vitest';

const load = async (reduce, saved) => {
  vi.resetModules();
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }));
  vi.stubGlobal('localStorage', { getItem: () => saved });
  return import('../src/pohyb.js');
};
beforeEach(() => vi.unstubAllGlobals());

test('bez omezení pohybu animace běží a tlačítko není', async () => {
  const m = await load(false, null);
  expect(m.calm()).toBe(false); expect(m.motionControl()).toBe('');
});
test('s omezením pohybu animace stojí a jdou pustit', async () => {
  const m = await load(true, null);
  expect(m.calm()).toBe(true); expect(m.motionControl()).toContain('Pustit animace');
});
test('volba člověka platí i příště', async () => {
  const m = await load(true, '1');
  expect(m.calm()).toBe(false); expect(m.motionControl()).toContain('Vypnout animace');
});
