// The note box (src/features/cards/note-editor.js) on the pretend page, with fake timers.
import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installFakeDom, hasText, byClass } from './helpers/fake-dom.js';
import { createNoteEditor, SAVE_DELAY_MS } from '../src/features/cards/note-editor.js';
import { MAX_NOTE_CHARS } from '../src/core/notes.js';

let dom;
let saved;
let docListeners;
let winListeners;

function setup() {
  mock.timers.enable({ apis: ['setTimeout'] });
  dom = installFakeDom();
  saved = { window: globalThis.window };
  docListeners = new Map();
  winListeners = new Map();
  const realAdd = document.addEventListener;
  const realRemove = document.removeEventListener;
  document.addEventListener = (type, fn) => { docListeners.set(type, fn); realAdd(type, fn); };
  document.removeEventListener = (type, fn) => { docListeners.delete(type); realRemove(type, fn); };
  document.hidden = false;
  globalThis.window = {
    addEventListener: (type, fn) => winListeners.set(type, fn),
    removeEventListener: (type) => winListeners.delete(type),
  };
}

afterEach(() => {
  mock.timers.reset();
  mock.restoreAll();
  if (dom) dom.restore();
  if (saved && saved.window === undefined) delete globalThis.window;
  else if (saved) globalThis.window = saved.window;
  dom = null;
});

const settle = () => new Promise((resolve) => setImmediate(resolve));
const input = (el) => byClass(el, 'cards-note__input')[0];
const type = (el, value) => { const box = input(el); box.value = value; box.fire('input'); };
const status = (el) => (byClass(el, 'cards-note__status')[0] || { textContent: '' }).textContent;
const toggle = (el) => byClass(el, 'cards-note__toggle')[0];
const noteText = (el) => byClass(el, 'cards-note__body')[0];
const isOpen = (el) => byClass(el, 'cards-note__box')[0].classList.contains('is-open');
const openAndEdit = (el) => { toggle(el).click(); noteText(el).click(); };

function make({ text = '', save } = {}) {
  const calls = [];
  const saver = save || (async (key, value) => { calls.push([key, value]); return true; });
  const wrapped = async (key, value) => { if (save) calls.push([key, value]); return saver(key, value); };
  const editor = createNoteEditor({ key: 'c:21', text, save: wrapped });
  dom.body.append(editor.el);
  return { editor, calls };
}

test('note box: with no note it is a small "Add a note" bar, and a tap opens a focused text box', () => {
  setup();
  const { editor } = make();
  assert.ok(hasText(editor.el, 'Add a note'));
  assert.equal(input(editor.el), undefined);
  byClass(editor.el, 'cards-note__add')[0].click();
  assert.ok(input(editor.el));
  assert.equal(document.activeElement, input(editor.el));
  assert.equal(input(editor.el).getAttribute('maxlength'), String(MAX_NOTE_CHARS));
  assert.equal(editor.isEditing(), true);
});

test('note box: an existing note starts folded up: only the word "Note" and an arrow', () => {
  setup();
  const { editor } = make({ text: 'Use a map\nthen check' });
  assert.equal(isOpen(editor.el), false);
  assert.equal(editor.isExpanded(), false);
  const row = toggle(editor.el);
  assert.equal(row.tagName, 'button');
  assert.equal(row.getAttribute('type'), 'button', 'a real button, so Enter and Space work');
  assert.equal(row.textContent.trim(), 'Note', 'no note text in the row');
  assert.equal(row.getAttribute('aria-expanded'), 'false');
  const panel = byClass(editor.el, 'cards-note__panel')[0];
  assert.equal(row.getAttribute('aria-controls'), panel.getAttribute('id'));
  assert.ok(hasText(panel, 'Use a map'), 'the text lives in the part that is hidden while folded up');
  assert.deepEqual(editor.el.findAll((e) => e.tagName === 'svg').map((e) => e.getAttribute('data-icon')), ['chevron-down'], 'an arrow, no edit icon');
  assert.equal(editor.el.findAll((e) => e.tagName === 'button').length, 2, 'the row and the note text: no Edit button');
  assert.equal(input(editor.el), undefined);
});

test('note box: the row opens the note and closes it again, and never starts editing', () => {
  setup();
  const { editor } = make({ text: 'one\ntwo\nthree\nfour\nfive\nsix' });
  const row = toggle(editor.el);
  row.click();
  assert.equal(isOpen(editor.el), true);
  assert.equal(toggle(editor.el), row, 'the same elements stay, so the motion can run');
  assert.equal(row.getAttribute('aria-expanded'), 'true');
  assert.ok(hasText(noteText(editor.el), 'one\ntwo\nthree\nfour\nfive\nsix'), 'the whole note');
  assert.equal(input(editor.el), undefined);
  assert.equal(editor.isEditing(), false);
  row.click();
  assert.equal(isOpen(editor.el), false);
  assert.equal(row.getAttribute('aria-expanded'), 'false');
  assert.equal(editor.isEditing(), false);
});

