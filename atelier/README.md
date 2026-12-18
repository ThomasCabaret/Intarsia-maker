# Sillage, essai de construction

[Ouvrir l’atelier](https://thomascabaret.github.io/Intarsia-maker/atelier/). On peut aussi ouvrir `atelier/index.html` hors ligne. Les vues **Partition visée** et **Autre partition** dévoilent deux solutions du même énoncé.

## Dessiner des dépendances avant de poser les indices

Le tracé continu porte des séparatrices, des poches et leurs croisements. Le raccord de l’est doit d’abord donner une identité à des morceaux le long de la grande poche. Un morceau distant de la même région doit ensuite servir de second terminal. La poche doit faire obstacle à leur réunion directe, laissant un couloir entre son contour et le bord. À l’intérieur, une subdivision plus petite met en place des régions susceptibles de reprendre ce rôle à une deuxième échelle. Le verrou de l’ouest lie l’extérieur et l’intérieur de la grande poche par un contact direct et une seconde chaîne de contacts.

Dans l’atelier, le réseau se lit de gauche à droite. Les deux séparatrices traversent les poches et leurs croisements sont conservés à la discrétisation. Les contours colorés sont des frontières entre ensembles de régions. Le raccord de M7 à K3 par L7, L6, L5, K5 et K4 apparaît en pointillés dans les deux dernières versions. Sa nécessité reste à établir.

| Révision | Changement géométrique ou logique | Résultat observé |
| --- | --- | --- |
| Emboîter les poches | Placer une poche principale, une subdivision et deux mécanismes latéraux sur un rectangle plein. | 17 indices. Le petit îlot ouest n’a qu’un contact et sa frontière peut se déplacer sans conséquence. |
| Accrocher le verrou ouest | Déplacer le petit contour pour qu’il traverse la frontière de la poche. | 18 indices, aucun `1`. Deux régions forment un second trajet dans le graphe des contacts au lieu de l’îlot terminal. |
| Armer le raccord est | Déplacer l’indice J7 en K8 sur la même face, près du croisement en L8. | Le contact K8–L8 est visible dès l’énoncé. Le solveur fixe L7 et M7 dans L8, puis L9 et L10 dans M10. Avant le déplacement, il fixait seulement L9 parmi ces quatre cases. |
| Resserrer le bord nord | Rapprocher la poche d’une rangée, en conservant toutes les cases du rectangle. | Les transferts G1 et H1 sont éliminés. O10 peut encore passer de N9 à N10. |

La grille finale contient 238 cases, 18 indices et aucun trou. Les quatre cases déduites à l’est sont encore proches des indices. Le terminal distant K3, prévu dans L8, peut passer dans N7 dans une autre partition valide. C’est le premier raccord global qui manque. La subdivision intérieure existe dans le dessin et la grille, mais aucun déclencheur issu de l’enceinte extérieure ne la force encore.

## Utiliser une variante comme témoin de révision

Le diagnostic tente le transfert d’une case libre vers une région qu’elle touche. Il valide avec les règles complètes chaque partition obtenue. La dernière grille admet 62 de ces transferts. Le resserrement nord résout les deux glissements ciblés et ouvre d’autres possibilités ailleurs. Le total passe de 61 à 62, d’où l’intérêt de suivre la position et la fonction des variantes. Ce diagnostic ne recense pas les variantes où plusieurs cases doivent changer ensemble.

À terme, un générateur pourrait garder pour chaque raccord deux terminaux, les régions de part et d’autre de l’obstacle et la coupe qui rend le passage nécessaire. Après chaque morphologie locale, on vérifierait quels terminaux sont réellement imposés par l’énoncé, puis on conserverait un contre-exemple pour chacun de ceux qui restent mobiles. Dans cette ébauche, K3 est un témoin plus instructif qu’une case extérieure interchangeable, car son déplacement défait précisément le raccord visé.

Depuis la racine du dépôt, ces commandes régénèrent les vues et vérifient la grille compacte.

```sh
python -m atelier.sillage
python -m intarsia atelier/sillage.json --depth 0
```

Le solveur s’arrête à 22 cases attribuées sur 238, dont les 18 indices. Les deux partitions affichées sont validées indépendamment. La grille s’arrête au stade d’essai de construction.
