# Tressage, construction par régions

[Voir le plan et l’essai sur grille](https://thomascabaret.github.io/Intarsia-maker/atelier/tressage.html). Le même atelier s’ouvre hors ligne avec `atelier/tressage.html`.

## Construire les bras d’A

A forme une seule région. Son retour ouest ferme une poche intérieure, et deux bras s’étirent jusqu’au bord de part et d’autre de la poche nord. Le passage entre nord et est rejoint le bord supérieur droit. Le dernier bras repart du centre, longe la partie basse de la poche est et retrouve le bord à droite. En retirant A, la carte se sépare exactement en trois composantes. Les pointillés du dessin suivent des chemins entièrement contenus dans A.

| Poche | Régions | Contacts avec A |
| --- | --- | --- |
| Ouest, fermée | B, C, D, E | B |
| Nord, ouverte sur le bord | F, G, H, I | F |
| Est, ouverte sur le bord | K, L, M, N, O | K |

## Redessiner l’intérieur des poches

Au nord, F descend entre A et H, passe sous H puis remonte de l’autre côté. G occupe l’ouverture, I forme la jonction entre G et H. Les contacts utiles dessinent le cycle F–G–I–H–F. I reste dans la poche et ne touche ni F ni A.

À l’est, K reprend l’idée du retour à plus petite échelle. K enveloppe le triplet L–N–M puis referme un second tour autour d’O. Les deux tours appartiennent à K et sont reliés près du col. Dans le triplet, les deux croissants L et M prennent N entre eux. À l’ouest, B entoure un cœur C–E–D plus petit et se raccorde le long de la face interne d’A. L’ordre dans lequel ces ensembles sont dessinés est indépendant des indices.

## Discrétiser puis tester les déclencheurs

Le prélèvement au centre des cases apporte des contacts indésirables et coupe des anneaux aux jonctions diagonales. J’ai repris les cols sur le maillage sans découper de case. On retrouve les **14 régions connexes**, les **16 contacts** et les **trois composantes du complément d’A** sur un rectangle de **17 × 14**. La carte et la grille conservent les mêmes noms de région.

La première amorce expérimentale est au nord. L’indice de F est en H5. Le filtrage des propriétaires impose F en H3, qui est alors un fragment distant. Le test de connexité impose ensuite H4. À l’ouest, le compte des contacts force aussi E5 à rejoindre B. À l’est, O est le seul indice `1` et touche directement l’indice de K en O6. Ce contact identifie un gardien au bord d’une des deux poches de K.

Le solveur direct fixe **17 cases sur 238**, dont les 14 indices. L’amorce de F raccorde deux fragments, mais les indices ne forcent pas encore le grand parcours d’A. Par exemple, N6 peut appartenir à A ou à K dans deux partitions valides, affichées côte à côte avec le même plan. Dans la partition visée, retirer L7 coupe A. Une prochaine révision devrait produire ce même témoin à partir des indices, avant de chercher à fixer le reste du tour.

Le dessin source se trouve dans `tressage.py`. La régénération géométrique utilise Shapely. Le navigateur et le solveur lisent les fichiers déjà générés.

```sh
python -m atelier.tressage
python -m intarsia atelier/tressage.json --depth 0
```
