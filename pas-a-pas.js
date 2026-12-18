const puzzle = {
  columns: 'ABCDEFGHIJKLMNOPQRS',
  rows: 12,
  missing: ['S1', 'N12'],
  clues: {
    D1: 1, G1: 1, C2: 2, H2: 2, D3: 1, G3: 1, J3: 1,
    K4: 5, P4: 1, F5: 3, G6: 1, O6: 3, F7: 1, K7: 3,
    M7: 5, Q7: 2, P9: 2, K10: 1,
  },
};

const regions = {
  D1: { label: 'D1' }, D3: { label: 'D3' },
  G1: { label: 'G1' }, G3: { label: 'G3' },
  J3: { label: 'J3' }, G6: { label: 'G6' }, F7: { label: 'F7' },
  alpha: { label: 'α' }, beta: { label: 'β' }, gamma: { label: 'γ' },
  C2: { label: 'C2' }, H2: { label: 'H2' }, K7: { label: 'K7' }, O6: { label: 'O6' },
  P4: { label: 'P4' }, K10: { label: 'K10' }, Q7: { label: 'Q7' }, P9: { label: 'P9' },
};

const steps = [
  {
    title: 'La grille de départ',
    paragraphs: [
      'Chaque nombre désigne une région. Il compte les régions distinctes qui la touchent par un côté, quelle que soit la longueur du contact.',
      'Je commence par les 1. Chacun a un unique voisin, que j’appelle son gardien. On peut donc souvent identifier un gardien avant de savoir quel indice il contient.',
    ],
  },
  {
    title: 'Un seul cycle de voisinage',
    paragraphs: [
      'Les 18 indices totalisent 36 voisins. Un contact compte deux fois, ce qui donne 18 arêtes entre les 18 régions. Comme le plateau est connexe, le graphe des régions l’est aussi. Un arbre aurait 17 arêtes. La dernière crée donc un seul cycle.',
      'Le cycle est de longueur paire. En particulier, trois régions qui se touchent deux à deux sont impossibles. Cette interdiction est celle qui servira tout de suite.',
    ],
    rule: 'Compter les contacts, puis lire le graphe.',
  },
  {
    title: 'Trois paires, trois gardiens à identifier',
    paragraphs: [
      'D2 touche les deux 1 de la colonne D. Si elle appartenait à l’un des 1, les deux 1 seraient voisins. Ils épuiseraient alors chacun leur compte et isoleraient une paire du reste du plateau. D2 appartient donc à leur gardien commun α.',
      'Même lecture en G2 pour β. Les 1 en G6 et F7 ont deux cases en commun, F6 et G7. Toutes deux appartiennent à leur unique gardien γ. À ce stade, les trois noms pourraient encore désigner une même région.',
    ],
    set: { alpha: 'D2', beta: 'G2', gamma: 'F6 G7', D1: 'D1', D3: 'D3', G1: 'G1', G3: 'G3', G6: 'G6', F7: 'F7' },
    rule: 'Deux 1 ne peuvent pas être voisins sur ce plateau.',
  },
  {
    title: 'Les 2 ne peuvent pas garder ces paires',
    paragraphs: [
      'Si le gardien α était C2, ses deux voisins seraient déjà D1 et D3. Ces trois régions n’auraient alors aucun contact avec le reste du plateau. Donc α est distinct de C2.',
      'C1 touche D1 et C2. Elle ne peut appartenir à D1, puisque D1 toucherait alors C2 en plus de α. Elle appartient donc à α. Même argument pour C3, et en miroir pour H1 et H3 autour de H2.',
      'Ainsi α touche C2 et β touche H2. Chaque gardien a déjà trois voisins distincts.',
    ],
    set: { alpha: 'C1 C3', beta: 'H1 H3', C2: 'C2', H2: 'H2' }, support: 'D1 D2 D3 G1 G2 G3',
    rule: 'Un groupe dont tous les comptes sont épuisés ne peut pas s’isoler.',
  },
  {
    title: 'α et β sont les deux 5',
    paragraphs: [
      'Confondre α et β donnerait quatre voisins 1 et les deux 2 C2 et H2, soit six voisins. Ils sont donc distincts.',
      'Sur la première ligne, E1 peut être D1 ou α, et F1 peut être G1 ou β. Prolonger l’un des 1 vers l’autre l’amènerait à toucher soit un autre 1, soit le mauvais gardien. Donc E1 est α et F1 est β. Le même raisonnement fixe E3 et F3.',
      'α et β se touchent. Chacun a deux voisins 1, son voisin 2 et l’autre gardien, soit quatre voisins au minimum. Les seuls indices disponibles qui conviennent sont les 5. γ est distinct de chacun, car lui ajouter ses deux 1 porterait le compte à six.',
    ],
    set: { alpha: 'E1 E3', beta: 'F1 F3' }, support: 'D1 G1 D3 G3 C1 C3 H1 H3 C2 H2 F6 G7',
    rule: 'Identifier une région par son nombre minimal de voisins.',
  },
  {
    title: 'Faire passer les gardiens sous les 1 du bord',
    paragraphs: [
      'E1 ne peut se raccorder au reste de α que par E2. Ses autres voisines sont D1 et F1, déjà dans deux autres régions. F1 force de la même façon F2 dans β.',
      'Vers l’extérieur, C1 n’offre qu’une sortie vers B1 pour α, et H1 n’offre qu’I1 pour β. Cela entoure complètement les deux 1 du bord.',
    ],
    set: { alpha: 'E2 B1', beta: 'F2 I1' }, support: 'C1 D1 E1 F1 G1 H1 C2 D2 G2 H2',
    rule: 'Une portion de région doit rejoindre les autres cases de sa région.',
  },
  {
    title: 'Le seul passage de H2',
    paragraphs: [
      'H2 touche β sur trois côtés. Son second voisin doit donc être atteint par I2. Pourtant I2 touche déjà I1, qui est β. Le second voisin de H2 aurait la même couleur que β et ne pourrait pas la toucher. I2 doit donc prolonger H2.',
      'I1 doit rejoindre β par J1. Le second voisin de H2 doit alors être atteint par I3 ou J2. Ces deux cases touchent chacune β (H3 ou J1). Au moins l’une prolonge donc H2 vers son second voisin.',
      'I3 et J2 touchent toutes deux le 1 en J3. Si l’une est H2, l’autre ne peut être β sous peine de donner deux gardiens à J3. Elle ne peut pas non plus être le second voisin de H2, puisqu’elle touche β. Elles sont donc toutes deux H2, et J3 épuise le compte de H2.',
    ],
    set: { H2: 'I2 I3 J2', beta: 'J1', J3: 'J3' }, support: 'H1 H2 H3 I1',
    rule: 'Deux voisins distincts d’une même région ont la même couleur.',
  },
  {
    title: 'K4 est β et M7 est α',
    paragraphs: [
      'K3 est entre le 1 en J3 et le 5 en K4. Elle ne peut être que J3 ou son gardien H2. Si K3 était J3, le 1 toucherait K4, un deuxième voisin. Donc K3 est H2. Comme H2 a déjà ses deux voisins, K4 est forcément β.',
      'J4 se trouve dans la même configuration et appartient aussi à H2. J3 est entouré sur ses quatre côtés. L’autre 5, M7, est donc α.',
    ],
    set: { H2: 'K3 J4', beta: 'K4', alpha: 'M7' }, aliases: { beta: 'K4', alpha: 'M7' }, support: 'I3 J2 J3 C2 H2',
    rule: 'Une région dont le compte est complet ne peut toucher aucune autre région.',
  },
  {
    title: 'Deux coins pour raccorder H2',
    paragraphs: [
      'Autour du 1 isolé en J3, les quatre cases par côté sont H2. K4 occupe déjà un coin. Une autre case de coin étrangère à H2 serait forcément dans le même ensemble connexe que K4. En effet, en retirant H2 et son 1, toutes les autres régions restent reliées via K4, l’unique autre voisin de H2.',
      'Or un chemin reliant deux coins étrangers, fermé par les diagonales jusqu’à J3, séparerait deux des cases de H2 autour de J3. H2 ne pourrait plus les relier. Les coins I4 et K2 sont donc H2, comme I2.',
      'J1 n’a alors qu’une sortie vers K1, puis L1, pour rejoindre le reste de β. H3 n’a qu’une sortie vers H4.',
    ],
    set: { H2: 'I4 K2', beta: 'K1 L1 H4' }, support: 'H3 I2 I3 J1 J2 J3 J4 K3 K4',
    rule: 'Une boucle de cases étrangères peut couper une région en deux.',
  },
  {
    title: 'Le passage entre les deux paires du centre',
    paragraphs: [
      'G4 touche le 1 en G3. Elle est donc G3 ou β. G5 touche le 1 en G6. Elle est G6 ou γ. Si G4 était G3, les deux cases se toucheraient avec des propriétaires incompatibles dans les deux cas, un autre 1 ou le mauvais gardien γ.',
      'G4 est donc β. G5 ne peut plus être G6, qui toucherait alors β en plus de γ. Ainsi G5 est γ. Ce contact avec β complète le compte de β : α, G1, G3, H2 et γ.',
    ],
    set: { beta: 'G4', gamma: 'G5' }, support: 'G2 F3 G3 H3 F6 G6 F7 G7 K4 M7 H2',
    rule: 'Comparer les deux possibilités d’une case à celles de sa seule voisine utile.',
  },
  {
    title: 'F5 est γ',
    paragraphs: [
      'γ touche déjà deux 1 et le 5 en K4. Ce ne peut être ni l’autre 5, déjà identifié comme α, ni un indice inférieur à 3. C’est donc un 3, et son compte est complet.',
      'La case F6, dans γ, touche l’indice 3 en F5. Si F5 était une autre région, elle serait un quatrième voisin. Donc F5 est γ.',
    ],
    set: { gamma: 'F5' }, aliases: { gamma: 'F5' }, support: 'F6 G5 G6 G7 F7 K4 M7 O6 K7',
  },
  {
    title: 'Une cloison entre M7 et F5',
    paragraphs: [
      'En suivant les cases α du haut, E4 est la seule sortie encore disponible vers l’indice M7. Depuis E4, il faut passer par D4. F4 et E5 sont exclues de α car elles touchent F5.',
      'F4 et E5 touchent à la fois α et γ. Elles ne peuvent appartenir à aucun des deux. Leur propriétaire doit être un voisin commun. Parmi les trois voisins de γ, seul β peut aussi toucher α. Les deux cases sont donc β.',
    ],
    set: { alpha: 'E4 D4', beta: 'F4 E5' }, support: 'D2 E2 E3 D3 F3 F5 G4 G5 K4 M7',
    rule: 'Une case entre deux régions de même couleur appartient à un voisin commun.',
  },
  {
    title: 'Le couloir du 2 sur le flanc ouest',
    paragraphs: [
      'Comme pour H2, le second voisin de C2 ne peut pas apparaître dans une case qui touche son gardien α. Il faut donc que B2, qui touche B1, prolonge C2. Puis α doit se raccorder par A1, A2 et A3, pendant que C2, coincé entre les deux branches de α, doit descendre par B3 et B4.',
      'Plus précisément, après B3, A3 ne peut sortir que par A4. C3 n’a qu’une sortie par C4. B4 est donc pris entre deux cases α et doit être C2. Cela force A5 dans α, puis B5 dans C2. La branche de α sur le bord atteint alors A6, sa seule sortie.',
    ],
    set: { alpha: 'A1 A2 A3 A4 C4 A5 A6', C2: 'B2 B3 B4 B5' }, support: 'B1 C1 C2 C3 D2 D3 D4 E4 M7',
    rule: 'Une sortie forcée ici devient la paroi du couloir voisin au cran suivant.',
  },
  {
    title: 'C2 est du côté intérieur de M7',
    paragraphs: [
      'Il existe un chemin dans α de C1 à E1. Il quitte C1 vers B1. Avec le segment du bord supérieur qui passe par D1, il forme une boucle. C2 est à l’intérieur : depuis C1, son côté sud donne dans cette boucle.',
      'F1, sur le bord supérieur au-delà de E1, est à l’extérieur. Comme F1 appartient à β, C2 et β ne peuvent pas être reliés par une chaîne de régions qui évite α. Le second voisin de C2 est donc lui aussi du côté intérieur. C’est une contrainte sur le futur raccord des deux bras de α.',
    ],
    support: 'A1 A2 A3 A4 A5 A6 B1 C1 D1 E1 E2 E3 E4 F1 C2 D4 M7 K4',
    rule: 'Un chemin entre deux cases du bord sépare le plateau en deux côtés.',
  },
  {
    title: 'Huit régions peuvent encore porter le cycle',
    paragraphs: [
      'Sur le graphe seulement, retirer une région de degré 1 conserve le cycle. Je retire les sept 1 dont le gardien est connu, puis F5 et H2 qui n’ont plus que K4 pour voisin. K4 ne touche alors plus que M7, et part à son tour.',
      'Le graphe restant a huit sommets. P4 et K10 ne peuvent toujours pas être sur le cycle. Il y a donc quatre ou six régions sur le cycle, puisque sa longueur est paire.',
      'Dans ce graphe, M7 et C2 ont chacun un degré de 2 et sont de couleurs opposées. Les six autres indices doivent apporter six unités de degré par couleur. Donc soit les deux 3 ont la même couleur, soit chaque couleur reçoit un 3, un 2 et un 1.',
    ],
    support: 'M7 C2 K7 O6 Q7 P9 P4 K10',
    rule: 'Dans un graphe à deux couleurs, chaque arête compte une fois de chaque côté.',
  },
  {
    title: 'Un seul contact encore disponible pour M7',
    paragraphs: [
      'M7 connaît quatre voisins : D1, D3, C2 et K4. Appelons X son dernier voisin. F5 et H2 ont leur compte complet. Les 1 déjà gardés sont exclus. Il reste K7, O6, Q7, P9 et les deux 1 P4 et K10.',
      'Regardons L7, entre M7 et K7. Elle peut appartenir à M7 ou K7 seulement si ces deux régions se touchent, donc si X est K7. Sinon, L7 doit être un voisin commun de M7 et K7. Aucun des quatre voisins connus de M7 ne convient sauf éventuellement C2, à traiter à part.',
      'Si L7 est C2, K7 est son second voisin et le compte de C2 est complet. Dans les autres cas avec X différent de K7, L7 doit appartenir à X. Alors X touche M7 et K7, ce qui écarte les deux 1 dans cette branche.',
    ],
    note: { L7: 'M7, K7, C2 ou X selon le dernier voisin de M7' },
    support: 'M7 K7 C2 K4 O6 Q7 P9 P4 K10',
    rule: 'Garder visible le carrefour où plusieurs déductions restent possibles.',
  },
  {
    title: 'Le cycle apparaît dans un carré de 2 × 2',
    paragraphs: [
      'On peut suivre le cycle des régions par une boucle de cases voisines : pour passer d’un contact au suivant, on se déplace à l’intérieur de la région. Sur ce plateau sans trou intérieur, une boucle de cases se décompose en tours de carrés de 2 × 2. Les deux encoches du bord ne font pas de trous.',
      'En lisant les régions le long de ces petits tours, une arête intérieure parcourue deux fois s’annule. Un carré avec moins de quatre régions ne fournit aucun cycle : les contacts se répètent par allers-retours. Il faut donc au moins un carré avec quatre régions distinctes. Ses quatre contacts forment l’unique cycle.',
    ],
    support: 'M7 C2 K7 O6 Q7 P9',
    rule: 'Sur ce plateau, le seul cycle de voisinage a exactement quatre sommets.',
  },
  {
    title: 'Essai local : si K7 ne touchait pas M7',
    paragraphs: [
      'Suivons la ligne de G7 à K7. Elle offre quatre pas. Pour sortir de F5 vers K7, il faut passer par K4, puis M7. Si K7 ne touche pas M7, il faut encore une région intermédiaire. Les cinq cases du trajet doivent donc être dans l’ordre F5, K4, M7, intermédiaire, K7.',
      'De J4 à K7, en passant par J5, J6 et K6, il y a aussi quatre pas. Cette fois on part de H2, qui ne peut rejoindre K7 que par K4 puis M7. Donc J5 est K4, J6 est M7 et K6 est une région intermédiaire. Les deux « ? » peuvent avoir des propriétaires différents.',
    ],
    support: 'G7 K7 J4 K4 M7',
    trial: { beta: 'H7 J5', alpha: 'I7 J6' }, trialOptions: 'J7 K6',
    rule: 'Si le trajet n’a aucun pas de marge, chaque pas change de région.',
  },
  {
    title: 'L’essai isole J6',
    paragraphs: [
      'H6 touche le 1 en G6 et la case H7 de K4. Elle ne peut appartenir à G6, qui aurait alors un autre gardien que F5. Donc H6 est F5.',
      'I6 touche alors F5 en H6 et M7 en I7. Elle est K4, leur seul voisin commun. La case J6, supposée dans M7, est maintenant entourée par K4 en I6 et J5, et par des régions intermédiaires en K6 et J7. Elle ne peut rejoindre aucune autre case de M7.',
    ],
    support: 'G6 G7 J4 K7 M7',
    trial: { beta: 'H7 J5 I6', alpha: 'I7 J6', gamma: 'H6' }, trialOptions: 'J7 K6', conflict: 'J6',
    rule: 'L’hypothèse est impossible. M7 et K7 se touchent.',
  },
  {
    title: 'K7 complète le voisinage de M7',
    paragraphs: [
      'On retire les marques de l’essai. M7 a désormais ses cinq voisins : D1, D3, C2, K4 et K7. L7, entre les deux derniers indices M7 et K7, appartient à l’un des deux. Une région tierce qui les toucherait tous deux formerait un triangle.',
      'Sur la ligne de G7 à K7, le trajet F5 → K4 → M7 → K7 ne demande plus que trois changements en quatre pas. Une seule région se répète. Les possibilités le long du trajet sont donc F5 ou K4 pour H7, K4 ou M7 pour I7, puis M7 ou K7 pour J7.',
      'De K4 à K7, le même comptage sur la colonne K impose K4 ou M7 pour K5, puis M7 ou K7 pour K6.',
    ],
    note: { L7: 'M7 ou K7', H7: 'F5 ou K4', I7: 'K4 ou M7', J7: 'M7 ou K7', K5: 'K4 ou M7', K6: 'M7 ou K7' },
    support: 'G7 K4 F5 M7 K7 C2',
    rule: 'Un seul pas de marge permet un doublon de région, sans détour.',
  },
  {
    title: 'K6 et J7 ne peuvent pas être tous deux K7',
    paragraphs: [
      'Si J7 est K7, la ligne venant de G7 fixe H7 dans K4 et I7 dans M7. Le trajet depuis J4 doit alors passer par K4 en J5 et M7 en J6. Comme dans l’essai précédent, H6 est F5 et I6 est K4.',
      'J6 n’a donc qu’une sortie possible vers M7, par K6. Autrement dit, au moins une des deux cases K6 et J7 est M7. Cette contrainte porte sur la paire, même si on ne sait pas encore laquelle des deux cases choisir.',
    ],
    support: 'H6 H7 I6 I7 J4 J5 J6 J7 K6 K7 M7',
    rule: 'Un raccordement impossible permet de lier deux marques encore ouvertes.',
  },
  {
    title: 'P4 est trop près de O6 pour être gardé par C2',
    paragraphs: [
      'Si le second voisin de C2 était le 1 en P4, toute chaîne de régions de P4 vers O6 devrait commencer par P4 → C2 → M7. Pour atteindre O6, elle devrait ensuite quitter M7 vers K7. La branche de K4 et les 1 de M7 n’offrent aucune sortie vers O6.',
      'Il faudrait donc au moins quatre changements de région pour atteindre O6. Sur la grille, P4 → P5 → P6 → O6 prend seulement trois pas. Contradiction. Le seul 1 encore possible comme second voisin de C2 est K10.',
    ],
    support: 'C2 M7 K7 P4 P5 P6 O6 K10',
    rule: 'La distance entre deux indices sur la grille borne la distance entre leurs régions.',
  },
  {
    title: 'Les deux formes restantes du cycle',
    paragraphs: [
      'Si le cycle traverse M7, il doit emprunter ses deux arêtes restantes, vers C2 et K7. Puisqu’il a quatre sommets, c’est M7 → C2 → Y → K7 → M7. Le second voisin Y de C2 est alors O6, Q7 ou P9, et il touche K7.',
      'Si le cycle évite M7, il évite aussi C2 et passe par les quatre régions K7, O6, Q7 et P9. Raccorder C2 à un de ces quatre sommets créerait un deuxième cycle, puisque M7 touche déjà K7. La chaîne M7 → C2 s’achève donc sur un 1, forcément K10. Le trajet K7 → K8 → K9 → K10 forcerait alors K8 dans M7 et K9 dans C2. P4 serait gardé par O6, seul sommet du cycle avec une sortie restante.',
    ],
    note: { K8: 'M7 si C2 garde K10', K9: 'C2 si C2 garde K10' },
    support: 'M7 C2 K7 K10 P4 O6 Q7 P9',
  },
  {
    title: 'Une piste à vérifier entre M7 et O6',
    paragraphs: [
      'Si K7 et O6 ne se touchent pas, tous les plus courts trajets de trois pas de M7 à O6 doivent passer par K7, puis par un des 2 de droite. Si Y est K10, la branche de C2 s’arrête à K10 et les deux 2 sont sur le cycle. Si Y est un 2, son compte est complet sur le cycle avec M7. Le trajet passe alors par l’autre 2, entre K7 et O6.',
      'Cela fixe M6 et N7 dans K7 dans cette hypothèse. N6 et O7 seraient dans un des 2 de droite. N7 ne pourrait alors se raccorder au K7 que par N8, qui serait aussi K7.',
      'Dans les deux cas, O6 garderait P4. Avec le cycle de droite, O6 est le seul sommet qui puisse encore garder ce 1. Avec le cycle passant par M7, la chaîne K7 → autre 2 → O6 amène à O6, dont les deux sorties restantes doivent garder P4 et K10.',
    ],
    note: { M6: 'K7 si K7 et O6 ne se touchent pas', N7: 'K7 sous la même condition', N8: 'K7 sous la même condition' },
    support: 'M7 K7 O6 N6 O7 P4 Q7 P9',
    rule: 'Une hypothèse sur un contact éloigné doit se traduire par des passages concrets sur la grille.',
  },
  {
    title: 'Le bloc de F2 doit sortir par H5',
    paragraphs: [
      'Le morceau de β qui contient F2 s’étend jusqu’à H4. Il ne contient pas son indice K4. Son seul côté encore ouvert mène à H5 : tout le reste touche des régions déjà identifiées ou le bord. H5 est donc β. La région β en E5 est pour le moment un autre morceau, séparé par F5 et M7.',
      'H6 touche le 1 en G6 et la nouvelle case β H5. Si H6 appartenait à G6, le 1 toucherait β en plus de F5. H6 est donc F5. Ainsi, depuis H5, le bloc de F2 n’a plus qu’une sortie, I5, qui appartient aussi à β.',
    ],
    set: { beta: 'H5 I5', gamma: 'H6' },
    support: 'F1 F2 G2 F3 F4 G4 H3 H4 E5 K4 G6 I4',
    rule: 'Un morceau sans son indice doit se raccorder. S’il n’a qu’une sortie, cette case lui appartient.',
  },
  {
    title: 'Le morceau de F5 en H6 doit sortir lui aussi',
    paragraphs: [
      'H6 est F5, mais ses seules sorties vers F5 sont H7 et I6. Par I6, le morceau n’irait pas loin. I5 est K4, I7 vaut K4 ou M7, et J6 vaut aussi K4 ou M7 : sur J4 → J5 → J6 → J7 → K7, les trois changements H2 → K4 → M7 → K7 sont obligatoires en quatre pas.',
      'Le raccordement se fait donc par H7, dans F5. Sur G7 → H7 → I7 → J7 → K7, le pas sans changement de région est alors consommé entre G7 et H7. I7 est K4 et J7 est M7.',
    ],
    set: { gamma: 'H7', beta: 'I7', alpha: 'J7' },
    support: 'H6 I5 I6 J4 J5 J6 G7 K7 K4 M7',
  },
  {
    title: 'Le raccord doit contourner le 1 en F7',
    paragraphs: [
      'F5 et F6 sont ensemble, mais G7, H7 et H6 appartiennent encore à un morceau séparé. La seule sortie du bloc qui contient l’indice F5 est E6. Elle appartient donc à F5.',
      'E5, dans β, doit maintenant sortir par D5. Cela laisse C5 comme seule sortie du bloc de M7 qui contient D4. C5 est pris entre B5 dans C2 et D5 dans β. Il force C6 à rejoindre M7. D6, entre C6 et E6, appartient à leur seul voisin commun, K4. Il ne reste que E7 pour poursuivre le raccord de F5.',
    ],
    set: { gamma: 'E6 E7', beta: 'D5 D6', alpha: 'C5 C6' },
    support: 'F5 F6 E5 D4 B5 G7 H7 H6 F7',
  },
  {
    title: 'Trois morceaux descendent ensemble à l’ouest',
    paragraphs: [
      'C2 ne peut plus sortir de B5 que par B6, qui touche M7 en A6 et C6. B6 doit donc prolonger C2. Le bras de M7 sur le bord descend en A7 puis, par le même raisonnement, C2 descend en B7 et le bras du bord en A8.',
      'De l’autre côté du couloir, M7 doit sortir de C6 par C7, puisque B6 est C2 et D6 est K4. D7, entre C7 et E7, est donc K4. Cela force F5 à continuer en E8. À son tour, M7 n’a plus que C8 pour sortir, et D8 est K4 entre C8 et E8.',
      'C2 se prolonge en B8 puis B9, entre les deux bras de M7. Le bras intérieur passe par C9, le bras du bord par A9. Le fragment de K4 dont le pied est en D8 doit se prolonger en D9, puisque C8 et E8 sont occupées.',
    ],
    set: { C2: 'B6 B7 B8 B9', alpha: 'A7 A8 A9 C7 C8 C9', beta: 'D7 D8 D9', gamma: 'E8' },
    support: 'A6 B5 C5 C6 D5 D6 E6 E7',
  },
  {
    title: 'C2 tourne avant le bord inférieur',
    paragraphs: [
      'Le même couloir fait descendre C2 en B10 puis B11. À gauche, M7 descend en A10 et A11. À droite, M7 doit rejoindre C10, car D9 est K4 et B9 est C2.',
      'Le morceau de C2 et son second voisin sont à l’intérieur de la boucle de M7. B12 touche le bord, elle appartient donc à M7, seul autre voisin de C2. Le bras du bord la rejoint par A12. C2 doit tourner en C11, et C12 appartient aussi à M7. Le bras du bord doit continuer par D12, ce qui force la sortie de C2 en D11.',
      'D10 touche à la fois K4 et M7. Elle ne peut appartenir ni à C2, de même couleur que K4, ni au second voisin de C2, de même couleur que M7. Le couloir tourne donc vers E11. E12 est M7, à la fois seule sortie du bras du bord et paroi de ce nouveau passage.',
    ],
    set: { C2: 'B10 B11 C11 D11 E11', alpha: 'A10 A11 A12 B12 C10 C12 D12 E12' },
    support: 'A9 B9 C9 D9 D10 M7',
    rule: 'C2 et son second voisin ne peuvent pas occuper une case du bord.',
  },
  {
    title: 'Deux raccords forcés de part et d’autre de E10',
    paragraphs: [
      'D9 est dans un morceau de K4 qui doit sortir par E9 ou D10. E10 touche ces deux cases et C2 en E11. Comme K4 touchera E10, celle-ci ne peut être ni C2 ni son second voisin. Elle est donc M7. D10 est aussi M7, seule sortie du bras intérieur en C10.',
      'Le morceau de K4 en D9 est alors obligé de passer par E9 puis F9. E9 bloque la sortie sud de F5 en E8 : F5 doit passer par F8 puis G8 pour rejoindre son morceau de droite. Le 1 en F7 est désormais entouré de F5 sur ses quatre côtés.',
    ],
    set: { alpha: 'D10 E10', beta: 'E9 F9', gamma: 'F8 G8' },
    support: 'C10 D9 D11 E8 E11 F7 G7 H7',
  },
  {
    title: 'Le couloir du bas atteint J11',
    paragraphs: [
      'En E11, C2 ne peut continuer que vers F11. Le bras du bord avance par F12 et empêche son second voisin d’occuper F11. F10, entre le C2 de F11 et le K4 de F9, doit être M7. Le morceau de K4 en F9 sort donc par G9, puisque F8 est F5.',
      'Le même verrou joue en G11, G10 et H9. C2 poursuit ensuite en H11 et I11. H10 est M7 entre C2 et K4, et la seule sortie de ce bras intérieur est I10. Avec les cases M7 qui avancent sur le bord en G12, H12, I12, J12 et K12, C2 avance jusqu’à J11.',
    ],
    set: { C2: 'F11 G11 H11 I11 J11', alpha: 'F12 G12 H12 I12 J12 K12 F10 G10 H10 I10', beta: 'G9 H9' },
    support: 'E9 F9 F8 G8 E10 E11 E12',
  },
  {
    title: 'K10 est le second voisin de C2',
    paragraphs: [
      'Depuis J11, C2 doit sortir par J10 ou K11. J10 touche M7 en I10 et K11 touche M7 en K12. Ni l’une ni l’autre ne peut donc être le second voisin de C2. Au moins une doit appartenir à C2. Or toutes deux touchent le 1 en K10. Le second voisin de C2 est donc K10.',
      'J10 et K11 sont alors toutes deux dans C2 : si l’une était dans K10, le 1 toucherait M7. De K7 à K10 en trois pas, on doit suivre K7 → M7 → C2 → K10, puisque C2 est le seul gardien de K10 et touche M7 et K10. Donc K8 est M7 et K9 est C2.',
      'Le bras du bord sort par L12. Le cycle évite M7 et C2, donc il est formé de K7, O6, Q7 et P9. Le 1 en P4 est gardé par O6.',
    ],
    set: { C2: 'J10 K9 K11', alpha: 'K8 L12' },
    support: 'C2 J11 K7 K10 I10 K12 M7 O6 P4 Q7 P9',
  },
  {
    title: 'Les morceaux de K4 se rejoignent près du centre',
    paragraphs: [
      'Le bras de M7 en I10 n’a plus que I9 pour sortir. Le morceau de K4 en H9 perd alors sa seule sortie vers l’est. Il passe par H8, puis I8 et I7. Au nord de I7, I6 est la seule sortie de ce morceau : il rejoint enfin le bloc de F2 par I5.',
      'M7 doit sortir de I9 par J9, puis J8. Pour K4, il reste les portes J5 et J6 à l’est de I5 et I6. J6 ne peut mener qu’à J5 : J7 est M7 et K6 appartient à M7 ou K7. La sortie se fait donc par J5, puis K5, qui rejoint l’indice K4. Comme K5 est K4, K6 est M7 sur le trajet d’ici à K7.',
    ],
    set: { alpha: 'I9 J9 J8 K6', beta: 'H8 I8 I6 J5 K5' },
    support: 'I10 J10 I5 I7 H9 G8 J7 K4 K7 K8',
  },
  {
    title: 'Deux sorties à partager autour de K7',
    paragraphs: [
      'K7 touche M7 en J7, K6 et K8. Son 3 exige encore deux autres voisins. Il doit donc s’étendre par L7. Sur les quatre côtés de L7, il lui reste à sortir par L6 ou L8. Chacune de ces cases touche à la fois M7 et K7, deux régions de couleurs opposées : elle ne peut appartenir qu’à l’une des deux.',
      'Si J6 était K4, K6 n’aurait que L6 pour rejoindre M7, et le bloc de M7 qui arrive en K8 n’aurait que L8 pour sortir. Cela enfermerait K7 et L7. Donc J6 est M7, et raccorde K6 au bloc de K8.',
      'Il faut une sortie pour chaque bloc. Parmi L6 et L8, une case est K7 et l’autre est M7.',
    ],
    set: { alpha: 'J6', K7: 'K7 L7' },
    support: 'J7 K6 K7 K8 M7',
    note: { L6: 'K7 ou M7, à l’inverse de L8', L8: 'K7 ou M7, à l’inverse de L6' },
  },
  {
    title: 'Le détour par L8 ferait toucher K7 et O6',
    paragraphs: [
      'Si K7 passe par L8, L9 touche à la fois K7 et C2 en K9. Leur seul voisin commun est M7. L9 est donc M7. Ainsi le morceau de K7 n’a plus qu’une sortie par M8, qui doit être K7.',
      'Or si K7 ne touchait pas O6, les trajets de trois pas de M7 à O6 imposeraient M6 et N7 dans K7. Avec L7 déjà dans K7, M7 ne pourrait sortir que par M8. Cette case ne peut pas être à la fois K7 et M7. Donc si K7 passe par L8, il touche O6. Dans l’autre branche, l’extension de K7 par L6 force L5 à être M7, entre K4 et K7.',
    ],
    support: 'L7 L8 L6 L9 K9 M7 M8 M6 N7 O6 K5',
    note: { M8: 'K7 si L8 est K7, M7 si K7 et O6 ne se touchent pas', L5: 'M7 si L6 est K7' },
  },
  {
    title: 'K9 ferme la sortie basse de K7',
    paragraphs: [
      'K9 est dans C2 mais n’est pas encore relié à son indice. Ses voisines K8 et J9 sont M7, et K10 est le 1. Sa seule sortie est L9, qui est donc C2. Cette case a la même couleur que K7. Elle interdit à K7 de passer par L8.',
      'Ainsi L8 est M7 et L6 est K7. L8 ne peut raccorder ce morceau de M7 que par M8, qui le relie à l’indice en M7. L5, entre K4 en K5 et K7 en L6, est M7, leur seul voisin commun.',
    ],
    set: { C2: 'L9', K7: 'L6', alpha: 'L8 M8 L5' },
    support: 'K8 K9 K10 J9 K7 L7 M7 K5',
  },
  {
    title: 'Le bras du bord contourne K10',
    paragraphs: [
      'Le morceau de C2 qui arrive en K11 ne peut rejoindre K9 qu’en sortant par L11. Le bras de M7 en L12 doit donc avancer en M12. L’encoche empêche de poursuivre vers N12, ce qui force la sortie en M11.',
      'Encadrée par M7 en L12 et M11, L11 n’a plus que L10 pour rejoindre le morceau de C2 en L9. L10 est donc C2, et K10 est entouré sur ses quatre côtés.',
    ],
    set: { C2: 'L11 L10', alpha: 'M12 M11', K10: 'K10' },
    support: 'K9 K10 K11 L9 K12 L12 M8 M7',
  },
  {
    title: 'K7 atteint O6 en deux raccords',
    paragraphs: [
      'L5 est un morceau de M7 entouré par K4 en K5 et K7 en L6. Pour que le bloc de K4 qui contient K4 puisse rejoindre celui de H1, il ne reste que L4 : l’autre sortie possible était L5. Donc L4 est K4, ce qui force le morceau de M7 en L5 à sortir en M5.',
      'K7, qui doit encore trouver ses deux voisins du cycle, ne peut s’arrêter à L6. Il doit sortir en M6. M5 est alors M7, comme M7 de l’autre côté : la seule sortie depuis M6 est N6. Cette case touche l’indice O6. On obtient donc le contact K7–O6 et, sur le cycle, le contact Q7–P9.',
    ],
    set: { beta: 'L4', alpha: 'M5', K7: 'M6 N6' },
    support: 'K4 K5 K6 K7 L5 L6 L7 M7 O6 Q7 P9',
  },
  {
    title: 'Le raccord de M5 remonte jusqu’à M3',
    paragraphs: [
      'N5, entre M5 et N6, est M7 ou K7. Si elle était M7, O5, entre M7 et O6, devrait être K7, leur seul voisin commun. Pourtant O5 serait entourée par N5, O6 et les deux cases O4 et P5, qui touchent le 1 en P4. Ces deux cases ne peuvent appartenir qu’à P4 ou O6. Le morceau de K7 en O5 serait isolé. Donc N5 est K7, et M5 doit sortir en M4.',
      'N4, entre M4 et N5, est aussi M7 ou K7. Elle touche O4, qui ne peut être que P4 ou O6. Ni l’un ni l’autre ne touche M7. Donc N4 est K7, O4 est O6, et M4 doit sortir en M3.',
    ],
    set: { K7: 'N5 N4', alpha: 'M4 M3', O6: 'O6 O4' },
    support: 'M5 M6 N6 O5 O6 P4 P5 L4',
  },
  {
    title: 'K4 se raccorde enfin par L3 et L2',
    paragraphs: [
      'L4 est dans K4. À l’ouest se trouve l’indice K4 et au sud L5 est M7. Puisque M4 est aussi M7, la seule sortie du bloc qui contient l’indice est L3.',
      'L3 touche H2 en K3 et M7 en M3. Sa seule sortie est L2. Elle rejoint ainsi le dernier morceau de K4, celui qui passe par L1, K1 et H1. Les huit cases marquées de H2 sont maintenant entièrement entourées par J3 et K4.',
      'La prochaine sortie de M7 depuis M3 passe par M2 ou N3. Du côté de K7, N4 et N6 ne peuvent atteindre le dernier 2 qu’en prolongeant la région par N3 ou N7. Il reste à déterminer lequel de Q7 et P9 touche K7, et lequel touche O6.',
    ],
    set: { beta: 'L3 L2' },
    support: 'L1 H1 K4 K3 M3 M4 L5 M2 N3 N4 N6 N7 O6 Q7 P9',
    note: { M2: 'sortie possible pour M7', N3: 'sortie possible pour M7 ou K7', N7: 'sortie possible pour K7' },
  },
  {
    title: 'M7 doit contourner P4 par le bord droit',
    paragraphs: [
      'Le morceau de M7 en M3–M5, avec sa branche en L5, est coupé du reste de M7 par K4 à l’ouest et par K7 au sud. Il doit monter vers M2 ou N3, puis redescendre à droite de P4.',
      'Sur la ligne 4, les cases N4 et O4 sont déjà K7 et O6. P4 est le 1, Q4 est P4 ou O6, et R4 touche Q4. Aucune de O4 à R4 ne peut être M7 : ni P4 ni O6 ne touche M7. Le seul passage vers le bas est S4. Sur ce trajet, S3 et S5 sont nécessairement M7 aussi.',
      'Si Q4 était P4, R4 serait P4 ou O6, et ne pourrait pas toucher M7 en S4. Donc Q4 est O6, et R4 est K7, le seul voisin commun de M7 et O6.',
    ],
    set: { alpha: 'S3 S4 S5', K7: 'R4', O6: 'Q4' },
    support: 'M2 M3 M4 M5 L5 N4 N5 M6 N6 O4 P4 K4 M7',
  },
  {
    title: 'Q7 touche K7, donc P9 touche O6',
    paragraphs: [
      'Supposons que Q7 touche O6. R5 est entre K7 en R4 et M7 en S5, donc K7 ou M7. Si R5 est M7, Q5, qui touche O6 en Q4, est K7, leur seul voisin commun. Pour que ce morceau en Q5 rejoigne K7, il doit sortir en Q6. Or Q6 touche Q7. Cette branche est impossible, donc R5 est K7.',
      'M7 doit alors continuer de S5 vers S6. R6 touche S6 et R5, donc vaut M7 ou K7. Si R6 vaut M7, Q6 serait entre M7 et Q7, qui ne se touchent pas et n’ont aucun voisin commun dans cette hypothèse. R6 vaut donc K7, ce qui force la sortie en S7. Mais R7 se trouve à son tour entre M7 et Q7, la même impossibilité.',
      'Q7 touche donc K7. Le cycle est K7 → Q7 → P9 → O6 → K7. Le voisinage des 18 régions est désormais connu.',
    ],
    support: 'P4 P5 Q4 Q5 Q6 Q7 P9 S4 S5 S6 S7 R4 R5 R6 R7 K7 O6',
  },
  {
    title: 'Le retour de M7 passe par S7, puis sous P9',
    paragraphs: [
      'Une fois à l’est de P4, le trajet de M7 ne peut revenir vers l’ouest sur la ligne 7. O7 touche O6, et P7 comme R7 touche Q7. Ni O6 ni Q7 ne touche M7. Le seul passage est S7, par S6 puis S8. R7 doit alors être K7, le seul voisin commun de Q7 et M7.',
      'À présent, P9 et M7 ne sont ni voisins ni reliés par un voisin commun. Aucune case à un ou deux pas de P9 ne peut être M7. En ligne 9, R9 et les cases plus proches de P9 ferment donc le passage. Le retour longe encore le bord en S9 et S10.',
      'Pour revenir à gauche de P9, le trajet doit croiser la colonne P en ligne 12. Les cases P3 à P6 sont exclues par P4 et son voisinage, P7 à P11 par P9. Le trajet traverse donc Q12, P12 et O12. À gauche de O12 se trouve l’encoche N12 : le trajet remonte par O11, puis rejoint M11 par N11. Le bras du bord inférieur rejoint ainsi le reste de M7 par le grand détour à droite.',
    ],
    set: { alpha: 'S6 S7 S8 S9 S10 Q12 P12 O12 O11 N11', K7: 'R7' },
    support: 'M11 M12 M7 O6 O7 P4 P7 P9 Q7 R9 S4 S5',
    note: { R9: 'à déterminer à partir de Q9 et du M7 en S9' },
  },
  {
    title: 'R9 relie la bordure au voisinage de P9',
    paragraphs: [
      'Q9 touche P9, donc Q9 peut être P9, Q7 ou O6. Elle est à deux cases de M7 en S9. Elle ne peut donc pas être P9. Q9 est Q7 ou O6, et R9, entre l’une de ces régions et M7, doit être K7 dans les deux cas.',
      'Le morceau de K7 en R9 doit rejoindre K7. Il a trois directions envisageables : R8, R10 ou Q9. Q9 est déjà exclue. On peut donc marquer le prochain passage à chercher en R8 ou R10.',
    ],
    set: { K7: 'R9', Q7: 'Q7', P9: 'P9' },
    support: 'P9 Q7 Q9 S9 R7 O6 K7',
    note: { Q9: 'Q7 ou O6', R8: 'raccord possible de K7', R10: 'raccord possible de K7' },
  },
  {
    title: 'Les trajets vers P9 imposent deux nouveaux bras',
    paragraphs: [
      'Le trajet en trois pas de O11 à P9 doit suivre M7 → K7 → O6 ou Q7 → P9. En passant par O10 ou par P11, il force ces deux cases dans K7. O9 et P10 sont dans O6 ou Q7.',
      'O10 ne peut sortir que par N10, puis N9 et N8. Parmi les cases voisines de O9, seul O8 est disponible pour raccorder O9 à son indice. O8 a donc le même propriétaire que O9 et ne peut pas être K7. Le bras de K7 en N8 ne peut par conséquent rejoindre K7 que par N7.',
      'Le morceau de M7 en M8 doit alors passer par M9, puis M10, pour rejoindre le bras du bord en M11. Du côté de P11, le morceau de K7 doit sortir en Q11.',
    ],
    set: { K7: 'O10 P11 N10 N9 N8 N7 Q11', alpha: 'M9 M10' },
    support: 'O11 P9 K7 O6 Q7 O8 O9 P10 M8 M11 N11',
  },
  {
    title: 'Les derniers raccords du coin inférieur droit',
    paragraphs: [
      'Depuis Q12, M7 ne peut continuer que par R12, puis S12 et S11. P10, dans O6 ou Q7, ne peut rejoindre son indice que par Q10. Le morceau de K7 en Q11 ne peut alors s’échapper que par R11 puis R10, et il rejoint R9.',
      'Q10 et P10 doivent rejoindre leur indice par Q9, puis Q8. Comme Q8 touche Q7, ce bloc ne peut appartenir à O6, de même couleur que Q7. Les quatre cases sont donc Q7. R8, entre Q8 et S8, est leur seul voisin commun, K7.',
    ],
    set: { alpha: 'R12 S12 S11', K7: 'R11 R10 R8', Q7: 'P10 Q10 Q9 Q8' },
    support: 'Q12 P11 Q11 S10 R9 O6 Q7 P9 S8',
  },
  {
    title: 'P9 doit toucher O6 par l’ouest',
    paragraphs: [
      'P9 touche déjà Q7 au sud et à l’est. Si O9 était aussi Q7, P8 devrait être O6 pour fournir son second voisin à P9. Or P8 touche Q8, qui est Q7. O9 est donc O6, et O8 aussi pour rejoindre son indice.',
      'P8 touche désormais O6, Q7 et P9. Seul P9 peut occuper cette case, et le même raisonnement fixe P7 dans P9. Cela ferme la sortie de O8 vers P8. Le morceau de O6 en O8 et O9 doit donc retrouver son indice par O7.',
    ],
    set: { O6: 'O9 O8 O7', P9: 'P8 P7' },
    support: 'P9 Q9 P10 N8 N9 O10 P6 Q8 Q7 O6',
  },
  {
    title: 'P6 ne peut pas prolonger P9',
    paragraphs: [
      'P6 touche O6 et P9. Si elle était P9, Q6, entre P6 et Q7, devrait être Q7 : P9 ne peut pas aller à deux pas de M7 en S6. Alors Q5 serait K7, seul voisin commun de O6 en Q4 et Q7 en Q6 qui soit permis à deux pas de S5. P5 serait O6, car P5 touche P4 et P6.',
      'Q4 ne pourrait rejoindre O6 que par Q3. Avec Q3 dans O6, R3 serait K7 entre Q3 et S3. M7 devrait alors passer par S2 puis R2. R6 serait aussi K7 entre Q6 et S6.',
      'Le morceau de K7 sur la droite serait enfermé. Vers le haut, R3 est bloqué par R2 et Q3. Vers la gauche, la seule pointe possible est Q5, bordée de O6 en Q4 et P5, et de Q7 en Q6. Plus bas, Q7, Q8, Q9 et Q10 sont tous dans Q7. La pointe P11 est entourée de M7 et Q7. Il n’y aurait aucun raccord à l’indice K7. Donc P6 est O6.',
    ],
    set: { O6: 'P6' },
    support: 'P4 P5 P7 Q4 Q5 Q6 Q7 Q8 Q9 Q10 R2 R3 R4 R5 R6 R7 R9 P11 S2 S3 S5 S6',
    rule: 'Un morceau sans indice peut avoir plusieurs sorties apparentes et rester enfermé derrière elles.',
  },
  {
    title: 'Le morceau K7 de droite sort vers le haut',
    paragraphs: [
      'Q6 est entre O6 et Q7, et à deux pas de S6 dans M7 : seul K7 convient. Le morceau de K7 qui part de R7 doit sortir par R6 pour rejoindre Q6. Il doit ensuite passer par R5 : si Q5 est K7, cette pointe est fermée sur ses trois autres côtés par le gardien de P4 ou par Q6.',
      'R5 rejoint R4. La seule sortie de cet ensemble est R3. S3 est donc obligé de sortir vers S2, puis R2, dans M7. Cela laisse Q3 comme unique sortie de K7 en R3. Q3 est K7, et P3, entre Q3 et P4, est O6.',
    ],
    set: { K7: 'Q6 R6 R5 R3 Q3', alpha: 'S2 R2', O6: 'P3' },
    support: 'P4 P5 P6 Q4 Q5 Q7 R4 R7 R8 S3 S6',
  },
  {
    title: 'Deux raccords parallèles au bord supérieur',
    paragraphs: [
      'R2 est dans M7 et ne peut se raccorder que par R1, puis Q1. Q3 est dans K7 et ne peut se raccorder que par Q2. Q1 poursuit en P1, et Q2 en P2. Le même entrelacement oblige M7 à prendre O1 et K7 à prendre O2. M7 continue ensuite en N1.',
      'Q4 doit rejoindre O6 en passant par Q5 puis P5. P4 est entouré sur ses quatre côtés. P3, en O6, n’a qu’une sortie par O3 puisque P2 et Q3 sont K7. O4 et O3 doivent ensuite rejoindre O6 par O5, car N3, entre M3 et N4, est M7 ou K7.',
    ],
    set: { alpha: 'R1 Q1 P1 O1 N1', K7: 'Q2 P2 O2', O6: 'Q5 P5 O3 O5', P4: 'P4' },
    support: 'R2 R3 Q3 Q4 P3 P4 O4 O6 N3 N4 M3',
  },
  {
    title: 'Les quatre dernières cases',
    paragraphs: [
      'O2 ne peut rejoindre l’indice K7 que par N2 : O1 est M7 et O3 est O6. N2 doit alors sortir par N3, qui retrouve le bloc de K7 en N4. M2, entre L2 dans K4 et N2 dans K7, est leur unique voisin commun, M7. N1 rejoint M2 par M1, sa seule sortie.',
      'Toutes les régions sont raccordées à leur indice. La ligne 5 se lit par longueurs de segments : 1, 1, 1, 2, 2, 4, 2, 1, 3, 1, 1.',
    ],
    set: { K7: 'N2 N3', alpha: 'M2 M1' },
    support: 'O2 O1 O3 N1 N4 L2 M3',
    checkpoint: 'Grille résolue. Le code de la ligne 5 est 11122421311.',
  },
];
