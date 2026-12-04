// Action tests with a fake in-memory storage (the real database only runs in a browser).
import test, { beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { store, useStorage, init, markSolved, unmarkSolved, setGoal, setTheme, setSound,
  setCurrentTopic, refreshToday, exportBackup, importBackup, saveNote, setCardLang } from '../src/state/actions.js';
import { MAX_NOTE_CHARS } from '../src/core/notes.js';
import { fakeStorage } from './helpers/fake-storage.js';

const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
let fake;

beforeEach(async () => {
  mock.timers.enable({ apis: ['Date'], now: at(2026, 6, 1) });
  fake = fakeStorage();
  useStorage(fake);
  await init();
});
afterEach(() => mock.timers.reset());

test('init loads data, sets today and marks the app ready', () => {
  const s = store.get();
  assert.equal(s.ready, true);
  assert.equal(s.today, '2026-06-01');
  assert.deepEqual(s.solves, []);
  assert.equal(s.settings.theme, 'system');
  assert.deepEqual(s.settings.goalHistory, [{ from: '0000-01-01', goal: 1 }]);
});

test('markSolved saves to storage and the store, with today and the time', async () => {
  const solve = await markSolved(1);
  assert.deepEqual(solve, { problemId: 1, day: '2026-06-01', at: at(2026, 6, 1) });
  assert.deepEqual(fake.solves, [solve]);
  assert.deepEqual(store.get().solves, [solve]);
});

test('markSolved ignores unknown ids, bad values and already solved problems', async () => {
  assert.equal(await markSolved(999), null);
  assert.equal(await markSolved(0), null);
  assert.equal(await markSolved('1'), null);
  assert.equal(await markSolved(undefined), null);
  await markSolved(1);
  assert.equal(await markSolved(1), null);
  assert.equal(store.get().solves.length, 1);
  assert.equal(fake.solves.length, 1);
});

test('two fast taps on the same problem save it only once', async () => {
  await Promise.all([markSolved(5), markSolved(5)]);
  assert.equal(store.get().solves.length, 1);
});

test('if saving fails, the store is NOT changed', async () => {
  fake.failWrites = true;
  await assert.rejects(markSolved(1), /disk full/);
  assert.deepEqual(store.get().solves, []);
});

test('unmarkSolved removes the solve; solving again uses that moment\'s day', async () => {
  await markSolved(1);
  assert.equal(await unmarkSolved(1), true);
  assert.deepEqual(store.get().solves, []);
  assert.deepEqual(fake.solves, []);
  assert.equal(await unmarkSolved(1), false);
  mock.timers.setTime(at(2026, 6, 3));
  const again = await markSolved(1);
  assert.equal(again.day, '2026-06-03');
  assert.equal(store.get().today, '2026-06-03');
});

test('setGoal adds an entry for today; a second change today replaces it', async () => {
  await setGoal(2);
  assert.deepEqual(store.get().settings.goalHistory, [
    { from: '0000-01-01', goal: 1 }, { from: '2026-06-01', goal: 2 },
  ]);
  await setGoal(3);
  assert.deepEqual(store.get().settings.goalHistory, [
    { from: '0000-01-01', goal: 1 }, { from: '2026-06-01', goal: 3 },
  ]);
  assert.deepEqual(fake.settings.goalHistory, store.get().settings.goalHistory);
});

test('setGoal on a later day keeps the earlier goal for past days', async () => {
  await setGoal(2);
  mock.timers.setTime(at(2026, 6, 5));
  await setGoal(3);
  assert.deepEqual(store.get().settings.goalHistory.map((e) => [e.from, e.goal]), [
    ['0000-01-01', 1], ['2026-06-01', 2], ['2026-06-05', 3],
  ]);
});

test('setGoal ignores values other than 1, 2 and 3', async () => {
  for (const bad of [0, 4, 1.5, '2', null, undefined]) await setGoal(bad);
  assert.deepEqual(store.get().settings.goalHistory, [{ from: '0000-01-01', goal: 1 }]);
});

test('setTheme accepts the three themes and ignores others', async () => {
  await setTheme('dark');
  assert.equal(store.get().settings.theme, 'dark');
  assert.equal(fake.settings.theme, 'dark');
  await setTheme('purple');
  assert.equal(store.get().settings.theme, 'dark');
  await setTheme('light');
  await setTheme('system');
  assert.equal(store.get().settings.theme, 'system');
});

test('setCurrentTopic accepts a known topic or null, ignores unknown names', async () => {
  await setCurrentTopic('Graphs');
  assert.equal(store.get().settings.currentTopic, 'Graphs');
  assert.equal(fake.settings.currentTopic, 'Graphs');
  await setCurrentTopic('Nope');
  assert.equal(store.get().settings.currentTopic, 'Graphs');
  await setCurrentTopic(null);
  assert.equal(store.get().settings.currentTopic, null);
});

test('changing settings keeps the other settings', async () => {
  await setTheme('dark');
  await setCurrentTopic('Heaps');
  await setGoal(2);
  const s = store.get().settings;
  assert.equal(s.theme, 'dark');
  assert.equal(s.currentTopic, 'Heaps');
  assert.equal(s.lastBackupAt, null);
});

test('refreshToday reads the clock again and only notifies when the day changed', () => {
  let calls = 0;
  const stop = store.subscribe(() => { calls++; });
  refreshToday();
  assert.equal(calls, 0);
  mock.timers.setTime(at(2026, 6, 2, 0));
  refreshToday();
  assert.equal(store.get().today, '2026-06-02');
  assert.equal(calls, 1);
  stop();
});

// ---------- backup (Phase 8) ----------

const goodFile = (extra = {}) => JSON.stringify({
  app: 'dsa-streak', version: 1, exportedAt: '2026-05-01T10:00:00.000Z',
  settings: { goalHistory: [{ from: '0000-01-01', goal: 2 }], theme: 'dark', currentTopic: 'Arrays', lastBackupAt: 1777629600000 },
  solves: [{ problemId: 3, day: '2026-04-30', at: 1777543200000 }, { problemId: 4, day: '2026-05-01', at: 1777629600000 }],
  ...extra,
});

test('exportBackup returns the file name and text, and sets lastBackupAt', async () => {
  await markSolved(1);
  mock.timers.setTime(at(2026, 6, 3, 8));
  const { filename, text } = await exportBackup();
  assert.equal(filename, 'dsa-streak-backup-2026-06-03.json');
  const data = JSON.parse(text);
  assert.equal(data.app, 'dsa-streak');
  assert.deepEqual(data.solves.map((x) => x.problemId), [1]);
  assert.equal(store.get().settings.lastBackupAt, at(2026, 6, 3, 8));
  assert.equal(fake.settings.lastBackupAt, at(2026, 6, 3, 8));
  assert.equal(data.settings.lastBackupAt, at(2026, 6, 3, 8));
});

test('exportBackup fails (and does not set lastBackupAt) if saving fails', async () => {
  await markSolved(1);
  fake.failWrites = true;
  await assert.rejects(exportBackup(), /disk full/);
  assert.equal(store.get().settings.lastBackupAt, null);
});

test('export then import on a fresh phone restores everything', async () => {
  await markSolved(1);
  await markSolved(2);
  await setGoal(3);
  await setTheme('light');
  await setCurrentTopic('Arrays');
  const { text } = await exportBackup();
  const before = structuredClone({ solves: store.get().solves, settings: store.get().settings });

  fake = fakeStorage(); // site data cleared
  useStorage(fake);
  await init();
  assert.deepEqual(store.get().solves, []);

  const result = await importBackup(text);
  assert.deepEqual(result, { ok: true, solveCount: 2, noteCount: 0 });
  assert.deepEqual(store.get().solves, before.solves);
  assert.deepEqual(store.get().settings, before.settings);
  assert.deepEqual(fake.solves, before.solves);
  assert.deepEqual(fake.settings, before.settings);
  assert.equal(store.get().ready, true);
});

test('importBackup replaces what was there (solves and settings)', async () => {
  await markSolved(1);
  await setTheme('light');
  const result = await importBackup(goodFile());
  assert.equal(result.ok, true);
  assert.deepEqual(store.get().solves.map((x) => x.problemId), [3, 4]);
  assert.equal(store.get().settings.theme, 'dark');
  assert.deepEqual(store.get().settings.goalHistory, [{ from: '0000-01-01', goal: 2 }]);
  assert.equal(store.get().settings.currentTopic, 'Arrays');
  assert.equal(store.get().today, '2026-06-01');
});

test('importBackup: a bad file changes nothing and lists every error', async () => {
  await markSolved(1);
  const solvesBefore = structuredClone(store.get().solves);
  const settingsBefore = structuredClone(store.get().settings);
  const bad = goodFile({ version: 5, solves: [{ problemId: 999, day: 'x', at: 'y' }] });
  const result = await importBackup(bad);
  assert.equal(result.ok, false);
  assert.ok(result.errors.length >= 4);
  assert.deepEqual(store.get().solves, solvesBefore);
  assert.deepEqual(store.get().settings, settingsBefore);
  assert.deepEqual(fake.solves, solvesBefore);
});

test('importBackup: text that is not JSON is rejected and nothing changes', async () => {
  await markSolved(1);
  const result = await importBackup('hello');
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /JSON/);
  assert.equal(store.get().solves.length, 1);
});

