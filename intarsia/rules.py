"""Monotone, reusable deductions. None of these rules starts a branch."""

from collections import defaultdict, deque
from itertools import combinations

from .model import Contradiction, bits, singleton


def initial_rules(s):
    degrees = s.puzzle.degrees
    if sum(degrees) % 2 or sum(degrees) < 2 * (len(degrees) - 1):
        raise Contradiction("degree_sum", "The clue sum cannot describe a connected region graph.")
    if any(d >= len(degrees) for d in degrees):
        raise Contradiction("degree_sum", "A clue demands more neighbours than there are other regions.")
    if len(degrees) > 2:
        for a, b in combinations(s.guards, 2):
            s.contact(a, b, False, "leaf_guard", "Two regions of degree one would form an isolated pair.")
    if len(degrees) > 1:
        for r, degree in enumerate(degrees):
            if degree == 0:
                raise Contradiction("degree_sum", f"Region {s.region_names[r]} would be isolated.")


def balance(s):
    """Keep the parity-island orientations compatible with the weighted sums."""
    roots = tuple(s.parity.find(a) for a in s.puzzle.anchors)
    reference, reference_offset = s.parity.find(s.reference)
    signature = roots, reference, reference_offset
    if signature == s.balance_signature:
        return
    s.balance_signature = signature
    groups = defaultdict(list)
    for r, (root, offset) in enumerate(roots):
        groups[root].append((r, offset))
    stride = s.nregions + 1
    degrees = s.puzzle.degrees
    target = sum(degrees) // 2
    group_list = list(groups.items())
    shifts = []
    for root, group in group_list:
        options = (reference_offset,) if root == reference else (0, 1)
        shifts.append(tuple((color, sum(degrees[r] * stride + 1 for r, p in group if color ^ p)) for color in options))

    # The reference belongs to the highest-degree region. Its opposite class
    # has room for at least that many distinct neighbours.
    base = target * stride
    accepted = sum(1 << (base + count) for count in range(degrees[s.pivot], s.nregions + 1))

    def sums(skip=()):
        result = 1
        for i, options in enumerate(shifts):
            if i not in skip:
                after = 0
                for _, shift in options:
                    after |= result << shift
                result = after
        return result

    feasible = sums() & accepted
    if not feasible:
        raise Contradiction("degree_balance", f"Both colours must have degree sum {target}.")
    representatives = [s.puzzle.anchors[group[0][0]] for _, group in group_list]
    available = [
        tuple(color for color, shift in options if (sums((i,)) << shift) & accepted)
        for i, options in enumerate(shifts)
    ]
    detail = f"The two colours each have degree sum {target}; the larger clue also bounds the opposite class size."
    for i, options in enumerate(available):
        if len(options) == 1:
            s.join_parity(representatives[i], s.reference, options[0] ^ group_list[i][1][0][1], "degree_balance", detail)
    for i, j in combinations(range(len(group_list)), 2):
        if s.parity.relation(representatives[i], representatives[j]) is not None:
            continue
        remaining = sums((i, j))
        relations = {
            color_i ^ color_j
            for color_i, shift_i in shifts[i] for color_j, shift_j in shifts[j]
            if (remaining << (shift_i + shift_j)) & accepted
        }
        if len(relations) == 1:
            delta = relations.pop() ^ group_list[i][1][0][1] ^ group_list[j][1][0][1]
            s.join_parity(representatives[i], representatives[j], delta, "degree_balance", detail)
    min_opposite = (feasible & -feasible).bit_length() - 1 - base
    max_opposite = feasible.bit_length() - 1 - base
    maximum = (s.nregions - min_opposite, max_opposite)
    for r, a in enumerate(s.puzzle.anchors):
        color = s.parity.relation(a, s.reference)
        if color is not None and degrees[r] == maximum[1 - color]:
            for other, b in enumerate(s.puzzle.anchors):
                if s.parity.relation(a, b) == 1:
                    s.contact(r, other, True, "colour_capacity", f"{s.region_names[r]} must touch every region of the opposite colour.")


