"""Draw connected territories first, then audit their sample on a square grid."""

from collections import defaultdict
import json
from math import dist
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from intarsia import Puzzle, solve


OUTLINE = box(0, 0, 120, 100)
WIDTH, HEIGHT = 17, 14
ANCHORS = {'A': 'G5', 'B': 'F5', 'C': 'D5', 'D': 'E6', 'E': 'D6', 'F': 'H5',
           'G': 'H2', 'H': 'I3', 'I': 'I2', 'K': 'O6', 'L': 'L9', 'M': 'M8', 'N': 'M9', 'O': 'P6'}

WEST = [(8, 24), (18, 19), (27, 24), (36, 24), (43, 32), (41, 43), (34, 50),
        (36, 59), (31, 69), (24, 76), (12, 73), (8, 64), (12, 51), (7, 39)]
NORTH = [(27, 0), (99, 0), (98, 11), (90, 22), (79, 24), (75, 35), (66, 44),
         (56, 42), (50, 34), (51, 24), (36, 18), (30, 11)]
EAST = [(120, 25), (107, 24), (101, 31), (99, 42), (89, 46), (81, 46),
        (72, 54), (58, 55), (48, 62), (49, 74), (60, 83), (73, 81),
        (83, 89), (96, 93), (108, 89), (120, 88)]

NORTH_CAP = [(42, -4), (90, -4), (88, 8), (82, 13), (73, 18), (65, 16),
             (59, 12), (50, 12), (45, 7)]
NORTH_CORE = [(54, 6), (64, 5), (72, 9), (80, 14), (76, 24), (72, 29),
              (64, 35), (57, 30), (57, 22), (52, 16)]

EAST_LOBES = (
    [(56, 62), (69, 59), (82, 61), (90, 57), (98, 62), (94, 70), (82, 72),
     (75, 77), (63, 76), (57, 72)],
    [(81, 58), (91, 51), (103, 55), (110, 63), (110, 74), (105, 80), (91, 82),
     (81, 76), (83, 69)],
)
EAST_EYE = [(106, 36), (110, 34), (114, 37), (114, 42), (110, 45), (105, 43), (104, 39)]
WEST_LOBES = (
    [(15, 30), (25, 28), (32, 32), (33, 39), (27, 47), (28, 54), (21, 57),
     (15, 51), (18, 43), (14, 37)],
    [(21, 40), (30, 43), (31, 52), (28, 64), (23, 68), (16, 63), (15, 54)],
)
ROUTES = {
    'A': [
        [(45, 55), (46, 44), (47, 32), (43, 22), (28, 19), (20, 13), (9, 14), (4, 24),
         (3, 47), (5, 69), (12, 81), (26, 88), (36, 78), (42, 64), (45, 55)],
        [(45, 55), (55, 49), (67, 49), (75, 43), (83, 36), (96, 26), (106, 17), (115, 12)],
        [(45, 55), (43, 69), (44, 81), (56, 88), (74, 90), (89, 96), (108, 95), (117, 94)],
    ],
    'F': [[(50, 14), (54, 20), (55, 29), (58, 37), (65, 39), (72, 32), (77, 24), (81, 19), (88, 14)]],
    'B': [[(12, 28), (22, 24), (32, 28), (37, 36), (36, 45), (33, 50), (34, 54), (33, 62),
           (26, 71), (15, 68), (12, 61), (12, 54), (15, 43), (11, 34), (12, 28)]],
    'K': [
        [(52, 68), (54, 61), (67, 57), (76, 57), (81, 51), (90, 48), (99, 49), (109, 54),
         (115, 63), (114, 76), (106, 85), (94, 87), (82, 84), (76, 79), (66, 79), (57, 76), (52, 68)],
        [(103, 34), (108, 28), (115, 30), (117, 38), (116, 46), (109, 49), (102, 46), (101, 40), (103, 34)],
        [(90, 48), (95, 48), (102, 46)],
    ],
}


def rounded(points):
    outline = []
    for i, current in enumerate(points):
        before, after = points[i - 1], points[(i + 1) % len(points)]
        ends = []
        for neighbour in (before, after):
            ratio = min(0.30, 2 / dist(current, neighbour))
            ends.append(tuple(a + (b - a) * ratio for a, b in zip(current, neighbour)))
        for step in range(7):
            t = step / 6
            outline.append(tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c
                                 for a, b, c in zip(ends[0], current, ends[1])))
    return Polygon(outline)


