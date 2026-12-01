// DSA Streak flashcards, BLOCK 9: Sliding window / two pointers #178 to #189, and Stack / Queue implementation #190 to #197 (#190 skipped, it is a theory title). 19 cards. New templates T16, T17, T18.
// Same deck format as blocks 1 to 8. Pure data, no UI. Card id = sheet problem number.
// Every algorithm here was run against a brute force on random inputs; all traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- new templates ----------
  window.DSA_DECK.templates.push(...[

    {
      "id": "T16",
      "name": "Sliding window (two pointers l and r on one array or string)",
      "block": 9,
      "members": [
        178,
        179,
        180,
        181,
        182,
        183,
        184,
        185
      ],
      "useWhen": "You need the longest or shortest continuous part (subarray / substring), or the best fixed-size part. Words: window, longest, shortest, at most k, contains all. The rule must get EASIER when you cut from the left (for longest) or must be kept by adding on the right (for shortest). Do not use it for sums with negative numbers: use T4.",
      "pseudo": [
        "l = 0; best = 0; state = empty         // state = counts, sum, ...",
        "for r from 0 to n - 1:",
        "    add a[r] to state",
        "    while state is NOT valid:           // the window is too big or too bad",
        "        remove a[l] from state; l++",
        "    best = max(best, r - l + 1)         // a[l..r] is valid here",
        "return best"
      ],
      "variants": [
        {
          "label": "Fixed size w: add the new right item, drop the old left item (#178)",
          "pseudo": [
            "state = first w items; best = value of state",
            "for r from w to n - 1:",
            "    add a[r] to state; remove a[r - w] from state",
            "    best = better(best, value of state)   // window is a[r - w + 1 .. r]"
          ]
        },
        {
          "label": "Longest, no repeats: jump l with a last-seen map, no inner loop (#179)",
          "pseudo": [
            "last = empty map; l = 0; best = 0",
            "for r from 0 to n - 1:",
            "    if a[r] in last: l = max(l, last[a[r]] + 1)   // never move l left",
            "    last[a[r]] = r",
            "    best = max(best, r - l + 1)"
          ]
        },
        {
          "label": "Shortest valid window: shrink WHILE valid and record each time (#184)",
          "pseudo": [
            "l = 0; bestLen = infinity",
            "for r from 0 to n - 1:",
            "    add a[r] to state",
            "    while state is valid:",
            "        bestLen = min(bestLen, r - l + 1)   // record BEFORE you remove",
            "        remove a[l] from state; l++"
          ]
        },
        {
          "label": "Shortest window for a subsequence: find the end, walk back to the start, restart at start + 1 (#185)",
          "pseudo": [
            "i = 0",
            "while i < n:",
            "    move k from i to the right, matching t in order; if t is not finished: stop",
            "    end = k",
            "    move k from end to the left, matching t backwards; start = k   // tightest start",
            "    best = shorter(best, a[start..end])",
            "    i = start + 1                          // NOT end + 1"
          ]
        }
      ],
      "notes": "Why O(n): l and r only move right, so each index enters the window once and leaves once. Order in the loop: add r, then fix the window with l, then record. For LONGEST, the fix is a while that runs while the window is bad. For SHORTEST, the while runs while the window is good, and you record inside it. Test the empty case and the case where no window exists.",
      "bites": {
        "python": "Do not copy the window with a[l:r+1] or list.pop(0) inside the loop: each costs O(n). Keep only the two indexes l and r.",
        "java": "Use int[128] or int[26] for letter counts, not HashMap<Character,Integer>: it is faster and has no null problem.",
        "cpp": "Use vector<int>(128) or array<int,26> for letters. With a map, erase the key when its count is 0 if you use size()."
      }
    },

    {
      "id": "T17",
      "name": "Count subarrays with EXACTLY K: atMost(K) − atMost(K − 1)",
      "block": 9,
      "members": [
        186,
        187,
        188,
        189
      ],
      "useWhen": "Count the subarrays / substrings that have exactly K of something (K different values, sum K, K odd numbers), or that contain all of something. 'At most K' is easy with a window; 'exactly K' is not. Sum with negative numbers: use T4 instead.",
      "pseudo": [
        "atMost(K):",
        "    if K < 0: return 0                  // needed when the answer uses K - 1 and K = 0",
        "    l = 0; total = 0; state = empty",
        "    for r from 0 to n - 1:",
        "        add a[r] to state",
        "        while state has MORE than K: remove a[l] from state; l++",
        "        total += r - l + 1              // every start l..r works for the end r",
        "    return total",
        "answer = atMost(K) - atMost(K - 1)"
      ],
      "variants": [
        {
          "label": "Contains all of them: count by the last-seen index, one pass (#186)",
          "pseudo": [
            "last = [-1, -1, -1]; total = 0           // -1 = not seen yet",
            "for r from 0 to n - 1:",
            "    last[s[r]] = r",
            "    total += min(last) + 1             // starts 0..min(last) all contain all three; -1 adds 0"
          ]
        },
        {
          "label": "Turn the numbers into 0 and 1 first, then it is the same as #187 (#188)",
          "pseudo": [
            "for i from 0 to n - 1: b[i] = 1 if a[i] is odd else 0",
            "answer = atMost(b, K) - atMost(b, K - 1)     // now: binary subarray with sum K"
          ]
        }
      ],
      "notes": "Why the subtraction works: every window with at most K is either exactly K or at most K − 1, never both. So exactly(K) = atMost(K) − atMost(K − 1). Why 'at most' is easy: if a window is good, every smaller window inside it is good too, so a plain window with a while loop finds the left end. For a fixed r, all starts from l to r are good, so add r − l + 1. Cost: two passes, O(n) each.",
      "bites": {
        "java": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long, not int.",
        "cpp": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long long, not int."
      }
    },

    {
      "id": "T18",
      "name": "Build one structure from another (stack from a queue, queue from stacks)",
      "block": 9,
      "members": [
        193,
        194
      ],
      "useWhen": "You must give last-in-first-out with a queue, or first-in-first-out with stacks, using only the other structure's operations. Idea: one structure reverses the order of the other, so move items to put the wanted item where the cheap operation can reach it. Decide which operation pays O(n) (push or pop) and keep the others O(1).",
      "pseudo": [
        "// Stack from ONE queue: keep the newest item at the front",
        "push(x):",
        "    q.add(x)",
        "    repeat size(q) - 1 times: q.add(q.remove())     // old items go behind x",
        "pop(): return q.remove()",
        "top(): return q.front()"
      ],
      "variants": [
        {
          "label": "Queue from TWO stacks: move lazily, only when out is empty (#194)",
          "pseudo": [
            "push(x): in.push(x)",
            "move(): if out is empty: while in is not empty: out.push(in.pop())",
            "pop(): move(); return out.pop()",
            "peek(): move(); return out.top()"
          ]
        }
      ],
      "notes": "Why it works: moving all items from one stack to another reverses their order. Moving through a queue in a circle keeps the order, so rotating a queue puts the newest item first. Cost: stack from a queue makes push O(n). Queue from stacks is O(1) amortized, because each item moves from in to out only once. Common bug in both: moving at the wrong time (rotating a full circle, or moving while out still has items).",
      "bites": {
        "python": "Use collections.deque for the queue (popleft is O(1)). Use a list as a stack, only with append and pop at the end.",
        "cpp": "std::queue::pop() and std::stack::pop() return void: read front() or top() first, then pop."
      }
    }

  ]);

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 9, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 9, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    F(178,
      "SW",
      "Maximum Points You Can Obtain from Cards",
      "cards[i] is the points of card i. You take exactly k cards. Each time you take, you must pick the first card or the last card. Return the biggest total you can get.",
      "[1, 2, 3, 4, 5, 6, 1], k = 3 → 12;   [4, 2, 9], k = 3 → 15",
      "The cards you skip are one block in the middle",
      "take from BOTH ends, exactly k → the cards that stay are one continuous block of n − k",
      "Try every split: i cards from the left and k − i from the right, and add them each time: O(k²). With prefix sums it is O(n).",
      "The k cards you take leave n − k cards in the middle, and those are one continuous block. So answer = total − (the smallest sum of a block of n − k cards). A block of fixed size slides one step at a time: add the new right card, drop the old left card. One pass: O(n). (Other way, also fine: take the first k cards, then give back one left card and take one right card, k times.)",
      "O(n)",
      "O(1)",
      "If k = n, the block size is 0 and there is no first block to sum, so return the total first. Look for the SMALLEST block, not the biggest: the cards outside the block are the ones you take. When you slide to index i, add a[i] and drop a[i − w] (w = n − k), so the block is a[i − w + 1 .. i].",
      [
        "cards = [1, 2, 3, 4, 5, 6, 1], k = 3: total = 22, so keep n − k = 4 cards in a block.",
        "block a[0..3] = [1, 2, 3, 4], sum = 10",
        "block a[1..4] = [2, 3, 4, 5], sum = 14",
        "block a[2..5] = [3, 4, 5, 6], sum = 18",
        "block a[3..6] = [4, 5, 6, 1], sum = 16",
        "smallest block sum = 10 → answer 22 − 10 = 12 ✓",
        "k = n: cards = [4, 2, 9], k = 3 → block size 0 → return total = 15 ✓"
      ],
      [
        "total = sum of cards; w = n - k",
        "if w == 0: return total",
        "cur = sum of cards[0 .. w - 1]; low = cur",
        "for i from w to n - 1:",
        "    cur = cur + cards[i] - cards[i - w]    // slide the block one step",
        "    low = min(low, cur)",
        "return total - low"
      ],
      "T16",
      {},
      "Assumed LeetCode 1423: take exactly k cards from either end; k is between 1 and n."),

    F(179,
      "SW",
      "Longest Substring Without Repeating Characters",
      "Given a string s, return the length of the longest substring (continuous part) that has no repeated character.",
      "\"abcabcbb\" → 3;   \"pwwkew\" → 3",
      "Move l just after the last copy of s[r]",
      "longest substring + all characters different",
      "Check every substring with a set: O(n²) substrings, so O(n²) or O(n³).",
      "Keep a window s[l..r] with no repeats, and last[c] = the last index where c was seen. When s[r] was seen at index j and j ≥ l, the old copy is inside the window, so move l to j + 1. The window has no repeats again, so record r − l + 1. Each r is visited once and l never moves left: O(n).",
      "O(n)",
      "O(1)  (alphabet size)",
      "Use l = max(l, last[c] + 1), not l = last[c] + 1. If the old copy of c is LEFT of l, the plain version moves l back and the window has repeats again. Test \"abba\". Write last[c] = r after you move l. Empty string → 0.",
      [
        "r = 0 'p': l = 0, window \"p\", length 1",
        "r = 1 'w': l = 0, window \"pw\", length 2",
        "r = 2 'w': l = 2, window \"w\", length 1",
        "r = 3 'k': l = 2, window \"wk\", length 2",
        "r = 4 'e': l = 2, window \"wke\", length 3",
        "r = 5 'w': l = 3, window \"kew\", length 3",
        "longest = 3 ✓",
        "\"abba\": the plain version l = last[c] + 1 gives 3, the right answer is 2 ✓"
      ],
      [
        "last = empty map; l = 0; best = 0",
        "for r from 0 to n - 1:",
        "    if s[r] in last: l = max(l, last[s[r]] + 1)   // never move l left",
        "    last[s[r]] = r",
        "    best = max(best, r - l + 1)",
        "return best"
      ],
      "T16",
      {
        "java": "Use int[128] filled with −1 instead of HashMap<Character,Integer>: it is faster, and −1 means 'not seen'.",
        "cpp": "Use vector<int> last(256, -1) and index with (unsigned char)s[r]. Then you do not need an 'in map' test: l = max(l, last[c] + 1) works."
      },
      "Assumed LeetCode 3: any characters, and the substring must have no repeated character at all."),

    F(180,
      "SW",
      "Max Consecutive Ones III",
      "a has only 0 and 1. You may flip at most k zeros to 1. Return the length of the longest block of 1s you can get.",
      "[1, 0, 1, 1, 0, 0, 1], k = 1 → 4;   [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2 → 6",
      "Longest window with at most k zeros",
      "flip at most k zeros + longest block of 1s → window with ≤ k zeros",
      "Try every start and end, count the zeros: O(n²).",
      "Flipping the zeros inside a window is the same as asking: does the window hold at most k zeros? So find the longest window with at most k zeros. Move r right and count zeros. If zeros > k, move l right until zeros ≤ k (when the item that leaves is 0, zeros−−). Then r − l + 1 is a valid length. O(n).",
      "O(n)",
      "O(1)",
      "Test zeros > k, not ≥ k. Lower zeros only when the item that leaves (a[l]) is 0, and do it BEFORE l++. With k = 0 the window can become empty (l = r + 1): length 0 is right when the array has no 1.",
      [
        "r = 0, a[r] = 1: zeros = 0, l = 0, length 1, best 1",
        "r = 1, a[r] = 0: zeros = 1, l = 0, length 2, best 2",
        "r = 2, a[r] = 1: zeros = 1, l = 0, length 3, best 3",
        "r = 3, a[r] = 1: zeros = 1, l = 0, length 4, best 4",
        "r = 4, a[r] = 0: zeros = 1, l = 2 (moved l), length 3, best 4",
        "r = 5, a[r] = 0: zeros = 1, l = 5 (moved l), length 1, best 4",
        "r = 6, a[r] = 1: zeros = 1, l = 5, length 2, best 4",
        "longest = 4 ✓",
        "k = 0, a = [0, 0]: l moves to r + 1 every time, so the length is 0 ✓"
      ],
      [
        "l = 0; zeros = 0; best = 0",
        "for r from 0 to n - 1:",
        "    if a[r] == 0: zeros++",
        "    while zeros > k:",
        "        if a[l] == 0: zeros--",
        "        l++",
        "    best = max(best, r - l + 1)",
        "return best"
      ],
      "T16",
      {},
      "Assumed LeetCode 1004: the array has only 0 and 1, and a flip changes one 0 to 1."),

    F(181,
      "SW",
      "Fruit Into Baskets",
      "fruits[i] is the type of fruit on tree i. You have 2 baskets, and each basket holds ONE type only (any amount). You pick start tree, then move right, taking one fruit from each tree. Stop when a fruit does not fit. Return the most fruit you can pick.",
      "[1, 2, 3, 2, 2] → 4;   [3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4] → 5",
      "Longest subarray with at most 2 different values",
      "2 baskets + keep going right without skipping → longest continuous part with ≤ 2 types",
      "Try every start, and go right while the set has at most 2 types: O(n²).",
      "The fruits you pick are one continuous part of the array with at most 2 types. Keep the count of each type in the window. Add fruits[r]. While there are more than 2 types, remove fruits[l] and move l; delete a type from the map when its count is 0 so the number of types is true. Then record r − l + 1. This is #182 with k = 2. O(n).",
      "O(n)",
      "O(1)  (at most 3 types in the map)",
      "Delete the type when its count reaches 0. If you leave the 0 in the map, the number of types never goes down and l runs too far. The test is types > 2 (more than 2), not ≥ 2.",
      [
        "r = 0, fruit 1: types {1: 1}, l = 0, length 1, best 1",
        "r = 1, fruit 2: types {1: 1, 2: 1}, l = 0, length 2, best 2",
        "r = 2, fruit 3: types {2: 1, 3: 1} → too many, moved l, l = 1, length 2, best 2",
        "r = 3, fruit 2: types {2: 2, 3: 1}, l = 1, length 3, best 3",
        "r = 4, fruit 2: types {2: 3, 3: 1}, l = 1, length 4, best 4",
        "longest = 4 ✓",
        "[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4] → 5 (the part 1, 2, 1, 1, 2) ✓"
      ],
      [
        "count = empty map; l = 0; best = 0",
        "for r from 0 to n - 1:",
        "    count[fruits[r]]++",
        "    while size of count > 2:",
        "        count[fruits[l]]--",
        "        if count[fruits[l]] == 0: remove fruits[l] from count",
        "        l++",
        "    best = max(best, r - l + 1)",
        "return best"
      ],
      "T16",
      {
        "python": "len(Counter) still counts keys with value 0. Use del cnt[x] when the count reaches 0 (or use a plain dict).",
        "java": "Call map.remove(x) when the count reaches 0, or map.size() gives the wrong number of types.",
        "cpp": "Call mp.erase(x) when the count reaches 0, or mp.size() gives the wrong number of types."
      },
      "Assumed LeetCode 904: exactly 2 baskets, you must go right and cannot skip a tree."),

    F(182,
      "SW",
      "Longest Substring With At Most K Distinct Characters",
      "Given a string s and a number k, return the length of the longest substring that has at most k different characters.",
      "\"araaci\", k = 2 → 4;   \"eceba\", k = 2 → 3",
      "Same as the fruit problem, with k baskets",
      "at most k different characters + longest substring",
      "Try every start, and extend while the set has at most k letters: O(n²).",
      "Same idea as #181, with k instead of 2. Keep the count of each letter in the window. Add s[r]. While there are more than k different letters, remove s[l], delete its key when the count is 0, and move l. Record r − l + 1. A shrinking window stays good, which is why moving l right is enough. O(n).",
      "O(n)",
      "O(k)  (at most k + 1 keys)",
      "Delete the key when its count is 0, or the size of the map is wrong. k = 0 → answer 0: the loop empties the window each time. If k is bigger than the number of different letters, the answer is the whole length.",
      [
        "r = 0 'a': counts {'a': 1}, l = 0, length 1, best 1",
        "r = 1 'r': counts {'a': 1, 'r': 1}, l = 0, length 2, best 2",
        "r = 2 'a': counts {'a': 2, 'r': 1}, l = 0, length 3, best 3",
        "r = 3 'a': counts {'a': 3, 'r': 1}, l = 0, length 4, best 4",
        "r = 4 'c': counts {'a': 2, 'c': 1} → too many, moved l, l = 2, length 3, best 4",
        "r = 5 'i': counts {'c': 1, 'i': 1} → too many, moved l, l = 4, length 2, best 4",
        "longest = 4 (\"araa\") ✓",
        "same string: k = 1 → 2; k = 0 → 0; k = 4 → 6 (all letters fit) ✓"
      ],
      [
        "count = empty map; l = 0; best = 0",
        "for r from 0 to n - 1:",
        "    count[s[r]]++",
        "    while size of count > k:",
        "        count[s[l]]--",
        "        if count[s[l]] == 0: remove s[l] from count",
        "        l++",
        "    best = max(best, r - l + 1)",
        "return best"
      ],
      "T16",
      {
        "python": "len(Counter) still counts keys with value 0. Use del cnt[x] when the count reaches 0 (or use a plain dict).",
        "java": "Call map.remove(x) when the count reaches 0, or map.size() gives the wrong number of types.",
        "cpp": "Call mp.erase(x) when the count reaches 0, or mp.size() gives the wrong number of types."
      },
      "Assumed 'at most k' (GeeksforGeeks / LeetCode 340): return the length; k = 0 gives 0; if s has fewer than k kinds, the whole string counts."),

    F(183,
      "SW",
      "Longest Repeating Character Replacement",
      "s has only uppercase letters. In one move you change any letter to any other letter. You may do at most k moves. Return the length of the longest substring that has the same letter everywhere after the moves.",
      "\"AABABBA\", k = 1 → 4;   \"ABAB\", k = 2 → 4",
      "A window is fine if length − most common ≤ k",
      "change at most k letters to make a substring all the same → keep the most common letter, change the rest",
      "For every substring, count the letters and test length − biggest count ≤ k: O(n²) substrings.",
      "In a window, the best plan is to keep the most common letter and change all the others. The number of changes is length − (biggest count). So the window is good when length − biggest count ≤ k. Add s[r]. While the window is bad, remove s[l] and move l. Record r − l + 1. The biggest count comes from the 26 counters, so each step costs 26: O(26 n) = O(n).",
      "O(n)  (26 letters)",
      "O(1)  (26 counters)",
      "Test (window length) − (biggest count) > k, not the whole string length. Lower the count of s[l] BEFORE l++. Faster trick: keep one number maxCount that only grows (never lower it when a letter leaves) and use if instead of while, so the window only slides and never shrinks. It is correct (tested), but it is hard to see why, so learn the 26-counter version first.",
      [
        "r = 0 'A': window \"A\", most common = 1, needs 0 change(s), best 1",
        "r = 1 'A': window \"AA\", most common = 2, needs 0 change(s), best 2",
        "r = 2 'B': window \"AAB\", most common = 2, needs 1 change(s), best 3",
        "r = 3 'A': window \"AABA\", most common = 3, needs 1 change(s), best 4",
        "r = 4 'B': window \"BAB\", most common = 2, needs 1 change(s) (moved l), best 4",
        "r = 5 'B': window \"BABB\", most common = 3, needs 1 change(s), best 4",
        "r = 6 'A': window \"BBA\", most common = 2, needs 1 change(s) (moved l), best 4",
        "longest = 4 ✓"
      ],
      [
        "count = array of 26 zeros; l = 0; best = 0",
        "for r from 0 to n - 1:",
        "    count[s[r]]++",
        "    while (r - l + 1) - max(count) > k:    // too many letters to change",
        "        count[s[l]]--; l++",
        "    best = max(best, r - l + 1)",
        "return best"
      ],
      "T16",
      {
        "java": "Use count[s.charAt(r) − 'A']. The letters are uppercase, so the base is 'A', not 'a'.",
        "cpp": "Use count[s[r] − 'A']. The letters are uppercase, so the base is 'A', not 'a'."
      },
      "Assumed LeetCode 424: only uppercase letters A to Z, and k is the most moves allowed."),

    F(184,
      "SW",
      "Minimum Window Substring",
      "Given strings s and t, return the shortest substring of s that has every character of t, with the right counts (t = \"aa\" needs two a). If there is none, return \"\".",
      "\"ADOBECODEBANC\", t = \"ABC\" → \"BANC\";   \"a\", t = \"aa\" → \"\"",
      "Grow r until t is inside, then shrink l",
      "smallest window that contains all of t (with repeats)",
      "Check every substring against the letter counts of t: O(n²) substrings, each check costs more.",
      "need[c] = how many copies of c the window still wants. It can go below 0 when the window has extra copies. missing = how many needed letters are still not in the window. Add s[r]: if need[s[r]] > 0 it helps, so missing−−; then need[s[r]]−−. When missing = 0 the window is valid. Now shrink: record the length, then give back s[l] with need[s[l]]++. If need[s[l]] is now above 0, a needed letter is lost, so missing++ and the shrink stops. Each letter enters once and leaves once: O(n + m).",
      "O(n + m)",
      "O(1)  (alphabet size)",
      "Test need[s[r]] > 0 BEFORE you do need[s[r]]−−. t can have repeated letters, so a set of letters is wrong: use counts. Record the length inside the shrink loop, before you remove s[l]. If no window was found, return \"\".",
      [
        "s = \"ADOBECODEBANC\", t = \"ABC\"; need A, B, C; missing = 3 at the start.",
        "r = 5 'C': all of t found. Tightest window ending here: \"ADOBEC\" (length 6) → new best",
        "r = 10 'A': all of t found. Tightest window ending here: \"CODEBA\" (length 6), not better",
        "r = 12 'C': all of t found. Tightest window ending here: \"BANC\" (length 4) → new best",
        "answer = \"BANC\" ✓",
        "t has two a: s = \"a\", t = \"aa\" → \"\" (only one a exists) ✓"
      ],
      [
        "need = count of every letter in t; missing = length of t",
        "l = 0; bestLen = infinity; bestStart = 0",
        "for r from 0 to n - 1:",
        "    if need[s[r]] > 0: missing--           // check BEFORE the decrement",
        "    need[s[r]]--",
        "    while missing == 0:                     // window has all of t",
        "        if r - l + 1 < bestLen: bestLen = r - l + 1; bestStart = l",
        "        need[s[l]]++",
        "        if need[s[l]] > 0: missing++        // we lost a needed letter",
        "        l++",
        "if bestLen == infinity: return \"\"",
        "return s[bestStart .. bestStart + bestLen - 1]"
      ],
      "T16",
      {
        "java": "s.substring(start, start + len): the second value is an END index, not a length. Use int[128] for need.",
        "cpp": "s.substr(start, len): the second value is a LENGTH, not an end index. Use vector<int>(128) for need."
      },
      "Assumed LeetCode 76: t can have repeated letters; return \"\" if no window exists; the answer is unique."),

    F(185,
      "SW",
      "Minimum Window Subsequence",
      "Given s1 and s2, return the shortest substring (continuous part) of s1 that has s2 as a SUBSEQUENCE: the letters of s2 appear in order, gaps allowed. If there are many shortest ones, return the one that starts first. If none, return \"\".",
      "\"abcdebdde\", s2 = \"bde\" → \"bcde\";   \"abc\", s2 = \"ca\" → \"\"",
      "Find where s2 ends, then walk back to the start",
      "smallest window + SUBSEQUENCE (order matters, so letter counts do not work)",
      "Test every substring with a subsequence check: O(n²) substrings × O(n) check = O(n³).",
      "Scan right from i, matching s2 in order, until the last letter of s2 matches: that index is end. This window is valid but its left part can be wasted. So walk back from end, matching s2 backwards: the index where the first letter matches is the tightest start. Record end − start + 1. Then restart the scan at start + 1 (a better window can start there). Stop when s2 cannot be matched any more. O(n · m) worst case.",
      "O(n · m)  (n = len(s1), m = len(s2))",
      "O(1)",
      "Restart at start + 1, not end + 1: windows can overlap, and end + 1 skips some (see the bug check in the trace). The backward walk is needed: the forward scan alone does not give the tightest start. Use a strict < when you compare lengths, so the leftmost window stays on ties. If the forward scan cannot finish s2, stop.",
      [
        "scan from i = 0: t ends at index 4; walk back → start 1: \"bcde\" (length 4)",
        "scan from i = 2: t ends at index 8; walk back → start 5: \"bdde\" (length 4)",
        "scan from i = 6: no full match of t any more → stop. answer = \"bcde\" ✓",
        "Bug check: s1 = \"acaa\", s2 = \"aa\": restart at end + 1 gives \"aca\", the right answer is \"aa\" ✓"
      ],
      [
        "i = 0; bestLen = infinity; bestStart = -1",
        "while i < n:",
        "    j = 0; k = i",
        "    while k < n:                            // go right, match s2 in order",
        "        if s1[k] == s2[j]: j++; if j == m: stop this loop",
        "        k++",
        "    if j < m: stop                          // s2 does not fit any more",
        "    end = k; j = m - 1",
        "    while true:                             // go left, match s2 backwards",
        "        if s1[k] == s2[j]: j--; if j < 0: stop this loop",
        "        k--",
        "    start = k",
        "    if end - start + 1 < bestLen: bestLen = end - start + 1; bestStart = start",
        "    i = start + 1                           // NOT end + 1",
        "if bestStart == -1: return \"\"",
        "return s1[bestStart .. bestStart + bestLen - 1]"
      ],
      "T16",
      {
        "java": "s.substring(start, start + len): the second value is an END index, not a length.",
        "cpp": "s.substr(start, len): the second value is a LENGTH, not an end index."
      },
      "Assumed LeetCode 727: shortest window; on a tie the one with the smallest start; \"\" if there is none."),

    F(186,
      "SW",
      "Number of Substrings Containing All Three Characters",
      "s has only the letters a, b and c. Return the number of substrings that have at least one a, one b and one c.",
      "\"abcabc\" → 10;   \"aaacb\" → 3",
      "For each end r, count how many starts work",
      "count substrings that contain ALL of a few kinds → for each end, every start up to a limit works",
      "Check every substring with a set: O(n²) substrings.",
      "Fix the end r. Let last[x] be the last index of x up to r. A substring ending at r has all three letters exactly when it starts at or before min(last[a], last[b], last[c]). So there are min(last) + 1 good starts: add that number for each r. If one letter is not seen yet its last is −1, so min + 1 = 0 and nothing is added. O(n).",
      "O(n)",
      "O(1)",
      "Start last at −1, not 0. Index 0 is a real position, so 0 would mean 'seen at index 0' and you count too much. Add min(last) + 1, not min(last). The total can be big (n(n + 1) / 2): use long if n can be 65,536 or more.",
      [
        "r = 0 'a': last a, b, c = [0, -1, -1], add min + 1 = 0, total = 0",
        "r = 1 'b': last a, b, c = [0, 1, -1], add min + 1 = 0, total = 0",
        "r = 2 'c': last a, b, c = [0, 1, 2], add min + 1 = 1, total = 1",
        "r = 3 'a': last a, b, c = [3, 1, 2], add min + 1 = 2, total = 3",
        "r = 4 'b': last a, b, c = [3, 4, 2], add min + 1 = 3, total = 6",
        "r = 5 'c': last a, b, c = [3, 4, 5], add min + 1 = 4, total = 10 ✓",
        "Bug check: start last at 0 instead of −1: \"abcabc\" gives 12, the right answer is 10 ✓"
      ],
      [
        "last = [-1, -1, -1]; total = 0              // index of the last a, b, c",
        "for r from 0 to n - 1:",
        "    last[s[r]] = r",
        "    total += min(last) + 1                   // good starts: 0 .. min(last)",
        "return total"
      ],
      "T17",
      {
        "java": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long, not int.",
        "cpp": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long long, not int."
      },
      "Assumed LeetCode 1358: s has only a, b and c; count by start and end position, so equal substrings at different places count many times."),

    F(187,
      "SW",
      "Binary Subarrays With Sum",
      "a has only 0 and 1. Return the number of non-empty subarrays (continuous parts) whose sum is exactly goal.",
      "[1, 0, 1, 0, 1], goal = 2 → 4;   [0, 0, 0, 0, 0], goal = 0 → 15",
      "exactly = atMost(goal) − atMost(goal − 1)",
      "COUNT subarrays with sum exactly goal; the values are not negative",
      "Try every start and add as you move the end: O(n²).",
      "'Exactly goal' is hard for a window, but 'at most goal' is easy: the values are 0 or 1, so a window that is too big gets smaller by moving l. atMost(K) counts all windows with sum ≤ K: for each r, move l until sum ≤ K, then every start l..r works, so add r − l + 1. Every window with sum ≤ goal is either exactly goal or ≤ goal − 1, so exactly = atMost(goal) − atMost(goal − 1). O(n).",
      "O(n)",
      "O(1)",
      "atMost(−1) must return 0, or goal = 0 breaks (the window would never be good). This works only because the values are not negative: with negative numbers a smaller window can have a bigger sum, so use prefix sum + hashmap (T4). Add r − l + 1 AFTER the shrink loop.",
      [
        "a = [1, 0, 1, 0, 1], goal = 2: answer = atMost(2) − atMost(1)",
        "atMost(2): windows added at each r = [1, 2, 3, 4, 4], total 14",
        "atMost(1): windows added at each r = [1, 2, 2, 3, 2], total 10",
        "14 − 10 = 4. The windows with sum 2: [[1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1]] ✓",
        "edge: [0, 0, 0, 0, 0], goal = 0: atMost(0) = 15, atMost(−1) = 0 → 15 ✓"
      ],
      [
        "atMost(K):",
        "    if K < 0: return 0",
        "    l = 0; sum = 0; total = 0",
        "    for r from 0 to n - 1:",
        "        sum = sum + a[r]",
        "        while sum > K: sum = sum - a[l]; l++",
        "        total = total + (r - l + 1)",
        "    return total",
        "return atMost(goal) - atMost(goal - 1)"
      ],
      "T17",
      {
        "java": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long, not int.",
        "cpp": "The answer can reach n(n + 1) / 2. If n can be 65536 or more, use long long, not int."
      },
      "Assumed LeetCode 930: the array has only 0 and 1, goal ≥ 0, and subarrays are counted by position."),

    F(188,
      "SW",
      "Count number of Nice subarrays",
      "Given an array of integers a and a number k, return the number of subarrays (continuous parts) that have exactly k odd numbers.",
      "[1, 1, 2, 1, 1], k = 3 → 2;   [2, 4, 6], k = 1 → 0",
      "Odd → 1, even → 0, then it is #187",
      "COUNT subarrays with exactly k of something (odd numbers) → atMost trick",
      "Try every start and count the odd numbers as you move the end: O(n²).",
      "Only the odd or even type matters, so see each number as 1 (odd) or 0 (even): this is exactly #187 with goal = k. atMost(K) counts the windows with at most K odd numbers: for each r, move l while the window has more than K odd numbers, then add r − l + 1. Answer = atMost(k) − atMost(k − 1). The window does not need the real numbers, only a counter of odd numbers. O(n).",
      "O(n)",
      "O(1)",
      "atMost(−1) must return 0 (k = 0 is allowed). Lower the odd counter only when the number that leaves is odd, BEFORE l++. Do not count 'the windows that END on an odd number' by hand: it is easy to be off by one, the atMost trick is safer.",
      [
        "a = [1, 1, 2, 1, 1], k = 3: answer = atMost(3) − atMost(2), counting odd numbers",
        "atMost(3): windows added at each r = [1, 2, 3, 4, 4], total 14",
        "atMost(2): windows added at each r = [1, 2, 3, 3, 3], total 12",
        "14 − 12 = 2. The windows with 3 odd numbers: [[1, 1, 2, 1], [1, 2, 1, 1]] ✓",
        "edge: [2, 4, 6], k = 1: atMost(1) = 6, atMost(0) = 6 → 0 ✓"
      ],
      [
        "atMost(K):",
        "    if K < 0: return 0",
        "    l = 0; odd = 0; total = 0",
        "    for r from 0 to n - 1:",
        "        if a[r] is odd: odd++",
        "        while odd > K:",
        "            if a[l] is odd: odd--",
        "            l++",
        "        total = total + (r - l + 1)",
        "    return total",
        "return atMost(k) - atMost(k - 1)"
      ],
      "T17",
      {
        "java": "To test odd, use (x & 1) == 1. For a negative odd number, x % 2 is −1 in Java, so x % 2 == 1 is false.",
        "cpp": "To test odd, use (x & 1). For a negative odd number, x % 2 is −1 in C++, so x % 2 == 1 is false."
      },
      "Assumed LeetCode 1248: count subarrays by position, with exactly k odd numbers."),

    F(189,
      "SW",
      "Subarrays with K Different Integers",
      "Given an array a and a number K, return the number of subarrays (continuous parts) that have exactly K different integers.",
      "[1, 2, 1, 2, 3], K = 2 → 7;   [1, 1, 1], K = 2 → 0",
      "exactly K = atMost(K) − atMost(K − 1)",
      "COUNT subarrays with exactly K different values → atMost trick",
      "Try every start, add the values to a set as you move the end: O(n²).",
      "A window for 'exactly K different' is hard to keep, but 'at most K different' is easy: if a window is good, every smaller part inside is good too. atMost(K): keep counts in a map; add a[r]; while the map has more than K keys, remove a[l] (delete the key at 0) and move l; add r − l + 1. Answer = atMost(K) − atMost(K − 1). Compare #182, which uses the same window for the LONGEST length. O(n).",
      "O(n)",
      "O(n)  (the map)",
      "Delete the key when its count reaches 0, or the number of different values is wrong. Use the difference atMost(K) − atMost(K − 1), not atMost(K) alone: atMost(K) also counts windows with fewer than K values. Add r − l + 1 AFTER the shrink loop.",
      [
        "a = [1, 2, 1, 2, 3], K = 2: answer = atMost(2) − atMost(1), counting different values",
        "atMost(2): windows added at each r = [1, 2, 3, 4, 2], total 12",
        "atMost(1): windows added at each r = [1, 1, 1, 1, 1], total 5",
        "12 − 5 = 7. The windows with 2 different values: [[1, 2], [1, 2, 1], [1, 2, 1, 2], [2, 1], [2, 1, 2], [1, 2], [2, 3]] ✓",
        "edge: [1, 1, 1], K = 2: atMost(2) = 6, atMost(1) = 6 → 0 ✓"
      ],
      [
        "atMost(K):",
        "    if K < 0: return 0",
        "    count = empty map; l = 0; total = 0",
        "    for r from 0 to n - 1:",
        "        count[a[r]]++",
        "        while size of count > K:",
        "            count[a[l]]--",
        "            if count[a[l]] == 0: remove a[l] from count",
        "            l++",
        "        total = total + (r - l + 1)",
        "    return total",
        "return atMost(K) - atMost(K - 1)"
      ],
      "T17",
      {
        "python": "len(Counter) still counts keys with value 0. Use del cnt[x] when the count reaches 0 (or use a plain dict).",
        "java": "Call map.remove(x) when the count reaches 0, or map.size() gives the wrong number of types. The answer can reach n(n + 1) / 2: use long if n can be 65536 or more.",
        "cpp": "Call mp.erase(x) when the count reaches 0, or mp.size() gives the wrong number of types. The answer can reach n(n + 1) / 2: use long long if n can be 65536 or more."
      },
      "Assumed LeetCode 992: K ≥ 1, and subarrays are counted by position."),

    Mi(191,
      "STK",
      "Implement Stack using Arrays",
      "Build a stack with a fixed array of size cap. Support push(x), pop(), top() and isEmpty(). Say what happens when the stack is full or empty.",
      "cap = 2: push 5, push 7, push 9 → full;  pop → 7;  pop → 5;  pop → empty",
      "Keep the array and one number top = the index of the last item (−1 when the stack is empty). push: top++, then write arr[top]. pop: read arr[top], then top−−. Both are O(1) because we only touch the end. The old value stays in the array, but top says it is gone.",
      "Start with top = −1, not 0: 0 would mean there is one item. Test full (top == cap − 1) BEFORE push, and empty (top == −1) BEFORE pop and top, or you write or read outside the array. In push, move top first, then write; in pop, read first, then move top.",
      [
        "push(5): arr = [5, _], top = 0",
        "push(7): arr = [5, 7], top = 1",
        "push(9): full (top = 1 = cap − 1) → rejected",
        "pop(): returns 7, top = 0 (arr = [5, 7]: the old value stays but is ignored)",
        "pop(): returns 5, top = -1 (arr = [5, 7]: the old value stays but is ignored)",
        "pop(): empty (top = -1) → rejected ✓"
      ],
      [
        "init: arr = array of size cap; top = -1",
        "push(x): if top == cap - 1: return full; top++; arr[top] = x",
        "pop(): if top == -1: return empty; x = arr[top]; top--; return x",
        "top(): if top == -1: return empty; return arr[top]",
        "isEmpty(): return top == -1"
      ],
      null,
      {
        "python": "list.pop() on an empty list raises IndexError: test top == −1 first. If you use append, the stack has no fixed size.",
        "cpp": "If you use new int[cap], free it with delete[] in the destructor, or use vector<int>."
      },
      "Assumed a fixed capacity: push on a full stack and pop on an empty stack are reported, not grown."),

    F(192,
      "STK",
      "Implement Queue using Arrays",
      "Build a queue with a fixed array of size cap. Support enqueue(x), dequeue(), front() and isEmpty(). The space of removed items must be used again.",
      "cap = 3: enqueue 1, 2, 3;  dequeue → 1;  enqueue 4 → fits (wraps);  enqueue 5 → full",
      "Think of the array as a circle",
      "fixed array + queue + free space at the front must be reused → circular buffer with % cap",
      "Plain array with front++ and rear++: easy, but the space of removed items is never used again, so it says 'full' after cap enqueues even when almost empty. Or shift all items left at every dequeue: O(n).",
      "Treat the array as a circle. Keep front = the index of the first item, and size. The next free slot is (front + size) % cap. enqueue writes there, then size++. dequeue reads arr[front], then front = (front + 1) % cap and size−−. All O(1). Use size, not a rear index: with only front and rear, an empty queue and a full queue look the same.",
      "O(1) per operation",
      "O(cap)",
      "Use % cap on the write index AND on the new front. Check full (size == cap) BEFORE enqueue and empty (size == 0) BEFORE dequeue and front. Do not forget size++ and size−−. If you use a rear index instead of size, keep one slot empty or you cannot tell full from empty.",
      [
        "enqueue(1): write at (front + size) % cap = (0 + 0) % 3 = 0; arr = [1, _, _], front = 0, size = 1",
        "enqueue(2): write at (front + size) % cap = (0 + 1) % 3 = 1; arr = [1, 2, _], front = 0, size = 2",
        "enqueue(3): write at (front + size) % cap = (0 + 2) % 3 = 2; arr = [1, 2, 3], front = 0, size = 3",
        "dequeue(): returns 1; front = 1, size = 2",
        "enqueue(4): write at (front + size) % cap = (1 + 2) % 3 = 0; arr = [4, 2, 3], front = 1, size = 3",
        "enqueue(5): size = 3 = cap → full, rejected",
        "Plain array queue (no wrap), cap 3: enqueue 1, 2, 3, dequeue, enqueue 4 → rejected: full, with only 2 items inside ✓"
      ],
      [
        "init: arr = array of size cap; front = 0; size = 0",
        "enqueue(x): if size == cap: return full",
        "            arr[(front + size) % cap] = x; size++",
        "dequeue():  if size == 0: return empty",
        "            x = arr[front]; front = (front + 1) % cap; size--; return x",
        "front():    if size == 0: return empty; return arr[front]",
        "isEmpty():  return size == 0"
      ],
      null,
      {},
      "Assumed a fixed capacity: enqueue on a full queue and dequeue on an empty queue are reported, not grown."),

    F(193,
      "STK",
      "Implement Stack using Queue",
      "Build a stack (last in, first out) using only queue operations: add at the back, remove from the front, look at the front, size. Support push, pop, top and empty.",
      "push 1, push 2, push 3;  pop → 3;  push 4;  pop → 4;  pop → 2",
      "After each push, rotate the old items behind the new one",
      "stack from a queue → one structure reverses the order of the other: the newest item must reach the front",
      "Two queues. For pop, move all items except the last into the other queue, remove the last one, then swap the queues: pop costs O(n).",
      "Use ONE queue and keep the NEWEST item at the front. push(x): add x at the back, then rotate the n old items (n = size before the add): remove the front and add it to the back, n times. Now x is at the front and the old items follow in the old order. pop = remove the front, top = look at the front: both O(1). Only push costs O(n). The opposite problem is #194. Same pattern: T18.",
      "push O(n), pop O(1), top O(1)",
      "O(n)",
      "Rotate size − 1 times when size is counted AFTER you add x (the same as n times before the add). Rotating size times is a full circle: x goes back to the end and the queue behaves like a queue (see the bug check). Rotate only inside push. Check empty before pop and top.",
      [
        "push(1): queue front → back = [1]   (front = newest)",
        "push(2): queue front → back = [2, 1]   (front = newest)",
        "push(3): queue front → back = [3, 2, 1]   (front = newest)",
        "pop(): returns 3; queue = [2, 1]",
        "push(4): queue front → back = [4, 2, 1]   (front = newest)",
        "pop(): returns 4; queue = [2, 1]",
        "pop(): returns 2; queue = [1] ✓",
        "Bug check: rotate size times (not size − 1): push 1, 2, 3, then pop → 1, a stack must give 3 ✓"
      ],
      [
        "push(x):",
        "    q.add(x)",
        "    repeat size(q) - 1 times: q.add(q.remove())    // old items go behind x",
        "pop(): return q.remove()                           // the front is the newest",
        "top(): return q.front()",
        "empty(): return size(q) == 0"
      ],
      "T18",
      {
        "python": "Use collections.deque with append and popleft. list.pop(0) is O(n) and makes every rotation slow.",
        "cpp": "std::queue::pop() returns void: read front() first, then call pop()."
      },
      "Assumed LeetCode 225: use only queue operations; pop and top are called on a non-empty stack."),

    F(194,
      "STK",
      "Implement Queue using Stack",
      "Build a queue (first in, first out) using only stack operations: push, pop, look at the top, size. Support push, pop, peek and empty.",
      "push 1, push 2;  peek → 1;  push 3;  pop → 1;  pop → 2;  pop → 3",
      "Two stacks reverse the order two times",
      "queue from stacks → reverse twice gives the original order; the oldest item must reach the top",
      "One stack. For pop, move all items to a helper stack, take the bottom item, then move all back: O(n) every time.",
      "Use two stacks: in and out. push goes on in. For pop or peek: if out is empty, move ALL items from in to out (pop from in, push on out). This reverses the order, so the oldest item is now on top of out. Then pop or peek from out. Each item is moved at most once, so the cost is O(1) amortized. The opposite problem is #193. Same pattern: T18.",
      "O(1) amortized  (one pop can cost O(n))",
      "O(n)",
      "Move items ONLY when out is empty. If you move while out still has items, new items land on top of the old ones and the order breaks (see the bug check). peek needs the same move as pop. empty means in AND out are both empty.",
      [
        "push(1): in = [1], out = []",
        "push(2): in = [1, 2], out = []",
        "peek(): out is empty → move all: in = [], out = [2, 1]; returns 1",
        "push(3): in = [3], out = [2, 1]",
        "pop(): out has items, no move; returns 1; in = [3], out = [2]",
        "pop(): out has items, no move; returns 2; in = [3], out = []",
        "pop(): out is empty → move all; returns 3; in = [], out = [] ✓",
        "Bug check: move even when out is not empty: push 1, 2, peek, push 3, pop → 3, a queue must give 1 ✓"
      ],
      [
        "push(x): in.push(x)",
        "move(): if out is empty: while in is not empty: out.push(in.pop())",
        "pop(): move(); return out.pop()",
        "peek(): move(); return out.top()",
        "empty(): return in is empty and out is empty"
      ],
      "T18",
      {
        "python": "Use list.append and list.pop at the END only. list.pop(0) is O(n) and breaks the amortized cost.",
        "cpp": "std::stack::pop() returns void: read top() first, then call pop()."
      },
      "Assumed LeetCode 232: use only stack operations; pop and peek are called on a non-empty queue."),

    Mi(195,
      "STK",
      "Implement stack using Linkedlist",
      "Build a stack with a singly linked list. Support push(x), pop(), top() and isEmpty().",
      "push 5, push 7 → list 7 → 5 → null;  pop → 7",
      "The top of the stack is the HEAD of the list, because adding and removing at the head is O(1). push: make a node, set node.next = head, then head = node. pop: read head.value, then head = head.next. No size limit and no wasted space: each item is one node.",
      "In push, set node.next = head BEFORE head = node. In the other order the node points to itself and the old list is lost (see the bug check). Test head == null BEFORE pop and top. Do not use the tail as the top: removing the tail of a singly linked list needs O(n).",
      [
        "push(5): head → 5 → null",
        "push(7): head → 7 → 5 → null",
        "push(9): head → 9 → 7 → 5 → null",
        "pop(): returns 9; head → 7 → 5 → null",
        "pop(): returns 7; head → 5 → null",
        "pop(): returns 5; head → null",
        "pop(): head is null → empty ✓",
        "Bug check: head = node first, then node.next = head: push 5, push 7, then 3 pops give [7, 7, 7] (should be [7, 5, None]) ✓"
      ],
      [
        "init: head = null",
        "push(x): node = new Node(x); node.next = head; head = node",
        "pop(): if head == null: return empty",
        "       x = head.value; head = head.next; return x",
        "top(): if head == null: return empty; return head.value",
        "isEmpty(): return head == null"
      ],
      null,
      {
        "cpp": "In pop, keep the old head in a temp pointer, move head, then delete the temp. Without delete the node leaks."
      }),

    Mi(196,
      "STK",
      "Implement queue using Linkedlist",
      "Build a queue with a singly linked list. Support enqueue(x), dequeue(), front() and isEmpty().",
      "enqueue 5, enqueue 7 → head → 5 → 7;  dequeue → 5",
      "Keep two pointers: head = the front and tail = the back. enqueue: link the new node after tail, then tail = node (if the queue is empty, head = tail = node). dequeue: read head.value, then head = head.next. Both are O(1) because we never walk the list. Same idea as #195, but we add at one end and remove at the other.",
      "When dequeue makes the queue empty (head becomes null), set tail = null too. If tail still points to the removed node, the next enqueue links to a dead node and the queue looks empty (see the bug check). Enqueue into an empty queue must set BOTH head and tail.",
      [
        "enqueue(5): head → 5 → null, tail = 5",
        "enqueue(7): head → 5 → 7 → null, tail = 7",
        "dequeue(): returns 5; head → 7 → null, tail = 7",
        "dequeue(): returns 7; head → null, tail = null",
        "enqueue(9): head → 9 → null, tail = 9",
        "dequeue(): returns 9; head → null, tail = null",
        "dequeue(): head is null → empty ✓",
        "Bug check: tail is not reset to null when the queue becomes empty: enqueue 1, dequeue, enqueue 2, dequeue → None (should be 2) ✓"
      ],
      [
        "init: head = null; tail = null",
        "enqueue(x): node = new Node(x)",
        "    if tail == null: head = node; tail = node",
        "    else: tail.next = node; tail = node",
        "dequeue(): if head == null: return empty",
        "    x = head.value; head = head.next",
        "    if head == null: tail = null          // do not forget",
        "    return x",
        "front(): if head == null: return empty; return head.value"
      ],
      null,
      {
        "cpp": "In dequeue, keep the old head in a temp pointer, move head, then delete the temp. Without delete the node leaks."
      }),

    F(197,
      "STK",
      "Balanced Paranthesis",
      "s has only the characters ( ) [ ] { }. Return true if every opening bracket is closed by the same kind of bracket, in the right order.",
      "\"{[()]}\" → true;   \"([)]\" → false",
      "Keep the open brackets on a stack",
      "brackets must close in the reverse order they opened → last in, first out",
      "Delete the pairs \"()\", \"[]\" and \"{}\" again and again until nothing changes. The string is valid if it is empty at the end: O(n²).",
      "The last bracket opened must be the first one closed, so use a stack. Opening bracket: push it. Closing bracket: the top must be its matching opener, so check it and pop; if the stack is empty, or the top is another kind, return false. At the end the stack must be empty, or some opener was never closed. O(n). The next topic (#198) uses a stack in the same way.",
      "O(n)",
      "O(n)",
      "Test that the stack is empty BEFORE you read the top: the string \")\" has no opener. Matching counts is not enough: \"([)]\" has the right counts but the wrong order. Return \"stack is empty\" at the end, not true: \"((\" never fails inside the loop. An odd length is always false (a quick exit).",
      [
        "read '{': push → stack ['{']",
        "read '[': push → stack ['{', '[']",
        "read '(': push → stack ['{', '[', '(']",
        "read ')': top matches → pop → stack ['{', '[']",
        "read ']': top matches → pop → stack ['{']",
        "read '}': top matches → pop → stack []   stack empty → true ✓",
        "\"([)]\": at ')' (index 2) the top is '[', not '(' → false ✓",
        "\"(()\": all read, stack = ['('] is not empty → false ✓"
      ],
      [
        "stack = empty",
        "for ch in s:",
        "    if ch is ( or [ or {: stack.push(ch)",
        "    else:",
        "        if stack is empty or stack.top() is not the opener of ch: return false",
        "        stack.pop()",
        "return stack is empty                   // not just true"
      ],
      null,
      {
        "java": "ArrayDeque.peek() returns null on an empty stack, and comparing null with a char throws NullPointerException. Test isEmpty() first.",
        "cpp": "std::stack::top() on an empty stack is undefined behaviour. Test empty() first."
      },
      "Assumed LeetCode 20: only the 3 kinds of brackets; the empty string is balanced.")

  ]);
})();
