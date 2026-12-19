"""An experimental placement for a forced split and nested returns."""

from collections import defaultdict
import json
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from atelier.tressage import OUTLINE, coordinates, graph, lenses, rounded
from intarsia import Puzzle, solve


WIDTH, HEIGHT = 17, 14
STRIPS = {
    'R': (1, [(1, 1), (1, 1), (1, 2), (1, 4), (1, 5), (1, 5), (1, 5),
              (1, 6), (1, 6), (1, 6), (2, 5), (3, 4)]),
    'S': (1, [(3, 14), (4, 15), (6, 15), (7, 15), (7, 15),
              (7, 15), (8, 15), (8, 15), (8, 14), (9, 12), (8, 11)]),
    'V': (11, [(14, 16), (13, 16), (12, 16)]),
}
CELLS = {
    'P': [(2, 0)], 'Q': [(4, 5)], 'Z': [(15, 12)],
    'L': [(2, 5), (2, 6), (3, 6), (2, 7)],
    'M': [(4, 7), (3, 8), (4, 8), (3, 9), (4, 9)], 'N': [(3, 7)],
}
ANCHORS = {
    'A': 'B1', 'P': 'C1', 'R': 'B2', 'S': 'D2', 'T': 'L3', 'U': 'L4',
    'W': 'L5', 'L': 'D7', 'M': 'E8', 'N': 'D8', 'Q': 'E6', 'V': 'O13', 'Z': 'P13',
}
EAST_ANCHORS = ANCHORS | {'S': 'Q11', 'T': 'Q10', 'U': 'Q9', 'W': 'Q8', 'V': 'Q13', 'Z': 'Q14'}
WEST_ROUTE = [(7, 8), (5, 19), (5, 47), (6, 66), (13, 82), (22, 89), (38, 90), (51, 83),
              (52, 72), (49, 54), (45, 39), (38, 32), (36.5, 26), (35, 22), (29, 19), (26, 16)]
EAST_ROUTE = [(52, 72), (57, 83), (70, 89), (83, 87), (95, 85), (105, 84), (116, 84)]
INNER_ROUTE = [(18, 20), (16, 28), (18, 36), (23, 39), (24, 44), (31, 46), (35, 46)]


def macro_geometry():
    # P and R share one vertex. Their opposite corners in A must join
    # around one whole side of this junction.
    cap = Polygon([(12, 0), (25, 0), (24, 8), (17, 15), (13, 9)])
    west = Polygon([(17, 15), (25, 19), (34, 24), (35, 33), (43, 42), (46, 56),
                    (49, 68), (43, 80), (33, 85), (24, 82), (16, 73), (11, 64),
                    (10, 48), (9, 33), (11, 23)])
    west_parts = lenses(west, (
        [(19, 48), (25, 45), (34, 49), (37, 56), (32, 63), (24, 64), (19, 57)],
        [(30, 54), (39, 54), (43, 63), (40, 72), (33, 75), (27, 69), (28, 62)],
    ), 'RLMN')
    west_parts['Q'] = rounded([(28, 35), (33, 34), (37, 38), (36, 44), (31, 44), (27, 41)])
    west_parts['R'] = west_parts['R'].difference(west_parts['Q'])

    east = rounded([(35, 11), (78, 8), (101, 14), (112, 20), (120, 24), (120, 79),
                    (98, 80), (77, 83), (63, 79), (55, 68), (52, 50), (49, 36), (41, 28), (36, 20)])
    middle = rounded([(47, 23), (78, 17), (101, 23), (120, 33), (120, 73),
                      (98, 73), (78, 74), (69, 68), (64, 56), (59, 42), (54, 33)])
    inner = rounded([(66, 33), (84, 30), (104, 35), (120, 42), (120, 66),
                     (102, 65), (86, 64), (76, 59), (70, 49)])
    leaf = rounded([(108, 47), (120, 46), (120, 56), (108, 57), (104, 52)])
    foot = Polygon([(95, 100), (96, 93), (107, 87), (120, 88), (120, 100)])
    end = Polygon([(112, 100), (114, 95), (120, 95), (120, 100)])
    return {
        'A': OUTLINE.difference(unary_union([cap, west, east, foot])),
        'P': cap, **west_parts,
        'S': east.difference(middle), 'T': middle.difference(inner), 'U': inner.difference(leaf), 'W': leaf,
        'V': foot.difference(end), 'Z': end,
    }


def point(name):
    return ord(name[0]) - 65, int(name[1:]) - 1


def draw():
    board = {(x, y): 'A' for y in range(HEIGHT) for x in range(WIDTH)}
    for region, (start, rows) in STRIPS.items():
        for y, (left, right) in enumerate(rows, start):
            for x in range(left, right + 1):
                board[x, y] = region
    inner = {xy for xy, region in board.items() if region == 'S'}
    for region in ('T', 'U', 'W'):
        inner = {(x, y) for x, y in inner
                 if all((x + dx, y + dy) in inner for dx in (-1, 0, 1) for dy in (-1, 0, 1))}
        for cell in inner:
            board[cell] = region
    for region, cells in CELLS.items():
        for cell in cells:
            board[cell] = region
    return board


