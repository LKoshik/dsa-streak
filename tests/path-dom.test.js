// Runs the real Path screen and bottom sheet against the pretend page.
import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installFakeDom, hasText, byClass } from './helpers/fake-dom.js';
import { fakeStorage } from './helpers/fake-storage.js';
import * as actions from '../src/state/actions.js';
import * as selectors from '../src/state/selectors.js';
import { TOPICS, getProblem } from '../src/core/catalog.js';
import path from '../src/features/path/index.js';
import home from '../src/features/home/index.js';
import { features } from '../src/features/index.js';
import { hasCard } from '../src/cards/cards.index.js';

const NOON = (y, m, d) => new Date(y, m - 1, d, 12).getTime();
const tick = () => new Promise((resolve) => setImmediate(resolve));
const solve = (problemId, day = '2026-06-10') => ({ problemId, day, at: NOON(2026, 6, 10) });
const ctx = () => ({ store: actions.store, actions, selectors });

let dom;
let fake;
let unmounts = [];

async function setup({ solves = [], currentTopic = null } = {}) {
  mock.timers.enable({ apis: ['Date', 'setTimeout'], now: NOON(2026, 6, 10) });
  dom = installFakeDom();
  fake = fakeStorage();
  fake.solves = solves;
  fake.settings = { ...fake.settings, currentTopic };
  actions.useStorage(fake);
  await actions.init();
}

function mountPath() {
  const root = document.createElement('main');
  root.className = 'view';
  dom.body.append(root);
  const unmount = path.mount(root, ctx());
  unmounts.push(unmount);
  return { root, unmount };
}

afterEach(() => {
  for (const fn of unmounts) fn();
  unmounts = [];
  mock.timers.reset();
  dom.restore();
});

const nodes = (root) => byClass(root, 'node');
const nodeByKey = (root, key) => nodes(root).find((n) => n.dataset.key === key);
const nodeButton = (root, key) => nodeByKey(root, key).find((e) => e.tagName === 'button');
const sheetLayer = () => dom.body.find((e) => e.classList.contains('sheet-layer') && !e.classList.contains('is-leaving'));
const rows = () => (sheetLayer() ? byClass(sheetLayer(), 'prow') : []);
const footerContinue = (scope) => byClass(scope, 'sheet__footer').map((f) => f.find((e) => e.tagName === 'button' && e.textContent.trim() === 'Continue here')).find(Boolean) || null;
const buttonWithText = (scope, text) => scope.find((e) => e.tagName === 'button' && e.textContent.trim() === text);
async function settle() { await tick(); dom.flushFrames(); }
const next = () => selectors.selectHome(actions.store.get()).next;

test('path: classes for its own scrolling, 18 sticky topic banners, 71 nodes', async () => {
  await setup();
  const { root } = mountPath();
  assert.ok(root.classList.contains('view--fill'));
  assert.ok(root.classList.contains('view--path'));
  assert.equal(byClass(root, 'path').length, 1);
  const banners = byClass(root, 'topic-banner');
  assert.equal(banners.length, 18);
  assert.equal(banners[2].getAttribute('aria-label'), 'TOPIC 3 · Binary Search · 0 of 32');
  assert.ok(hasText(banners[0], 'TOPIC 1 · 0 of 32'));
  assert.ok(hasText(banners[0], 'Arrays'));
  assert.equal(nodes(root).length, 71);
  assert.ok(hasText(root, 'Fundamentals'));
});

test('path: nodes zig-zag with a sideways shift', async () => {
  await setup();
  const { root } = mountPath();
  const shifts = nodes(root).slice(0, 5).map((n) => n.style['--x']);
  assert.deepEqual(shifts, ['0px', '38px', '64px', '38px', '0px']);
});

test('path: a new user sees one pulsing START node and grey upcoming nodes', async () => {
  await setup();
  const { root } = mountPath();
  assert.equal(byClass(root, 'node--current').length, 1);
  assert.equal(byClass(root, 'node--upcoming').length, 70);
  assert.equal(byClass(root, 'node--done').length, 0);
  const bubble = byClass(root, 'node__bubble');
  assert.equal(bubble.length, 1);
  assert.equal(bubble[0].textContent, 'START');
  assert.ok(nodeByKey(root, 't0s0').classList.contains('node--current'));
});

