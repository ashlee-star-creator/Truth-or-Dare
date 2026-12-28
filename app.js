import { categories, levels, tasks, eligibleTasks, drawTask, drawPlayer } from './game.js';

const $ = selector => document.querySelector(selector);
const storageKey = 'zwischen-uns-v1';
const defaults = { categories: [...categories], levels: [1, 2, 3, 4], mode: 'solo', players: '', custom: [], favorites: [], history: [], age: false };
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { /* Start with defaults. */ }
const state = {
  ...defaults, ...saved,
  categories: Array.isArray(saved.categories) ? saved.categories.filter(c => categories.includes(c)) : defaults.categories,
  levels: Array.isArray(saved.levels) ? saved.levels.filter(l => Number.isInteger(l) && l >= 1 && l <= 4) : defaults.levels,
  mode: ['solo', 'duo', 'gruppe'].includes(saved.mode) ? saved.mode : defaults.mode,
  players: typeof saved.players === 'string' ? saved.players : '',
  custom: Array.isArray(saved.custom) ? saved.custom.filter(t => t && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.description === 'string' && categories.includes(t.category) && levels[t.level - 1] && ['wahrheit', 'pflicht', 'action'].includes(t.type)) : [],
  favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
  history: Array.isArray(saved.history) ? saved.history : []
};
let current = null;
let previousId = null;
let currentType = 'zufall';
let paused = false;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { $('#game-status').textContent = 'Deine Einstellungen konnten nicht dauerhaft gespeichert werden.'; }
}

function showPage() {
  const requested = location.hash.slice(1);
  const page = ['start', 'spiel', 'einstellungen', 'sammlung'].includes(requested) ? requested : 'start';
  document.querySelectorAll('.page').forEach(section => { section.hidden = section.id !== page; });
  document.querySelectorAll('.bottom-nav a').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (page === 'sammlung') renderCollection();
  window.scrollTo(0, 0);
}

function addOption(select, value, label) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  select.append(option);
}

function renderFilters() {
  const levelContainer = $('#levels');
  const categoryContainer = $('#categories');
  levelContainer.replaceChildren();
  categoryContainer.replaceChildren();
  levels.forEach((level, index) => {
    const label = document.createElement('label');
    label.className = 'filter-chip';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = state.levels.includes(index + 1);
    input.addEventListener('change', () => {
      state.levels = input.checked ? [...state.levels, index + 1] : state.levels.filter(l => l !== index + 1);
      save();
    });
    const text = document.createElement('span');
    text.textContent = `${index + 1} · ${level}`;
    label.append(input, text);
    levelContainer.append(label);
  });
  categories.forEach(category => {
    const label = document.createElement('label');
    label.className = 'filter-item';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = state.categories.includes(category);
    input.addEventListener('change', () => {
      state.categories = input.checked ? [...state.categories, category] : state.categories.filter(c => c !== category);
      save();
    });
    const text = document.createElement('span');
    text.textContent = category;
    label.append(text, input);
    categoryContainer.append(label);
    addOption($('#custom-category'), category, category);
  });
  levels.forEach((level, index) => addOption($('#custom-level'), String(index + 1), `${index + 1} · ${level}`));
}

function names() {
  return state.players.split(',').map(name => name.trim()).filter(Boolean);
}

function playerHint() {
  const hints = { solo: 'Optional: Dein Name.', duo: 'Bitte genau zwei Namen eingeben.', gruppe: 'Bitte mindestens drei Namen eingeben.' };
  $('#player-hint').textContent = hints[state.mode];
}

