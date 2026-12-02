// Cards screen logic: search, filter, grouping, reveal layers, language traps, previous / next, deep links.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/core/catalog.js';
import { topicHue } from '../src/features/path/model.js';
import {
  LANGS, normalizeLang, langLabel, hueForTopic, topicsOf, groupByTopic, searchTokens, matchesQuery,
  filterItems, hasFilter, problemsWord, languageTrap, buildCardLayers, trimBlankEnds, revealButtonText,
  revealProgress, navigationList, neighbours, splitComment, memberItems, parseDeepLink, solvedIdSet, cardHref,
} from '../src/features/cards/model.js';
import { STUB_DECK, CHECK_REMARK } from './helpers/cards-stub.js';

const [two, perm, basic] = STUB_DECK.cards;       // 21 full+clue, 26 full+traps+check, 33 mini
const [t1, t2] = STUB_DECK.templates;

test('language: three languages, python is the default, anything else falls back to it', () => {
  assert.deepEqual(LANGS.map((l) => l.value), ['python', 'java', 'cpp']);
  assert.equal(normalizeLang('java'), 'java');
  assert.equal(normalizeLang('cpp'), 'cpp');
  for (const bad of [undefined, null, '', 'rust', 'Java', 3]) assert.equal(normalizeLang(bad), 'python');
  assert.equal(langLabel('cpp'), 'C++');
  assert.equal(langLabel('nope'), 'Python');
});

test('hue: a topic wears the same colour as on the Path screen', () => {
  TOPICS.forEach((topic, i) => assert.equal(hueForTopic(topic.name), topicHue(i)));
  assert.equal(hueForTopic('Not a real topic'), topicHue(0));
});

test('topics: only topics that appear, in sheet order, unknown ones last', () => {
  const items = [{ topic: 'Hashing' }, { topic: 'Mystery' }, { topic: 'Arrays' }, { topic: 'Hashing' }];
  assert.deepEqual(topicsOf(items), ['Arrays', 'Hashing', 'Mystery']);
  assert.deepEqual(topicsOf([]), []);
  assert.deepEqual(topicsOf(STUB_DECK.cards), ['Arrays', 'Hashing']);
});

test('grouping: one group per topic with its hue, items keep their order', () => {
  const groups = groupByTopic(STUB_DECK.cards);
  assert.deepEqual(groups.map((g) => g.topic), ['Arrays', 'Hashing']);
  assert.deepEqual(groups[0].items.map((c) => c.id), [21, 26]);
  assert.deepEqual(groups[1].items.map((c) => c.id), [33]);
  assert.equal(groups[0].hue, hueForTopic('Arrays'));
  assert.deepEqual(groupByTopic([]), []);
});

test('search: words are split, # is ignored, case does not matter', () => {
  assert.deepEqual(searchTokens('  Two   SUM '), ['two', 'sum']);
  assert.deepEqual(searchTokens('#21'), ['21']);
  assert.deepEqual(searchTokens(''), []);
  assert.deepEqual(searchTokens(undefined), []);
});

test('search: matches name, id, topic and subsection', () => {
  assert.ok(matchesQuery(two, 'two sum'));
  assert.ok(matchesQuery(two, 'TWO'));
  assert.ok(matchesQuery(two, '21'));
  assert.ok(matchesQuery(two, '#21'));
  assert.ok(matchesQuery(two, 'arrays'));
  assert.ok(matchesQuery(two, 'faqs'));
  assert.ok(matchesQuery(two, 'arrays sum'), 'every word may match a different field');
  assert.ok(!matchesQuery(two, 'hashing'));
  assert.ok(!matchesQuery(two, '2'), 'an id must match exactly');
  assert.ok(!matchesQuery(two, 'two zebra'), 'every word has to match');
  assert.ok(matchesQuery(two, ''));
  assert.ok(matchesQuery(two, '   '));
});

