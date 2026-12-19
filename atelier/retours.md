# Retours, des amorces au grand trajet

[Ouvrir l’atelier](https://thomascabaret.github.io/Intarsia-maker/atelier/retours.html). Il s’ouvre aussi hors ligne depuis `atelier/retours.html`.

## Au niveau du plan

J’ai dessiné A comme une région qui doit partir de deux côtés d’un coin fermé, faire le tour d’une poche ouest et rejoindre un autre fragment au bord est. Les numéros situent les trois amorces. Les lettres identifient les régions indépendamment de leurs futurs indices.

| Emplacement | Fait à produire localement | Conséquence sur le trajet |
| --- | --- | --- |
| Nord-ouest, au bord | Un petit gardienage révèle un fragment d’A de l’autre côté d’un coin occupé par deux régions distinctes. | Le fragment ne peut pas aller droit à son indice. A descend le long du bord. |
| Poche ouest | Une case sans indice touche trois régions. Le budget d’A est trop petit pour les absorber en plus de ses contacts déjà connus. | La case est un fragment de R. R doit s’étendre jusqu’à elle. Le premier tour d’A doit descendre assez bas pour passer autour de cette extension. |
| Bord est | Une chaîne de régions de degré deux a tous ses contacts. Ses comptes, combinés avec ceux de l’ouest, imposent les derniers voisins d’A. | Entre deux régions qui ne peuvent se toucher, un morcellement local révèle A. Il doit sortir par son unique bouche disponible. |

Le mécanisme de l’ouest est récursif. On cherche la région qui contient le fragment à l’intérieur même de l’obstacle qu’A doit contourner. Dans la poche est, il y a quatre niveaux de contact, **A–S–T–U–W**. Les trois derniers se referment successivement contre le bord. La chaîne sert aussi à éliminer des contacts concurrents pour le fragment d’A situé plus bas à l’est.

## Placer les témoins sur la grille

La transposition utilise un rectangle plein de **17 × 14** avec **13 indices**. Le plan continu et la partition visée ont le même graphe de contacts. Les règles ci-dessous passent à profondeur 0, bilan arithmétique désactivé.

**1. Le coin.** A porte son indice en B1. P, le `1` en C1, touche A. C2, au-dessous de P, touche également R en B2. Si C2 prolongeait P, P toucherait R en plus d’A. C2 appartient donc à A. B1 a pour seule sortie A1. Le solveur force ensuite le premier tronçon A2–A3–A4 le long du bord.

**2. L’intérieur de R.** E7 touche L en D7, M en E8 et Q en E6. L et M ont la même couleur, car elles touchent N en D8. E7 ne peut être ni L ni M. N a déjà ses deux contacts et Q est un `1`, donc E7 ne peut être ni N ni Q. Le propriétaire doit pouvoir toucher L, M et Q. Les deux candidats de degré au moins trois sont A et R. A touche déjà P et R. Lui donner E7 lui imposerait cinq voisines pour un indice `4`. E7 est donc R.

**Le minimum de profondeur du tour.** Prenons un chemin simple de B1 à C2 dans A. En le fermant par la petite diagonale B1–C2, on obtient une courbe simple. L’autre diagonale, C1–B2, la traverse exactement une fois. C1 est sur la rangée du bord, du côté extérieur. B2 est donc à l’intérieur. Le chemin de R de B2 à E7 ne peut traverser ni un côté du tour d’A, ni sa diagonale. E7 doit rester à l’intérieur, ce qui impose au trajet d’A de descendre **au moins jusqu’à la ligne 8**. La partition visée dessine un tour qui descend jusqu’à la ligne 14. La profondeur exacte reste à déterminer par les indices.

**3. Le bord est.** U en Q9 touche W en Q8 et T en Q10. T touche aussi S en Q11. U et T ont leurs deux contacts. V en Q13 touche Z en Q14. À l’ouest, l’attribution d’E7 a fermé les comptes du petit groupe autour de R. A touche déjà P et R, et les deux seules places encore disponibles pour A sont chez S et V. S et V sont donc saturées et ne peuvent se toucher. Q12 est entre leurs indices. Elle ne peut prolonger ni S ni V, et Z ne pourrait toucher S. Q12 est A. Le bord étant à l’est et les deux indices au nord et au sud, **P12** est son unique sortie.

## Mesurer les glissements plutôt que valider un dessin seul

Le bord ouest et l’amorce de Q12 commencent par des trajets d’une case de large. Deux alternatives valides montrent où la largeur ou le placement des indices laissent un degré de liberté. En C3, A peut céder la case à R, ce qui déplace son retour. En J4, U peut céder la case à T. Les deux partitions alternatives sont vérifiées avec les règles complètes. Rétrécir une frontière dans le dessin sans changer les indices laisserait ces mêmes alternatives accessibles.

Le solveur direct fixe **24 cases sur 238**. Les trois amorces et la borne de descente sont établies. La grille admet plusieurs partitions, et le retour complet d’A ainsi que les frontières des bandes internes restent mobiles. Un deuxième terminal plus bas dans R repousserait la borne de descente. Le transfert en C3 fournit un test distinct pour cette révision.

La source géométrique et les placements sont dans `retours.py`. Shapely intervient seulement à la régénération des fichiers du navigateur.

```sh
python -m atelier.retours
python -m intarsia atelier/retours.json --depth 0 --no-balance
```
