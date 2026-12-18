"""Discretise the drawing and check the four Sillage prototypes."""

from collections import defaultdict
from pathlib import Path
import json

from intarsia import Puzzle, solve

WIDTH, HEIGHT = 17, 14
CURVES = {
    'S': [(7,0),(7,3),(8,3),(8,5),(9,5),(9,7),(8,7),(8,10),(7,10),(7,12),(9,12),(9,14)],
    'T': [(0,8),(3,8),(3,9),(6,9),(6,8),(17,8)],
    'P': [(4,4),(5,4),(5,2),(11,2),(11,3),(12,3),(12,6),(13,6),(13,10),(12,10),(12,12),(10,12),(10,13),(6,13),(6,12),(4,12),(4,4)],
    'N': [(6,4),(10,4),(10,6),(11,6),(11,10),(10,10),(10,11),(6,11),(6,10),(5,10),(5,7),(6,7),(6,4)],
    'E': [(12,7),(16,7),(16,12),(14,12),(14,9),(12,9),(12,7)],
    'K': [(1,3),(3,3),(3,5),(1,5),(1,3)],
}
ANCHORS = dict(zip('ABCDEFGHIJKLMNOPQ', 'D4 N7 F5 L8 C4 G7 J7 M8 N8 D10 G10 I10 M10 M9 N9 N10 E10'.split()))
JOINED_ANCHORS = 'N7 L8 G7 J7 M8 N8 D10 G10 I10 M10 M9 N9 N10 E10 C5 E5 C6 E6'.split()


def near(p):
    x, y = p
    return ((x-1,y),(x+1,y),(x,y-1),(x,y+1))


