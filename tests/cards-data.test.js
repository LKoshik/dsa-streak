import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  SOURCE_DIR, DATA_FILE, INDEX_FILE,
  CardBuildError, readBlocks, runBlocks, findProblems, buildDeck, renderDataModule, renderIndexModule,
  summarize, formatSummary, buildAll,
} from '../tools/build-cards.js';
import { PROBLEMS } from '../src/core/problems.data.js';
import { TOPICS } from '../src/core/catalog.js';
import { DECK } from '../src/cards/cards.data.js';
import { CARD_IDS, TEMPLATE_IDS, hasCard } from '../src/cards/cards.index.js';

// ---------- a tiny sheet and deck for testing the tool itself ----------

const MINI_SHEET = [
  { id: 1, topic: 'Arrays', subsection: 'Basics', noInSubsection: 1, title: 'One', difficulty: 'Basic' },
  { id: 2, topic: 'Arrays', subsection: 'Basics', noInSubsection: 2, title: 'Two', difficulty: null },
  { id: 3, topic: 'Hashing', subsection: 'Theory', noInSubsection: 1, title: 'Three', difficulty: 'Easy' },
  { id: 4, topic: 'Hashing', subsection: 'Theory', noInSubsection: 2, title: 'Four', difficulty: 'Easy' },
];

function rawDeck() {
  return {
    templates: [
      { id: 'T10', name: 'Ten', block: 2, members: [3, 4], useWhen: 'when', pseudo: ['a', 'b'], variants: [{ label: 'v', pseudo: ['x'] }], notes: 'n', bites: { python: null, java: 'j', cpp: '' } },
      { id: 'T2', name: 'Two pattern', block: 1, members: [1], useWhen: 'when', pseudo: ['a'], bites: {} },
    ],
    cards: [
      { id: 3, type: 'mini', block: 2, group: 'B', name: 'Three', question: 'q3', example: 'e3', idea: 'i3', trap: 't3', template: 'T10', bites: { cpp: 'c' } },
      { id: 1, type: 'full', block: 1, group: 'A', name: 'One', question: 'q1', example: '', hint: 'h', signal: 's', brute: 'br', better: 'be', time: 'O(n)', space: 'O(1)', trap: 't1', steps: { lines: ['l'], pseudo: ['p'] }, template: 'T2', bites: { python: 'py' }, check: 'c1' },
      { id: 2, type: 'full', block: 1, group: 'A', name: 'Two', question: 'q2', hint: 'h', brute: 'br', better: 'be', time: 'O(1)', space: 'O(1)', trap: 't2', template: null },
    ],
  };
}

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-cards-'));
}

// Imports generated text as a real module, so the tests see what the app will see.
async function importText(text) {
  const file = path.join(tempDir(), 'module.mjs');
  fs.writeFileSync(file, text);
  return import(pathToFileURL(file).href);
}

// ---------- the build: shape, sorting, filling in ----------

test('buildDeck: sorts, joins topic and subsection from the sheet, drops block and group', () => {
  const deck = buildDeck(rawDeck(), MINI_SHEET);
  assert.deepEqual(deck.cards.map((card) => card.id), [1, 2, 3]);
  assert.deepEqual(deck.templates.map((template) => template.id), ['T2', 'T10'], 'sorted by the number, not as text');
  assert.equal(deck.cards[0].topic, 'Arrays');
  assert.equal(deck.cards[0].subsection, 'Basics');
  assert.equal(deck.cards[2].topic, 'Hashing');
  for (const card of deck.cards) assert.ok(!('block' in card) && !('group' in card));
  for (const template of deck.templates) assert.ok(!('block' in template));
});

