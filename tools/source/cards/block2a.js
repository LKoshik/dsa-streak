// DSA Streak flashcards, BLOCK 2 part A (groups F and G start): #39 to #53 + templates T1, T2, T3.
// Same format as cards-block1.js. Pure data, no UI. Card id = sheet problem number.
// Part B (#54 to #69) comes next and extends T1 / the same deck.
// "Lower bound" forms here use a half-open range [lo, hi) with hi = n meaning "none".

window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

window.DSA_DECK.templates.push(...[

  {
    id: "T1",
    name: "Binary search on answer",
    block: 2,
    members: [51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
    useWhen: "The answer is a number in a known range and works(x) flips only once: 'smallest x that works' or 'largest x that works'. If x works, every bigger (or every smaller) x works too.",
    pseudo: [
      "lo = smallest possible answer",
      "hi = largest possible answer            // this one must work",
      "while lo < hi:",
      "    mid = (lo + hi) / 2                 // round down",
      "    if works(mid): hi = mid             // mid might be the answer",
      "    else:          lo = mid + 1",
      "return lo                               // smallest value that works"
    ],
    variants: [
      {
        label: "Largest value that works",
        pseudo: [
          "lo = smallest possible answer           // this one must work",
          "hi = largest possible answer",
          "while lo < hi:",
          "    mid = (lo + hi + 1) / 2             // round UP, or lo = mid never moves",
          "    if works(mid): lo = mid",
          "    else:          hi = mid - 1",
          "return lo"
        ]
      },
      {
        label: "Exact match (3-way compare, like #52)",
        pseudo: [
          "lo = 1;  hi = largest possible",
          "while lo <= hi:",
          "    mid = (lo + hi) / 2",
          "    v = f(mid)",
          "    if v == target: return mid",
          "    else if v < target: lo = mid + 1",
          "    else:               hi = mid - 1",
          "return -1"
        ]
      },
      {
        label: "works(x) for 'split in order into at most K parts' (#56, #58, #60)",
        pseudo: [
          "parts = 1;  load = 0",
          "for w in items:",
          "    if load + w > x: parts++; load = 0     // start a new part",
          "    load = load + w",
          "return parts <= K"
        ]
      }
    ],
    notes: "Write works(x) as its own small check. 'Minimize the biggest load' (shipping, painters, books) and 'maximize the smallest gap' (aggressive cows) are this pattern, with a greedy works(x).",
    bites: {
      python: null,
      java: "mid = lo + (hi - lo) / 2 avoids overflow. Counts and sums inside works(x) often need long.",
      cpp: "mid = lo + (hi - lo) / 2 avoids overflow. Counts and sums inside works(x) often need long long."
    }
  },

  {
    id: "T2",
    name: "Binary search basics and lower bound",
    block: 2,
    members: [39, 40, 41, 42, 43, 44, 50, 66, 67],
    useWhen: "Sorted array: find a value, or the first / last position where a condition on a[i] turns true. Lower bound is the workhorse; most other cards are one or two lower / upper bound calls.",
    pseudo: [
      "lo = 0;  hi = n - 1",
      "while lo <= hi:",
      "    mid = (lo + hi) / 2",
      "    if a[mid] == x:  return mid",
      "    else if a[mid] < x: lo = mid + 1",
      "    else:               hi = mid - 1",
      "return -1"
    ],
    variants: [
      {
        label: "Lower bound (first index with a[i] >= x, n if none)",
        pseudo: [
          "lo = 0;  hi = n                         // hi = n means 'none'",
          "while lo < hi:",
          "    mid = (lo + hi) / 2",
          "    if a[mid] >= x: hi = mid            // mid might be the answer",
          "    else:           lo = mid + 1",
          "return lo"
        ]
      }
    ],
    notes: "Upper bound = same loop with a[mid] > x. Insert position = lower bound. First occurrence = lower bound (check a[i] == x). Last occurrence = upper bound - 1. Count = upper bound - lower bound.",
    bites: {
      python: "bisect_left is lower bound and bisect_right is upper bound.",
      java: "Arrays.binarySearch is not lower bound: with duplicates it returns any match, and when missing it returns -(insertion point) - 1. mid = lo + (hi - lo) / 2 avoids overflow.",
      cpp: "std::lower_bound / upper_bound return iterators; subtract a.begin() for the index. mid = lo + (hi - lo) / 2 avoids overflow."
    }
  },

  {
    id: "T3",
    name: "Binary search in a rotated sorted array",
    block: 2,
    members: [45, 46, 47, 48],
    useWhen: "A sorted array was rotated at an unknown point. Key fact: whichever way you split at mid, at least one half is still sorted, so you can always tell which half to throw away.",
    pseudo: [
      "lo = 0;  hi = n - 1",
      "while lo <= hi:",
      "    mid = (lo + hi) / 2",
      "    if a[mid] == target: return mid",
      "    if a[lo] <= a[mid]:                       // left half is sorted",
      "        if a[lo] <= target < a[mid]: hi = mid - 1",
      "        else:                        lo = mid + 1",
      "    else:                                     // right half is sorted",
      "        if a[mid] < target <= a[hi]: lo = mid + 1",
      "        else:                        hi = mid - 1",
      "return -1"
    ],
    variants: [
      {
        label: "Find the minimum (distinct values)",
        pseudo: [
          "lo = 0;  hi = n - 1",
          "while lo < hi:",
          "    mid = (lo + hi) / 2",
          "    if a[mid] > a[hi]: lo = mid + 1      // minimum is right of mid",
          "    else:              hi = mid          // minimum is at mid or left",
          "return a[lo]                             // index lo = number of RIGHT rotations"
        ]
      },
      {
        label: "Duplicates allowed (#46)",
        pseudo: [
          "// same loop, plus this check right after the a[mid] == target test:",
          "if a[lo] == a[mid] and a[mid] == a[hi]:",
          "    lo++;  hi--;  continue               // can't tell which half is sorted"
        ]
      }
    ],
    notes: "The duplicates check makes the worst case O(n), for example when all values are equal.",
    bites: {
      python: null,
      java: "mid = lo + (hi - lo) / 2 avoids overflow.",
      cpp: "mid = lo + (hi - lo) / 2 avoids overflow."
    }
  }

]);

window.DSA_DECK.cards.push(...[

  // ================= GROUP F: binary search basics and variants =================

  {
    id: 39, type: "mini", block: 2, group: "F",
    name: "Search X in sorted array",
    question: "Given a sorted array and a value x, return the index of x, or −1 if it isn't there.",
    example: "[1, 3, 5, 7, 9], x = 7 → 3",
    idea: "Compare x with the middle element: equal → found; x smaller → keep the left half; x bigger → keep the right half. O(log n) time, O(1) space.",
    trap: "Loop while lo ≤ hi and move to mid ± 1, or the search never ends. Return −1 only after the loop.",
    template: "T2",
    bites: {
      java: "mid = lo + (hi - lo) / 2 avoids overflow on huge arrays.",
      cpp: "mid = lo + (hi - lo) / 2 avoids overflow on huge arrays."
    }
  },

  {
    id: 40, type: "full", block: 2, group: "F",
    name: "Lower Bound",
    question: "Find the smallest index i where a[i] ≥ x in a sorted array. If every element is smaller than x, the answer is n.",
    example: "[1, 2, 4, 4, 7], x = 4 → 2     x = 8 → 5",
    hint: "Binary search on a condition",
    signal: "first index where a[i] ≥ x",
    brute: "Scan from the left until a[i] ≥ x — O(n).",
    better: "Keep the answer inside [lo, hi), with hi = n as the 'none' slot. If a[mid] ≥ x, mid could be the answer, so hi = mid; otherwise lo = mid + 1.",
    time: "O(log n)", space: "O(1)",
    trap: "Start hi at n (not n − 1) and loop while lo < hi with hi = mid (not mid − 1); otherwise you skip the answer or can't return n.",
    steps: {
      lines: [
        "[1, 2, 4, 4, 7], x = 4:  lo = 0, hi = 5",
        "mid 2 → 4 ≥ 4, so hi = 2.   mid 1 → 2 < 4, so lo = 2.   lo = hi = 2 → answer 2 ✓",
        "x = 8:  mid 2 → 4 < 8, lo = 3.   mid 4 → 7 < 8, lo = 5.   lo = hi = 5 → answer 5 (= n, none) ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if a[mid] >= x: hi = mid",
        "    else:           lo = mid + 1",
        "return lo"
      ]
    },
    template: "T2",
    bites: {
      python: "bisect.bisect_left(a, x) is exactly this.",
      java: "Arrays.binarySearch is not lower bound: it returns any match, or -(insertion point) - 1 when missing.",
      cpp: "std::lower_bound returns an iterator; subtract a.begin() for the index."
    }
  },

  {
    id: 41, type: "mini", block: 2, group: "F",
    name: "Upper Bound",
    question: "Find the smallest index i where a[i] > x (strictly bigger) in a sorted array. If nothing is bigger, the answer is n.",
    example: "[1, 2, 4, 4, 7], x = 4 → 4",
    idea: "Same loop as Lower Bound, but test a[mid] > x instead of ≥. O(log n) time, O(1) space.",
    trap: "Strictly greater. Upper bound − lower bound gives the count of x, and #44 and #50 are built on that.",
    template: "T2",
    bites: {
      python: "bisect.bisect_right(a, x) is exactly this.",
      cpp: "std::upper_bound returns an iterator; subtract a.begin() for the index."
    }
  },

  {
    id: 42, type: "mini", block: 2, group: "F",
    name: "Search insert position",
    question: "Return the index where x is found, or the index where it should be inserted to keep the array sorted.",
    example: "[1, 3, 5, 6]:  x = 5 → 2,   x = 2 → 1,   x = 7 → 4",
    idea: "It is Lower Bound in disguise: the first index with a[i] ≥ x is where x sits, or where it belongs. O(log n) time, O(1) space.",
    trap: "Use ≥, not >: if x is already present, its own index is the answer. If x is bigger than everything, the answer is n.",
    template: "T2",
    bites: {}
  },

  {
    id: 43, type: "full", block: 2, group: "F",
    name: "Floor and Ceil in Sorted Array",
    question: "Floor = the largest value ≤ x. Ceil = the smallest value ≥ x. Return both, using −1 when one doesn't exist.",
    example: "[3, 4, 4, 7, 8, 10], x = 5 → floor 4, ceil 7",
    hint: "Lower bound and upper bound",
    signal: "largest ≤ x and smallest ≥ x",
    brute: "Scan the array once, tracking the closest values on each side — O(n).",
    better: "Ceil is the value at the lower bound (first index with a[i] ≥ x). Floor is the value just before the upper bound (first index with a[i] > x). Two binary searches.",
    time: "O(log n)", space: "O(1)",
    trap: "Check the edges: ceil doesn't exist if x is bigger than everything, and floor doesn't exist if x is smaller than everything.",
    steps: {
      lines: [
        "[3, 4, 4, 7, 8, 10], x = 5",
        "Lower bound (first ≥ 5) is index 3 → ceil = 7.",
        "Upper bound (first > 5) is index 3 → floor is the value at index 2 = 4.",
        "x = 2: upper bound is index 0, nothing before it → floor = −1, ceil = 3 ✓"
      ],
      pseudo: [
        "lb = first index with a[i] >= x          // lower bound",
        "ub = first index with a[i] >  x          // upper bound",
        "ceil  = a[lb]     if lb < n else -1",
        "floor = a[ub - 1] if ub > 0 else -1"
      ]
    },
    check: "Assumes missing floor / ceil is reported as −1.",
    template: "T2", bites: {}
  },

  {
    id: 44, type: "full", block: 2, group: "F",
    name: "First and last occurrence",
    question: "Find the first and last index of x in a sorted array that may have duplicates. If x is absent, return (−1, −1).",
    example: "[2, 4, 6, 8, 8, 8, 11, 13], x = 8 → (3, 5)",
    hint: "Lower bound and upper bound",
    signal: "first and last position of x, with duplicates",
    brute: "Scan from both ends — O(n).",
    better: "First = lower bound of x. Last = upper bound of x minus 1. Two binary searches.",
    time: "O(log n)", space: "O(1)",
    trap: "Check that the lower-bound index is inside the array and a[idx] == x before trusting it; otherwise return (−1, −1).",
    steps: {
      lines: [
        "[2, 4, 6, 8, 8, 8, 11, 13], x = 8",
        "Lower bound (first ≥ 8) is index 3, and a[3] = 8, so x exists.",
        "Upper bound (first > 8) is index 6, so last = 6 − 1 = 5.",
        "Answer (3, 5) ✓"
      ],
      pseudo: [
        "lb = lowerBound(x);  ub = upperBound(x)",
        "if lb == n or a[lb] != x: return (-1, -1)",
        "return (lb, ub - 1)"
      ]
    },
    template: "T2", bites: {}
  },

  {
    id: 45, type: "full", block: 2, group: "F",
    name: "Search in rotated sorted array-I",
    question: "A sorted array of distinct values was rotated at an unknown point. Find the index of target, or −1.",
    example: "[4, 5, 6, 7, 0, 1, 2], target = 0 → 4",
    hint: "Binary search: one half is always sorted",
    signal: "sorted array rotated at an unknown pivot",
    brute: "Scan every element — O(n).",
    better: "At mid, at least one of [lo..mid] or [mid..hi] is sorted. Find which, check whether target lies inside that sorted half; if yes search it, otherwise search the other half.",
    time: "O(log n)", space: "O(1)",
    trap: "Use a[lo] ≤ a[mid] (lo can equal mid) to spot the sorted left half, and test the target only against the sorted half's range.",
    steps: {
      lines: [
        "[4, 5, 6, 7, 0, 1, 2], target 0:  lo = 0, hi = 6",
        "mid 3 → 7. Left half [4..7] is sorted, but 0 isn't in it → lo = 4.",
        "mid 5 → 1. Left half [0..1] is sorted and 0 is in it → hi = 4.",
        "mid 4 → 0 = target → answer 4 ✓"
      ],
      pseudo: []
    },
    check: "Assumes distinct values (version I).",
    template: "T3", bites: {}
  },

  {
    id: 46, type: "full", block: 2, group: "F",
    name: "Search in rotated sorted array-II",
    question: "Same as I, but values can repeat. Just say whether target exists (true or false).",
    example: "[3, 1, 2, 3, 3, 3, 3], target = 1 → true",
    hint: "Rotated search + shrink on ties",
    signal: "rotated sorted array with duplicates",
    brute: "Scan every element — O(n).",
    better: "Same search as I. But when a[lo] = a[mid] = a[hi], you can't tell which half is sorted, so shrink both ends by one (lo++, hi−−) and try again.",
    time: "O(log n) typical, O(n) worst", space: "O(1)",
    trap: "Without the three-way equality check, a repeated value fools the 'which half is sorted' test. All-equal arrays make it O(n).",
    steps: {
      lines: [
        "[3, 1, 2, 3, 3, 3, 3], target 1:  lo = 0, hi = 6",
        "mid 3 → 3. a[lo] = a[mid] = a[hi] = 3, can't decide → shrink: lo = 1, hi = 5.",
        "mid 3 → 3. Left half [1..3] is sorted and 1 is in it → hi = 2.",
        "mid 1 → 1 = target → true ✓"
      ],
      pseudo: []
    },
    check: "Assumes this version returns true / false rather than an index.",
    template: "T3", bites: {}
  },

  {
    id: 47, type: "full", block: 2, group: "F",
    name: "Find minimum in Rotated Sorted Array",
    question: "A sorted array of distinct values was rotated at an unknown point. Find the minimum.",
    example: "[4, 5, 6, 7, 0, 1, 2] → 0",
    hint: "Compare mid with the right end",
    signal: "minimum of a rotated sorted array",
    brute: "Scan every element — O(n).",
    better: "Compare a[mid] with a[hi]. If a[mid] is bigger, the drop (the minimum) is to the right of mid. Otherwise the minimum is at mid or to its left.",
    time: "O(log n)", space: "O(1)",
    trap: "Compare with a[hi], not a[lo], and use hi = mid (not mid − 1): mid itself may be the minimum.",
    steps: {
      lines: [
        "[4, 5, 6, 7, 0, 1, 2]:  lo = 0, hi = 6",
        "mid 3 → 7 > a[6] = 2, so the min is right: lo = 4.",
        "mid 5 → 1 ≤ a[6] = 2, so hi = 5.   mid 4 → 0 ≤ a[5] = 1, so hi = 4.",
        "lo = hi = 4 → minimum a[4] = 0 ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n - 1",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if a[mid] > a[hi]: lo = mid + 1",
        "    else:              hi = mid",
        "return a[lo]"
      ]
    },
    check: "Assumes distinct values.",
    template: "T3", bites: {}
  },

  {
    id: 48, type: "mini", block: 2, group: "F",
    name: "Find out how many times the array is rotated",
    question: "A sorted ascending array of distinct values was rotated to the right some number of times. How many rotations?",
    example: "[5, 6, 7, 0, 1, 2, 3, 4] → 3",
    idea: "The rotation count is the index of the minimum element. Find the minimum with the #47 search and return its index, not its value. O(log n).",
    trap: "An unrotated array has its minimum at index 0, so the answer is 0 and the same search handles it with no special case. This counts right rotations; for left rotations the answer is (n − index) % n.",
    template: "T3",
    bites: {}
  },

  {
    id: 49, type: "full", block: 2, group: "F",
    name: "Single element in sorted array",
    question: "In a sorted array every value appears exactly twice except one that appears once. Find that one.",
    example: "[1, 1, 2, 3, 3, 4, 4, 8, 8] → 2",
    hint: "Binary search on pair alignment",
    signal: "every value twice except one, sorted",
    brute: "XOR everything, or walk through the pairs — O(n).",
    better: "Before the single element, each pair sits at (even, odd) indexes; after it, at (odd, even). Look at mid and its partner: if they match, pairs are still lined up, so the single is to the right; if not, it's at mid or to the left.",
    time: "O(log n)", space: "O(1)",
    trap: "Pick the partner by parity (mid + 1 if mid is even, else mid − 1). On a match go right (lo = mid + 1); otherwise hi = mid, not mid − 1.",
    steps: {
      lines: [
        "[1, 1, 2, 3, 3, 4, 4, 8, 8]:  lo = 0, hi = 8",
        "mid 4 (even), partner 5: 3 vs 4, no match → hi = 4.",
        "mid 2 (even), partner 3: 2 vs 3, no match → hi = 2.",
        "mid 1 (odd), partner 0: 1 = 1, match → lo = 2.   lo = hi = 2 → answer 2 ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n - 1",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    partner = mid + 1 if mid is even else mid - 1",
        "    if a[mid] == a[partner]: lo = mid + 1    // pairs still lined up: single is right",
        "    else:                    hi = mid        // alignment broke: single is at mid or left",
        "return a[lo]"
      ]
    },
    check: "Assumes exactly one single element and every other value appearing exactly twice.",
    template: null, bites: {}
  },

  {
    id: 50, type: "mini", block: 2, group: "F",
    name: "Count Occurrences in a Sorted Array",
    question: "Count how many times x appears in a sorted array.",
    example: "[2, 4, 6, 8, 8, 8, 11, 13], x = 8 → 3",
    idea: "Count = Upper Bound(x) − Lower Bound(x): two binary searches. O(log n) time, O(1) space.",
    trap: "If x is absent, the two bounds are equal, so you get 0 automatically. Don't scan the array; that would be O(n).",
    template: "T2",
    bites: {}
  },

  // ================= GROUP G: binary search on answer (first three) =================

  {
    id: 51, type: "full", block: 2, group: "G",
    name: "Find square root of a number",
    question: "Given n, return floor(√n): the biggest integer whose square is ≤ n.",
    example: "n = 28 → 5     n = 36 → 6",
    hint: "Binary search on answer",
    signal: "biggest integer whose square is ≤ n",
    brute: "Try x = 1, 2, 3… until x² goes past n — O(√n).",
    better: "If x² ≤ n works, every smaller x works too. So binary search x in [0, n]: when mid² ≤ n, keep mid and move right; otherwise move left. We want the largest x that works.",
    time: "O(log n)", space: "O(1)",
    trap: "For 'largest that works', round mid UP, or lo = mid never advances and the loop hangs.",
    steps: {
      lines: [
        "n = 28:  lo = 0, hi = 28",
        "mid 14 → 196 > 28, hi = 13.   mid 7 → 49 > 28, hi = 6.   mid 3 → 9 ≤ 28, lo = 3.",
        "mid 5 → 25 ≤ 28, lo = 5.   mid 6 → 36 > 28, hi = 5.   lo = hi = 5 ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n",
        "while lo < hi:",
        "    mid = (lo + hi + 1) / 2          // round UP",
        "    if mid * mid <= n: lo = mid",
        "    else:              hi = mid - 1",
        "return lo"
      ]
    },
    template: "T1",
    bites: {
      java: "mid * mid overflows int for big n. Use long, or test mid <= n / mid.",
      cpp: "mid * mid overflows int for big n. Use long long, or test mid <= n / mid.",
      python: "math.isqrt(n) gives this directly, but write the search by hand when practising."
    }
  },

  {
    id: 52, type: "full", block: 2, group: "G",
    name: "Find Nth root of a number",
    question: "Given integers n and m, find the integer x with x^n = m. If no integer works, return −1.",
    example: "n = 3, m = 27 → 3     n = 4, m = 69 → −1",
    hint: "Binary search on answer (exact match)",
    signal: "integer x with x^n = m",
    brute: "Try x = 1, 2, 3… and compute x^n each time — up to O(m · n).",
    better: "x^n only grows as x grows, so binary search x in [1, m]. Compute mid^n and compare with m: equal → found; smaller → go right; bigger → go left.",
    time: "O(n · log m)", space: "O(1)",
    trap: "mid^n explodes fast. While multiplying, stop as soon as the product passes m and treat it as 'too big'.",
    steps: {
      lines: [
        "n = 3, m = 27:  lo = 1, hi = 27",
        "mid 14 → 14³ = 2744 > 27, hi = 13.   mid 7 → 343 > 27, hi = 6.",
        "mid 3 → 27 = m → answer 3 ✓",
        "n = 4, m = 69: no x gives 69 (2⁴ = 16, 3⁴ = 81), search ends empty → −1"
      ],
      pseudo: [
        "lo = 1;  hi = m",
        "while lo <= hi:",
        "    mid = (lo + hi) / 2",
        "    p = power(mid, n), cut off early once p > m",
        "    if p == m: return mid",
        "    else if p < m: lo = mid + 1",
        "    else:          hi = mid - 1",
        "return -1"
      ]
    },
    template: "T1",
    bites: {
      java: "Don't compute mid^n with plain int: it overflows. Use long and the early cut-off.",
      cpp: "Don't compute mid^n with plain int: it overflows. Use long long and the early cut-off.",
      python: "No overflow, but a huge mid^n is slow to build; keep the early cut-off anyway."
    }
  },

  {
    id: 53, type: "full", block: 2, group: "G",
    name: "Find the smallest divisor",
    question: "Given an array and a limit, find the smallest divisor d such that the sum of ceil(a[i] / d) over all elements is ≤ limit.",
    example: "[1, 2, 5, 9], limit = 6 → 5",
    hint: "Binary search on answer",
    signal: "smallest divisor such that the sum stays within a limit",
    brute: "Try d = 1, 2, 3… until the sum fits.",
    better: "A bigger d only shrinks the sum, so binary search d from 1 to max(a). For mid, compute Σ ceil(a[i] / mid): if it's ≤ limit, mid works, so hi = mid; otherwise lo = mid + 1.",
    time: "O(n · log max)", space: "O(1)",
    trap: "Use ceiling division, not floor. And hi = max(a) only works as a starting point because the limit is at least n.",
    steps: {
      lines: [
        "[1, 2, 5, 9], limit 6:  lo = 1, hi = 9",
        "mid 5 → 1+1+1+2 = 5 ≤ 6, works → hi = 5.",
        "mid 3 → 1+1+2+3 = 7 > 6, fails → lo = 4.   mid 4 → 1+1+2+3 = 7 > 6, fails → lo = 5.",
        "lo = hi = 5 → answer 5 ✓"
      ],
      pseudo: [
        "lo = 1;  hi = max(a)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if sum of ceil(a[i] / mid) <= limit: hi = mid",
        "    else:                                lo = mid + 1",
        "return lo"
      ]
    },
    check: "Assumes limit ≥ n, so a divisor always exists. If a version can return −1, check that max(a) works before searching.",
    template: "T1",
    bites: {
      java: "The sum for small divisors can exceed int. Use long. Ceil without floats: (a + d - 1) / d.",
      cpp: "The sum for small divisors can exceed int. Use long long. Ceil without floats: (a + d - 1) / d.",
      python: "Don't use /: it gives floats. Use (a + d - 1) // d."
    }
  }

]);