test('importBackup: if saving fails, nothing changes and the user is told', async () => {
  await markSolved(1);
  const errors = mock.method(console, 'error', () => {});
  fake.failWrites = true;
  const result = await importBackup(goodFile());
  errors.mock.restore();
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /Nothing was changed/);
  assert.deepEqual(store.get().solves.map((x) => x.problemId), [1]);
  assert.equal(store.get().settings.theme, 'system');
});

test('importBackup: validates before touching storage', async () => {
  let called = false;
  fake.replaceAll = async () => { called = true; };
  await importBackup('{"app":"x"}');
  assert.equal(called, false);
});

// ---------- notes (Track B) ----------

const v2File = (notes, extra = {}) => JSON.stringify({
  app: 'dsa-streak', version: 2, exportedAt: '2026-05-01T10:00:00.000Z',
  settings: { goalHistory: [{ from: '0000-01-01', goal: 2 }], theme: 'dark', currentTopic: 'Arrays', lastBackupAt: 1777629600000 },
  solves: [{ problemId: 3, day: '2026-04-30', at: 1777543200000 }],
  notes,
  ...extra,
});

test('init starts with no notes, and loads the notes that are stored', async () => {
  assert.deepEqual(store.get().notes, {});
  fake = fakeStorage();
  fake.notes = { 'c:21': { text: 'hello', updatedAt: 5 } };
  useStorage(fake);
  await init();
  assert.deepEqual(store.get().notes, { 'c:21': { text: 'hello', updatedAt: 5 } });
});