test('buildDeck: fills every optional field so no screen has to check', () => {
  const [one, two, three] = buildDeck(rawDeck(), MINI_SHEET).cards;
  assert.deepEqual(Object.keys(one), ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'signal', 'hint', 'brute', 'better', 'time', 'space', 'trap', 'steps', 'template', 'bites', 'check']);
  assert.deepEqual(Object.keys(three), ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'idea', 'trap', 'steps', 'template', 'bites', 'check']);
  // card 2 had no example, signal, steps, bites or check
  assert.equal(two.example, '');
  assert.equal(two.signal, '');
  assert.equal(two.check, '');
  assert.deepEqual(two.steps, { lines: [], pseudo: [] });
  assert.deepEqual(two.bites, {});
  assert.equal(two.template, null);
  // things that were there are kept, including check
  assert.equal(one.check, 'c1');
  assert.deepEqual(one.steps, { lines: ['l'], pseudo: ['p'] });
  assert.equal(three.template, 'T10');
});

test('buildDeck: bites keep only languages with a real text, in python, java, cpp order', () => {
  const raw = rawDeck();
  raw.cards[0].bites = { cpp: 'c', java: 'j', python: null };
  const deck = buildDeck(raw, MINI_SHEET);
  assert.deepEqual(Object.keys(deck.cards[2].bites), ['java', 'cpp']);
  const ten = deck.templates.find((template) => template.id === 'T10');
  assert.deepEqual(ten.bites, { java: 'j' }, 'null and empty trap texts are dropped');
});

test('buildDeck: a template gets the topic of its first member and every optional field', () => {
  const { templates } = buildDeck(rawDeck(), MINI_SHEET);
  const two = templates.find((template) => template.id === 'T2');
  const ten = templates.find((template) => template.id === 'T10');
  assert.deepEqual(Object.keys(ten), ['id', 'name', 'topic', 'members', 'useWhen', 'pseudo', 'variants', 'notes', 'bites']);
  assert.equal(ten.topic, 'Hashing');
  assert.deepEqual(two.variants, []);
  assert.equal(two.notes, '');
  assert.deepEqual(two.bites, {});
  assert.deepEqual(ten.members, [3, 4]);
});

test('buildDeck: the output is plain data and does not change the input', () => {
  const raw = rawDeck();
  const before = JSON.stringify(raw);
  const deck = buildDeck(raw, MINI_SHEET);
  assert.equal(JSON.stringify(raw), before);
  deck.cards[0].steps.lines.push('changed');
  assert.equal(JSON.stringify(raw), before);
});

test('the output does not depend on the order the blocks listed things in', () => {
  const a = rawDeck();
  const b = rawDeck();
  b.cards.reverse();
  b.templates.reverse();
  assert.equal(renderDataModule(buildDeck(a, MINI_SHEET)), renderDataModule(buildDeck(b, MINI_SHEET)));
  assert.equal(renderDataModule(buildDeck(a, MINI_SHEET)), renderDataModule(buildDeck(a, MINI_SHEET)));
});

// ---------- the integrity checks ----------

function problemsFor(change) {
  const raw = rawDeck();
  change(raw);
  return findProblems(raw, MINI_SHEET);
}

test('findProblems: a good deck has none', () => {
  assert.deepEqual(findProblems(rawDeck(), MINI_SHEET), []);
});

