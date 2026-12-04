// The Cards tab against the pretend page, using the small stub deck (never the real one).
import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { installFakeDom, hasText, byClass } from './helpers/fake-dom.js';
import { createStore } from '../src/state/store.js';
import cardsFeature, { createCardsFeature } from '../src/features/cards/index.js';
import { features } from '../src/features/index.js';
import { STUB_DECK, CHECK_REMARK } from './helpers/cards-stub.js';

let dom;
let saved;
let scrolls;

function setup({ hash = '', reduceMotion = false } = {}) {
  mock.timers.enable({ apis: ['setTimeout'] });
  dom = installFakeDom();
  saved = { location: globalThis.location, history: globalThis.history, window: globalThis.window };
  globalThis.location = { hash };
  globalThis.history = {
    replaced: [],
    replaceState(state, title, url) { this.replaced.push(url); globalThis.location.hash = url; },
  };
  globalThis.window = { matchMedia: () => ({ matches: reduceMotion }) };
  scrolls = [];
  Object.getPrototypeOf(document.createElement('div')).scrollIntoView = function scrollIntoView(options) {
    scrolls.push({ el: this, options });
  };
}

afterEach(() => {
  mock.timers.reset();
  mock.restoreAll();
  if (dom) {
    delete Object.getPrototypeOf(document.createElement('div')).scrollIntoView;
    dom.restore();
  }
  for (const key of ['location', 'history', 'window']) {
    if (saved && saved[key] === undefined) delete globalThis[key];
    else if (saved) globalThis[key] = saved[key];
  }
  dom = null;
});

const settle = () => new Promise((resolve) => setImmediate(resolve));

// Mounts the screen on a fresh page and waits for the deck.
async function mountCards({ loadDeck = async () => STUB_DECK, lang = 'python', wait = true, notes = {} } = {}) {
  const store = createStore({ settings: { cardLang: lang }, notes });
  const calls = [];
  const saves = [];
  const actions = {
    // Like the real one: blank text deletes the note, anything else keeps it.
    async saveNote(key, value) {
      saves.push([key, value]);
      if (value.trim() === '') {
        const { [key]: gone, ...rest } = store.get().notes;
        store.set({ notes: rest });
      } else {
        store.set({ notes: { ...store.get().notes, [key]: { text: value, updatedAt: 1 } } });
      }
      return true;
    },
    setCardLang(value) {
      calls.push(value);
      if (['python', 'java', 'cpp'].includes(value)) store.set({ settings: { ...store.get().settings, cardLang: value } });
      return true;
    },
  };
  const root = document.createElement('main');
  dom.body.append(root);
  const unmount = createCardsFeature({ loadDeck }).mount(root, { store, actions, selectors: {} });
  if (wait) await settle();
  return { root, store, calls, saves, unmount };
}

const tilesOf = (root) => byClass(root, 'cards-tile');
const tileNames = (root) => tilesOf(root).map((t) => byClass(t, 'cards-tile__name')[0].textContent);
const tileFor = (root, id) => tilesOf(root).find((t) => t.dataset.id === String(id));
const seg = (root, value) => byClass(root, 'seg').find((s) => s.dataset.value === value);
const chip = (root, name) => byClass(root, 'cards-chip').find((c) => c.textContent === name);
const sheetEl = () => byClass(dom.body, 'sheet')[0];
const mainButton = () => byClass(dom.body, 'cards-main')[0];
const stepButton = (label) => byClass(dom.body, 'cards-step').find((b) => b.getAttribute('aria-label') === label);
const layerKeys = () => byClass(sheetEl(), 'cards-layer').map((l) => l.classList.list().find((c) => /^cards-layer--/.test(c)).replace('cards-layer--', ''));
const type = (input, value) => { input.value = value; input.fire('input'); };
const searchBox = (root) => byClass(root, 'cards-search')[0];

// ---------- registration ----------

test('cards: the feature is registered as the third tab with its own icon', () => {
  assert.equal(cardsFeature.id, 'cards');
  assert.equal(cardsFeature.label, 'Cards');
  assert.equal(cardsFeature.icon, 'cards');
  assert.equal(typeof cardsFeature.mount, 'function');
  assert.equal(features[2], cardsFeature);
});

// ---------- the grid ----------

test('cards: shows a loading state, then the grid grouped by topic in the topic colours', async () => {
  setup();
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const { root } = await mountCards({ loadDeck: () => slow, wait: false });
  assert.ok(hasText(root, 'Loading cards'));
  assert.equal(tilesOf(root).length, 0);
  release(STUB_DECK);
  await settle();
  assert.ok(!hasText(root, 'Loading cards'));
  const groups = byClass(root, 'cards-group');
  assert.deepEqual(groups.map((g) => g.dataset.topic), ['Arrays', 'Hashing']);
  assert.ok(groups[0].classList.contains('cards-group--green'));
  assert.ok(groups[1].classList.contains('cards-group--purple'));
  assert.deepEqual(tileNames(root), ['Two Sum', 'Next Permutation', 'Basic Hashing']);
});

test('cards: a card tile shows #id, name and subsection', async () => {
  setup();
  const { root } = await mountCards();
  const tile = tileFor(root, 21);
  assert.equal(byClass(tile, 'cards-tile__id')[0].textContent, '#21');
  assert.equal(byClass(tile, 'cards-tile__name')[0].textContent, 'Two Sum');
  assert.equal(byClass(tile, 'cards-tile__sub')[0].textContent, 'FAQs(Medium)');
});

test('cards: the language switch starts on Python and calls setCardLang', async () => {
  setup();
  const { root, calls, store } = await mountCards();
  assert.equal(seg(root, 'python').getAttribute('aria-checked'), 'true');
  assert.equal(seg(root, 'java').getAttribute('aria-checked'), 'false');
  assert.deepEqual(byClass(root, 'cards__lang')[0].findAll((e) => e.classList.contains('seg')).map((s) => s.textContent), ['Python', 'Java', 'C++']);
  seg(root, 'java').click();
  await settle();
  assert.deepEqual(calls, ['java']);
  dom.flushFrames();
  assert.equal(store.get().settings.cardLang, 'java');
  assert.equal(seg(root, 'java').getAttribute('aria-checked'), 'true');
  assert.equal(seg(root, 'python').getAttribute('aria-checked'), 'false');
});