test('saveNote saves to storage and the store, with the time, and returns true', async () => {
  assert.equal(await saveNote('c:21', 'two pointers'), true);
  const expected = { 'c:21': { text: 'two pointers', updatedAt: at(2026, 6, 1) } };
  assert.deepEqual(fake.notes, expected);
  assert.deepEqual(store.get().notes, expected);
  assert.equal(await saveNote('t:T4', 'window'), true);
  assert.deepEqual(Object.keys(store.get().notes).sort(), ['c:21', 't:T4']);
});

test('saveNote replaces the note for the same key and moves updatedAt on', async () => {
  await saveNote('c:21', 'first');
  mock.timers.setTime(at(2026, 6, 4));
  await saveNote('c:21', 'second');
  assert.deepEqual(store.get().notes, { 'c:21': { text: 'second', updatedAt: at(2026, 6, 4) } });
  assert.deepEqual(fake.notes, store.get().notes);
});

test('saveNote keeps the text exactly as typed (spaces and new lines are not trimmed)', async () => {
  const text = '  line one\n\tline two  \n';
  await saveNote('c:2', text);
  assert.equal(store.get().notes['c:2'].text, text);
  assert.equal(fake.notes['c:2'].text, text);
});

test('saveNote with empty or blank text deletes the note and returns true', async () => {
  await saveNote('c:21', 'x');
  await saveNote('t:T4', 'y');
  assert.equal(await saveNote('c:21', ''), true);
  assert.deepEqual(Object.keys(store.get().notes), ['t:T4']);
  assert.deepEqual(Object.keys(fake.notes), ['t:T4']);
  assert.equal(await saveNote('t:T4', ' \n\t  '), true);
  assert.deepEqual(store.get().notes, {});
  assert.deepEqual(fake.notes, {});
});

