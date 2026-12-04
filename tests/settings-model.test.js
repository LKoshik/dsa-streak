import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBackupDate, limitErrors, solvedWords, restoredMessage, GOAL_OPTIONS, THEME_OPTIONS } from '../src/features/settings/model.js';

test('formatBackupDate: never, or day month year in the phone\'s local day', () => {
  assert.equal(formatBackupDate(null), 'Never');
  assert.equal(formatBackupDate(undefined), 'Never');
  assert.equal(formatBackupDate(NaN), 'Never');
  assert.equal(formatBackupDate('x'), 'Never');
  assert.equal(formatBackupDate(new Date(2026, 5, 10, 12).getTime()), '10 Jun 2026');
  assert.equal(formatBackupDate(new Date(2026, 0, 1, 0, 5).getTime()), '1 Jan 2026');
  assert.equal(formatBackupDate(new Date(2026, 11, 31, 23, 55).getTime()), '31 Dec 2026');
});

test('limitErrors: short lists stay whole, long lists are cut with a count', () => {
  assert.deepEqual(limitErrors(['a', 'b']), { shown: ['a', 'b'], hidden: 0 });
  const many = Array.from({ length: 20 }, (_, i) => `e${i}`);
  const cut = limitErrors(many);
  assert.equal(cut.shown.length, 8);
  assert.equal(cut.hidden, 12);
  assert.deepEqual(limitErrors(many, 20), { shown: many, hidden: 0 });
  assert.deepEqual(limitErrors([]), { shown: [], hidden: 0 });
});

test('solvedWords and the option lists', () => {
  assert.equal(solvedWords(0), '0 solved problems');
  assert.equal(solvedWords(1), '1 solved problem');
  assert.equal(solvedWords(405), '405 solved problems');
  assert.deepEqual(GOAL_OPTIONS, [1, 2, 3]);
  assert.deepEqual(THEME_OPTIONS.map((o) => o.value), ['system', 'light', 'dark']);
});

test('restoredMessage: mentions notes, with singular and plural', () => {
  assert.equal(restoredMessage(120, 14), 'Restored 120 solves and 14 notes.');
  assert.equal(restoredMessage(1, 1), 'Restored 1 solve and 1 note.');
  assert.equal(restoredMessage(0, 2), 'Restored 0 solves and 2 notes.');
});

test('restoredMessage: a file with no notes keeps the older message', () => {
  assert.equal(restoredMessage(120, 0), 'Backup restored: 120 solved problems.');
  assert.equal(restoredMessage(1, 0), 'Backup restored: 1 solved problem.');
});
