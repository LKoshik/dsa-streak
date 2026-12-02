// Cards screen logic. Pure code: no screen, no storage, no clock.
// Search, topic filter, grouping by topic, reveal layers, language traps, previous / next, deep links.
import { TOPICS } from '../../core/catalog.js';
import { topicHue } from '../path/model.js';

export const LANGS = [
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
];

// Any value that is not one of the three becomes 'python' (the default).
export function normalizeLang(value) {
  return LANGS.some((l) => l.value === value) ? value : 'python';
}

export function langLabel(lang) {
  return LANGS.find((l) => l.value === lang)?.label ?? 'Python';
}

// ---------- topics and colours ----------

const topicIndex = new Map(TOPICS.map((t, i) => [t.name, i]));

// The hue of a topic: the same colour the Path screen gives it. An unknown topic takes the first colour.
export function hueForTopic(topicName) {
  return topicHue(topicIndex.has(topicName) ? topicIndex.get(topicName) : 0);
}

// Topic names that appear in `items`, in sheet order (topics the sheet does not know come last, first seen first).
export function topicsOf(items) {
  const seen = new Set(items.map((item) => item.topic));
  const known = TOPICS.map((t) => t.name).filter((name) => seen.has(name));
  const unknown = [];
  for (const item of items) {
    if (!topicIndex.has(item.topic) && !unknown.includes(item.topic)) unknown.push(item.topic);
  }
  return [...known, ...unknown];
}

// [{ topic, hue, items }] in sheet order. Items keep the order they came in.
export function groupByTopic(items) {
  return topicsOf(items).map((topic) => ({
    topic,
    hue: hueForTopic(topic),
    items: items.filter((item) => item.topic === topic),
  }));
}

// ---------- search and filter ----------

