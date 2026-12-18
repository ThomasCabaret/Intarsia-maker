# Intarsia-maker

Intarsia-maker est un projet de solveur et de générateur de grilles Intarsia. Le lecteur interactif présente les déductions, leurs marques sur la grille et les essais locaux sur trois onglets.

- **Exemple** — la grille d’initiation de 6 × 6, résolue en 7 étapes.
- **Problème 1** — *Bodyguards*, résolu en 50 étapes. [Énoncé de Phistomefel](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9O)
- **Problème 2** — *Secret*, résolu en 37 étapes en partant de la parité modulo 3 et du raccord des trois morceaux du gardien Y. [Énoncé de Phistomefel](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9Q)

## Démo

[Ouvrir la démo sur GitHub Pages](https://thomascabaret.github.io/Intarsia-maker/)

En local, ouvrez `index.html` dans un navigateur. **Suivant** affiche la déduction et les nouvelles marques, **Précédent** revient en arrière, et le curseur **Étape** permet de se déplacer dans le parcours. Chaque onglet conserve sa position tant que la page reste ouverte. La page fonctionne hors ligne, sans installation ni compilation. Les parcours sont définis dans `exemple.js`, `pas-a-pas.js` et `secret.js`, puis rejoués par `lecteur.js`.

## Activer GitHub Pages

1. Ouvrir les [paramètres GitHub Pages du dépôt](https://github.com/ThomasCabaret/Intarsia-maker/settings/pages).
2. Dans **Build and deployment**, choisir **Deploy from a branch** comme source.
3. Sélectionner la branche **`main`** et le dossier **`/(root)`**, puis cliquer sur **Save**.
4. Attendre la fin du déploiement. L’adresse de la démo apparaît dans les paramètres Pages.

Les mises à jour poussées sur `main` sont ensuite publiées automatiquement. [Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Feuille de route

La [note de formalisation](formalisation.md) classe les déductions de Bodyguards et décrit le masque de passages utilisé dans Secret.

1. **Classifier les règles déductives.** Répertorier leurs conditions d’application, les conclusions autorisées et des exemples rejouables. La sortie unique d’un fragment de région et les bornes de distance dans le graphe de voisinage sont deux premiers cas.
2. **Construire un solveur explicable.** Appliquer ces règles à l’état de la grille et produire des étapes que le lecteur peut afficher et justifier.
3. **Construire un générateur de problèmes.** Produire des grilles candidates, vérifier leur unicité et utiliser la trace du solveur pour caractériser leur difficulté.