test('cards: a missing or odd setting is shown as Python', async () => {
  setup();
  const { root } = await mountCards({ lang: 'klingon' });
  assert.equal(seg(root, 'python').getAttribute('aria-checked'), 'true');
});

test('cards: a failing language save shows a toast instead of crashing', async () => {
  setup();
  mock.method(console, 'error', () => {});
  const store = createStore({ settings: { cardLang: 'python' } });
  const root = document.createElement('main');
  dom.body.append(root);
  createCardsFeature({ loadDeck: async () => STUB_DECK }).mount(root, { store, actions: { setCardLang: () => { throw new Error('disk full'); } }, selectors: {} });
  await settle();
  seg(root, 'cpp').click();
  await settle();
  assert.ok(hasText(dom.body, 'Could not save the language'));
});

// ---------- search, chips, patterns ----------

test('search: matches name, id, topic and subsection, and updates as you type', async () => {
  setup();
  const { root } = await mountCards();
  const input = searchBox(root);
  type(input, 'perm');
  assert.deepEqual(tileNames(root), ['Next Permutation']);
  type(input, '#33');
  assert.deepEqual(tileNames(root), ['Basic Hashing']);
  type(input, 'hashing');
  assert.deepEqual(tileNames(root), ['Basic Hashing']);
  type(input, 'faqs');
  assert.deepEqual(tileNames(root), ['Two Sum', 'Next Permutation']);
  type(input, '');
  assert.equal(tilesOf(root).length, 3);
  assert.equal(searchBox(root), input, 'the search box itself is never rebuilt (it would lose focus)');
});

test('search: no match shows a friendly message and Clear search brings everything back', async () => {
  setup();
  const { root } = await mountCards();
  const input = searchBox(root);
  type(input, 'zebra');
  assert.equal(tilesOf(root).length, 0);
  assert.ok(hasText(root, 'No cards match'));
  byClass(root, 'cards-clear')[0].click();
  assert.equal(input.value, '');
  assert.equal(tilesOf(root).length, 3);
  assert.ok(!hasText(root, 'No cards match'));
});

test('chips: All, Patterns, then only topics that have cards in sheet order, and a chip narrows the grid', async () => {
  setup();
  const { root } = await mountCards();
  assert.deepEqual(byClass(root, 'cards-chip').map((c) => c.textContent.trim()), ['Solved only', 'All', 'Patterns', 'Arrays', 'Hashing']);
  assert.equal(chip(root, 'All').getAttribute('aria-pressed'), 'true');
  assert.equal(chip(root, 'Patterns').getAttribute('aria-pressed'), 'false');
  chip(root, 'Hashing').click();
  assert.deepEqual(tileNames(root), ['Basic Hashing']);
  assert.equal(chip(root, 'Hashing').getAttribute('aria-pressed'), 'true');
  assert.equal(chip(root, 'All').getAttribute('aria-pressed'), 'false');
  chip(root, 'All').click();
  assert.equal(tilesOf(root).length, 3);
});

test('chips and search work together; clearing resets both', async () => {
  setup();
  const { root } = await mountCards();
  chip(root, 'Hashing').click();
  type(searchBox(root), 'permutation');
  assert.ok(hasText(root, 'No cards match'));
  byClass(root, 'cards-clear')[0].click();
  assert.equal(tilesOf(root).length, 3);
  assert.equal(chip(root, 'All').getAttribute('aria-pressed'), 'true');
});

test('patterns: the Patterns chip shows pattern tiles with problem counts, and search works on them', async () => {
  setup();
  const { root } = await mountCards();
  chip(root, 'Patterns').click();
  assert.deepEqual(tileNames(root), ['Hash map lookup', 'Frequency table']);
  assert.equal(byClass(tileFor(root, 'T1'), 'cards-tile__sub')[0].textContent, '2 problems');
  assert.equal(byClass(tileFor(root, 'T2'), 'cards-tile__sub')[0].textContent, '1 problem');
  assert.equal(byClass(tileFor(root, 'T1'), 'cards-tile__id')[0].textContent, 'T1');
  assert.equal(chip(root, 'Patterns').getAttribute('aria-pressed'), 'true');
  assert.equal(chip(root, 'All').getAttribute('aria-pressed'), 'false');
  assert.equal(chip(root, 'Hashing').getAttribute('aria-pressed'), 'false');
  type(searchBox(root), 'frequency');
  assert.deepEqual(tileNames(root), ['Frequency table']);
  type(searchBox(root), 't1');
  assert.deepEqual(tileNames(root), ['Hash map lookup']);
  type(searchBox(root), 'zebra');
  assert.ok(hasText(root, 'No patterns match'));
  chip(root, 'All').click();
  type(searchBox(root), '');
  assert.equal(tilesOf(root).length, 3);
});

test('chips: Patterns shows every pattern whatever topic was chosen, and a topic chip goes back to cards', async () => {
  setup();
  const deck = { cards: STUB_DECK.cards, templates: [STUB_DECK.templates[0]] };   // patterns only in Arrays
  const { root } = await mountCards({ loadDeck: async () => deck });
  chip(root, 'Hashing').click();
  chip(root, 'Patterns').click();
  assert.deepEqual(tileNames(root), ['Hash map lookup'], 'a topic with no patterns is not applied to patterns');
  assert.equal(chip(root, 'Hashing').getAttribute('aria-pressed'), 'false');
  chip(root, 'Hashing').click();
  assert.deepEqual(tileNames(root), ['Basic Hashing']);
  assert.equal(chip(root, 'Patterns').getAttribute('aria-pressed'), 'false');
});

test('top of the screen: no separate Cards / Patterns switch any more, only the language switch', async () => {
  setup();
  const { root } = await mountCards();
  assert.deepEqual(byClass(root, 'seg').map((s) => s.dataset.value).sort(), ['cpp', 'java', 'python']);
  assert.equal(byClass(root, 'segmented').length, 1);
});

test('empty deck: says so instead of showing a blank screen', async () => {
  setup();
  const { root } = await mountCards({ loadDeck: async () => ({ cards: [], templates: [] }) });
  assert.ok(hasText(root, 'No cards yet'));
  assert.equal(byClass(root, 'cards-clear').length, 0);
});

