# Formalisation des déductions d’Intarsia

Cette note prend les 50 étapes de [Bodyguards](pas-a-pas.js) comme cas d’étude. Elle propose un état annoté et des schémas de déduction que l’on pourrait rejouer dans un futur solveur. Un pas du lecteur peut regrouper plusieurs applications élémentaires. Les numéros ci-dessous renvoient au curseur du [lecteur](index.html).

## 1. Ce que décrit une solution

Le plateau est un graphe `G` dont les sommets sont les cases et les arêtes les côtés communs. Chaque indice donne un identifiant de région. `R_K4` désigne la région dont l’indice est dans la case `K4`. `o(x)` est le propriétaire de la case `x`.

1. Chaque case a exactement un propriétaire. La case d’un indice appartient à sa propre région, et les cases de chaque région sont connexes dans `G`.
2. Deux régions distinctes se touchent si et seulement si une arête de `G` joint une case de l’une à une case de l’autre. Ce contact compte une fois, quel que soit le nombre de côtés partagés. Le degré de chaque région dans le graphe des contacts est la valeur de son indice.
3. Le graphe des contacts est biparti. On peut associer un bit `p(r)` à chaque région et imposer des bits opposés aux régions qui se touchent.

Au départ, le domaine d’une case vide contient tous les identifiants, et celui d’une case à indice ne contient que son identifiant. Une déduction validée ajoute un fait vrai dans toutes les solutions compatibles avec l’état avant le pas. Elle resserre les domaines inscrits sans écarter de solution. Le lecteur peut regrouper plusieurs faits dans une étape et rejouer des hypothèses dans un état temporaire.

## 2. Le support d’annotation

| Objet | Annotation logique | Exemple dans le parcours |
| --- | --- | --- |
| Identité possible | `o(x) ∈ D`, avec retrait d’un candidat `o(x) ≠ r` et attribution `o(x) = r` quand le domaine devient singleton. On peut aussi donner un domaine à un propriétaire symbolique. | `α ∈ {R_K4, R_M7}` à l’étape 4. `o(L7) ∈ {R_M7, R_K7}` à l’étape 19. |
| Même région ou régions distinctes | `o(x) = o(y)` ou `o(x) ≠ o(y)`. Les deux relations ont un sens même si aucun des propriétaires n’est identifié. Sur une arête du plateau, elles représentent respectivement un passage intérieur et une frontière certaine. | F6 et G7 ont le même propriétaire `γ` dès l’étape 2. Il faut attendre l’étape 10 pour écrire `γ = R_F5`. |
| Parité relative | `p(o(x)) ⊕ p(o(y)) = 0 ou 1`. Une relation peut aussi porter sur des régions identifiées ou des propriétaires symboliques. | Puisque C2 et `β` touchent `α`, leurs parités coïncident. On sait séparément que C2 et `β` sont distinctes, donc on peut exclure leur contact. Étapes 3–4 et 12. |
| Contact entre régions | Pour une paire distincte, l’état est **forcé**, **interdit** ou **ouvert**. Les deux premiers états sont des faits. Un contact forcé peut attendre la localisation de son côté témoin. | L’étape 18 établit le contact M7–K7 alors que L7 reste ouverte. |
| Contrainte entre plusieurs marques | Une disjonction, une implication ou un petit ensemble de combinaisons admises. Les domaines de chaque case restent consultables séparément. | À l’étape 20, `o(K6) = R_M7 ∨ o(J7) = R_M7`. À l’étape 33, L6 et L8 se partagent exactement les deux propriétaires M7 et K7. |
| Contrainte de raccordement ou de position | Un fragment doit atteindre son indice ou un autre fragment. On peut conserver une coupe, un ensemble de sorties, ou une exclusion de position établie par un séparateur. | Le bloc de F2 doit sortir par H5 à l’étape 24. C2 et son second voisin sont exclus du bord à l’étape 13, fait réutilisé à l’étape 28. |

### Identités anonymes, fragments et îlots de parité

