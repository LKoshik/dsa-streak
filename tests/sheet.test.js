// The bottom sheet helper, against the pretend page.
import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeDom, hasText, byClass } from './helpers/fake-dom.js';
import { h } from '../src/ui/dom.js';
import { openSheet } from '../src/ui/sheet.js';

let dom;
let saved = null;
function setup() {
  mock.timers.enable({ apis: ['setTimeout'] });
  dom = installFakeDom();
}
afterEach(() => {
  mock.timers.reset();
  dom?.restore();
  if (saved) {
    for (const key of ['history', 'window']) {
      if (saved[key] === undefined) delete globalThis[key];
      else globalThis[key] = saved[key];
    }
    saved = null;
  }
});

// A pretend browser history. Like the real one, back() only arrives later: arrive() delivers it.
function installHistory(url = '#/home') {
  saved = { history: globalThis.history, window: globalThis.window };
  const entries = [{ state: null, url }];
  const listeners = [];
  let index = 0;
  let waiting = 0;
  let asked = 0;
  const pop = () => { for (const fn of listeners) fn({ type: 'popstate', state: entries[index].state }); };
  const push = (state, next) => { entries.splice(index + 1); entries.push({ state, url: next ?? entries[index].url }); index += 1; };
  globalThis.history = {
    get state() { return entries[index].state; },
    pushState(state, title, next) { push(state, next); },
    back() { asked += 1; waiting += 1; },
  };
  globalThis.window = { addEventListener: (type, fn) => { if (type === 'popstate') listeners.push(fn); } };
  const arrive = () => {
    while (waiting > 0) {
      waiting -= 1;
      assert.ok(index > 0, 'went back past the first entry');
      index -= 1;
      pop();
    }
  };
  return {
    arrive,
    userBack() { assert.ok(index > 0, 'nothing to go back to'); index -= 1; pop(); arrive(); },
    navigate(next) { push(null, next); pop(); },          // like setting location.hash
    urls: () => entries.map((e) => e.url),
    at: () => index,
    url: () => entries[index].url,
    asked: () => asked,
  };
}

test('sheet: opens with title, body and footer, and marks the page', () => {
  setup();
  const sheet = openSheet({ label: 'TOPIC 1', title: 'Fundamentals', subtitle: '2 of 6 solved', progress: 0.5,
    body: h('p', null, 'hello body'), footer: h('button', { type: 'button' }, 'Go') });
  assert.equal(sheet.isOpen(), true);
  assert.ok(dom.body.children.includes(sheet.el));
  assert.ok(hasText(sheet.el, 'Fundamentals'));
  assert.ok(hasText(sheet.el, 'TOPIC 1'));
  assert.ok(hasText(sheet.el, '2 of 6 solved'));
  assert.ok(hasText(sheet.el, 'hello body'));
  assert.ok(hasText(sheet.el, 'Go'));
  assert.ok(dom.body.classList.contains('has-sheet'));
  const dialog = sheet.el.find((e) => e.getAttribute('role') === 'dialog');
  assert.equal(dialog.getAttribute('aria-modal'), 'true');
  assert.equal(byClass(sheet.el, 'sheet__bar-fill')[0].style.width, '50%');
  assert.equal(document.activeElement.getAttribute('aria-label'), 'Close');
});

test('sheet: update changes parts, hides the footer and the bar when asked', () => {
  setup();
  const sheet = openSheet({ title: 'A', body: h('p', null, 'one'), footer: h('p', null, 'foot'), progress: 0.2 });
  sheet.update({ title: 'B', body: h('p', null, 'two'), footer: null, progress: null });
  assert.ok(hasText(sheet.el, 'B') && hasText(sheet.el, 'two'));
  assert.ok(!hasText(sheet.el, 'one'));
  assert.ok(byClass(sheet.el, 'sheet__footer')[0].classList.contains('is-hidden'));
  assert.ok(byClass(sheet.el, 'sheet__bar')[0].classList.contains('is-hidden'));
  sheet.update({ footer: h('p', null, 'again'), progress: 2 });
  assert.ok(!byClass(sheet.el, 'sheet__footer')[0].classList.contains('is-hidden'));
  assert.equal(byClass(sheet.el, 'sheet__bar-fill')[0].style.width, '100%');
});

test('sheet: the body keeps its scroll position when updated', () => {
  setup();
  const sheet = openSheet({ title: 'A', body: h('p', null, 'x') });
  const body = byClass(sheet.el, 'sheet__body')[0];
  body.scrollTop = 120;
  sheet.update({ body: h('p', null, 'y') });
  assert.equal(body.scrollTop, 120);
});

test('sheet: the X button closes it once, calls onClose once and removes it after the animation', () => {
  setup();
  let closed = 0;
  const sheet = openSheet({ title: 'A', onClose: () => { closed += 1; } });
  byClass(sheet.el, 'sheet__close')[0].click();
  sheet.close(); // second close does nothing
  assert.equal(sheet.isOpen(), false);
  assert.equal(closed, 1);
  assert.ok(sheet.el.classList.contains('is-leaving'));
  assert.ok(!dom.body.classList.contains('has-sheet'));
  assert.ok(dom.body.children.includes(sheet.el));
  mock.timers.tick(300);
  assert.ok(!dom.body.children.includes(sheet.el));
});