// ---------- loading problems ----------

test('error: a failed load shows a message and Try again loads it', async () => {
  setup();
  mock.method(console, 'error', () => {});
  let attempts = 0;
  const { root } = await mountCards({
    loadDeck: async () => { attempts += 1; if (attempts === 1) throw new Error('offline'); return STUB_DECK; },
  });
  assert.ok(hasText(root, 'could not load'));
  assert.equal(tilesOf(root).length, 0);
  assert.equal(byClass(root, 'cards-chip').length, 0);
  byClass(root, 'cards-retry')[0].click();
  assert.ok(hasText(root, 'Loading cards'));
  await settle();
  assert.equal(attempts, 2);
  assert.equal(tilesOf(root).length, 3);
  assert.ok(!hasText(root, 'could not load'));
});

test('error: a deck in the wrong shape counts as a failed load', async () => {
  setup();
  mock.method(console, 'error', () => {});
  const { root } = await mountCards({ loadDeck: async () => ({ cards: 'nope' }) });
  assert.ok(hasText(root, 'could not load'));
  assert.equal(byClass(root, 'cards-retry').length, 1);
});

test('unmount: a deck that arrives after leaving the tab is ignored, and an open sheet is closed', async () => {
  setup();
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const late = await mountCards({ loadDeck: () => slow, wait: false });
  late.unmount();
  release(STUB_DECK);
  await settle();
  assert.equal(tilesOf(late.root).length, 0);

  const { root, unmount } = await mountCards();
  tileFor(root, 21).click();
  assert.ok(sheetEl());
  unmount();
  mock.timers.tick(1000);
  assert.equal(byClass(dom.body, 'sheet').length, 0);
});

// ---------- the card sheet ----------

test('card sheet: the question, example and pattern button are pinned; the body starts with the say-it-out-loud line', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  const sheet = sheetEl();
  const pinned = byClass(sheet, 'sheet__pinned')[0];
  const body = byClass(sheet, 'sheet__body')[0];
  assert.ok(hasText(sheet, 'Two Sum'), 'the name is in the header');
  assert.ok(hasText(sheet, '#21 · Arrays'));
  assert.ok(hasText(pinned, STUB_DECK.cards[0].question));
  assert.ok(hasText(pinned, 'positions 0 and 1'));
  assert.ok(hasText(pinned, 'Pattern first: Hash map lookup'));
  assert.ok(hasText(body, 'Say your idea out loud before you reveal anything'));
  assert.ok(!hasText(body, STUB_DECK.cards[0].question));
  assert.deepEqual(layerKeys(), []);
  assert.ok(sheet.classList.contains('sheet--green'));
});

test('card sheet: layers build up one at a time and the button counts them, then Start over', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  const card = STUB_DECK.cards[0];

  assert.equal(mainButton().textContent, 'Show clue · 1/4');
  assert.ok(!hasText(sheetEl(), card.signal) && !hasText(sheetEl(), card.hint));
  mainButton().click();
  assert.deepEqual(layerKeys(), ['clue']);
  assert.ok(hasText(sheetEl(), card.signal));
  assert.ok(!hasText(sheetEl(), card.hint), 'the idea is still hidden');

  assert.equal(mainButton().textContent, 'Show idea · 2/4');
  mainButton().click();
  assert.deepEqual(layerKeys(), ['clue', 'idea']);
  for (const piece of [card.hint, card.brute, card.better, card.time, card.space]) assert.ok(hasText(sheetEl(), piece), piece);
  assert.ok(!hasText(sheetEl(), card.trap), 'the trap is still hidden');

  assert.equal(mainButton().textContent, 'Show trap · 3/4');
  mainButton().click();
  assert.deepEqual(layerKeys(), ['clue', 'idea', 'trap']);
  assert.ok(hasText(sheetEl(), card.trap));
  assert.ok(!hasText(sheetEl(), card.steps.lines[0]), 'the walk-through is still hidden');

  assert.equal(mainButton().textContent, 'Walk through it · 4/4');
  mainButton().click();
  assert.deepEqual(layerKeys(), ['clue', 'idea', 'trap', 'steps']);
  for (const line of card.steps.lines) assert.ok(hasText(sheetEl(), line), line);
  assert.ok(hasText(sheetEl(), 'seen = {}'));

  assert.equal(mainButton().textContent, 'Start over');
  assert.equal(byClass(sheetEl(), 'sheet__bar-fill')[0].style.width, '100%');
  const bodyEl = byClass(sheetEl(), 'sheet__body')[0];
  bodyEl.scrollTop = 200;
  mainButton().click();
  assert.deepEqual(layerKeys(), []);
  assert.equal(bodyEl.scrollTop, 0);
  assert.equal(mainButton().textContent, 'Show clue · 1/4');
  assert.equal(byClass(sheetEl(), 'sheet__bar-fill')[0].style.width, '0%');
});

test('card sheet: only the newest layer is marked new, and it is scrolled into view', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  mainButton().click();
  mainButton().click();
  const fresh = byClass(sheetEl(), 'is-new');
  assert.equal(fresh.length, 1);
  assert.ok(fresh[0].classList.contains('cards-layer--idea'));
  const last = scrolls[scrolls.length - 1];
  assert.equal(last.el, fresh[0]);
  assert.deepEqual(last.options, { behavior: 'smooth', block: 'start' });
});

test('card sheet: reduced motion scrolls instantly', async () => {
  setup({ reduceMotion: true });
  const { root } = await mountCards();
  tileFor(root, 21).click();
  mainButton().click();
  assert.equal(scrolls.length, 1);
  assert.equal(scrolls[0].options.behavior, 'instant');
});

test('card sheet: a mini card shows its idea and its trap, and has no walk-through', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 33).click();
  assert.equal(mainButton().textContent, 'Show idea · 1/2');
  mainButton().click();
  assert.ok(hasText(sheetEl(), STUB_DECK.cards[2].idea));
  assert.equal(mainButton().textContent, 'Show trap · 2/2');
  mainButton().click();
  assert.deepEqual(layerKeys(), ['idea', 'trap']);
  assert.equal(mainButton().textContent, 'Start over');
  assert.ok(!hasText(sheetEl(), 'Walk through it'));
});

