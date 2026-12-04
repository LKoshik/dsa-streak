// Backup file: build it, check it, turn it back into app data, and the 14-day reminder rule.
// Pure code: no screen, no storage, no clock (callers pass the time in).
//
// The file is JSON text:
//   { app: 'dsa-streak', version: 2, exportedAt: '2026-06-10T09:30:00.000Z',
//     settings: { goalHistory, theme, currentTopic, currentProblemId, skippedIds, lastBackupAt },
//     solves: [{ problemId, day, at }],
//     notes: [{ key, text, updatedAt }] }          <- new in version 2, sorted by key
// This app WRITES version 2 and READS versions 1 and 2. A version 1 file (made before notes existed)
// has no notes, so restoring it keeps the notes already on the phone.
// Phone settings that belong to one phone (sound, cardLang) are never in the file.
import { PROBLEMS } from './problems.data.js';
import { TOPICS } from './catalog.js';
import { isValidDay, toDayString, eachDay } from './dates.js';
import { MAX_NOTE_CHARS, isValidNoteKey } from './notes.js';

export const BACKUP_APP = 'dsa-streak';
export const BACKUP_VERSION = 2;
const READABLE_VERSIONS = [1, 2];
export const BACKUP_REMINDER_DAYS = 14;
const THEMES = ['system', 'light', 'dark'];
const ISO_START = /^\d{4}-\d{2}-\d{2}T/;

const DEFAULT_VALID_IDS = new Set(PROBLEMS.map((p) => p.id));
const TOPIC_NAMES = new Set(TOPICS.map((t) => t.name));

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isInteger = (value) => typeof value === 'number' && Number.isInteger(value);
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const show = (value) => {
  const text = typeof value === 'string' ? JSON.stringify(value) : String(JSON.stringify(value));
  return text.length > 40 ? `${text.slice(0, 37)}...` : text;
};

// 'dsa-streak-backup-2026-06-10.json' for a Date (the phone's local day).
export function backupFileName(date) {
  return `dsa-streak-backup-${toDayString(date)}.json`;
}

// Turns the notes into the file's list, sorted by key. `notes` is the app's notes object
// ({ 'c:21': { text, updatedAt } }); a ready-made list of { key, text, updatedAt } works too.
// Keys are compared as plain text (not with a language-aware sort), so the order is the same on every phone.
function notesToList(notes) {
  const list = Array.isArray(notes)
    ? notes.map((n) => ({ key: n.key, text: n.text, updatedAt: n.updatedAt }))
    : Object.entries(notes).map(([key, n]) => ({ key, text: n.text, updatedAt: n.updatedAt }));
  return list.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

// Makes the backup object. `now` is a time in milliseconds.
// lastBackupAt inside the file is the export time itself, so a restored phone remembers it.
export function buildBackup({ solves, settings, notes = {} }, now) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date(now).toISOString(),
    settings: {
      goalHistory: settings.goalHistory.map((e) => ({ from: e.from, goal: e.goal })),
      theme: settings.theme,
      currentTopic: settings.currentTopic ?? null,
      currentProblemId: settings.currentProblemId ?? null,
      skippedIds: [...(settings.skippedIds ?? [])],
      lastBackupAt: now,
    },
    solves: solves.map((s) => ({ problemId: s.problemId, day: s.day, at: s.at })),
    notes: notesToList(notes),
  };
}

// Checks goalHistory. Pushes readable messages into `errors`.
function checkGoalHistory(history, errors) {
  if (!Array.isArray(history)) {
    errors.push('Settings: goalHistory must be a list.');
    return;
  }
  if (history.length === 0) {
    errors.push('Settings: goalHistory is empty (it needs at least one entry).');
    return;
  }
  let previous = null;
  history.forEach((entry, i) => {
    const name = `Settings: goalHistory entry ${i + 1}`;
    if (!isObject(entry)) {
      errors.push(`${name} is not an object.`);
      previous = null;
      return;
    }
    const dayOk = typeof entry.from === 'string' && isValidDay(entry.from);
    if (!dayOk) errors.push(`${name} has an invalid date ${show(entry.from)} (use YYYY-MM-DD).`);
    if (!isInteger(entry.goal) || entry.goal < 1 || entry.goal > 3) {
      errors.push(`${name} has goal ${show(entry.goal)}, but the goal must be 1, 2 or 3.`);
    }
    if (dayOk) {
      if (previous !== null && entry.from <= previous) {
        errors.push(`${name} (${entry.from}) is not after the entry before it: goalHistory must be sorted by date, oldest first.`);
      }
      previous = entry.from;
    }
  });
}

