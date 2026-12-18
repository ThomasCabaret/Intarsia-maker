"""Board, owner domains, contacts and relative parity."""

from collections import deque
from dataclasses import dataclass
import json
from pathlib import Path


def bits(mask):
    while mask:
        bit = mask & -mask
        yield bit.bit_length() - 1
        mask ^= bit


def singleton(mask):
    return mask.bit_length() - 1 if mask and not mask & (mask - 1) else None


def column_name(column):
    label = ""
    column += 1
    while column:
        column, index = divmod(column - 1, 26)
        label = chr(65 + index) + label
    return label


@dataclass(frozen=True)
class Puzzle:
    name: str
    rows: tuple
    names: tuple
    coordinates: tuple
    anchors: tuple
    degrees: tuple
    neighbors: tuple
    sides: tuple

    @classmethod
    def load(cls, filename):
        with Path(filename).open(encoding="utf-8") as source:
            data = json.load(source)
        return cls.from_grid(data["grid"], name=data.get("name", Path(filename).stem))

    @classmethod
    def from_grid(cls, rows, *, name="Intarsia"):
        if not isinstance(rows, (list, tuple)) or not rows or any(not isinstance(row, str) for row in rows):
            raise ValueError("grid must be a nonempty array of space-separated row strings")
        rows = tuple(tuple(row.split()) for row in rows)
        if not rows[0] or any(len(row) != len(rows[0]) for row in rows):
            raise ValueError("grid rows must have the same nonzero width")

        names, coordinates, anchors, degrees = [], [], [], []
        lookup = {}
        for y, row in enumerate(rows):
            for x, token in enumerate(row):
                if token == "#":
                    continue
                cell = len(names)
                lookup[x, y] = cell
                names.append(f"{column_name(x)}{y + 1}")
                coordinates.append((x, y))
                if token != ".":
                    if not token.isascii() or not token.isdigit():
                        raise ValueError(f"invalid cell {names[-1]}: {token!r}")
                    anchors.append(cell)
                    degrees.append(int(token))
        if not anchors:
            raise ValueError("grid must have at least one clue")

        neighbors = tuple(tuple(
            lookup[point] for point in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            if point in lookup
        ) for x, y in coordinates)
        reached = {0}
        queue = deque(reached)
        while queue:
            for other in neighbors[queue.popleft()]:
                if other not in reached:
                    reached.add(other)
                    queue.append(other)
        if len(reached) != len(names):
            raise ValueError("the playable cells must be connected by sides")
        sides = tuple((a, b) for a, near in enumerate(neighbors) for b in near if a < b)
        return cls(name, rows, tuple(names), tuple(coordinates), tuple(anchors), tuple(degrees), neighbors, sides)

    @property
    def region_names(self):
        return tuple(self.names[anchor] for anchor in self.anchors)

    def validate(self, owners):
        """Independently verify a completed assignment and return its two colors."""
        count = len(self.anchors)
        if len(owners) != len(self.names) or any(r not in range(count) for r in owners):
            raise ValueError("a solution must assign every cell to a valid region")
        if any(owners[anchor] != r for r, anchor in enumerate(self.anchors)):
            raise ValueError("a solution moved a clue outside its own region")
        actual = [set() for _ in self.anchors]
        for a, b in self.sides:
            if owners[a] != owners[b]:
                actual[owners[a]].add(owners[b])
                actual[owners[b]].add(owners[a])
        colors = {0: 0}
        for r, anchor in enumerate(self.anchors):
            reached = {anchor}
            queue = deque(reached)
            while queue:
                for other in self.neighbors[queue.popleft()]:
                    if owners[other] == r and other not in reached:
                        reached.add(other)
                        queue.append(other)
            if len(reached) != owners.count(r):
                raise ValueError(f"region {self.names[anchor]} is disconnected")
            if len(actual[r]) != self.degrees[r]:
                raise ValueError(f"region {self.names[anchor]} has the wrong number of contacts")
        queue = deque(colors)
        while queue:
            r = queue.popleft()
            for other in actual[r]:
                if other not in colors:
                    colors[other] = colors[r] ^ 1
                    queue.append(other)
                elif colors[other] == colors[r]:
                    raise ValueError("the region graph cannot be two-coloured")
        return tuple(colors[r] for r in range(count))


class Contradiction(Exception):
    def __init__(self, rule, detail):
        self.rule = rule
        self.detail = detail
        super().__init__(detail)