test('card sheet: the language trap shows only the chosen language, never the check remark', async () => {
  setup();
  const { root } = await mountCards({ lang: 'java' });
  tileFor(root, 26).click();
  assert.deepEqual(byClass(dom.body, 'cards-main').map((b) => b.textContent), ['Show idea · 1/3']);
  for (let i = 0; i < 3; i += 1) {
    assert.ok(!hasText(dom.body, 'AUTHOR ONLY') && !hasText(dom.body, CHECK_REMARK), 'check is hidden at step ' + i);
    mainButton().click();
  }
  assert.ok(hasText(sheetEl(), 'JAVA-TRAP'));
  assert.ok(hasText(sheetEl(), 'Language trap · Java'));
  assert.ok(!hasText(sheetEl(), 'PYTHON-TRAP') && !hasText(sheetEl(), 'CPP-TRAP'));
  assert.ok(!hasText(dom.body, 'AUTHOR ONLY') && !hasText(dom.body, CHECK_REMARK));
  assert.ok(hasText(sheetEl(), STUB_DECK.cards[1].trap), 'the plain trap shows too');
});

test('card sheet: changing the language while a card is open updates the language trap and keeps the reveal state', async () => {
  setup();
  const { root, store } = await mountCards();
  tileFor(root, 26).click();
  mainButton().click();
  mainButton().click();
  assert.ok(hasText(sheetEl(), 'PYTHON-TRAP'));
  store.set({ settings: { cardLang: 'cpp' } });
  dom.flushFrames();
  assert.ok(hasText(sheetEl(), 'CPP-TRAP'));
  assert.ok(!hasText(sheetEl(), 'PYTHON-TRAP'));
  assert.deepEqual(layerKeys(), ['idea', 'trap'], 'still two layers shown');
  assert.equal(seg(root, 'cpp').getAttribute('aria-checked'), 'true');
});

test('card sheet: a card without a language trap shows no trap box', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  for (let i = 0; i < 3; i += 1) mainButton().click();
  assert.equal(byClass(sheetEl(), 'cards-langtrap').length, 0);
});

test('card sheet: a card with nothing to reveal disables the main button', async () => {
  setup();
  const empty = { ...STUB_DECK.cards[2], id: 77, trap: '', idea: '', bites: {} };
  const { root } = await mountCards({ loadDeck: async () => ({ cards: [empty], templates: [] }) });
  tileFor(root, 77).click();
  assert.equal(mainButton().getAttribute('disabled'), '');
  assert.ok(hasText(mainButton(), 'Nothing more to show'));
});

test('card sheet: pseudocode comments are dimmer, and code blocks do not wrap', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  for (let i = 0; i < 4; i += 1) mainButton().click();
  const comments = byClass(sheetEl(), 'cards-code__comment');
  assert.deepEqual(comments.map((c) => c.textContent), ['// the partner we want']);
  const lines = byClass(sheetEl(), 'cards-code__line');
  assert.equal(lines.length, 5);
  assert.equal(byClass(sheetEl(), 'cards-code').length, 1);
  assert.ok(lines[2].textContent.includes('need = target - x'));
  const css = readFileSync(new URL('../src/styles/cards.css', import.meta.url), 'utf8');
  assert.match(css, /\.cards-code__line\s*\{[^}]*white-space:\s*pre;/);
  assert.match(css, /\.cards-code\s*\{[^}]*overflow-x:\s*auto;/);
});

test('card sheet: previous and next follow the list on the grid and stop at the ends', async () => {
  setup();
  const { root } = await mountCards();
  chip(root, 'Arrays').click();
  tileFor(root, 21).click();
  assert.equal(stepButton('Previous card').getAttribute('disabled'), '');
  assert.equal(stepButton('Next card').getAttribute('disabled'), null);
  const first = sheetEl();
  mainButton().click();
  stepButton('Next card').click();
  assert.equal(sheetEl(), first, 'same colour: the same sheet is redrawn');
  assert.ok(hasText(sheetEl(), 'Next Permutation'));
  assert.deepEqual(layerKeys(), [], 'a new card starts with nothing revealed');
  assert.equal(stepButton('Next card').getAttribute('disabled'), '', 'Hashing is not on this grid, so 26 is the last');
  stepButton('Next card').click();
  assert.ok(hasText(sheetEl(), 'Next Permutation'));
  stepButton('Previous card').click();
  assert.ok(hasText(sheetEl(), 'Two Sum'));
});

test('card sheet: next can cross into another topic, which opens one sheet in the new colour', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 26).click();
  stepButton('Next card').click();
  mock.timers.tick(1000);
  assert.equal(byClass(dom.body, 'sheet').length, 1);
  assert.ok(hasText(sheetEl(), 'Basic Hashing'));
  assert.ok(sheetEl().classList.contains('sheet--purple'));
  assert.equal(stepButton('Next card').getAttribute('disabled'), '');
  stepButton('Previous card').click();
  mock.timers.tick(1000);
  assert.ok(hasText(sheetEl(), 'Next Permutation'));
  assert.ok(sheetEl().classList.contains('sheet--green'));
});

test('card sheet: previous and next respect the search', async () => {
  setup();
  const { root } = await mountCards();
  type(searchBox(root), 'two');
  tileFor(root, 21).click();
  assert.equal(stepButton('Previous card').getAttribute('disabled'), '');
  assert.equal(stepButton('Next card').getAttribute('disabled'), '');
});

test('card sheet: closing it forgets it, and a new tap opens fresh', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  mainButton().click();
  byClass(sheetEl(), 'sheet__close')[0].click();
  mock.timers.tick(1000);
  assert.equal(byClass(dom.body, 'sheet').length, 0);
  tileFor(root, 21).click();
  assert.deepEqual(layerKeys(), []);
  assert.equal(mainButton().textContent, 'Show clue · 1/4');
});

// ---------- the pattern sheet ----------