- **Un nom anonyme représente une identité inconnue.** `α` et `β` peuvent désigner la même région jusqu’à la preuve de `α ≠ β`. Deux fragments distants peuvent partager une identité bien avant que leur raccord soit tracé. L’intersection de leurs domaines est une conséquence de l’égalité. L’intersection, à elle seule, ne prouve aucune égalité.
- **Un fragment est géométrique.** C’est un bloc connexe de cases déjà réunies avec certitude. Il peut être une partie d’une classe d’égalité plus large. Un bloc sans indice doit rejoindre une ancre compatible ou un autre morceau dont on sait qu’il partage son propriétaire. Un bloc qui contient déjà son indice peut encore devoir sortir pour rejoindre un autre fragment ou réaliser un contact exigé.
- **Un îlot de parité regroupe des objets reliés par des relations pair/impair.** On peut afficher `+` et `−` dans un îlot. Le choix du premier signe est arbitraire et se retourne dans l’îlot entier. Deux îlots sans relation peuvent être retournés indépendamment. Quand une contrainte les relie, elle fixe leur orientation relative. Une boucle de relations dont le XOR vaut `1` est contradictoire.
- **Identité, parité et contact ont des conséquences différentes.** L’égalité d’identité implique l’égalité de parité. Deux parités égales n’impliquent aucune égalité d’identité sur des cases éloignées. Sur deux cases adjacentes, leur égalité de parité les force dans la même région. On obtient une contradiction si les identités sont déjà prouvées distinctes. Deux parités opposées sont compatibles avec un contact du point de vue de la parité, et d’autres contraintes peuvent encore l’interdire.

### Ce qu’il faut conserver

Dans un premier modèle, je conserverais les domaines des cases et des propriétaires symboliques, les égalités et séparations d’identité, les relations de parité, les statuts de contact et les contraintes corrélées effectivement produites. Les fragments, listes de voisins, frontières possibles, distances et coupes peuvent être calculés à partir de ces faits. Lorsqu’une étape repose sur l’un de ces objets, la preuve garde son témoin, par exemple la liste des cases de frontière écartées. Une contrainte de sortie ou de position qui doit servir plus tard est enregistrée comme fait dérivé.

Les listes de candidats et les candidats barrés peuvent se déduire d’un même domaine et de son historique. Compter les contacts forcés demande de regrouper les noms déjà égaux et de justifier que les voisins comptés sont distincts. Trois noms différents dans le carnet ne suffisent pas à compter trois voisins.

Pour l’affichage, je proposerais une lettre ou une coordonnée pour l’identité, un trait pour une frontière certaine, des candidats pour une case consultée, et un motif ou un signe distinct pour la parité relative. Une sélection peut révéler une contrainte commune à plusieurs cases sans encombrer chacune. Les nouvelles marques, les cases citées et les hypothèses provisoires sont des informations de présentation. Dans le lecteur actuel, `set` et `aliases` consignent surtout des identités, `note` reste du texte libre et `support` indique les cases à surligner. Au sens de cette note, le support couvre aussi les faits qui n’ont aujourd’hui qu’une explication textuelle.

## 3. Une forme commune pour les règles

Une application indique **les prémisses** déjà établies, **le témoin** qui permet de vérifier le raisonnement et **la conclusion** à ajouter. Elle peut aussi aboutir à une contradiction dans une branche. Le témoin précise par exemple un côté commun, une liste de voisins distincts, un chemin, une coupe ou le détail d’un petit tableau de cas. Le vérificateur doit pouvoir relire ce témoin dans l’état avant la déduction. Plusieurs applications peuvent être regroupées derrière un clic.

L’étape 24 se décomposerait ainsi pour sa première attribution. `K4` dans l’identifiant `R_K4` désigne la région, et `K4` dans une liste de cases désigne la coordonnée de l’indice.

```text
règle        sortie d’un fragment
prémisses    [F1 F2 F3 F4 G2 G4 H3 H4] appartient à R_K4
             l’ancre K4 est hors de ce fragment
témoin       frontière par côtés du fragment
             chaque sortie est exclue pour R_K4, sauf H5
conclusion   o(H5) = R_K4
```

La même étape applique ensuite une règle de contact pour attribuer H6 à F5, puis reprend la règle de sortie pour I5. Les étapes 17–18 se décrivent elles aussi dans cette forme. Le témoin contient l’hypothèse `M7 et K7 ne se touchent pas`, deux trajets de quatre pas et la coupe qui isole J6. La conclusion sans hypothèse est le contact M7–K7. Les propriétaires posés dans la branche sont effacés.

## 4. Les familles de déductions

### A — Filtrer les identités et les relations locales

Pour deux cases adjacentes et deux candidats `r`, `s`, le couple est permis si `r = s` respecte les contraintes d’identité, ou si `r ≠ s` et leur contact reste possible. Si un candidat n’a plus aucun partenaire permis dans le domaine de l’autre case, on le retire. Une égalité propage l’intersection des domaines, et une séparation écarte un propriétaire déjà fixé du côté opposé. Sur les relations de parité, on compose les XOR et on retire les couples incompatibles.