test('findProblems: duplicate card id', () => {
  const errors = problemsFor((raw) => raw.cards.push({ ...raw.cards[0] }));
  assert.ok(errors.some((line) => /Card #3.*more than once/.test(line)), errors.join('\n'));
});

test('findProblems: duplicate template id', () => {
  const errors = problemsFor((raw) => raw.templates.push({ ...raw.templates[1] }));
  assert.ok(errors.some((line) => /Template T2.*more than once/.test(line)), errors.join('\n'));
});

test('findProblems: a card id that is not a sheet problem', () => {
  const errors = problemsFor((raw) => { raw.cards[0].id = 99; raw.cards[0].name = 'Three'; });
  assert.ok(errors.some((line) => /Card #99 is not a problem on the sheet/.test(line)), errors.join('\n'));
});

test('findProblems: a card name that differs from the sheet title', () => {
  const errors = problemsFor((raw) => { raw.cards[0].name = 'Tree'; });
  assert.ok(errors.some((line) => /Card #3.*"Tree".*"Three"/.test(line)), errors.join('\n'));
});

test('findProblems: a template member that is not a sheet problem', () => {
  const errors = problemsFor((raw) => { raw.templates[0].members.push(77); });
  assert.ok(errors.some((line) => /Template T10.*77.*not a problem on the sheet/.test(line)), errors.join('\n'));
});

test('findProblems: a card whose template does not exist', () => {
  const errors = problemsFor((raw) => { raw.cards[0].template = 'T99'; });
  assert.ok(errors.some((line) => /Card #3.*"T99".*does not exist/.test(line)), errors.join('\n'));
});

test('findProblems: a missing required field, for each type', () => {
  const fullErrors = problemsFor((raw) => { delete raw.cards[1].better; raw.cards[2].trap = '  '; });
  assert.ok(fullErrors.some((line) => /Card #1.*"better"/.test(line)), fullErrors.join('\n'));
  const miniErrors = problemsFor((raw) => { delete raw.cards[0].idea; });
  assert.ok(miniErrors.some((line) => /Card #3 \(mini\).*"idea"/.test(line)), miniErrors.join('\n'));
  const blank = problemsFor((raw) => { raw.cards[1].time = ''; });
  assert.ok(blank.some((line) => /Card #1.*"time"/.test(line)), 'an empty text counts as missing');
});

test('findProblems: other mistakes are reported too (type, unknown field, bad bites, bad steps)', () => {
  const errors = problemsFor((raw) => {
    raw.cards[0].type = 'tiny';
    raw.cards[1].extra = 'oops';
    raw.cards[2].bites = { rust: 'x' };
    raw.cards[2].steps = { lines: 'not a list' };
    raw.templates[0].pseudo = [];
    raw.templates[1].id = 'X5';
  });
  const text = errors.join('\n');
  assert.match(text, /Card #3.*"tiny"/);
  assert.match(text, /Card #1.*unknown field "extra"/);
  assert.match(text, /Card #2.*"rust"/);
  assert.match(text, /Card #2.*"steps"/);
  assert.match(text, /Template T10.*"pseudo"/);
  assert.match(text, /needs an id like "T4"/);
});

test('buildDeck: fails loudly and lists EVERY problem, not just the first', () => {
  const raw = rawDeck();
  raw.cards[0].name = 'Wrong';
  raw.cards[1].template = 'T99';
  raw.templates[0].members.push(77);
  assert.throws(() => buildDeck(raw, MINI_SHEET), (error) => {
    assert.ok(error instanceof CardBuildError);
    assert.equal(error.errors.length, 3);
    for (const part of ['Card #3', 'Card #1', 'Template T10']) assert.ok(error.message.includes(part), `message should mention ${part}`);
    assert.match(error.message, /3 problems/);
    return true;
  });
});

test('findProblems: a deck without the two lists is one clear error', () => {
  assert.equal(findProblems({}, MINI_SHEET).length, 1);
  assert.equal(findProblems(null, MINI_SHEET).length, 1);
});

// ---------- running the blocks ----------

test('runBlocks: runs the blocks in order in one sandbox where window is the sandbox', () => {
  const raw = runBlocks([
    { name: 'a.js', code: 'window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] }; const SHARED = 1; window.DSA_DECK.templates.push({ id: "T1", members: [1] });' },
    { name: 'b.js', code: '(function () { window.DSA_DECK.templates[0].members.push(2); window.DSA_DECK.cards.push({ id: 5 }); })();' },
  ]);
  assert.deepEqual(raw, { templates: [{ id: 'T1', members: [1, 2] }], cards: [{ id: 5 }] });
  // plain objects from this realm, so assert.deepEqual-style checks work
  assert.equal(Object.getPrototypeOf(raw), Object.prototype);
  assert.equal(Object.getPrototypeOf(raw.cards), Array.prototype);
});

test('runBlocks: a block that throws is reported with its file name', () => {
  assert.throws(
    () => runBlocks([{ name: 'bad.js', code: 'throw new Error("boom")' }]),
    (error) => error instanceof CardBuildError && /bad\.js.*boom/.test(error.message),
  );
});

test('runBlocks: nothing creating window.DSA_DECK is an error', () => {
  assert.throws(() => runBlocks([{ name: 'empty.js', code: '1 + 1' }]), CardBuildError);
});

test('readBlocks: reads the files in the order of order.json', () => {
  const dir = tempDir();
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify(['b.js', 'a.js']));
  fs.writeFileSync(path.join(dir, 'a.js'), 'A');
  fs.writeFileSync(path.join(dir, 'b.js'), 'B');
  assert.deepEqual(readBlocks(dir), [{ name: 'b.js', code: 'B' }, { name: 'a.js', code: 'A' }]);
});

test('readBlocks: a listed file that is missing, an unlisted file and a repeated name are all reported', () => {
  const dir = tempDir();
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify(['a.js', 'a.js', 'gone.js']));
  fs.writeFileSync(path.join(dir, 'a.js'), 'A');
  fs.writeFileSync(path.join(dir, 'extra.js'), 'X');
  assert.throws(() => readBlocks(dir), (error) => {
    assert.match(error.message, /gone\.js/);
    assert.match(error.message, /extra\.js.*not in order\.json/);
    assert.match(error.message, /a\.js more than once/);
    return true;
  });
});

test('readBlocks: a missing or broken order.json is an error', () => {
  const empty = tempDir();
  assert.throws(() => readBlocks(empty), /order\.json is missing/);
  const bad = tempDir();
  fs.writeFileSync(path.join(bad, 'order.json'), '{ nope');
  assert.throws(() => readBlocks(bad), /not valid JSON/);
  const wrong = tempDir();
  fs.writeFileSync(path.join(wrong, 'order.json'), JSON.stringify(['../x.js']));
  assert.throws(() => readBlocks(wrong), /list of block file names/);
});

// ---------- the two generated files ----------

test('renderDataModule: header, one card or template per line, and it loads as a module', async () => {
  const deck = buildDeck(rawDeck(), MINI_SHEET);
  const text = renderDataModule(deck);
  assert.ok(text.startsWith('// GENERATED FILE - do not edit.\n'));
  const lines = text.split('\n');
  assert.equal(lines.filter((line) => line.startsWith('    {"id":')).length, deck.cards.length + deck.templates.length);
  assert.ok(text.endsWith('\n'));
  assert.deepEqual((await importText(text)).DECK, deck);
});

test('renderDataModule: an empty list still gives a valid file', async () => {
  const module = await importText(renderDataModule({ cards: [], templates: [] }));
  assert.deepEqual(module.DECK, { cards: [], templates: [] });
});

test('renderIndexModule: ids, template ids and hasCard', async () => {
  const deck = buildDeck(rawDeck(), MINI_SHEET);
  const text = renderIndexModule(deck);
  assert.ok(text.startsWith('// GENERATED FILE - do not edit.\n'));
  const module = await importText(text);
  assert.deepEqual(module.CARD_IDS, [1, 2, 3]);
  assert.deepEqual(module.TEMPLATE_IDS, ['T2', 'T10']);
  assert.equal(module.hasCard(2), true);
  assert.equal(module.hasCard(4), false);
  assert.equal(module.hasCard('2'), false, 'ids are numbers');
});

test('summarize: counts cards, patterns, topics, missing cards and check remarks', () => {
  const summary = summarize(buildDeck(rawDeck(), MINI_SHEET), MINI_SHEET);
  assert.equal(summary.cards, 3);
  assert.equal(summary.patterns, 2);
  assert.deepEqual(summary.perTopic, [{ topic: 'Arrays', cards: 2, problems: 2 }, { topic: 'Hashing', cards: 1, problems: 2 }]);
  assert.equal(summary.sheetProblems, 4);
  assert.equal(summary.withoutCard, 1);
  assert.equal(summary.withCheck, 1);
  const text = formatSummary(summary);
  assert.match(text, /Cards: 3/);
  assert.match(text, /Patterns: 2/);
  assert.match(text, /Hashing: 1 of 2/);
  assert.match(text, /no card: 1 of 4/);
  assert.match(text, /check remark: 1/);
});

// ---------- the real sources and the committed files ----------

test('sources: order.json lists exactly the block files in tools/source/cards', () => {
  const order = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'order.json'), 'utf8'));
  const onDisk = fs.readdirSync(SOURCE_DIR).filter((name) => name.endsWith('.js')).sort();
  assert.deepEqual([...order].sort(), onDisk);
  assert.equal(new Set(order).size, order.length);
});

test('the committed generated files are exactly what the tool produces from the sources now', () => {
  const { dataText, indexText } = buildAll();
  const hint = ' (run: npm run cards, and commit the result)';
  assert.equal(fs.readFileSync(DATA_FILE, 'utf8'), dataText, 'src/cards/cards.data.js is out of date' + hint);
  assert.equal(fs.readFileSync(INDEX_FILE, 'utf8'), indexText, 'src/cards/cards.index.js is out of date' + hint);
});

test('both generated files start with the GENERATED FILE header', () => {
  for (const file of [DATA_FILE, INDEX_FILE]) {
    assert.ok(fs.readFileSync(file, 'utf8').startsWith('// GENERATED FILE - do not edit.\n'), file);
  }
});

test('the real sources pass every integrity check', () => {
  assert.deepEqual(findProblems(runBlocks(readBlocks()), PROBLEMS), []);
});

// ---------- the deck itself (no fixed counts: the deck will grow) ----------

const problemById = new Map(PROBLEMS.map((problem) => [problem.id, problem]));
const templateById = new Map(DECK.templates.map((template) => [template.id, template]));
const isText = (value) => typeof value === 'string';
const isTextList = (value) => Array.isArray(value) && value.every(isText);

test('deck: there are cards and patterns, and the lists are sorted with no repeats', () => {
  assert.ok(DECK.cards.length > 0);
  assert.ok(DECK.templates.length > 0);
  const ids = DECK.cards.map((card) => card.id);
  assert.deepEqual(ids, [...ids].sort((a, b) => a - b));
  assert.equal(new Set(ids).size, ids.length);
  const numbers = DECK.templates.map((template) => Number(template.id.slice(1)));
  assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
  assert.equal(new Set(numbers).size, numbers.length);
});

test('deck: every card id is a real problem, with the sheet topic, subsection and title', () => {
  for (const card of DECK.cards) {
    const problem = problemById.get(card.id);
    assert.ok(problem, `card ${card.id} is not a sheet problem`);
    assert.equal(card.topic, problem.topic, `card ${card.id} topic`);
    assert.equal(card.subsection, problem.subsection, `card ${card.id} subsection`);
    assert.equal(card.name, problem.title, `card ${card.id} name`);
  }
});

test('deck: every card has exactly the fields for its type, filled in', () => {
  const FULL = ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'signal', 'hint', 'brute', 'better', 'time', 'space', 'trap', 'steps', 'template', 'bites', 'check'];
  const MINI = ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'idea', 'trap', 'steps', 'template', 'bites', 'check'];
  for (const card of DECK.cards) {
    assert.ok(card.type === 'full' || card.type === 'mini', `card ${card.id} type`);
    assert.deepEqual(Object.keys(card), card.type === 'full' ? FULL : MINI, `card ${card.id} fields`);
    const texts = card.type === 'full' ? ['name', 'question', 'hint', 'brute', 'better', 'time', 'space', 'trap'] : ['name', 'question', 'idea', 'trap'];
    for (const field of texts) assert.ok(isText(card[field]) && card[field].trim() !== '', `card ${card.id} ${field}`);
    for (const field of ['example', 'check', ...(card.type === 'full' ? ['signal'] : [])]) assert.ok(isText(card[field]), `card ${card.id} ${field} is text`);
    assert.ok(isTextList(card.steps.lines) && isTextList(card.steps.pseudo), `card ${card.id} steps`);
    assert.deepEqual(Object.keys(card.steps), ['lines', 'pseudo']);
    assert.ok(card.template === null || templateById.has(card.template), `card ${card.id} template ${card.template}`);
  }
});

test('deck: bites only hold python, java and cpp, each a non-empty text', () => {
  for (const item of [...DECK.cards, ...DECK.templates]) {
    for (const [language, text] of Object.entries(item.bites)) {
      assert.ok(['python', 'java', 'cpp'].includes(language), `${item.id} bites language ${language}`);
      assert.ok(isText(text) && text !== '', `${item.id} ${language} trap`);
    }
  }
});

test('deck: patterns have real members, the topic of the first member, and every field', () => {
  for (const template of DECK.templates) {
    assert.deepEqual(Object.keys(template), ['id', 'name', 'topic', 'members', 'useWhen', 'pseudo', 'variants', 'notes', 'bites']);
    assert.match(template.id, /^T\d+$/);
    assert.ok(template.name.trim() !== '' && template.useWhen.trim() !== '');
    assert.ok(template.members.length > 0);
    assert.equal(new Set(template.members).size, template.members.length, `${template.id} repeats a member`);
    for (const member of template.members) assert.ok(problemById.has(member), `${template.id} member ${member}`);
    assert.equal(template.topic, problemById.get(template.members[0]).topic);
    assert.ok(isTextList(template.pseudo) && template.pseudo.length > 0);
    assert.ok(isText(template.notes));
    for (const variant of template.variants) {
      assert.deepEqual(Object.keys(variant), ['label', 'pseudo']);
      assert.ok(variant.label.trim() !== '' && isTextList(variant.pseudo));
    }
  }
});

test('deck: no card or pattern still has the old block or group fields', () => {
  for (const item of [...DECK.cards, ...DECK.templates]) {
    assert.ok(!('block' in item) && !('group' in item), `${item.id}`);
  }
});

test('deck: topics are real catalog topics (so topicHue works for every card)', () => {
  const names = new Set(TOPICS.map((topic) => topic.name));
  for (const item of [...DECK.cards, ...DECK.templates]) assert.ok(names.has(item.topic), `${item.id} topic ${item.topic}`);
});

test('deck: check remarks are kept in the data', () => {
  const withCheck = DECK.cards.filter((card) => card.check !== '');
  assert.ok(withCheck.length > 0, 'the deck should still carry its author remarks');
  const raw = runBlocks(readBlocks());
  const rawWithCheck = raw.cards.filter((card) => typeof card.check === 'string' && card.check !== '').length;
  assert.equal(withCheck.length, rawWithCheck);
});

// ---------- the index ----------

test('index: CARD_IDS and TEMPLATE_IDS match the deck exactly', () => {
  assert.deepEqual(CARD_IDS, DECK.cards.map((card) => card.id));
  assert.deepEqual(TEMPLATE_IDS, DECK.templates.map((template) => template.id));
});

test('index: hasCard is true for the ids in the deck and false for other problems', () => {
  for (const card of DECK.cards) assert.equal(hasCard(card.id), true);
  const withCard = new Set(CARD_IDS);
  const missing = PROBLEMS.filter((problem) => !withCard.has(problem.id));
  assert.ok(missing.length > 0);
  for (const problem of missing) assert.equal(hasCard(problem.id), false);
  assert.equal(hasCard(0), false);
  assert.equal(hasCard(undefined), false);
});