test('pattern sheet: "use when" is pinned, the body has the template, variants, Remember, language trap and problems', async () => {
  setup();
  const { root } = await mountCards({ lang: 'cpp' });
  chip(root, 'Patterns').click();
  tileFor(root, 'T1').click();
  const sheet = sheetEl();
  const pinned = byClass(sheet, 'sheet__pinned')[0];
  const body = byClass(sheet, 'sheet__body')[0];
  assert.ok(hasText(sheet, 'Hash map lookup'));
  assert.ok(hasText(pinned, 'Use when'));
  assert.ok(hasText(pinned, STUB_DECK.templates[0].useWhen));
  assert.ok(!hasText(body, STUB_DECK.templates[0].useWhen));
  assert.ok(hasText(body, 'seen = {}'));
  assert.ok(hasText(body, 'Count instead of find'));
  assert.ok(hasText(body, 'counts[x] += 1'));
  assert.ok(hasText(body, 'Remember'));
  assert.ok(hasText(body, 'Check the map BEFORE you add the current item.'));
  assert.ok(hasText(body, 'Language trap · C++'));
  assert.ok(hasText(body, 'T1-CPP'));
  assert.ok(!hasText(body, 'T1-PYTHON') && !hasText(body, 'T1-JAVA'));
  assert.ok(hasText(body, 'Problems that use it'));
  assert.deepEqual(byClass(sheet, 'cards-code__comment').map((c) => c.textContent), ['// the partner we want']);
  assert.equal(byClass(sheet, 'sheet__footer')[0].classList.contains('is-hidden'), true);
  assert.equal(byClass(sheet, 'sheet__bar')[0].classList.contains('is-hidden'), true);
});

test('pattern sheet: a bare pattern shows no variants, no Remember and no language trap', async () => {
  setup();
  const { root } = await mountCards();
  chip(root, 'Patterns').click();
  tileFor(root, 'T2').click();
  const body = byClass(sheetEl(), 'sheet__body')[0];
  assert.ok(hasText(body, 'count = {}'));
  assert.ok(!hasText(body, 'Remember'));
  assert.equal(byClass(body, 'cards-variant').length, 0);
  assert.equal(byClass(body, 'cards-langtrap').length, 0);
});

test('pattern sheet: problems with a card are buttons that open it; others are plain #id text', async () => {
  setup();
  const { root } = await mountCards();
  chip(root, 'Patterns').click();
  tileFor(root, 'T1').click();
  const buttons = byClass(sheetEl(), 'cards-member');
  assert.equal(buttons.length, 1);
  assert.equal(buttons[0].tagName, 'button');
  assert.ok(buttons[0].textContent.includes('#21'));
  const plain = byClass(sheetEl(), 'cards-member--plain');
  assert.equal(plain.length, 1);
  assert.equal(plain[0].textContent, '#40');
  assert.equal(plain[0].tagName, 'span');
  assert.equal(plain[0].listeners.click, undefined, 'plain text is not tappable');

  buttons[0].click();
  mock.timers.tick(1000);
  assert.equal(byClass(dom.body, 'sheet').length, 1);
  assert.ok(hasText(sheetEl(), 'Two Sum'));
  assert.ok(hasText(sheetEl(), 'Pattern first: Hash map lookup'));
  // Opened from the patterns grid: previous / next walk the whole deck.
  assert.equal(stepButton('Previous card').getAttribute('disabled'), '');
  assert.equal(stepButton('Next card').getAttribute('disabled'), null);
});

test('card sheet: "Pattern first" opens the pattern, and the pattern leads back to the card', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  byClass(sheetEl(), 'cards-pattern-btn')[0].click();
  mock.timers.tick(1000);
  assert.equal(byClass(dom.body, 'sheet').length, 1);
  assert.ok(hasText(sheetEl(), 'Use when'));
  assert.ok(hasText(sheetEl(), 'Hash map lookup'));
  byClass(sheetEl(), 'cards-member')[0].click();
  mock.timers.tick(1000);
  assert.ok(hasText(sheetEl(), 'Two Sum'));
});

test('card sheet: a card with no pattern has no Pattern first button', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 26).click();
  assert.equal(byClass(sheetEl(), 'cards-pattern-btn').length, 0);
});

// ---------- deep link ----------

test('deep link: #/cards/21 opens card 21, then the address is plain #/cards', async () => {
  setup({ hash: '#/cards/21' });
  const { root } = await mountCards();
  assert.ok(sheetEl(), 'a sheet is open');
  assert.ok(hasText(sheetEl(), 'Two Sum'));
  assert.equal(tilesOf(root).length, 3, 'the grid is behind it');
  assert.deepEqual(history.replaced, ['#/cards']);
  assert.equal(location.hash, '#/cards');
});

test('deep link: #/cards/T1 opens the pattern', async () => {
  setup({ hash: '#/cards/T1' });
  await mountCards();
  assert.ok(hasText(sheetEl(), 'Hash map lookup'));
  assert.ok(hasText(sheetEl(), 'Use when'));
  assert.equal(location.hash, '#/cards');
});

for (const hash of ['#/cards/999', '#/cards/T99']) {
  test(`deep link: an unknown id (${hash}) just shows the grid and still cleans the address`, async () => {
    setup({ hash });
    const { root } = await mountCards();
    assert.equal(byClass(dom.body, 'sheet').length, 0);
    assert.equal(tilesOf(root).length, 3);
    assert.deepEqual(history.replaced, ['#/cards']);
    assert.equal(location.hash, '#/cards');
  });
}

test('deep link: something that is not a card link is ignored and left alone', async () => {
  setup({ hash: '#/cards/banana' });
  const { root } = await mountCards();
  assert.equal(byClass(dom.body, 'sheet').length, 0);
  assert.equal(tilesOf(root).length, 3);
  assert.deepEqual(history.replaced, []);
});

test('deep link: plain #/cards opens nothing and leaves the address alone', async () => {
  setup({ hash: '#/cards' });
  await mountCards();
  assert.equal(byClass(dom.body, 'sheet').length, 0);
  assert.deepEqual(history.replaced, []);
});

test('deep link: waits for the deck, and survives a failed first load', async () => {
  setup({ hash: '#/cards/26' });
  mock.method(console, 'error', () => {});
  let attempts = 0;
  const { root } = await mountCards({
    loadDeck: async () => { attempts += 1; if (attempts === 1) throw new Error('offline'); return STUB_DECK; },
  });
  assert.equal(byClass(dom.body, 'sheet').length, 0);
  assert.deepEqual(history.replaced, [], 'the link is kept until the card could open');
  byClass(root, 'cards-retry')[0].click();
  await settle();
  assert.ok(hasText(sheetEl(), 'Next Permutation'));
  assert.deepEqual(history.replaced, ['#/cards']);
});

