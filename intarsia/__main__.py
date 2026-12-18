"""Command line for the bundled boards or a puzzle JSON file."""

import argparse
import json
from pathlib import Path
import sys

from .model import Puzzle, singleton
from .solver import solve


BUILTINS = ("example", "bodyguards", "secret", "enceintes")


def report(result):
    s = result.state
    p = s.puzzle
    domains = {name: s.names(s.domains[cell]) for cell, name in enumerate(p.names)}
    islands = {}
    for cell in (s.reference, *range(len(s.variables))):
        root, offset = s.parity.find(cell)
        origin, classes = islands.setdefault(root, (offset, [[], []]))
        name = "reference colour" if cell == s.reference else s.variables[cell]
        classes[origin ^ offset].append(name)
    data = {
        "puzzle": p.name,
        "grid": [" ".join(row) for row in p.rows],
        "status": result.status,
        "reason": result.reason,
        "probes": result.probes,
        "depth_used": result.depth_used,
        "fixed_cells": sum(len(options) == 1 for options in domains.values()),
        "cell_count": len(p.names),
        "domains": domains,
        "guards": {s.region_names[r]: s.names(s.domains[v]) for r, v in s.guards.items()},
        "contacts": {
            name: {"required": s.names(s.required[r]), "possible": s.names(s.possible[r])}
            for r, name in enumerate(s.region_names)
        },
        "same_owner": [[s.variables[a], s.variables[b]] for a, b in sorted(s.same)],
        "different_owner": [[s.variables[a], s.variables[b]] for a, b in sorted(s.different)],
        "reference_region": s.region_names[s.pivot],
        "parity_islands": [classes for _, classes in islands.values()],
        "separations": [
            {"around": s.region_names[r], "separated": [s.variables[a], s.variables[b]]}
            for r, a, b in sorted(s.separations)
        ],
        "trace": s.trace,
    }
    if result.owners is not None:
        colors = p.validate(result.owners)
        data["owners"] = dict(zip(p.names, (s.region_names[r] for r in result.owners)))
        data["colors"] = dict(zip(s.region_names, (color ^ colors[s.pivot] for color in colors)))
    return data


def print_board(result):
    s = result.state
    lookup = dict(zip(s.puzzle.coordinates, s.domains))
    width = max(map(len, s.region_names))
    for y, row in enumerate(s.puzzle.rows):
        labels = []
        for x, token in enumerate(row):
            if token == "#":
                labels.append("#")
                continue
            region = singleton(lookup[x, y])
            labels.append(s.region_names[region] if region is not None else ".")
        print(" ".join(label.rjust(width) for label in labels))


def main(argv=None):
    parser = argparse.ArgumentParser(description="Solve Intarsia with direct deduction and bounded assumptions.")
    parser.add_argument("puzzle", help=f"{', '.join(BUILTINS)}, or a puzzle JSON file")
    parser.add_argument("--depth", type=int, default=1, help="maximum nested assumptions (default: 1; 0 means direct deductions only)")
    parser.add_argument("--max-probes", type=int, default=64, help="total assumption attempts per run (default: 64)")
    parser.add_argument("--no-balance", action="store_true", help="disable the optional arithmetic colour-balance rule")
    parser.add_argument("--trace", type=Path, help="write the step trace and final annotation state to JSON")
    args = parser.parse_args(argv)
    if args.depth < 0 or args.max_probes < 0:
        parser.error("search limits must be nonnegative")
    filename = Path(__file__).with_name("puzzles") / f"{args.puzzle}.json" if args.puzzle in BUILTINS else Path(args.puzzle)
    try:
        puzzle = Puzzle.load(filename)
        result = solve(puzzle, max_depth=args.depth, max_probes=args.max_probes, use_balance=not args.no_balance)
        data = report(result)
        if args.trace:
            args.trace.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    except (OSError, KeyError, TypeError, ValueError) as error:
        parser.exit(2, f"intarsia: {error}\n")
    print(f"{puzzle.name}: {result.status} ({data['fixed_cells']}/{data['cell_count']} cells fixed, "
          f"{result.probes} probes, depth {result.depth_used})")
    if result.reason:
        print(result.reason)
    print_board(result)
    return 0 if result.status == "solved" else 1


if __name__ == "__main__":
    sys.exit(main())
