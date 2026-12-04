// Notes: the rules for note keys and note size. Pure code: no screen, no storage, no clock.
//
// There is at most ONE note per key. A key is a letter, a colon and an id:
//   c:21  -> the note on revision card 21 (21 is a problem number from the sheet)
//   t:T4  -> the note on pattern T4
// A saved note is { key, text, updatedAt } (updatedAt is a time in milliseconds). Notes are plain text.
import { PROBLEMS } from './problems.data.js';

// The longest note we keep. Counted as text.length, the same way everywhere (saving a note AND
// checking a backup file use the same count, so every note the app saves can also be backed up
// and restored). An emoji counts as 2, because text.length counts UTF-16 units.
export const MAX_NOTE_CHARS = 10000;

const DEFAULT_VALID_IDS = new Set(PROBLEMS.map((p) => p.id));

// Each note has exactly ONE way to be written, so one card can never end up with two notes:
// "c:21" is card 21, but "c:021", "c:+21", "c:21.0", " c:21" and "C:21" are all refused.
// A card number is a whole number from 1 up. A pattern id is a capital T and a whole number
// (T0 is allowed, T04 is not).
const CARD_KEY = /^c:([1-9]\d*)$/;
const PATTERN_KEY = /^t:(T(?:0|[1-9]\d*))$/;

// Joins the two parts: noteKey('c', 21) -> 'c:21', noteKey('t', 'T4') -> 't:T4'.
// It does NOT check anything. A made-up key like noteKey('x', 1) comes out as 'x:1' and is
// turned away later by isValidNoteKey (which is what saveNote and the backup check use).
export function noteKey(kind, id) {
  return `${kind}:${id}`;
}

// Takes a key apart: 'c:21' -> { kind: 'c', id: 21 } (the card id is a NUMBER, like a problem id
// everywhere else), 't:T4' -> { kind: 't', id: 'T4' } (the pattern id is text).
// Returns null when the text is not written the way a key is. It checks the SHAPE only:
// whether card 21 really exists is isValidNoteKey's job.
export function parseNoteKey(key) {
  if (typeof key !== 'string') return null;
  const card = CARD_KEY.exec(key);
  if (card) {
    const id = Number(card[1]);
    // A number too long to count exactly cannot be a real problem number.
    return Number.isSafeInteger(id) ? { kind: 'c', id } : null;
  }
  const pattern = PATTERN_KEY.exec(key);
  if (pattern) return { kind: 't', id: pattern[1] };
  return null;
}

// Is this a key we accept? The shape must be right, and a card key must be a REAL problem number
// from the sheet. Pattern ids are NOT looked up in the deck (the deck is made by a separate part
// of the app), so any T plus a number passes.
// `validIds` is only for tests (a Set of allowed problem numbers).
export function isValidNoteKey(key, validIds = DEFAULT_VALID_IDS) {
  const parsed = parseNoteKey(key);
  if (parsed === null) return false;
  return parsed.kind === 't' || validIds.has(parsed.id);
}