test('note box: opening and closing never saves or changes anything', async () => {
  setup();
  const { editor, calls } = make({ text: 'untouched' });
  for (let i = 0; i < 5; i += 1) toggle(editor.el).click();
  mock.timers.tick(SAVE_DELAY_MS * 3);
  document.hidden = true;
  docListeners.get('visibilitychange')();
  winListeners.get('pagehide')();
  editor.destroy();
  await settle();
  assert.deepEqual(calls, []);
  assert.equal(editor.getText(), 'untouched');
});

test('note box: a tap on the open note text starts editing with the text in the box', () => {
  setup();
  const { editor } = make({ text: 'Use a map\nthen check' });
  openAndEdit(editor.el);
  assert.equal(editor.isEditing(), true);
  assert.equal(input(editor.el).value, 'Use a map\nthen check');
  assert.equal(document.activeElement, input(editor.el));
  assert.ok(byClass(editor.el, 'cards-note__done')[0]);
});

test('note box: after Done the note is shown open, also for a note that was just added', () => {
  setup();
  const { editor } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'brand new');
  byClass(editor.el, 'cards-note__done')[0].click();
  assert.equal(isOpen(editor.el), true);
  assert.equal(toggle(editor.el).getAttribute('aria-expanded'), 'true');
  assert.ok(hasText(noteText(editor.el), 'brand new'));
});

test('note box: every new box starts folded up, whatever the last one did', () => {
  setup();
  const first = make({ text: 'a' }).editor;
  toggle(first.el).click();
  first.destroy();
  const second = make({ text: 'b' }).editor;
  assert.equal(isOpen(second.el), false);
  assert.notEqual(toggle(second.el).getAttribute('aria-controls'), toggle(first.el).getAttribute('aria-controls'));
});

test('note box styles: folded up is hidden, the whole note shows, 44px targets, no motion with reduced motion', () => {
  const css = readFileSync(new URL('../src/styles/cards.css', import.meta.url), 'utf8');
  const rule = (selector) => new RegExp(`\\n${selector.replace(/\./g, '\\.')} \\{([^}]*)\\}`).exec(css)[1];
  assert.match(rule('.cards-note__panel'), /visibility: hidden/);
  assert.match(rule('.cards-note__panel'), /grid-template-rows: 0fr/);
  assert.doesNotMatch(rule('.cards-note__text'), /line-clamp/);
  assert.match(rule('.cards-note__toggle'), /min-height: 44px/);
  assert.match(rule('.cards-note__body'), /min-height: 44px/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.cards-note__toggle \.icon, \.cards-note__panel[^{]*\{ transition: none; \}/);
});

test('note box styles: "Note" stays on the left and the arrow sits at the far right, 16px from the row edge', () => {
  const css = readFileSync(new URL('../src/styles/cards.css', import.meta.url), 'utf8');
  const rule = /\n\.cards-note__toggle \{([^}]*)\}/.exec(css)[1];
  assert.match(rule, /display: flex/);
  assert.match(rule, /justify-content: space-between/);
  assert.match(rule, /width: 100%/);
  assert.match(rule, /padding: 0 var\(--space-lg\)/); // 16px: the arrow's right edge
  assert.match(rule, /min-height: 44px/);
  // The row is still one button holding the label first and the arrow last, so the whole row toggles.
  setup();
  const { editor } = make({ text: 'a note' });
  const button = toggle(editor.el);
  assert.equal(button.children.length, 2);
  assert.ok(button.children[0].classList.contains('cards-note__label'));
  assert.equal(button.children[1].getAttribute('data-icon'), 'chevron-down');
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');
});

test('note box: typing saves after a pause, not before, and says Saved', async () => {
  setup();
  const { editor, calls } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'hello');
  assert.equal(status(editor.el), 'Saving…');
  mock.timers.tick(SAVE_DELAY_MS - 100);
  await settle();
  assert.deepEqual(calls, []);
  mock.timers.tick(100);
  await settle();
  assert.deepEqual(calls, [['c:21', 'hello']]);
  assert.equal(status(editor.el), 'Saved');
});

test('note box: typing again restarts the wait, so only the last text is saved', async () => {
  setup();
  const { editor, calls } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'a');
  mock.timers.tick(SAVE_DELAY_MS - 100);
  type(editor.el, 'ab');
  mock.timers.tick(SAVE_DELAY_MS - 100);
  await settle();
  assert.deepEqual(calls, []);
  mock.timers.tick(100);
  await settle();
  assert.deepEqual(calls, [['c:21', 'ab']]);
});

