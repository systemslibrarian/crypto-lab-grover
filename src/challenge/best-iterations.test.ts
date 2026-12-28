import { describe, expect, it } from 'vitest';

import fixture from '../../python/fixtures/best_iterations.json';
import { optimalIterationsForN } from '../grover.ts';
import { carelessRates, createIterationsGame, drawSearches, measure, MEASUREMENTS, rules, runSearches, TOLERANCE, type Plan, type Search } from './best-iterations.ts';

/** Games with counts and chances worked out by hand. The Python kit reproduces the same file. */
const byHand = fixture.games.map((game) => ({
  searches: game.map(({ qubits, items, max_iterations }): Search => ({ qubits, items, max_iterations })),
  plans: game.map((one): Plan => [one.best, one.chance]),
  why: game.map((one) => one.why).join(' '),
}));

/** The chance of the target after each count, by carrying out every iteration as its two reflections. */
function chances({ items, max_iterations }: Search): number[] {
  let target = 1 / Math.sqrt(items);
  let other = target;
  const list = [target ** 2];
  for (let step = 0; step < max_iterations; step += 1) {
    const mean = ((items - 1) * other - target) / items;
    [target, other] = [2 * mean + target, 2 * mean - other];
    list.push(target ** 2);
  }
  return list;
}
/** A student's program, written again here from the rules of the game. */
const plan = (searches: readonly Search[], stopsInTime = true): Plan[] =>
  searches.map((one) => {
    const list = chances(one);
    const count = stopsInTime ? list.indexOf(Math.max(...list)) : one.max_iterations;
    return [count, list[count]!];
  });

describe('Best number of iterations Challenge', () => {
  it('reproduces every search that was worked out by hand, with measurements', () => {
    expect(byHand).toHaveLength(2);
    for (const { searches, plans, why } of byHand) {
      const answers = runSearches(searches).map((one) => one.answer);
      expect(answers.map((one) => one[0]), why).toEqual(plans.map((one) => one[0]));
      answers.forEach((one, place) => expect(Math.abs(one[1] - plans[place]![1]), why).toBeLessThan(TOLERANCE));
      plan(searches).forEach((one, place) => expect(one[1]).toBeCloseTo(plans[place]![1], 12));
    }
  });

  it('counts a prediction only when both the number and the rate are right', () => {
    const cases: [Plan, Plan, boolean][] = [
      [[3, 0.95], [3, 0.9699], true], [[3, 0.95], [3, 0.9701], false], [[4, 0.96], [3, 0.96], false], [[3, 0.96], [3, 0.9401], true], [[3, 96.1], [3, 0.961], false],
    ];
    for (const [prediction, answer, right] of cases) expect(rules.agrees(prediction, answer)).toBe(right);
    expect(rules.read([12, 1], 0)).toEqual([12, 1]);
    for (const item of [0.5, '12', null, [3], [3, 0.5, 1]]) expect(() => rules.read(item, 2)).toThrow(/^Item 2 of your list is not a pair/);
    for (const item of [[2.5, 0.5], [true, 0.5], ['3', 0.5]]) expect(() => rules.read(item, 2)).toThrow(/does not start with a whole number/);
    for (const item of [[3, '0.5'], [3, null], [3, true]]) expect(() => rules.read(item, 2)).toThrow(/does not end with a number/);
  });

  it('is won in fresh games by stopping at the peak, and never by using every allowed iteration', async () => {
    for (let trial = 0; trial < 20; trial += 1) {
      const searches = drawSearches();
      const game = createIterationsGame(searches);
      const info = (await game.oracles.info!(null)) as unknown as { searches: Search[] };
      expect(info).toEqual({ measurements: 40_000, tolerance: 0.02, searches });
      expect(await game.finish(game.parseResult(plan(info.searches)))).toMatchObject({ won: true, title: 'All 6 predictions are right' });
      const careless = createIterationsGame(searches);
      const lost = await careless.finish(careless.parseResult(plan(searches, false)));
      expect(lost.won).toBe(false);
      expect(lost.detail).toMatch(/^Your program predicted \d+ iterations? and a success rate of 0\.\d{4}\. The best choice was \d+ iterations?\. All \d+ allowed iterations would have turned the state past the target/);
    }
  });

  it('draws games that a right formula wins and that catch each careless formula', () => {
    const deviation = Math.sqrt(0.25 / MEASUREMENTS);
    expect(TOLERANCE).toBeGreaterThanOrEqual(7.99 * deviation);
    const patterns = new Set<string>();
    for (let draw = 0; draw < 2000; draw += 1) {
      const searches = drawSearches();
      expect(new Set(searches.map((one) => one.qubits)).size).toBe(6);
      const longs = searches.map((one) => one.max_iterations > optimalIterationsForN(one.items));
      patterns.add(longs.join());
      // A program that calls the best count certain fails with 8 or 16 items.
      expect(searches.some((one, place) => longs[place] && [8, 16].includes(one.items))).toBe(true);
      const nearest = searches.map((one, place) => {
        const chance = chances(one).at(-1)!;
        return longs[place] ? 0 : Math.min(...Object.values(carelessRates(one.qubits, one.max_iterations, chance)).map((rate) => Math.abs(rate - chance)));
      });
      expect(Math.max(...nearest)).toBeGreaterThanOrEqual(TOLERANCE + 7.99 * deviation - 1e-9);
    }
    // 50 patterns of limits above and below. One is missing after 2,000 draws once in about 10^16 runs.
    expect(patterns.size).toBe(50);
  }, 30_000);

  it('measures with the right chance and says what the best choice was', () => {
    expect([measure(0), measure(1)]).toEqual([0, MEASUREMENTS]);
    const total = Array.from({ length: 20 }, () => measure(0.9453125)).reduce((sum, hits) => sum + hits, 0);
    expect(Math.abs(total / (20 * MEASUREMENTS) - 0.9453125)).toBeLessThan(0.004);
    const [certain, , limited] = runSearches(byHand[0]!.searches);
    expect(certain!.why).toBe('The best choice was 1 iteration. All 2 allowed iterations would have turned the state past the target, down to a chance of 0.2500. 40000 of 40000 measurements found the target, a rate of 1.0000.');
    expect(limited!.why).toMatch(/^The best choice was 2 iterations, all that were allowed\. \d+ of 40000 measurements found the target, a rate of 0\.\d{4}\.$/);
  });
});