test('sheet: a tap on the dark background closes it, a tap inside does not', () => {
  setup();
  const sheet = openSheet({ title: 'A', body: h('p', null, 'x') });
  byClass(sheet.el, 'sheet')[0].fire('click');
  assert.equal(sheet.isOpen(), true);
  byClass(sheet.el, 'sheet-backdrop')[0].click();
  assert.equal(sheet.isOpen(), false);
});

test('sheet: Escape closes it, other keys do not, and the listener is removed', () => {
  setup();
  const sheet = openSheet({ title: 'A' });
  dom.pressKey('Enter');
  assert.equal(sheet.isOpen(), true);
  dom.pressKey('Escape');
  assert.equal(sheet.isOpen(), false);
  const second = openSheet({ title: 'B' });
  second.close();
  dom.pressKey('Escape'); // nothing is listening any more, no error
});

test('sheet: swiping down far enough closes it, a short swipe springs back', () => {
  setup();
  const sheet = openSheet({ title: 'A' });
  const grab = byClass(sheet.el, 'sheet__grab')[0];
  const panel = byClass(sheet.el, 'sheet')[0];
  grab.fire('pointerdown', { clientY: 100, pointerId: 1 });
  grab.fire('pointermove', { clientY: 130, pointerId: 1 });
  assert.equal(panel.style.transform, 'translateY(30px)');
  grab.fire('pointerup', { pointerId: 1 });
  assert.equal(sheet.isOpen(), true);
  assert.equal(panel.style.transform, '');
  grab.fire('pointerdown', { clientY: 100, pointerId: 1 });
  grab.fire('pointermove', { clientY: 260, pointerId: 1 });
  grab.fire('pointerup', { pointerId: 1 });
  assert.equal(sheet.isOpen(), false);
});

test('sheet: only one sheet is open at a time', () => {
  setup();
  const first = openSheet({ title: 'A' });
  const second = openSheet({ title: 'B' });
  assert.equal(first.isOpen(), false);
  assert.equal(second.isOpen(), true);
  assert.ok(dom.body.classList.contains('has-sheet'));
});

// ---------- pinned slot ----------

test('sheet: pinned shows between the header and the body, and stays out of the scrolling body', () => {
  setup();
  const sheet = openSheet({ title: 'A', pinned: h('p', null, 'pinned question'), body: h('p', null, 'scrolling body'), footer: h('p', null, 'foot') });
  const pinned = byClass(sheet.el, 'sheet__pinned')[0];
  const body = byClass(sheet.el, 'sheet__body')[0];
  assert.ok(pinned, 'the pinned slot exists');
  assert.ok(hasText(pinned, 'pinned question'));
  assert.ok(!hasText(body, 'pinned question'), 'pinned content is not inside the scrolling body');
  const panel = pinned.parent;
  const order = panel.children.map((c) => c.attrs.class.split(' ')[0]);
  assert.ok(order.indexOf('sheet__grab') < order.indexOf('sheet__pinned'));
  assert.ok(order.indexOf('sheet__pinned') < order.indexOf('sheet__body'));
  assert.ok(order.indexOf('sheet__body') < order.indexOf('sheet__footer'));
});

test('sheet: pinned takes a list of elements', () => {
  setup();
  const sheet = openSheet({ title: 'A', pinned: [h('p', null, 'one'), h('p', null, 'two')] });
  const pinned = byClass(sheet.el, 'sheet__pinned')[0];
  assert.equal(pinned.children.length, 2);
});

test('sheet: update({ pinned }) changes, adds and removes the pinned slot, and the body keeps its scroll position', () => {
  setup();
  const sheet = openSheet({ title: 'A', pinned: h('p', null, 'first'), body: h('p', null, 'x') });
  const body = byClass(sheet.el, 'sheet__body')[0];
  body.scrollTop = 80;
  sheet.update({ pinned: h('p', null, 'second') });
  assert.ok(hasText(sheet.el, 'second') && !hasText(sheet.el, 'first'));
  assert.equal(body.scrollTop, 80);
  sheet.update({ pinned: null });
  assert.equal(byClass(sheet.el, 'sheet__pinned').length, 0);
  assert.equal(byClass(sheet.el, 'sheet__body')[0], body, 'the same body element stays');
  sheet.update({ pinned: [h('p', null, 'back')] });
  assert.ok(hasText(byClass(sheet.el, 'sheet__pinned')[0], 'back'));
  sheet.update({ title: 'only the title changes' });
  assert.ok(hasText(byClass(sheet.el, 'sheet__pinned')[0], 'back'), 'an update without pinned leaves it alone');
});