// "Two  Sum" -> ['two', 'sum'].  A leading # is ignored ("#21" -> '21').
export function searchTokens(query) {
  return String(query ?? '').toLowerCase().replace(/#/g, ' ').split(/\s+/).filter(Boolean);
}

// Every word must match: the id exactly ("21", "t4"), or a piece of the name, topic or subsection.
export function matchesQuery(item, query) {
  const tokens = searchTokens(query);
  if (tokens.length === 0) return true;
  const id = String(item.id).toLowerCase();
  const text = [item.name, item.topic, item.subsection ?? ''].join(' ').toLowerCase();
  return tokens.every((token) => token === id || text.includes(token));
}

// Works for cards and for patterns. topic = null means "all topics".
// solvedIds = a Set of solved problem numbers keeps only the items whose id is in it ("Solved only", cards).
// null (the default) means no such filter.
export function filterItems(items, { query = '', topic = null, solvedIds = null } = {}) {
  return items.filter((item) => (topic === null || item.topic === topic)
    && (solvedIds === null || solvedIds.has(item.id))
    && matchesQuery(item, query));
}

// True when the search or the topic chip narrows the list. "Solved only" is not counted here: it has its own button.
export function hasFilter({ query = '', topic = null } = {}) {
  return topic !== null || searchTokens(query).length > 0;
}

// The problem numbers that are solved, from state.solves ([{ problemId, ... }]). A missing list is an empty set.
export function solvedIdSet(solves) {
  return new Set((Array.isArray(solves) ? solves : []).map((solve) => solve.problemId));
}

// '1 problem' / '5 problems'
export function problemsWord(count) {
  return `${count} ${count === 1 ? 'problem' : 'problems'}`;
}

// ---------- reveal layers (card sheet) ----------

const asText = (value) => (typeof value === 'string' ? value.trim() : '');

// The language trap for one language: '' when there is none. A list of lines is joined.
export function languageTrap(bites, lang) {
  const value = bites ? bites[lang] : undefined;
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join('\n');
  return asText(value);
}

// The layers a card can reveal, in order. A layer with nothing to show is left out.
//   clue  (full cards, only when there is a clue)
//   idea  (full: technique, brute force, better way, time, space.  mini: its idea)
//   trap  (the trap and the trap for this language; left out when both are empty)
//   steps (walk-through lines and pseudocode; left out when both are empty)
// Never includes card.check: that remark is for the author only.
export function buildCardLayers(card, lang) {
  const layers = [];

  const signal = asText(card.signal);
  if (card.type === 'full' && signal) {
    layers.push({ key: 'clue', button: 'Show clue', title: 'Clue', text: signal });
  }

  if (card.type === 'full') {
    const rows = [
      { label: 'Technique', text: asText(card.hint) },
      { label: 'Brute force', text: asText(card.brute) },
      { label: 'The better way', text: asText(card.better) },
      { label: 'Time', text: asText(card.time), cost: true },
      { label: 'Space', text: asText(card.space), cost: true },
    ].filter((row) => row.text !== '');
    if (rows.length > 0) layers.push({ key: 'idea', button: 'Show idea', title: 'Idea', rows });
  } else {
    const idea = asText(card.idea);
    if (idea) layers.push({ key: 'idea', button: 'Show idea', title: 'Idea', rows: [{ label: '', text: idea }] });
  }

  const trap = asText(card.trap);
  const langText = languageTrap(card.bites, lang);
  if (trap || langText) {
    layers.push({
      key: 'trap', button: 'Show trap', title: 'Trap', text: trap,
      langTrap: langText ? { lang, label: langLabel(lang), text: langText } : null,
    });
  }

  const lines = (card.steps?.lines ?? []).map(asText).filter(Boolean);
  const pseudo = [...(card.steps?.pseudo ?? [])].map((l) => String(l ?? ''));
  if (lines.length > 0 || pseudo.some((l) => l.trim() !== '')) {
    layers.push({ key: 'steps', button: 'Walk through it', title: 'Walk through it', lines, pseudo: trimBlankEnds(pseudo) });
  }

  return layers;
}

// Drops empty lines at the start and end of a code block (blank lines in the middle stay).
export function trimBlankEnds(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start += 1;
  while (end > start && lines[end - 1].trim() === '') end -= 1;
  return lines.slice(start, end);
}

// The main button of the card sheet: "Show idea · 2/4", and "Start over" once everything is shown.
// revealed = how many layers are showing now. Returns '' when the card has no layers at all.
export function revealButtonText(layers, revealed) {
  if (layers.length === 0) return '';
  if (revealed >= layers.length) return 'Start over';
  return `${layers[revealed].button} · ${revealed + 1}/${layers.length}`;
}

// Reveal progress for the sheet's bar: 0 to 1.
export function revealProgress(layers, revealed) {
  return layers.length === 0 ? 0 : Math.min(1, revealed / layers.length);
}

// ---------- previous / next ----------

// Previous and next follow the list on the grid. A card that is not in that list
// (opened from a pattern, or by a link) uses the whole deck instead.
export function navigationList(shown, all, id) {
  return shown.some((item) => item.id === id) ? shown : all;
}

// { prev, next } = the neighbouring items, or null at either end.
export function neighbours(list, id) {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return { prev: null, next: null };
  return { prev: list[index - 1] ?? null, next: list[index + 1] ?? null };
}

// ---------- pseudocode ----------

// In pseudocode, // starts a comment. Returns { code, comment }; comment keeps its //.
export function splitComment(line) {
  const text = String(line ?? '');
  const at = text.indexOf('//');
  if (at < 0) return { code: text, comment: '' };
  return { code: text.slice(0, at), comment: text.slice(at) };
}

// ---------- patterns ----------

// "Problems that use it": [{ id, hasCard, name }]. A problem with no card gets no name.
export function memberItems(template, cardsById) {
  return template.members.map((id) => {
    const card = cardsById.get(id);
    return { id, hasCard: Boolean(card), name: card ? card.name : '' };
  });
}

// ---------- deep link ----------

// The address that opens a card: cardHref(21) -> '#/cards/21'. Path and Home use it for their "Open card" buttons.
export function cardHref(id) {
  return `#/cards/${id}`;
}

// '#/cards/21' -> { kind: 'card', id: 21 };  '#/cards/T4' -> { kind: 'pattern', id: 'T4' };  anything else -> null.
export function parseDeepLink(hash) {
  const match = /^#\/cards\/([A-Za-z0-9]+)\/?$/.exec(String(hash ?? ''));
  if (!match) return null;
  const part = match[1];
  if (/^\d+$/.test(part)) return { kind: 'card', id: Number(part) };
  const pattern = /^t(\d+)$/i.exec(part);
  if (pattern) return { kind: 'pattern', id: `T${Number(pattern[1])}` };
  return null;
}
