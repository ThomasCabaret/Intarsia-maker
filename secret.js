const secretPuzzle = {
  columns: 'ABCDEFGHIJKLMNOPQRSTUVW', rows: 11,
  missing: ['T1', 'U1', 'V1', 'W1', 'W9', 'U10', 'V10', 'W10', 'A11', 'B11',
    'P11', 'Q11', 'R11', 'S11', 'T11', 'U11', 'V11', 'W11'],
  clues: {
    A1: 3, B2: 4, D2: 4, Q2: 3, C3: 1, F3: 3, I3: 3, M3: 3,
    G4: 3, K4: 3, U4: 3, J5: 3, E6: 3, T6: 3, P7: 3, U7: 3, Q8: 3, S9: 3,
  },
};

const secretGuardExclusions = Object.keys(secretPuzzle.clues)
  .filter((name) => !['A1', 'B2', 'C3', 'D2'].includes(name))
  .flatMap((name) => {
    const column = secretPuzzle.columns.indexOf(name[0]);
    const row = Number(name.slice(1));
    return [[column, row], [column - 1, row], [column + 1, row], [column, row - 1], [column, row + 1]];
  })
  .filter(([column, row]) => secretPuzzle.columns[column] && row >= 1 && row <= secretPuzzle.rows)
  .map(([column, row]) => `${secretPuzzle.columns[column]}${row}`)
  .filter((name) => !secretPuzzle.missing.includes(name))
  .join(' ');

