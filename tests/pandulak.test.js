import { it, expect } from 'vitest';
import { JOKES, nextJoke } from '../src/pandulak.js';
it('vtipy se neopakují, dokud nezazní všechny, a nikdy dvakrát za sebou', () => {
  const a = JOKES.map(nextJoke); expect(new Set(a).size).toBe(JOKES.length);
  let prev = a.at(-1); for (let i = 0; i < 100; i++) { const j = nextJoke(); expect(j).not.toBe(prev); prev = j; }
});