test('path: done nodes have a check, in-progress nodes a ring with the count', async () => {
  const sub0 = TOPICS[0].subsections[0].ids;
  const sub2 = TOPICS[0].subsections[2].ids;
  await setup({ solves: [...sub0.map((id) => solve(id)), ...sub2.slice(0, 2).map((id) => solve(id))] });
  const { root } = mountPath();
  const done = nodeByKey(root, 't0s0');
  assert.ok(done.classList.contains('node--done'));
  assert.equal(byClass(nodeButton(root, 't0s0'), 'node__art').length, 1);
  assert.equal(byClass(nodeButton(root, 't0s0'), 'node__art')[0].children[0].getAttribute('href'), '#node-star');
  assert.equal(byClass(done, 'ring').length, 0);
  const progress = nodeByKey(root, 't0s2');
  assert.ok(progress.classList.contains('node--progress'));
  assert.ok(/2 of 15 solved, in progress/.test(nodeButton(root, 't0s2').getAttribute('aria-label')));
  assert.equal(byClass(progress, 'ring').length, 1);
  // The ring takes its colour from the topic (CSS), so the progress circle has no inline stroke.
  assert.equal(byClass(progress, 'ring__value')[0].style.stroke, undefined);
  assert.ok(nodeByKey(root, 't0s1').classList.contains('node--current'));
});

test('path: there are no links anywhere, not even inside the sheet', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const anchors = (el) => el.findAll((e) => e.tagName === 'a' || ('href' in e.attrs && e.tagName !== 'use')); // <use href="#node-star"> only points inside the page
  assert.equal(anchors(root).length, 0);
  assert.equal(anchors(sheetLayer()).length, 0);
});

test('path: tapping a node opens the sheet with its problems as checkboxes', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const layer = sheetLayer();
  assert.ok(layer);
  assert.ok(hasText(layer, 'TOPIC 1 · Arrays'));
  assert.ok(hasText(layer, 'Fundamentals'));
  assert.ok(hasText(layer, '0 of 6 solved'));
  assert.equal(rows().length, 6);
  assert.ok(rows().every((r) => r.getAttribute('role') === 'checkbox' && r.getAttribute('aria-checked') === 'false'));
  assert.ok(hasText(rows()[0], 'Linear Search'));
  assert.ok(hasText(rows()[0], '#1'));
  assert.ok(hasText(rows()[0], 'Next up'));
  assert.ok(!hasText(rows()[1], 'Next up'));
  // This node holds Next up: a note instead of the node's Continue here button, and no Continue here on that row.
  assert.ok(hasText(layer, 'Your Next up is here'));
  assert.equal(footerContinue(layer), null);
  // Every row has one small more button (all six problems have a card); the strips are closed, so no Continue here is in the page yet.
  assert.equal(byClass(layer, 'prow__more').length, 6);
  assert.equal(byClass(layer, 'prow__go').length, 0);
  byClass(layer, 'prow__more')[1].click();
  assert.equal(byClass(sheetLayer(), 'prow__go').length, 1); // an open strip holds that problem's own Continue here
  byClass(sheetLayer(), 'prow__more')[0].click();
  assert.equal(byClass(sheetLayer(), 'prow__go').length, 0); // the Next up row never has one
});

test('path: Continue here on a node moves Next up to its first problem, closes the sheet and changes Home\'s Next up', async () => {
  await setup();
  const { root } = mountPath();
  assert.equal(next().topic, 'Arrays');
  nodeButton(root, 't2s0').click();
  const button = footerContinue(sheetLayer());
  assert.ok(button);
  button.click();
  await settle();
  assert.equal(actions.store.get().settings.currentTopic, 'Binary Search');
  assert.equal(fake.settings.currentTopic, 'Binary Search');
  assert.equal(fake.settings.currentProblemId, TOPICS[2].ids[0]);
  assert.equal(next().topic, 'Binary Search');
  assert.equal(next().problem.id, TOPICS[2].ids[0]);
  assert.equal(sheetLayer(), null);
  assert.ok(hasText(dom.body, 'Next up: Binary Search'));
  // The path moved the START bubble to the new topic.
  assert.ok(nodeByKey(root, 't2s0').classList.contains('node--current'));
  assert.ok(nodeByKey(root, 't0s0').classList.contains('node--upcoming'));
  // And the real Home screen shows it.
  const homeRoot = document.createElement('main');
  dom.body.append(homeRoot);
  const unmountHome = home.mount(homeRoot, ctx());
  assert.ok(hasText(homeRoot, 'Binary Search · Fundamentals'));
  assert.ok(hasText(homeRoot, getProblem(TOPICS[2].ids[0]).title));
  unmountHome();
});

test('path: checking a problem out of order works and Next up stays on the first unsolved one', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  rows()[3].click();
  await settle();
  assert.equal(actions.store.get().solves.length, 1);
  assert.equal(actions.store.get().solves[0].problemId, 4);
  assert.equal(fake.solves.length, 1);
  assert.equal(rows()[3].getAttribute('aria-checked'), 'true');
  assert.equal(rows()[0].getAttribute('aria-checked'), 'false');
  assert.ok(hasText(sheetLayer(), '1 of 6 solved'));
  assert.equal(next().problem.id, 1);
  assert.ok(hasText(rows()[0], 'Next up'));
  assert.ok(hasText(dom.body, '+5 daily goal reached'));
  assert.ok(hasText(sheetLayer(), '+10 XP'));
  assert.ok(byClass(root, 'node--current').length === 1);
});