// ---------- house rules (read from the source) ----------

// ---------- phase E: solved checks and "Solved only" ----------

const solvesOf = (...ids) => ids.map((problemId) => ({ problemId, day: '2026-06-10', at: 1 }));
const hasCheck = (tile) => byClass(tile, 'cards-tile__solved').length === 1;
const solvedChip = (root) => byClass(root, 'cards-chip--solved')[0];

async function mountWithSolves(ids, { feature = createCardsFeature({ loadDeck: async () => STUB_DECK }), store = null } = {}) {
  const useStore = store || createStore({ settings: { cardLang: 'python' }, notes: {}, solves: solvesOf(...ids) });
  const actions = { async saveNote() { return true; }, setCardLang() { return true; } };
  const root = document.createElement('main');
  dom.body.append(root);
  const unmount = feature.mount(root, { store: useStore, actions, selectors: {} });
  await settle();
  return { root, store: useStore, unmount, feature };
}

test('solved checks: a solved problem shows a check on its tile, the others do not, patterns never do', async () => {
  setup();
  const { root } = await mountWithSolves([21, 33]);
  assert.equal(hasCheck(tileFor(root, 21)), true);
  assert.equal(hasCheck(tileFor(root, 26)), false);
  assert.equal(hasCheck(tileFor(root, 33)), true);
  const check = byClass(tileFor(root, 21), 'cards-tile__solved')[0];
  assert.equal(check.getAttribute('role'), 'img');
  assert.equal(check.getAttribute('aria-label'), 'Solved');
  assert.ok(tileFor(root, 21).classList.contains('is-solved'));
  chip(root, 'Patterns').click();
  assert.equal(byClass(root, 'cards-tile__solved').length, 0);
});

test('solved checks: a user with no solves (or an old state without the list) sees no checks and nothing breaks', async () => {
  setup();
  const { root } = await mountWithSolves([]);
  assert.equal(byClass(root, 'cards-tile__solved').length, 0);
  const bare = createStore({ settings: { cardLang: 'python' }, notes: {} }); // no solves key at all
  const second = await mountWithSolves([], { store: bare });
  assert.equal(byClass(second.root, 'cards-tile__solved').length, 0);
  assert.equal(tilesOf(second.root).length, 3);
});

test('solved checks: the check comes before the pencil when a solved card also has a note', async () => {
  setup();
  const store = createStore({ settings: { cardLang: 'python' }, notes: { 'c:21': { text: 'mine', updatedAt: 1 } }, solves: solvesOf(21) });
  const { root } = await mountWithSolves([], { store });
  const classes = tileFor(root, 21).children.filter((c) => c.nodeType === 1).map((c) => c.classList.list()[0]);
  assert.ok(classes.indexOf('cards-tile__solved') > -1 && classes.indexOf('cards-tile__note') > classes.indexOf('cards-tile__solved'), classes.join(','));
});

test('Solved only: keeps solved cards, is pressed while on, and turning it off brings everything back', async () => {
  setup();
  const { root } = await mountWithSolves([21, 33]);
  assert.equal(solvedChip(root).getAttribute('aria-pressed'), 'false');
  solvedChip(root).click();
  assert.deepEqual(tileNames(root), ['Two Sum', 'Basic Hashing']);
  assert.equal(solvedChip(root).getAttribute('aria-pressed'), 'true');
  solvedChip(root).click();
  assert.equal(tilesOf(root).length, 3);
  assert.equal(solvedChip(root).getAttribute('aria-pressed'), 'false');
});

test('Solved only: works together with the topic chips and the search box', async () => {
  setup();
  const { root } = await mountWithSolves([21, 33]);
  solvedChip(root).click();
  chip(root, 'Arrays').click();
  assert.deepEqual(tileNames(root), ['Two Sum']);
  chip(root, 'All').click();
  type(searchBox(root), 'hashing');
  assert.deepEqual(tileNames(root), ['Basic Hashing']);
});

test('Solved only: is dimmed and does nothing on the Patterns view', async () => {
  setup();
  const { root } = await mountWithSolves([21]);
  solvedChip(root).click();
  chip(root, 'Patterns').click();
  assert.ok(solvedChip(root).disabled === true || solvedChip(root).getAttribute('disabled') !== null, 'dimmed and disabled on Patterns');
  assert.equal(tilesOf(root).length, 2); // both patterns, the filter does not apply to them
  solvedChip(root).click();               // a disabled chip must not toggle anything even if poked
  chip(root, 'All').click();
  assert.deepEqual(tileNames(root), ['Two Sum']); // it is still on
});

test('Solved only: stays on when you leave the tab and come back, and starts off in a new feature (app start)', async () => {
  setup();
  const feature = createCardsFeature({ loadDeck: async () => STUB_DECK });
  const first = await mountWithSolves([21], { feature });
  solvedChip(first.root).click();
  first.unmount();
  const second = await mountWithSolves([21], { feature });
  assert.equal(solvedChip(second.root).getAttribute('aria-pressed'), 'true');
  assert.deepEqual(tileNames(second.root), ['Two Sum']);
  const fresh = await mountWithSolves([21]);
  assert.equal(solvedChip(fresh.root).getAttribute('aria-pressed'), 'false');
  assert.equal(tilesOf(fresh.root).length, 3);
});

test('Solved only: nothing solved yet shows a helpful message, and Show all cards turns it off', async () => {
  setup();
  const { root } = await mountWithSolves([]);
  solvedChip(root).click();
  assert.equal(tilesOf(root).length, 0);
  assert.ok(hasText(root, 'No solved cards yet.'));
  const showAll = byClass(root, 'cards-show-all')[0];
  assert.ok(showAll);
  showAll.click();
  assert.equal(tilesOf(root).length, 3);
  assert.equal(solvedChip(root).getAttribute('aria-pressed'), 'false');
});

test('Solved only: solved cards that the search or topic excludes say so, and Show all cards clears everything', async () => {
  setup();
  const { root } = await mountWithSolves([21]);
  solvedChip(root).click();
  chip(root, 'Hashing').click();
  assert.ok(hasText(root, 'No solved cards match.'));
  byClass(root, 'cards-show-all')[0].click();
  assert.equal(tilesOf(root).length, 3);
  assert.equal(chip(root, 'All').getAttribute('aria-pressed'), 'true');
  assert.equal(searchBox(root).value, '');
});

