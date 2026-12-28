/**
 * Challenge game: how many Grover iterations, and how often does it then work?
 *
 * Six quantum searches of different sizes, each with a limit on the iterations. The student returns
 * the best number of iterations within the limit and the success rate that the measurement then has.
 * Then the lab prepares each state with its own simulation and measures it 40,000 times.
 */
import type { StudentGame } from 'crypto-lab-hidden-bit/experiments';

import { MAX_QUBITS, MIN_QUBITS, optimalIterationsForN, simulateGroverState, simulateProbabilityCurve } from '../grover.ts';
import { createScenarioGame, drawAnswers, pick, randomBelow, type Outcome, type ScenarioRules } from './scenario-game.ts';

export const SEARCHES = 6;
/** At least this many limits are above the best count, and at least this many are below it. */
const LEAST = 2;
/** Each state is prepared and measured this many times. */
export const MEASUREMENTS = 40_000;
/** How far a predicted success rate may be from the measured one. That is 8 standard deviations. */
export const TOLERANCE = 0.02;
/** In one search of each game, every careless formula is at least this far off. */
const CLEAR = 0.04;

export type Search = { qubits: number; items: number; max_iterations: number };
/** The best number of iterations, and the success rate. */
export type Plan = readonly [iterations: number, rate: number];

const plural = (count: number): string => `${count} iteration${count === 1 ? '' : 's'}`;
const SHAPE = 'a pair with the number of iterations and the success rate, for example (12, 0.85).';

export const rules: ScenarioRules<Plan> = {
  exercise: 'best-iterations',
  noun: 'search',
  shape: `each is ${SHAPE}`,
  read(item, place) {
    if (!Array.isArray(item) || item.length !== 2) throw new Error(`Item ${place} of your list is not a pair. Return ${SHAPE}`);
    const [count, rate] = item as unknown[];
    if (!Number.isSafeInteger(count)) throw new Error(`Item ${place} of your list does not start with a whole number of iterations. Return ${SHAPE}`);
    if (typeof rate !== 'number' || !Number.isFinite(rate)) throw new Error(`Item ${place} of your list does not end with a number for the success rate. Return ${SHAPE}`);
    return [count as number, rate];
  },
  /** Both parts must be right: exactly the best count, and a rate close to the measured one. */
  agrees: (prediction, answer) => prediction[0] === answer[0] && Math.abs(prediction[1] - answer[1]) <= TOLERANCE,
  say: ([count, rate]) => `${plural(count)} and a success rate of ${rate.toFixed(4)}`,
  toWire: ([count, rate]) => [count, rate],
};

/* ---------- Drawing the searches ---------- */

const chancesOf = (qubits: number): number[] => simulateProbabilityCurve(qubits).map((point) => point.probability);

/** What a hurried student may write for the success rate after `count` iterations. */
export function carelessRates(qubits: number, count: number, chance: number): Readonly<Record<string, number>> {
  const items = 2 ** qubits;
  return {
    itGrowsEvenlyUpToTheBestCount: Math.min(1, count / optimalIterationsForN(items)),
    itGrowsWithTheSquareAndNeverBends: Math.min(1, (2 * count + 1) ** 2 / items),
    theAmplitudeIsNotSquared: Math.sqrt(chance),
    oneItemIsTriedInEachIteration: count / items,
  };
}

interface Limits { readonly qubits: number; readonly above: readonly number[]; readonly below: readonly number[]; readonly telling: readonly number[] }
let table: readonly Limits[] | undefined;
/** For each number of qubits: the limits above the best count, below it, and the telling ones below it. */
function limitTable(): readonly Limits[] {
  table ??= Array.from({ length: MAX_QUBITS - MIN_QUBITS + 1 }, (_, step) => {
    const qubits = MIN_QUBITS + step;
    const chances = chancesOf(qubits);
    const best = optimalIterationsForN(2 ** qubits);
    const limits = chances.map((_chance, limit) => limit);
    const above = limits.filter((limit) => limit > best && chances[limit]! <= 0.85);
    const below = limits.filter((limit) => limit >= 1 && limit < best && chances[limit]! >= 0.05 && chances[limit]! <= 0.9);
    const telling = below.filter((limit) => Object.values(carelessRates(qubits, limit, chances[limit]!)).every((rate) => Math.abs(rate - chances[limit]!) >= CLEAR));
    return { qubits, above, below, telling };
  });
  return table;
}

/** Draw first which limits are above the best count, then the searches. */
export function drawSearches(): Search[] {
  const longs = drawAnswers(SEARCHES, LEAST);
  const placesOf = (long: boolean): number[] => longs.flatMap((one, place) => (one === long ? [place] : []));
  // With 8 or 16 items the best success rate is clearly below 1. One search of each game shows that.
  const uncertain = pick(placesOf(true));
  // In one search with a low limit, every careless formula is far from the truth.
  const bend = pick(placesOf(false));
  const searches: Search[] = [];
  longs.forEach((long, place) => {
    const limits = limitTable().map((row) => ({ qubits: row.qubits, limits: long ? row.above : place === bend ? row.telling : row.below }));
    const one = pick(
      limits.filter(
        ({ qubits, limits: fitting }) =>
          fitting.length > 0 && !searches.some((used) => used.qubits === qubits) && (qubits === 3 || qubits === 4) === (place === uncertain),
      ),
    );
    searches.push({ qubits: one.qubits, items: 2 ** one.qubits, max_iterations: pick(one.limits) });
  });
  return searches;
}

/* ---------- Running one search ---------- */

/** Prepare and measure the state many times. Return how often the target came out. */
export function measure(chance: number): number {
  let hits = 0;
  // The browser gives at most 65,536 random bytes at a time.
  for (let left = MEASUREMENTS; left > 0; left -= 10_000) {
    for (const word of crypto.getRandomValues(new Uint32Array(Math.min(left, 10_000)))) if (word / 0x1_0000_0000 < chance) hits += 1;
  }
  return hits;
}

/** Find the best count within the limit, then prepare that state and measure it. */
function runSearch({ qubits, items, max_iterations: limit }: Search): Outcome<Plan> {
  const allowed = simulateProbabilityCurve(qubits).slice(0, limit + 1);
  const { iteration: best } = allowed.reduce((top, point) => (point.probability > top.probability ? point : top));
  const { successProbability } = simulateGroverState(qubits, randomBelow(items), best);
  const found = measure(successProbability);
  const rate = found / MEASUREMENTS;
  const choice =
    best === limit
      ? `The best choice was ${plural(best)}, all that were allowed.`
      : `The best choice was ${plural(best)}. All ${limit} allowed iterations would have turned the state past the target, down to a chance of ${allowed[limit]!.probability.toFixed(4)}.`;
  return {
    answer: [best, rate],
    why: `${choice} ${found} of ${MEASUREMENTS} measurements found the target, a rate of ${rate.toFixed(4)}.`,
    evidence: { found, measurements: MEASUREMENTS, exact_probability: successProbability, best_iterations_without_limit: optimalIterationsForN(items) },
  };
}
export const runSearches = (searches: readonly Search[]): Outcome<Plan>[] => searches.map(runSearch);

/** One fresh game for the browser Challenge. */
export function createIterationsGame(searches: readonly Search[] = drawSearches()): StudentGame<Plan[]> {
  return createScenarioGame(rules, {
    info: { measurements: MEASUREMENTS, tolerance: TOLERANCE, searches: structuredClone(searches) as Search[] },
    names: searches.map((_, place) => `search ${place + 1}`),
    run: () => runSearches(searches),
  });
}