// Checks the settings object.
function checkSettings(settings, validIds, errors) {
  if (!isObject(settings)) {
    errors.push('Settings are missing or are not an object.');
    return;
  }
  if (!THEMES.includes(settings.theme)) {
    errors.push(`Settings: theme is ${show(settings.theme)}, but it must be "system", "light" or "dark".`);
  }
  const topic = settings.currentTopic;
  if (topic !== null && !(typeof topic === 'string' && TOPIC_NAMES.has(topic))) {
    errors.push(`Settings: currentTopic ${show(topic)} is not a topic of this list (use a topic name or null).`);
  }
  const last = settings.lastBackupAt;
  if (last !== undefined && last !== null && !isNumber(last)) {
    errors.push(`Settings: lastBackupAt is ${show(last)}, but it must be a number or null.`);
  }
  // Older backups have no currentProblemId / skippedIds: that is fine (they count as null / none).
  const pointer = settings.currentProblemId;
  if (pointer !== undefined && pointer !== null && !(isInteger(pointer) && validIds.has(pointer))) {
    errors.push(`Settings: currentProblemId ${show(pointer)} is not a problem number from this list (use a number or null).`);
  }
  const skipped = settings.skippedIds;
  if (skipped !== undefined) {
    if (!Array.isArray(skipped)) {
      errors.push('Settings: skippedIds must be a list.');
    } else {
      const seenSkipped = new Set();
      for (const id of skipped) {
        if (!isInteger(id) || !validIds.has(id)) errors.push(`Settings: skippedIds has ${show(id)}, which is not a problem number from this list.`);
        else if (seenSkipped.has(id)) errors.push(`Settings: skippedIds has #${id} more than once.`);
        else seenSkipped.add(id);
      }
    }
  }
  checkGoalHistory(settings.goalHistory, errors);
}

// Checks the solves list.
function checkSolves(solves, validIds, errors) {
  if (!Array.isArray(solves)) {
    errors.push('Solves are missing or are not a list.');
    return;
  }
  const seen = new Set();
  solves.forEach((solve, i) => {
    const name = `Solve ${i + 1}`;
    if (!isObject(solve)) {
      errors.push(`${name} is not an object.`);
      return;
    }
    if (!isInteger(solve.problemId) || !validIds.has(solve.problemId)) {
      errors.push(`${name}: problemId ${show(solve.problemId)} is not a problem number from this list.`);
    } else if (seen.has(solve.problemId)) {
      errors.push(`${name}: problem #${solve.problemId} appears more than once.`);
    } else {
      seen.add(solve.problemId);
    }
    if (typeof solve.day !== 'string' || !isValidDay(solve.day)) {
      errors.push(`${name}: day ${show(solve.day)} is not a valid date (use YYYY-MM-DD).`);
    }
    if (!isNumber(solve.at)) {
      errors.push(`${name}: at ${show(solve.at)} must be a number (a time in milliseconds).`);
    }
  });
}

// Checks the notes list (version 2 files only).
function checkNotes(notes, validIds, errors) {
  if (!Array.isArray(notes)) {
    errors.push('Notes are missing or are not a list (a version 2 backup needs a notes list, even an empty one).');
    return;
  }
  const seen = new Set();
  notes.forEach((note, i) => {
    const name = `Note ${i + 1}`;
    if (!isObject(note)) {
      errors.push(`${name} is not an object.`);
      return;
    }
    if (!isValidNoteKey(note.key, validIds)) {
      errors.push(`${name}: key ${show(note.key)} is not a note key of this list (use c: and a problem number, like "c:21", or t: and T plus a number, like "t:T4").`);
    } else if (seen.has(note.key)) {
      errors.push(`${name}: key ${show(note.key)} appears more than once.`);
    } else {
      seen.add(note.key);
    }
    if (typeof note.text !== 'string') {
      errors.push(`${name}: text must be a string.`);
    } else if (note.text.length > MAX_NOTE_CHARS) {
      errors.push(`${name}: text is ${note.text.length} characters long, but a note can have at most ${MAX_NOTE_CHARS}.`);
    }
    if (!isNumber(note.updatedAt)) {
      errors.push(`${name}: updatedAt ${show(note.updatedAt)} must be a number (a time in milliseconds).`);
    }
  });
}