def parity_and_owners(s):
    for a, b in sorted(s.same):
        possible = s.domains[a] & s.domains[b]
        detail = f"{s.variables[a]} and {s.variables[b]} share an owner."
        s.restrict(a, possible, "same_owner", detail)
        s.restrict(b, possible, "same_owner", detail)
        s.join_parity(a, b, 0, "same_owner", detail)
    for a, b in sorted(s.different):
        for x, y in ((a, b), (b, a)):
            if singleton(s.domains[y]) is not None:
                s.restrict(x, ~s.domains[y], "different_owner", f"{s.variables[x]} cannot share the owner of {s.variables[y]}.")

    anchors = s.puzzle.anchors
    region_parities = [s.parity.find(anchor) for anchor in anchors]
    for var, domain in enumerate(s.domains):
        root, offset = s.parity.find(var)
        keep = 0
        tags = set()
        for r in bits(domain):
            r_root, r_offset = region_parities[r]
            if root != r_root or offset == r_offset:
                keep |= 1 << r
                tags.add((r_root, r_offset))
        if keep != domain:
            s.restrict(var, keep, "owner_parity", f"{s.variables[var]} must share the colour of its owner.")
        if len(tags) == 1 and keep:
            r = next(bits(keep))
            s.join_parity(var, anchors[r], 0, "owner_parity", f"All possible owners of {s.variables[var]} share its colour.")

    for a, anchor in enumerate(anchors):
        for b in bits(s.required[a] >> (a + 1)):
            b += a + 1
            s.join_parity(anchor, anchors[b], 1, "contact_parity", f"{s.region_names[a]} touches {s.region_names[b]}.")
        for b in tuple(bits(s.possible[a] >> (a + 1))):
            b += a + 1
            if s.parity.relation(anchor, anchors[b]) == 0:
                s.contact(a, b, False, "contact_parity", f"{s.region_names[a]} and {s.region_names[b]} share a colour.")


def leaf_guards(s):
    for r, guard in s.guards.items():
        anchor = s.puzzle.anchors[r]
        leaf = 1 << r
        wanted = s.required[r] or s.possible[r]
        label = s.region_names[r]
        s.restrict(guard, wanted, "leaf_guard", f"{label} can only be guarded by one of its possible neighbours.")
        for other in bits(s.possible[r] & ~s.domains[guard]):
            s.contact(r, other, False, "leaf_guard", f"{s.region_names[other]} has been ruled out as the guard of {label}.")
        s.join_parity(anchor, guard, 1, "leaf_guard", f"The guard of {label} has the opposite colour.")
        for cell, adjacent in enumerate(s.puzzle.neighbors):
            if s.domains[cell] != leaf:
                continue
            for other in adjacent:
                detail = f"Beside {label}, {s.variables[other]} belongs to the leaf or to its guard."
                s.restrict(other, leaf | s.domains[guard], "leaf_guard", detail)
                if not s.domains[other] & leaf:
                    s.relate(other, guard, True, "leaf_guard", detail)
                    s.restrict(guard, s.domains[other], "leaf_guard", detail)
        known = singleton(s.domains[guard])
        if known is not None:
            s.contact(r, known, True, "leaf_guard", f"The sole neighbour of {label} is {s.region_names[known]}.")


def degree(s):
    for r, maximum in enumerate(s.puzzle.degrees):
        required, possible = s.required[r], s.possible[r]
        if required.bit_count() > maximum or possible.bit_count() < maximum:
            raise Contradiction("neighbour_budget", f"{s.region_names[r]} cannot have exactly {maximum} neighbours.")
        if required.bit_count() == maximum:
            for other in bits(possible & ~required):
                s.contact(r, other, False, "neighbour_budget", f"{s.region_names[r]} already has all {maximum} neighbours.")
        if possible.bit_count() == maximum:
            for other in bits(possible & ~required):
                s.contact(r, other, True, "neighbour_budget", f"{s.region_names[r]} has exactly {maximum} remaining possible neighbours.")