test('path: finishing a subsection shows a message and moves Next up on', async () => {
  const sub0 = TOPICS[0].subsections[0].ids;
  await setup({ solves: sub0.slice(0, -1).map((id) => solve(id)) });
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.equal(next().problem.id, sub0[5]);
  rows()[5].click();
  await settle();
  assert.ok(hasText(dom.body, 'Section finished: Fundamentals'));
  assert.ok(!hasText(dom.body, 'Topic finished'));
  assert.equal(next().problem.id, TOPICS[0].subsections[1].ids[0]);
  assert.ok(nodeByKey(root, 't0s0').classList.contains('node--done'));
  assert.ok(nodeByKey(root, 't0s1').classList.contains('node--current'));
  assert.ok(hasText(sheetLayer(), 'All 6 solved'));
});

test('path: finishing a topic shows a message, a trophy, and Next up moves to another topic', async () => {
  const maths = TOPICS[17];
  await setup({ solves: maths.ids.slice(0, -1).map((id) => solve(id)), currentTopic: 'Maths' });
  const { root } = mountPath();
  nodeButton(root, 't17s0').click();
  rows()[2].click();
  await settle();
  assert.ok(hasText(dom.body, 'Topic finished: Maths'));
  assert.ok(!hasText(dom.body, 'Section finished'));
  assert.equal(next().topic, 'Arrays');
  assert.ok(byClass(root, 'topic')[17].classList.contains('topic--done'));
  assert.equal(byClass(byClass(root, 'topic-banner__badge')[17], 'icon--trophy').length, 1);
});

test('path: unchecking asks first; Keep it changes nothing', async () => {
  await setup({ solves: [solve(1)] });
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  rows()[0].click();
  await settle();
  assert.ok(hasText(sheetLayer(), 'Uncheck #1 Linear Search?'));
  assert.equal(actions.store.get().solves.length, 1);
  buttonWithText(sheetLayer(), 'Keep it').click();
  await settle();
  assert.ok(!hasText(sheetLayer(), 'Uncheck #1'));
  assert.equal(actions.store.get().solves.length, 1);
  assert.equal(rows()[0].getAttribute('aria-checked'), 'true');
});

test('path: confirming an uncheck calls unmarkSolved and brings the problem back as Next up', async () => {
  const sub0 = TOPICS[0].subsections[0].ids;
  await setup({ solves: sub0.map((id) => solve(id)) });
  const { root } = mountPath();
  assert.equal(next().problem.id, TOPICS[0].subsections[1].ids[0]);
  nodeButton(root, 't0s0').click();
  rows()[2].click();
  await settle();
  assert.equal(actions.store.get().solves.length, 6); // still there until confirmed
  buttonWithText(sheetLayer(), 'Uncheck').click();
  await settle();
  assert.equal(actions.store.get().solves.length, 5);
  assert.equal(fake.solves.length, 5);
  assert.equal(next().problem.id, sub0[2]);
  assert.equal(rows()[2].getAttribute('aria-checked'), 'false');
  assert.ok(hasText(dom.body, 'Unchecked #' + sub0[2]));
  assert.ok(nodeByKey(root, 't0s0').classList.contains('node--current'));
  assert.ok(nodeByKey(root, 't0s1').classList.contains('node--upcoming'));
  assert.ok(!hasText(sheetLayer(), 'It will count as not solved'));
});

test('path: tapping the same solved row again cancels the question', async () => {
  await setup({ solves: [solve(1)] });
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  rows()[0].click();
  await settle();
  assert.ok(rows()[0].classList.contains('is-confirming'));
  rows()[0].click();
  await settle();
  assert.ok(!rows()[0].classList.contains('is-confirming'));
  assert.equal(actions.store.get().solves.length, 1);
});

test('path: a problem undone elsewhere clears a pending question', async () => {
  await setup({ solves: [solve(1)] });
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  rows()[0].click();
  await settle();
  await actions.unmarkSolved(1); // for example Undo on the Home screen
  await settle();
  assert.ok(!hasText(sheetLayer(), 'It will count as not solved'));
  assert.equal(rows()[0].getAttribute('aria-checked'), 'false');
});

test('path: when saving fails a message shows and nothing changes', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  fake.failWrites = true;
  const errors = mock.method(console, 'error', () => {});
  rows()[0].click();
  await settle();
  assert.equal(actions.store.get().solves.length, 0);
  assert.equal(rows()[0].getAttribute('aria-checked'), 'false');
  assert.ok(hasText(dom.body, 'Could not save'));
  errors.mock.restore();
});

