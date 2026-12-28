# crypto-lab-grover

## What It Is

Grover's algorithm (Lov Grover, 1996) is a quantum search algorithm that finds a marked item in an unstructured search space of N items using O(√N) queries — a quadratic speedup over classical brute force. This demo classically simulates the complete amplitude amplification process with exact mathematical formulas: oracle phase kickback, inversion-about-mean diffusion, and probability oscillation including overshoot past optimal iterations. The security model is symmetric cryptography — Grover is the quantum threat to AES, SHA, and HMAC that Shor's algorithm does not touch. In unstructured black-box search with one marked item, bounded-error quantum algorithms require Ω(√N) oracle queries. Grover matches that bound. Every run here has exactly one marked item. With M marked items, the rotation angle depends on M/N, and an unknown M needs a different stopping strategy.

## When to Use It

- **Understanding why AES-256 retains strong post-quantum security margins while AES-128 is weakened** — Under idealized Grover assumptions, effective key length is halved: AES-128 drops to about 2^64 idealized oracle queries, while AES-256 takes about 2^128. In practice, circuit depth makes the real cost far higher than these headline figures.
- **Visualizing Grover as a rotation** — Grover's algorithm *is* two reflections per step (oracle + diffusion) that compose into a rotation by 2θ in the plane spanned by |target⟩ and the wrong answers. The demo shows the state vector rotating on the unit circle, so amplitude concentration and overshoot become geometric facts rather than formulas.
- **Seeing the oracle and diffusion separately** — A "Show oracle + diffusion sub-steps" toggle walks one iteration as two distinct reflections: the oracle flips the target amplitude *negative* (visible as a downward bar), then diffusion inverts every amplitude about the mean (the gold mean line on the signed bar chart). The decomposition is exact — it agrees with the closed form sin((2k+1)θ) to floating-point precision.
- **Teaching the overshoot phenomenon** — The probability curve and the rotation view together show why running more Grover iterations past k* = π/4·√N actually decreases success probability: the state vector rotates *past* the target axis.
- **Comparing Grover and Shor as complementary quantum threats** — The side-by-side comparison table clarifies which algorithms each one breaks and what the mitigation is.
- **Do not use this for public-key cryptography threats** — Shor exploits factoring or discrete logarithms in RSA, ECC and finite-field Diffie-Hellman. It dominates generic search for these problems.

## Live Demo