def supported_pairs(s, a, b):
    pair = (a, b) if a < b else (b, a)
    relative = s.parity.relation(a, b)
    allow_same = relative != 1 and pair not in s.different
    allow_other = relative != 0 and pair not in s.same
    for r in bits(s.domains[a]):
        choices = s.domains[b] & ((s.possible[r] if allow_other else 0) | ((1 << r) if allow_same else 0))
        if choices:
            yield r, choices


def adjacent_owners(s):
    for a, b in s.puzzle.sides:
        allowed_a = allowed_b = 0
        same = other = False
        for r, choices in supported_pairs(s, a, b):
            bit = 1 << r
            allowed_a |= bit
            allowed_b |= choices
            same |= bool(choices & bit)
            other |= bool(choices & ~bit)
        detail = f"The side {s.variables[a]}–{s.variables[b]} needs equal owners or a possible contact."
        s.restrict(a, allowed_a, "adjacent_owners", detail)
        s.restrict(b, allowed_b, "adjacent_owners", detail)
        if not same:
            s.join_parity(a, b, 1, "adjacent_owners", f"{s.variables[a]} and {s.variables[b]} must have different owners across their side.")
        if not other:
            s.relate(a, b, True, "adjacent_owners", f"No contact can occur across {s.variables[a]}–{s.variables[b]}.")
        r, t = singleton(allowed_a), singleton(allowed_b)
        if r is not None and t is not None and r != t:
            s.contact(r, t, True, "side_witness", f"{s.variables[a]}–{s.variables[b]} witnesses the contact.")


def collect_witnesses(s):
    witnesses = defaultdict(list)
    for a, b in s.puzzle.sides:
        for r, choices in supported_pairs(s, a, b):
            for t in bits(choices & ~(1 << r)):
                if r < t:
                    witnesses[r, t].append((a, b))
                else:
                    witnesses[t, r].append((b, a))
    return witnesses


def contact_witnesses(s, witnesses):
    for a in range(s.nregions):
        for b in tuple(bits(s.possible[a] & ~((1 << (a + 1)) - 1))):
            sides = witnesses.get((a, b), ())
            label = f"{s.region_names[a]}–{s.region_names[b]}"
            if not sides:
                s.contact(a, b, False, "contact_witness", f"No remaining side can realise {label}.")
            elif s.required[a] & (1 << b):
                for region, axis in ((a, 0), (b, 1)):
                    cell = sides[0][axis]
                    if all(side[axis] == cell for side in sides):
                        s.restrict(cell, 1 << region, "contact_witness", f"Every side witnessing {label} uses {s.variables[cell]} for {s.region_names[region]}.")

    # A bridge of the graph of possible contacts must occur: the finished
    # contact graph is connected. Test only edges of one spanning tree.
    seen = {0}
    tree = []
    queue = deque(seen)
    while queue:
        a = queue.popleft()
        for b in bits(s.possible[a]):
            if b not in seen:
                seen.add(b)
                queue.append(b)
                tree.append((a, b))
    if len(seen) != s.nregions:
        raise Contradiction("contact_cut", "The graph of possible contacts is disconnected.")
    for a, b in tree:
        if s.required[a] & (1 << b):
            continue
        seen = {a}
        queue = deque(seen)
        while queue and b not in seen:
            r = queue.popleft()
            mask = s.possible[r]
            if r == a:
                mask &= ~(1 << b)
            for n in bits(mask):
                if n not in seen:
                    seen.add(n)
                    queue.append(n)
        if b not in seen:
            s.contact(a, b, True, "contact_cut", "This contact is the only link across a cut of the possible region graph.")


def owner_groups(s):
    parents = list(range(len(s.variables)))

    def find(p):
        while parents[p] != p:
            parents[p] = parents[parents[p]]
            p = parents[p]
        return p

    for a, b in s.same:
        parents[find(a)] = find(b)
    for var, mask in enumerate(s.domains):
        r = singleton(mask)
        if r is not None:
            parents[find(var)] = find(s.puzzle.anchors[r])
    roots = tuple(find(p) for p in range(len(parents)))
    domains = {}
    members = defaultdict(list)
    for i, root in enumerate(roots):
        domains[root] = domains.get(root, s.full) & s.domains[i]
        members[root].append(i)
    return roots, domains, members