test('path: a double tap on a checkbox saves once', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const row = rows()[0];
  row.click();
  row.click();
  await settle();
  assert.equal(actions.store.get().solves.length, 1);
});

test('path: the sheet closes with Escape or the dark background and the node gets focus back', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.ok(sheetLayer());
  dom.pressKey('Escape');
  assert.equal(sheetLayer(), null);
  assert.equal(document.activeElement, nodeButton(root, 't0s0'));
  nodeButton(root, 't1s0').click();
  byClass(dom.body, 'sheet-backdrop').pop().click();
  assert.equal(sheetLayer(), null);
});

test('path: the first draw scrolls to the current node, Continue here scrolls smoothly', async () => {
  await setup();
  const proto = Object.getPrototypeOf(dom.body);
  const scrolls = [];
  Object.defineProperty(proto, 'clientHeight', { configurable: true, get() { return 600; } });
  proto.getBoundingClientRect = function getBoundingClientRect() {
    return this.classList.contains('node__btn') ? { top: 1000, height: 62 } : { top: 0, height: 600 };
  };
  proto.scrollTo = function scrollTo(options) { scrolls.push(options); };
  try {
    const { root } = mountPath();
    dom.flushFrames();
    assert.deepEqual(scrolls, [{ top: 761, behavior: 'auto' }]);
    nodeButton(root, 't2s0').click();
    buttonWithText(sheetLayer(), 'Continue here').click();
    await settle();
    assert.equal(scrolls.length, 2);
    assert.equal(scrolls[1].behavior, 'smooth');
    // Checking a problem redraws the path but does not yank the scroll position.
    nodeButton(root, 't2s0').click();
    rows()[0].click();
    await settle();
    assert.equal(scrolls.length, 2);
  } finally {
    delete proto.clientHeight;
    delete proto.getBoundingClientRect;
    delete proto.scrollTo;
  }
});

test('path: the screen keeps its scroll position when it redraws', async () => {
  await setup();
  const { root } = mountPath();
  const scroller = byClass(root, 'path')[0];
  scroller.scrollTop = 500;
  nodeButton(root, 't0s0').click();
  rows()[0].click();
  await settle();
  assert.equal(scroller.scrollTop, 500);
});

test('path: when everything is solved nothing is current and the end shows a finished message', async () => {
  const { PROBLEMS } = await import('../src/core/problems.data.js');
  await setup({ solves: PROBLEMS.map((p) => solve(p.id)) });
  const { root } = mountPath();
  assert.equal(byClass(root, 'node--current').length, 0);
  assert.equal(byClass(root, 'node--done').length, 71);
  assert.ok(hasText(root, 'You finished the whole path'));
  assert.equal(byClass(root, 'topic--done').length, 18);
});

test('path: unmount closes the sheet, removes its classes and stops listening', async () => {
  await setup();
  const { root, unmount } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.ok(sheetLayer());
  unmount();
  unmounts = [];
  assert.equal(sheetLayer(), null);
  assert.ok(!root.classList.contains('view--fill'));
  assert.ok(!root.classList.contains('view--path'));
  assert.ok(!dom.body.classList.contains('has-sheet'));
  actions.store.set({ today: '2026-06-11' });
  dom.flushFrames(); // nothing redraws, nothing throws
});

test('path: the Path tab is still the second tab', () => {
  assert.deepEqual(features.map((f) => f.id), ['home', 'path', 'cards', 'stats', 'settings']);
  assert.equal(path.label, 'Path');
});

test('path: topics wear five colours in order, with one shared node sprite', async () => {
  await setup();
  const { root } = mountPath();
  const topics = byClass(root, 'topic');
  const hues = ['green', 'purple', 'teal', 'pink', 'blue'];
  topics.forEach((t, i) => assert.ok(t.classList.contains(`topic--${hues[i % 5]}`), `topic ${i + 1}`));
  assert.equal(byClass(root, 'node-sprite').length, 1);
  // Not explored yet: the upcoming shape. The current node uses the star.
  assert.equal(byClass(nodeButton(root, 't0s0'), 'node__art')[0].children[0].getAttribute('href'), '#node-star');
  assert.equal(byClass(nodeButton(root, 't0s1'), 'node__art')[0].children[0].getAttribute('href'), '#node-upcoming');
});