test('saveNote with blank text for a key that has no note is fine and changes nothing', async () => {
  await saveNote('c:1', 'keep');
  assert.equal(await saveNote('c:2', ''), true);
  assert.deepEqual(Object.keys(store.get().notes), ['c:1']);
  assert.deepEqual(fake.notes, { 'c:1': { text: 'keep', updatedAt: at(2026, 6, 1) } });
});

test('typing a note and clearing it straight away: the LAST thing the user did wins', async () => {
  // The real database runs its writes one after another, in the order they were asked for. This makes the
  // fake do the same, with the first save slow, so the clear arrives while the save is still on its way.
  let queue = Promise.resolve();
  const inOrder = (work, delay = 0) => {
    const run = queue.then(() => new Promise((resolve) => setTimeout(resolve, delay))).then(work);
    queue = run.catch(() => {});
    return run;
  };
  const putNote = fake.putNote;
  const deleteNote = fake.deleteNote;
  let first = true;
  fake.putNote = (note) => { const delay = first ? 30 : 0; first = false; return inOrder(() => putNote(note), delay); };
  fake.deleteNote = (key) => inOrder(() => deleteNote(key));
  mock.timers.reset(); // this test needs the real clock for its short delay
  await Promise.all([saveNote('c:5', 'typed text'), saveNote('c:5', '')]);
  assert.deepEqual(store.get().notes, {});
  assert.deepEqual(fake.notes, {});
});

test('saveNote refuses a key that is not valid and changes nothing', async () => {
  await saveNote('c:1', 'keep');
  const before = structuredClone(store.get().notes);
  for (const bad of ['c:0', 'c:406', 'c:021', 'x:1', 't:4', 'T4', '', null, undefined, 21, {}]) {
    assert.equal(await saveNote(bad, 'text'), false, `key ${JSON.stringify(bad)}`);
    assert.equal(await saveNote(bad, ''), false, `key ${JSON.stringify(bad)} with empty text`);
  }
  assert.deepEqual(store.get().notes, before);
  assert.deepEqual(fake.notes, before);
});

test('saveNote refuses text over the limit (the old note stays), and accepts text exactly at the limit', async () => {
  await saveNote('c:1', 'old note');
  assert.equal(await saveNote('c:1', 'a'.repeat(MAX_NOTE_CHARS + 1)), false);
  assert.equal(store.get().notes['c:1'].text, 'old note');
  assert.equal(fake.notes['c:1'].text, 'old note');
  assert.equal(await saveNote('c:1', 'a'.repeat(MAX_NOTE_CHARS)), true);
  assert.equal(store.get().notes['c:1'].text.length, MAX_NOTE_CHARS);
});

test('saveNote refuses text that is not a string and changes nothing', async () => {
  await saveNote('c:1', 'keep');
  for (const bad of [undefined, null, 5, {}, ['x']]) assert.equal(await saveNote('c:1', bad), false);
  assert.equal(store.get().notes['c:1'].text, 'keep');
});

