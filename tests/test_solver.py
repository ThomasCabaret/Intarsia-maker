import unittest
from itertools import groupby
from pathlib import Path

from intarsia import Puzzle, solve


PUZZLES = Path(__file__).resolve().parents[1] / "intarsia" / "puzzles"


class SolverTests(unittest.TestCase):
    def test_bundled_solutions_match_walkthrough_codes(self):
        codes = {"example": "231", "bodyguards": "11122421311", "secret": "112231112113121"}
        for name, code in codes.items():
            with self.subTest(puzzle=name):
                puzzle = Puzzle.load(PUZZLES / f"{name}.json")
                result = solve(puzzle)
                self.assertEqual(result.status, "solved")
                self.assertLessEqual(result.depth_used, 1)
                self.assertLessEqual(result.probes, 64)
                row = [owner for (_, y), owner in zip(puzzle.coordinates, result.owners) if y == 4]
                self.assertEqual("".join(str(sum(1 for _ in run)) for _, run in groupby(row)), code)
                puzzle.validate(result.owners)

    def test_direct_mode_and_zero_probe_budget_disable_assumptions(self):
        for name in ("example", "bodyguards", "secret"):
            with self.subTest(puzzle=name):
                puzzle = Puzzle.load(PUZZLES / f"{name}.json")
                direct = solve(puzzle, max_depth=0)
                if name == "example":
                    self.assertEqual(direct.status, "solved")
                else:
                    self.assertIn(direct.status, {"solved", "stalled"})
                self.assertEqual((direct.probes, direct.depth_used), (0, 0))
                self.assertFalse(any(step["rule"] in {"assumption", "refutation"} for step in direct.state.trace))
                self.assertEqual(solve(puzzle, max_probes=0).state.trace, direct.state.trace)

    def test_completed_trial_keeps_its_assumption_in_the_trace(self):
        puzzle = Puzzle.from_grid(["1 . 1"])
        self.assertEqual(solve(puzzle, max_depth=0).status, "stalled")
        result = solve(puzzle, max_depth=1, max_probes=1)
        self.assertEqual(result.status, "solved")
        assumptions = [step for step in result.state.trace if step["rule"] == "assumption"]
        self.assertEqual([step["depth"] for step in assumptions], [1])

    def test_optional_balance_and_global_two_colour_validation(self):
        puzzle = Puzzle.from_grid(["2 2", "# 2"])
        with self.assertRaisesRegex(ValueError, "two-coloured"):
            Puzzle.from_grid(["2 2", ". 2"]).validate((0, 1, 0, 2))
        self.assertEqual(solve(puzzle, max_depth=0, use_balance=False).status, "contradiction")
        simple = Puzzle.from_grid(["1 1"])
        self.assertEqual(solve(simple, max_depth=0, use_balance=False).status, "solved")


if __name__ == "__main__":
    unittest.main()