test('search: patterns match by name, id and topic', () => {
  assert.ok(matchesQuery(t1, 'hash map'));
  assert.ok(matchesQuery(t1, 't1'));
  assert.ok(matchesQuery(t1, 'T1'));
  assert.ok(matchesQuery(t1, 'arrays'));
  assert.ok(!matchesQuery(t1, 't2'));
});

test('filter: query and topic work together; null topic means all', () => {
  assert.deepEqual(filterItems(STUB_DECK.cards).map((c) => c.id), [21, 26, 33]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { topic: 'Arrays' }).map((c) => c.id), [21, 26]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { topic: 'Arrays', query: 'permutation' }).map((c) => c.id), [26]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { topic: 'Hashing', query: 'permutation' }), []);
  assert.deepEqual(filterItems(STUB_DECK.templates, { query: 'frequency' }).map((t) => t.id), ['T2']);
  assert.equal(hasFilter({}), false);
  assert.equal(hasFilter({ query: '  ' }), false);
  assert.equal(hasFilter({ query: 'x' }), true);
  assert.equal(hasFilter({ topic: 'Arrays' }), true);
});

test('words: problem count', () => {
  assert.equal(problemsWord(1), '1 problem');
  assert.equal(problemsWord(0), '0 problems');
  assert.equal(problemsWord(5), '5 problems');
});

test('language trap: only the chosen language, lists are joined, blanks are nothing', () => {
  assert.match(languageTrap(perm.bites, 'python'), /PYTHON-TRAP/);
  assert.match(languageTrap(perm.bites, 'java'), /JAVA-TRAP/);
  assert.match(languageTrap(perm.bites, 'cpp'), /CPP-TRAP/);
  assert.equal(languageTrap({}, 'java'), '');
  assert.equal(languageTrap(undefined, 'java'), '');
  assert.equal(languageTrap({ java: '   ' }, 'java'), '');
  assert.equal(languageTrap({ java: ['one', '', ' two '] }, 'java'), 'one\ntwo');
  assert.equal(languageTrap({ python: 'p' }, 'java'), '');
});

test('layers: a full card with a clue has four, in order', () => {
  const layers = buildCardLayers(two, 'python');
  assert.deepEqual(layers.map((l) => l.key), ['clue', 'idea', 'trap', 'steps']);
  assert.equal(layers[0].text, two.signal);
  const idea = layers[1];
  assert.deepEqual(idea.rows.map((r) => r.label), ['Technique', 'Brute force', 'The better way', 'Time', 'Space']);
  assert.deepEqual(idea.rows.filter((r) => r.cost).map((r) => r.label), ['Time', 'Space']);
  assert.equal(layers[2].text, two.trap);
  assert.equal(layers[2].langTrap, null, 'no language trap when the card has none');
  assert.deepEqual(layers[3].lines, two.steps.lines);
  assert.deepEqual(layers[3].pseudo, two.steps.pseudo);
});

test('layers: no clue means no clue layer', () => {
  assert.deepEqual(buildCardLayers(perm, 'python').map((l) => l.key), ['idea', 'trap', 'steps']);
  assert.deepEqual(buildCardLayers({ ...two, signal: '   ' }, 'python').map((l) => l.key), ['idea', 'trap', 'steps']);
});

test('layers: a mini card shows its idea, then the trap; empty steps are left out', () => {
  const layers = buildCardLayers(basic, 'python');
  assert.deepEqual(layers.map((l) => l.key), ['idea', 'trap']);
  assert.deepEqual(layers[0].rows, [{ label: '', text: basic.idea }]);
});