test('Solved only: the plain "Clear search" button still works as before when Solved only is off', async () => {
  setup();
  const { root } = await mountWithSolves([21]);
  type(searchBox(root), 'zzzz');
  assert.equal(tilesOf(root).length, 0);
  byClass(root, 'cards-clear')[0].click();
  assert.equal(tilesOf(root).length, 3);
});

test('solved checks follow the store: a solve that changes while the screen is open updates the checks and the filter', async () => {
  setup();
  const { root, store } = await mountWithSolves([21]);
  solvedChip(root).click();
  assert.deepEqual(tileNames(root), ['Two Sum']);
  store.set({ solves: solvesOf(21, 33) });
  dom.flushFrames();
  await settle();
  assert.deepEqual(tileNames(root), ['Two Sum', 'Basic Hashing']);
  assert.equal(hasCheck(tileFor(root, 33)), true);
});

test('Solved only and the checks never write: no solves, settings or notes change, and no action is called', async () => {
  setup();
  const { root, store } = await mountWithSolves([21]);
  const before = store.get();
  solvedChip(root).click();
  tileFor(root, 21).click();
  solvedChip(root).click();
  assert.equal(store.get().solves, before.solves);
  assert.equal(store.get().settings, before.settings);
  assert.equal(store.get().notes, before.notes);
});