test('path: the bottom sheet wears the colour of its topic and uses drawn icons', async () => {
  await setup({ solves: [solve(1)] });
  const { root } = mountPath();
  nodeButton(root, 't1s0').click(); // Hashing = topic 2 = purple
  const purple = sheetLayer().find((e) => e.classList.contains('sheet'));
  assert.ok(purple.classList.contains('sheet--purple'));
  sheetLayer().find((e) => e.classList.contains('sheet__close')).click();
  nodeButton(root, 't0s0').click(); // Arrays = topic 1 = green
  const green = sheetLayer().find((e) => e.classList.contains('sheet'));
  assert.ok(green.classList.contains('sheet--green'));
  const box = byClass(sheetLayer(), 'prow__box')[0]; // problem 1 is solved
  assert.equal(byClass(box, 'icon--check').length, 1);
  assert.equal(byClass(byClass(sheetLayer(), 'sheet__note')[0], 'icon--check').length, 1); // Arrays is the current topic
});

test('path: the ring is split into one arc per 5 problems of that subsection', async () => {
  const sub2 = TOPICS[0].subsections[2].ids; // 15 problems -> 3 arcs
  await setup({ solves: sub2.slice(0, 7).map((id) => solve(id)) });
  const { root } = mountPath();
  const ring = byClass(nodeByKey(root, 't0s2'), 'ring')[0];
  assert.ok(ring.classList.contains('ring--segments'));
  assert.equal(byClass(ring, 'ring__track').length, 3);
  assert.equal(byClass(ring, 'ring__value').length, 2); // 5 solved = arc 1 full, 2 solved = part of arc 2
  // The node and its ring live in the same 96 px stage, so they share one centre.
  assert.equal(ring.parent.classList.contains('node__stage'), true);
  assert.equal(ring.parent.children.includes(nodeButton(root, 't0s2')), true);
});

// ---------- phase E: Open card on the section sheet ----------

const cardButtons = (scope) => byClass(scope, 'prow__card');
const rowItems = () => (sheetLayer() ? byClass(sheetLayer(), 'prow-item') : []);
const rowId = (item) => Number(/#(\d+)/.exec(byClass(item, 'prow__meta')[0].textContent)[1]);
// Taps the more button of the index-th row and returns that row again (the sheet redraws, so the old element is gone).
const openStrip = (index) => {
  byClass(rowItems()[index], 'prow__more')[0].click();
  return rowItems()[index];
};

// Runs a test body with a pretend location, so the button's address change can be read back.
async function withLocation(body) {
  const savedLocation = globalThis.location;
  globalThis.location = { hash: '#/path' };
  try { await body(); } finally {
    if (savedLocation === undefined) delete globalThis.location; else globalThis.location = savedLocation;
  }
}

test('path: Open card is in the strip of every row whose problem has a card, with its own label, and never as a Continue here', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.equal(rows().length, 6);
  assert.equal(cardButtons(sheetLayer()).length, 0); // closed strips are not in the page at all
  for (let i = 0; i < 6; i += 1) assert.equal(cardButtons(openStrip(i)).length, 1, `row ${i} has Open card in its strip`);
  const first = cardButtons(openStrip(0))[0];
  assert.equal(first.textContent.trim(), 'Open card');
  assert.equal(first.getAttribute('aria-label'), 'Open card for #1');
  assert.equal(first.tagName, 'button');
  assert.equal(byClass(first, 'icon--card').length, 1);
  assert.equal(byClass(sheetLayer(), 'prow__go').length, 0); // the Next up row has Open card only
  assert.equal(byClass(openStrip(1), 'prow__go').length, 1); // another row has both
  assert.equal(byClass(sheetLayer(), 'prow__go').length, 1);
});

test('path: a problem without a card gets no Open card button, and keeps its Continue here', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't4s1').click(); // Recursion: Subsequence Pattern Problems, which starts with #83 (no card)
  const count = rowItems().length;
  assert.ok(count > 1);
  const ids = rowItems().map(rowId);
  assert.ok(ids.some((id) => !hasCard(id)) && ids.some((id) => hasCard(id)), 'this section mixes problems with and without a card');
  for (let i = 0; i < count; i += 1) {
    const item = openStrip(i);
    assert.equal(cardButtons(item).length, hasCard(ids[i]) ? 1 : 0, `#${ids[i]}`);
    assert.equal(byClass(item, 'prow__go').length, 1, `#${ids[i]} keeps Continue here`);
  }
});

test('path: Open card goes to #/cards/<number> and changes nothing: no solve, no streak, no XP, no setting', async () => {
  await setup({ solves: [solve(1)] });
  await withLocation(async () => {
    const { root } = mountPath();
    nodeButton(root, 't0s0').click();
    const before = { ...actions.store.get() };
    const homeBefore = selectors.selectHome(before);
    cardButtons(openStrip(2))[0].click(); // #3
    assert.equal(location.hash, '#/cards/3');
    const after = actions.store.get();
    assert.equal(after.solves, before.solves);
    assert.equal(after.settings, before.settings);
    assert.equal(after.notes, before.notes);
    assert.deepEqual(selectors.selectHome(after), homeBefore); // streak, XP, freezes, daily goal, Next up: all of it
    assert.ok(homeBefore.xp.total > 0 && homeBefore.solvedCount === 1, 'the comparison is not vacuous');
    assert.deepEqual(fake.solves, [solve(1)]);
  });
});