const secret = {
  puzzle: secretPuzzle,
  regions: { guardian: { label: 'Y' } },
  steps: [
    {
      title: 'Quinze 3 et trois autres indices',
      paragraphs: [
        'Presque tous les indices valent 3. Avant de choisir le propriétaire d’une case, regardons ce que cette répétition impose aux deux couleurs du graphe des régions.',
      ],
    },
    {
      title: 'Le reste modulo 3 fixe une parité',
      paragraphs: [
        'Les quinze 3, deux 4 et un 1 totalisent 54. Chaque contact contribue une fois à la somme des indices de chacune des deux couleurs. Les deux sommes valent donc 27.',
        'Modulo 3, chaque 3 contribue 0, tandis que chacun des deux 4 et le 1 contribue 1. Chaque couleur doit recevoir un multiple de trois de ces trois indices. Ils sont donc tous de la même couleur. Marquons ce côté « + ». Il contient aussi six 3, et le côté « − » contient les neuf autres 3.',
      ],
      badges: { B2: '+', D2: '+', C3: '+' }, support: 'B2 D2 C3',
      rule: 'Répartir la somme des degrés par couleur, puis prendre le reste modulo 3.',
    },
    {
      title: 'Le gardien du 1 est déjà saturé',
      paragraphs: [
        'B3, C2 et D3 touchent le 1 en C3. Elles appartiennent à ce 1 ou à son unique voisin Y. Si l’une prolongeait C3, elle le ferait toucher B2 ou D2, qui a la même parité. Les trois cases sont donc Y.',
        'Y touche C3 et les deux 4. Son indice, de parité opposée, vaut 3 : ses seuls voisins sont B2, C3 et D2. Il ne reste à la case C2 qu’une sortie pour rejoindre le reste de Y, par C1.',
      ],
      set: { guardian: 'B3 C2 D3 C1', B2: 'B2', D2: 'D2', C3: 'C3' },
      support: 'B2 D2 C3',
    },
    {
      title: 'Le 3 du coin est le gardien',
      paragraphs: [
        'B1 touche Y en C1 et le 4 en B2. Si A1 n’était pas Y, B1 ne pourrait être Y puisqu’elle touche A1, qui n’est pas un voisin autorisé de Y. Parmi les voisins de Y, seul B2 peut occuper B1 sans faire toucher deux régions de même parité. B1 serait donc B2.',
        'Le 3 du coin ne peut rester réduit à sa seule case : elle n’a que deux côtés sur le plateau. A2 devrait donc prolonger A1. Mais B2 occuperait alors uniquement B1 et B2, entouré de A1 et de Y. Le 4 n’aurait que deux voisins. Donc A1 est Y.',
      ],
      aliases: { guardian: 'A1' }, set: { guardian: 'A1' },
      badges: { A1: '−' }, support: 'B1 B2 A2 C1 C2 B3 D2 D3',
    },
    {
      title: 'Les sorties de B2 et du gardien',
      paragraphs: [
        'B1 ne peut être que A1 ou B2. Si B1 était B2 et A2 était A1, le 4 serait enfermé en deux cases. Si B1 et A2 étaient tous deux B2, le 3 du coin serait coupé de C1 et des autres cases de sa propre région. B1 est donc A1.',
        'B2 doit maintenant sortir vers A2. Ses seuls contacts jusque-là sont avec A1. Pour atteindre quatre voisins, il doit descendre en A3 puis A4. B3 dans A1 n’a alors qu’une sortie vers B4. Avec B4 dans A1, B2 doit prolonger sa descente en A5.',
        'À droite, D3 doit sortir par D4. Son autre sortie apparente, E3, touche le 3 en F3, qui n’est pas un voisin autorisé de A1.',
      ],
      set: { guardian: 'B1 B4 D4', B2: 'A2 A3 A4 A5' },
      support: 'A1 B2 B3 C1 C2 C3 D2 D3 E3 F3',
    },
    {
      title: 'A1 suit le bord et D2 se déploie derrière',
      paragraphs: [
        'Le morceau de A1 qui contient son indice et C1 ne peut rejoindre B3 ou D3 que par D1, puis E1. D2 n’a alors que E2 comme sortie. E1 doit donc poursuivre par F1, puis G1, car F2 touche le 3 en F3 et ne peut pas être A1.',
        'F2 et E3 touchent chacun A1 et D2, et ne peuvent pas appartenir à A1, à cause de F3. Les deux autres voisins de A1, B2 et C3, ne peuvent pas toucher D2, de même parité. F2 et E3 appartiennent donc à D2. D2 touche F3.',
      ],
      set: { guardian: 'D1 E1 F1 G1', D2: 'E2 F2 E3' },
      badges: { F3: '−' }, support: 'C1 C2 D2 D3 D4 F3',
    },
    {
      title: 'Les trois morceaux de Y doivent se rejoindre',
      paragraphs: [
        'Y a un morceau sur le bord du haut et deux morceaux en bas, B3–B4 et D3–D4. Ses trois contacts sont déjà pris par les deux 4 et le 1. Rayons pour Y chaque autre 3 et toutes les cases qui le touchent par un côté.',
        'Le masque sert à suivre les raccordements. Il reste des passages ouverts qui ne seront pas tous empruntés. Une case devient certaine quand tous les raccords possibles doivent la traverser.',
      ],
      exclude: { guardian: secretGuardExclusions }, showExclusions: 'guardian',
      support: 'A1 B3 B4 D3 D4 G1 I3 K4 M3 Q2',
      rule: 'Pour une région saturée, tout contact extérieur à sa liste de voisins élimine un passage.',
    },
    {
      title: 'Le morceau du haut longe le bord jusqu’à N1',
      paragraphs: [
        'Depuis G1, un détour par G2 mène tout au plus à H2. Sans H1, ce serait une impasse : G3 touche F3, et I2 et H3 touchent I3. Le bloc du haut passe donc par H1 et I1. I2 est interdit et I1 doit poursuivre en J1.',
        'Sur la ligne 3, de G3 à N3, chaque case est un 3 distinct de A1 ou touche l’un de ces 3. Le raccord doit contourner cette bande par le haut. En colonne M, M2 touche aussi M3, donc le passage se fait en M1. Pour y arriver il faut L1, et pour poursuivre il faut N1. Entre J1 et L1, le choix reste ouvert à cette étape.',
      ],
      set: { guardian: 'H1 I1 J1 L1 M1 N1' }, showExclusions: 'guardian',
      support: 'G1 G2 H2 G3 H3 I2 I3 J3 K3 K4 L3 M2 M3 N3',
    },
    {
      title: 'Y doit redescendre en O3',
      paragraphs: [
        'Le morceau du haut ne peut pas rejoindre les bras du bas par B2 ou D2. Il ne peut pas non plus franchir la ligne 3 entre G et N. À l’est, il ne peut pas atteindre les colonnes au-delà de Q en restant dans les deux premières lignes, puisque Q1 et Q2 sont interdits.',
        'Dans ce secteur, P3 n’est accessible depuis le nord que par O3 puisque P2 est interdit. Le seul premier passage de la ligne 2 à la ligne 3 est donc O2 → O3. Plus bas, à partir de O3, le raccord a encore le choix entre O4 et P3.',
      ],
      set: { guardian: 'O2 O3' }, showExclusions: 'guardian',
      support: 'B2 D2 N1 M3 Q1 Q2 Q3 P2 P3 O4',
    },
    {
      title: 'Les deux 4 sont de part et d’autre du raccord',
      paragraphs: [
        'Entre les deux 4 se trouvent les trois cases de Y autour du 1 : B3, C2 et D3. Un chemin reliant B2 à D2 en évitant Y pourrait se fermer par les diagonales B2–C3 et C3–D2. Il ne peut pas traverser le 1, puisque le 1 ne touche que Y.',
        'Ce tour enfermerait C2 d’un côté et B3 et D3 de l’autre. Or ces trois cases doivent se relier dans Y. Les deux 4 ne peuvent donc pas être reliés sans traverser Y. En particulier, une chaîne de cases interdites à Y qui part de D2 ne peut pas rejoindre B2.',
      ],
      showExclusions: 'guardian', support: 'B2 C2 D2 B3 C3 D3',
      rule: 'Une bande de cases exclues de Y reste du côté du 4 qu’elle atteint.',
    },
    {
      title: 'La bande des 3 donne deux contacts à D2',
      paragraphs: [
        'Sur la ligne 3, la chaîne de cases exclues de Y va de E3, dans D2, jusqu’à N3. I2 et M2 s’y rattachent en touchant I3 et M3. Elles ne peuvent pas appartenir à B2. Comme elles touchent Y par I1 et M1, elles ne peuvent être que D2. N3 est D2 pour la même raison, au contact de Y en O3.',
        'D2 a maintenant ses quatre voisins : Y, F3, I3 et M3. P2 touche Y et le 3 en Q2. Puisque D2 ne peut plus toucher Q2, P2 est B2. Le tracé de Y donne ainsi un contact de chaque côté de son passage en O2.',
      ],
      set: { D2: 'I2 M2 N3', B2: 'P2' },
      badges: { I3: '−', M3: '−', Q2: '−' },
      support: 'E3 F3 G3 H3 I3 J3 K3 L3 M3 I1 M1 O2 O3 Q2',
    },
    {
      title: 'La saturation de D2 affine le masque de Y',
      paragraphs: [
        'K3 est dans la bande interdite à Y qui rejoint D2. Elle touche K4, donc elle ne peut pas être D2, dont les voisins sont connus. Elle ne peut pas non plus être B2, de l’autre côté du raccord. K3 est donc une case que Y ne peut pas toucher. Cela exclut K2 pour Y.',
        'Entre J1 et L1, le détour inférieur par K2 est fermé. Le passage est K1. K2 touche maintenant Y en K1 et la bande par K3. Elle est donc D2. K3 touche à la fois D2 et K4, deux régions distinctes : elle doit appartenir à l’une des voisines déjà connues de D2. K4 a par conséquent la même parité que D2.',
      ],
      set: { guardian: 'K1', D2: 'K2' }, exclude: { guardian: 'K2' }, showExclusions: 'guardian',
      badges: { K4: '+' }, support: 'J1 J2 K1 K3 K4 L1 L2 I3 J3 D2',
      rule: 'Une case sans identité connue peut déjà être un voisin interdit.',
    },
    {
      title: 'G4 et E6 prennent la parité de D2',
      paragraphs: [
        'E4 touche Y en D4 et D2 en E3. Si elle était Y, F4, voisine du 3 en G4, serait D2 : elle est dans la bande du côté de D2 et ne peut être un autre voisin de Y. Ce serait un contact supplémentaire interdit à D2. Donc E4 est D2.',
        'F4 et E5, au contact de D2 en E4, ne peuvent prolonger D2 puisqu’elles touchent G4 et E6. Elles ne peuvent être Y non plus. Elles appartiennent donc à F3, I3 ou M3 et imposent le signe + à G4 et E6. F4 touche F3 du même signe que ses trois candidats, donc F4 est F3.',
        'G3, entre F3 et G4, est F3 ou G4. Si G2 appartenait à Y, aucun de ces deux propriétaires ne pourrait toucher G2. G2 est donc D2 et G3 est F3.',
      ],
      set: { F3: 'F3 F4 G3', D2: 'E4 G2' }, badges: { G4: '+', E6: '+' },
      support: 'D4 E3 E5 G1 G4 E6 F3 D2 I3 M3',
    },
    {
      title: 'Un raccord à deux bandes se forme en haut',
      paragraphs: [
        'H2 est entre Y en H1 et D2. H3 touche F3 et I3, distinctes et du même signe. Si H2 est Y, H3 doit être D2, seul voisin de Y qui puisse toucher F3 et I3. Si H2 est D2, H3 doit être encore D2 : un autre voisin commun serait de même signe que D2 et ne pourrait pas le toucher.',
        'Le bloc de D2 qui contient l’indice n’a plus qu’une sortie par H2. Le même test de sortie force J2 depuis I2 et L2 depuis K2. Les sorties apparentes J3 et L3 sont des impasses pour D2 : J3 est coincée entre I3, J4 interdit car voisin de J5, et K3 interdit car voisin de K4. L3 est bloquée de la même façon par K3, M3 et L4.',
        'Le morceau de D2 qui arrive en M2 doit rejoindre N3. Il ne lui reste que N2 pour sortir. Y, désormais bloquée par N2, rejoint O2 depuis N1 en passant par O1.',
      ],
      set: { D2: 'H3 H2 J2 L2 N2', guardian: 'O1' },
      support: 'G2 H1 I1 I2 I3 J1 J3 J4 J5 K1 K2 K3 K4 L1 L3 L4 M1 M2 M3 N1 N3 O2',
    },
    {
      title: 'F3 rejoint E6 et bloque une porte de Y',
      paragraphs: [
        'F3 n’a plus que F5 pour sortir de son bloc, et E5, qui a la même parité que F5, doit alors être F3. F3 touche E6 et connaît ses trois voisins. D5 est entre Y et F3, dont le seul voisin commun est D2. Y en D4 ne peut plus sortir que par C4. Le 1 est désormais entouré de Y.',
        'Dans la colonne E, E1 est dans le morceau du haut, E2 à E5 sont à D2 ou F3, et E6 et E7 sont interdits à Y. Le raccord des morceaux du bas vers O3 doit franchir cette colonne sous la ligne 7.',
      ],
      set: { D2: 'D5', F3: 'F5 E5', guardian: 'C4' }, showExclusions: 'guardian',
      support: 'H3 F3 F4 G3 G4 E4 E6 E7 D4 C3 O3',
    },
    {
      title: 'D5 oblige les trois bras à descendre ensemble',
      paragraphs: [
        'D5 est D2, mais son fragment est séparé de l’indice. D4 est Y, E5 est F3, et D6 touche E6 de la même couleur que D2. Il ne reste que C5, puis C6 pour sortir. B5, entre Y et B2, ne peut être D2. Puisqu’elle touche C5, elle ne peut être B2 non plus et elle est Y.',
        'B5 n’a plus que B6 pour sortir, et B6 n’a que B7 une fois C6 attribuée. B2 poursuit en A6, A7 et A8 le long du bord. D2 en C6 est forcé de descendre en C7, puisque D6 lui est interdite. Y poursuit en B8, puis B2 en A9.',
      ],
      set: { D2: 'C5 C6 C7', guardian: 'B5 B6 B7 B8', B2: 'A6 A7 A8 A9' },
      support: 'C4 D4 D5 D6 E5 E6 B4 A5',
    },
    {
      title: 'Le raccord de D6 contraint le virage ouest',
      paragraphs: [
        'D6, entre D2 et E6, appartient à F3, I3 ou M3. Sa seule sortie est D7, puisque C6 et D5 sont D2, et E6 est un autre indice. D7 partage donc son propriétaire avec D6. Le fragment de D2 en C7 doit descendre en C8.',
        'Y doit sortir de B8 par B9. B2 en A9 doit suivre le bord jusqu’en A10 et tourner en B10, puis C10. Y en B9 sort donc par C9. D2 en C8 sort par D8 et Y en C9 sort par D9. Cela force la sortie de D2 en E8.',
        'D7 ne peut plus rejoindre son indice par D8. E7, puis F7, prennent son même propriétaire. E6 ne pourrait avoir que deux voisines si F6 était dans F3 : E5 est F3, et D6 et E7 partagent le même propriétaire. Donc F6 est E6.',
      ],
      set: { D2: 'C8 D8 E8', guardian: 'B9 C9 D9', B2: 'A10 B10 C10', E6: 'E6 F6' },
      note: { D6: 'même propriétaire que D7, E7 et F7, parmi F3, I3 et M3',
        D7: 'même propriétaire que D6', E7: 'même propriétaire que D6', F7: 'même propriétaire que D6' },
      support: 'B8 C6 C7 D5 E5 F5 A9 E6',
    },
    {
      title: 'Deux trajets restent possibles autour de E9',
      paragraphs: [
        'Le morceau de D2 du haut doit rejoindre celui d’E8. Sa seule sortie encore ouverte est N4, sous N3. Les détours par J3 et L3 sont des impasses, et Y ferme O3.',
        'E9 est entre Y en D9 et D2 en E8. E9 appartient à l’une des deux. Si E9 est Y, le fragment de D2 en E8 ne peut poursuivre que par F8.',
        'Si E9 est D2, le morceau de Y en D9 doit sortir par D10. Le bras de B2 en C10 doit donc contourner D10 par C11 puis D11 et E11. Avec D11 et C10 dans B2, Y doit continuer de D10 en E10. On conserve les deux passages, en E9 et en E10, sans poser de propriétaire certain sur ces cases.',
      ],
      set: { D2: 'N4' },
      note: { E9: 'Y ou D2', F8: 'D2 si E9 est Y', D10: 'Y si E9 est D2',
        E10: 'Y si E9 est D2', C11: 'B2 si E9 est D2', D11: 'B2 si E9 est D2', E11: 'B2 si E9 est D2' },
      support: 'D9 E8 C10 B10 F7 F8 D10 E10',
    },
    {
      title: 'O5 est le passage obligé à l’est',
      paragraphs: [
        'Depuis O3, en masquant O5, Y peut s’étendre vers la droite. Mais pour retourner à gauche de l’îlot, N4 est D2 et les 3 interdisent les passages par P6, Q7, R8 et les cases de la pointe droite. Les cases encore accessibles depuis O3 restent dans cette poche du haut et de droite. Aucune ne rejoint D9.',
        'Il faut donc O5. Pour rejoindre le bas, un trajet de Y quitte ensuite O5 par N5 ou O6. Les approches par O4 ou P5 restent ouvertes.',
      ],
      set: { guardian: 'O5' }, showExclusions: 'guardian',
      note: { N5: 'sortie possible de Y vers le bas', O6: 'sortie possible de Y vers le bas' },
      support: 'O3 N4 O4 P4 P5 P6 Q7 R8 S8 T9 U5 U6 U8 D9',
      rule: 'Une case est obligatoire si la masquer coupe le raccord, même avec plusieurs chemins de chaque côté.',
    },
    {
      title: 'Le trajet de Y place P7 du côté de B2',
      paragraphs: [
        'Si Y descend par O6, P6 touche Y et le 3 P7. P6 doit être B2, puisque les contacts de D2 sont connus. Si Y tourne vers N5, la case O6, au sud du virage, est du côté opposé à N4 et D2. Elle est alors B2 ou Y. Dans les deux cas, P7 peut rejoindre B2 par des cases exclues de Y en passant par P6.',
        'Q8 et S9 se rattachent à P7 par Q7, R8 et R9, toutes interdites à Y. Q2 est déjà relié à B2 par P2. À droite, U4, T6 et U7 sont eux aussi reliés entre eux par des cases interdites à Y.',
      ],
      note: { O6: 'Y ou B2' }, showExclusions: 'guardian',
      support: 'N4 O5 N5 O6 P6 P7 Q7 Q8 R8 R9 S9 P2 Q2 U4 T5 T6 U5 U6 U7',
    },
    {
      title: 'La parité de J5 se lit dans l’îlot central',
      paragraphs: [
        'Les huit indices centraux sont reliés à D2 par la bande des cases interdites à Y. E6 rejoint cette bande par E5, et J5 par J4, qui touche aussi K4. Si le groupe U4–T6–U7 était également du côté de D2, le côté de B2 ne contiendrait que B2, Q2, P7, Q8 et S9. Une fois le contact B2–Y retiré, ces cinq régions auraient chacune trois voisins de ce côté. Leur somme serait impaire. Or chaque contact interne doit y compter deux fois. U4, T6 et U7 sont donc du côté de B2.',
        'Du côté de D2, les huit indices ont chacun trois contacts internes, après retrait du contact de D2 avec Y. Les deux couleurs y ont donc quatre indices chacune. On connaît déjà quatre signes + : D2, G4, E6 et K4. J5 est le quatrième signe −, avec F3, I3 et M3.',
      ],
      badges: { J5: '−' }, support: 'B2 Q2 P7 Q8 S9 U4 T6 U7 D2 F3 I3 M3 G4 E6 J5 K4',
      rule: 'On recompte les contacts à l’intérieur des côtés dessinés par le raccord.',
    },
    {
      title: 'K3 fixe le raccord entre I3 et M3',
      paragraphs: [
        'K3 touche D2 et K4. Elle doit être I3 ou M3 : F3 a déjà ses trois voisins. Si K3 était M3, elle ne pourrait se raccorder que par L3, puisque J3 touche I3, de même signe. J3, entre I3 et M3 et au contact de J2 dans D2, serait alors D2. Mais J4 se trouverait entre les deux indices de signes opposés J5 et K4, donc serait l’un des deux, et aucun ne peut toucher D2 en J3.',
        'K3 est donc I3, et J3 doit la raccorder à son indice. L3 est la case entre les deux 3 négatifs et touche L2 : elle est D2. M3 doit sortir en M4, car ses trois autres côtés touchent D2. L4, entre K4 et L3, ne peut que I3 ou M3. Au contact de M4, c’est donc M3.',
      ],
      set: { I3: 'I3 J3 K3', D2: 'L3', M3: 'M3 M4 L4' },
      support: 'K2 K4 J2 J4 J5 L2 M2 N3 D2 F3',
    },
    {
      title: 'Les derniers voisins de I3 et de M3',
      paragraphs: [
        'J4 est K4 ou J5, et touche I3 en J3. Elle est donc K4. Si I4 était aussi K4, le bloc de I3 serait entouré seulement de D2 et K4. I4 est donc I3. H4 touche D2 et G4, deux régions distinctes du même signe, et touche I3 en I4. Parmi les voisins de D2, seul I3 peut occuper H4. I3 touche donc G4 et son compte est complet.',
        'J5 doit toucher G4, E6 et K4, puisqu’il ne peut pas toucher D2 et qu’il n’y a pas d’autre région positive de ce côté. K4 touche aussi I3 et M3. E6 a déjà F3 et J5, et son troisième voisin, parmi les négatifs, est forcément M3 puisque I3 et D2 ont leurs comptes complets.',
        'Cela réduit le groupe D6, D7, E7 et F7 à F3 ou M3. G6 appartient à E6 ou à J5 : si E6 s’arrête en F6, il doit rencontrer J5 en G6. Par G5, entre F3 et G4, on retrouve un lien entre ce choix et le tracé du côté gauche.',
      ],
      set: { I3: 'I4 H4', K4: 'K4 J4' },
      note: { D6: 'F3 ou M3, comme D7, E7 et F7', G5: 'F3 si G6 est E6, G4 si G6 est J5', G6: 'E6 ou J5' },
      support: 'H3 I3 J3 K3 J5 K4 E6 F6 D6 E7 F7 F3 G4 M3',
    },
    {
      title: 'La même poche force deux trajets voisins',
      paragraphs: [
        'D2 doit rejoindre son morceau d’E8 depuis N4. En masquant N5, les sorties vers l’est restent dans la poche qui borde les 3 de droite : O5 appartient à Y, P6 et Q7 touchent P7, et R8 touche Q8. À l’ouest de N4, M4 appartient à M3. Le détour ne rejoint donc pas le bas. N5 est D2.',
        'Pour Y, M5 est interdit car il touche M3 en M4, et O7 touche P7. Dans la même poche, si on masque N6, aucune sortie de O5 ne mène au raccord inférieur. N6 est donc Y. D2 doit prolonger N5 en M5 pour rejoindre son morceau du bas.',
      ],
      set: { D2: 'N5 M5', guardian: 'N6' }, exclude: { guardian: 'M5' }, showExclusions: 'guardian',
      support: 'N4 O3 O4 O5 M4 P6 Q7 R8 S8 T9 D9 E8',
    },
    {
      title: 'Le trajet de D2 verrouille K5',
      paragraphs: [
        'K5 touche K4 et J5, de couleurs opposées. Elle appartient à l’une des deux. L5 ne peut donc pas être D2, qui ne touche ni K4 ni J5. Depuis M5, D2 doit prendre M6. Avec M6 dans D2, Y doit quitter N6 par N7 : le détour par O6 ne mène pas au bas sans repasser par N6.',
        'L5 touche à la fois M5 dans D2 et M3 en L4. Elle ne peut appartenir qu’à D2 ou M3, et D2 est exclu. Donc L5 est M3. K5 ne peut plus être J5, du même signe que M3, et appartient à K4.',
        'M3 en L5 doit sortir par L6 pour atteindre E6. D2 ne peut alors sortir de M6 que par M7. À son tour Y perd le passage en M7 et doit descendre en N8.',
      ],
      set: { D2: 'M6 M7', guardian: 'N7 N8', M3: 'L5 L6', K4: 'K5' },
      support: 'K4 K6 J5 M5 N5 N6 O6 O7 O8 L4 L7 E6',
    },
    {
      title: 'G4 doit sortir et tranche le choix en E9',
      paragraphs: [
        'G4 touche déjà F3 et I3 et doit encore toucher J5. G5, entre G4 et F3, est l’une de ces deux régions. Si G5 était F3, G4 resterait une case seule avec deux voisins. Donc G5 est G4. G6 ne peut alors appartenir à E6, de même signe que G4 : c’est J5.',
        'E6 touche donc F3 et J5, et le propriétaire de D6, D7, E7 et F7 doit être M3 pour fournir son troisième voisin. G7, entre J5 en G6 et M3 en F7, ne peut pas être M3. Le fragment de M3 doit sortir de F7 par F8.',
        'D2 ne peut plus sortir de E8 par F8. Il prend E9. C’est le second cas du passage ouest : Y passe par D10 et E10, pendant que B2 prend C11, D11 et E11.',
      ],
      set: { G4: 'G4 G5', J5: 'J5 G6', M3: 'D6 D7 E7 F7 F8', D2: 'E9', guardian: 'D10 E10', B2: 'C11 D11 E11' },
      support: 'G3 F4 F5 H4 E6 F6 G7 E8 F9 D9 C10',
    },
    {
      title: 'Les trois bandes progressent sur les lignes 9 à 11',
      paragraphs: [
        'D2 quitte E9 par F9, Y quitte E10 par F10 et B2 quitte E11 par F11. M3 quitte F8 par G8, puisque F9 est D2. Les trois bandes ont alors chacune une seule sortie vers l’est, en G9, G10 et G11. Comme G7 est entre J5 et M3, elle ne peut prolonger M3 : G8 sort vers H8.',
        'J5 doit s’étendre en J6. I5 touche I3 et J5, tous deux négatifs, donc I5 ne peut pas être J5. K5 est K4, comme J4. À l’ouest, le fragment de J5 en G6 sort par H6, puis I6, car H5 touche I3 et ne peut pas être J5.',
        'H7, I7 et J7 sont chacun pris entre J5 et le bras de M3. Cela pousse M3 vers I8, J8 puis K8. Sous ce bras, D2 poursuit par H9, I9, J9, K9 et L9. Y et B2 avancent au même rythme sur les deux lignes du dessous.',
      ],
      set: { D2: 'F9 G9 H9 I9 J9 K9 L9', guardian: 'F10 G10 H10 I10 J10 K10 L10 M10',
        B2: 'F11 G11 H11 I11 J11 K11 L11 M11 N11', M3: 'G8 H8 I8 J8 K8', J5: 'J6 H6 I6' },
      support: 'E9 E10 E11 F8 G7 H7 I7 J7 J4 J5 K5 I4 I5 L8 M9 N8',
    },
    {
      title: 'Les petites enclaves rejoignent leurs indices',
      paragraphs: [
        'Depuis O5, Y doit sortir vers N6. N5 est D2, et le détour vers la droite ne rejoint rien sans O6. O6 appartient donc à Y. P6 et O7, entre Y et P7, sont toutes deux B2 puisque D2 ne touche pas P7.',
        'K6 est entre K4 et J5, et touche M3 en L6. K6 est donc K4. L6 sort par L7. Les cases G7 à J7, toutes entre J5 et M3, ne peuvent être que E6 ou K4. La seule sortie de cette bande est K7 : au nord, au sud et à l’ouest se trouvent J5 ou M3, et K7 touche K4. Aucun morceau de E6 ne pourrait rejoindre E6 par cette sortie. La bande est donc K4 et doit rejoindre l’indice par K7.',
        'H5 et I5 sont entre I3 et J5 et sont donc G4 ou K4. Si H5 était K4, il faudrait passer par I5, qui serait alors une impasse de K4. H5 est G4, ce qui force aussi I5 dans G4.',
      ],
      set: { guardian: 'O6', B2: 'P6 O7', M3: 'L7', K4: 'K6 G7 H7 I7 J7 K7', G4: 'H5 I5' },
      badges: { P7: '−' },
      support: 'O5 P5 P6 O7 N6 N7 N5 P7 L6 K5 J6 G6 H6 I6 G8 H8 I8 J8 K8 H4 I4 J5',
    },
    {
      title: 'Le gardien rejoint le trajet venu du haut',
      paragraphs: [
        'Depuis L7, M3 ne peut rejoindre K8 que par L8. M8, entre D2 en M7 et Y en N8, ne pourrait être Y sans toucher M3. C’est donc D2. Le morceau de D2 en L9 doit prolonger en M9, qui rejoint M8.',
        'Y, en M10, ne peut donc sortir que par N10. B2 poursuit en O11, puis remonte par O10, la ligne 11 s’arrêtant à O. N10 n’a qu’une seule sortie encore ouverte pour retrouver Y, par N9. N9 rejoint N8. Il reste à fixer la jonction d’O3 à O5, par O4 ou par P3.',
      ],
      set: { M3: 'L8', D2: 'M8 M9', guardian: 'N10 N9', B2: 'O11 O10' },
      support: 'K7 K8 L7 L9 M7 M10 N7 N8 N11 O9',
    },
    {
      title: 'Les premières contraintes du côté droit',
      paragraphs: [
        'Le morceau de B2 en P2 doit sortir par P1 ou P3. Toutes deux sont au contact de Y, et ne peuvent être que B2 ou Y. Q1 et Q3 ne peuvent être que Q2 ou B2 : si la case P correspondante est Y, sa voisine Q doit être B2 pour toucher Q2, et si elle est B2, les deux extrémités ont des signes opposés.',
        'Si P3 est Y, B2 doit suivre P1, Q1, R1, S1 et S2. Q3 est B2 aussi. Q2 doit alors sortir par R2 puis R3 pour atteindre ses deux autres voisins. Si P1 est Y, en revanche, P3 est B2 et Y doit passer par O4 pour aller de O3 à O5.',
        'Plus bas, si O8 est Y, P8, qui touche P7 et Q8, doit être B2. Le dernier contact de B2 est alors Q8. Réciproquement, si B2 ne touche pas Q8, O8 est B2. Ces conditions relient les décisions de raccordement aux contacts du côté droit.',
      ],
      note: { P1: 'B2 ou Y, B2 si P3 est Y', P3: 'B2 ou Y, B2 si P1 est Y', Q1: 'B2 ou Q2', Q3: 'B2 ou Q2',
        O8: 'B2 si B2 ne touche pas Q8', P8: 'B2 si O8 est Y' },
      support: 'O1 O2 O3 O4 O5 P2 Q1 Q2 Q3 R1 R2 R3 S1 S2 O7 N8 O9 P7 Q8 O10',
    },
    {
      title: 'Sans S9, le 4 ne peut pas sortir du coin inférieur',
      paragraphs: [
        'Partons du morceau de B2 en O7 et O10. À l’ouest se trouve Y, et la grille s’arrête au-dessous de la ligne 10 dès la colonne P. P7 et Q8 font obstacle au nord. Même en autorisant à B2 les cases près de Q8, il ne reste que R9 ou S10 pour franchir la frontière vers la droite. Ces deux portes touchent S9.',
        'B2 doit donc toucher S9 pour rejoindre P6 et P2. Ses quatre voisins sont désormais connus : Y, Q2, P7 et S9. S9 est négatif. Q8, au contraire, ne peut pas toucher B2.',
        'B2 doit passer par O8 et O9, car P8 et Q9 touchent Q8. R9, en haut de R10, ne fournirait aucune issue : Q9 et R8 touchent Q8, et S9 est un autre indice. Le raccord suit donc P10 jusqu’à T10, puis remonte par T9.',
        'P8 touche B2 en O8 et P7. Comme elle touche aussi Q8, elle ne peut être B2. P8 appartient à P7, ce qui établit le contact P7–Q8 et le signe positif de Q8.',
      ],
      set: { B2: 'O8 O9 P10 Q10 R10 S10 T10 T9', P7: 'P7 P8' },
      badges: { S9: '−', Q8: '+' }, support: 'P2 P6 O7 O10 P7 Q8 R8 R9 S9 N8 N9 N10',
    },
    {
      title: 'B2 doit contourner les 3 de droite',
      paragraphs: [
        'Si le raccord de B2 remontait depuis T9 par T8, il passerait ensuite par S8, S7, R7 et R6. Les sorties latérales de cette petite chaîne touchent Q8, T6 ou U7, que B2 ne peut pas toucher.',
        'Ce trajet enfermerait S9 en bas, entre B2 et le bord. La seule ouverture de cette poche serait Q6. Or Q6 touche P6 et R6, tous deux B2 : elle ne peut appartenir à aucune autre région positive. Dans la poche, S9 ne pourrait donc toucher que B2 et Q8, les seules régions positives qui y ont accès. Il lui faut trois voisins. Le détour par T8 est impossible.',
        'B2 doit prendre U9, puis V9, V8, W8, W7 et W6. Pour revenir vers l’ouest au-dessus des 3 interdits, il doit poursuivre par W5, W4 et W3, puis franchir la colonne U en U2. V2 et T2 prolongent U2 de chaque côté.',
      ],
      set: { B2: 'U9 V9 V8 W8 W7 W6 W5 W4 W3 V2 U2 T2' },
      note: { T8: 'le raccord de B2 ne passe pas par ici' },
      support: 'P6 P7 Q6 Q7 Q8 Q9 R6 R7 R8 R9 S7 S8 S9 T6 T7 T8 T9 U4 U7 V4 V7',
      rule: 'Une liaison possible peut enfermer une région avec trop peu de voisins distincts.',
    },
    {
      title: 'Le contournement fixe les signes du côté droit',
      paragraphs: [
        'V4 et V7 touchent B2 par le bord droit, et touchent respectivement U4 et U7. Elles ne peuvent pas appartenir à B2, qui ne touche aucun de ces deux indices. Elles appartiennent donc à des voisins négatifs de B2. U4 et U7 sont positifs. T6 est alors négatif, puisque la répartition des signes est complète. T8 ne peut pas appartenir à B2 : T7 serait entre B2 et T6, de signes opposés, dont le contact est interdit.',
        'V7 doit rejoindre son indice par V6. U6, entre T6 et U7, ne peut être que T6 ou U7. Au contact de V6, négatif et distinct de T6, U6 est U7. V6 doit donc sortir en V5. V4, également négative, prend le même propriétaire. Enfin U5 est entre U4 et U7, tous deux positifs, et prend aussi le propriétaire négatif de V5.',
        'U8 touche U7 et B2, donc elle est négative. Elle ne peut se raccorder que par T8, puis S8, puisque T7 est entre T6 et U7 et ne peut appartenir à aucun des voisins négatifs de B2. S8 touche S9 et appartient donc à S9. T7, entre T6 et U7, ne peut plus être T6 au contact de S8 et est U7.',
      ],
      set: { S9: 'S9 S8 T8 U8', U7: 'U7 U6 T7' }, exclude: { B2: 'T8' }, showExclusions: 'B2',
      badges: { U4: '+', U7: '+', T6: '−' },
      note: { V4: 'même propriétaire que V5, V6, V7 et U5', V7: 'Q2, P7 ou S9, comme V4' },
      support: 'Q8 B2 Q2 P7 W4 W5 W6 W7 V8 U9 U4 U7 S9 T6 T7 T9',
    },
    {
      title: 'Les contacts de droite se ferment',
      paragraphs: [
        'R8 touche S9 en S8 et Q8 dans son indice. Ces régions sont de signes opposés. R8 appartient à l’une des deux et les met en contact. S9 touche donc B2, U7 et Q8, et ne peut toucher U4.',
        'Le groupe U5, V4, V5, V6 et V7 touche U4, U7 et B2. Il ne peut être S9, qui ne touche pas U4, ni P7, qui touche déjà B2 et Q8 et aurait quatre voisins. Il est donc Q2.',
        'T6 ne touche pas B2. Il doit donc toucher les trois autres régions positives, U4, U7 et Q8. Les comptes fermés imposent enfin P7–U4. On connaît maintenant tous les contacts à droite, avec leurs deux couleurs.',
      ],
      set: { Q2: 'Q2 U5 V4 V5 V6 V7', Q8: 'Q8', T6: 'T6', U4: 'U4' },
      support: 'R8 S8 S9 Q8 B2 P7 U4 U7 T6',
    },
    {
      title: 'Les fragments de Q2 et U4 retrouvent leur indice',
      paragraphs: [
        'Le morceau de Q2 en V4 a pour seules sorties successives V3, U3 puis T3. Cela oblige B2 en W3 à se raccorder par W2. U4, qui touche Q2 sur trois côtés, doit sortir par T4 pour atteindre ses deux autres voisins. Q2 doit donc prolonger T3 en S3.',
        'T5 est entre U4 en T4 et T6, et touche Q2 en U5. Elle est U4, car T6 et Q2 ont le même signe. B2 en T2 doit sortir par S2 maintenant que T3 est Q2.',
      ],
      set: { Q2: 'V3 U3 T3 S3', B2: 'W2 S2', U4: 'T4 T5' },
      support: 'Q2 U2 V2 W3 V4 U4 U5 T6 S4 R3',
    },
    {
      title: 'Q8 et P7 sont forcés de sortir l’un après l’autre',
      paragraphs: [
        'R9, entre S9 et B2, est S9 ou B2. Q9, entre Q8 et B2, est P7 ou S9. Si Q9 était P7, R9 serait B2 et R8, qui touche alors B2 et Q8, serait S9. Q8 serait entouré de P7 et S9 sur ses quatre côtés et ne pourrait toucher T6. Donc Q9 est S9 et doit retrouver son indice par R9. P9 est B2. Q8 doit passer par R8 puis R7 pour atteindre T6.',
        'S7, entre S9 et U7, touche R7 dans Q8 et ne peut pas être U7. C’est S9. T6 en T6 n’a que S6 pour atteindre Q8 : ses autres voisins sont U4 et U7. S6 est donc Q8.',
        'P7 n’a que Q7 pour prolonger son bloc, puis Q6 pour rejoindre son voisin U4. Si R6 était P7, le morceau de Q8 en S6 serait obligé de prendre S5, qui touche U4 de même signe. Donc R6 est Q8, et P7 doit poursuivre en Q5.',
      ],
      set: { S9: 'Q9 R9 S7', B2: 'P9', Q8: 'R8 R7 S6 R6', P7: 'Q7 Q6 Q5' },
      support: 'P7 P8 Q8 Q10 O9 P10 R10 S8 T6 T5 T7 U6 P6 S5',
    },
    {
      title: 'Le tracé de Y se ferme en O4',
      paragraphs: [
        'S5 est entre U4 et Q8, deux régions positives. Leurs seuls voisins communs sont P7 et T6. T6 est déjà entouré de ses trois voisins, donc S5 est P7 et doit sortir par R5. S4 est entre S5 et U4, et touche Q2 en S3 : elle ne peut être P7. C’est donc U4.',
        'Q2 doit se prolonger en R3, puis en R2 pour rejoindre son indice. R4, entre P7 en R5 et U4 en S4, touche Q2 en R3 : elle est U4. Q4 est alors P7 ou U4. Si Q4 était U4, P4 n’aurait aucun propriétaire possible entre U4 et O4. En effet, O4 est Y ou D2, qui ne touchent ni U4 ni ses trois voisins. Donc Q4 est P7, ce qui force P4 en B2 et O4 en Y. Les trois fragments de Y sont enfin reliés.',
        'Le long de Y, P5 est B2 car elle touche P7 en Q5. Q3 touche P7 en Q4 et l’indice Q2 : elle est B2, parmi ses deux possibilités B2 et Q2.',
      ],
      set: { P7: 'S5 R5 Q4', U4: 'S4 R4', Q2: 'R3 R2', guardian: 'O4', B2: 'P4 P5 Q3' },
      support: 'S6 T6 T5 T4 S3 Q2 R2 N4 O3 O5 P3 Q5',
    },
    {
      title: 'Le dernier raccord passe sur le bord supérieur',
      paragraphs: [
        'Depuis S2, B2 ne peut rejoindre P2 que par S1. R2 et S3 sont dans Q2 et bloquent les autres sorties. Le raccord suit alors le bord par R1, Q1 et P1, puis rejoint P2.',
        'Le morceau de B2 en Q3 ne peut sortir que par P3. Q2 et R3 appartiennent à Q2, et Q4 est dans P7. P3 relie donc Q3 au reste de B2. Toutes les cases ont désormais un propriétaire et les dix-huit régions sont raccordées à leurs indices.',
      ],
      set: { B2: 'S1 R1 Q1 P1 P3' },
      support: 'S2 R2 S3 P2 Q2 Q3 R3 Q4 P4',
      checkpoint: 'Grille résolue. Le code de la ligne 5 est 112231112113121.',
    },
  ],
};
