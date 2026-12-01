import { defaultSettings } from '../../src/data/db.js';

// A fake storage with the same functions as db.js. `failWrites` makes writes fail.
// `notes` is the notes object, the same shape loadAll gives back: { 'c:21': { text, updatedAt } }.
export function fakeStorage() {
  const fake = {
    solves: [],
    settings: defaultSettings(),
    notes: {},
    failWrites: false,
    openDb: async () => {},
    loadAll: async () => ({
      solves: structuredClone(fake.solves),
      settings: structuredClone(fake.settings),
      notes: structuredClone(fake.notes),
    }),
    putSolve: async (s) => {
      if (fake.failWrites) throw new Error('disk full');
      fake.solves = fake.solves.filter((x) => x.problemId !== s.problemId);
      fake.solves.push({ ...s });
    },
    deleteSolve: async (id) => {
      if (fake.failWrites) throw new Error('disk full');
      fake.solves = fake.solves.filter((x) => x.problemId !== id);
    },
    saveSettings: async (s) => {
      if (fake.failWrites) throw new Error('disk full');
      fake.settings = structuredClone(s);
    },
    // Like the real one: only the three known fields are kept, and the same key replaces the old note.
    putNote: async (note) => {
      if (fake.failWrites) throw new Error('disk full');
      fake.notes[note.key] = { text: note.text, updatedAt: note.updatedAt };
    },
    deleteNote: async (key) => {
      if (fake.failWrites) throw new Error('disk full');
      delete fake.notes[key];
    },
    // Like the real one: `notes` undefined keeps the stored notes, a list replaces them,
    // and anything else is refused before anything changes.
    replaceAll: async ({ solves, settings, notes }) => {
      if (fake.failWrites) throw new Error('disk full');
      if (notes !== undefined && !Array.isArray(notes)) throw new TypeError('notes must be a list');
      fake.solves = structuredClone(solves);
      fake.settings = structuredClone(settings);
      if (notes !== undefined) {
        fake.notes = Object.fromEntries(notes.map((n) => [n.key, { text: n.text, updatedAt: n.updatedAt }]));
      }
    },
    requestPersistence: async () => true,
  };
  return fake;
}
