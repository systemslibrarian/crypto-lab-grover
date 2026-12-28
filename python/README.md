# Grover Python kit

This kit plays the same game as the
[Challenge on the page](https://systemslibrarian.github.io/crypto-lab-grover/#challenge),
on your own computer. You need Python 3.10 or newer. There is nothing to install.

## Start here

1. Open `starters/best_iterations.py` and read it. It prints the six searches of each game.
2. Run it. It runs no iteration at all, so it wins no games yet.

   ```sh
   python3 run_game.py starters/best_iterations.py
   ```

3. Replace the TODO by your own rule.

On Windows, type `py` instead of `python3`.

## The exercise

Each game has six quantum searches. Every search has one target among a number of items, and a limit on
the number of iterations. How many iterations should you run, and how often does the measurement then
find the target?

`scenario.info()` returns a dictionary:

| Name | Value |
| --- | --- |
| `measurements` | how often the final state is prepared and measured, always 40000 |
| `tolerance` | how far your success rate may be from the measured one, always 0.02 |
| `searches` | a list of six searches, each with `qubits`, `items` and `max_iterations` |

`items` is 2 to the power of `qubits`. `max_iterations` is the largest number of iterations that you may
run. You may choose fewer, and also 0.

`predict(scenario)` must return a list of six pairs, in the order of the searches. A pair holds the best
number of iterations and the success rate, a number from 0 to 1, for example `(12, 0.85)`.

A prediction is right when the number of iterations is exactly the one with the highest chance to
measure the target, and when the success rate is at most 0.02 away from the measured one. There is
always exactly one best number. You win a game when all six predictions are right. In at least two
searches the limit is higher than the best number, and in at least two it is lower.

A right formula practically never loses by bad luck. The measured rate of 40000 measurements is usually
within 0.003 of the true chance, and more than 0.02 away less than once in a million million searches.

You may call `scenario.info()` up to 8 times per game. `run_game.py` prints what happened in each
game, then your success rate with a 95% interval. Add `--trials 20` to play more games.

As on the page, your program runs in its own Python process and gets only the methods of the scenario.
The measurement runs only after your answer is in. Your program may use 4 seconds for each game. An
error, a broken rule or more time than that ends the whole run, and the stopped game is not a win and
not a loss.

## One difference from the page

The page works out the state with a closed formula. This kit carries out every iteration in its two
steps: the oracle changes the sign of the target, and the diffusion reflects all amplitudes about their
mean. Both give the same chances. Neither of them is a quantum computer.

## What is in the kit

- `starters/`: the program for you to finish.
- `solutions/`: a worked answer. Try it yourself first.
- `oracle.py`: the drawing of the game and the simulation.
- `run_game.py`: plays the games and counts the wins.
- `labkit/`: the frame of the game, the separate process and small helper functions. You do not need
  to read it.
- `tests/` and `fixtures/`: checks for the kit itself. Run them with
  `python3 -m unittest discover -s tests`.
