const example = {
  puzzle: {
    columns: 'ABCDEF', rows: 6, missing: [],
    clues: { A1: 2, D1: 1, F1: 2, C2: 1, E3: 3, B4: 2, D4: 6, B6: 3, D6: 2 },
  },
  steps: [
    {
      title: 'Neuf régions sur une grille de 6 × 6',
      paragraphs: [
        'Chaque indice compte ses régions voisines. Le 6 de D4 doit toucher une grande partie des neuf régions de cette grille. Commençons par compter ce que cela impose à chacune des deux couleurs.',
      ],
    },
    {
      title: 'Les six voisines de D4 forment une couleur entière',
      paragraphs: [
        'Les neuf indices totalisent 22. Chaque contact compte une fois dans la somme des indices de chacune des couleurs. Les deux couleurs totalisent donc 11 chacune.',
        'D4 touche six régions distinctes. Dans sa propre couleur, il reste au plus deux régions dont les indices doivent totaliser 5. Il faut donc exactement un 2 et un 3. Les six régions de l’autre couleur touchent toutes D4, y compris les deux 1.',
      ],
      support: 'A1 D1 F1 C2 E3 B4 D4 B6 D6',
      rule: 'Le degré de D4 borne la taille de l’autre classe de couleur.',
    },
    {
      title: 'D4 garde les deux 1',
      paragraphs: [
        'C1 et D2 touchent les deux 1. Elles appartiennent à leur gardien commun D4, car aucun des 1 ne peut toucher l’autre. E1 touche le 1 en D1 et un autre indice en F1. E1 appartient aussi à D4 pour que D1 ne touche pas F1.',
        'C1 ne peut se raccorder que par B1, puis B2. E1 doit sortir par E2. E3 touche donc D4 en E2. E3 est le 3 de la couleur opposée à D4, et B6 est le 3 de la couleur de D4. Il reste à départager B4 et D6 pour le 2 de cette couleur.',
      ],
      set: { D4: 'D4 C1 D2 E1 B1 B2 E2', D1: 'D1', C2: 'C2' },
      support: 'A1 F1 E3 B6 B4 D6',
    },
    {
      title: 'La colonne D départage B4 et D6',
      paragraphs: [
        'F1 touche déjà D4 en E1. F2 touche elle aussi D4, en E2, et ne peut donc pas être une seconde voisine de F1, de même couleur que D4. F1 doit sortir par F2. F3, qui touche E3 de la même couleur que F1, ne peut pas prolonger F1. Elle appartient à la seconde voisine de F1.',
        'Cette voisine a la couleur de D4. Aucune case de la colonne D ne peut appartenir à deux régions de cette couleur. D1 est le 1 de bord, D2 et D4 sont D4, D3 et D5 touchent D4, et D6 est un indice. Une région qui contient F3 ne peut donc pas rejoindre B4 ou B6 à travers la colonne D. La seconde voisine de F1 est D6. F3 doit se raccorder par F4.',
      ],
      set: { F1: 'F1 F2', D6: 'D6 F3 F4', E3: 'E3' },
      support: 'E2 D1 D2 D3 D4 D5 B4 B6',
    },
    {
      title: 'Le graphe des voisins est complet',
      paragraphs: [
        'D6 touche F1 et E3 en F3. Son compte de 2 est complet. Il ne peut donc toucher ni A1 ni B4. A1 et B4 sont de la couleur opposée à D4 et doivent toucher D4 et B6. E3, le 3 opposé, touche les trois régions de la couleur de D4.',
        'E4 touche à la fois D4 et D6. Elle doit être E3 ou F1, leurs seules voisines communes. Comme elle touche E3, elle ne peut être F1, de même couleur. E4 est E3, et le morceau de D6 doit passer de F4 à F5.',
      ],
      set: { E3: 'E4', D6: 'F5' },
      support: 'D6 F3 F1 E3 D4 A1 B4 B6',
    },
    {
      title: 'D4 se raccorde par la ligne 3',
      paragraphs: [
        'B2 ne peut rejoindre D4 que par B3, et D2 ne peut sortir de son bloc que par D3 ou par E2. La seule sortie de ce bloc du côté droit est D3, puisque E3 et F2 sont étrangères à D4.',
        'A1 doit s’étendre en A2, car B1 est D4. Sa seule sortie est A3. A3 ne peut être directement B6, de même couleur que D4 en B3, donc elle prolonge A1. A4 touche B4 de la même couleur que A1 et doit donc être B6. B3 n’a plus que C3 pour se raccorder à D3.',
      ],
      set: { D4: 'B3 C3 D3', A1: 'A1 A2 A3', B6: 'B6 A4', B4: 'B4' },
      support: 'A1 B1 B2 C1 C2 D2 D4 B4 E2 E3 F2',
    },
    {
      title: 'E3 doit passer entre les deux régions du bas',
      paragraphs: [
        'C6 est entre B6 et D6, deux régions distinctes de même couleur. Leur seule voisine commune est E3. Pour rejoindre son indice, C6 doit sortir par C5.',
        'B5 touche B4 et B6. Elle ne peut appartenir qu’à l’une des deux. C5 appartient à E3, de même couleur que B4, donc B5 est B6. A4 doit sortir par A5 pour rejoindre B6. C4, entre B4 et E3, doit être D4 ou B6. Elle touche D4 et ne peut donc être B6. D5 est entre D4 et D6 et touche C5. Le même test force D5 dans E3.',
      ],
      set: { E3: 'C6 C5 D5', B6: 'B5 A5', D4: 'C4' },
      support: 'D4 D6 B4 B6 E3 A4',
    },
    {
      title: 'Les dernières cases du bord inférieur',
      paragraphs: [
        'La partie de E3 qui contient l’indice doit sortir par E5 pour atteindre D5. D6 doit sortir par E6 depuis son indice. F5, qui ne peut plus passer par E5, rejoint le bloc de D6 par F6.',
        'A6 touche seulement deux cases de B6. Si elle appartenait à une autre région, elle serait isolée de son indice. Elle est donc B6. On obtient une grille complète et les longueurs 2, 3 et 1 en ligne 5.',
      ],
      set: { E3: 'E5', D6: 'E6 F6', B6: 'A6' },
      support: 'A5 B6 D5 D6 E3 E4 F4 F5',
      checkpoint: 'Exemple résolu. Le code de la ligne 5 est 231.',
    },
  ],
};
