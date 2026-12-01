// Turns the card blocks in tools/source/cards/ into two generated files:
//   src/cards/cards.data.js    the whole deck (big, loaded lazily)
//   src/cards/cards.index.js   the list of ids (tiny, loaded normally)
// Run it with: npm run cards   (build and dev run it for you).
//
// The block files are the old browser scripts from the revision-cards app. Each one writes
// to window.DSA_DECK, so they are run here in a sandbox where "window" is the sandbox itself,
// one after the other in the order of tools/source/cards/order.json (blocks 5 and 7 add
// members to templates made earlier, so the order matters).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { PROBLEMS } from '../src/core/problems.data.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE_DIR = path.join(ROOT, 'tools/source/cards');
export const ORDER_FILE = path.join(SOURCE_DIR, 'order.json');
export const DATA_FILE = path.join(ROOT, 'src/cards/cards.data.js');
export const INDEX_FILE = path.join(ROOT, 'src/cards/cards.index.js');

// The three languages a trap ("bite") can be written for, in the order they are saved.
export const LANGUAGES = ['python', 'java', 'cpp'];

// Fields a block may write. Anything else is reported, so no text is lost without anyone noticing.
// "block" and "group" are old bookkeeping fields: allowed in the source, dropped from the output.
const DROPPED_FIELDS = ['block', 'group'];
const FULL_SOURCE_FIELDS = ['id', 'type', 'name', 'question', 'example', 'signal', 'hint', 'brute', 'better', 'time', 'space', 'trap', 'steps', 'template', 'bites', 'check'];
const MINI_SOURCE_FIELDS = ['id', 'type', 'name', 'question', 'example', 'idea', 'trap', 'steps', 'template', 'bites', 'check'];
const FULL_REQUIRED = ['question', 'hint', 'brute', 'better', 'time', 'space', 'trap'];
const MINI_REQUIRED = ['question', 'idea', 'trap'];
const TEMPLATE_SOURCE_FIELDS = ['id', 'name', 'members', 'useWhen', 'pseudo', 'variants', 'notes', 'bites'];

// The order the fields are written in the generated file (so every card line looks the same).
const FULL_OUTPUT_ORDER = ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'signal', 'hint', 'brute', 'better', 'time', 'space', 'trap', 'steps', 'template', 'bites', 'check'];
const MINI_OUTPUT_ORDER = ['id', 'type', 'topic', 'subsection', 'name', 'question', 'example', 'idea', 'trap', 'steps', 'template', 'bites', 'check'];

