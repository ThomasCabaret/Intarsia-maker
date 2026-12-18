# Carnet de construction d’Enceintes

Ce carnet d’archive dévoile la partition. [Ouvrir la grille et son parcours archivés](https://thomascabaret.github.io/Intarsia-maker/?archive=enceintes)

## 1. Dessiner deux enceintes emboîtées

J’ai commencé par deux bandes irrégulières. La bande du milieu devait tourner autour d’une poche centrale en restant d’un seul tenant. Dans cette poche, une bande plus petite devait s’enrouler autour d’un dernier indice. Les trois rôles sont devenus **M1** pour la frange extérieure, **L7** pour le grand tour et **H7** pour le petit tour. Les premières coordonnées concernaient des virages et des jonctions. La taille et les valeurs des indices sont venues après.

```text
                              frange M1
         ┌────── G3 ─────────────────── K3 ─────┐
         │                                      │
        E5        I5 ─ J5                       M5
         │        │     ╲                       │
        E9        I6  J6 K6                    M8
         ╲        │      │                      ╲
          G10     I7 ─ J7 ─ K7                  N9 ─ O9
           │                                          │
          G13 ─── H13 ────────────────── N13 ──────── O13
```

Le dessin simplifie les détours de cases. Les joints diagonaux J5–K6 et M8–N9 ferment les enceintes pour des déplacements orthogonaux. La connexité interne par les côtés est assurée par le reste de chaque bande. Le test d’enceinte traite même les cases découpées comme franchissables. Une exploration depuis l’extérieur ne peut rejoindre aucune case de H7 en traversant le complément de L7, ni rejoindre J6 en traversant celui de H7.

## 2. Donner des identités aux morceaux, avant leurs raccords

Dans la poche, H8 touche l’indice H7. I8 est entre deux indices 1, H8 et J8. Elle appartient donc à leur gardien commun H7. On peut transmettre cette identité à J7, puis J9, avant de fixer les passages I7 et I9. Le rapport entre identité et trajet motive la poche. L’enceinte devient visible quand les morceaux déjà nommés se rejoignent.

Dans la frange extérieure, des fragments peuvent recevoir des contraintes de sortie avant que leur gardien soit nommé. Par exemple A2 doit sortir par A3, et T5 doit sortir par S5. Le bord ouest et le bord est donnent ainsi deux groupes de points d’appui pour M1. Au milieu, retirer une porte peut empêcher L7 d’atteindre ses douze voisines possibles. E6 et K3 en donnent deux exemples. Cette fois, la porte est forcée par un **contact à réaliser**, même avant de voir la boucle entière.

## 3. Ajouter des contacts et déplacer les trajets

J’ai gardé trois passages à quatre régions dans le graphe des contacts. Les deux premiers doublent le contact entre les deux bandes extérieures à des endroits opposés. Le troisième redouble le contact entre les deux enceintes dans la poche.

| Endroit | Contact direct | Chaîne supplémentaire |
| --- | --- | --- |
| Est | M1–L7 | M1–Q9–P9–L7 |
| Ouest | M1–L7 | M1–E11–F11–L7 |
| Dans la poche | L7–H7 | L7–K12–K11–H7 |

Au moment d’insérer E11 et F11 à l’ouest, le trajet de L7 a dû quitter le passage direct en F11. Je lui ai donné le détour F10–G10–G11. Côté M1, j’ai retiré la case E10, dont la languette devenait isolée. C’est un exemple où l’ajout de contacts locaux déplace une portion de trajet global.

## 4. Tailler le plateau avec des contre-exemples

Dans un brouillon, L7 pouvait céder d’un bloc M5–M6–M7 à la région de N6. Aucun de ces transferts pris isolément n’était possible. J’ai prolongé le tracé vers M8, déplacé l’indice principal en L7 et ajouté un point de prise en M9. Cela a donné un nouveau raccord à prouver. Au nord, le déplacement de l’indice M1 à sa pointe oblige le trajet à descendre sous H1. Au sud, j’ai remonté quatre indices de bord et retaillé leurs deux extrémités. Le contour résultant contient **224 cases** et **62 indices**, dont 53 indices 1.

## 5. Vérifier la partition et retenir les étapes

```sh
python -m intarsia enceintes --depth 0 --trace enceintes-trace.json
python -m intarsia enceintes --depth 0 --no-balance
```

Les deux commandes fixent les 224 cases sans aucun essai. Les règles directes imposent chaque attribution de la trace, ce qui exclut une seconde partition. La validation finale recompte les voisins, vérifie la connexité de chaque région et construit le coloriage à deux couleurs. Les 32 étapes de la galerie regroupent la trace en conservant les changements d’identité, les contacts et les raccordements importants. Les groupes d’indices 1 donnent une texture volontairement régulière à la frange, tandis que les détours et les contacts alternatifs concentrent l’intérêt dans le centre.

Pour un futur générateur, le premier état de construction pourrait porter les enceintes, les terminaux à identifier, les coupes qui forcent leurs passages et le graphe de contacts visé. Un changement de gabarit mettrait à jour ces témoins locaux. Une fois les formes réalisées en cases, une tentative de résolution vérifierait si ces témoins suffisent à fixer la partition. En cas de blocage, un second scénario compatible renseignerait sur les sections qui restent mobiles. La surface et la densité d’indices se mesurent après ces révisions.
