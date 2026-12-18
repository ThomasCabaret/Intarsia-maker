'use strict';

const board = document.querySelector('#board');
const stepTitle = document.querySelector('#step-title');
const explanation = document.querySelector('#explanation');
const rule = document.querySelector('#rule');
const marks = document.querySelector('#marks');
const checkpoint = document.querySelector('#checkpoint');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const jump = document.querySelector('#jump');
const jumpValue = document.querySelector('#jump-value');
const questionLegend = document.querySelector('#legend-question');
const trialLegend = document.querySelector('#legend-trial');
const conflictLegend = document.querySelector('#legend-conflict');

const { columns, rows, clues } = puzzle;
const missing = new Set(puzzle.missing);
const cells = new Map();
const lastStep = steps.length - 1;

function coordinate(column, row) {
  if (row < 1 || row > rows || column < 0 || column >= columns.length) return null;
  const name = `${columns[column]}${row}`;
  return missing.has(name) ? null : name;
}

function makeElement(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}

function appendCoordinate(value) {
  const label = makeElement('span', 'coordinate', value);
  label.setAttribute('aria-hidden', 'true');
  board.append(label);
}

function buildBoard() {
  appendCoordinate('');
  for (const column of columns) appendCoordinate(column);

  for (let row = 1; row <= rows; row += 1) {
    appendCoordinate(row);
    for (let column = 0; column < columns.length; column += 1) {
      const name = coordinate(column, row);
      if (!name) {
        board.append(makeElement('span', 'hole', ''));
        continue;
      }

      const cell = makeElement('div', 'cell', '');
      cell.dataset.coordinate = name;
      cell.setAttribute('role', 'img');
      const neighbors = {
        north: coordinate(column, row - 1), south: coordinate(column, row + 1),
        west: coordinate(column - 1, row), east: coordinate(column + 1, row),
      };
      const walls = Object.keys(neighbors).filter((direction) => !neighbors[direction]);
      const label = makeElement('span', clues[name] ? 'clue' : 'notation', clues[name] ?? '');
      label.setAttribute('aria-hidden', 'true');
      cell.append(label);
      board.append(cell);
      cells.set(name, { cell, label, neighbors, walls });
    }
  }
}

function words(value) {
  return value ? value.split(/\s+/) : [];
}

function invertAssignments(assignments) {
  const result = {};
  for (const [region, names] of Object.entries(assignments ?? {})) {
    for (const name of words(names)) result[name] = region;
  }
  return result;
}

function makeSnapshots() {
  let owners = {};
  let aliases = {};
  let notes = {};

  return steps.map((step) => {
    const added = invertAssignments(step.set);
    owners = { ...owners, ...added };
    aliases = { ...aliases, ...step.aliases };
    notes = { ...notes, ...step.note };
    return {
      owners, aliases, notes, added, support: new Set(words(step.support)),
      trial: invertAssignments(step.trial), trialOptions: new Set(words(step.trialOptions)),
      conflict: step.conflict,
    };
  });
}

function regionLabel(region, aliases) {
  const shortName = regions[region].label;
  return aliases[region] ? `${shortName} · ${aliases[region]}` : shortName;
}

function renderBoard(state) {
  const { owners, aliases, notes, added, support, trial, trialOptions, conflict } = state;
  for (const [name, { cell, label, neighbors, walls }] of cells) {
    const region = trial[name] ?? owners[name];
    const cellClasses = ['cell', ...walls];
    const description = [name];
    if (clues[name]) description.push(`indice ${clues[name]}`);
    if (region) {
      cellClasses.push(`region-${region}`);
      description.push(`${trial[name] ? 'essai' : 'région'} ${regionLabel(region, aliases)}`);
      for (const direction of ['north', 'west']) {
        const other = trial[neighbors[direction]] ?? owners[neighbors[direction]];
        if (other && other !== region) cellClasses.push(`seam-${direction}`);
      }
    }
    if (support.has(name)) cellClasses.push('support');
    if (added[name]) cellClasses.push('added');
    const isOpen = !region && (notes[name] || trialOptions.has(name));
    if (isOpen) cellClasses.push('open');
    if (trialOptions.has(name)) description.push('région intermédiaire dans l’essai');
    else if (isOpen) description.push(notes[name]);
    if (trial[name] || trialOptions.has(name)) cellClasses.push('trial');
    if (name === conflict) {
      cellClasses.push('conflict');
      description.push('contradiction, case isolée');
    }
    if (!clues[name]) label.textContent = region ? regions[region].label : (isOpen ? '?' : '');
    cell.className = cellClasses.join(' ');
    cell.title = description.join(' · ');
    cell.setAttribute('aria-label', cell.title);
  }
  questionLegend.hidden = !Object.keys(notes).some((name) => !owners[name]);
  trialLegend.hidden = Object.keys(trial).length === 0;
  conflictLegend.hidden = !conflict;
}

function renderMarks(step, aliases) {
  const labels = Object.entries(step.set ?? {}).map(([region, names]) => {
    const text = `${regionLabel(region, aliases)} → ${words(names).join(', ')}`;
    return makeElement('span', `mark region-${region}`, text);
  });
  for (const [region, names] of Object.entries(step.trial ?? {})) {
    const text = `${regionLabel(region, aliases)} → ${words(names).join(', ')}`;
    labels.push(makeElement('span', `mark trial region-${region}`, text));
  }
  for (const [name, text] of Object.entries(step.note ?? {})) {
    labels.push(makeElement('span', 'mark', `${name} → ${text}`));
  }
  if (step.conflict) {
    labels.push(makeElement('span', 'mark conflict', `${step.conflict} isolée`));
  }
  marks.replaceChildren(...labels);
  marks.hidden = labels.length === 0;
}

function setOptionalText(element, value) {
  element.textContent = value ?? '';
  element.hidden = !value;
}

let index = 0;
const snapshots = makeSnapshots();

function showStep(position) {
  index = Math.max(0, Math.min(lastStep, position));
  const step = steps[index];
  const state = snapshots[index];
  renderBoard(state);
  stepTitle.textContent = step.title;
  explanation.replaceChildren(...step.paragraphs.map((paragraph) => makeElement('p', '', paragraph)));
  setOptionalText(rule, step.rule);
  setOptionalText(checkpoint, step.checkpoint);
  renderMarks(step, state.aliases);
  previous.disabled = index === 0;
  next.disabled = index === lastStep;
  jump.value = index;
  jump.setAttribute('aria-valuetext', `${index} sur ${lastStep}, ${step.title}`);
  jumpValue.value = `${index} / ${lastStep}`;
}

buildBoard();
jump.max = lastStep;
showStep(0);

previous.addEventListener('click', () => showStep(index - 1));
next.addEventListener('click', () => showStep(index + 1));
jump.addEventListener('input', () => showStep(Number(jump.value)));
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.matches('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showStep(index + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
