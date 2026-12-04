// Backup tests: build, validate, restore, and the 14-day reminder rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBackup, validateBackup, parseBackup, backupToState, backupFileName, needsBackupReminder,
  BACKUP_APP, BACKUP_VERSION,
} from '../src/core/backup.js';
import { MAX_NOTE_CHARS } from '../src/core/notes.js';
import { TOPICS } from '../src/core/catalog.js';
import { addDays } from '../src/core/dates.js';

const NOW = new Date(2026, 5, 10, 9, 30).getTime();
const settings = () => ({
  goalHistory: [{ from: '0000-01-01', goal: 1 }, { from: '2026-05-01', goal: 3 }],
  theme: 'dark',
  currentTopic: TOPICS[2].name,
  lastBackupAt: null,
});
const solves = () => [
  { problemId: 1, day: '2026-06-01', at: 1780000000000 },
  { problemId: 7, day: '2026-06-02', at: 1780086400000 },
];
const good = () => buildBackup({ solves: solves(), settings: settings() }, NOW);
const withChange = (change) => {
  const data = good();
  change(data);
  return data;
};
const failsWith = (data, pattern) => {
  const result = validateBackup(data);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => pattern.test(e)), `expected an error matching ${pattern}, got: ${result.errors.join(' | ')}`);
  return result;
};

test('buildBackup: file shape, export time and file name', () => {
  const data = good();
  assert.equal(data.app, BACKUP_APP);
  assert.equal(data.version, BACKUP_VERSION);
  assert.equal(data.exportedAt, new Date(NOW).toISOString());
  assert.equal(data.settings.lastBackupAt, NOW);
  assert.deepEqual(data.solves, solves());
  assert.equal(backupFileName(new Date(2026, 5, 10, 23, 59)), 'dsa-streak-backup-2026-06-10.json');
  assert.equal(backupFileName(new Date(2026, 0, 5)), 'dsa-streak-backup-2026-01-05.json');
});

test('buildBackup: does not change what it was given and drops extra fields', () => {
  const input = { solves: [{ problemId: 1, day: '2026-06-01', at: 5, extra: 'x' }], settings: { ...settings(), junk: 1 } };
  const copy = structuredClone(input);
  const data = buildBackup(input, NOW);
  assert.deepEqual(input, copy);
  assert.deepEqual(Object.keys(data.solves[0]), ['problemId', 'day', 'at']);
  assert.equal('junk' in data.settings, false);
});

test('validateBackup: a good file passes, even with no solves or a null topic', () => {
  assert.deepEqual(validateBackup(good()), { ok: true, errors: [] });
  assert.equal(validateBackup(buildBackup({ solves: [], settings: { ...settings(), currentTopic: null } }, NOW)).ok, true);
});

test('validateBackup: lastBackupAt may be missing or null in the file', () => {
  assert.equal(validateBackup(withChange((d) => { delete d.settings.lastBackupAt; })).ok, true);
  assert.equal(validateBackup(withChange((d) => { d.settings.lastBackupAt = null; })).ok, true);
});

test('validateBackup: not an object', () => {
  for (const value of [null, undefined, 5, 'text', true, [], [good()]]) {
    const result = validateBackup(value);
    assert.equal(result.ok, false);
    assert.equal(result.errors.length, 1);
  }
});

test('validateBackup: wrong app or version', () => {
  failsWith(withChange((d) => { d.app = 'other-app'; }), /not a DSA Streak backup/);
  failsWith(withChange((d) => { delete d.app; }), /not a DSA Streak backup/);
  failsWith(withChange((d) => { d.version = 3; }), /version/);
  failsWith(withChange((d) => { d.version = 0; }), /version/);
  failsWith(withChange((d) => { d.version = '1'; }), /version/);
  failsWith(withChange((d) => { delete d.version; }), /version/);
});

test('validateBackup: bad exportedAt', () => {
  for (const bad of [undefined, null, 12345, 'yesterday', '2026-13-45T00:00:00Z', '2026-06-10', {}]) {
    failsWith(withChange((d) => { d.exportedAt = bad; }), /exportedAt/);
  }
});

