# Intarsia-maker

Intarsia-maker est un projet de solveur et de générateur de grilles Intarsia. La première démo est un lecteur interactif qui rejoue une résolution de **Intarsia #1 (Bodyguards)**, un problème de Phistomefel. Les 50 étapes montrent les déductions, leurs marques sur la grille et les essais locaux. [Énoncé original sur Logic Masters Deutschland](https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=000W9O)

## Démo

[Ouvrir la démo sur GitHub Pages](https://thomascabaret.github.io/Intarsia-maker/)

En local, ouvrez `index.html` dans un navigateur. **Suivant** affiche la déduction et les nouvelles marques, **Précédent** revient en arrière, et le curseur **Étape** permet de se déplacer dans le parcours. La page fonctionne hors ligne, sans installation ni compilation. Les étapes sont définies dans `pas-a-pas.js` et rejouées par `lecteur.js`.

## Activer GitHub Pages

1. Ouvrir les [paramètres GitHub Pages du dépôt](https://github.com/ThomasCabaret/Intarsia-maker/settings/pages).
2. Dans **Build and deployment**, choisir **Deploy from a branch** comme source.
3. Sélectionner la branche **`main`** et le dossier **`/(root)`**, puis cliquer sur **Save**.
4. Attendre la fin du déploiement. L’adresse de la démo apparaît dans les paramètres Pages.

Les mises à jour poussées sur `main` sont ensuite publiées automatiquement. [Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Feuille de route

1. **Classifier les règles déductives.** Répertorier leurs conditions d’application, les conclusions autorisées et des exemples rejouables. La sortie unique d’un fragment de région et les bornes de distance dans le graphe de voisinage sont deux premiers cas.
2. **Construire un solveur explicable.** Appliquer ces règles à l’état de la grille et produire des étapes que le lecteur peut afficher et justifier.
3. **Construire un générateur de problèmes.** Produire des grilles candidates, vérifier leur unicité et utiliser la trace du solveur pour caractériser leur difficulté.
