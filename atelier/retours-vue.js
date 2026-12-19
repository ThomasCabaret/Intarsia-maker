'use strict';

const steps = [
  {
    button: 'Plan', title: 'Faire naître le grand détour',
    note: 'A doit sortir de l’impasse nord, contourner R et rejoindre un autre fragment sur le bord est. R prend sa forme en essayant à son tour de relier un fragment à son indice.',
    evidence: [
      ['1 · Au nord-ouest', 'Deux fragments d’A apparaissent de part et d’autre d’une jonction fermée.'],
      ['2 · Dans R', 'Un fragment sans indice touche déjà trop de régions pour appartenir à A. Son raccord à R donne une profondeur minimale au détour d’A.'],
      ['3 · À l’est', 'Une chaîne de contacts saturés réserve une case entre S et V à A. À l’intérieur de S, le tracé descend de T à U, puis jusqu’à W.'],
    ],
    caption: 'Les pointillés tracent les raccords envisagés. Les repères désignent les endroits où les indices doivent faire démarrer le raisonnement.',
  },
  {
    button: '1 · Scinder A', title: 'Démarrer de part et d’autre du coin',
    note: 'Le 1 de C1 a déjà A comme unique voisin. C2 touche aussi R en B2. C2 ne peut donc pas prolonger C1 et appartient à A. De B1, A doit sortir par A1, puis descendre.',
    evidence: [['Le raccourci', 'C1 et B2 occupent les deux cases entre B1 et C2. La liaison commence par l’autre côté du coin.']],
    support: ['B1', 'B2', 'C1'], shown: ['C2', 'A1', 'A2', 'A3'],
    caption: 'Le trait en pointillés suit le détour prévu entre les deux premiers fragments d’A.',
  },
  {
    button: '2 · Faire sortir R', title: 'Le fragment qui allonge le détour',
    note: 'E7 touche L, M et Q. L et M ont la même couleur via N. N a déjà ses deux voisins. Q ne peut toucher à la fois L et M. Le fragment doit ainsi trouver une région avec au moins trois places compatibles.',
    evidence: [['Le budget d’A', 'A touche déjà P et R. Lui donner E7 ajouterait L, M et Q, soit cinq contacts pour un indice 4. E7 appartient à R.'],
               ['Le détour', 'En fermant le trajet B1–C2 par la diagonale du coin, on enferme B2 et donc E7. Le trajet d’A doit descendre sous la ligne 7.']],
    support: ['B2', 'D7', 'D8', 'E8', 'E6'], shown: ['E7', 'F7', 'B3', 'D6', 'A4'],
    caption: 'Le trait ocre relie les deux morceaux visés de R. Le grand trajet d’A doit laisser le fragment de R à l’intérieur de son tour.',
  },
  {
    button: '3 · Faire sortir A à l’est', title: 'Réserver une case pour A au bord est',
    note: 'Les indices successifs Q8–Q11 saturent U et T. Au sud, V touche déjà Z. Une fois les comptes de l’ouest fixés, seuls S et V peuvent fournir les deux contacts encore nécessaires à A.',
    evidence: [['Le morceau distant', 'Q12 est entre S et V, qui ne peuvent se toucher. V n’a que A et Z pour voisins. Z ne peut toucher S. Q12 est donc A et doit sortir par P12.']],
    support: ['Q8', 'Q9', 'Q10', 'Q11', 'Q13', 'Q14'], shown: ['Q12', 'P12'],
    caption: 'Le retour du bas représente un raccord visé vers le terminal désormais déduit à l’est.',
  },
  {
    button: 'Tester l’épaisseur', title: 'Les frontières qui glissent encore',
    note: 'Le trait d’ouest n’a qu’une case de large sur son premier tronçon. Ailleurs, les épaisseurs laissent des transferts légaux. Regardez J4, qui passe de U à T sans modifier un seul contact.',
    evidence: [['Deux témoins à distinguer', 'En C3, le transfert déplace le retour d’A. En J4, il déplace une frontière intérieure. Les deux variantes satisfont toutes les règles.']],
    support: [], shown: [],
    caption: 'Après les amorces, le trajet complet et les frontières restent des données de construction.',
  },
];

const palette = {
  A: '#9bceb2', P: '#f0d7a2', R: '#eac785', Q: '#f7e6be', L: '#ede1a8', M: '#eab58b', N: '#fbefd0',
  S: '#aac6e3', T: '#c4b8dd', U: '#dfc8e5', W: '#f8e4ed', V: '#e7aa9e', Z: '#f7deb6',
};
const { width, height, shapes, routes, owners, clues, fixed, alternatives } = retours;
const phases = document.querySelector('#phases');
const layout = document.querySelector('#layout');
const canvas = document.querySelector('#regions');
const context = canvas.getContext('2d');
const grid = document.querySelector('#draft-grid');
const views = [...document.querySelectorAll('#views button')];
let phase = 0;
let view = 'proof';

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}

function subpath(points) {
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
}

