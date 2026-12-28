"""The Grover game: six quantum searches with a limit on the number of iterations.

Your job is to choose the best number of iterations for each search, and to predict how often
the measurement then finds the target.

This file is a separate Python version of the game on the page. The page uses the closed formula.
Here every iteration is carried out as its two steps: the oracle, and then the diffusion.
"""

import math
import secrets
from functools import lru_cache

from labkit.scenario import Game, Outcome, Round, Rules, draw_answers

EXERCISES = ("best-iterations",)
SEARCHES = 6
LEAST = 2              # at least this many limits are above the best count, and at least this many are below it
MEASUREMENTS = 40_000  # the state is prepared and measured this many times
TOLERANCE = 0.02       # how far a predicted success rate may be from the measured one
CLEAR = 0.04           # in one search of each game, every careless formula is at least this far off
QUBITS = range(2, 21)
SHAPE = "a pair with the number of iterations and the success rate, for example (12, 0.85)."


# ---------- The rules ----------

def read(item, place):
    if not isinstance(item, (list, tuple)) or len(item) != 2:
        raise TypeError(f"Item {place} of your list is not a pair. Return {SHAPE}")
    count, rate = item
    if isinstance(count, bool) or not isinstance(count, int):
        raise TypeError(f"Item {place} of your list does not start with a whole number of iterations. Return {SHAPE}")
    if isinstance(rate, bool) or not isinstance(rate, (int, float)):
        raise TypeError(f"Item {place} of your list does not end with a number for the success rate. Return {SHAPE}")
    return count, float(rate)


def agrees(prediction, answer):
    """Both parts must be right: exactly the best count, and a rate close to the measured one."""
    return prediction[0] == answer[0] and abs(prediction[1] - answer[1]) <= TOLERANCE


def plural(count):
    return f"{count} iteration{'' if count == 1 else 's'}"


RULES = Rules("search", f"each is {SHAPE}", read, agrees,
              lambda prediction: f"{plural(prediction[0])} and a success rate of {prediction[1]:.4f}")


# ---------- The quantum search ----------

@lru_cache(maxsize=None)
def success_chances(qubits, most):
    """The chance to measure the target after 0, 1, 2, ... iterations."""
    items = 2**qubits
    # All items start with the same amplitude. All items that are not the target always stay equal,
    # so two numbers are enough: the amplitude of the target and the amplitude of every other item.
    target = other = 1 / math.sqrt(items)
    chances = [target**2]
    for _ in range(most):
        target = -target                                     # the oracle changes the sign of the target
        mean = (target + (items - 1) * other) / items
        target, other = 2 * mean - target, 2 * mean - other  # the diffusion reflects about the mean
        chances.append(target**2)
    return chances


def measure(chance):
    """Prepare and measure the state many times. Return how often the target came out."""
    # Each binary digit of the chance decides with one coin for all measurements at once.
    digits, hits = round(chance * 2**32), 0
    if digits >= 2**32:
        return MEASUREMENTS
    for place in range(32):
        coin = secrets.randbits(MEASUREMENTS)
        hits = coin | hits if digits >> place & 1 else coin & hits
    return hits.bit_count()


# ---------- Drawing the searches ----------

def best_count(qubits):
    """The number of iterations at the first peak. It is used only to choose the limits."""
    return math.floor(math.pi / (4 * math.asin(1 / math.sqrt(2**qubits))))


def careless_rates(qubits, count):
    """What a hurried student may write for the success rate after `count` iterations."""
    items, chance = 2**qubits, success_chances(qubits, 2 * best_count(qubits))[count]
    return {
        "it grows evenly up to the best count": min(1, count / best_count(qubits)),
        "it grows with the square and never bends": min(1, (2 * count + 1) ** 2 / items),
        "the amplitude is not squared": math.sqrt(chance),
        "one item is tried in each iteration": count / items,
    }


def list_limits():
    """For each number of qubits: the limits above the best count, below it, and the telling ones below it."""
    above, below, telling = {}, {}, {}
    for qubits in QUBITS:
        best = best_count(qubits)
        chances = success_chances(qubits, 2 * best)
        above[qubits] = [limit for limit in range(best + 1, 2 * best + 1) if chances[limit] <= 0.85]
        below[qubits] = [limit for limit in range(1, best) if 0.05 <= chances[limit] <= 0.9]
        telling[qubits] = [limit for limit in below[qubits]
                           if all(abs(rate - chances[limit]) >= CLEAR for rate in careless_rates(qubits, limit).values())]
    return above, below, telling


ABOVE, BELOW, TELLING = list_limits()


def draw_searches():
    """Draw first which limits are above the best count, then the searches."""
    longs = draw_answers(SEARCHES, LEAST)
    # With 8 or 16 items the best success rate is clearly below 1. One search of each game shows that.
    uncertain = secrets.choice([place for place, long in enumerate(longs) if long])
    # In one search with a low limit, every careless formula is far from the truth.
    bend = secrets.choice([place for place, long in enumerate(longs) if not long])
    searches = []
    for place, long in enumerate(longs):
        limits = ABOVE if long else TELLING if place == bend else BELOW
        used = [one["qubits"] for one in searches]
        fitting = [qubits for qubits in QUBITS
                   if limits[qubits] and qubits not in used and (qubits in (3, 4)) == (place == uncertain)]
        qubits = secrets.choice(fitting)
        searches.append({"qubits": qubits, "items": 2**qubits, "max_iterations": secrets.choice(limits[qubits])})
    return searches


def replay(searches):
    """Find the best count within each limit, then prepare that state and measure it."""
    outcomes = []
    for search in searches:
        limit = search["max_iterations"]
        chances = success_chances(search["qubits"], limit)
        best = max(range(limit + 1), key=chances.__getitem__)
        hits = measure(chances[best])
        rate = hits / MEASUREMENTS
        if best == limit:
            reason = f"The best choice was {plural(best)}, all that were allowed."
        else:
            reason = (f"The best choice was {plural(best)}. All {limit} allowed iterations would have turned the "
                      f"state past the target, down to a chance of {chances[limit]:.4f}.")
        outcomes.append(Outcome((best, rate), f"{reason} {hits} of {MEASUREMENTS} measurements found the target, "
                                              f"a rate of {rate:.4f}."))
    return outcomes


def create_game(exercise, searches=None):
    if exercise not in EXERCISES:
        raise ValueError(f"choose one of: {', '.join(EXERCISES)}")
    searches = searches or draw_searches()
    info = {"measurements": MEASUREMENTS, "tolerance": TOLERANCE, "searches": searches}
    names = [f"search {number}" for number in range(1, len(searches) + 1)]
    return Game(RULES, Round(info, names, lambda: replay(searches)))
