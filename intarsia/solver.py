"""Run direct deductions, then bounded local assumptions at a fixed point."""

from dataclasses import dataclass

from .model import Contradiction, State, bits, singleton
from .rules import fixed_fragments, initial_rules, propagate


@dataclass(frozen=True)
class Hypothesis:
    kind: str
    a: int
    b: int
    positive: bool = True

    def label(self, state, positive):
        if self.kind == "owner":
            verb = "belongs to" if positive else "does not belong to"
            return f"{state.variables[self.a]} {verb} {state.region_names[self.b]}"
        verb = "touches" if positive else "does not touch"
        return f"{state.region_names[self.a]} {verb} {state.region_names[self.b]}"

    def apply(self, state, positive, rule, detail, **evidence):
        if self.kind == "owner":
            mask = 1 << self.b
            state.restrict(self.a, mask if positive else ~mask, rule, detail, **evidence)
        else:
            state.contact(self.a, self.b, positive, rule, detail, **evidence)


@dataclass
class Result:
    status: str
    state: State
    probes: int = 0
    depth_used: int = 0
    reason: str = ""

    @property
    def owners(self):
        if self.status == "solved":
            return tuple(singleton(mask) for mask in self.state.domains[:len(self.state.puzzle.names)])
        return None


@dataclass
class Budget:
    remaining: int
    used: int = 0
    deepest: int = 0


def useful_exits(state, region, fragments):
    """Count only exits into a corridor that can reach another fixed fragment."""
    puzzle = state.puzzle
    bit = 1 << region
    fixed = {cell: i for i, fragment in enumerate(fragments) for cell in fragment}
    pending = {a for a in range(len(puzzle.names)) if state.domains[a] & bit and a not in fixed}
    exits = [set() for _ in fragments]
    while pending:
        first = min(pending)
        pending.remove(first)
        corridor = [first]
        joins = {}
        for a in corridor:
            for b in puzzle.neighbors[a]:
                if b in fixed:
                    joins.setdefault(fixed[b], set()).add(a)
                elif b in pending:
                    pending.remove(b)
                    corridor.append(b)
        if len(joins) > 1:
            for fragment, cells in joins.items():
                exits[fragment].update(cells)
    return exits


def hypotheses(state):
    puzzle = state.puzzle
    ranked = []
    gates = {}
    for r in range(state.nregions):
        fragments = list(fixed_fragments(state, r))
        if len(fragments) < 2:
            continue
        for exits in useful_exits(state, r, fragments):
            if len(exits) in (2, 3):
                for a in exits:
                    key = a, r
                    gates[key] = min(gates.get(key, 4), len(exits))
    guard_cells = {var: puzzle.anchors[r] for r, var in state.guards.items()}
    for cell, mask in enumerate(state.domains):
        length = mask.bit_count()
        if length == 1:
            continue
        nearby = sum(singleton(state.domains[n]) is not None for n in puzzle.neighbors[cell]) if cell < len(puzzle.names) else 5
        for r in bits(mask):
            anchor = puzzle.anchors[r]
            if cell in guard_cells:
                x, y = puzzle.coordinates[guard_cells[cell]]
                rx, ry = puzzle.coordinates[anchor]
                priority = 0, min(length, 3), -nearby, len(puzzle.neighbors[anchor]), abs(x-rx) + abs(y-ry), cell, r
                ranked.append((priority, Hypothesis("owner", cell, r, length == 2)))
                if length > 2:
                    ranked.append(((2, length, -nearby, 0, 0, cell, r), Hypothesis("owner", cell, r)))
            else:
                gate = gates.get((cell, r))
                ranked.append(((1 if gate else 2, gate or length, -nearby, length, 0, cell, r), Hypothesis("owner", cell, r)))
    for r in range(state.nregions):
        for other in bits(state.possible[r] & ~state.required[r] & ~((1 << (r + 1)) - 1)):
            slack = min(state.possible[x].bit_count() - puzzle.degrees[x] for x in (r, other))
            known = max(state.required[x].bit_count() for x in (r, other))
            ranked.append(((2, 2 + slack, -known, 0, 1, r, other), Hypothesis("contact", r, other)))
    ranked.sort(key=lambda entry: entry[0])
    return (hypothesis for _, hypothesis in ranked)


def finished(state):
    owners = tuple(singleton(mask) for mask in state.domains[:len(state.puzzle.names)])
    if None in owners:
        return False
    try:
        state.puzzle.validate(owners)
    except ValueError as error:
        raise Contradiction("solution_check", str(error)) from error
    return True


def search(state, depth, budget, use_balance, level=0):
    while True:
        propagate(state, use_balance=use_balance)
        if finished(state):
            return state, True
        if not depth or not budget.remaining:
            return state, False

        for hypothesis in hypotheses(state):
            if not budget.remaining:
                return state, False
            branch = state.fork()
            budget.remaining -= 1
            budget.used += 1
            budget.deepest = max(budget.deepest, level + 1)
            text = hypothesis.label(state, hypothesis.positive)
            try:
                hypothesis.apply(branch, hypothesis.positive, "assumption", f"Suppose {text}.", depth=level + 1)
                branch, solved = search(branch, depth - 1, budget, use_balance, level + 1)
            except Contradiction as error:
                state.mark("refutation", f"{text} leads to a contradiction. Keep its negation.",
                           assumption=text, depth=level + 1,
                           contradiction={"rule": error.rule, "detail": error.detail},
                           trial=branch.trace)
                hypothesis.apply(state, not hypothesis.positive, "refutation_result", f"{hypothesis.label(state, not hypothesis.positive)}.")
                break
            if solved:
                branch.trace = state.trace + branch.trace
                return branch, True
        else:
            return state, False


def solve(puzzle, *, max_depth=1, max_probes=64, use_balance=True):
    """Solve or return the strongest partial state found within the limits.

    Each recursive call consumes one unit of nesting. A refuted assumption
    closes its branch and restarts direct deductions at the parent depth.
    """
    if max_depth < 0 or max_probes < 0:
        raise ValueError("search limits must be nonnegative")
    state = State(puzzle)
    budget = Budget(max_probes)
    try:
        initial_rules(state)
        state, solved = search(state, max_depth, budget, use_balance)
    except Contradiction as error:
        return Result("contradiction", state, budget.used, budget.deepest, error.detail)
    if solved:
        return Result("solved", state, budget.used, budget.deepest)
    if not max_depth:
        reason = "Direct deductions reached a fixed point."
    elif not budget.remaining:
        reason = "The assumption probe budget was exhausted."
    else:
        reason = "No further deduction was found at this nesting limit."
    return Result("stalled", state, budget.used, budget.deepest, reason)