test('path: tapping Open card never ticks the row (it is a separate button, not inside the checkbox)', async () => {
  await setup();
  await withLocation(async () => {
    const { root } = mountPath();
    nodeButton(root, 't0s0').click();
    const item = openStrip(1);
    const checkbox = byClass(item, 'prow')[0];
    assert.equal(cardButtons(checkbox).length, 0, 'no button inside the checkbox button');
    assert.equal(byClass(checkbox, 'prow__more').length, 0, 'the more button is beside the checkbox button, not inside it');
    cardButtons(item)[0].click();
    await settle();
    assert.equal(checkbox.getAttribute('aria-checked'), 'false');
    assert.equal(actions.store.get().solves.length, 0);
  });
});

// ---------- the "more" button and the action strip ----------

const moreButtons = (scope) => byClass(scope, 'prow__more');
const stripsIn = (scope) => byClass(scope, 'prow__actions');
const itemCount = (scope) => byClass(scope, 'prow-item').length;
const stripLabels = (item) => stripsIn(item).flatMap((strip) => strip.findAll((e) => e.tagName === 'button')).map((b) => b.getAttribute('aria-label'));

test('path more button: one per row that has an action, as the SIBLING of the checkbox row, 44px or wider, never inside it', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const items = rowItems();
  assert.equal(items.length, 6);
  for (const item of items) {
    assert.equal(item.children.length, 1, 'closed: the item holds only the row line');
    const line = item.children[0];
    assert.ok(line.classList.contains('prow-line'));
    assert.equal(line.children.length, 2);
    assert.ok(line.children[0].classList.contains('prow') && line.children[0].getAttribute('role') === 'checkbox');
    const more = line.children[1];
    assert.ok(more.classList.contains('prow__more'));
    assert.equal(more.tagName, 'button');
    assert.equal(more.getAttribute('type'), 'button');
    assert.equal(more.getAttribute('aria-expanded'), 'false');
    assert.equal(moreButtons(line.children[0]).length, 0);
    assert.equal(byClass(more, 'icon--more-actions').length, 1);
  }
  assert.equal(moreButtons(items[0])[0].getAttribute('aria-label'), 'More for #1');
  assert.ok(rows().every((r) => r.classList.contains('has-more')));
  assert.equal(byClass(sheetLayer(), 'prow__side').length, 0, 'the stacked side column is gone');
});

test('path more button: the Next up row has none when its problem has no card; every other row still has one', async () => {
  await setup();
  await actions.continueFrom(83); // #83 has no card (see the section test above)
  const { root } = mountPath();
  nodeButton(root, 't4s1').click();
  const items = rowItems();
  assert.equal(rowId(items[0]), 83);
  assert.ok(!hasCard(83));
  assert.ok(hasText(items[0], 'Next up'));
  assert.equal(moreButtons(items[0]).length, 0, 'no action, so no more button');
  assert.ok(!rows()[0].classList.contains('has-more'));
  for (const item of items.slice(1)) assert.equal(moreButtons(item).length, 1, `#${rowId(item)}`);
});

test('path more button: Next up with a card has the button, and its strip holds Open card only (no Continue here)', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.ok(hasText(rows()[0], 'Next up'));
  assert.deepEqual(stripLabels(openStrip(0)), ['Open card for #1']);
});

test('path strip: it is in the page ONLY while open, and closes with the same button', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.equal(cardButtons(sheetLayer()).length + byClass(sheetLayer(), 'prow__go').length, 0);
  const item = openStrip(1);
  assert.equal(stripsIn(sheetLayer()).length, 1);
  assert.equal(stripsIn(item).length, 1, 'directly under that row');
  assert.ok(item.children[1].classList.contains('prow__actions'));
  assert.deepEqual(stripLabels(item), ['Open card for #2', 'Continue here from #2']);
  assert.deepEqual(byClass(item.children[1], 'prow__card')[0].textContent.trim(), 'Open card');
  assert.deepEqual(byClass(item.children[1], 'prow__go')[0].textContent.trim(), 'Continue here');
  assert.equal(byClass(item.children[1], 'icon--arrow-right').length, 1);
  assert.equal(byClass(item.children[1], 'icon--card').length, 1);
  byClass(item, 'prow__more')[0].click(); // the same button again
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.equal(itemCount(sheetLayer()), 6);
});