test('if saving a note fails, the store is NOT changed (new note, replaced note, and deleted note)', async () => {
  await saveNote('c:1', 'keep');
  const before = structuredClone(store.get().notes);
  fake.failWrites = true;
  await assert.rejects(saveNote('c:2', 'new'), /disk full/);
  await assert.rejects(saveNote('c:1', 'changed'), /disk full/);
  await assert.rejects(saveNote('c:1', ''), /disk full/);
  assert.deepEqual(store.get().notes, before);
  assert.deepEqual(fake.notes, before);
});

test('saveNote never touches solves, streak data, settings or lastBackupAt', async () => {
  await markSolved(1);
  await exportBackup();
  const { solves, settings } = store.get();
  const solvesCopy = structuredClone(solves);
  const settingsCopy = structuredClone(settings);
  const fakeSolves = structuredClone(fake.solves);
  const fakeSettings = structuredClone(fake.settings);
  mock.timers.setTime(at(2026, 6, 9));
  await saveNote('c:1', 'a');
  await saveNote('t:T4', 'b');
  await saveNote('c:1', '');
  assert.equal(store.get().solves, solves);   // the very same list, not rebuilt
  assert.equal(store.get().settings, settings);
  assert.deepEqual(store.get().solves, solvesCopy);
  assert.deepEqual(store.get().settings, settingsCopy);
  assert.deepEqual(fake.solves, fakeSolves);
  assert.deepEqual(fake.settings, fakeSettings);
  assert.equal(store.get().settings.lastBackupAt, at(2026, 6, 1));
});

test('two quick saves of the same note end with the last one', async () => {
  await Promise.all([saveNote('c:5', 'a'), saveNote('c:5', 'ab')]);
  assert.equal(store.get().notes['c:5'].text, 'ab');
  assert.equal(fake.notes['c:5'].text, 'ab');
});

test('saving notes for different keys at the same time keeps all of them', async () => {
  await Promise.all([saveNote('c:1', 'a'), saveNote('c:2', 'b'), saveNote('t:T1', 'c')]);
  assert.deepEqual(Object.keys(store.get().notes).sort(), ['c:1', 'c:2', 't:T1']);
});

// ---------- card language (Track B) ----------

test('cardLang starts as python', () => {
  assert.equal(store.get().settings.cardLang, 'python');
});

test('setCardLang accepts python, java and cpp, saves them, and ignores anything else', async () => {
  for (const lang of ['java', 'cpp', 'python']) {
    await setCardLang(lang);
    assert.equal(store.get().settings.cardLang, lang);
    assert.equal(fake.settings.cardLang, lang);
  }
  await setCardLang('java');
  for (const bad of ['rust', 'Java', 'PYTHON', 'c++', '', null, undefined, 3, ['java'], {}]) await setCardLang(bad);
  assert.equal(store.get().settings.cardLang, 'java');
  assert.equal(fake.settings.cardLang, 'java');
});

test('setCardLang keeps the other settings, and if saving fails the store is not changed', async () => {
  await setTheme('dark');
  await setCardLang('cpp');
  assert.equal(store.get().settings.theme, 'dark');
  fake.failWrites = true;
  await assert.rejects(setCardLang('java'), /disk full/);
  assert.equal(store.get().settings.cardLang, 'cpp');
});

test('an old saved settings record with no cardLang loads as python (the real database fills in defaults)', async () => {
  const { defaultSettings } = await import('../src/data/db.js');
  const { cardLang, ...old } = defaultSettings();
  assert.equal(cardLang, 'python');
  assert.equal('cardLang' in old, false);
  assert.equal({ ...defaultSettings(), ...old }.cardLang, 'python');
});

// ---------- notes in the backup (Track B) ----------

