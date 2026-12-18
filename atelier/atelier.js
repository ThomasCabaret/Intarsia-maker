'use strict';

const { width, height, phases } = sillage;
const phaseButtons = document.querySelector('#phases');
const viewButtons = [...document.querySelectorAll('#views button')];
const title = document.querySelector('#phase-title');
const note = document.querySelector('#phase-note');
const grid = document.querySelector('#draft-grid');
const caption = document.querySelector('#grid-caption');
const routeKey = document.querySelector('#route-key');
const variantControl = document.querySelector('#variant-control');
const variantCell = document.querySelector('#variant-cell');
const canvas = document.querySelector('#topology');
const context = canvas.getContext('2d');
const margin = 28;
const scale = 39;
let phaseIndex = 0;
let view = 'clues';

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}

function toward(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const portion = Math.min(0.34, length / 3) / length;
  return [a[0] + (b[0] - a[0]) * portion, a[1] + (b[1] - a[1]) * portion];
}

function centre(name) {
  return [name.charCodeAt(0) - 65 + 0.5, Number(name.slice(1)) - 0.5];
}

function roundedPath(vertices) {
  const closed = vertices[0].every((coordinate, axis) => coordinate === vertices.at(-1)[axis]);
  const points = closed ? vertices.slice(0, -1) : vertices;
  context.beginPath();
  context.moveTo(...(closed ? toward(points[0], points.at(-1)) : points[0]));
  for (let i = closed ? 0 : 1; i < (closed ? points.length : points.length - 1); i += 1) {
    const vertex = points[i];
    context.lineTo(...toward(vertex, points.at(i - 1)));
    context.quadraticCurveTo(...vertex, ...toward(vertex, points[(i + 1) % points.length]));
  }
  if (closed) context.closePath();
  else context.lineTo(...points.at(-1));
}

function drawTopology(phase) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(margin, margin);
  context.scale(scale, scale);
  context.lineWidth = 0.045;
  context.strokeStyle = '#aaa99a';
  context.strokeRect(0, 0, width, height);
  for (const [key, fill] of Object.entries({ P: '#dbedef', N: '#e8e1f3', E: '#f5e1cb', K: '#f5e1cb' })) {
    roundedPath(phase.curves[key]);
    context.fillStyle = fill;
    context.globalAlpha = 0.76;
    context.fill();
  }
  context.globalAlpha = 1;
  for (const [key, color] of Object.entries({ P: '#286f79', N: '#76609d', S: '#3b5550', T: '#3b5550', E: '#965424', K: '#965424' })) {
    roundedPath(phase.curves[key]);
    context.lineWidth = 0.065;
    context.strokeStyle = color;
    context.stroke();
  }
  routeKey.hidden = phaseIndex < 2;
  if (!routeKey.hidden) {
    roundedPath(['M7', 'L7', 'L6', 'L5', 'K5', 'K4', 'K3'].map(centre));
    context.setLineDash([0.16, 0.13]);
    context.lineWidth = 0.085;
    context.strokeStyle = '#803d25';
    context.stroke();
    context.setLineDash([]);
  }
  for (const name of phase.highlights) {
    context.beginPath();
    context.arc(...centre(name), 0.10, 0, Math.PI * 2);
    context.fillStyle = '#803d25';
    context.fill();
  }
  context.restore();
}

function drawGrid(phase) {
  const partition = view === 'owners' || view === 'variant';
  variantControl.hidden = view !== 'variant';
  for (const option of variantCell.options) {
    option.disabled = !phase.moves.some(([cell]) => cell === option.value);
  }
  if (variantCell.selectedOptions[0]?.disabled) variantCell.value = 'O10';
  const alternative = view === 'variant' ? phase.moves.find(([cell]) => cell === variantCell.value) : undefined;
  const owners = { ...phase.owners };
  if (alternative) owners[alternative[0]] = alternative[2];
  const columns = Array.from({ length: width }, (_, index) => String.fromCharCode(65 + index));
  const fragment = document.createDocumentFragment();
  fragment.append(node('span', 'coordinate', ''), ...columns.map((column) => node('span', 'coordinate', column)));

  for (let y = 1; y <= height; y += 1) {
    fragment.append(node('span', 'coordinate', y));
    columns.forEach((column, x) => {
      const name = `${column}${y}`;
      const cell = node('span', 'draft-cell', '');
      const clue = phase.clues[name];
      const owner = owners[name];
      const fixed = phase.fixed[name];
      cell.dataset.coordinate = name;
      cell.title = name;
      if (x === width - 1) cell.classList.add('east-edge');
      if (y === height) cell.classList.add('south-edge');
      if (partition) {
        cell.classList.add(phase.colors[owner] ? 'sand' : 'teal');
        if (y > 1 && owners[`${column}${y - 1}`] !== owner) cell.classList.add('north-seam');
        if (x > 0 && owners[`${columns[x - 1]}${y}`] !== owner) cell.classList.add('west-seam');
        cell.title += ` · région ${owner}`;
      }
      if (phase.highlights.includes(name)) cell.classList.add('focus-cell');
      if (name === alternative?.[0]) cell.classList.add('focus-cell', 'changed');
      if (clue) {
        cell.append(node('span', 'clue', clue));
        cell.title += ` · indice ${clue}`;
      } else if (view === 'fixed' && fixed) {
        cell.classList.add('proven');
        cell.textContent = fixed;
        cell.title += ` · région forcée ${fixed}`;
      }
      fragment.append(cell);
    });
  }
  grid.replaceChildren(fragment);
  const placements = Object.keys(phase.fixed).length;
  const captions = {
    clues: `${Object.keys(phase.clues).length} indices sur 238 cases. Les pointillés repèrent les cases citées dans cette version.`,
    fixed: `${placements} cases attribuées par le solveur à profondeur 0, au-delà des indices.`,
    owners: `Partition visée. ${phase.moves.length} transferts d’une seule case donnent chacun une autre partition valide.`,
    variant: alternative ? `${alternative[0]} passe de ${alternative[1]} à ${alternative[2]}. Les contacts et la connexité restent valides.` : 'Aucune variante illustrée pour cette version.',
  };
  caption.textContent = captions[view];
}

function render() {
  const phase = phases[phaseIndex];
  title.textContent = phase.title;
  note.textContent = phase.note;
  [...phaseButtons.children].forEach((button, index) => button.setAttribute('aria-pressed', String(index === phaseIndex)));
  for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  drawTopology(phase);
  drawGrid(phase);
}

phases.forEach((phase, index) => {
  const button = node('button', '', phase.title);
  button.type = 'button';
  button.addEventListener('click', () => { phaseIndex = index; render(); });
  phaseButtons.append(button);
});

for (const button of viewButtons) {
  button.addEventListener('click', () => { view = button.dataset.view; render(); });
}
variantCell.addEventListener('change', render);

render();