test('note box: Done saves at once and goes back to the open note; an emptied note goes back to the Add bar', async () => {
  setup();
  const { editor, calls } = make({ text: 'old' });
  openAndEdit(editor.el);
  type(editor.el, 'new text');
  byClass(editor.el, 'cards-note__done')[0].click();
  await settle();
  assert.deepEqual(calls, [['c:21', 'new text']]);
  assert.equal(input(editor.el), undefined);
  assert.equal(isOpen(editor.el), true);
  assert.ok(hasText(noteText(editor.el), 'new text'));

  noteText(editor.el).click();
  type(editor.el, '   ');
  byClass(editor.el, 'cards-note__done')[0].click();
  await settle();
  assert.deepEqual(calls[1], ['c:21', '   '], 'blank text is sent as it is; the app deletes the note');
  assert.ok(hasText(editor.el, 'Add a note'));
});

test('note box: leaving the box (blur) saves at once', async () => {
  setup();
  const { editor, calls } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'quick');
  input(editor.el).fire('blur');
  await settle();
  assert.deepEqual(calls, [['c:21', 'quick']]);
});

test('note box: destroy saves what is still waiting and stops listening', async () => {
  setup();
  const { editor, calls } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'unsaved');
  assert.ok(docListeners.has('visibilitychange') && winListeners.has('pagehide'));
  editor.destroy();
  await settle();
  assert.deepEqual(calls, [['c:21', 'unsaved']]);
  assert.ok(!docListeners.has('visibilitychange') && !winListeners.has('pagehide'));
  mock.timers.tick(SAVE_DELAY_MS * 3);
  await settle();
  assert.equal(calls.length, 1, 'the waiting timer does not save a second time');
});

test('note box: when the phone hides the app the note is saved at once', async () => {
  setup();
  const { editor, calls } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'about to switch apps');
  docListeners.get('visibilitychange')();            // still visible: nothing happens
  await settle();
  assert.deepEqual(calls, []);
  document.hidden = true;
  docListeners.get('visibilitychange')();
  await settle();
  assert.deepEqual(calls, [['c:21', 'about to switch apps']]);

  type(editor.el, 'second');
  winListeners.get('pagehide')();
  await settle();
  assert.deepEqual(calls[1], ['c:21', 'second']);
});

test('note box: saves run one after the other, so the last text is the last one saved', async () => {
  setup();
  const order = [];
  const releases = [];
  const { editor } = make({
    save: (key, value) => new Promise((resolve) => { order.push(`start ${value}`); releases.push(() => { order.push(`end ${value}`); resolve(true); }); }),
  });
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'a');
  input(editor.el).fire('blur');
  await settle();
  type(editor.el, 'ab');
  input(editor.el).fire('blur');
  await settle();
  assert.deepEqual(order, ['start a'], 'the second save waits for the first');
  releases[0]();
  await settle();
  releases[1]();
  await settle();
  assert.deepEqual(order, ['start a', 'end a', 'start ab', 'end ab']);
  assert.equal(status(editor.el), 'Saved');
});

test('note box: a failed save keeps the text, says so, and Done tries again', async () => {
  setup();
  mock.method(console, 'error', () => {});
  let fail = true;
  const { editor, calls } = make({ save: async () => { if (fail) throw new Error('disk full'); return true; } });
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'precious');
  input(editor.el).fire('blur');
  await settle();
  assert.ok(status(editor.el).startsWith('Could not save'));
  assert.equal(input(editor.el).value, 'precious');
  fail = false;
  byClass(editor.el, 'cards-note__done')[0].click();
  await settle();
  assert.equal(calls.length, 2);
  assert.ok(hasText(editor.el, 'precious'));
});

test('note box: a refused save (false) says so; too long says too long', async () => {
  setup();
  const { editor } = make({ save: async () => false });
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'x');
  input(editor.el).fire('blur');
  await settle();
  assert.ok(status(editor.el).startsWith('Could not save'));
  type(editor.el, 'y'.repeat(MAX_NOTE_CHARS + 1));
  input(editor.el).fire('blur');
  await settle();
  assert.equal(status(editor.el), 'Too long to save.');
});

test('note box: a counter shows only near the limit', () => {
  setup();
  const { editor } = make();
  byClass(editor.el, 'cards-note__add')[0].click();
  type(editor.el, 'short');
  assert.equal(byClass(editor.el, 'cards-note__counter')[0].textContent, '');
  type(editor.el, 'z'.repeat(Math.floor(MAX_NOTE_CHARS * 0.9)));
  assert.ok(byClass(editor.el, 'cards-note__counter')[0].textContent.endsWith(`/ ${MAX_NOTE_CHARS}`));
});

test('note box: note text is shown as text, never as HTML', () => {
  setup();
  const { editor } = make({ text: '<b>bold</b> <img src=x onerror=alert(1)>' });
  const found = editor.el.findAll((e) => e.tagName === 'b' || e.tagName === 'img');
  assert.equal(found.length, 0);
  toggle(editor.el).click();
  assert.ok(hasText(noteText(editor.el), '<b>bold</b>'));
});