// Checks a parsed backup. Returns { ok, errors } with EVERY problem found, as readable text.
// `validIds` is only for tests (a Set or list of allowed problem numbers).
export function validateBackup(data, validIds = DEFAULT_VALID_IDS) {
  const errors = [];
  const ids = validIds instanceof Set ? validIds : new Set(validIds);
  if (!isObject(data)) {
    return { ok: false, errors: ['This file is not a DSA Streak backup (the top level must be an object).'] };
  }
  if (data.app !== BACKUP_APP) {
    errors.push(`This is not a DSA Streak backup: app is ${show(data.app)}, expected "${BACKUP_APP}".`);
  }
  if (!READABLE_VERSIONS.includes(data.version)) {
    errors.push(`Unsupported backup version ${show(data.version)}: this app reads versions ${READABLE_VERSIONS.join(' and ')}.`);
  }
  if (typeof data.exportedAt !== 'string' || !ISO_START.test(data.exportedAt) || Number.isNaN(Date.parse(data.exportedAt))) {
    errors.push(`exportedAt ${show(data.exportedAt)} is not a valid date and time.`);
  }
  checkSettings(data.settings, ids, errors);
  checkSolves(data.solves, ids, errors);
  // Only a version 2 file has notes. A version 1 file is never checked for them
  // (if it happens to carry a "notes" field anyway, that field is ignored).
  if (data.version === 2) checkNotes(data.notes, ids, errors);
  return { ok: errors.length === 0, errors };
}

// Reads backup TEXT (what is inside the file). Returns { ok, errors, data }.
export function parseBackup(text, validIds) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['This file is not valid JSON, so it cannot be a DSA Streak backup.'], data: null };
  }
  const result = validateBackup(data, validIds);
  return { ...result, data: result.ok ? data : null };
}

// A VALID backup -> the data the app stores: { solves, settings, notes }. Unknown fields are dropped.
// notes is a list of { key, text, updatedAt } for a version 2 file, and undefined for a version 1 file.
// undefined means "this file says nothing about notes", so the restore keeps the notes already on the phone.
// A note with empty or blank text is left out: saving a blank note deletes it, so the app never stores one.
export function backupToState(backup) {
  const s = backup.settings;
  return {
    solves: backup.solves.map((x) => ({ problemId: x.problemId, day: x.day, at: x.at })),
    settings: {
      goalHistory: s.goalHistory.map((e) => ({ from: e.from, goal: e.goal })),
      theme: s.theme,
      currentTopic: s.currentTopic,
      currentProblemId: s.currentProblemId ?? null,
      skippedIds: Array.isArray(s.skippedIds) ? [...s.skippedIds] : [],
      lastBackupAt: typeof s.lastBackupAt === 'number' ? s.lastBackupAt : null,
    },
    notes: backup.version === 2
      ? backup.notes
        .filter((n) => n.text.trim() !== '')
        .map((n) => ({ key: n.key, text: n.text, updatedAt: n.updatedAt }))
      : undefined,
  };
}

// Should Home nudge you to back up? (Brief D9)
// 14 or more days since the last backup. Never backed up: counted from the oldest solve or the oldest note,
// whichever is older. A note counts from the day it was last saved (updatedAt is the only time it keeps).
// No solves, no notes and no backup: nothing to protect, so no reminder.
// `effectiveToday` is a day text; `lastBackupAt` is a time in milliseconds or null;
// `notes` is the app's notes object ({ 'c:21': { text, updatedAt } }).
export function needsBackupReminder(solves, lastBackupAt, effectiveToday, notes = {}) {
  let reference = null;
  if (typeof lastBackupAt === 'number') {
    reference = toDayString(new Date(lastBackupAt));
  } else {
    const days = [...solves.map((s) => s.day), ...Object.values(notes).map((n) => toDayString(new Date(n.updatedAt)))];
    for (const day of days) if (reference === null || day < reference) reference = day;
  }
  if (reference === null || reference > effectiveToday) return false;
  return eachDay(reference, effectiveToday).length - 1 >= BACKUP_REMINDER_DAYS;
}