Si une case borde deux régions distinctes de même parité, son propriétaire doit être un voisin commun. Si elle borde deux régions de parités opposées, elle doit appartenir à l’une d’elles : une troisième région devrait prendre la parité opposée à chacune. Ce sont deux réductions du même test de couples. Les étapes 9, 11 et 33 les utilisent.

### B — Compter les voisins et exploiter leurs témoins

Pour une région d’indice `d`, soient `F` ses voisins forcés et `P` un ensemble de voisins encore possibles, avec `F ⊆ P`. La règle de degré donne `|F| ≤ d ≤ |P|`. Avec `|F| = d`, on interdit tout nouveau voisin. Avec `|P| = d`, on force tout `P`. Pour une identité anonyme, un minimum de `k` voisins mutuellement distincts élimine les indices inférieurs à `k`.

Un 1 est le cas où le seul contact peut être nommé avant d’être identifié. Une case voisine du 1 est soit dans sa région, soit dans celle de son gardien. Deux 1 distincts ne peuvent pas se toucher s’il existe d’autres régions sur un plateau connexe, car ils formeraient alors une composante isolée. C’est le début de l’étape 2.

Pour lier ce budget au plateau, on garde les côtés encore compatibles avec un contact. Un contact exigé impose que l’un de ces côtés le réalise. Un dernier côté possible identifie ses deux extrémités si l’orientation est connue. La preuve que deux régions se touchent et la preuve de l’endroit où elles se touchent peuvent ainsi arriver à des étapes différentes.

### C — Raccorder par une sortie, une coupe ou un passage obligé

Pour un identifiant `r`, on considère le graphe formé des cases qui peuvent encore appartenir à `r`, reliées par les côtés non interdits pour cette région. Ce graphe doit contenir la future région. Il peut inclure des chemins incompatibles avec d’autres contraintes. Un candidat `r` peut être retiré d’une case que l’indice de `r` ne peut plus atteindre. Si deux terminaux obligatoires sont coupés, l’état est impossible. Si toute connexion passe par une case `x`, `x` appartient à `r`.

La **sortie unique** est la version locale de ce dernier cas. Avec plusieurs sorties, on peut retenir la disjonction « au moins une est à `r` » ou agrandir le fragment étudié pour montrer que certaines sorties sont des impasses. L’étape 47 applique ce principe à une branche entière de K7. Pour une identité encore anonyme, une sortie est forcée si elle est nécessaire pour toutes les ancres encore possibles. Dans le graphe des régions, le même principe permet de rejeter un groupe de régions saturé et isolé, ou de forcer le seul contact qui peut traverser une coupe.

**Le masque de passages de Secret.** Dès l’étape 7, Y a trois fragments et ses trois voisins sont connus. Un premier masque exclut les autres indices et leurs voisins orthogonaux. La saturation d’une autre région affine ce masque, même quand les propriétaires des cases intermédiaires sont ouverts. Par exemple, K3 est du côté de D2, mais ne peut appartenir à D2 car elle touche K4. Elle ne peut appartenir à aucun autre voisin de Y, donc Y ne peut pas passer en K2.

Le lecteur conserve ces exclusions sous la forme `exclude[identité] = cases ajoutées au masque`. La propriété `showExclusions` sélectionne le masque à surligner pour une étape. Une exclusion est un fait négatif cumulatif. Une case hors du masque n’appartient pas pour autant à la région. Les raccords provisoires ou les sorties alternatives restent dans les notes de l’étape. Par exemple, à partir de O3, un passage par O4 et un détour par P3 restent ouverts jusqu’au passage obligé en O5. Le témoin d’une déduction comme O5 est la poche encore atteignable lorsqu’on retire O5 et la frontière qui l’empêche de rejoindre un autre fragment. Le même test vaut pour une case à la sortie d’un fragment et pour une coupe éloignée de ses deux extrémités.

Le parcours réutilise ensuite le test dans l’autre sens. Sans le contact B2–S9, les deux derniers passages qui sortent de la poche de B2 au sud-est sont interdits. On force donc le **contact** avant de forcer les cases qui le réalisent. Plus loin, on écarte le passage par T8 parce qu’il enfermerait S9 avec trop peu de voisins positifs. T8 pourrait encore être une impasse de B2. C’est la parité établie à l’étape suivante qui exclut cette attribution en elle-même. Ces cas justifient de stocker séparément les exclusions de cases, les contraintes sur un raccord et les contacts de régions.

