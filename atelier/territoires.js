'use strict';

const descriptions = [
  {
    button: 'A et ses trois poches', selected: 'A',
    title: 'Une région qui fait le tour',
    text: 'Toute la surface verte appartient à A. Son bras ouest revient à son point de départ. Vers le nord et l’est, deux bras se glissent entre les poches et le bord du plateau.',
    pockets: [
      ['Ouest', 'A entoure entièrement la poche. Elle sera remplie de quatre régions.'],
      ['Nord', 'Les deux bras d’A rejoignent le bord autour d’une poche ouverte vers le haut.'],
      ['Est', 'Le bras supérieur et le retour par le bas bordent une troisième poche.'],
    ],
  },
  {
    button: 'Le retour de F au nord', selected: 'F',
    title: 'À l’intérieur du bras nord',
    text: 'La même question se pose à une échelle plus petite. Les deux extrémités de F encadrent G et se retrouvent en faisant le tour de H. Le lien en pointillés reste dans F sur toute sa longueur.',
    pockets: [
      ['Le contour de F', 'F touche A sur l’extérieur, G vers le bord et H dans le retour.'],
      ['Le cœur', 'I touche G et H. Il occupe le croisement des deux contacts, sans toucher F.'],
    ],
  },
  {
    button: 'Deux tours dans la poche est', selected: 'K',
    title: 'Une région, deux retours',
    text: 'K est d’un seul tenant. Un bras entoure L, M et N. Un second bras fait le tour d’O, puis les deux reviennent au même col. À l’ouest, B forme un autre anneau autour de C, D et E.',
    pockets: [
      ['Est', 'L et M s’enroulent de part et d’autre de N. Chacune touche K et N. O ne touche que K.'],
      ['Ouest', 'Les pointes de C et D se font face. Chacune touche E sur sa face intérieure et B sur sa face extérieure.'],
    ],
  },
  {
    button: 'Transposer et vérifier', selected: 'A',
    title: 'Du plan à la grille',
    text: 'Le premier maillage rompt des raccords et crée des contacts parasites. Les retouches rétablissent les 14 régions et leurs 16 contacts sur un rectangle plein de 17 × 14.',
    pockets: [],
  },
];

const palette = {
  A: '#9bceb2', B: '#f1d59d', C: '#eedfb8', D: '#facf9e', E: '#fdf0cf',
  F: '#b3cde8', G: '#d9e8f4', H: '#c6b8e3', I: '#eee3f6',
  K: '#e8b3a5', L: '#edc9a9', M: '#e0abae', N: '#f6dfd1', O: '#fbe5c1',
};
const { width, height, stages, routes, owners, raw, clues, anchors, fixed, alternative } = tressage;
const phaseButtons = document.querySelector('#phases');
const regionButtons = document.querySelector('#region-buttons');
const contactText = document.querySelector('#contacts');
const layout = document.querySelector('#territory-layout');
const canvas = document.querySelector('#regions');
const context = canvas.getContext('2d');
const grid = document.querySelector('#draft-grid');
const gridButtons = [...document.querySelectorAll('#views button')];
const gridCaption = document.querySelector('#grid-caption');
let phase = 0;
let selected = 'A';
let view = 'owners';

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

function drawMap(shapes) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(24, 28);
  context.scale(7.6, 7.6);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  for (const [name, shape] of Object.entries(shapes)) {
    context.beginPath();
    for (const ring of shape.rings) {
      subpath(ring);
      context.closePath();
    }
    context.fillStyle = palette[name];
    context.fill('evenodd');
    context.strokeStyle = '#41574d';
    context.lineWidth = name === selected ? 0.53 : 0.30;
    context.stroke();
  }
  for (const points of routes[selected] ?? []) {
    context.beginPath();
    subpath(points);
    context.strokeStyle = '#284438';
    context.lineWidth = 0.45;
    context.setLineDash([1.13, 1.02]);
    context.stroke();
    context.setLineDash([]);
  }
  for (const [name, shape] of Object.entries(shapes)) {
    const pocket = phase === 0 && name !== 'A';
    const labels = { B: 'Ouest', F: 'Nord', K: 'Est' };
    const [x, y] = name === 'A' ? [40, 54] : shape.label;
    context.font = `${name === selected ? 'bold ' : ''}${pocket ? 3.8 : 3.4}px system-ui`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#263d32';
    context.strokeStyle = palette[name];
    context.lineWidth = 1.0;
    context.strokeText(pocket ? labels[name] : name, x, y);
    context.fillText(pocket ? labels[name] : name, x, y);
  }
  context.restore();
}

