import math


def predict(scenario) -> list[tuple[int, float]]:
    answers = []
    for search in scenario.info()["searches"]:
        # The state starts at a small angle, and each iteration turns it by twice that angle.
        angle = math.asin(1 / math.sqrt(search["items"]))

        def chance(iterations):
            # The amplitude of the target is the sine of the angle. The chance is its square.
            return math.sin((2 * iterations + 1) * angle) ** 2

        # Too many iterations turn the state past the target. So compare all the allowed counts.
        allowed = range(search["max_iterations"] + 1)
        best = max(allowed, key=chance)
        answers.append((best, chance(best)))
    return answers