### D — Projeter un trajet de cases dans le graphe des régions

Sur un trajet de `n` pas entre deux cases, la suite des propriétaires peut répéter une région ou changer par un contact. Après suppression des répétitions immédiates, elle est une marche dans le graphe des régions. La distance entre les deux régions ne dépasse donc jamais `n`. La distance calculée dans un graphe qui contient tous les contacts encore possibles est déjà une borne inférieure utilisable.

Si cette borne vaut `n`, aucun pas ne peut répéter le même propriétaire. Lorsque les marches de longueur admissible sont connues, on reporte les propriétaires possibles à chaque position, ainsi que les corrélations nécessaires. La parité des deux régions borne aussi la parité du nombre de changements, ce qui explique le doublon unique de l’étape 19. Pour un trajet donné, on peut filtrer les couples successifs dans les deux sens, sans explorer de grandes partitions. À l’étape 21, P4 et O6 sont à trois pas sur la grille et l’hypothèse examinée leur imposerait au moins quatre changements de région.

### E — Utiliser les invariants du graphe des régions

La somme des indices donne deux fois le nombre de contacts. Le graphe est connexe quand le plateau est connexe. Son nombre de cycles indépendants vaut alors `nombre de contacts − nombre de régions + 1`. Ici, `18 − 18 + 1 = 1`, et le cycle est pair. On peut retirer les feuilles du graphe pour resserrer les candidats au cycle sans supprimer de case du plateau. Les sommes de degrés des deux classes de parité doivent aussi coïncider dans tout graphe biparti connu ou dans celui qui reste après l’élagage. Les étapes 1, 14 et 22 exploitent ces contraintes.

### F — Exploiter la géométrie planaire et le bord

Un chemin de cases d’une région peut, avec un arc du bord, séparer deux positions du plateau. Il faut fournir l’ordre des terminaux, les côtés de la séparation et une justification que la région du chemin doit réellement se raccorder. L’étape 13 déduit une exclusion du bord pour C2 et son second voisin. L’étape 8 utilise une boucle autour de J3 pour empêcher la séparation des morceaux de H2. Les étapes 40 et 42 utilisent plutôt des barrières de cases exclues et des coupes du plateau. Ces dernières peuvent relever de C si l’ensemble des cases admissibles et les terminaux sont déjà explicites.

L’étape 16 relie les deux graphes. Dans un plateau où les tours de carrés `2 × 2` engendrent les cycles du graphe des cases, un cycle du graphe des régions se relève en une marche fermée de cases, grâce à la connexité interne des régions. En projetant une décomposition de cette marche modulo 2, les petits tours qui repassent sur les mêmes contacts s’annulent. En présence du cycle unique de Bodyguards, il doit rester au moins un carré avec quatre régions distinctes, qui matérialise ce cycle. Sur un plateau troué, il faut aussi considérer les tours de trous. Avec plusieurs cycles, cette preuve ne donne pas une longueur de quatre à chacun d’eux.

### Le raisonnement par cas compose les familles

Une hypothèse locale ouvre un état temporaire. Si quelques applications rendent la branche impossible, on conserve sa négation. Si une conclusion apparaît dans chaque branche d’une alternative exhaustive, on la conserve sans condition. Sinon, le résultat reste une implication ou une disjonction. Les étapes 17–18, 38, 41 et 47 combinent des règles ordinaires sous une hypothèse. Les étapes 23 et 34 conservent une conclusion conditionnelle. L’isolement de J6 à l’étape 18 et celui du bloc de droite à l’étape 47 ont la même nature, avec des témoins de coupe de tailles différentes.

## 5. Relecture des étapes

Les lettres indiquent les familles ci-dessus. « Cas » désigne une composition sous hypothèse. Ce tableau classe le raisonnement dominant de chaque groupe et les faits qu’il transmet aux étapes suivantes.