test('validateBackup: settings missing or wrong types', () => {
  failsWith(withChange((d) => { delete d.settings; }), /Settings are missing/);
  failsWith(withChange((d) => { d.settings = null; }), /Settings are missing/);
  failsWith(withChange((d) => { d.settings = []; }), /Settings are missing/);
  failsWith(withChange((d) => { d.settings = 'dark'; }), /Settings are missing/);
  failsWith(withChange((d) => { delete d.settings.theme; }), /theme/);
  failsWith(withChange((d) => { delete d.settings.goalHistory; }), /goalHistory must be a list/);
  failsWith(withChange((d) => { d.settings.goalHistory = 'x'; }), /goalHistory must be a list/);
  failsWith(withChange((d) => { delete d.settings.currentTopic; }), /currentTopic/);
  failsWith(withChange((d) => { d.settings.lastBackupAt = 'today'; }), /lastBackupAt/);
  failsWith(withChange((d) => { d.settings.lastBackupAt = NaN; }), /lastBackupAt/);
});

test('validateBackup: theme must be system, light or dark', () => {
  for (const theme of ['system', 'light', 'dark']) {
    assert.equal(validateBackup(withChange((d) => { d.settings.theme = theme; })).ok, true);
  }
  for (const bad of ['blue', 'Dark', '', null, 1]) {
    failsWith(withChange((d) => { d.settings.theme = bad; }), /theme/);
  }
});

test('validateBackup: currentTopic must be a known topic name or null', () => {
  for (const topic of TOPICS) {
    assert.equal(validateBackup(withChange((d) => { d.settings.currentTopic = topic.name; })).ok, true);
  }
  assert.equal(validateBackup(withChange((d) => { d.settings.currentTopic = null; })).ok, true);
  for (const bad of ['Not a topic', '', 3, {}, 'arrays']) {
    failsWith(withChange((d) => { d.settings.currentTopic = bad; }), /currentTopic/);
  }
});

test('validateBackup: goalHistory is empty', () => {
  failsWith(withChange((d) => { d.settings.goalHistory = []; }), /goalHistory is empty/);
});

test('validateBackup: goalHistory is unsorted or has the same day twice', () => {
  failsWith(withChange((d) => {
    d.settings.goalHistory = [{ from: '2026-05-01', goal: 2 }, { from: '2026-01-01', goal: 1 }];
  }), /sorted/);
  failsWith(withChange((d) => {
    d.settings.goalHistory = [{ from: '2026-05-01', goal: 2 }, { from: '2026-05-01', goal: 3 }];
  }), /sorted/);
});

test('validateBackup: goalHistory has bad day strings', () => {
  for (const bad of ['2026-02-30', '2026-6-1', 'June 1', '', null, 20260601]) {
    failsWith(withChange((d) => { d.settings.goalHistory = [{ from: bad, goal: 1 }]; }), /invalid date/);
  }
});

test('validateBackup: goalHistory goals must be 1, 2 or 3', () => {
  for (const bad of [0, 4, -1, 1.5, '2', null, undefined, NaN]) {
    failsWith(withChange((d) => { d.settings.goalHistory = [{ from: '2026-01-01', goal: bad }]; }), /goal must be 1, 2 or 3/);
  }
  for (const ok of [1, 2, 3]) {
    assert.equal(validateBackup(withChange((d) => { d.settings.goalHistory = [{ from: '2026-01-01', goal: ok }]; })).ok, true);
  }
});

test('validateBackup: goalHistory entries that are not objects', () => {
  failsWith(withChange((d) => { d.settings.goalHistory = [null]; }), /not an object/);
  failsWith(withChange((d) => { d.settings.goalHistory = [5]; }), /not an object/);
});

test('validateBackup: solves is not an array', () => {
  for (const bad of [undefined, null, {}, 'x', 5]) {
    failsWith(withChange((d) => { d.solves = bad; }), /Solves are missing/);
  }
});

