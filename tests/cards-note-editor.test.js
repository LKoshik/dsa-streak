// The note box (src/features/cards/note-editor.js) on the pretend page, with fake timers.
import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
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

test('note box: an existing note shows as text, and a tap opens it for editing with the text in it', () => {
  setup();
  const { editor } = make({ text: 'Use a map\nthen check' });
  assert.ok(hasText(editor.el, 'Use a map'));
  assert.equal(input(editor.el), undefined);
  byClass(editor.el, 'cards-note__view')[0].click();
  assert.equal(input(editor.el).value, 'Use a map\nthen check');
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

test('note box: Done saves at once and goes back to the note view; an emptied note goes back to the Add bar', async () => {
  setup();
  const { editor, calls } = make({ text: 'old' });
  byClass(editor.el, 'cards-note__view')[0].click();
  type(editor.el, 'new text');
  byClass(editor.el, 'cards-note__done')[0].click();
  await settle();
  assert.deepEqual(calls, [['c:21', 'new text']]);
  assert.equal(input(editor.el), undefined);
  assert.ok(hasText(editor.el, 'new text'));

  byClass(editor.el, 'cards-note__view')[0].click();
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
  assert.ok(hasText(editor.el, '<b>bold</b>'));
});