| Étapes | Familles | Fait ou contrainte transmis |
| --- | --- | --- |
| 0–1 | Initialisation, E | Ancres, valeurs des indices, graphe connexe à un cycle. |
| 2–4 | A, B, C | Gardiens anonymes, égalités et séparations d’identité, `α` et `β` réduits aux deux 5. |
| 5–7 | A, B, C | Raccordements au bord, attribution de H2, identification de `α` et `β`. |
| 8 | F, C | Fermeture de deux coins de H2 et sorties forcées de β. |
| 9–12 | A, B, C | Identification de `γ`, comptes saturés, premières cases du couloir de C2. |
| 13–14 | F, E | C2 à l’intérieur de la boucle, candidats au cycle et contraintes de parité après élagage. |
| 15–16 | A, B, E, F | Dernier contact de M7 encore ouvert, cycle de longueur quatre. |
| 17–18 | Cas, D, A, C | Le refus du contact M7–K7 force une coupe impossible autour de J6. |
| 19–20 | D, A, C | Domaines de la ligne 7 et de la colonne K, lien entre K6 et J7. |
| 21–23 | D, cas, E | P4 exclu comme voisin de C2, deux formes du cycle et implications conditionnelles. |
| 24–27 | C, A, B, D | H5, puis des raccords alternés propagent quatre fronts le long du couloir. |
| 28–32 | F, C, A, B, D | Couloir inférieur, K10 comme second voisin de C2, traduction du contact par des cases. |
| 33–34 | C, A, D, cas | L6 et L8 se partagent deux propriétaires, implications sur les prochains raccords. |
| 35–39 | C, A, B, cas | L9 relie C2, K7 atteint O6, les morceaux de K4 se rejoignent. |
| 40–43 | C, A, B, D, cas | Contournement du 1 P4, ordre des contacts du cycle, exclusions à deux pas de P9. |
| 44–46 | D, C, A, B | Raccords inférieurs et contact P9–O6 localisé à l’ouest. |
| 47–50 | Cas, C, A, D | Impasse conditionnelle de K7, raccord du bord supérieur, derniers propriétaires. |

## 6. Périmètre d’un premier prototype

Je commencerais par les domaines, les relations et le graphe de contacts, avec des preuves élémentaires pour A, B et la sortie unique de C. Le test serait de rejouer **24 → H5, H6, I5** et le partage **L6/L8** sans encoder les coordonnées dans les règles elles-mêmes. Ensuite, le graphe des cases admissibles et la projection de trajets permettraient de rejouer **17–18 → contact M7–K7** avec une branche courte. Les témoins topologiques des étapes 8, 13 et 16 peuvent commencer comme lemmes explicites dont on vérifie les hypothèses. Trouver automatiquement ces témoins est une question distincte de vérifier leur validité.

Le parcours fournit ainsi un jeu d’exemples et de preuves à reproduire. Il reste à tester la granularité sur d’autres grilles, notamment des plateaux troués et des graphes de régions à plusieurs cycles. Pour le futur générateur, la trace pourra mesurer les familles et la taille des preuves mobilisées. La vérification d’unicité d’une grille candidate est un autre critère que la capacité du solveur explicable à avancer sur cette grille.

## 7. Correspondance avec le solveur Python

Chaque case et chaque gardien symbolique possède un domaine de propriétaires. Le domaine représente aussi le masque de passages d’une région. Retirer cette région des candidats d’une case exclut le passage, et un domaine réduit à cette seule région impose le passage par cette case. Les égalités et différences de propriétaires restent disponibles comme relations distinctes des domaines.

Le solveur conserve pour chaque région les contacts requis et les contacts encore possibles. Il associe aux cases, gardiens et indices des îlots à parité relative. Une égalité relie deux éléments par une différence de parité nulle, et un contact les relie par une différence de un. Ce système permet de retourner un îlot entier tant que sa parité globale reste libre. Le bilan arithmétique combine les orientations compatibles avec les sommes de degrés et la taille des classes de couleur.

Les règles de raccordement vérifient les cases accessibles, les passages obligés et les côtés qui peuvent témoigner d’un contact. Le test de coupe `contact_gate` retire les passages qui imposeraient un contact donné. Si un fragment devient inaccessible, le contact est requis. Les séparations obtenues par un témoin planaire sont enregistrées comme relations entre composantes du complément d’une région. Les projections de marches ordonnées de la famille D et les témoins planaires généraux restent à automatiser.

La trace JSON rattache chaque modification à une règle et à une explication. Une réfutation contient la branche temporaire, la contradiction et la profondeur de l’essai. À profondeur maximale un, chaque essai dépend seulement des faits qui le précèdent et des règles directes. Si un essai produit une solution complète, ses hypothèses figurent dans la trace de cette solution. Le prototype laisse ouvertes les conséquences communes d’alternatives exhaustives et les implications conditionnelles décrites dans les parcours manuels.