test('sheet: callers that do not pass pinned get exactly the old layout', () => {
  setup();
  const sheet = openSheet({ title: 'A', body: h('p', null, 'body'), footer: h('p', null, 'foot') });
  assert.equal(byClass(sheet.el, 'sheet__pinned').length, 0, 'no pinned element in the page');
  const body = byClass(sheet.el, 'sheet__body')[0];
  const panel = body.parent;
  assert.deepEqual(panel.children.map((c) => c.attrs.class.split(' ')[0]), ['sheet__grab', 'sheet__body', 'sheet__footer']);
  body.scrollTop = 40;
  sheet.update({ body: h('p', null, 'new body') });
  assert.equal(body.scrollTop, 40);
  sheet.update({ pinned: undefined });
  assert.equal(byClass(sheet.el, 'sheet__pinned').length, 0);
  assert.deepEqual(panel.children.map((c) => c.attrs.class.split(' ')[0]), ['sheet__grab', 'sheet__body', 'sheet__footer']);
});

test('sheet: empty entries in a pinned list are skipped', () => {
  setup();
  const sheet = openSheet({ title: 'A', pinned: [h('p', null, 'one'), null, false, undefined, h('p', null, 'two')] });
  assert.equal(byClass(sheet.el, 'sheet__pinned')[0].children.length, 2);
  sheet.update({ pinned: [null, false] });
  assert.equal(byClass(sheet.el, 'sheet__pinned').length, 0, 'a list of only empty entries hides the slot');
});

// ---------- Back closes the sheet ----------

test('sheet back: opening adds one history entry with the same address', () => {
  setup();
  const hist = installHistory('#/path');
  const sheet = openSheet({ title: 'A' });
  assert.deepEqual(hist.urls(), ['#/path', '#/path']);
  assert.equal(hist.at(), 1);
  sheet.close();
});

test('sheet back: Back closes the sheet, calls onClose once and goes back no further', () => {
  setup();
  const hist = installHistory();
  let closed = 0;
  const sheet = openSheet({ title: 'A', onClose: () => { closed += 1; } });
  hist.userBack();
  assert.equal(sheet.isOpen(), false);
  assert.equal(closed, 1);
  assert.equal(hist.at(), 0);
  assert.equal(hist.asked(), 0, 'the sheet did not ask for a second step back');
});

const otherWaysToClose = {
  'the X button': (sheet) => byClass(sheet.el, 'sheet__close')[0].click(),
  'the dark background': (sheet) => byClass(sheet.el, 'sheet-backdrop')[0].click(),
  Escape: () => dom.pressKey('Escape'),
  'a swipe down': (sheet) => {
    const grab = byClass(sheet.el, 'sheet__grab')[0];
    grab.fire('pointerdown', { clientY: 100, pointerId: 1 });
    grab.fire('pointermove', { clientY: 260, pointerId: 1 });
    grab.fire('pointerup', { pointerId: 1 });
  },
  'close() from the screen': (sheet) => sheet.close(),
};
for (const [name, closeIt] of Object.entries(otherWaysToClose)) {
  test(`sheet back: closing with ${name} removes its history entry`, () => {
    setup();
    const hist = installHistory();
    const sheet = openSheet({ title: 'A' });
    closeIt(sheet);
    assert.equal(sheet.isOpen(), false);
    hist.arrive();
    assert.equal(hist.at(), 0);
    assert.equal(hist.asked(), 1);
    const next = openSheet({ title: 'B' });
    assert.equal(next.isOpen(), true);
    hist.userBack();
    assert.equal(next.isOpen(), false);
    assert.equal(hist.at(), 0);
  });
}

test('sheet back: a sheet that replaces another takes over its entry', () => {
  setup();
  const hist = installHistory();
  openSheet({ title: 'A' });
  const second = openSheet({ title: 'B' });
  assert.equal(hist.urls().length, 2, 'still one entry for the sheet');
  assert.equal(hist.asked(), 0);
  assert.equal(second.isOpen(), true);
  hist.userBack();
  assert.equal(second.isOpen(), false);
  assert.equal(hist.at(), 0);
});

test('sheet back: a sheet opened before our own step back arrived still gets one entry and stays open', () => {
  setup();
  const hist = installHistory();
  openSheet({ title: 'A' }).close();
  const second = openSheet({ title: 'B' });
  hist.arrive();
  assert.equal(second.isOpen(), true);
  assert.equal(hist.at(), 1);
  hist.userBack();
  assert.equal(second.isOpen(), false);
  assert.equal(hist.at(), 0);
});

test('sheet back: opened and closed again before our own step back arrived goes back only once', () => {
  setup();
  const hist = installHistory();
  openSheet({ title: 'A' }).close();
  openSheet({ title: 'B' }).close();
  hist.arrive();
  assert.equal(hist.asked(), 1);
  assert.equal(hist.at(), 0);
});

test('sheet back: moving to another address from inside a sheet closes it, and its old entry is stepped over later', () => {
  setup();
  const hist = installHistory('#/path');
  const sheet = openSheet({ title: 'A' });
  hist.navigate('#/cards');
  assert.equal(sheet.isOpen(), false);
  assert.equal(hist.asked(), 0, 'closing must not undo the move');
  assert.equal(hist.url(), '#/cards');
  hist.userBack();                      // lands on the old sheet entry, which is skipped at once
  assert.equal(hist.at(), 0);
  assert.equal(hist.url(), '#/path');
});
