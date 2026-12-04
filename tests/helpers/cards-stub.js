// A tiny pretend deck in the exact shape from the contract (1.6), for the Cards tests.
// 3 cards:  21 = full card with a clue, 33 = mini card, 26 = full card with a language trap
//           in all three languages and an author-only "check" remark.
// 2 patterns: T1 (with a variant, a Remember text and traps) and T2 (bare: no variants, no notes).
// The real deck is made by Track A; the screen never imports this file, only tests do.

export const CHECK_REMARK = 'AUTHOR ONLY: compare the time bound with the sheet answer';

export const STUB_DECK = {
  cards: [
    {
      id: 21,
      type: 'full',
      topic: 'Arrays',
      subsection: 'FAQs(Medium)',
      name: 'Two Sum',
      question: 'Given a list of numbers and a target, find two different positions whose numbers add up to the target.',
      example: 'nums = [2, 7, 11, 15], target = 9\nanswer: positions 0 and 1',
      trap: 'You may not use the same position twice.',
      steps: {
        lines: ['Walk through the list once.', 'For each number, ask: is my partner already in the map?', 'If not, store this number.'],
        pseudo: ['seen = {}', 'for i, x in items:', '    need = target - x   // the partner we want', '    if need in seen: return seen[need], i', '    seen[x] = i'],
      },
      template: 'T1',
      bites: {},
      check: '',
      signal: 'The question wants a PAIR, and checking every pair is too slow.',
      hint: 'Remember what you have already seen in a hash map.',
      brute: 'Try every pair of positions. Time O(n squared).',
      better: 'One pass with a hash map: look up target minus the current number.',
      time: 'O(n)',
      space: 'O(n)',
    },
    {
      id: 26,
      type: 'full',
      topic: 'Arrays',
      subsection: 'FAQs(Medium)',
      name: 'Next Permutation',
      question: 'Rearrange the numbers into the next bigger arrangement. If there is none, give the smallest one.',
      example: '[1, 2, 3] becomes [1, 3, 2]',
      trap: 'The last arrangement must wrap around to the first.',
      steps: {
        lines: ['Find the first place from the right where the numbers go down.', 'Swap it with the next bigger number on its right.', 'Reverse everything after that place.'],
        pseudo: ['i = n - 2', 'while i >= 0 and a[i] >= a[i + 1]: i -= 1   // find the dip', 'if i >= 0: swap a[i] with the next bigger one on the right', 'reverse a[i + 1:]'],
      },
      template: null,
      bites: {
        python: 'PYTHON-TRAP: a[i + 1:] makes a copy, so reverse it in place with two pointers.',
        java: 'JAVA-TRAP: int[] is passed by reference, but you must write your own reverse.',
        cpp: 'CPP-TRAP: std::next_permutation does the whole job, but the interviewer wants the steps.',
      },
      check: CHECK_REMARK,
      signal: '',
      hint: 'Think about the longest tail that is already in descending order.',
      brute: 'Make every arrangement and sort them. Time O(n! times n).',
      better: 'Find the dip, swap with the next bigger number, reverse the tail.',
      time: 'O(n)',
      space: 'O(1)',
    },
    {
      id: 33,
      type: 'mini',
      topic: 'Hashing',
      subsection: 'Theory',
      name: 'Basic Hashing',
      question: 'Count how many times each number appears in a list, then answer many questions quickly.',
      example: '',
      trap: 'Do not forget numbers that never appear: their count is 0.',
      steps: { lines: [], pseudo: [] },
      template: 'T2',
      bites: {},
      check: '',
      idea: 'Count once into a table, then every question is one lookup.',
    },
  ],
  templates: [
    {
      id: 'T1',
      name: 'Hash map lookup',
      topic: 'Arrays',
      members: [21, 40],
      useWhen: 'You need to find a partner for each item, fast.',
      pseudo: ['seen = {}', 'for each x in items:', '    need = target - x   // the partner we want', '    if need in seen: return the answer', '    seen[x] = position'],
      variants: [{ label: 'Count instead of find', pseudo: ['counts = {}', 'for each x in items:', '    counts[x] += 1'] }],
      notes: 'Check the map BEFORE you add the current item.',
      bites: {
        python: 'T1-PYTHON: dict.get(key, 0) saves an if.',
        java: 'T1-JAVA: HashMap<Integer, Integer> boxes every number.',
        cpp: 'T1-CPP: unordered_map can be slow on adversarial input.',
      },
    },
    {
      id: 'T2',
      name: 'Frequency table',
      topic: 'Hashing',
      members: [33],
      useWhen: 'You must answer many "how many times?" questions.',
      pseudo: ['count = {}', 'for x in items: count[x] += 1'],
      variants: [],
      notes: '',
      bites: {},
    },
  ],
};
