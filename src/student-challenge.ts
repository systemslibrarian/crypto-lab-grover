import starter from '../python/starters/best_iterations.py?raw';
import solution from '../python/solutions/best_iterations.py?raw';
import { mountScenarioPanel } from './challenge/panel';
import { createIterationsGame } from './challenge/best-iterations';

export function mountGroverChallenge(panel: HTMLElement): void {
  mountScenarioPanel(panel, {
    lab: 'grover',
    level: 'Advanced',
    goal: 'Choose the best number of Grover iterations for six searches, and predict how often the measurement finds the target.',
    intro:
      'In the simulator above you can watch the chance of success rise to a peak and fall again. Now you get six searches of different sizes, and each has a limit on the number of iterations. You write the rule that chooses the number of iterations and predicts the success rate. Then the lab simulates every search and measures its final state 40000 times.',
    rules:
      'Every game has 6 new searches. In at least 2 of them the limit is above the best number of iterations, and in at least 2 it is below. You win a game when all 6 predictions are right. Guessing practically never wins. A right formula does not lose by bad luck: the measured rate is more than 0.02 away from the true chance less than once in a million million searches. An exception, a wrong return type or a timeout stops the run as an error, and an error is never counted as a win.',
    exercise: {
      id: 'best-iterations',
      label: 'Stop at the right iteration',
      description:
        'Every search has exactly one target among its items. You may run any number of iterations from 0 up to the given limit. Your program must return the number that gives the highest chance to measure the target, and that chance.',
      inputHint:
        'Return a list of 6 pairs, in the order of the searches. A pair holds the number of iterations and the success rate from 0 to 1.',
      apiHint:
        'def predict(scenario) -> list[tuple[int, float]]. Call scenario.info() with nothing between the parentheses. It returns a dictionary with "measurements", "tolerance" and "searches". Each search has "qubits", "items", which is 2 to the power of "qubits", and "max_iterations", the largest number of iterations that you may run.',
      explanation:
        'The success rate at the top is the percentage of fresh games for which all your predictions were right. It is not the success rate of a quantum search. It shows that your rule describes the ideal algorithm with one target. It does not show how long a real quantum computer would need, and it does not model its errors.',
      card: {
        construction:
          'All items start with the same amplitude, so a measurement finds the target with a chance of 1 divided by the number of items. One iteration is the oracle and then the diffusion. Together they turn the state by a fixed angle, as in the rotation view above. The chance to measure the target is the square of its amplitude.',
        game: 'The lab compares all numbers of iterations up to the limit and takes the one with the highest chance. It then measures that state 40000 times. Your prediction is right when your number of iterations is exactly this one and your success rate is at most 0.02 away from the measured rate.',
        budget: 'Reading the facts is free, and you may do it up to 8 times. You get one list of answers per game.',
        predict:
          'Suppose that a search may run twice as many iterations as it needs. Before you run anything, decide what happens to the chance of success if you use them all.',
        notes: [
          'A limit can be far too low for the size of the search. Then the success rate is small, and that is the right answer.',
          'Be careful with small searches. The highest chance is not always close to 1.',
          'Every count from 0 to the limit is allowed, and there is always exactly one best count.',
        ],
        links: [
          { href: 'https://doi.org/10.1145/237814.237866', label: 'Grover: a fast quantum mechanical algorithm for database search' },
          { href: 'https://doi.org/10.1103/PhysRevA.60.2746', label: 'Zalka: Grover’s quantum searching algorithm is optimal' },
        ],
      },
      starter,
      solution,
      solutionTitle: 'Follow the angle, and stop before it passes the target.',
      prediction: 'Every fresh game is won: 100% success.',
      solutionExplanation:
        'At the start the amplitude of the target is 1 divided by the square root of the number of items. Read this amplitude as the sine of an angle. Every iteration adds twice that angle. The chance to measure the target is the square of the sine, so it is highest when the angle is closest to 90 degrees. The program computes the chance for every allowed count and takes the best one. When the limit is low, the best count is the limit. When the limit is high, running all the iterations turns the state past the target, and the chance falls. The angle moves in steps, so it usually does not stop exactly at 90 degrees. That is why the best chance with 8 items is only 0.945.',
      createGame: () => createIterationsGame(),
    },
    returnShape:
      'In this lab, <code>predict(scenario)</code> returns a list of 6 pairs, for example <code>return [(3, 0.96), (1, 0.2), (12, 1.0), (7, 0.5), (2, 0.4), (25, 0.99)]</code>.',
    classroom: {
      steps: [
        'Run the starter without changing it. Take one search with few items and work out the angle at the start and after one iteration.',
        'Write down your predictions for one whole game before you change the program. You may use the simulator above.',
        'Finish the program and compare your measured success with your prediction.',
        'Change the solution so that it always runs all the allowed iterations. Find the search with the largest loss and explain it with the angle.',
        'An attacker with a time limit can run only one tenth of the best number of iterations. Work out the chance of success, compare it with one tenth, and say what this means for AES-128.',
      ],
      handIn: 'Hand in your program, the exported results and your answers to the last two steps.',
    },
  });
}