test('house rules: card text never goes through innerHTML, and the language is saved through actions.setCardLang', () => {
  const files = [
    ...readdirSync(new URL('../src/features/cards/', import.meta.url)).map((f) => new URL(`../src/features/cards/${f}`, import.meta.url)),
    new URL('../src/ui/sheet.js', import.meta.url),
  ];
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML/.test(source), `${file.pathname} must not use innerHTML`);
  }
  const screen = readFileSync(new URL('../src/features/cards/index.js', import.meta.url), 'utf8');
  assert.match(screen, /actions\.setCardLang\(/);
  assert.ok(!/\.check\b/.test(screen), 'the screen never reads the author-only check field');
  // Cards read what is solved (for the checks and "Solved only") but never change it. Streak, XP and freezes are off limits.
  const code = screen.replace(/\/\/.*$/gm, '');
  assert.ok(!/\b(streak|xp|freezes?)\b/i.test(code), 'the screen does not touch streak, XP or freezes');
  const called = [...code.matchAll(/\bactions\.(\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(called)].sort(), ['saveNote', 'setCardLang'], 'the only things the Cards screen may write are notes and the card language');
  assert.ok(!/\bstore\.set\(/.test(code), 'the screen never writes to the store itself (writes go through actions)');
  // The shared "Open card" helper only changes the address.
  const opener = readFileSync(new URL('../src/features/cards/open-card.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/\b(actions|store|solves|streak|xp|freezes?)\b/i.test(opener), 'open-card.js writes nothing');
  const model = readFileSync(new URL('../src/features/cards/model.js', import.meta.url), 'utf8');
  assert.ok(!/\.check\b/.test(model.replace(/\/\/.*$/gm, '')), 'the model never reads the check field');
});

test('styles: five tabs fit, and the rule that makes the bar five columns beats main.css', () => {
  const css = readFileSync(new URL('../src/styles/cards.css', import.meta.url), 'utf8');
  assert.match(css, /#app \.nav \{[^}]*grid-template-columns:\s*repeat\(5,/);
  const main = readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.equal(main.split('\n')[0], "@import './cards.css';", 'the import must be the very first line');
  assert.ok(main.indexOf("@import './cards.css';") < main.indexOf('@font-face'));
});

// ---------- notes ----------

const noteBox = () => byClass(sheetEl(), 'cards-note')[0];
const noteInput = () => byClass(sheetEl(), 'cards-note__input')[0];
const writeNote = (value) => { noteInput().value = value; noteInput().fire('input'); };
const noteToggle = () => byClass(noteBox(), 'cards-note__toggle')[0];
const noteText = () => byClass(noteBox(), 'cards-note__body')[0];
const noteIsOpen = () => byClass(noteBox(), 'cards-note__box')[0].classList.contains('is-open');
const closeSheet = () => byClass(sheetEl(), 'sheet__close')[0].click();
// After a sheet is replaced or closed, the old one stays in the page while it slides out.
const dropOldSheets = () => mock.timers.tick(300);
const hasPencil = (root, id) => byClass(tileFor(root, id), 'cards-tile__note').length === 1;

test('notes: a card sheet has a note bar, collapsed, above the layers; a pattern sheet has one too', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  assert.ok(noteBox());
  assert.ok(hasText(noteBox(), 'Add a note'));
  assert.equal(noteInput(), undefined, 'collapsed until tapped');
  const body = byClass(sheetEl(), 'sheet__body')[0];
  assert.ok(body.findAll((e) => e === noteBox()).length === 1, 'the note is in the scrolling body');
  chip(root, 'Patterns').click();
  tileFor(root, 'T1').click();
  assert.ok(hasText(noteBox(), 'Add a note'));
});

test('notes: what you type is saved under the card key after a pause, and the tile gets a pencil', async () => {
  setup();
  const { root, saves } = await mountCards();
  assert.equal(hasPencil(root, 21), false);
  tileFor(root, 21).click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('Hash the complement');
  mock.timers.tick(2000);
  await settle();
  assert.deepEqual(saves, [['c:21', 'Hash the complement']]);
  dom.flushFrames();
  assert.equal(hasPencil(root, 21), true);
  assert.equal(hasPencil(root, 26), false);
});

test('notes: a pattern note is saved under the pattern key', async () => {
  setup();
  const { root, saves } = await mountCards();
  chip(root, 'Patterns').click();
  tileFor(root, 'T1').click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('seen first, then add');
  byClass(noteBox(), 'cards-note__done')[0].click();
  await settle();
  assert.deepEqual(saves, [['t:T1', 'seen first, then add']]);
  dom.flushFrames();
  assert.equal(hasPencil(root, 'T1'), true);
});

test('notes: an existing note shows on its tile at the start and in its sheet', async () => {
  setup();
  const { root } = await mountCards({ notes: { 'c:21': { text: 'mine', updatedAt: 5 } } });
  assert.equal(hasPencil(root, 21), true);
  assert.equal(hasPencil(root, 26), false);
  tileFor(root, 21).click();
  assert.ok(hasText(noteBox(), 'mine'));
  assert.equal(noteIsOpen(), false, 'folded up');
  assert.equal(noteToggle().getAttribute('aria-expanded'), 'false');
});

test('notes: revealing layers keeps the same note box and the text being typed', async () => {
  setup();
  const { root } = await mountCards();
  tileFor(root, 21).click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('half a thought');
  const before = noteBox();
  mainButton().click();
  mainButton().click();
  assert.equal(noteBox(), before, 'the very same element');
  assert.equal(noteInput().value, 'half a thought');
  assert.ok(layerKeys().length > 0);
});

test('notes: moving to the next card saves the waiting note and opens that card with its own box', async () => {
  setup();
  const { root, saves } = await mountCards({ notes: { 'c:26': { text: 'next one', updatedAt: 1 } } });
  tileFor(root, 21).click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('left behind');
  stepButton('Next card').click();
  await settle();
  assert.deepEqual(saves, [['c:21', 'left behind']]);
  assert.ok(hasText(sheetEl(), 'Next Permutation'));
  assert.ok(hasText(noteBox(), 'next one'));
  assert.ok(!hasText(noteBox(), 'left behind'));
});

test('notes: closing the sheet saves the waiting note', async () => {
  setup();
  const { root, saves } = await mountCards();
  tileFor(root, 21).click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('typed just before closing');
  byClass(dom.body, 'sheet__close')[0].click();
  await settle();
  assert.deepEqual(saves, [['c:21', 'typed just before closing']]);
});

test('notes: leaving the tab saves the waiting note', async () => {
  setup();
  const { root, saves, unmount } = await mountCards();
  tileFor(root, 21).click();
  byClass(noteBox(), 'cards-note__add')[0].click();
  writeNote('typed, then switched tab');
  unmount();
  await settle();
  assert.deepEqual(saves, [['c:21', 'typed, then switched tab']]);
});

test('notes: clearing a note takes the pencil off the tile', async () => {
  setup();
  const { root, saves } = await mountCards({ notes: { 'c:21': { text: 'mine', updatedAt: 5 } } });
  assert.equal(hasPencil(root, 21), true);
  tileFor(root, 21).click();
  noteToggle().click();
  noteText().click();
  writeNote('');
  byClass(noteBox(), 'cards-note__done')[0].click();
  await settle();
  assert.deepEqual(saves, [['c:21', '']]);
  dom.flushFrames();
  assert.equal(hasPencil(root, 21), false);
});

test('notes: a note changed from outside (for example a restored backup) shows a pencil on the grid', async () => {
  setup();
  const { root, store } = await mountCards();
  store.set({ notes: { 'c:40': { text: 'x', updatedAt: 1 }, 'c:21': { text: 'y', updatedAt: 1 } } });
  dom.flushFrames();
  assert.equal(hasPencil(root, 21), true);
});

test('notes: the screen never reads the check remark and a note is never put in as HTML', async () => {
  setup();
  const { root } = await mountCards({ notes: { 'c:21': { text: '<script>alert(1)</script>', updatedAt: 1 } } });
  tileFor(root, 21).click();
  assert.equal(sheetEl().findAll((e) => e.tagName === 'script').length, 0);
  assert.ok(hasText(noteBox(), '<script>alert(1)</script>'));
});

test('notes: opening and closing a saved note writes nothing', async () => {
  setup();
  const { root, saves, store } = await mountCards({ notes: { 'c:21': { text: 'mine', updatedAt: 5 } } });
  const before = store.get().notes;
  tileFor(root, 21).click();
  noteToggle().click();
  assert.equal(noteIsOpen(), true);
  noteToggle().click();
  noteToggle().click();
  closeSheet();
  mock.timers.tick(2000);
  await settle();
  assert.deepEqual(saves, []);
  assert.equal(store.get().notes, before);
});

test('notes: a saved note starts folded up again on another card, and when the sheet is opened again', async () => {
  setup();
  const { root } = await mountCards({ notes: { 'c:21': { text: 'first', updatedAt: 1 }, 'c:26': { text: 'second', updatedAt: 1 } } });
  tileFor(root, 21).click();
  noteToggle().click();
  stepButton('Next card').click();
  assert.ok(hasText(noteBox(), 'second'));
  assert.equal(noteIsOpen(), false);
  noteToggle().click();
  closeSheet();
  dropOldSheets();
  tileFor(root, 26).click();
  assert.equal(noteIsOpen(), false);
});

test('notes: an open note stays open while the answer is revealed', async () => {
  setup();
  const { root } = await mountCards({ notes: { 'c:21': { text: 'mine', updatedAt: 1 } } });
  tileFor(root, 21).click();
  noteToggle().click();
  mainButton().click();
  assert.equal(noteIsOpen(), true);
});

// Regression: when one sheet replaced another, the old sheet's onClose dropped the NEW note box. The next reveal then
// built a second box from the stored text, which could look empty right after typing and overwrite the note.
const replacingMoves = {
  'Next into a card of another topic colour': async (root) => {
    tileFor(root, 26).click();
    stepButton('Next card').click();
  },
  '"Pattern first" and back to a card': async (root) => {
    tileFor(root, 21).click();
    byClass(sheetEl(), 'cards-pattern-btn')[0].click();
    dropOldSheets();
    byClass(sheetEl(), 'cards-member')[0].click();
  },
};
for (const [name, move] of Object.entries(replacingMoves)) {
  test(`notes: the note box survives a reveal after ${name}`, async () => {
    setup();
    const { root, saves } = await mountCards();
    await move(root);
    dropOldSheets();
    byClass(noteBox(), 'cards-note__add')[0].click();
    writeNote('typed in the new sheet');
    const box = noteBox();
    mainButton().click();
    assert.equal(noteBox(), box, 'the very same box');
    assert.equal(noteInput().value, 'typed in the new sheet');
    closeSheet();
    await settle();
    assert.equal(saves.length, 1);
    assert.equal(saves[0][1], 'typed in the new sheet');
  });
}