function drawMap() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(24, 28);
  context.scale(7.6, 7.6);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  for (const [region, shape] of Object.entries(shapes)) {
    context.beginPath();
    for (const ring of shape.rings) {
      subpath(ring);
      context.closePath();
    }
    context.fillStyle = palette[region];
    context.fill('evenodd');
    context.strokeStyle = '#41574d';
    context.lineWidth = 0.30;
    context.stroke();
  }
  const active = ['all', 'west', 'inner', 'east', 'all'][phase];
  for (const [name, points] of Object.entries(routes)) {
    context.beginPath();
    subpath(points);
    context.strokeStyle = name === 'inner' ? '#805421' : '#234c38';
    context.lineWidth = active === name || active === 'all' ? 0.56 : 0.33;
    context.globalAlpha = active === name || active === 'all' ? 1 : 0.38;
    context.setLineDash([1.2, 1.05]);
    context.stroke();
  }
  context.globalAlpha = 1;
  context.setLineDash([]);
  context.font = '3.2px system-ui';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const [region, shape] of Object.entries(shapes)) {
    const [x, y] = region === 'A' ? [47, 94] : region === 'R' ? [17, 40] : shape.label;
    context.fillStyle = '#263d32';
    context.strokeStyle = palette[region];
    context.lineWidth = 0.8;
    context.strokeText(region, x, y);
    context.fillText(region, x, y);
  }
  const markers = [[26, 16], [35, 46], [116, 84]];
  markers.forEach(([x, y], i) => {
    context.beginPath();
    context.arc(x, y, 2.45, 0, Math.PI * 2);
    context.fillStyle = '#294438';
    context.fill();
    context.fillStyle = '#fff';
    context.font = 'bold 2.95px system-ui';
    context.fillText(i + 1, x, y);
  });
  context.restore();
}

function drawGrid() {
  const step = steps[phase];
  const partition = view !== 'proof';
  const variant = alternatives[view];
  const assignment = variant ? { ...owners, [variant[0]]: variant[1] } : owners;
  const columns = Array.from({ length: width }, (_, index) => String.fromCharCode(65 + index));
  const fragment = document.createDocumentFragment();
  fragment.append(node('span', 'coordinate', ''), ...columns.map(column => node('span', 'coordinate', column)));
  for (let y = 1; y <= height; y += 1) {
    fragment.append(node('span', 'coordinate', y));
    columns.forEach((column, x) => {
      const name = `${column}${y}`;
      const cell = node('span', 'draft-cell', '');
      cell.dataset.coordinate = name;
      cell.title = name;
      if (x === width - 1) cell.classList.add('east-edge');
      if (y === height) cell.classList.add('south-edge');
      if (partition) {
        const owner = assignment[name];
        cell.classList.add('owner-color');
        cell.style.setProperty('--region', palette[owner]);
        cell.title += ` · région ${owner}`;
        if (y > 1 && assignment[`${column}${y - 1}`] !== owner) cell.classList.add('north-seam');
        if (x > 0 && assignment[`${columns[x - 1]}${y}`] !== owner) cell.classList.add('west-seam');
      } else if (fixed[name] && (phase === 4 || step.shown.includes(name))) {
        cell.classList.add('proven');
        cell.textContent = fixed[name];
        cell.title += ` · région forcée ${fixed[name]}`;
      }
      if (clues[name]) {
        cell.append(node('span', 'clue', clues[name]));
        if (partition) cell.append(node('span', 'owner-label', assignment[name]));
      }
      if (step.support.includes(name)) cell.classList.add('focus-cell');
      if (variant && name === variant[0]) cell.classList.add('focus-cell', 'changed');
      fragment.append(cell);
    });
  }
  grid.replaceChildren(fragment);
  for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  document.querySelector('#grid-caption').textContent = variant
    ? `${variant[0]} passe de ${owners[variant[0]]} à ${variant[1]}. Les contacts et la connexité sont conservés.`
    : view === 'proof' ? 'Les lettres marquent les attributions forcées. Les pointillés sur la grille repèrent les indices cités.'
    : 'La partition visée est valide. Les indices en admettent aussi d’autres.';
}

function render() {
  const step = steps[phase];
  document.querySelector('#stage-title').textContent = step.title;
  document.querySelector('#stage-note').textContent = step.note;
  document.querySelector('#stage-evidence').replaceChildren(...step.evidence.map(([title, detail]) => {
    const item = node('li', '', '');
    item.append(node('strong', '', title), document.createTextNode(detail));
    return item;
  }));
  document.querySelector('#map-caption').textContent = step.caption;
  document.querySelector('#grid-proof').hidden = phase === 0;
  layout.classList.toggle('with-grid', phase !== 0);
  for (const [index, button] of [...phases.children].entries()) button.setAttribute('aria-pressed', String(index === phase));
  drawMap();
  if (phase !== 0) drawGrid();
}

steps.forEach((step, index) => {
  const button = node('button', '', step.button);
  button.type = 'button';
  button.addEventListener('click', () => { phase = index; view = index === 4 ? 'strip' : 'proof'; render(); });
  phases.append(button);
});

for (const button of views) {
  button.addEventListener('click', () => { view = button.dataset.view; drawGrid(); });
}

render();