test('path strip: one strip open at a time, aria-expanded follows, and the more button keeps the focus', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const expanded = () => moreButtons(sheetLayer()).map((b) => b.getAttribute('aria-expanded'));
  assert.deepEqual(expanded(), ['false', 'false', 'false', 'false', 'false', 'false']);
  openStrip(2);
  assert.deepEqual(expanded(), ['false', 'false', 'true', 'false', 'false', 'false']);
  assert.ok(moreButtons(sheetLayer())[2].classList.contains('is-open'));
  assert.equal(document.activeElement, moreButtons(sheetLayer())[2], 'focus is back on the (new) more button');
  openStrip(4); // opening another row closes the first
  assert.deepEqual(expanded(), ['false', 'false', 'false', 'false', 'true', 'false']);
  assert.equal(stripsIn(sheetLayer()).length, 1);
  assert.equal(rowId(rowItems()[4]), 5);
  assert.equal(stripsIn(rowItems()[4]).length, 1);
  assert.equal(document.activeElement, moreButtons(sheetLayer())[4]);
  assert.ok(!moreButtons(sheetLayer())[2].classList.contains('is-open'));
  openStrip(4); // and closes again
  assert.deepEqual(expanded(), ['false', 'false', 'false', 'false', 'false', 'false']);
  assert.equal(document.activeElement, moreButtons(sheetLayer())[4]);
});

test('path strip: a freshly opened strip is scrolled into view (nearest)', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  const calls = [];
  const proto = document.createElement('div').constructor.prototype;
  const saved = proto.scrollIntoView;
  proto.scrollIntoView = function scrollIntoView(options) { calls.push({ el: this, options }); };
  try {
    openStrip(3);
    assert.equal(calls.length, 1);
    assert.ok(calls[0].el.classList.contains('prow__actions'));
    assert.deepEqual(calls[0].options, { block: 'nearest' });
    openStrip(3); // closing scrolls nothing
    assert.equal(calls.length, 1);
  } finally {
    if (saved) proto.scrollIntoView = saved; else delete proto.scrollIntoView;
  }
});

test('path strip: tapping the row still ticks the problem, and closes an open strip', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  openStrip(1);
  rows()[2].click(); // tick #3 while the strip of #2 is open
  await settle();
  assert.ok(actions.store.get().solves.some((s) => s.problemId === 3));
  assert.equal(rows()[2].getAttribute('aria-checked'), 'true');
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.equal(moreButtons(sheetLayer()).length, 6);
});

test('path strip: unchecking still asks first (Keep it / Uncheck), and the strip stays out of the way', async () => {
  await setup({ solves: [solve(1)] });
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  openStrip(0);
  assert.equal(stripsIn(sheetLayer()).length, 1);
  rows()[0].click(); // #1 is solved: ask first
  await settle();
  assert.ok(hasText(sheetLayer(), 'Uncheck #1'));
  assert.equal(actions.store.get().solves.length, 1, 'nothing is unchecked yet');
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.ok(rows()[0].classList.contains('is-confirming'));
  buttonWithText(sheetLayer(), 'Keep it').click();
  assert.equal(actions.store.get().solves.length, 1);
  rows()[0].click();
  await settle();
  buttonWithText(sheetLayer(), 'Uncheck').click();
  await settle();
  assert.equal(actions.store.get().solves.length, 0);
});

test('path strip: Continue here from the strip works as before (moves Next up, closes the sheet, toast)', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  byClass(openStrip(3), 'prow__go')[0].click(); // #4
  await settle();
  assert.equal(next().problem.id, 4);
  assert.equal(sheetLayer(), null);
  assert.ok(hasText(dom.body, 'Next up: Arrays · #4'));
});

test('path strip: Open card from the strip goes to the card and writes nothing; the footer works as before', async () => {
  await setup({ solves: [solve(1)] });
  await withLocation(async () => {
    const { root } = mountPath();
    nodeButton(root, 't0s0').click();
    const before = { ...actions.store.get() };
    const homeBefore = selectors.selectHome(before);
    const writes = JSON.stringify(fake.solves);
    byClass(openStrip(4), 'prow__card')[0].click();
    assert.equal(location.hash, '#/cards/5');
    await settle();
    const after = actions.store.get();
    assert.equal(after.solves, before.solves);
    assert.equal(after.settings, before.settings);
    assert.deepEqual(selectors.selectHome(after), homeBefore);
    assert.equal(JSON.stringify(fake.solves), writes);
    assert.ok(sheetLayer(), 'the sheet itself stays until the router moves on');
    // The node footer is untouched by the strip: Next up is #2 here, so it shows the note, not a button.
    assert.ok(hasText(sheetLayer(), 'Your Next up is here'));
  });
});

