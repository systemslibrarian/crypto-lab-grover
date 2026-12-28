"""Checks for the take-home kit. Run from the kit's folder: python3 -m unittest discover -s tests"""

import json
import math
import unittest
from collections import Counter

from kit_checks import ROOT, FrameChecks, oracle, run_game

GAMES = json.loads((ROOT / "fixtures" / "best_iterations.json").read_text(encoding="utf-8"))["games"]
FACTS = ("qubits", "items", "max_iterations")


class GroverTests(FrameChecks, unittest.TestCase):
    EXERCISE = "best-iterations"
    SOLUTION = STARTER = "best_iterations.py"
    # This program thinks that more iterations are always better.
    CONTROL = ("best = max(allowed, key=chance)", "best = max(allowed)")
    WRONG_ITEMS = (0.5, "12", None, [3], [3, 0.5, 1], (3.0, 0.5), (True, 0.5), (3, "0.5"), (3, None), (3, True))

    def wrong(self, answer):
        return answer[0] + 1, answer[1]

    def test_games_worked_out_by_hand_are_reproduced(self):
        for searches in GAMES:
            dealt = [{fact: one[fact] for fact in FACTS} for one in searches]
            predicted = self.program()(run_game.open_oracle(oracle.create_game(self.EXERCISE, dealt))[0])
            for one, prediction, outcome in zip(searches, predicted, oracle.replay(dealt), strict=True):
                with self.subTest(one["why"]):
                    self.assertEqual(one["items"], 2 ** one["qubits"])
                    self.assertEqual((prediction[0], outcome.answer[0]), (one["best"], one["best"]))
                    chances = oracle.success_chances(one["qubits"], one["max_iterations"])
                    self.assertAlmostEqual(chances[one["best"]], one["chance"], 12)
                    self.assertAlmostEqual(prediction[1], one["chance"], 12)
                    self.assertLess(abs(outcome.answer[1] - one["chance"]), 0.02)
            answer = [(one["best"], one["chance"]) for one in searches]
            self.assertTrue(oracle.create_game(self.EXERCISE, dealt).finish(answer).won)

    def test_both_parts_of_the_rule_count(self):
        for prediction, answer, right in (((3, 0.95), (3, 0.9699), True), ((3, 0.95), (3, 0.9701), False),
                                          ((4, 0.96), (3, 0.96), False), ((3, 0.96), (3, 0.9401), True), ((3, 96.1), (3, 0.961), False)):
            self.assertEqual(oracle.agrees(prediction, answer), right, (prediction, answer))

    def test_there_is_exactly_one_best_count(self):
        for qubits in oracle.QUBITS:
            best = oracle.best_count(qubits)
            chances = oracle.success_chances(qubits, 2 * best)
            for count, chance in enumerate(chances):
                closed = math.sin((2 * count + 1) * math.asin(1 / math.sqrt(2**qubits))) ** 2
                self.assertLess(abs(chance - closed), 1e-10)
                if count != best:
                    self.assertGreater(chances[best] - chance, 1e-6)

    def test_every_game_can_be_won_and_catches_each_careless_formula(self):
        deviation = math.sqrt(0.25 / oracle.MEASUREMENTS)  # 0.0025, the largest one that a rate can have
        self.assertGreaterEqual(oracle.TOLERANCE, 7.99 * deviation)
        kinds = Counter()
        for _ in range(2000):
            searches = oracle.draw_searches()
            self.assertEqual(len({one["qubits"] for one in searches}), oracle.SEARCHES)
            limits = [(one["qubits"], one["max_iterations"], oracle.best_count(one["qubits"])) for one in searches]
            longs = tuple(limit > best for _, limit, best in limits)
            kinds[longs] += 1
            # A program that calls the best count certain fails with 8 or 16 items.
            self.assertTrue(any(qubits in (3, 4) and limit > best for qubits, limit, best in limits))
            shorts = [(qubits, limit) for qubits, limit, best in limits if limit < best]
            far = [min(abs(rate - oracle.success_chances(qubits, limit)[limit]) for rate in oracle.careless_rates(qubits, limit).values())
                   for qubits, limit in shorts]
            self.assertGreaterEqual(max(far), oracle.TOLERANCE + 7.99 * deviation)
        # C(6,2) + C(6,3) + C(6,4) = 50 patterns of limits above and below the best count.
        self.assertEqual(len(kinds), 50)

    def test_the_measurement(self):
        self.assertEqual((oracle.measure(0), oracle.measure(1)), (0, oracle.MEASUREMENTS))
        for chance in (0.05, 0.5, 0.9453125):
            total = sum(oracle.measure(chance) for _ in range(20))
            self.assertLess(abs(total / (20 * oracle.MEASUREMENTS) - chance), 0.004)


if __name__ == "__main__":
    unittest.main()
