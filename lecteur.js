'use strict';

const reader = document.querySelector('#reader');
const tabs = document.querySelector('#puzzle-tabs');
const tabButtons = [...tabs.querySelectorAll('[role="tab"]')];
const player = document.querySelector('#player');
const archiveNav = document.querySelector('#archive-nav');
const puzzleName = document.querySelector('#puzzle-name');
const puzzleTitle = document.querySelector('#puzzle-title');
const puzzleSource = document.querySelector('#puzzle-source');
const puzzleSourceLabel = document.querySelector('#puzzle-source-label');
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
const badgeLegend = document.querySelector('#legend-badges');
const coloringLegend = document.querySelector('#legend-coloring');
const exclusionLegend = document.querySelector('#legend-exclusions');
const exclusionCaption = document.querySelector('#exclusion-caption');

const sourceBase = 'https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?id=';
const requestedTrack = window.location.hash.slice(1);
const inArchive = new URLSearchParams(window.location.search).get('archive') === 'enceintes' || requestedTrack === 'enceintes';
const tracks = inArchive ? {
  enceintes: {
    ...enceintes, title: 'Enceintes', name: 'Intarsia · Archive de construction',
    sourceUrl: 'https://github.com/ThomasCabaret/Intarsia-maker/blob/main/archives/construction-enceintes.md',
    sourceLabel: 'Carnet de construction (solution dévoilée)',
  },
} : {
  example: { ...example, title: 'Exemple', name: 'Intarsia · Phistomefel', source: '000W9Q' },
  bodyguards: { puzzle, regions, steps, title: 'Bodyguards', name: 'Intarsia #1 · Phistomefel', source: '000W9O' },
  secret: { ...secret, title: 'Secret', name: 'Intarsia #2 · Phistomefel', source: '000W9Q' },
};
const cells = new Map();
const positions = new Map();
let activeTrack;
let index = 0;