test('layers: the language trap follows the chosen language and never shows the others', () => {
  for (const [lang, word] of [['python', 'PYTHON-TRAP'], ['java', 'JAVA-TRAP'], ['cpp', 'CPP-TRAP']]) {
    const trap = buildCardLayers(perm, lang).find((l) => l.key === 'trap');
    assert.equal(trap.langTrap.lang, lang);
    assert.match(trap.langTrap.text, new RegExp(word));
    const others = ['PYTHON-TRAP', 'JAVA-TRAP', 'CPP-TRAP'].filter((w) => w !== word);
    for (const other of others) assert.ok(!JSON.stringify(trap).includes(other));
  }
});

test('layers: nothing to show means no layer (trap, steps, idea)', () => {
  const bare = { ...basic, trap: '', idea: '', bites: {} };
  assert.deepEqual(buildCardLayers(bare, 'python'), []);
  const onlyLangTrap = { ...bare, bites: { java: 'J' } };
  assert.deepEqual(buildCardLayers(onlyLangTrap, 'java').map((l) => l.key), ['trap']);
  assert.deepEqual(buildCardLayers(onlyLangTrap, 'python'), [], 'a trap for another language does not count');
  const stepsOnly = { ...bare, steps: { lines: [], pseudo: ['  ', 'x = 1'] } };
  assert.deepEqual(buildCardLayers(stepsOnly, 'python').map((l) => l.key), ['steps']);
  const blankSteps = { ...bare, steps: { lines: ['  '], pseudo: ['', '   '] } };
  assert.deepEqual(buildCardLayers(blankSteps, 'python'), []);
});

test('layers: the author-only check remark is never part of any layer', () => {
  assert.equal(perm.check, CHECK_REMARK);
  for (const lang of ['python', 'java', 'cpp']) {
    assert.ok(!JSON.stringify(buildCardLayers(perm, lang)).includes('AUTHOR ONLY'));
  }
});

test('layers: pseudocode keeps its indentation and inner blank lines, loses blank ends', () => {
  assert.deepEqual(trimBlankEnds(['', '  ', 'a', '', '    b', '   ']), ['a', '', '    b']);
  assert.deepEqual(trimBlankEnds(['', ' ']), []);
  const card = { ...two, steps: { lines: [], pseudo: ['', '    indented', ''] } };
  assert.deepEqual(buildCardLayers(card, 'python').find((l) => l.key === 'steps').pseudo, ['    indented']);
});

test('button text: next layer with n/total, then Start over', () => {
  const layers = buildCardLayers(two, 'python');
  assert.equal(revealButtonText(layers, 0), 'Show clue · 1/4');
  assert.equal(revealButtonText(layers, 1), 'Show idea · 2/4');
  assert.equal(revealButtonText(layers, 2), 'Show trap · 3/4');
  assert.equal(revealButtonText(layers, 3), 'Walk through it · 4/4');
  assert.equal(revealButtonText(layers, 4), 'Start over');
  assert.equal(revealButtonText(layers, 9), 'Start over');
  assert.equal(revealButtonText([], 0), '');
  const mini = buildCardLayers(basic, 'python');
  assert.equal(revealButtonText(mini, 0), 'Show idea · 1/2');
});

test('progress: share of layers shown, between 0 and 1', () => {
  const layers = buildCardLayers(two, 'python');
  assert.equal(revealProgress(layers, 0), 0);
  assert.equal(revealProgress(layers, 2), 0.5);
  assert.equal(revealProgress(layers, 4), 1);
  assert.equal(revealProgress(layers, 7), 1);
  assert.equal(revealProgress([], 0), 0);
});

test('previous and next: neighbours in the list, null at the ends or when not found', () => {
  const list = STUB_DECK.cards;
  assert.deepEqual(neighbours(list, 21), { prev: null, next: perm });
  assert.deepEqual(neighbours(list, 26), { prev: two, next: basic });
  assert.deepEqual(neighbours(list, 33), { prev: perm, next: null });
  assert.deepEqual(neighbours(list, 999), { prev: null, next: null });
  assert.deepEqual(neighbours([], 21), { prev: null, next: null });
});