test('exportBackup puts the notes in the file (version 2, sorted by key) and does not export cardLang', async () => {
  await saveNote('t:T4', 'pattern note');
  await saveNote('c:21', 'card note');
  await setCardLang('java');
  const data = JSON.parse((await exportBackup()).text);
  assert.equal(data.version, 2);
  assert.deepEqual(data.notes, [
    { key: 'c:21', text: 'card note', updatedAt: at(2026, 6, 1) },
    { key: 't:T4', text: 'pattern note', updatedAt: at(2026, 6, 1) },
  ]);
  assert.equal('cardLang' in data.settings, false);
  assert.equal('soundOn' in data.settings, false);
  assert.equal(JSON.stringify(data).includes('java'), false);
});

test('exportBackup with no notes writes an empty notes list', async () => {
  assert.deepEqual(JSON.parse((await exportBackup()).text).notes, []);
});

test('export then import on a fresh phone restores the solves, settings AND notes', async () => {
  await markSolved(1);
  await saveNote('c:21', 'two pointers\nsecond line');
  await saveNote('t:T4', 'window');
  const { text } = await exportBackup();
  const before = structuredClone({ solves: store.get().solves, settings: store.get().settings, notes: store.get().notes });

  fake = fakeStorage(); // site data cleared
  useStorage(fake);
  await init();
  assert.deepEqual(store.get().notes, {});

  const result = await importBackup(text);
  assert.deepEqual(result, { ok: true, solveCount: 1, noteCount: 2 });
  assert.deepEqual(store.get().notes, before.notes);
  assert.deepEqual(fake.notes, before.notes);
  assert.deepEqual(store.get().solves, before.solves);
  assert.deepEqual(store.get().settings, before.settings);
});

test('importing a version 2 file REPLACES the notes with the file\'s notes', async () => {
  await saveNote('c:1', 'will be gone');
  await saveNote('c:21', 'will be replaced');
  const result = await importBackup(v2File([{ key: 'c:21', text: 'from the file', updatedAt: 7 }, { key: 't:T9', text: 'pattern', updatedAt: 8 }]));
  assert.deepEqual(result, { ok: true, solveCount: 1, noteCount: 2 });
  const expected = { 'c:21': { text: 'from the file', updatedAt: 7 }, 't:T9': { text: 'pattern', updatedAt: 8 } };
  assert.deepEqual(store.get().notes, expected);
  assert.deepEqual(fake.notes, expected);
});

test('importing a version 2 file with an empty notes list removes all notes (it says "no notes")', async () => {
  await saveNote('c:1', 'x');
  const result = await importBackup(v2File([]));
  assert.deepEqual(result, { ok: true, solveCount: 1, noteCount: 0 });
  assert.deepEqual(store.get().notes, {});
  assert.deepEqual(fake.notes, {});
});

test('importing a version 1 file KEEPS the notes already on the phone', async () => {
  await saveNote('c:1', 'mine');
  await saveNote('t:T4', 'also mine');
  const notesBefore = structuredClone(store.get().notes);
  const result = await importBackup(goodFile()); // version 1, no notes
  assert.deepEqual(result, { ok: true, solveCount: 2, noteCount: 0 });
  assert.deepEqual(store.get().notes, notesBefore);
  assert.deepEqual(fake.notes, notesBefore);
  assert.deepEqual(store.get().solves.map((x) => x.problemId), [3, 4]); // the solves WERE replaced
});

test('importing a version 1 file that carries a "notes" field ignores that field', async () => {
  await saveNote('c:1', 'mine');
  const result = await importBackup(goodFile({ notes: [{ key: 'c:2', text: 'ignored', updatedAt: 1 }] }));
  assert.equal(result.ok, true);
  assert.deepEqual(Object.keys(store.get().notes), ['c:1']);
});