function coordinate(columns, rows, missing, column, row) {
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

function buildBoard({ columns, rows, missing: gaps, clues }) {
  const missing = new Set(gaps);
  const nameAt = (column, row) => coordinate(columns, rows, missing, column, row);
  cells.clear();
  board.replaceChildren();
  board.style.setProperty('--columns', columns.length);
  board.setAttribute('aria-label', `Grille de ${columns.length} colonnes et ${rows} lignes`);
  appendCoordinate('');
  for (const column of columns) appendCoordinate(column);

  for (let row = 1; row <= rows; row += 1) {
    appendCoordinate(row);
    for (let column = 0; column < columns.length; column += 1) {
      const name = nameAt(column, row);
      if (!name) {
        board.append(makeElement('span', 'hole', ''));
        continue;
      }

      const cell = makeElement('div', 'cell', '');
      cell.dataset.coordinate = name;
      cell.setAttribute('role', 'img');
      const neighbors = {
        north: nameAt(column, row - 1), south: nameAt(column, row + 1),
        west: nameAt(column - 1, row), east: nameAt(column + 1, row),
      };
      const walls = Object.keys(neighbors).filter((direction) => !neighbors[direction]);
      const label = makeElement('span', clues[name] ? 'clue' : 'notation', clues[name] ?? '');
      label.setAttribute('aria-hidden', 'true');
      cell.append(label);
      const badge = makeElement('span', 'cell-badge', '');
      badge.setAttribute('aria-hidden', 'true');
      cell.append(badge);
      board.append(cell);
      cells.set(name, { cell, label, badge, neighbors, walls });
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

function makeSnapshots(track) {
  let owners = track.finalColors ? Object.fromEntries(Object.keys(track.puzzle.clues).map((name) => [name, name])) : {};
  let aliases = {};
  let notes = {};
  let badges = {};
  let exclusions = {};

  return track.steps.map((step, position) => {
    const added = invertAssignments(step.set);
    owners = { ...owners, ...added };
    aliases = { ...aliases, ...step.aliases };
    notes = { ...notes, ...step.note };
    badges = { ...badges, ...step.badges };
    for (const [region, names] of Object.entries(step.exclude ?? {})) {
      exclusions = { ...exclusions, [region]: new Set([...(exclusions[region] ?? []), ...words(names)]) };
    }
    return {
      owners, aliases, notes, badges, added, support: new Set(words(step.support)),
      trial: invertAssignments(step.trial), trialOptions: new Set(words(step.trialOptions)),
      conflict: step.conflict, excludedRegion: step.showExclusions,
      excludedCells: exclusions[step.showExclusions],
      colors: position === track.steps.length - 1 ? track.finalColors : undefined,
    };
  });
}

function shortRegionLabel(region) {
  return tracks[activeTrack].regions?.[region]?.label ?? region;
}

function regionLabel(region, aliases) {
  const shortName = shortRegionLabel(region);
  return aliases[region] ? `${shortName} · ${aliases[region]}` : shortName;
}

function renderBoard(state) {
  const { clues } = tracks[activeTrack].puzzle;
  const { owners, aliases, notes, badges, added, support, trial, trialOptions, conflict, excludedRegion, excludedCells, colors } = state;
  for (const [name, { cell, label, badge, neighbors, walls }] of cells) {
    const region = trial[name] ?? owners[name];
    const cellClasses = ['cell', ...walls];
    const description = [name];
    if (clues[name]) description.push(`indice ${clues[name]}`);
    if (region) {
      cellClasses.push(`region-${region}`);
      description.push(`${trial[name] ? 'essai' : 'région'} ${regionLabel(region, aliases)}`);
      if (colors) {
        cellClasses.push(colors[region] ? 'colour-one' : 'colour-zero');
        description.push(`couleur ${colors[region] + 1}`);
      }
      for (const direction of ['north', 'west']) {
        const other = trial[neighbors[direction]] ?? owners[neighbors[direction]];
        if (other && other !== region) cellClasses.push(`seam-${direction}`);
      }
    }
    if (support.has(name)) cellClasses.push('support');
    if (added[name]) cellClasses.push('added');
    if (excludedCells?.has(name)) {
      cellClasses.push('excluded');
      description.push(`exclue pour ${shortRegionLabel(excludedRegion)}`);
    }
    const isOpen = !region && (notes[name] || trialOptions.has(name));
    if (isOpen) cellClasses.push('open');
    if (trialOptions.has(name)) description.push('région intermédiaire dans l’essai');
    else if (isOpen) description.push(notes[name]);
    if (trial[name] || trialOptions.has(name)) cellClasses.push('trial');
    if (name === conflict) {
      cellClasses.push('conflict');
      description.push('contradiction, case isolée');
    }
    if (!clues[name]) label.textContent = region ? shortRegionLabel(region) : (isOpen ? '?' : '');
    badge.textContent = colors ? '' : (badges[name] ?? '');
    if (badge.textContent) description.push(`parité ${badge.textContent}`);
    cell.className = cellClasses.join(' ');
    cell.title = description.join(' · ');
    cell.setAttribute('aria-label', cell.title);
  }
  questionLegend.hidden = !Object.keys(notes).some((name) => notes[name] && !owners[name]);
  trialLegend.hidden = Object.keys(trial).length === 0;
  conflictLegend.hidden = !conflict;
  badgeLegend.hidden = Boolean(colors) || Object.keys(badges).length === 0;
  coloringLegend.hidden = !colors;
  exclusionLegend.hidden = !excludedCells?.size;
  exclusionCaption.textContent = excludedCells?.size ? `Exclue pour ${shortRegionLabel(excludedRegion)}` : '';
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

const snapshots = Object.fromEntries(Object.entries(tracks).map(([id, track]) => [id, makeSnapshots(track)]));

function showStep(position) {
  const trackSteps = tracks[activeTrack].steps;
  const lastStep = trackSteps.length - 1;
  index = Math.max(0, Math.min(lastStep, position));
  positions.set(activeTrack, index);
  const step = trackSteps[index];
  const state = snapshots[activeTrack][index];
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

function activateTrack(id) {
  const track = tracks[id];
  activeTrack = id;
  reader.dataset.track = id;
  player.setAttribute('aria-labelledby', inArchive ? 'puzzle-title' : `tab-${id}`);
  for (const button of tabButtons) {
    const selected = button.dataset.track === id;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  puzzleName.textContent = track.name;
  puzzleTitle.textContent = track.title;
  puzzleSource.href = track.sourceUrl ?? (sourceBase + track.source);
  puzzleSourceLabel.textContent = track.sourceLabel ?? 'Énoncé original et exemple';
  document.title = `Intarsia · ${track.title} — Pas à pas`;
  buildBoard(track.puzzle);
  jump.max = track.steps.length - 1;
  showStep(positions.get(id) ?? 0);
}

for (const button of tabButtons) {
  button.addEventListener('click', () => activateTrack(button.dataset.track));
}
tabs.addEventListener('keydown', (event) => {
  const current = tabButtons.indexOf(event.target);
  if (current < 0) return;
  let target;
  if (event.key === 'ArrowLeft') target = (current + tabButtons.length - 1) % tabButtons.length;
  if (event.key === 'ArrowRight') target = (current + 1) % tabButtons.length;
  if (event.key === 'Home') target = 0;
  if (event.key === 'End') target = tabButtons.length - 1;
  if (target === undefined) return;
  event.preventDefault();
  activateTrack(tabButtons[target].dataset.track);
  tabButtons[target].focus();
});

if (inArchive) {
  tabs.hidden = true;
  archiveNav.hidden = false;
  player.removeAttribute('role');
  activateTrack('enceintes');
} else {
  activateTrack(Object.hasOwn(tracks, requestedTrack) ? requestedTrack : 'example');
}

previous.addEventListener('click', () => showStep(index - 1));
next.addEventListener('click', () => showStep(index + 1));
jump.addEventListener('input', () => showStep(Number(jump.value)));
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.matches('input, textarea, select, [contenteditable], [role="tab"]')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showStep(index + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
