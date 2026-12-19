# Intarsia-maker

Intarsia-maker contains a step-by-step player and a local deduction solver for Intarsia. Each region contains one clue, which gives the number of distinct regions it touches by a side. The entire region graph must be two-colourable.

## Puzzles and sources

| Solver name | Player tab | Source |
| --- | --- | --- |
| `example` | Exemple | Phistomefel's shared 6 × 6 example in [Bodyguards](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9O) and [Secret](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9Q) |
| `bodyguards` | Problème 1 | [Intarsia #1 (Bodyguards) by Phistomefel](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9O) |
| `secret` | Problème 2 | [Intarsia #2 (Secret) by Phistomefel](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9Q) |

## Local solver

Run these commands from the repository root with Python 3.10 or later. The solver uses only the standard library.

```sh
python -m intarsia example --depth 0
python -m intarsia bodyguards
python -m intarsia secret --trace secret-trace.json
```

The terminal shows the number of fixed cells, the number of probes, the deepest assumption reached, and the board. Coordinates such as `A1` name the region by the location of its clue. A `.` marks a cell with multiple possible owners, and `#` marks a position outside the board. The command exits with 0 for a validated solution, 1 for a stalled run or a contradiction, and 2 for invalid input or an I/O error.

| Puzzle | Direct deductions (`--depth 0`) | Default (`--depth 1`) |
| --- | --- | --- |
| Example | Solved | Solved |
| Bodyguards | Stalls | Solved |
| Secret | Stalls | Solved |
| Enceintes (archive) | Solved | Solved |

The solver applies direct rules until they stop producing new facts. At depth 1 it can test an assumption, apply direct rules inside that trial, and keep the opposite fact if a contradiction occurs. It can repeat this at the main level, with each new trial starting from the current deductions. Set `--depth 0` to disable trials or increase the limit to permit nested trials. `--max-probes` caps the total trials at 64 by default. A completed trial can supply a validated solution, with any surviving assumptions explicitly recorded in its trace. For Enceintes, direct rules force every assignment, which establishes uniqueness. The bounded solver does not enumerate alternative solutions.

`--trace` exports a JSON document with the input grid, the resulting annotations, and the ordered deductions. Each step has a rule identifier, a readable explanation, and the annotation it adds. Refutations include the temporary trial and the contradiction. The same trace is available for partial results. The Enceintes walkthrough groups the generated deductions into 32 annotated steps.

### Annotation state and rules

- **Ownership.** Each cell has a set of possible clue identities. A singleton fixes the identity. Same-owner and different-owner relations can also link cells before their identities are fixed. A degree-one region has a symbolic guard with its own owner domain.
- **Contacts.** Required and possible neighbours are tracked separately. A crossing between different regions needs a possible contact. A contact needs a supporting side, and the number of distinct contacts must match the clue.
- **Two-colour parity.** An island stores two relative classes. Each unlinked island can flip independently. A new equality or contact joins islands with the appropriate relative parity. A conflicting join is a contradiction. This uses two global colours throughout, including when a partial state has several islands.
- **Connectivity and separation.** The solver checks which cells can reach their clues, which passages must carry a connection, and which contacts a fragment needs to connect. Local planar witnesses can also establish that two cells lie in different components of the complement of a region.
- **Arithmetic.** Each global colour has the same sum of clue values. A bitset tracks attainable sums and class sizes as the parity islands flip. This recovers the opening parity in Secret. Use `--no-balance` to disable this rule while keeping local parity checks active.

The manual walkthroughs also use ordered walks in the contact graph and more general planar or boundary witnesses. The solver currently automates connectivity cuts and specific local planar witnesses. See the [deduction notes](formalisation.md) for the broader rule taxonomy.

### Your own grid

Save a JSON file with equally wide, space-separated rows. Use a nonnegative integer for each clue, `.` for an empty cell and `#` outside the board. The playable cells must be connected by sides.

```json
{
  "name": "Small grid",
  "grid": ["1 .", "# 1"]
}
```

```sh
python -m intarsia my-grid.json --trace my-trace.json
python -m unittest discover -s tests
```

## Step-by-step player

Open `index.html` in a browser to use the player offline. **Suivant** shows the next deduction and its marks, **Précédent** goes back, and the **Étape** slider jumps to a step. Each tab remembers its position while the page is open. [Open the GitHub Pages demo](https://thomascabaret.github.io/Intarsia-maker/)

## Construction workshop and archive

Retours specifies the deductions that should create the route. Its compact trial forces a split in A, identifies a distant fragment of R, and fixes a separate eastern terminal for A. The sketch shows the resulting enclosure and a nested mechanism. The puzzle still has multiple solutions. [Open Retours](https://thomascabaret.github.io/Intarsia-maker/atelier/retours.html) · [Read the construction notes](atelier/retours.md)

Tressage starts with a single winding region that separates three pockets. The workshop reveals their subdivisions before rasterising the design. Its 17 × 14 trial preserves the 16 intended contacts and has multiple solutions. [Open Tressage](https://thomascabaret.github.io/Intarsia-maker/atelier/tressage.html) · [Read the construction notes](atelier/tressage.md)

Sillage is a work in progress on a full 17 × 14 board. The workshop pairs the continuous drawing with the rasterised board across four revisions. It shows the deductions already supported by the clues and a concrete second partition. [Open the construction workshop](https://thomascabaret.github.io/Intarsia-maker/atelier/) · [Read the construction notes](atelier/README.md)

Enceintes is preserved with its 32-step walkthrough and remains available through `python -m intarsia enceintes`. [Open the archived walkthrough](https://thomascabaret.github.io/Intarsia-maker/?archive=enceintes) · [Read the archived construction notes](archives/construction-enceintes.md)

### Enable GitHub Pages

1. Open the repository settings for Pages. [Pages settings](https://github.com/ThomasCabaret/Intarsia-maker/settings/pages)
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then click **Save**.
4. Wait for the deployment. The published address appears in the Pages settings.

Subsequent pushes to `main` update the site. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Roadmap

1. Refine the deduction taxonomy and record checkable evidence for each rule.
2. Use the solver trace in the player and extend the direct rule library on additional grids.
3. Build a generator that checks uniqueness and uses the deduction trace to assess difficulty.