function showRegion(shapes) {
  drawMap(shapes);
  for (const button of regionButtons.children) {
    button.setAttribute('aria-pressed', String(button.dataset.region === selected));
  }
  const neighbours = phase === 0 ? 'les trois poches, à l’état de contours' : shapes[selected].contacts.join(', ');
  contactText.textContent = `${selected} touche ${neighbours}.${routes[selected] ? ' Les pointillés suivent cette région.' : ''}`;
  canvas.setAttribute('aria-label', `Carte des régions sans quadrillage. ${contactText.textContent}`);
}

function drawGrid() {
  const partition = ['owners', 'raw', 'variant'].includes(view);
  const assignment = view === 'raw' ? raw : view === 'variant' ? { ...owners, [alternative.cell]: alternative.to } : owners;
  const marked = view === 'fragment' ? { E5: 'B', H3: 'F' } : fixed;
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
        if (view === 'raw' && raw[name] !== owners[name]) cell.classList.add('raw-error');
        if (view === 'variant' && name === alternative.cell) cell.classList.add('focus-cell', 'changed');
      }
      if (clues[name] && view !== 'raw') {
        cell.append(node('span', 'clue', clues[name]));
        cell.title += ` · indice ${clues[name]}`;
        if (partition) cell.append(node('span', 'owner-label', assignment[name]));
      }
      if (['fragment', 'fixed'].includes(view)) {
        if (marked[name]) {
          cell.classList.add('proven');
          cell.textContent = marked[name];
          cell.title += ` · région ${marked[name]}`;
        }
        if (name === 'H3' || name === anchors.F || (view === 'fixed' && name === 'H4')) cell.classList.add('terminal');
        if (name === 'H4') cell.classList.add('gate');
      }
      fragment.append(cell);
    });
  }
  grid.replaceChildren(fragment);
  for (const button of gridButtons) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  gridCaption.textContent = {
    owners: 'Les poches du plan conservent leurs contacts. Les lettres restent les mêmes dans les deux dessins.',
    raw: 'Les pointillés signalent les cases dont l’attribution a changé pour reconnecter les rubans et rétablir les bons contacts.',
    clues: '14 indices. L’énoncé admet plusieurs partitions.',
    fragment: 'H3 ne peut plus atteindre l’indice O6. Elle appartient donc à F, dont l’indice est en H5. H4 reste à fixer.',
    fixed: 'H4 est nécessaire pour raccorder H3 à H5. Le solveur le déduit sans hypothèse.',
    variant: 'N6 passe de A à K. Cette seconde partition satisfait tous les indices.',
  }[view];
}

function render() {
  const description = descriptions[phase];
  const shapes = stages[Math.min(phase, 2)];
  const withGrid = phase === 3;
  document.querySelector('#stage-title').textContent = description.title;
  document.querySelector('#stage-note').textContent = description.text;
  const pockets = document.querySelector('#pockets');
  pockets.replaceChildren(...description.pockets.map(([name, text]) => {
    const item = node('li', '', '');
    item.append(node('strong', '', name), document.createTextNode(text));
    return item;
  }));
  pockets.hidden = withGrid;
  document.querySelector('#grid-proof').hidden = !withGrid;
  layout.classList.toggle('with-grid', withGrid);
  for (const [index, button] of [...phaseButtons.children].entries()) button.setAttribute('aria-pressed', String(index === phase));
  regionButtons.replaceChildren(...(phase === 0 ? ['A'] : Object.keys(shapes)).map(name => {
    const button = node('button', '', name);
    button.type = 'button';
    button.dataset.region = name;
    button.style.setProperty('--region', palette[name]);
    button.addEventListener('click', () => { selected = name; showRegion(shapes); });
    return button;
  }));
  showRegion(shapes);
  if (withGrid) drawGrid();
}

descriptions.forEach(({ button: text, selected: region }, index) => {
  const button = node('button', '', text);
  button.type = 'button';
  button.addEventListener('click', () => { phase = index; selected = region; render(); });
  phaseButtons.append(button);
});

for (const button of gridButtons) {
  button.addEventListener('click', () => { view = button.dataset.view; drawGrid(); });
}

render();