def fragment_options(s):
    """Propagate contacts and exits of fragments with unresolved identities."""
    roots, domains, members = owner_groups(s)
    partners = defaultdict(set)
    apart = list(s.different)
    apart.extend((s.puzzle.anchors[r], guard) for r, guard in s.guards.items())
    for a, b in apart:
        if roots[a] == roots[b]:
            raise Contradiction("different_owner", f"{s.variables[a]} and {s.variables[b]} cannot have the same owner.")
    apart_roots = {tuple(sorted((roots[a], roots[b]))) for a, b in s.different}
    for a, b in s.puzzle.sides:
        x, y = roots[a], roots[b]
        if not domains[x] & domains[y] or s.parity.relation(a, b) == 1 or tuple(sorted((x, y))) in apart_roots:
            partners[x].add(y)
            partners[y].add(x)
    for r, guard in s.guards.items():
        a, b = roots[s.puzzle.anchors[r]], roots[guard]
        partners[a].add(b)
        partners[b].add(a)

    nonleaves = sum(1 << r for r, d in enumerate(s.puzzle.degrees) if d > 1)

    def requirements(x, r):
        choices = [domains[y] & s.possible[r] for y in sorted(partners[x])]
        if nonleaves.bit_count() > 1 and nonleaves & (1 << r):
            # Removing leaves leaves a connected graph of non-leaf regions.
            choices.append(nonleaves & s.possible[r])
        return choices

    def fits(r, choices, required):
        if any(not choice for choice in choices):
            return False
        covered = required
        lower = required.bit_count()
        for choice in sorted(choices, key=int.bit_count):
            if not covered & choice:
                lower += 1
                covered |= choice
        return lower <= s.puzzle.degrees[r]

    capacity = {}
    for x in sorted(partners):
        domain = domains[x]
        keep = 0
        masks = {}
        for r in bits(domain):
            choices = requirements(x, r)
            if fits(r, choices, s.required[r]):
                keep |= 1 << r
                masks[r] = sum(
                    1 << n for n in bits(s.possible[r])
                    if fits(r, choices, s.required[r] | (1 << n))
                )
        capacity[x] = masks
        for var in members[x]:
            s.restrict(var, keep, "fragment_neighbours", f"The compulsory neighbours of {s.variables[x]} must fit its owner's clue.")
        fixed = singleton(keep)
        if fixed is not None:
            for y in sorted(partners[x]):
                candidates = domains[y] & s.possible[fixed]
                for var in members[y]:
                    s.restrict(var, candidates, "fragment_contact", f"{s.variables[y]} touches {s.region_names[fixed]}.")
                other = singleton(candidates)
                if other is not None:
                    s.contact(fixed, other, True, "fragment_contact", f"{s.variables[x]} and {s.variables[y]} belong to touching regions.")

    for a, b in combinations(sorted(partners), 2):
        common = domains[a] & domains[b]
        if not common or singleton(domains[a]) is not None or singleton(domains[b]) is not None:
            continue
        if b in partners[a] or not any(
            fits(r, requirements(a, r) + requirements(b, r), s.required[r]) for r in bits(common)
        ):
            s.relate(a, b, False, "fragment_separation", f"Merging {s.variables[a]} and {s.variables[b]} would exceed their possible owner's contacts.")

    # A saturated symbolic fragment can already exclude a contact even if its
    # owner is not yet a named region. Check only sides that touch such groups.
    for a, b in s.puzzle.sides:
        x, y = roots[a], roots[b]
        if x == y or (x not in capacity and y not in capacity):
            continue
        keep_a = keep_b = 0
        same = other = False
        relative = s.parity.relation(a, b)
        pair = tuple(sorted((x, y)))
        allow_same = relative != 1 and pair not in apart_roots and y not in partners[x]
        allow_other = relative != 0
        for r in bits(s.domains[a]):
            bit = 1 << r
            choices = s.domains[b] & (bit if allow_same else 0)
            if allow_other:
                possible = s.possible[r] if x not in capacity else capacity[x].get(r, 0)
                for t in bits(s.domains[b] & possible):
                    if y not in capacity or capacity[y].get(t, 0) & bit:
                        choices |= 1 << t
            if choices:
                keep_a |= bit
                keep_b |= choices
                same |= bool(choices & bit)
                other |= bool(choices & ~bit)
        detail = f"A contact across {s.variables[a]}–{s.variables[b]} must fit both fragments' neighbour budgets."
        s.restrict(a, keep_a, "fragment_side", detail)
        s.restrict(b, keep_b, "fragment_side", detail)
        if not same:
            s.join_parity(a, b, 1, "fragment_side", detail)
        if not other:
            s.relate(a, b, True, "fragment_side", detail)

    # An unidentified fragment with no possible anchor inside must still join
    # its eventual anchor. Follow the currently known physical fragment only.
    for root, group in members.items():
        if singleton(domains[root]) is not None or len(group) < 2:
            continue
        pending = {c for c in group if c < len(s.puzzle.names)}
        while pending:
            first = min(pending)
            pending.remove(first)
            component = [first]
            exits = set()
            for a in component:
                for b in s.puzzle.neighbors[a]:
                    if b in pending:
                        pending.remove(b)
                        component.append(b)
                    elif roots[b] != root and s.domains[b] & domains[root] and s.parity.relation(a, b) != 1:
                        if tuple(sorted((root, roots[b]))) not in apart_roots:
                            exits.add(b)
            if len(exits) == 1:
                b = exits.pop()
                s.relate(first, b, True, "fragment_exit", f"The unanchored fragment at {s.variables[first]} can only leave through {s.variables[b]}.")