def lenses(pocket, loops, names):
    left, right = (rounded(points) for points in loops)
    shell, lobe, other, core = names
    return {
        shell: pocket.difference(left.union(right)),
        lobe: left.difference(right),
        other: right.difference(left),
        core: left.intersection(right),
    }


def geometry():
    west, north, east = (rounded(points) for points in (WEST, NORTH, EAST))
    belt = OUTLINE.difference(unary_union([west, north, east]))
    cap, core = rounded(NORTH_CAP).intersection(north), rounded(NORTH_CORE)
    east_regions = lenses(east, EAST_LOBES, 'KLMN')
    east_regions['O'] = rounded(EAST_EYE)
    east_regions['K'] = east_regions['K'].difference(east_regions['O'])
    return [
        {'A': belt, 'B': west, 'F': north, 'K': east},
        {'A': belt, 'B': west, 'F': north.difference(cap.union(core)), 'G': cap.difference(core),
         'H': core.difference(cap), 'I': core.intersection(cap), 'K': east},
        {'A': belt, **lenses(west, WEST_LOBES, 'BCDE'),
         'F': north.difference(cap.union(core)), 'G': cap.difference(core),
         'H': core.difference(cap), 'I': core.intersection(cap),
         **east_regions},
    ]


def graph(regions):
    if any(not area.is_valid or area.geom_type != 'Polygon' for area in regions.values()):
        invalid = [name for name, area in regions.items() if not area.is_valid or area.geom_type != 'Polygon']
        raise ValueError(f'disconnected or invalid regions: {invalid}')
    if sum(area.area for area in regions.values()) - OUTLINE.area > 1e-6 or OUTLINE.symmetric_difference(unary_union(list(regions.values()))).area > 1e-6:
        raise ValueError('the regions must tile the board')
    return {name: {other for other, shape in regions.items()
                  if other != name and area.boundary.intersection(shape.boundary).length > 1e-6}
            for name, area in regions.items()}


def colors(contacts):
    parity = {'A': 0}
    queue = ['A']
    for name in queue:
        for other in sorted(contacts[name]):
            if other not in parity:
                parity[other] = parity[name] ^ 1
                queue.append(other)
            elif parity[other] == parity[name]:
                raise ValueError(f'{name} and {other} cannot be the same colour')
    if len(parity) != len(contacts):
        raise ValueError('the contact graph must be connected')
    return parity


def cells(shapes, width, height):
    owners = {}
    for y in range(height):
        for x in range(width):
            p = Point((x + 0.5) * 120 / width, (y + 0.5) * 100 / height)
            owners[x, y] = next(name for name, area in shapes.items() if area.covers(p))
    return owners


def neighbours(p):
    x, y = p
    return ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))


def audit(owners, target):
    actual = defaultdict(set)
    groups = defaultdict(set)
    for p, label in owners.items():
        groups[label].add(p)
        actual[label].update(owners[q] for q in neighbours(p) if q in owners and owners[q] != label)
    issues = []
    for name in target:
        if not groups[name]:
            issues.append(f'{name} absent')
            continue
        seen = {min(groups[name])}
        queue = list(seen)
        for p in queue:
            for q in neighbours(p):
                if q in groups[name] and q not in seen:
                    seen.add(q)
                    queue.append(q)
        if seen != groups[name]:
            issues.append(f'{name} scindée')
        for other in sorted(actual[name] - target[name]):
            if name < other:
                issues.append(f'{name}–{other} ajouté')
        for other in sorted(target[name] - actual[name]):
            if name < other:
                issues.append(f'{name}–{other} perdu')
    return issues


def discretise(shapes):
    raw = cells(shapes, WIDTH, HEIGHT)
    board = raw.copy()
    # Pinch points must meet at a lattice vertex. Leave a strip of the
    # surrounding owner on each side of the corners of the two lenses.
    for y, row in enumerate(('CCB', 'CED', 'BDD'), 4):
        for x, name in enumerate(row, 2):
            board[x, y] = name
    for xy in ((5, 6), (2, 7), (3, 7), (2, 8), (3, 8), (1, 7)):
        board[xy] = 'B'
    for xy in ((11, 3), (11, 4), (10, 5)):
        board[xy] = 'F'
    for xy in ((8, 7), (9, 7), (9, 11), (10, 11)):
        board[xy] = 'K'
    board[11, 8] = 'L'
    board[14, 7] = 'M'
    board[11, 6] = 'A'
    return raw, board