// Thrown when the sources have problems. "errors" holds every problem found, one sentence each.
export class CardBuildError extends Error {
  constructor(errors) {
    super(`Card data has ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n` + errors.map((line) => `  - ${line}`).join('\n'));
    this.name = 'CardBuildError';
    this.errors = errors;
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string';
const isFilled = (value) => typeof value === 'string' && value.trim() !== '';
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const templateNumber = (id) => Number(String(id).slice(1));

// ---------- 1. Reading and running the block files ----------

// Reads order.json and the block files it lists. Fails if the list and the folder disagree.
export function readBlocks(sourceDir = SOURCE_DIR) {
  const orderFile = path.join(sourceDir, 'order.json');
  if (!fs.existsSync(orderFile)) throw new CardBuildError([`${orderFile} is missing. It lists the block files in load order.`]);
  let order;
  try {
    order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  } catch (error) {
    throw new CardBuildError([`order.json is not valid JSON: ${error.message}`]);
  }
  if (!Array.isArray(order) || !order.every((name) => isFilled(name) && path.basename(name) === name)) {
    throw new CardBuildError(['order.json must be a list of block file names, like ["block1.js", "block2a.js"].']);
  }

  const errors = [];
  const seen = new Set();
  for (const name of order) {
    if (seen.has(name)) errors.push(`order.json lists ${name} more than once.`);
    seen.add(name);
    if (!fs.existsSync(path.join(sourceDir, name))) errors.push(`order.json lists ${name}, but that file is not in ${sourceDir}.`);
  }
  for (const name of fs.readdirSync(sourceDir).filter((file) => file.endsWith('.js')).sort()) {
    if (!seen.has(name)) errors.push(`${name} is in the source folder but not in order.json, so it would be left out.`);
  }
  if (errors.length) throw new CardBuildError(errors);

  return order.map((name) => ({ name, code: fs.readFileSync(path.join(sourceDir, name), 'utf8') }));
}

// Runs the blocks one after the other in ONE sandbox (like script tags on one page) and
// returns window.DSA_DECK as plain objects: { templates: [...], cards: [...] }.
export function runBlocks(blocks) {
  const sandbox = {};
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  for (const { name, code } of blocks) {
    try {
      new vm.Script(code, { filename: name }).runInContext(context, { timeout: 5000 });
    } catch (error) {
      throw new CardBuildError([`Block ${name} could not run: ${error.message}`]);
    }
  }
  if (!sandbox.DSA_DECK) throw new CardBuildError(['The blocks did not create window.DSA_DECK.']);
  // The round trip through JSON also turns the sandbox's objects into normal ones.
  return JSON.parse(JSON.stringify(sandbox.DSA_DECK));
}

// ---------- 2. Integrity checks ----------

// Looks at the raw deck and returns EVERY problem it finds as a list of sentences (empty = fine).
export function findProblems(raw, problems) {
  const errors = [];
  if (!isObject(raw) || !Array.isArray(raw.cards) || !Array.isArray(raw.templates)) {
    return ['The deck must be an object with a "cards" list and a "templates" list.'];
  }
  const sheet = new Map(problems.map((problem) => [problem.id, problem]));

  // Templates first, because cards point at them.
  const templateIds = new Set();
  raw.templates.forEach((template, index) => {
    const label = isObject(template) && isText(template.id) ? `Template ${template.id}` : `Template number ${index + 1} (in load order)`;
    if (!isObject(template)) {
      errors.push(`${label} is not an object.`);
      return;
    }
    if (!/^T\d+$/.test(template.id)) errors.push(`${label} needs an id like "T4" (the letter T and a number).`);
    else if (templateIds.has(template.id)) errors.push(`${label} appears more than once (duplicate template id).`);
    else templateIds.add(template.id);

    for (const field of ['name', 'useWhen']) {
      if (!isFilled(template[field])) errors.push(`${label} has no "${field}" text.`);
    }
    if (!isTextList(template.pseudo) || template.pseudo.length === 0) errors.push(`${label} needs "pseudo" as a non-empty list of lines.`);
    if (!Array.isArray(template.members) || template.members.length === 0) {
      errors.push(`${label} needs "members" as a non-empty list of problem ids.`);
    } else {
      const seenMembers = new Set();
      for (const member of template.members) {
        if (!sheet.has(member)) errors.push(`${label} has member ${JSON.stringify(member)}, which is not a problem on the sheet.`);
        if (seenMembers.has(member)) errors.push(`${label} lists member ${member} more than once.`);
        seenMembers.add(member);
      }
    }
    if (template.variants !== undefined) {
      if (!Array.isArray(template.variants)) {
        errors.push(`${label} has "variants" that is not a list.`);
      } else {
        template.variants.forEach((variant, v) => {
          if (!isObject(variant) || !isFilled(variant.label) || !isTextList(variant.pseudo) || Object.keys(variant).some((key) => key !== 'label' && key !== 'pseudo')) {
            errors.push(`${label} variant ${v + 1} must be { label, pseudo } with a label and a list of lines.`);
          }
        });
      }
    }
    if (template.notes !== undefined && template.notes !== null && !isText(template.notes)) errors.push(`${label} has "notes" that is not text.`);
    checkBites(template.bites, label, errors);
    for (const key of Object.keys(template)) {
      if (!TEMPLATE_SOURCE_FIELDS.includes(key) && !DROPPED_FIELDS.includes(key)) errors.push(`${label} has an unknown field "${key}".`);
    }
  });

  const cardIds = new Set();
  raw.cards.forEach((card, index) => {
    if (!isObject(card)) {
      errors.push(`Card number ${index + 1} (in load order) is not an object.`);
      return;
    }
    const label = Number.isInteger(card.id) ? `Card #${card.id}` : `Card number ${index + 1} (in load order)`;
    if (!Number.isInteger(card.id)) errors.push(`${label} has no whole-number "id".`);
    else if (cardIds.has(card.id)) errors.push(`${label} appears more than once (duplicate card id).`);
    else cardIds.add(card.id);

    const problem = sheet.get(card.id);
    if (Number.isInteger(card.id) && !problem) errors.push(`${label} is not a problem on the sheet.`);
    if (!isFilled(card.name)) errors.push(`${label} has no "name".`);
    else if (problem && card.name !== problem.title) errors.push(`${label} is named ${JSON.stringify(card.name)} but the sheet title is ${JSON.stringify(problem.title)}.`);

    if (card.type !== 'full' && card.type !== 'mini') {
      errors.push(`${label} has type ${JSON.stringify(card.type)}; it must be "full" or "mini".`);
      return;
    }
    for (const field of card.type === 'full' ? FULL_REQUIRED : MINI_REQUIRED) {
      if (!isFilled(card[field])) errors.push(`${label} (${card.type}) is missing the required field "${field}".`);
    }
    const allowed = card.type === 'full' ? FULL_SOURCE_FIELDS : MINI_SOURCE_FIELDS;
    for (const key of Object.keys(card)) {
      if (!allowed.includes(key) && !DROPPED_FIELDS.includes(key)) errors.push(`${label} (${card.type}) has an unknown field "${key}".`);
    }
    for (const field of ['example', 'signal', 'check']) {
      if (card[field] !== undefined && !isText(card[field])) errors.push(`${label} has "${field}" that is not text.`);
    }
    if (card.steps !== undefined) {
      const ok = isObject(card.steps) && (card.steps.lines === undefined || isTextList(card.steps.lines)) && (card.steps.pseudo === undefined || isTextList(card.steps.pseudo));
      if (!ok) errors.push(`${label} has "steps" that is not { lines: [...], pseudo: [...] } with lists of text lines.`);
    }
    if (card.template !== undefined && card.template !== null) {
      if (!isText(card.template) || !templateIds.has(card.template)) errors.push(`${label} uses template ${JSON.stringify(card.template)}, which does not exist.`);
    }
    checkBites(card.bites, label, errors);
  });
  return errors;
}

// bites is an object with any of python / java / cpp. A null or empty value means "no trap".
function checkBites(bites, label, errors) {
  if (bites === undefined || bites === null) return;
  if (!isObject(bites)) {
    errors.push(`${label} has "bites" that is not an object.`);
    return;
  }
  for (const [language, text] of Object.entries(bites)) {
    if (!LANGUAGES.includes(language)) errors.push(`${label} has a trap for the unknown language ${JSON.stringify(language)} (use python, java or cpp).`);
    else if (text !== null && !isText(text)) errors.push(`${label} has a ${language} trap that is not text.`);
  }
}

// ---------- 3. Building the deck ----------

function cleanBites(bites) {
  const out = {};
  for (const language of LANGUAGES) {
    const text = bites ? bites[language] : undefined;
    if (isText(text) && text !== '') out[language] = text;
  }
  return out;
}

function pick(source, order) {
  const out = {};
  for (const key of order) out[key] = source[key];
  return out;
}

function buildCard(card, problem) {
  const steps = card.steps || {};
  const filled = {
    ...card,
    topic: problem.topic,
    subsection: problem.subsection,
    example: card.example ?? '',
    steps: { lines: [...(steps.lines ?? [])], pseudo: [...(steps.pseudo ?? [])] },
    template: card.template ?? null,
    bites: cleanBites(card.bites),
    check: card.check ?? '',
  };
  if (card.type === 'full') filled.signal = card.signal ?? '';
  return pick(filled, card.type === 'full' ? FULL_OUTPUT_ORDER : MINI_OUTPUT_ORDER);
}

function buildTemplate(template, problems) {
  const first = problems.find((problem) => problem.id === template.members[0]);
  return {
    id: template.id,
    name: template.name,
    topic: first.topic,
    members: [...template.members],
    useWhen: template.useWhen,
    pseudo: [...template.pseudo],
    variants: (template.variants ?? []).map((variant) => ({ label: variant.label, pseudo: [...variant.pseudo] })),
    notes: template.notes ?? '',
    bites: cleanBites(template.bites),
  };
}

// Checks the raw deck (throws a CardBuildError listing every problem) and returns
// { cards, templates }: sorted, with every optional field filled in.
export function buildDeck(raw, problems = PROBLEMS) {
  const errors = findProblems(raw, problems);
  if (errors.length) throw new CardBuildError(errors);
  const byId = new Map(problems.map((problem) => [problem.id, problem]));
  return {
    cards: raw.cards.map((card) => buildCard(card, byId.get(card.id))).sort((a, b) => a.id - b.id),
    templates: raw.templates.map((template) => buildTemplate(template, problems)).sort((a, b) => templateNumber(a.id) - templateNumber(b.id)),
  };
}

// ---------- 4. Writing the two files ----------

const HEADER =
  '// GENERATED FILE - do not edit.\n' +
  '// Made by tools/build-cards.js from tools/source/cards/ (the block files and order.json).\n' +
  '// To change it, edit the block files and run: npm run cards\n';

// One card or template per line, so a change in git shows as a change to that one line.
function renderList(items) {
  if (items.length === 0) return '[]';
  return '[\n' + items.map((item) => `    ${JSON.stringify(item)},`).join('\n') + '\n  ]';
}

export function renderDataModule(deck) {
  return HEADER +
    '// Big (about 600 KB): load it with import(), never with a normal import at the top of a file.\n' +
    'export const DECK = {\n' +
    `  cards: ${renderList(deck.cards)},\n` +
    `  templates: ${renderList(deck.templates)},\n` +
    '};\n';
}

// A list of numbers or strings, many to a line.
function renderRows(values, perLine = 20) {
  const rows = [];
  for (let i = 0; i < values.length; i += perLine) {
    rows.push('  ' + values.slice(i, i + perLine).map((value) => JSON.stringify(value)).join(', ') + ',');
  }
  return rows.length ? '[\n' + rows.join('\n') + '\n]' : '[]';
}

export function renderIndexModule(deck) {
  return HEADER +
    '// Tiny: safe to import normally. The cards themselves are in cards.data.js (loaded lazily).\n' +
    `export const CARD_IDS = ${renderRows(deck.cards.map((card) => card.id))};\n` +
    `export const TEMPLATE_IDS = ${renderRows(deck.templates.map((template) => template.id))};\n\n` +
    'const CARD_ID_SET = new Set(CARD_IDS);\n\n' +
    '// True when the deck has a card for this problem id.\n' +
    'export function hasCard(id) {\n' +
    '  return CARD_ID_SET.has(id);\n' +
    '}\n';
}

// ---------- 5. The summary ----------

export function summarize(deck, problems = PROBLEMS) {
  const topics = new Map();
  for (const problem of problems) {
    if (!topics.has(problem.topic)) topics.set(problem.topic, { topic: problem.topic, cards: 0, problems: 0 });
    topics.get(problem.topic).problems += 1;
  }
  for (const card of deck.cards) topics.get(card.topic).cards += 1;
  const withCard = new Set(deck.cards.map((card) => card.id));
  return {
    cards: deck.cards.length,
    patterns: deck.templates.length,
    perTopic: [...topics.values()],
    sheetProblems: problems.length,
    withoutCard: problems.filter((problem) => !withCard.has(problem.id)).length,
    withCheck: deck.cards.filter((card) => card.check !== '').length,
  };
}

export function formatSummary(summary) {
  const lines = [
    `Cards: ${summary.cards}`,
    `Patterns: ${summary.patterns}`,
    'Cards per topic:',
    ...summary.perTopic.map((row) => `  ${row.topic}: ${row.cards} of ${row.problems}`),
    `Sheet problems with no card: ${summary.withoutCard} of ${summary.sheetProblems}`,
    `Cards with a check remark: ${summary.withCheck}`,
  ];
  return lines.join('\n');
}

// ---------- 6. Putting it together ----------

// Reads the sources, checks them and returns the deck and the exact text of both files.
export function buildAll({ sourceDir = SOURCE_DIR, problems = PROBLEMS } = {}) {
  const deck = buildDeck(runBlocks(readBlocks(sourceDir)), problems);
  return { deck, dataText: renderDataModule(deck), indexText: renderIndexModule(deck) };
}

// Only write the files when this script is run directly (not when a test imports it).
// Nothing is written if a check fails.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { deck, dataText, indexText } = buildAll();
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, dataText);
    fs.writeFileSync(INDEX_FILE, indexText);
    console.log(formatSummary(summarize(deck)));
    console.log(`Wrote ${deck.cards.length} cards and ${deck.templates.length} patterns to src/cards/ (${Math.round(dataText.length / 1024)} KB of data)`);
  } catch (error) {
    if (!(error instanceof CardBuildError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