test('validateBackup: problemId must be an integer in the valid id list', () => {
  for (const bad of [0, 406, -3, 1.5, '1', null, undefined, NaN, {}]) {
    failsWith(withChange((d) => { d.solves[0].problemId = bad; }), /problemId/);
  }
  assert.equal(validateBackup(withChange((d) => { d.solves[0].problemId = 405; })).ok, true);
});

test('validateBackup: a custom valid id list is respected (tests only)', () => {
  assert.equal(validateBackup(good(), [1, 7]).ok, true);
  assert.equal(validateBackup(good(), new Set([1])).ok, false);
});

test('validateBackup: duplicate problemId', () => {
  failsWith(withChange((d) => { d.solves[1].problemId = 1; }), /#1 appears more than once/);
});

test('validateBackup: invalid solve day', () => {
  for (const bad of ['2026-02-30', '2026-6-1', '', null, undefined, 20260601, 'yesterday']) {
    failsWith(withChange((d) => { d.solves[0].day = bad; }), /day .* not a valid date/);
  }
});

test('validateBackup: solve "at" must be a number', () => {
  for (const bad of ['123', null, undefined, NaN, Infinity, {}]) {
    failsWith(withChange((d) => { d.solves[0].at = bad; }), /at .* must be a number/);
  }
});

test('validateBackup: solves that are not objects', () => {
  failsWith(withChange((d) => { d.solves = [null, 5]; }), /Solve 1 is not an object/);
});

test('validateBackup: returns EVERY error found, as readable text', () => {
  const data = {
    app: 'nope', version: 9, exportedAt: 'never',
    settings: { goalHistory: [], theme: 'pink', currentTopic: 'Nowhere' },
    solves: [{ problemId: 0, day: 'x', at: 'y' }, { problemId: 1, day: '2026-06-01', at: 1 }, { problemId: 1, day: '2026-06-01', at: 1 }],
  };
  const { ok, errors } = validateBackup(data);
  assert.equal(ok, false);
  // app, version, exportedAt, theme, currentTopic, goalHistory, problemId, day, at, duplicate
  assert.equal(errors.length, 10);
  for (const message of errors) assert.equal(typeof message, 'string');
  assert.ok(errors.every((e) => e.length > 10));
});

test('parseBackup: text that is not JSON is rejected with a readable error', () => {
  const result = parseBackup('{ not json');
  assert.equal(result.ok, false);
  assert.equal(result.data, null);
  assert.match(result.errors[0], /not valid JSON/);
  assert.equal(parseBackup('').ok, false);
});

test('parseBackup: valid text returns the data, bad content returns the errors', () => {
  const text = JSON.stringify(good());
  const result = parseBackup(text);
  assert.equal(result.ok, true);
  assert.deepEqual(result.data, good());
  const bad = parseBackup(JSON.stringify({ ...good(), version: 3 }));
  assert.equal(bad.ok, false);
  assert.equal(bad.data, null);
});

test('round trip: build, to text, parse, validate, restore gives the same state', () => {
  const state = { solves: solves(), settings: settings() };
  const text = JSON.stringify(buildBackup(state, NOW), null, 2);
  const parsed = parseBackup(text);
  assert.equal(parsed.ok, true);
  const restored = backupToState(parsed.data);
  assert.deepEqual(restored.solves, state.solves);
  assert.deepEqual(restored.settings, { ...state.settings, currentProblemId: null, skippedIds: [], lastBackupAt: NOW });
});

test('round trip: an empty state and a file with a missing lastBackupAt', () => {
  const empty = { solves: [], settings: { ...settings(), currentTopic: null } };
  const parsed = parseBackup(JSON.stringify(buildBackup(empty, NOW)));
  assert.equal(parsed.ok, true);
  assert.deepEqual(backupToState(parsed.data).solves, []);
  const data = good();
  delete data.settings.lastBackupAt;
  assert.equal(backupToState(data).settings.lastBackupAt, null);
});

test('backupToState: drops unknown fields', () => {
  const data = good();
  data.extra = 1;
  data.settings.junk = 2;
  data.solves[0].note = 'x';
  const state = backupToState(data);
  assert.deepEqual(Object.keys(state), ['solves', 'settings', 'notes']);
  assert.deepEqual(Object.keys(state.solves[0]), ['problemId', 'day', 'at']);
  assert.deepEqual(Object.keys(state.settings).sort(), ['currentProblemId', 'currentTopic', 'goalHistory', 'lastBackupAt', 'skippedIds', 'theme']);
});

test('backup keeps the Next up pointer and the skipped list, and old backups without them still load', () => {
  const state = { solves: solves(), settings: { ...settings(), currentProblemId: 7, skippedIds: [3, 5] } };
  const parsed = parseBackup(JSON.stringify(buildBackup(state, NOW)));
  assert.equal(parsed.ok, true);
  const restored = backupToState(parsed.data);
  assert.equal(restored.settings.currentProblemId, 7);
  assert.deepEqual(restored.settings.skippedIds, [3, 5]);
  // An old file has neither field.
  const old = good();
  delete old.settings.currentProblemId;
  delete old.settings.skippedIds;
  assert.equal(validateBackup(old).ok, true);
  assert.equal(backupToState(old).settings.currentProblemId, null);
  assert.deepEqual(backupToState(old).settings.skippedIds, []);
});

test('validateBackup: bad currentProblemId or skippedIds', () => {
  failsWith(withChange((d) => { d.settings.currentProblemId = 99999; }), /currentProblemId/);
  failsWith(withChange((d) => { d.settings.currentProblemId = 'x'; }), /currentProblemId/);
  failsWith(withChange((d) => { d.settings.skippedIds = 'x'; }), /skippedIds must be a list/);
  failsWith(withChange((d) => { d.settings.skippedIds = [1, 99999]; }), /skippedIds has 99999/);
  failsWith(withChange((d) => { d.settings.skippedIds = [2, 2]; }), /more than once/);
  assert.equal(validateBackup(withChange((d) => { d.settings.skippedIds = []; d.settings.currentProblemId = null; })).ok, true);
});

// ---------- needsBackupReminder ----------

const day = (n) => addDays('2026-01-01', n);
const noon = (n) => {
  const [y, m, d] = day(n).split('-').map(Number);
  return new Date(y, m - 1, d, 12).getTime();
};
const oneSolve = [{ problemId: 1, day: day(0), at: 1 }];

test('needsBackupReminder: never backed up counts from the oldest solve (14 days on, 13 days off)', () => {
  assert.equal(needsBackupReminder(oneSolve, null, day(14)), true);
  assert.equal(needsBackupReminder(oneSolve, null, day(13)), false);
  assert.equal(needsBackupReminder(oneSolve, null, day(15)), true);
  assert.equal(needsBackupReminder(oneSolve, null, day(0)), false);
});

test('needsBackupReminder: never backed up uses the OLDEST of several solves', () => {
  const many = [{ problemId: 2, day: day(10), at: 1 }, { problemId: 1, day: day(0), at: 1 }];
  assert.equal(needsBackupReminder(many, null, day(14)), true);
});

test('needsBackupReminder: counts from the last backup when there is one', () => {
  assert.equal(needsBackupReminder(oneSolve, noon(20), day(33)), false);
  assert.equal(needsBackupReminder(oneSolve, noon(20), day(34)), true);
  // an old solve does not matter once a recent backup exists
  assert.equal(needsBackupReminder(oneSolve, noon(100), day(110)), false);
});

test('needsBackupReminder: no solves and never backed up means no reminder', () => {
  assert.equal(needsBackupReminder([], null, day(100)), false);
});

test('needsBackupReminder: a backup or solve dated after today does not trigger it', () => {
  assert.equal(needsBackupReminder(oneSolve, noon(50), day(10)), false);
  assert.equal(needsBackupReminder([{ problemId: 1, day: day(30), at: 1 }], null, day(10)), false);
});

const noteOn = (n, key = 'c:1') => ({ [key]: { text: 'x', updatedAt: noon(n) } });

test('needsBackupReminder: notes alone are reminded after 14 days (not 13)', () => {
  assert.equal(needsBackupReminder([], null, day(14), noteOn(0)), true);
  assert.equal(needsBackupReminder([], null, day(13), noteOn(0)), false);
});

test('needsBackupReminder: counts from the oldest solve or the oldest note, whichever is older', () => {
  const lateSolve = [{ problemId: 1, day: day(10), at: 1 }];
  assert.equal(needsBackupReminder(lateSolve, null, day(14), noteOn(0)), true, 'the note is older');
  assert.equal(needsBackupReminder(oneSolve, null, day(14), noteOn(10)), true, 'the solve is older');
  assert.equal(needsBackupReminder(lateSolve, null, day(14), noteOn(5)), false, 'neither is 14 days old');
  const two = { ...noteOn(10), ...noteOn(0, 't:T4') };
  assert.equal(needsBackupReminder([], null, day(14), two), true, 'the oldest of several notes');
});

test('needsBackupReminder: after a backup, old notes do not matter', () => {
  assert.equal(needsBackupReminder([], noon(20), day(33), noteOn(0)), false);
  assert.equal(needsBackupReminder([], noon(20), day(34), noteOn(0)), true);
});

test('needsBackupReminder: a note dated after today does not trigger it', () => {
  assert.equal(needsBackupReminder([], null, day(10), noteOn(30)), false);
});

// ---------- notes and version 2 ----------

const NOTES = () => ({
  't:T4': { text: 'sliding window: shrink while invalid', updatedAt: 1780200000000 },
  'c:21': { text: 'remember the two-pointer trick', updatedAt: 1780100000000 },
  'c:3': { text: 'second largest: one pass', updatedAt: 1780300000000 },
});
const goodWithNotes = () => buildBackup({ solves: solves(), settings: settings(), notes: NOTES() }, NOW);
const v1File = () => {
  const data = good();
  data.version = 1;
  delete data.notes;
  return data;
};

test('buildBackup: writes version 2 with the notes as a list sorted by key', () => {
  const data = goodWithNotes();
  assert.equal(data.version, 2);
  assert.equal(BACKUP_VERSION, 2);
  // Plain text order, so "c:21" comes before "c:3" (not number order), and c: before t:.
  assert.deepEqual(data.notes.map((n) => n.key), ['c:21', 'c:3', 't:T4']);
  assert.deepEqual(data.notes[0], { key: 'c:21', text: 'remember the two-pointer trick', updatedAt: 1780100000000 });
  assert.deepEqual(Object.keys(data.notes[0]), ['key', 'text', 'updatedAt']);
});

test('buildBackup: no notes gives an empty list, and an object or a list of notes both work', () => {
  assert.deepEqual(good().notes, []);
  assert.deepEqual(buildBackup({ solves: [], settings: settings(), notes: {} }, NOW).notes, []);
  const asList = Object.entries(NOTES()).map(([key, n]) => ({ key, ...n }));
  assert.deepEqual(buildBackup({ solves: [], settings: settings(), notes: asList }, NOW).notes, goodWithNotes().notes);
});

test('buildBackup: does not change the notes it was given, and the file keeps its other fields as before', () => {
  const notes = NOTES();
  const copy = structuredClone(notes);
  const data = buildBackup({ solves: solves(), settings: settings(), notes }, NOW);
  assert.deepEqual(notes, copy);
  assert.deepEqual(Object.keys(data), ['app', 'version', 'exportedAt', 'settings', 'solves', 'notes']);
  assert.equal('cardLang' in data.settings, false);
  assert.equal('soundOn' in data.settings, false);
  assert.equal(buildBackup({ solves: solves(), settings: { ...settings(), cardLang: 'java' }, notes: {} }, NOW).settings.cardLang, undefined);
});

test('validateBackup: a version 2 file with notes passes; an empty notes list passes', () => {
  assert.deepEqual(validateBackup(goodWithNotes()), { ok: true, errors: [] });
  assert.deepEqual(validateBackup(good()), { ok: true, errors: [] });
});

test('validateBackup: both version 1 and version 2 are accepted', () => {
  assert.equal(validateBackup(v1File()).ok, true);
  assert.equal(validateBackup(goodWithNotes()).ok, true);
  failsWith(withChange((d) => { d.version = 3; }), /reads versions 1 and 2/);
});

test('validateBackup: a version 2 file with no notes list is an error', () => {
  failsWith(withChange((d) => { delete d.notes; }), /Notes are missing or are not a list/);
  for (const bad of [null, {}, 'x', 5]) {
    failsWith(withChange((d) => { d.notes = bad; }), /Notes are missing or are not a list/);
  }
});

test('validateBackup: a version 1 file never has its notes checked (a notes field is ignored)', () => {
  const withJunk = v1File();
  withJunk.notes = [{ key: 'nonsense', text: 5 }, null];
  assert.equal(validateBackup(withJunk).ok, true);
  const withGood = v1File();
  withGood.notes = [{ key: 'c:21', text: 'hi', updatedAt: 1 }];
  assert.equal(validateBackup(withGood).ok, true);
  const parsed = parseBackup(JSON.stringify(withGood));
  assert.equal(backupToState(parsed.data).notes, undefined);
});

test('validateBackup: note keys must be valid', () => {
  const keyFails = (key) => failsWith(withChange((d) => { d.notes = [{ key, text: 'x', updatedAt: 1 }]; }), /Note 1: key .* is not a note key/);
  for (const bad of ['c:0', 'c:406', 'c:9999', 'c:021', 'c:+21', 'c:21.0', 'c:-1', 'C:21', 'c:', 'x:21', 't:4', 't:T', 't:T04', 't:Tx', 'T4', '21', '', ' c:21', 'c:21 ', null, undefined, 21, {}, ['c:21']]) {
    keyFails(bad);
  }
  for (const ok of ['c:1', 'c:405', 't:T1', 't:T4', 't:T25', 't:T0']) {
    assert.equal(validateBackup(withChange((d) => { d.notes = [{ key: ok, text: 'x', updatedAt: 1 }]; })).ok, true, ok);
  }
});

test('validateBackup: pattern ids are not checked against the deck, card ids are checked against the sheet', () => {
  assert.equal(validateBackup(withChange((d) => { d.notes = [{ key: 't:T999', text: 'x', updatedAt: 1 }]; })).ok, true);
  const card21 = withChange((d) => { d.notes = [{ key: 'c:21', text: 'x', updatedAt: 1 }]; });
  assert.equal(validateBackup(card21).ok, true);
  assert.equal(validateBackup(card21, [1, 7, 21]).ok, true);
  // with a custom list of problem numbers that leaves 21 out, the same key is refused
  assert.equal(validateBackup(card21, [1, 7]).ok, false);
  failsWith(withChange((d) => { d.notes = [{ key: 'c:406', text: 'x', updatedAt: 1 }]; }), /is not a note key/);
});

test('validateBackup: duplicate note keys', () => {
  failsWith(withChange((d) => { d.notes = [{ key: 'c:21', text: 'a', updatedAt: 1 }, { key: 'c:21', text: 'b', updatedAt: 2 }]; }), /Note 2: key "c:21" appears more than once/);
});

test('validateBackup: note text must be a string within the limit', () => {
  for (const bad of [undefined, null, 5, {}, ['x']]) {
    failsWith(withChange((d) => { d.notes = [{ key: 'c:21', text: bad, updatedAt: 1 }]; }), /Note 1: text must be a string/);
  }
  assert.equal(validateBackup(withChange((d) => { d.notes = [{ key: 'c:1', text: 'a'.repeat(MAX_NOTE_CHARS), updatedAt: 1 }]; })).ok, true);
  assert.equal(validateBackup(withChange((d) => { d.notes = [{ key: 'c:1', text: '', updatedAt: 1 }]; })).ok, true);
  failsWith(withChange((d) => { d.notes = [{ key: 'c:1', text: 'a'.repeat(MAX_NOTE_CHARS + 1), updatedAt: 1 }]; }), /Note 1: text is 10001 characters long, but a note can have at most 10000/);
});

test('validateBackup: note updatedAt must be a number', () => {
  for (const bad of ['123', null, undefined, NaN, Infinity, {}]) {
    failsWith(withChange((d) => { d.notes = [{ key: 'c:1', text: 'x', updatedAt: bad }]; }), /Note 1: updatedAt .* must be a number/);
  }
});

test('validateBackup: notes that are not objects', () => {
  failsWith(withChange((d) => { d.notes = [null, 5, 'c:21']; }), /Note 1 is not an object/);
  const { errors } = validateBackup(withChange((d) => { d.notes = [null, 5, 'c:21']; }));
  assert.equal(errors.length, 3);
});

test('validateBackup: every note problem is listed, as readable text, together with older problems', () => {
  const data = good();
  data.notes = [{ key: 'bad', text: 5, updatedAt: 'x' }, { key: 'c:1', text: 'a', updatedAt: 1 }, { key: 'c:1', text: 'b', updatedAt: 2 }];
  data.solves[0].problemId = 0;
  const { ok, errors } = validateBackup(data);
  assert.equal(ok, false);
  // problemId, then for note 1: key, text, updatedAt; then note 3: duplicate key
  assert.equal(errors.length, 5);
  assert.ok(errors.every((e) => typeof e === 'string' && e.length > 10));
});

test('backupToState: a version 2 file gives the notes list; a version 1 file gives undefined', () => {
  const v2 = backupToState(parseBackup(JSON.stringify(goodWithNotes())).data);
  assert.deepEqual(v2.notes.map((n) => n.key), ['c:21', 'c:3', 't:T4']);
  assert.deepEqual(Object.keys(v2.notes[0]), ['key', 'text', 'updatedAt']);
  const v1 = backupToState(parseBackup(JSON.stringify(v1File())).data);
  assert.equal(v1.notes, undefined);
  assert.equal('notes' in v1, true);
  // an empty list in a version 2 file is a real "no notes", not "unknown"
  assert.deepEqual(backupToState(good()).notes, []);
});

test('backupToState: blank notes are left out, other note fields are dropped', () => {
  const data = good();
  data.notes = [
    { key: 'c:1', text: '   \n ', updatedAt: 1 },
    { key: 'c:2', text: '', updatedAt: 2 },
    { key: 'c:3', text: '  keep my spaces  ', updatedAt: 3, extra: 'x' },
  ];
  assert.deepEqual(backupToState(data).notes, [{ key: 'c:3', text: '  keep my spaces  ', updatedAt: 3 }]);
});

test('backupToState: never puts phone settings (cardLang, soundOn) into the restored settings', () => {
  const data = goodWithNotes();
  data.settings.cardLang = 'java';
  data.settings.soundOn = false;
  const { settings: restored } = backupToState(data);
  assert.equal('cardLang' in restored, false);
  assert.equal('soundOn' in restored, false);
});

test('round trip with notes: build, to text, parse, validate, restore gives the same notes', () => {
  const notes = NOTES();
  notes['c:7'] = { text: 'line one\nline two\n\tindented 😀', updatedAt: 1780400000000 };
  const text = JSON.stringify(buildBackup({ solves: solves(), settings: settings(), notes }, NOW), null, 2);
  const parsed = parseBackup(text);
  assert.equal(parsed.ok, true);
  const restored = backupToState(parsed.data);
  assert.deepEqual(Object.fromEntries(restored.notes.map((n) => [n.key, { text: n.text, updatedAt: n.updatedAt }])), notes);
});

test('an old version 1 file written by the previous app still validates and restores', () => {
  const old = JSON.stringify({
    app: 'dsa-streak', version: 1, exportedAt: '2026-05-01T10:00:00.000Z',
    settings: { goalHistory: [{ from: '0000-01-01', goal: 2 }], theme: 'dark', currentTopic: 'Arrays', lastBackupAt: 1777629600000 },
    solves: [{ problemId: 3, day: '2026-04-30', at: 1777543200000 }],
  });
  const parsed = parseBackup(old);
  assert.equal(parsed.ok, true);
  const state = backupToState(parsed.data);
  assert.equal(state.solves.length, 1);
  assert.equal(state.notes, undefined);
});