def fixed_fragments(s, r):
    fixed = {a for a in range(len(s.puzzle.names)) if s.domains[a] == 1 << r}
    while fixed:
        first = min(fixed)
        fixed.remove(first)
        component = [first]
        for a in component:
            for b in s.puzzle.neighbors[a]:
                if b in fixed:
                    component.append(b)
                    fixed.remove(b)
        yield component


def contact_gates(s):
    """A neighbour is required when forbidding it cuts off a fixed fragment."""
    for r, anchor in enumerate(s.puzzle.anchors):
        if s.required[r] == s.possible[r]:
            continue
        fragments = list(fixed_fragments(s, r))
        if len(fragments) < 2:
            continue
        bit = 1 << r
        allowed = [cell for cell in range(len(s.puzzle.names)) if s.domains[cell] & bit]
        required = {fragment[0] for fragment in fragments}
        for other in bits(s.possible[r] & ~s.required[r]):
            neighbours = (s.possible[r] | bit) ^ (1 << other)
            # A cell cannot belong to r if any side would then have to
            # meet a forbidden owner.
            passable = {
                a for a in allowed
                if all(s.domains[b] & neighbours for b in s.puzzle.neighbors[a])
            }
            seen = {anchor} if anchor in passable else set()
            queue = deque(seen)
            while queue and not required <= seen:
                for b in s.puzzle.neighbors[queue.popleft()]:
                    if b in passable and b not in seen:
                        seen.add(b)
                        queue.append(b)
            isolated = sorted(required - seen)
            if isolated:
                s.contact(r, other, True, "contact_gate", f"Without touching {s.region_names[other]}, {s.region_names[r]} cannot reach its fragment at {s.variables[isolated[0]]}.")


