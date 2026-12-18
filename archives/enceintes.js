const enceintes = {
  "puzzle": {
    "columns": "ABCDEFGHIJKLMNOPQRST",
    "rows": 16,
    "missing": [
      "B1",
      "I1",
      "J1",
      "N1",
      "P1",
      "R1",
      "S1",
      "T1",
      "M2",
      "S2",
      "T2",
      "F3",
      "L3",
      "M3",
      "N3",
      "T3",
      "A4",
      "F4",
      "H4",
      "I4",
      "J4",
      "M4",
      "N4",
      "O4",
      "H5",
      "N5",
      "A6",
      "D6",
      "G6",
      "L6",
      "O6",
      "D7",
      "F7",
      "N7",
      "O7",
      "P7",
      "A8",
      "D8",
      "F8",
      "G8",
      "K8",
      "O8",
      "P8",
      "Q8",
      "G9",
      "H9",
      "L9",
      "A10",
      "E10",
      "H10",
      "I10",
      "M10",
      "N10",
      "P10",
      "Q10",
      "H11",
      "I11",
      "J11",
      "L11",
      "M11",
      "N11",
      "P11",
      "A12",
      "E12",
      "F12",
      "I12",
      "J12",
      "L12",
      "M12",
      "P12",
      "Q12",
      "T13",
      "A14",
      "S14",
      "T14",
      "A15",
      "B15",
      "D15",
      "R15",
      "S15",
      "T15",
      "A16",
      "B16",
      "C16",
      "D16",
      "E16",
      "G16",
      "H16",
      "J16",
      "L16",
      "N16",
      "O16",
      "Q16",
      "R16",
      "S16",
      "T16"
    ],
    "clues": {
      "A1": 1,
      "C1": 1,
      "H1": 1,
      "K1": 1,
      "M1": 44,
      "B2": 1,
      "D2": 1,
      "F2": 1,
      "N2": 1,
      "P2": 1,
      "R2": 1,
      "B4": 1,
      "D4": 1,
      "L4": 1,
      "P4": 1,
      "R4": 1,
      "T4": 1,
      "B6": 1,
      "F6": 1,
      "J6": 1,
      "N6": 1,
      "P6": 1,
      "R6": 1,
      "T6": 1,
      "H7": 7,
      "L7": 12,
      "B8": 1,
      "H8": 1,
      "J8": 1,
      "N8": 1,
      "R8": 1,
      "T8": 1,
      "M9": 1,
      "P9": 2,
      "Q9": 2,
      "B10": 1,
      "D10": 1,
      "J10": 1,
      "L10": 1,
      "R10": 1,
      "T10": 1,
      "E11": 2,
      "F11": 2,
      "K11": 2,
      "B12": 1,
      "D12": 1,
      "H12": 1,
      "K12": 2,
      "N12": 1,
      "R12": 1,
      "T12": 1,
      "B14": 1,
      "D14": 1,
      "F14": 1,
      "P14": 1,
      "R14": 1,
      "H15": 1,
      "J15": 1,
      "L15": 1,
      "N15": 1,
      "F16": 1,
      "P16": 1
    }
  },
  "finalColors": {
    "A1": 1,
    "C1": 1,
    "H1": 1,
    "K1": 1,
    "M1": 0,
    "B2": 1,
    "D2": 1,
    "F2": 1,
    "N2": 1,
    "P2": 1,
    "R2": 1,
    "B4": 1,
    "D4": 1,
    "L4": 0,
    "P4": 1,
    "R4": 1,
    "T4": 1,
    "B6": 1,
    "F6": 0,
    "J6": 1,
    "N6": 0,
    "P6": 1,
    "R6": 1,
    "T6": 1,
    "H7": 0,
    "L7": 1,
    "B8": 1,
    "H8": 1,
    "J8": 1,
    "N8": 0,
    "R8": 1,
    "T8": 1,
    "M9": 0,
    "P9": 0,
    "Q9": 1,
    "B10": 1,
    "D10": 1,
    "J10": 1,
    "L10": 1,
    "R10": 1,
    "T10": 1,
    "E11": 1,
    "F11": 0,
    "K11": 1,
    "B12": 1,
    "D12": 1,
    "H12": 0,
    "K12": 0,
    "N12": 0,
    "R12": 1,
    "T12": 1,
    "B14": 1,
    "D14": 1,
    "F14": 1,
    "P14": 1,
    "R14": 1,
    "H15": 1,
    "J15": 1,
    "L15": 1,
    "N15": 1,
    "F16": 1,
    "P16": 1
  },
  "steps": [
    {
      "title": "Enceintes",
      "paragraphs": [
        "La grille compte 224 cases et 62 indices. On va d’abord identifier des gardiens et des morceaux sans nom, puis chercher où ils peuvent se raccorder."
      ]
    },
    {
      "title": "Les régions de degré un ont chacune un gardien",
      "paragraphs": [
        "Deux régions de degré un qui se toucheraient formeraient une paire isolée. On écarte donc tous ces contacts. Une case entre deux indices 1 appartient à leur gardien commun, même si on ignore encore son identité."
      ],
      "support": "B2 C2 D2 H8 I8 J8 H15 I15 J15",
      "note": {
        "C2": "Gardien commun de B2 et D2",
        "I8": "Gardien commun de H8 et J8",
        "I15": "Gardien commun de H15 et J15"
      }
    },
    {
      "title": "H8 donne une identité au premier gardien",
      "paragraphs": [
        "H8 touche déjà l’indice 7 de H7. Toute case à sa frontière appartient à H8 ou à H7. I8 touche aussi J8. Elle ne peut appartenir à H8 et les deux 1 ont donc H7 pour gardien."
      ],
      "support": "H7 H8 J8",
      "set": {
        "H7": "I8"
      }
    },
    {
      "title": "Trois contacts certains entre indices 2",
      "paragraphs": [
        "P9 touche Q9, E11 touche F11 et K11 touche K12. Chaque contact consomme déjà une place de chaque côté. Chaque indice 2 doit trouver exactement un autre voisin."
      ],
      "support": "P9 Q9 E11 F11 K11 K12"
    },
    {
      "title": "H7 gagne un morceau au-delà de J8",
      "paragraphs": [
        "J7 touche J6 et J8. Comme ces deux indices 1 ne peuvent se toucher, J7 doit être leur gardien commun. Celui de J8 est H7. J6 touche donc H7 lui aussi."
      ],
      "support": "J6 J8 I8 H7",
      "set": {
        "H7": "J7"
      }
    },
    {
      "title": "Le même gardien passe au sud de J8",
      "paragraphs": [
        "J9 se trouve entre J8 et J10. On reporte l’identité H7 sur J9. Autour de J6, les cases I6, J5 et K6 ne peuvent appartenir qu’à J6 ou H7."
      ],
      "support": "J6 J8 J10 J7",
      "set": {
        "H7": "J9"
      },
      "note": {
        "J5": "J6 ou H7",
        "I6": "J6 ou H7",
        "K6": "J6 ou H7"
      }
    },
    {
      "title": "Les fragments anonymes ont déjà des sorties",
      "paragraphs": [
        "Le fragment qui contient D1 doit sortir par E1 pour trouver son indice. Plus loin, le même test force T5 à rejoindre S5, et K10 à rejoindre K9. Ces égalités sont utilisables avant de connaître leurs propriétaires."
      ],
      "support": "D1 E1 T5 S5 K10 K9",
      "note": {
        "D1": "Même région que E1",
        "T5": "Même région que S5",
        "K10": "Même région que K9"
      }
    },
    {
      "title": "Le 44 de M1 doit quitter sa pointe",
      "paragraphs": [
        "Les côtés exposés de la seule case M1 ne suffisent pas pour 44 contacts distincts. Sa seule sortie est L1. L’indice K1 touche ainsi la région M1."
      ],
      "support": "K1 M1 L2",
      "set": {
        "M1": "L1"
      }
    },
    {
      "title": "Deux portes pour raccorder H7",
      "paragraphs": [
        "Les domaines restants de H7 laissent I7 comme passage obligé depuis son indice vers I8 et J7. Il faut aussi I9 pour rejoindre le morceau de J9. On peut fixer ces portes en vérifiant quels terminaux deviennent inaccessibles lorsqu’on les retire."
      ],
      "support": "H7 I8 J7 J9 H8 J8",
      "set": {
        "H7": "I9 I7"
      }
    },
    {
      "title": "K10 reste dans la poche centrale",
      "paragraphs": [
        "K10 touche J10 et L10. Sa liaison vers le nord passe par K9. Une fois les passages incompatibles écartés, K10 ne peut plus atteindre L7. Elle appartient à H7."
      ],
      "support": "J10 L10 K9 K11",
      "set": {
        "H7": "K10"
      },
      "note": {
        "K9": "Raccord avec K10"
      }
    },
    {
      "title": "Le rôle de la connexité dans la poche",
      "paragraphs": [
        "On retire les propriétaires qui ne peuvent rejoindre leur indice sur le graphe des cases encore admissibles. Ce filtrage fixe G7 et K9 dans H7 et propage les domaines aux fragments voisins."
      ],
      "support": "H7 F6 K10 J9 I7",
      "set": {
        "H7": "G7 K9"
      }
    },
    {
      "title": "Le premier contact du 44 est localisé",
      "paragraphs": [
        "L1 est déjà M1 et touche l’indice K1. K1 est de degré un, donc son gardien est M1. K2 ne peut être que K1 ou M1. À l’ouest, le gardien de A1 est déjà réduit à M1 ou L7."
      ],
      "support": "M1 L1 K1 A1 A2",
      "note": {
        "K2": "K1 ou M1",
        "A2": "M1 ou L7"
      }
    },
    {
      "title": "K10 identifie deux gardiens supplémentaires",
      "paragraphs": [
        "Puisque K10 est H7, les deux indices 1 qui le bordent, J10 et L10, ont H7 comme seul voisin. Leurs autres côtés doivent rester dans leur propre région ou dans celle de H7."
      ],
      "support": "K10 J10 L10 H7 K9 K11"
    },
    {
      "title": "Le bilan des couleurs départage encore des gardiens",
      "paragraphs": [
        "Les indices totalisent 128. Chaque couleur doit donc totaliser 64, et celle opposée à M1 doit contenir au moins 44 régions. En combinant ces deux contraintes avec les parités déjà liées, A1, N2 et L7 doivent être de couleur opposée à M1."
      ],
      "support": "M1 A1 N2 L7",
      "badges": {
        "M1": "+",
        "A1": "−",
        "N2": "−",
        "L7": "−"
      }
    },
    {
      "title": "Le gardien de A1 fixe le coin nord-ouest",
      "paragraphs": [
        "Le gardien de A1 était M1 ou L7. Il doit avoir la couleur de M1, ce qui exclut L7. Les relations d’égalité accumulées depuis les indices B2 et D2 transmettent cette identité de part et d’autre du coin."
      ],
      "support": "A1 B2 D2 F2 M1 L7",
      "set": {
        "M1": "D1 E1 A2 C2 E2 A3 B3 C3 D3 C4"
      }
    },
    {
      "title": "Le même fragment descend sur le bord ouest",
      "paragraphs": [
        "Les cases qui avaient déjà le même propriétaire que le gardien de A1 prennent la même identité le long des entrées B5, B7, B9 et B11, puis plus au sud. Les passages entre ces fragments restent à vérifier."
      ],
      "support": "B5 B7 B9 B11 B13 D13 F14",
      "set": {
        "M1": "B5 B7 B9 C10 B11 C11 D11 C12 B13 D13 C14 E14 F15"
      }
    },
    {
      "title": "Un autre groupe rejoint M1 à l’est",
      "paragraphs": [
        "Le retrait des propriétaires incompatibles avec la parité et les contacts identifie aussi le gardien de N2 comme M1. Les égalités du bord droit donnent plusieurs nouveaux fragments de M1."
      ],
      "support": "N2 P2 R2 P4 R4 M1",
      "set": {
        "M1": "O2 Q2 P3 R3 Q4 S4 P5 R5 S5 T5"
      }
    },
    {
      "title": "Les fragments de l’est descendent vers le sud",
      "paragraphs": [
        "Les relations de propriétaire autour de N2 se propagent encore le long de la façade. Les deux côtés du couloir oriental peuvent maintenant servir de points d’appui au raccordement."
      ],
      "support": "Q6 S6 Q9 P9 R9 S9 T9 R13",
      "set": {
        "M1": "Q6 S6 R7 S7 T7 S8 R9 S9 T9 S10 R11 S11 T11 S12 R13 Q14 P15"
      }
    },
    {
      "title": "Les deux bords ont des passages obligés",
      "paragraphs": [
        "On teste la connexité des fragments de M1 en retirant successivement les portes candidates. Fermer C5, C7 ou C9 coupe une partie du bord ouest. Q3 et Q5 jouent le même rôle à l’est. Au nord, K2 et L2 prolongent la pointe de M1."
      ],
      "support": "A2 C4 C10 O2 Q4 S5 K1 L1 M1",
      "set": {
        "M1": "C5 C9 C7 C13 Q5 O3 Q3 S13 Q13 K2 L2"
      }
    },
    {
      "title": "Les culs-de-sac extérieurs sont tranchés",
      "paragraphs": [
        "Certaines cases du bord avaient encore M1 ou L7 pour propriétaire. Les chemins admissibles vers L7 passent maintenant par des cases déjà fixées à M1. On retire donc L7, notamment de O1, Q1 et A13."
      ],
      "support": "O2 Q2 Q13 A11 B13 Q14",
      "set": {
        "M1": "O1 Q1 S3 A5 O5 A7 Q7 A9 A11 Q11 A13 C15 E15 Q15"
      }
    },
    {
      "title": "Le 12 lance un raccord vers le nord-ouest",
      "paragraphs": [
        "Sans E6, E5 ou les verrous suivants jusqu’à G3, L7 ne peut plus atteindre douze régions distinctes. Ce test utilise les côtés où un contact reste possible, en plus de la connexion des morceaux déjà fixés."
      ],
      "support": "L7 F6 E5 G5 G3 L4 H7",
      "set": {
        "L7": "E6 E5 F5 G5 G4 G3 J3"
      }
    },
    {
      "title": "Le raccord se replie jusqu’à M7",
      "paragraphs": [
        "La même coupe impose la succession J3, K3, K4 et K5. Après L5, le tracé doit descendre par M5, M6 et M7 pour conserver ses contacts possibles."
      ],
      "support": "L4 N6 N8 L7 G3",
      "set": {
        "L7": "K3 K4 K5 L5 M5 M6 M7"
      }
    },
    {
      "title": "Les contacts de l’est fixent quatre cases",
      "paragraphs": [
        "Les contacts et les fragments voisins fixent la parité de M8, N9, O9 et O10. Le filtrage par la couleur de leurs propriétaires encore possibles les place dans L7. P9 et Q9 bordent le passage oriental."
      ],
      "support": "M7 M9 N8 L7 P9 Q9 O11",
      "set": {
        "L7": "M8 N9 O9 O10"
      }
    },
    {
      "title": "Les deux rubans se touchent sans se confondre",
      "paragraphs": [
        "La compatibilité de chaque côté écarte les derniers candidats étrangers en G2, E4 et D5 pour M1. Au cœur, les côtés J5–K5 et K5–K6 imposent J5 et K6 dans H7."
      ],
      "support": "G3 E5 L7 H7 J6 I6 K5",
      "set": {
        "M1": "G2 E4 D5",
        "H7": "J5 K6"
      }
    },
    {
      "title": "La frange du bas retrouve son gardien",
      "paragraphs": [
        "H14 et N14 sont fixées à M1 par les côtés de la rangée 15. Entre deux indices 1, I15, K15 et M15 occupent les intervalles du gardien. Le tracé de la frange passe maintenant au-dessus et entre ces indices."
      ],
      "support": "H15 J15 L15 N15 G14 O14",
      "set": {
        "M1": "H14 N14 I15 K15 M15"
      }
    },
    {
      "title": "Deux prises méridionales pour le 12",
      "paragraphs": [
        "H13 et N13 doivent toucher M1. Le compte de contacts des fragments et les côtés encore compatibles imposent L7 à ces deux endroits. L8 ne peut plus atteindre M1 et rejoint aussi L7."
      ],
      "support": "H12 N12 H14 N14 L7 M8",
      "set": {
        "L7": "H13 N13 L8"
      }
    },
    {
      "title": "M1 raccorde sa frange méridionale",
      "paragraphs": [
        "Les morceaux déjà fixés de M1 et leurs contacts du bas ne peuvent plus se rejoindre qu’en longeant la rangée 14. Les portes E13, C8 et C6 raccordent aussi les fragments de l’ouest."
      ],
      "support": "H14 N14 H15 J15 L15 N15 C7 C9",
      "set": {
        "M1": "O14 M14 L14 K14 J14 I14 G14 E13 C8 C6"
      }
    },
    {
      "title": "La pointe de M1 rejoint le bord ouest",
      "paragraphs": [
        "Depuis E3, le raccord de M1 doit remonter par F1 et G1, puis passer sous l’indice H1 en H2. I2 et J2 joignent ce morceau aux portes K2 et L2, déjà liées à l’indice M1."
      ],
      "support": "K2 L2 L1 M1 E2 F2 H1 K1",
      "set": {
        "M1": "E3 F1 G1 H2 I2 J2"
      }
    },
    {
      "title": "H7 ferme son enceinte autour de J6",
      "paragraphs": [
        "H7 doit rejoindre ses fragments par K7, I5 et I6. Le tour I5–J5–K6–K7–J7–I7–I6–I5 enferme J6. Le joint J5–K6 est diagonal. Les deux cases se touchent par le coin, ce qui bloque une traversée par les côtés. Les culs-de-sac I16, K16 et M16 rejoignent M1."
      ],
      "support": "J6 I7 J7 J5 K5 K6",
      "set": {
        "H7": "K7 I5 I6",
        "M1": "I16 K16 M16"
      }
    },
    {
      "title": "L7 tourne par le corridor du sud-est",
      "paragraphs": [
        "Pour atteindre les fragments du bas, L7 doit descendre de O10 à O13 puis tourner vers M13, L13, K13, J13 et I13. Les cases de contact déjà fixées en H13 et N13 délimitent ce raccord."
      ],
      "support": "O10 H13 N13 M14 K14 I14",
      "set": {
        "L7": "O11 O12 O13 M13 L13 K13 J13 I13"
      }
    },
    {
      "title": "La seconde enceinte se ferme à l’ouest",
      "paragraphs": [
        "Les mêmes coupes imposent le retour par G13, G12, G11 et G10, puis F10, F9, E9, E8 et E7. H3 et I3 ferment la jonction du haut. Le joint diagonal de M8 à N9 ferme la barrière orientale autour de H7."
      ],
      "support": "H7 G5 G3 J3 L7 M8 N9 H13 I13 O13",
      "set": {
        "L7": "G13 G12 G11 G10 F10 F9 E9 E8 E7 H3 I3"
      }
    },
    {
      "title": "Les derniers bords sont fixés",
      "paragraphs": [
        "Les derniers côtés de L7 fixent D9, F13 et P13 dans M1. G15 et O15 assurent les derniers raccords de M1. H6 ne peut rejoindre J6 et termine la région H7."
      ],
      "support": "H7 J6 I6 E9 G13 O13",
      "set": {
        "M1": "D9 F13 P13 O15 G15",
        "H7": "H6"
      }
    },
    {
      "title": "La partition est complète",
      "paragraphs": [
        "Chaque région rejoint son indice et possède exactement le nombre de voisines demandé. Les deux couleurs finales montrent les contacts sans ambiguïté. Toutes les attributions ont été forcées par déduction directe."
      ],
      "checkpoint": "224 cases résolues. Solution unique, sans hypothèse."
    }
  ]
};