function renderTask() {
  $('#task-category').textContent = current ? current.category : 'BEREIT?';
  $('#task-title').textContent = current ? current.title : 'Euer nächster Moment wartet.';
  $('#task-description').textContent = current ? current.description : 'Wähle eine Spielart und entdecke eine Aufgabe.';
  $('#task-meta').textContent = current ? `LEVEL ${current.level} · ${levels[current.level - 1].toUpperCase()}  /  ${current.type.toUpperCase()}` : '';
  const isFavorite = current && state.favorites.includes(current.id);
  $('#favorite').textContent = isFavorite ? '♥' : '♡';
  $('#favorite').setAttribute('aria-pressed', String(Boolean(isFavorite)));
  $('#favorite').setAttribute('aria-label', isFavorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren');
  $('#favorite').disabled = !current;
}

function draw() {
  if (paused) {
    $('#game-status').textContent = 'Das Spiel ist pausiert. Setze es fort, um eine neue Aufgabe zu ziehen.';
    return;
  }
  const players = names();
  if ((state.mode === 'duo' && players.length !== 2) || (state.mode === 'gruppe' && players.length < 3)) {
    current = null;
    $('#task-player').textContent = '';
    renderTask();
    $('#game-status').textContent = 'Bitte gib unter „Mein Spiel“ die passende Anzahl an Namen ein.';
    return;
  }
  const pool = eligibleTasks([...tasks, ...state.custom], state.categories, state.levels, currentType);
  const selected = drawTask(pool, previousId);
  if (!selected) {
    current = null;
    $('#task-player').textContent = '';
    renderTask();
    $('#game-status').textContent = 'Keine passende Aufgabe gefunden. Ändere die Kategorien oder Level unter „Mein Spiel“.';
    return;
  }
  current = selected;
  previousId = current.id;
  const player = drawPlayer(state.mode === 'solo' ? players.slice(0, 1) : players);
  $('#task-player').textContent = player ? `${player} ist dran` : '';
  $('#game-status').textContent = '';
  state.history.unshift(current.id);
  state.history = state.history.slice(0, 50);
  save();
  renderTask();
}

function makeTaskRow(task, buttonText, action) {
  const row = document.createElement('div');
  row.className = 'task-row';
  const content = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = task.title;
  const detail = document.createElement('small');
  detail.textContent = `${task.category} · Level ${task.level}`;
  const description = document.createElement('p');
  description.textContent = task.description;
  content.append(title, detail, description);
  const button = document.createElement('button');
  button.className = 'remove-button';
  button.textContent = buttonText;
  button.setAttribute('aria-label', `${task.title}: ${buttonText}`);
  button.addEventListener('click', action);
  row.append(content, button);
  return row;
}

function renderCustom() {
  const list = $('#custom-list');
  list.replaceChildren();
  state.custom.forEach(task => list.append(makeTaskRow(task, 'Entfernen', () => {
    state.custom = state.custom.filter(item => item.id !== task.id);
    state.favorites = state.favorites.filter(id => id !== task.id);
    state.history = state.history.filter(id => id !== task.id);
    if (current?.id === task.id) { current = null; $('#task-player').textContent = ''; renderTask(); }
    save();
    renderCustom();
  })));
}

function renderCollection() {
  const allTasks = [...tasks, ...state.custom];
  for (const [selector, ids, empty] of [
    ['#favorites-list', state.favorites, 'Noch keine Favoriten.'],
    ['#history-list', state.history, 'Noch keine Aufgaben gespielt.']
  ]) {
    const list = $(selector);
    list.replaceChildren();
    const found = ids.map(id => allTasks.find(task => task.id === id)).filter(Boolean);
    if (!found.length) {
      const message = document.createElement('p');
      message.className = 'empty';
      message.textContent = empty;
      list.append(message);
    }
    found.forEach(task => list.append(makeTaskRow(task, selector === '#favorites-list' ? 'Entfernen' : '♡', () => {
      if (selector === '#favorites-list') state.favorites = state.favorites.filter(id => id !== task.id);
      else if (!state.favorites.includes(task.id)) state.favorites.push(task.id);
      save();
      renderTask();
      renderCollection();
    })));
  }
}

renderFilters();
renderCustom();
$('#mode').value = state.mode;
$('#players').value = state.players;
playerHint();
renderTask();
showPage();
window.addEventListener('hashchange', showPage);
document.querySelectorAll('[data-draw]').forEach(button => button.addEventListener('click', () => {
  currentType = button.dataset.draw;
  paused = false;
  $('#pause').textContent = 'Ⅱ  Pausieren';
  location.hash = 'spiel';
  draw();
}));
$('#next').addEventListener('click', draw);
$('#skip').addEventListener('click', () => {
  if (!paused) { draw(); return; }
  current = null;
  $('#task-player').textContent = '';
  renderTask();
  $('#game-status').textContent = 'Aufgabe übersprungen. Setze das Spiel fort, wenn du bereit bist.';
});
$('#pause').addEventListener('click', () => {
  paused = !paused;
  $('#pause').textContent = paused ? '▶  Fortsetzen' : 'Ⅱ  Pausieren';
  $('#game-status').textContent = paused ? 'Pausiert – nehmt euch alle Zeit, die ihr braucht.' : '';
});
$('#end').addEventListener('click', () => {
  current = null;
  previousId = null;
  paused = false;
  $('#pause').textContent = 'Ⅱ  Pausieren';
  $('#task-player').textContent = '';
  $('#game-status').textContent = '';
  renderTask();
  location.hash = 'start';
});
$('#favorite').addEventListener('click', () => {
  if (!current) return;
  state.favorites = state.favorites.includes(current.id) ? state.favorites.filter(id => id !== current.id) : [...state.favorites, current.id];
  save();
  renderTask();
});
$('#mode').addEventListener('change', event => { state.mode = event.target.value; playerHint(); save(); });
$('#players').addEventListener('input', event => { state.players = event.target.value; save(); });
$('#task-form').addEventListener('submit', event => {
  event.preventDefault();
  const title = $('#custom-title').value.trim();
  const description = $('#custom-description').value.trim();
  if (!title || !description) { $('#form-status').textContent = 'Bitte Titel und Beschreibung ausfüllen.'; return; }
  state.custom.push({ id: `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`, title, description, category: $('#custom-category').value, level: Number($('#custom-level').value), type: $('#custom-type').value });
  save();
  event.target.reset();
  $('#form-status').textContent = 'Deine Aufgabe wurde hinzugefügt.';
  renderCustom();
});
$('#clear-history').addEventListener('click', () => { state.history = []; save(); renderCollection(); });
$('#confirm-age').addEventListener('click', () => { state.age = true; save(); $('#age-dialog').close(); });
$('#age-dialog').addEventListener('cancel', event => event.preventDefault());
if (!state.age) $('#age-dialog').showModal();
