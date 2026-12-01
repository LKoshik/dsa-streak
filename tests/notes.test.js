// Notes rules: key shapes and the size limit. Pure code, so no storage is needed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_NOTE_CHARS, noteKey, parseNoteKey, isValidNoteKey } from '../src/core/notes.js';
import { PROBLEMS } from '../src/core/problems.data.js';

test('MAX_NOTE_CHARS is 10000', () => {
  assert.equal(MAX_NOTE_CHARS, 10000);
});

test('noteKey joins the kind and the id', () => {
  assert.equal(noteKey('c', 21), 'c:21');
  assert.equal(noteKey('t', 'T4'), 't:T4');
});

test('noteKey does not check anything: a made-up kind gives a key that isValidNoteKey refuses', () => {
  assert.equal(noteKey('x', 1), 'x:1');
  assert.equal(isValidNoteKey(noteKey('x', 1)), false);
  assert.equal(isValidNoteKey(noteKey('c', 'abc')), false);
});

test('parseNoteKey: a card key gives a number id, a pattern key gives a text id', () => {
  assert.deepEqual(parseNoteKey('c:21'), { kind: 'c', id: 21 });
  assert.deepEqual(parseNoteKey('c:1'), { kind: 'c', id: 1 });
  assert.deepEqual(parseNoteKey('t:T4'), { kind: 't', id: 'T4' });
  assert.deepEqual(parseNoteKey('t:T12'), { kind: 't', id: 'T12' });
});

test('parseNoteKey: anything not written exactly like a key gives null', () => {
  const bad = [
    '', 'c', 'c:', ':21', 'c:0', 'c:021', 'c:+21', 'c:-21', 'c:21.0', 'c:2e1', 'c:0x15', 'c:21 ', ' c:21', 'c: 21', 'C:21', 'c:21:1', 'c:abc',
    'c:99999999999999999999',
    't:', 't:4', 't:T', 't:t4', 't:T04', 't:T-1', 't:T4x', 't:T 4', 'T4', 't:T4 ', 'T:T4', 'x:1', 'c-21', 'c21',
    'c:21\n', 'c:\u0662\u0661', // new line, Arabic-Indic digits
    null, undefined, 21, 4.5, true, {}, [], ['c:21'], { key: 'c:21' },
  ];
  for (const key of bad) assert.equal(parseNoteKey(key), null, `expected null for ${JSON.stringify(key)}`);
});

test('parseNoteKey: T0 counts as T plus a number, T00 does not', () => {
  assert.deepEqual(parseNoteKey('t:T0'), { kind: 't', id: 'T0' });
  assert.equal(parseNoteKey('t:T00'), null);
});

test('noteKey and parseNoteKey undo each other', () => {
  for (const key of ['c:1', 'c:21', 'c:405', 't:T1', 't:T4', 't:T25']) {
    const { kind, id } = parseNoteKey(key);
    assert.equal(noteKey(kind, id), key);
  }
});

test('each note has ONE way to be written (no hidden second note on the same card)', () => {
  assert.equal(isValidNoteKey('c:21'), true);
  for (const twin of ['c:021', 'c:0021', 'c:+21', 'c:21.0', 'c:2.1e1']) assert.equal(isValidNoteKey(twin), false, twin);
  assert.equal(isValidNoteKey('t:T4'), true);
  for (const twin of ['t:T04', 't:t4', 't:T+4', 'T4']) assert.equal(isValidNoteKey(twin), false, twin);
});

test('isValidNoteKey: every problem number on the sheet is a valid card key, and the numbers just outside are not', () => {
  for (const { id } of PROBLEMS) assert.equal(isValidNoteKey(`c:${id}`), true, `c:${id}`);
  const biggest = Math.max(...PROBLEMS.map((p) => p.id));
  assert.equal(isValidNoteKey(`c:${biggest + 1}`), false);
  assert.equal(isValidNoteKey('c:0'), false);
  assert.equal(isValidNoteKey('c:99999999999999999999'), false);
});

test('isValidNoteKey: any T plus a number is a valid pattern key (patterns are not looked up in the deck)', () => {
  for (const id of ['T1', 'T7', 'T10', 'T25', 'T999', 'T0']) assert.equal(isValidNoteKey(`t:${id}`), true, id);
  for (const id of ['T', 'T-1', 'TX', 'U4', '4', '']) assert.equal(isValidNoteKey(`t:${id}`), false, id);
});

test('isValidNoteKey: values that are not text are refused', () => {
  for (const bad of [null, undefined, 21, {}, [], true, Symbol.iterator.description]) {
    assert.equal(isValidNoteKey(bad), false);
  }
});

test('isValidNoteKey: a custom list of problem numbers is respected (tests only); pattern keys ignore it', () => {
  const only = new Set([5, 6]);
  assert.equal(isValidNoteKey('c:5', only), true);
  assert.equal(isValidNoteKey('c:21', only), false);
  assert.equal(isValidNoteKey('t:T4', only), true);
});