def region_paths(s, witnesses):
    n = len(s.puzzle.names)
    blocked = {
        (a, b) for a, b in s.puzzle.sides
        if (a, b) in s.different or s.parity.relation(a, b) == 1
    }
    near = tuple(tuple(b for b in others if tuple(sorted((a, b))) not in blocked) for a, others in enumerate(s.puzzle.neighbors))
    for r, root in enumerate(s.puzzle.anchors):
        bit = 1 << r
        fixed = {a for a in range(n) if s.domains[a] == bit}
        border = [(a, b) for a in sorted(fixed) for b in s.puzzle.neighbors[a] if b not in fixed]
        external = 0
        for _, b in border:
            external |= s.domains[b] & s.possible[r]
        if min(len({b for _, b in border}), external.bit_count()) < s.puzzle.degrees[r]:
            exits = {b for a, b in border if s.domains[b] & bit and b in near[a]}
            if not exits:
                raise Contradiction("boundary_budget", f"{s.region_names[r]} is closed with too few sides to supply its clue.")
            if len(exits) == 1:
                exit_cell = exits.pop()
                s.restrict(exit_cell, bit, "boundary_budget", f"The fixed cells of {s.region_names[r]} have too few sides for its clue and must extend through {s.variables[exit_cell]}.")
        parent = {root: None}
        order = [root]
        low = [0] * n
        start = [-1] * n
        end = [0] * n
        start[root] = 0
        stack = [(root, iter(near[root]))]
        cuts = []
        while stack:
            a, children = stack[-1]
            b = next(children, None)
            if b is None:
                stack.pop()
                end[a] = len(order)
                p = parent[a]
                if p is not None:
                    if low[a] >= start[p]:
                        cuts.append((p, start[a], end[a]))
                    low[p] = min(low[p], low[a])
            elif s.domains[b] & bit and b != parent[a]:
                if b not in parent:
                    parent[b] = a
                    low[b] = start[b] = len(order)
                    order.append(b)
                    stack.append((b, iter(near[b])))
                else:
                    low[a] = min(low[a], start[b])
        label = s.region_names[r]
        for a in range(n):
            if s.domains[a] & bit and start[a] < 0:
                s.restrict(a, ~bit, "owner_reachability", f"{s.variables[a]} cannot reach the clue {label} through its allowed cells.")
        terminals = 0
        for i, a in enumerate(order):
            if s.domains[a] == bit:
                terminals |= 1 << i
        required_portals = []
        possible_portals = []
        for other in bits(s.possible[r]):
            pair = tuple(sorted((r, other)))
            index = int(other < r)
            placements = {side[index] for side in witnesses.get(pair, ())}
            mask = 0
            for a in placements:
                if start[a] >= 0:
                    mask |= 1 << start[a]
            possible_portals.append(mask)
            if s.required[r] & (1 << other):
                required_portals.append(mask)
        for a, lower, upper in cuts:
            if s.domains[a] == bit:
                continue
            far = ((1 << upper) - (1 << lower)) | (1 << start[a])
            if terminals & far or any(not (mask & ~far) for mask in required_portals):
                s.restrict(a, bit, "connection_gate", f"{s.variables[a]} is the only passage from {label} to a required fragment or contact.")
            elif sum(bool(mask & ~far) for mask in possible_portals) < s.puzzle.degrees[r]:
                s.restrict(a, bit, "connection_gate", f"Without {s.variables[a]}, {label} cannot reach enough different neighbours.")


