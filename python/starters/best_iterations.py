def predict(scenario) -> list[tuple[int, float]]:
    answers = []
    for number, search in enumerate(scenario.info()["searches"], 1):
        items = search["items"]           # how many items are searched; one of them is the target
        limit = search["max_iterations"]  # you may run at most this many iterations
        print("search", number, "-", items, "items - at most", limit, "iterations")
        # TODO: how many iterations are best, and how often does a measurement then find the target?
        # For now this runs no iteration at all, so every item is measured equally often.
        answers.append((0, 1 / items))

    return answers  # one pair for each search, in the same order: (iterations, success rate)
