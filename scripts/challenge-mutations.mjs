/**
 * One deliberate mistake per entry, in the code that decides who wins the Challenge.
 * check-challenge-mutations.mjs applies them one at a time and requires the named test to fail.
 */
export const sourceFile = 'src/challenge/best-iterations.ts';
export const testFile = 'src/challenge';

const frame = 'src/challenge/scenario-game.ts';
const byHand = "reproduces every search that was worked out by hand, with measurements";

export const mutations = [
  // The win and lose check.
  { name: 'a game with a wrong prediction is won', owner: 'is won only when every prediction is right', file: frame,
    before: 'won: right === cases.length',
    after: 'won: right >= cases.length - 1' },
  { name: 'a wrong prediction counts as right', owner: "counts a prediction only when both the number and the rate are right",
    before: "prediction[0] === answer[0] && Math.abs",
    after: "prediction[0] >= 0 && Math.abs" },
  // The lab's own outcome.
  { name: "every search uses all the allowed iterations", owner: byHand,
    before: "point.probability > top.probability ? point : top",
    after: "point.probability >= 0 ? point : top" },
  { name: "the search starts with twice the items", owner: byHand,
    before: "simulateGroverState(qubits, randomBelow(items), best)",
    after: "simulateGroverState(qubits + 1, randomBelow(items), best)" },
  { name: "the rate is the share of misses", owner: byHand,
    before: "const rate = found / MEASUREMENTS;",
    after: "const rate = 1 - found / MEASUREMENTS;" },
];