def build_puzzle(board, contacts, anchors):
    at = {name: (ord(coord[0]) - 65, int(coord[1:]) - 1) for name, coord in anchors.items()}
    if any(board[xy] != name for name, xy in at.items()):
        raise ValueError('an anchor must lie in its own region')
    clues = {xy: str(len(contacts[name])) for name, xy in at.items()}
    rows = [' '.join(clues.get((x, y), '.') for x in range(WIDTH)) for y in range(HEIGHT)]
    puzzle = Puzzle.from_grid(rows, name='Tressage (ébauche)')
    region_ids = {puzzle.coordinates[a]: i for i, a in enumerate(puzzle.anchors)}
    owners = tuple(region_ids[at[board[xy]]] for xy in puzzle.coordinates)
    puzzle.validate(owners)
    return puzzle, owners


def components_without(contacts, barrier):
    remaining = set(contacts) - {barrier}
    components = []
    while remaining:
        start = min(remaining)
        remaining.remove(start)
        queue = [start]
        for name in queue:
            for other in sorted(contacts[name] & remaining):
                queue.append(other)
                remaining.remove(other)
        components.append(''.join(sorted(queue)))
    return components


def coordinates(sequence):
    return [[round(x, 2), round(y, 2)] for x, y in sequence]


def write_artifacts():
    layouts = geometry()
    stages = []
    for shapes in layouts:
        contacts = graph(shapes)
        colors(contacts)
        stages.append({
            name: {
                'rings': [coordinates(area.exterior.coords), *[coordinates(hole.coords) for hole in area.interiors]],
                'label': coordinates(area.representative_point().coords)[0],
                'contacts': sorted(contacts[name]),
            }
            for name, area in shapes.items()
        })

    shapes = layouts[-1]
    contacts = graph(shapes)
    assert sum(map(len, contacts.values())) == 32
    assert components_without(contacts, 'A') == ['BCDE', 'FGHI', 'KLMNO']
    assert sorted(components_without(contacts, 'K')) == ['ABCDEFGHI', 'LMN', 'O']
    for name, paths in ROUTES.items():
        for path in paths:
            if not shapes[name].covers(LineString(path)):
                raise ValueError(f'the path leaves its own region {name}')
    assert all(Polygon(ROUTES['A'][0]).covers(shapes[name]) for name in 'BCDE')
    assert all(Polygon(ROUTES['K'][0]).covers(shapes[name]) for name in 'LMN')
    assert Polygon(ROUTES['K'][1]).covers(shapes['O'])

    raw, board = discretise(shapes)
    issues = audit(board, contacts)
    if issues:
        raise ValueError(f'discrete topology changed: {issues}')
    assert 'A scindée' in audit(board | {(11, 6): 'K'}, contacts)
    puzzle, owners = build_puzzle(board, contacts, ANCHORS)
    result = solve(puzzle, max_depth=0)
    region_ids = {coord: label for label, coord in ANCHORS.items()}
    fixed = {step['variable']: region_ids[step['owners'][0]] for step in result.state.trace
             if step.get('variable') in puzzle.names and len(step['owners']) == 1}
    assert list(fixed.items()) == [('E5', 'B'), ('H3', 'F'), ('H4', 'F')]
    assert any(step.get('variable') == 'H4' and step['rule'] == 'connection_gate' for step in result.state.trace)

    variant = list(owners)
    variant[puzzle.names.index('N6')] = puzzle.region_names.index(ANCHORS['K'])
    puzzle.validate(tuple(variant))

    data = {
        'width': WIDTH, 'height': HEIGHT, 'stages': stages, 'routes': ROUTES,
        'clues': dict(zip(puzzle.region_names, puzzle.degrees)), 'anchors': ANCHORS,
        'owners': {name: board[xy] for name, xy in zip(puzzle.names, puzzle.coordinates)},
        'raw': {name: raw[xy] for name, xy in zip(puzzle.names, puzzle.coordinates)},
        'fixed': fixed, 'alternative': {'cell': 'N6', 'from': 'A', 'to': 'K'},
    }
    directory = Path(__file__).parent
    entries = [f'  {json.dumps(key)}: {json.dumps(value, ensure_ascii=False, separators=(",", ":"))}' for key, value in data.items()]
    (directory / 'tressage.js').write_text('const tressage = {\n' + ',\n'.join(entries) + '\n};\n', encoding='utf-8')
    (directory / 'tressage.json').write_text(json.dumps({
        'name': puzzle.name, 'grid': [' '.join(row) for row in puzzle.rows],
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(board)} cells, {len(contacts)} regions, {len(fixed)} extra cells deduced, alternate assignment at N6')


if __name__ == '__main__':
    write_artifacts()