def face_grid(curves):
    wall = set()
    for vertices in curves.values():
        for (x,y),(u,v) in zip(vertices,vertices[1:]):
            if x == u:
                for j in range(min(y,v),max(y,v)):
                    edge = ((x-1,j),(x,j))
                    assert edge not in wall, edge
                    wall.add(edge)
            elif y == v:
                for i in range(min(x,u),max(x,u)):
                    edge = ((i,y-1),(i,y))
                    assert edge not in wall, edge
                    wall.add(edge)
            else:
                raise ValueError('segment must follow one axis')
    faces = {}
    letters = iter('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    for y in range(HEIGHT):
        for x in range(WIDTH):
            first = x,y
            if first in faces:
                continue
            label = next(letters)
            faces[first] = label
            queue = [first]
            for a in queue:
                for b in near(a):
                    if 0 <= b[0] < WIDTH and 0 <= b[1] < HEIGHT and b not in faces and tuple(sorted((a,b))) not in wall:
                        faces[b] = label
                        queue.append(b)
    return faces


def regions(board):
    pieces, contacts = defaultdict(set), defaultdict(set)
    for p,r in board.items():
        pieces[r].add(p)
        contacts[r].update(board[q] for q in near(p) if q in board and board[q] != r)
    return pieces, contacts


def encode(board, anchors):
    pieces, contacts = regions(board)
    points = [point(name) for name in anchors]
    anchors = {board[xy]: xy for xy in points}
    if len(anchors) != len(pieces) or len(anchors) != len(points):
        raise ValueError('each face needs one anchor')
    index = {anchors[r]: str(len(contacts[r])) for r in pieces}
    rows = [' '.join(index.get((x,y), '.') for x in range(WIDTH)) for y in range(HEIGHT)]
    grid = Puzzle.from_grid(rows, name='Sillage (ébauche)')
    region_ids = {grid.coordinates[a]: i for i, a in enumerate(grid.anchors)}
    owners = tuple(region_ids[anchors[board[p]]] for p in grid.coordinates)
    grid.validate(owners)
    return grid, owners


def local_moves(puzzle, owners):
    for cell, adjacent in enumerate(puzzle.neighbors):
        if cell in puzzle.anchors:
            continue
        for owner in sorted({owners[n] for n in adjacent} - {owners[cell]}):
            changed = list(owners)
            changed[cell] = owner
            try:
                puzzle.validate(tuple(changed))
            except ValueError:
                continue
            yield puzzle.names[cell], puzzle.region_names[owners[cell]], puzzle.region_names[owner]


def point(name):
    return ord(name[0]) - 65, int(name[1:]) - 1


def snapshot(title, note, curves, anchors, highlights=()):
    board = face_grid(curves)
    puzzle, owners = encode(board, anchors)
    result = solve(puzzle, max_depth=0)
    colors = puzzle.validate(owners)
    moves = list(local_moves(puzzle, owners))
    fixed = {
        step['variable']: step['owners'][0] for step in result.state.trace
        if step.get('variable') in puzzle.names and len(step['owners']) == 1
    }
    return {
        'title': title,
        'note': note,
        'curves': curves,
        'clues': dict(zip(puzzle.region_names, puzzle.degrees)),
        'owners': dict(zip(puzzle.names, (puzzle.region_names[r] for r in owners))),
        'colors': dict(zip(puzzle.region_names, colors)),
        'fixed': fixed,
        'moves': moves,
        'highlights': highlights,
    }


def main():
    joined = CURVES | {'K': [(2, 5), (5, 5), (5, 6), (2, 6), (2, 5)]}
    east = ['K8' if name == 'J7' else name for name in JOINED_ANCHORS]
    pressed = joined | {'P': [(x, 1 if y == 2 else y) for x, y in joined['P']]}
    phases = [
        snapshot('Emboîter les poches',
                 'Une séparation traverse le contour de la poche, puis sa subdivision intérieure. À l’est, une seconde boucle coupe à la fois le contour et la séparation transversale. Le petit îlot ouest n’a qu’un voisin et laisse sa frontière libre.',
                 CURVES, ANCHORS.values(), ('C4', 'D4', 'L9')),
        snapshot('Accrocher le verrou ouest',
                 'Le petit contour franchit maintenant le bord de la poche. Les deux nouvelles régions relient les deux côtés par une chaîne de contacts. Le seul indice 1 disparaît. Il n’y a toujours aucune case retirée.',
                 joined, JOINED_ANCHORS, ('C5', 'E5', 'C6', 'E6')),
        snapshot('Armer le raccord est',
                 'L’indice J7 glisse en K8, dans la même région dessinée. Son contact déjà visible avec L8 renforce le verrou de l’est. Le solveur fixe désormais L7 et M7 dans L8, puis L9 et L10 dans M10, sans hypothèse.',
                 joined, east, ('K8', 'L8', 'L7', 'M7', 'L9', 'L10', 'M10')),
        snapshot('Resserrer le bord nord',
                 'Le haut de la poche remonte d’une rangée. En G1 et H1, un échange mettrait désormais face à face deux régions de même couleur. Il reste des variantes, dont O10 qui peut appartenir à N10. Comparez les deux partitions.',
                 pressed, east, ('G1', 'H1', 'O10')),
    ]
    assert set(phases[2]['fixed']) == {'L7', 'M7', 'L9', 'L10'}
    assert any(move[0] == 'G1' for move in phases[2]['moves'])
    assert not any(move[0] in ('G1', 'H1') for move in phases[3]['moves'])
    assert ('O10', 'N9', 'N10') in phases[3]['moves']
    assert ('K3', 'L8', 'N7') in phases[3]['moves']
    data = {'width': WIDTH, 'height': HEIGHT, 'phases': phases}
    Path(__file__).with_name('sillage.js').write_text(
        'const sillage = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8'
    )
    grid, _ = encode(face_grid(pressed), east)
    Path(__file__).with_name('sillage.json').write_text(
        json.dumps({'name': grid.name, 'grid': [' '.join(row) for row in grid.rows]}, ensure_ascii=False, indent=2) + '\n',
        encoding='utf-8',
    )
    for phase in phases:
        print(phase['title'], len(phase['clues']), len(phase['fixed']), len(phase['moves']))


if __name__ == '__main__':
    main()