test('navigation list: the grid list when the card is in it, otherwise the whole deck', () => {
  const shown = [two, basic];
  assert.equal(navigationList(shown, STUB_DECK.cards, 21), shown);
  assert.equal(navigationList(shown, STUB_DECK.cards, 26), STUB_DECK.cards);
  assert.equal(navigationList(STUB_DECK.templates, STUB_DECK.cards, 21), STUB_DECK.cards, 'a patterns grid is not a card list');
});

test('comments: // starts a comment and stays in it', () => {
  assert.deepEqual(splitComment('x = 1'), { code: 'x = 1', comment: '' });
  assert.deepEqual(splitComment('x = 1   // the partner'), { code: 'x = 1   ', comment: '// the partner' });
  assert.deepEqual(splitComment('// whole line'), { code: '', comment: '// whole line' });
  assert.deepEqual(splitComment('a // b // c'), { code: 'a ', comment: '// b // c' });
  assert.deepEqual(splitComment(''), { code: '', comment: '' });
  assert.deepEqual(splitComment(undefined), { code: '', comment: '' });
});

test('pattern members: a button for problems with a card, plain for the rest', () => {
  const byId = new Map(STUB_DECK.cards.map((c) => [c.id, c]));
  assert.deepEqual(memberItems(t1, byId), [
    { id: 21, hasCard: true, name: 'Two Sum' },
    { id: 40, hasCard: false, name: '' },
  ]);
});

test('deep link: card numbers and pattern ids, nothing else', () => {
  assert.deepEqual(parseDeepLink('#/cards/21'), { kind: 'card', id: 21 });
  assert.deepEqual(parseDeepLink('#/cards/21/'), { kind: 'card', id: 21 });
  assert.deepEqual(parseDeepLink('#/cards/T4'), { kind: 'pattern', id: 'T4' });
  assert.deepEqual(parseDeepLink('#/cards/t12'), { kind: 'pattern', id: 'T12' });
  for (const bad of ['#/cards', '#/cards/', '#/path/21', '#/cards/abc', '#/cards/T', '#/cards/21/extra', '', undefined, null]) {
    assert.equal(parseDeepLink(bad), null, String(bad));
  }
});

// ---------- phase E: solved filter and links ----------

test('filterItems: a solvedIds set keeps only solved cards, and combines with topic and search', () => {
  const solved = new Set([21, 33]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { solvedIds: solved }).map((c) => c.id), [21, 33]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { solvedIds: solved, topic: 'Arrays' }).map((c) => c.id), [21]);
  assert.deepEqual(filterItems(STUB_DECK.cards, { solvedIds: solved, query: 'permutation' }), []);
  assert.deepEqual(filterItems(STUB_DECK.cards, { solvedIds: new Set() }), []);
  assert.deepEqual(filterItems(STUB_DECK.cards, { solvedIds: null }).map((c) => c.id), [21, 26, 33]); // null = no filter
});

test('hasFilter: Solved only is not a search or topic filter (it has its own button)', () => {
  assert.equal(hasFilter({ query: '', topic: null, solvedIds: new Set([1]) }), false);
  assert.equal(hasFilter({ topic: 'Arrays' }), true);
});

test('solvedIdSet: problem numbers from state.solves; a missing list is empty', () => {
  assert.deepEqual([...solvedIdSet([{ problemId: 3, day: 'x' }, { problemId: 21 }])].sort((a, b) => a - b), [3, 21]);
  assert.equal(solvedIdSet(undefined).size, 0);
  assert.equal(solvedIdSet(null).size, 0);
});

test('cardHref and parseDeepLink agree: what Open card writes is what the Cards screen reads', () => {
  assert.equal(cardHref(21), '#/cards/21');
  assert.deepEqual(parseDeepLink(cardHref(21)), { kind: 'card', id: 21 });
  assert.deepEqual(parseDeepLink('#/cards/T4'), { kind: 'pattern', id: 'T4' });
});