test('path strip: the strip closes when the sheet closes (X, Escape) and is not there when any node opens', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  openStrip(2);
  assert.equal(stripsIn(sheetLayer()).length, 1);
  sheetLayer().find((e) => e.classList.contains('sheet__close')).click();
  assert.equal(sheetLayer(), null);
  nodeButton(root, 't0s0').click(); // same node again
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.deepEqual(moreButtons(sheetLayer()).map((b) => b.getAttribute('aria-expanded')), Array(6).fill('false'));
  openStrip(1);
  dom.pressKey('Escape');
  assert.equal(sheetLayer(), null);
  nodeButton(root, 't0s1').click(); // another node
  assert.equal(stripsIn(sheetLayer()).length, 0);
  assert.ok(moreButtons(sheetLayer()).every((b) => b.getAttribute('aria-expanded') === 'false'));
});

test('path strip: an unrelated redraw of the sheet (another problem ticked elsewhere) keeps the open strip', async () => {
  await setup();
  const { root } = mountPath();
  nodeButton(root, 't0s0').click();
  openStrip(2); // #3
  await actions.markSolved(7); // some other change in the store redraws the sheet
  await settle();
  assert.equal(stripsIn(sheetLayer()).length, 1, 'an unrelated redraw keeps the open strip');
  assert.equal(moreButtons(sheetLayer())[2].getAttribute('aria-expanded'), 'true');
});

test('path rows: a problem title is shown as text, never as HTML', async () => {
  await setup();
  const problem = getProblem(2);
  const original = problem.title;
  problem.title = '<b>x</b> & <img src=x onerror=alert(1)>';
  try {
    const { root } = mountPath();
    nodeButton(root, 't0s0').click();
    const title = byClass(rowItems()[1], 'prow__title')[0];
    assert.equal(title.children.length, 1);
    assert.equal(title.children[0].nodeType, 3, 'one text node, no elements');
    assert.equal(title.textContent, '<b>x</b> & <img src=x onerror=alert(1)>');
    assert.equal(sheetLayer().findAll((e) => e.tagName === 'b' || e.tagName === 'img').length, 0);
  } finally {
    problem.title = original;
  }
});

test('path sheet styles: one .prow-item rule (a column), a 48px more button, a 44px strip, no side column left', () => {
  const main = readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  const cards = readFileSync(new URL('../src/styles/cards.css', import.meta.url), 'utf8');
  const rule = (css, selector) => {
    const found = [...css.matchAll(new RegExp(`(?:^|\\n)${selector.replace(/[.\\]/g, '\\$&')} \\{([^}]*)\\}`, 'g'))];
    assert.equal(found.length, 1, `exactly one ${selector} rule`);
    return found[0][1];
  };
  const item = rule(main, '.prow-item');
  assert.match(item, /display: flex/);
  assert.match(item, /flex-direction: column/);
  assert.match(item, /align-items: stretch/);
  assert.match(item, /gap: 0/);
  const line = rule(main, '.prow-line');
  assert.match(line, /position: relative/);
  assert.match(line, /display: flex/);
  assert.match(line, /width: 100%/);
  const more = rule(main, '.prow__more');
  assert.match(more, /position: absolute/);
  assert.match(more, /right: 0; top: 0; bottom: 0; width: 48px/);
  assert.match(more, /background: transparent/);
  assert.match(more, /border: 0/);
  assert.match(more, /color: var\(--muted\)/);
  assert.match(more, /place-items: center/);
  assert.match(main, /\.prow__more\.is-open \.icon--more-actions rect \{ fill: currentColor; \}/);
  assert.match(main, /\.prow__more\.is-open \{ color: var\(--accent-ink\); \}/);
  assert.match(rule(main, '.prow.has-more'), /padding-right: 52px/);
  assert.match(main, /\.prow\.has-more \.xp-pop \{ right: 56px; \}/);
  const strip = rule(main, '.prow__actions');
  assert.match(strip, /display: flex/);
  assert.match(strip, /gap: var\(--space-sm\)/);
  const buttons = /\n\.prow__go, \.prow__card \{([^}]*)\}/.exec(main)[1];
  assert.match(buttons, /min-height: 44px/);
  assert.match(buttons, /flex: 1/);
  assert.match(buttons, /color: var\(--accent-ink\)/);
  assert.match(main, /\.prow__go:focus-visible, \.prow__card:focus-visible \{ outline: var\(--focus-ring\)/);
  assert.match(main, /\.prow__go:active, \.prow__card:active \{ transform: translateY/);
  for (const css of [main, cards]) assert.doesNotMatch(css, /prow__side/);
  assert.doesNotMatch(cards, /\.prow__(go|card)\b/, 'the strip buttons are styled in one place (main.css)');
});