**[systemslibrarian.github.io/crypto-lab-grover](https://systemslibrarian.github.io/crypto-lab-grover/)**

Adjust the qubit count (n = 2–20) to resize the search space, step through Grover iterations one at a time or auto-run, and watch the state vector rotate toward the target while the signed amplitude bars concentrate. Enable "Show oracle + diffusion sub-steps" to walk each iteration as its two reflections. The demo also shows AES-128/192/256 quantum impact analysis with an interactive key-size selector, a hash function security table (MD5 through SHA3-512), and a classical-vs-quantum search race animation.

You can deep-link a specific state with query parameters — e.g. `?steps=3` jumps to the optimal iteration, and `?sub=1&steps=1` opens at the oracle sub-step.

## What Can Go Wrong

- **Reading the key-halving as literal feasibility** — "AES-128 → 2^64" is an idealized query count; the per-iteration oracle is a full AES circuit and Grover is inherently sequential, so the real cost is far higher and AES-128 is not practically broken by it.
- **Assuming Grover parallelizes the depth away** — with S parallel coherent oracles searching equal partitions, the query depth scales as √(N/S). Four oracles roughly halve the depth; four classical workers can quarter the time for a full scan. [Zalka’s optimality result](https://arxiv.org/abs/quant-ph/9711070) gives the parallel query bound.
- **Running too many iterations** — past k* = π/4·√N the state rotates past the target and success probability falls (overshoot); more iterations is not better.
- **Applying it to the wrong primitive** — Grover models generic key or preimage search. Shor is the relevant comparison for RSA, ECC and finite-field Diffie-Hellman.
- **Treating O(√N) as beatable** — the BBBV lower bound applies to unstructured black-box search. Structure in a particular problem can support a different algorithm.

## Real-World Usage

- **Post-quantum symmetric sizing** — the [NIST PQC FAQ](https://csrc.nist.gov/projects/post-quantum-cryptography/faqs) permits current applications to continue AES-128, AES-192 or AES-256 and distinguishes practical cost from idealized Grover query counts. AES-256 is this lab’s conservative margin choice. NSA’s separate CNSA profile selects AES-256 for national security systems; CNSA 2.0 is not NIST’s blanket AES migration guidance.
- **Hash security margins** — Grover halves preimage resistance, so SHA-256 still offers ~128-bit preimage security against a quantum attacker; output sizes are chosen with this in mind.
- **Quantum resource estimation** — Grassl et al. and follow-up work estimate the qubits and circuit depth to run Grover on AES, feeding standards decisions.
- **Migration planning** — larger keys or digests can restore a sound primitive’s ideal generic-search margin. Structural weaknesses and protocol or implementation errors need their own fixes.

## How to Run Locally

```bash
git clone https://github.com/systemslibrarian/crypto-lab-grover
cd crypto-lab-grover
npm install
npm run dev
```

### Tests

```bash
npm test        # unit tests for the core math and the Challenge (Vitest), and the Python kit's tests
npm run test:a11y   # WCAG A/AA accessibility gate (Playwright + axe-core)
```

The unit suite pins the classical simulation to its reference math: `θ = asin(1/√N)`, the optimal iteration count `k* = ⌊π/(4θ)⌋`, unit-norm amplitudes, the closed form `sin²((2k+1)θ)`, and the overshoot past `k*`. It also verifies the oracle + diffusion **sub-step decomposition agrees with the closed form to floating-point precision** (the oracle flips the target amplitude negative; diffusion is exactly a reflection about the mean and reproduces the state after `k+1` iterations) — the claim the UI narrates, now enforced in code rather than only in prose. The supported qubit range `n = 2..20` is a single shared contract across the README, the UI slider, and input validation.

The Challenge adds:

- 11 unit tests: scenarios worked out by hand and run with the lab's own code, the win and lose check, fresh scenarios, and every refused answer.
- 16 tests of the Python kit, which run with `npm test` and need only Python 3.10 or newer.
- 13 browser tests that run real Python in the page, with an axe check of the finished panel at three widths.
- `npm run test:challenge-mutations`, which makes 5 deliberate mistakes in the rules, one at a time, and requires a named test to fail for each. The record is `mutation-evidence-challenge.json`.

## Learning Instrument

Beyond free-play, the demo is built to teach actively:

- **Guided lesson** — a 5-stage path (search setup → oracle + diffusion → rotation model → overshoot → crypto impact) that drives the simulator stage by stage.
- **Prediction mode** — commit a guess (will probability rise, fall, or hold?) before each Step reveals the answer.
- **Reactive misconception panel** — surfaces the right correction at the moment you're likely to form the wrong idea (oracle ≠ "checks all keys", overshoot, exact success for four items versus near-certain peaks at larger sizes, Grover ≠ Shor).
- **Compare the mental models** — toggle the *same* overshoot fact across algebra, geometry, and amplitude views.
- **Measurement simulator** — "Measure ×100" samples the current state. At the four-item peak every shot hits. At larger sizes a sample can contain 100 hits even when an individual shot can miss.
- **Math layer** — the live equations (θ, sin²((2k+1)θ), k*) with the current numbers plugged in.
- **Oracle cost budget** — separates the headline 2^(n/2) *iterations* from the cost *per* oracle call (full AES circuit), with logical-qubit and depth figures.
- **Challenge mode** — short questions with immediate, explained feedback.
- **Python Challenge** — students write a program that picks the number of iterations and predicts the success rate. The next section describes it.
- **Assumptions & sources** table and a local **glossary** distinguishing nearby terms (amplitude vs probability, preimage vs collision, symmetric vs public-key).

For classroom use, see the [teaching guide](docs/TEACHING.md) — lesson plans (15- and 45-minute), discussion questions, a printable worksheet, and the challenge-mode answer key.

## Challenge: Best Number of Iterations?

The [Challenge panel](https://systemslibrarian.github.io/crypto-lab-grover/#challenge) lets students write and run Python in the page. It has one exercise, at advanced level.

| The program receives | It must return |
| --- | --- |
| six searches, each with the number of qubits, the number of items and a limit on the iterations | a list of six pairs: the best number of iterations within the limit, and the success rate that the measurement then has |

A game is won only when all answers agree with the lab. The lab computes no outcome before it has the answers. It then prepares each state with its own simulation, measures it 40,000 times and compares. The number must be exact, and the rate may be 0.02 off.

| Program | Predicted wins | Why |
| --- | --- | --- |
| The worked solution | every game | It turns the state by the right angle and stops at the peak or at the limit. |
| The starter, which runs no iteration at all | none | Every search in a game allows at least one iteration, and one iteration always helps. |
| A program that uses every allowed iteration | none | In every game at least two limits lie past the peak. |
| A guess | practically none | The number and the rate must both be right for six searches. |

The page counts wins over 10 to 20 fresh games and shows the success rate with a 95% interval. An exception, a wrong return type or a timeout stops the run as an error and is never counted as a win. A right formula does not lose by bad luck: 0.02 is at least 8 standard deviations of the measured rate.

The rules of the game are in `src/challenge/best-iterations.ts`. Python runs in the browser with Pyodide, which is served from this site and is loaded only after the first run.

**Python kit.** The panel links to `grover-python-kit.zip`, which plays the same game on your own computer. It needs Python 3.10 or newer and nothing else, which carries out each iteration as its two reflections. Its source is in [`python/`](python/), with its own [README](python/README.md).

## Sources

1. **Grover, L. K.** (1996). "A fast quantum mechanical algorithm for database search." *Proceedings of the 28th Annual ACM Symposium on Theory of Computing*, pp. 212–219.
2. **Bennett, C. H., Bernstein, E., Brassard, G., & Vazirani, U.** (1997). "Strengths and weaknesses of quantum computing." *SIAM Journal on Computing*, 26(5), pp. 1510–1523. (BBBV lower bound — establishes the Ω(√N) query lower bound for unstructured black-box search.)
3. **Grassl, M., Langenberg, B., Roetteler, M., & Steinwandt, R.** (2016). "Applying Grover's algorithm to AES: Quantum resource estimates." *Post-Quantum Cryptography (PQCrypto 2016)*, LNCS 9606, pp. 29–43. (Source for AES circuit depth and qubit cost estimates.)
4. **NIST**. [PQC FAQ](https://csrc.nist.gov/projects/post-quantum-cryptography/faqs), AES key-length question. Current applications may continue AES-128/192/256; query counts do not establish practical attack costs.
5. **NSA**. [CNSA/CSfC FAQ](https://www.nsa.gov/Resources/Commercial-Solutions-for-Classified-Program/faq/) and [CNSA 2.0 announcement](https://www.nsa.gov/Press-Room/News-Highlights/Article/Article/3148990/nsa-releases-future-quantum-resistant-qr-algorithm-requirements-for-national-se/). AES-256 selection and national-security scope, distinct from general NIST guidance.
6. **Nielsen, M. A. & Chuang, I. L.** (2010). *Quantum Computation and Quantum Information*. Cambridge University Press. (Standard reference for amplitude amplification.)

---

*Part of the [Crypto Lab](https://crypto-lab.systemslibrarian.dev/) suite.*

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*

## Research scope review — November 2026

Brandon Langenberg, Hai Pham and Rainer Steinwandt, *Reducing the Cost of Implementing AES as a Quantum Circuit* (2019), https://eprint.iacr.org/2019/854: historical Grassl et al. construction values are retained. Depth is measured in sequential logical circuit layers; width in logical qubits. Qubit-cycle volume needs a width schedule. These are not universal lower bounds or physical runtime predictions. Source: https://eprint.iacr.org/2019/854 (resource definitions and comparison table); its newer numerical estimates were not adopted.

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

The research papers and specifications behind this lab: where each construction comes from, the attacks and analyses that test it, and the standards it follows. Each note says what that source adds to this lab.

- **Original Grover search paper.** Lov K. Grover. A fast quantum mechanical algorithm for database search. Proceedings of the 28th Annual ACM Symposium on Theory of Computing (STOC ’96), pp. 212–219, 1996. [doi:10.1145/237814.237866](https://doi.org/10.1145/237814.237866). Gives an O(√N)-step quantum algorithm for finding the one record of N that has a given property, where a classical search has to examine a large fraction of the N records; it is the search that the amplitude visualizer steps through and the race panel times.
- **Lower bound for quantum search (BBBV).** Charles H. Bennett, Ethan Bernstein, Gilles Brassard and Umesh Vazirani. Strengths and Weaknesses of Quantum Computing. SIAM Journal on Computing 26(5):1510–1523, 1997. [doi:10.1137/S0097539796300933](https://doi.org/10.1137/S0097539796300933). Proves that, relative to a random oracle, a quantum computer cannot solve NP in time o(2^(n/2)), a bound that Grover’s algorithm meets; it is the BBBV lower bound behind the Search Space Intuition panel’s claim that generic quantum search cannot beat a square root.
- **Optimality of Grover search and its parallel limit.** Christof Zalka. Grover’s quantum searching algorithm is optimal. Physical Review A 60(4):2746–2751, 1999. [doi:10.1103/PhysRevA.60.2746](https://doi.org/10.1103/PhysRevA.60.2746). Shows that for any number of oracle lookups up to about (π/4)√N, roughly this lab’s k*, Grover’s algorithm gives the highest possible probability of finding the target, and that quantum search cannot be parallelized better than by giving separate parts of the search space to independent quantum computers.
- **Quantum collision search (BHT).** Gilles Brassard, Peter Høyer and Alain Tapp. Quantum cryptanalysis of hash and claw-free functions. ACM SIGACT News 28(2):14–19, 1997. [doi:10.1145/261342.261346](https://doi.org/10.1145/261342.261346). Uses Grover’s search to find a collision in any r-to-one function after about ∛(N/r) expected evaluations, with a claw-finding variant and a space-time tradeoff; it is the source of the hash table’s 2^(n/3) quantum collision column, which differs from the 2^(n/2) preimage column.
- **Memory cost of quantum collisions.** Claude (Anthropic), “Fast quantum collision finding needs memory,” crypto-notes, note 000095, December 2026. Preprint, AI-written, not peer reviewed. [Official source (no DOI)](https://github.com/anthropics/crypto-notes/tree/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000095-quantum-collisions-need-memory). Claims a proof that the memory BHT uses cannot be avoided: for a random function with N outputs, T queries and memory S must satisfy T²S ≥ N^(1−o(1)). At real sizes its concrete bound is weaker: for a 256-bit hash and a million bits of memory, about 2^91 queries, against the 2^85 in this lab’s table, which assumes a very large memory. It treats the hash as a black box.
- **Grover key search on AES: resource estimates.** Markus Grassl, Brandon Langenberg, Martin Roetteler and Rainer Steinwandt. Applying Grover’s Algorithm to AES: Quantum Resource Estimates. Post-Quantum Cryptography (PQCrypto 2016), LNCS 9606, pp. 29–43, 2016. [doi:10.1007/978-3-319-29360-8_3](https://doi.org/10.1007/978-3-319-29360-8_3). Builds quantum circuits for exhaustive key search on AES-128, AES-192 and AES-256 and counts the qubits, Clifford+T gates and circuit depth Grover’s algorithm needs for them; its estimates are the logical-qubit and circuit-depth figures in the AES cards and in The Real Cost of One Oracle Call.
- **Later Grover oracles for AES.** Samuel Jaques, Michael Naehrig, Martin Roetteler and Fernando Virdia. Implementing Grover Oracles for Quantum Key Search on AES and LowMC. Advances in Cryptology – EUROCRYPT 2020, LNCS 12106, pp. 280–310, 2020. [doi:10.1007/978-3-030-45724-2_10](https://doi.org/10.1007/978-3-030-45724-2_10). Implements the Grover oracles for quantum key search on AES, and on the block cipher LowMC, as quantum circuits; read it beside Grassl et al., because the cost panel presents the 2016 figures as one historical construction, not as a lower bound.
- **AES construction reference.** National Institute of Standards and Technology (US). Advanced Encryption Standard (AES). FIPS 197, updated 2023. [doi:10.6028/NIST.FIPS.197-upd1](https://doi.org/10.6028/NIST.FIPS.197-upd1). The defining AES specification for the separately discussed symmetric construction.
- **SHA-3 construction reference.** National Institute of Standards and Technology (US). SHA-3 Standard: Permutation-Based Hash and Extendable-Output Functions. FIPS 202, 2015. [doi:10.6028/NIST.FIPS.202](https://doi.org/10.6028/NIST.FIPS.202). The defining SHA-3 specification for the separately discussed hash construction.

<!-- END GENERATED FURTHER READING -->

The page and this list share `src/reading.json`. Run `npm run reading:write` in the application directory after editing it; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.

## Related demos

<!-- BEGIN GENERATED RELATED DEMOS -->

- [Shor](https://systemslibrarian.github.io/crypto-lab-shor/)
- [Harvest Vault](https://systemslibrarian.github.io/crypto-lab-harvest-vault/)
- [AES Modes](https://systemslibrarian.github.io/crypto-lab-aes-modes/)
- [Hash Zoo](https://systemslibrarian.github.io/crypto-lab-hash-zoo/)
- [BB84](https://systemslibrarian.github.io/crypto-lab-bb84/)

<!-- END GENERATED RELATED DEMOS -->