def planar_separations(s):
    lookup = {point: i for i, point in enumerate(s.puzzle.coordinates)}

    def separate(region, a, b, detail):
        pair = region, min(a, b), max(a, b)
        if pair not in s.separations:
            s.separations.add(pair)
            s.mark("planar_separation", detail, around=s.region_names[region], separated=[s.variables[a], s.variables[b]])

    for (x, y), a in lookup.items():
        square = (a, lookup.get((x+1, y)), lookup.get((x+1, y+1)), lookup.get((x, y+1)))
        if None in square:
            continue
        for u, v, side_a, side_b in (square, (square[1], square[2], square[3], square[0])):
            r = singleton(s.domains[u])
            if r is not None and s.domains[side_a] == 1 << r:
                bit = 1 << r
                if not (s.domains[v] | s.domains[side_b]) & bit:
                    separate(r, v, side_b, f"The diagonal of {s.region_names[r]} at {s.variables[u]}–{s.variables[side_a]} separates the other two corners.")

    ring = ((0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1))
    for leaf, guard in s.guards.items():
        r = singleton(s.domains[guard])
        if r is None:
            continue
        skip = (1 << leaf) | (1 << r)
        for center, (x, y) in enumerate(s.puzzle.coordinates):
            if s.domains[center] != 1 << leaf:
                continue
            around = [lookup.get((x+dx, y+dy)) for dx, dy in ring]
            for i, j in combinations(range(1, 8, 2), 2):
                a, b = around[i], around[j]
                if a is None or b is None:
                    continue
                between = list(range(i+1, j, 2))
                outside = list(range(0, i, 2)) + list(range(j+1, 8, 2))
                def guard_arc(arc):
                    return any(around[k] is not None and s.domains[around[k]] == 1 << r for k in arc)
                if not guard_arc(between) or not guard_arc(outside):
                    continue
                detail = f"A path between the corners of leaf {s.variables[center]} would cut its guard in two."
                if not (s.domains[a] | s.domains[b]) & skip:
                    separate(r, a, b, detail)
                if s.puzzle.degrees[r] == 2:
                    # The whole complement besides this leaf has only one
                    # way into the guard, hence is a single component.
                    if not s.domains[a] & skip:
                        s.restrict(b, skip, "leaf_corner", detail)
                    if not s.domains[b] & skip:
                        s.restrict(a, skip, "leaf_corner", detail)


def separated_sides(s):
    by_region = defaultdict(list)
    for r, a, b in sorted(s.separations):
        by_region[r].append((a, b))
    for r, pairs in by_region.items():
        n = len(s.puzzle.names)
        bit = 1 << r
        roots = list(range(n))

        def find(a):
            while roots[a] != a:
                roots[a] = roots[roots[a]]
                a = roots[a]
            return a

        outside = [not (mask & bit) for mask in s.domains[:n]]
        for a, b in s.puzzle.sides:
            if outside[a] and outside[b]:
                roots[find(a)] = find(b)
        for a, mask in enumerate(s.domains[:n]):
            other = singleton(mask)
            if other is not None and other != r:
                roots[find(a)] = find(s.puzzle.anchors[other])
        for a, anchor in enumerate(s.puzzle.anchors):
            if a != r:
                for b in bits(s.required[a] & ~bit):
                    roots[find(anchor)] = find(s.puzzle.anchors[b])
        exclusions = defaultdict(set)
        for a, b in pairs:
            root_a, root_b = find(a), find(b)
            if root_a == root_b:
                raise Contradiction("separated_sides", f"A path joins both sides of {s.region_names[r]}.")
            exclusions[root_a].add(root_b)
            exclusions[root_b].add(root_a)
        root_regions = defaultdict(int)
        for a, anchor in enumerate(s.puzzle.anchors):
            if a != r:
                root_regions[find(anchor)] |= 1 << a
        for root, forbidden in exclusions.items():
            for other in forbidden:
                for a in bits(root_regions[root]):
                    for b in bits(root_regions[other] & s.possible[a]):
                        s.contact(a, b, False, "separated_sides", f"{s.region_names[a]} and {s.region_names[b]} lie on opposite sides of {s.region_names[r]}.")
        for a in range(n):
            if s.domains[a] == bit:
                continue
            linked = {find(b) for b in s.puzzle.neighbors[a] if outside[b]}
            if outside[a]:
                linked.add(find(a))
            keep = s.full
            for root in linked:
                if linked & exclusions[root]:
                    keep = bit
                    break
                for other in exclusions[root]:
                    keep &= ~root_regions[other]
            s.restrict(a, keep, "separated_sides", f"{s.variables[a]} cannot join opposite sides of {s.region_names[r]}.")


def propagate(s, *, use_balance=True):
    while True:
        version = s.version
        leaf_guards(s)
        parity_and_owners(s)
        if use_balance:
            balance(s)
        degree(s)
        adjacent_owners(s)
        fragment_options(s)
        witnesses = collect_witnesses(s)
        contact_witnesses(s, witnesses)
        degree(s)
        region_paths(s, witnesses)
        planar_separations(s)
        separated_sides(s)
        contact_gates(s)
        if s.version == version:
            return