class Parity:
    """Disjoint parity islands, with each link storing a relative XOR."""

    def __init__(self, size):
        self.parent = list(range(size))
        self.offset = [0] * size
        self.size = [1] * size

    def copy(self):
        other = Parity(0)
        other.parent = self.parent.copy()
        other.offset = self.offset.copy()
        other.size = self.size.copy()
        return other

    def find(self, node):
        parent = self.parent[node]
        if node != parent:
            root, delta = self.find(parent)
            self.offset[node] ^= delta
            self.parent[node] = root
        return self.parent[node], self.offset[node]

    def relation(self, a, b):
        root_a, offset_a = self.find(a)
        root_b, offset_b = self.find(b)
        return offset_a ^ offset_b if root_a == root_b else None

    def join(self, a, b, delta):
        root_a, offset_a = self.find(a)
        root_b, offset_b = self.find(b)
        if root_a == root_b:
            return False
        if self.size[root_a] < self.size[root_b]:
            root_a, root_b = root_b, root_a
        self.parent[root_b] = root_a
        self.offset[root_b] = offset_a ^ offset_b ^ delta
        self.size[root_a] += self.size[root_b]
        return True


class State:
    def __init__(self, puzzle):
        self.puzzle = puzzle
        self.region_names = puzzle.region_names
        self.nregions = len(puzzle.anchors)
        self.full = (1 << self.nregions) - 1
        self.variables = list(puzzle.names)
        self.domains = [self.full] * len(puzzle.names)
        self.possible = [self.full ^ (1 << r) for r in range(self.nregions)]
        self.required = [0] * self.nregions
        self.guards = {}
        for r, anchor in enumerate(puzzle.anchors):
            self.domains[anchor] = 1 << r
            if puzzle.degrees[r] == 1:
                self.guards[r] = len(self.variables)
                self.variables.append(f"guard({self.region_names[r]})")
                self.domains.append(self.possible[r])
        self.same = set()
        self.different = set()
        self.separations = set()
        self.reference = len(self.variables)
        self.parity = Parity(self.reference + 1)
        self.pivot = max(range(self.nregions), key=puzzle.degrees.__getitem__)
        self.parity.join(puzzle.anchors[self.pivot], self.reference, 0)
        self.balance_signature = None
        self.trace = []
        self.version = 0

    def fork(self):
        other = object.__new__(State)
        other.__dict__ = self.__dict__.copy()
        for name in ("domains", "possible", "required", "same", "different", "separations", "parity"):
            setattr(other, name, getattr(self, name).copy())
        other.trace = []
        return other

    def names(self, mask):
        return [self.region_names[r] for r in bits(mask)]

    def mark(self, rule, detail, **change):
        self.trace.append({"rule": rule, "detail": detail, **change})
        self.version += 1

    def restrict(self, var, allowed, rule, detail, **evidence):
        old = self.domains[var]
        new = old & allowed
        if old == new:
            return
        if not new:
            raise Contradiction(rule, f"{detail} No owner remains for {self.variables[var]}.")
        self.domains[var] = new
        self.mark(rule, detail, variable=self.variables[var], owners=self.names(new), removed=self.names(old ^ new), **evidence)

    def contact(self, a, b, present, rule, detail, **evidence):
        if a == b:
            if present:
                raise Contradiction(rule, f"{detail} A region cannot be its own neighbour.")
            return
        bit_a, bit_b = 1 << a, 1 << b
        if present:
            if not self.possible[a] & bit_b:
                raise Contradiction(rule, f"{detail} The required contact is forbidden.")
            if self.required[a] & bit_b:
                return
            self.required[a] |= bit_b
            self.required[b] |= bit_a
        else:
            if self.required[a] & bit_b:
                raise Contradiction(rule, f"{detail} The forbidden contact is required.")
            if not self.possible[a] & bit_b:
                return
            self.possible[a] ^= bit_b
            self.possible[b] ^= bit_a
        self.mark(rule, detail, contact=[self.region_names[a], self.region_names[b]], present=present, **evidence)

    def relate(self, a, b, same, rule, detail):
        group = self.same if same else self.different
        opposite = self.different if same else self.same
        pair = tuple(sorted((a, b)))
        if pair in opposite or (a == b and not same):
            raise Contradiction(rule, detail)
        if pair not in group and a != b:
            group.add(pair)
            self.mark(rule, detail, owners_related=[self.variables[a], self.variables[b]], same_owner=same)

    def join_parity(self, a, b, delta, rule, detail):
        current = self.parity.relation(a, b)
        if current is not None and current != delta:
            raise Contradiction(rule, f"{detail} The parity relations disagree.")
        if self.parity.join(a, b, delta):
            names = self.variables + ["reference colour"]
            self.mark(rule, detail, parity=[names[a], names[b]], xor=delta)