test('an old version 1 backup file imports, and the notes are untouched', async () => {
  // the exact file shape the previous app wrote (no notes anywhere)
  const old = JSON.stringify({
    app: 'dsa-streak', version: 1, exportedAt: '2026-05-01T10:00:00.000Z',
    settings: { goalHistory: [{ from: '0000-01-01', goal: 1 }], theme: 'light', currentTopic: null, lastBackupAt: null },
    solves: [{ problemId: 1, day: '2026-04-30', at: 1777543200000 }],
  });
  const result = await importBackup(old);
  assert.deepEqual(result, { ok: true, solveCount: 1, noteCount: 0 });
  assert.equal(store.get().settings.theme, 'light');
  assert.deepEqual(store.get().notes, {});
});

test('importing keeps this phone\'s cardLang and soundOn (they are not in the backup)', async () => {
  await setCardLang('cpp');
  await setSound(false);
  await importBackup(v2File([]));
  assert.equal(store.get().settings.cardLang, 'cpp');
  assert.equal(fake.settings.cardLang, 'cpp');
  assert.equal(store.get().settings.soundOn, false);
  // ...even when the file smuggles a cardLang in
  const sneaky = JSON.parse(v2File([]));
  sneaky.settings.cardLang = 'java';
  await importBackup(JSON.stringify(sneaky));
  assert.equal(store.get().settings.cardLang, 'cpp');
});

test('a fresh phone that restores a backup gets the default cardLang (python)', async () => {
  fake = fakeStorage();
  useStorage(fake);
  await init();
  await importBackup(v2File([]));
  assert.equal(store.get().settings.cardLang, 'python');
});

test('importing a bad version 2 file changes nothing, notes included, and lists the note errors', async () => {
  await saveNote('c:1', 'keep me');
  await markSolved(1);
  const before = structuredClone({ solves: store.get().solves, settings: store.get().settings, notes: store.get().notes });
  let called = false;
  const real = fake.replaceAll;
  fake.replaceAll = async (data) => { called = true; return real(data); };
  const result = await importBackup(v2File([
    { key: 'nope', text: 5, updatedAt: 'x' },
    { key: 'c:1', text: 'a', updatedAt: 1 },
    { key: 'c:1', text: 'b', updatedAt: 2 },
  ]));
  assert.equal(result.ok, false);
  assert.equal(result.errors.length, 4); // key, text, updatedAt of note 1, and the duplicate key
  assert.ok(result.errors.some((e) => /Note 3: key "c:1" appears more than once/.test(e)));
  assert.equal(called, false);
  assert.deepEqual({ solves: store.get().solves, settings: store.get().settings, notes: store.get().notes }, before);
  assert.deepEqual(fake.notes, before.notes);
});

test('importing a version 2 file with no notes list is refused', async () => {
  await saveNote('c:1', 'keep me');
  const file = JSON.parse(v2File([]));
  delete file.notes;
  const result = await importBackup(JSON.stringify(file));
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /Notes are missing/);
  assert.deepEqual(Object.keys(store.get().notes), ['c:1']);
});

test('importing: if saving fails, the notes and everything else stay as they were', async () => {
  await saveNote('c:1', 'keep me');
  const errors = mock.method(console, 'error', () => {});
  fake.failWrites = true;
  const result = await importBackup(v2File([{ key: 'c:2', text: 'new', updatedAt: 1 }]));
  errors.mock.restore();
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /Nothing was changed/);
  assert.deepEqual(Object.keys(store.get().notes), ['c:1']);
  assert.deepEqual(Object.keys(fake.notes), ['c:1']);
});

test('importing a version 2 file leaves out notes with blank text and does not count them', async () => {
  const result = await importBackup(v2File([{ key: 'c:1', text: '   ', updatedAt: 1 }, { key: 'c:2', text: 'real', updatedAt: 2 }]));
  assert.deepEqual(result, { ok: true, solveCount: 1, noteCount: 1 });
  assert.deepEqual(Object.keys(store.get().notes), ['c:2']);
});

test('the backup reminder rule is not changed by notes (saving a note does not count as a backup)', async () => {
  await markSolved(1);
  await saveNote('c:1', 'x');
  assert.equal(store.get().settings.lastBackupAt, null);
});