def extend_east(board):
    board = board.copy()
    board[3, 1] = 'A'
    board[16, 4] = 'S'
    for y, start, end, owner in (
        (5, 15, 16, 'T'), (6, 15, 16, 'U'), (7, 13, 14, 'T'), (7, 15, 15, 'U'),
        (7, 16, 16, 'W'), (8, 12, 16, 'U'), (9, 12, 16, 'T'), (10, 12, 16, 'S'),
        (11, 14, 16, 'A'), (12, 13, 16, 'V'), (13, 12, 15, 'V'), (13, 16, 16, 'Z'),
    ):
        for x in range(start, end + 1):
            board[x, y] = owner
    for xy in ((11, 4), (11, 5), (12, 5), (11, 6)):
        board[xy] = 'U'
    return board


def encode(board, anchors):
    positions = {region: point(name) for region, name in anchors.items()}
    assert set(positions) == set(board.values())
    assert all(board[cell] == region for region, cell in positions.items())
    contacts = defaultdict(set)
    for (x, y), region in board.items():
        for other in (board.get((x + 1, y)), board.get((x, y + 1))):
            if other is not None and other != region:
                contacts[region].add(other)
                contacts[other].add(region)
    clues = {cell: str(len(contacts[region])) for region, cell in positions.items()}
    puzzle = Puzzle.from_grid([' '.join(clues.get((x, y), '.') for x in range(WIDTH)) for y in range(HEIGHT)], name='Retours')
    ids = {puzzle.coordinates[a]: i for i, a in enumerate(puzzle.anchors)}
    owners = tuple(ids[positions[board[cell]]] for cell in puzzle.coordinates)
    puzzle.validate(owners)
    return puzzle, owners, contacts


def shifted(puzzle, owners, cell, to):
    variant = list(owners)
    variant[puzzle.names.index(cell)] = puzzle.region_names.index(EAST_ANCHORS[to])
    puzzle.validate(tuple(variant))
    return tuple(variant)


def shortest_route(puzzle, owners, start, end):
    first, target = puzzle.names.index(start), puzzle.names.index(end)
    previous = {first: None}
    queue = [first]
    for cell in queue:
        if cell == target:
            break
        for side in puzzle.neighbors[cell]:
            if side not in previous and owners[side] == owners[first]:
                previous[side] = cell
                queue.append(side)
    path = [target]
    while previous[path[-1]] is not None:
        path.append(previous[path[-1]])
    return [puzzle.coordinates[cell] for cell in reversed(path)]


def write_artifacts():
    shapes = macro_geometry()
    board = extend_east(draw())
    puzzle, owners, contacts = encode(board, EAST_ANCHORS)
    assert graph(shapes) == contacts
    for region, route in (('A', WEST_ROUTE), ('A', EAST_ROUTE), ('R', INNER_ROUTE)):
        assert shapes[region].covers(LineString(route))

    result = solve(puzzle, max_depth=0, use_balance=False)
    identities = {name: region for region, name in EAST_ANCHORS.items()}
    fixed = {step['variable']: identities[step['owners'][0]] for step in result.state.trace
             if step.get('variable') in puzzle.names and len(step['owners']) == 1}
    assert all(fixed.get(name) == owner for name, owner in {'C2': 'A', 'E7': 'R', 'Q12': 'A', 'P12': 'A'}.items())
    assert all(any(step.get('variable') == name and step['rule'] == 'connection_gate' for step in result.state.trace)
               for name in ('A1', 'A2', 'A3', 'A4'))
    assert all(result.state.required[puzzle.region_names.index('B1')] & (1 << puzzle.region_names.index(name))
               for name in ('C1', 'B2', 'Q11', 'Q13'))

    # A path between the two diagonal cells closes with their short diagonal.
    # In the intended partition E7 is on the interior side, with the index B2.
    circuit = Polygon(shortest_route(puzzle, owners, 'B1', 'C2'))
    assert circuit.is_valid and circuit.contains(Point(point('B2')))
    assert circuit.contains(Point(point('E7'))) and not circuit.covers(Point(point('C1')))

    alternatives = {'north': ('C3', 'R'), 'strip': ('J4', 'T')}
    for cell, to in alternatives.values():
        assert shifted(puzzle, owners, cell, to) != owners

    data = {
        'width': WIDTH, 'height': HEIGHT,
        'shapes': {name: {'rings': [coordinates(area.exterior.coords), *[coordinates(hole.coords) for hole in area.interiors]],
                           'label': coordinates(area.representative_point().coords)[0]}
                   for name, area in shapes.items()},
        'routes': {'west': WEST_ROUTE, 'east': EAST_ROUTE, 'inner': INNER_ROUTE},
        'clues': dict(zip(puzzle.region_names, puzzle.degrees)), 'anchors': EAST_ANCHORS,
        'owners': {name: board[xy] for name, xy in zip(puzzle.names, puzzle.coordinates)},
        'fixed': fixed, 'alternatives': alternatives,
    }
    directory = Path(__file__).parent
    entries = [f'  {json.dumps(key)}: {json.dumps(value, ensure_ascii=False, separators=(",", ":"))}' for key, value in data.items()]
    (directory / 'retours.js').write_text('const retours = {\n' + ',\n'.join(entries) + '\n};\n', encoding='utf-8')
    (directory / 'retours.json').write_text(json.dumps({
        'name': puzzle.name, 'grid': [' '.join(row) for row in puzzle.rows],
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(contacts)} regions; {len(fixed)} extra cells deduced without arithmetic; two distinct single-cell variants validated')


if __name__ == '__main__':
    write_artifacts()
