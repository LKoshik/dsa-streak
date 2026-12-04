// DSA Streak flashcards, BLOCK 1 (groups C, D, E): 18 problem cards + templates T4 to T8.
// Pure data, no UI. Card id = sheet problem number (same IDs the app stores in "solves").
// Template ids: T1..T13 (shared numbering across all blocks).
//   cards:     type "full" (3 sides: question / answer / walk-through) or "mini" (2 sides)
//   bites:     language-specific traps, shown only for the language the user picks (python / java / cpp)
//   check:     note for the user where an approach choice or problem version needs confirming
//   template:  id of the pattern-template card to show before this card (or null)
// Language-neutral pseudocode everywhere. "//" starts a comment.

window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

window.DSA_DECK.templates.push(...[

  {
    id: "T4",
    name: "Prefix sum + hashmap",
    block: 1,
    members: [35, 36, 37],
    useWhen: "Subarray sum questions where values can be negative or zero (a sliding window breaks). 'Longest / count subarrays with sum K'.",
    pseudo: [
      "seen = map { 0 : -1 }              // prefix sum 0 'ends' before index 0",
      "sum = 0;  best = 0",
      "for i, x in array:",
      "    sum = sum + x",
      "    if (sum - K) in seen:           // an earlier prefix leaves exactly K",
      "        best = max(best, i - seen[sum - K])",
      "    if sum not in seen: seen[sum] = i   // keep the FIRST index"
    ],
    variants: [
      {
        label: "Count version (how many subarrays)",
        pseudo: [
          "seen = map { 0 : 1 };  sum = 0;  count = 0",
          "for x in array:",
          "    sum = sum + x",
          "    count = count + (seen[sum - K] or 0)   // look up BEFORE storing",
          "    seen[sum] = (seen[sum] or 0) + 1"
        ]
      }
    ],
    notes: "Largest subarray with sum 0 is the longest version with K = 0.",
    bites: {
      python: null,
      java: "Use long for the running sum and the count if values or n can be large.",
      cpp: "Use long long for the running sum and the count if values or n can be large."
    }
  },

  {
    id: "T5",
    name: "Kadane (best contiguous subarray)",
    block: 1,
    members: [25, 31],
    useWhen: "'Best contiguous subarray' by sum (or product). Idea: the best subarray ending here either extends the previous one or starts fresh.",
    pseudo: [
      "cur = 0;  best = -infinity",
      "for x in array:",
      "    cur = cur + x",
      "    best = max(best, cur)           // update BEFORE resetting",
      "    if cur < 0: cur = 0             // a negative running sum only hurts",
      "return best"
    ],
    variants: [
      {
        label: "Product version (prefix and suffix products)",
        pseudo: [
          "pre = 1;  suf = 1;  best = -infinity",
          "for i from 0 to n - 1:",
          "    if pre == 0: pre = 1            // a zero wipes the product: restart",
          "    if suf == 0: suf = 1",
          "    pre = pre * a[i]                // product from the left",
          "    suf = suf * a[n - 1 - i]        // product from the right",
          "    best = max(best, pre, suf)"
        ]
      }
    ],
    notes: "Start best at -infinity (or a[0]), never 0, so all-negative arrays work.",
    bites: {
      python: "float('-inf') works as -infinity.",
      java: "Start best at Integer.MIN_VALUE (or the first element), not 0.",
      cpp: "Start best at INT_MIN (or the first element), not 0."
    }
  },

  {
    id: "T6",
    name: "Two pointers on a sorted array",
    block: 1,
    members: [22, 23],
    useWhen: "Pair / triplet / quadruplet sums where you need the values, not the indices, and can sort first.",
    pseudo: [
      "sort array",
      "for each fixed element (skip repeated values):   // 3Sum: one fixed, 4Sum: two fixed",
      "    l = next index;  r = last index",
      "    while l < r:",
      "        s = fixed values + a[l] + a[r]",
      "        if s == target: record it; l++; r--; skip repeated values on both sides",
      "        else if s < target: l++          // need a bigger sum",
      "        else:               r--          // need a smaller sum"
    ],
    notes: "Sorting is what makes 'too small -> move l, too big -> move r' valid. Duplicates are skipped, not stored in a set.",
    bites: {
      python: null,
      java: "For 4Sum with big values, add the four numbers in long.",
      cpp: "For 4Sum with big values, add the four numbers in long long."
    }
  },

  {
    id: "T7",
    name: "Moore's voting (majority element)",
    block: 1,
    members: [12, 27],
    useWhen: "'Appears more than n/2 (or n/3) times' with O(1) extra space. A true majority outnumbers everyone else combined, so it survives the cancelling.",
    pseudo: [
      "cand = none;  count = 0",
      "for x in array:",
      "    if count == 0:    cand = x; count = 1",
      "    else if x == cand: count++",
      "    else:              count--",
      "// verify cand with a 2nd pass if a majority isn't guaranteed"
    ],
    variants: [
      {
        label: "More than n/3 (two candidates)",
        pseudo: [
          "c1 = none;  c2 = none;  cnt1 = 0;  cnt2 = 0    // c1 and c2 must not start equal to a real value",
          "for x in array:",
          "    if x == c1:        cnt1++",
          "    else if x == c2:   cnt2++",
          "    else if cnt1 == 0: c1 = x; cnt1 = 1",
          "    else if cnt2 == 0: c2 = x; cnt2 = 1",
          "    else:              cnt1--; cnt2--",
          "// then count c1 and c2 in a 2nd pass; keep those with count > n/3"
        ]
      }
    ],
    notes: "Equality checks come BEFORE the 'count is 0' checks in the n/3 version, so c2 can never equal c1, as long as the two start with different values.",
    bites: {
      python: "None works as the starting value for c1 and c2.",
      java: "int has no 'none'. Start c1 and c2 at two DIFFERENT values (for example 0 and 1). With both at 0, the array [0, 0, 0] reports 0 twice.",
      cpp: "int has no 'none'. Start c1 and c2 at two DIFFERENT values (for example 0 and 1). With both at 0, the array [0, 0, 0] reports 0 twice."
    }
  },

  {
    id: "T8",
    name: "Merge sort + counting",
    block: 1,
    members: [29],
    useWhen: "Counting pairs (i < j) that are out of order by some rule. Merge sort gets the 'every remaining left item also counts' shortcut for free.",
    pseudo: [
      "sortAndCount(a, lo, hi):",
      "    if lo >= hi: return 0",
      "    mid = (lo + hi) / 2                     // round down",
      "    total = sortAndCount(a, lo, mid) + sortAndCount(a, mid+1, hi)",
      "    i = lo;  j = mid + 1",
      "    while i <= mid and j <= hi:             // merge two sorted halves",
      "        if a[i] <= a[j]: take a[i]; i++",
      "        else: total += (mid - i + 1); take a[j]; j++   // a[i..mid] are all bigger",
      "    take any leftovers; copy the merged result back into a[lo..hi]",
      "    return total"
    ],
    notes: "The count is added when an item comes from the RIGHT half. Use <= when taking from the left so equal values are not counted.",
    bites: {
      python: null,
      java: "mid = lo + (hi - lo) / 2 avoids overflow. Keep the count in a long.",
      cpp: "mid = lo + (hi - lo) / 2 avoids overflow. Keep the count in a long long."
    }
  }

]);

window.DSA_DECK.cards.push(...[

  // ================= GROUP C: classic array algorithms =================

  {
    id: 12, type: "full", block: 1, group: "C",
    name: "Majority Element-I",
    question: "Find the element that appears more than n/2 times. Such an element always exists.",
    example: "[2, 2, 1, 1, 1, 2, 2] \u2192 2",
    hint: "Moore's voting",
    signal: "appears more than n/2 times",
    brute: "Count every element (nested loops, or a hashmap using O(n) extra space).",
    better: "Keep one candidate and a count: same value \u2192 count + 1, different \u2192 count \u2212 1, count at 0 \u2192 take a new candidate. The majority outnumbers everyone else combined, so it survives.",
    time: "O(n)", space: "O(1)",
    trap: "Take a new candidate when count is 0. If a majority isn't guaranteed, verify the candidate with a second pass.",
    steps: {
      lines: [
        "[2, 2, 1, 1, 1, 2, 2]",
        "2 \u2192 cand 2, count 1.  2 \u2192 count 2.  1 \u2192 count 1.  1 \u2192 count 0.",
        "1 \u2192 count was 0, so cand = 1, count 1.  2 \u2192 count 0.",
        "2 \u2192 count was 0, so cand = 2, count 1.",
        "Candidate 2 survives \u2192 answer 2 \u2713"
      ],
      pseudo: []
    },
    template: "T7", bites: {}
  },

  {
    id: 13, type: "full", block: 1, group: "C",
    name: "Leaders in an Array",
    question: "Print every leader: an element bigger than everything to its right. The last element is always a leader.",
    example: "[10, 22, 12, 3, 0, 6] \u2192 22, 12, 6",
    hint: "Scan from the right",
    signal: "bigger than everything to its right",
    brute: "For each element, scan everything to its right \u2014 O(n\u00b2).",
    better: "Walk right to left keeping the biggest value seen so far. If the current element beats it, it's a leader; update the max. Reverse the list at the end.",
    time: "O(n)", space: "O(1) extra (output aside)",
    trap: "The last element is always a leader, so start max at \u2212\u221e, not 0. Reverse the list for left-to-right order.",
    steps: {
      lines: [
        "[10, 22, 12, 3, 0, 6], going right to left, max = \u2212\u221e",
        "6 > max \u2192 leader, max 6.  0, 3 are not bigger than 6.",
        "12 > 6 \u2192 leader, max 12.  22 > 12 \u2192 leader, max 22.  10 is not.",
        "Collected [6, 12, 22], reversed \u2192 [22, 12, 6] \u2713"
      ],
      pseudo: [
        "max = -infinity",
        "for i from last down to first:",
        "    if a[i] > max: add a[i] to result; max = a[i]",
        "reverse result"
      ]
    },
    check: "Some versions of this problem also count equal values as leaders (\u2265). This card uses strict >.",
    template: null, bites: {}
  },

  {
    id: 14, type: "full", block: 1, group: "C",
    name: "Rearrange array elements by sign",
    question: "The array has equal numbers of positive and negative values. Rearrange so the signs alternate, starting with positive, keeping each sign's original order.",
    example: "[3, 1, \u22122, \u22125, 2, \u22124] \u2192 [3, \u22122, 1, \u22125, 2, \u22124]",
    hint: "Two write pointers (even / odd slots)",
    signal: "alternate signs, keep order",
    brute: "Split into a positives list and a negatives list, then interleave them. Same O(n) time and space as the better way; the single pass only skips the two temporary lists.",
    better: "One pass into a new array: positives go to slots 0, 2, 4\u2026 and negatives to slots 1, 3, 5\u2026, each with its own write pointer.",
    time: "O(n)", space: "O(n)",
    trap: "It needs a new array \u2014 doing it in place breaks the order. With unequal counts (a variant), append the leftovers at the end.",
    steps: {
      lines: [
        "[3, 1, \u22122, \u22125, 2, \u22124], p = 0, q = 1",
        "3 \u2192 slot 0.  1 \u2192 slot 2.  2 \u2192 slot 4.   (positives, p += 2)",
        "\u22122 \u2192 slot 1.  \u22125 \u2192 slot 3.  \u22124 \u2192 slot 5.   (negatives, q += 2)",
        "Result [3, \u22122, 1, \u22125, 2, \u22124] \u2713"
      ],
      pseudo: [
        "p = 0;  q = 1",
        "for x in array:",
        "    if x > 0: ans[p] = x; p += 2",
        "    else:     ans[q] = x; q += 2"
      ]
    },
    template: null, bites: {}
  },

  {
    id: 25, type: "full", block: 1, group: "C",
    name: "Kadane's Algorithm",
    question: "Find the largest sum of any contiguous (non-empty) subarray.",
    example: "[\u22122, 1, \u22123, 4, \u22121, 2, 1, \u22125, 4] \u2192 6  (the subarray 4, \u22121, 2, 1)",
    hint: "Kadane",
    signal: "best contiguous subarray sum",
    brute: "Try every subarray \u2014 O(n\u00b2).",
    better: "Keep a running sum. If it ever goes negative, drop it and restart at 0 \u2014 a negative prefix can only hurt. Track the best sum seen.",
    time: "O(n)", space: "O(1)",
    trap: "Update best before resetting the running sum, so an all-negative array returns its largest value, not 0.",
    steps: {
      lines: [
        "cur and best as we go: \u22122 \u2192 best \u22122, reset.  1 \u2192 cur 1.  \u22123 \u2192 cur \u22122, reset.",
        "4 \u2192 cur 4.  \u22121 \u2192 3.  2 \u2192 5.  1 \u2192 6 (best 6).  \u22125 \u2192 1.  4 \u2192 5.",
        "Best = 6 \u2713"
      ],
      pseudo: []
    },
    template: "T5", bites: {}
  },

  {
    id: 26, type: "full", block: 1, group: "C",
    name: "Next Permutation",
    question: "Rearrange the array into the next larger arrangement (in dictionary order). If it's already the largest, wrap around to the smallest (ascending).",
    example: "[1, 3, 2] \u2192 [2, 1, 3]     [3, 2, 1] \u2192 [1, 2, 3]",
    hint: "Breakpoint from the right",
    signal: "next lexicographically greater permutation",
    brute: "List every permutation in order, find yours, take the next \u2014 O(n! \u00b7 n).",
    better: "(1) From the right, find the first i with a[i] < a[i+1]: the breakpoint. (2) From the right, find the first value bigger than a[i] and swap them. (3) Reverse everything after i. No breakpoint \u2192 reverse the whole array.",
    time: "O(n)", space: "O(1)",
    trap: "Reverse the suffix after the swap (it is descending), don't sort it. The swap partner is the first bigger value from the right.",
    steps: {
      lines: [
        "[2, 1, 5, 4, 3, 0, 0]",
        "Breakpoint: 1 < 5, so i = 1.",
        "First value > 1 from the right is 3. Swap \u2192 [2, 3, 5, 4, 1, 0, 0].",
        "Reverse after i: [5, 4, 1, 0, 0] \u2192 [0, 0, 1, 4, 5].",
        "Result [2, 3, 0, 0, 1, 4, 5] \u2713"
      ],
      pseudo: [
        "i = last index - 1",
        "while i >= 0 and a[i] >= a[i+1]: i--          // breakpoint",
        "if i >= 0:",
        "    j = last index",
        "    while a[j] <= a[i]: j--",
        "    swap a[i], a[j]",
        "reverse a[i+1 .. end]                          // i = -1 reverses everything"
      ]
    },
    template: null,
    bites: {
      python: "Reverse in place with a[i+1:] = a[i+1:][::-1]. Writing a = ... only rebinds your local name.",
      cpp: "std::next_permutation does this in one call. Good to know, but write it by hand when practising."
    }
  },

  {
    id: 27, type: "full", block: 1, group: "C",
    name: "Majority Element-II",
    question: "Find every element that appears more than n/3 times.",
    example: "[1, 1, 1, 3, 3, 2, 2, 2] \u2192 [1, 2]",
    hint: "Moore's voting with two candidates",
    signal: "appears more than n/3 times",
    brute: "Count every element with a hashmap \u2014 O(n) extra space.",
    better: "More than n/3 means at most 2 such elements, so keep two candidates with two counts. Matching a candidate adds to it; otherwise fill an empty slot; otherwise both counts drop by 1. Then verify both.",
    time: "O(n)", space: "O(1) (output aside)",
    trap: "Check x == c1 and x == c2 first, so the second candidate can't equal the first. Always verify with a second pass \u2014 voting only finds suspects.",
    steps: {
      lines: [
        "[1, 1, 1, 3, 3, 2, 2, 2]",
        "1, 1, 1 \u2192 c1 = 1, cnt1 = 3.   3, 3 \u2192 c2 = 3, cnt2 = 2.",
        "2 \u2192 matches neither, both counts drop: cnt1 2, cnt2 1.   2 \u2192 cnt1 1, cnt2 0.",
        "2 \u2192 cnt2 is 0, so c2 = 2, cnt2 = 1.",
        "Verify: 1 appears 3 times and 2 appears 3 times, both > 8/3 \u2192 [1, 2] \u2713"
      ],
      pseudo: []
    },
    template: "T7", bites: {}
  },

  {
    id: 28, type: "full", block: 1, group: "C",
    name: "Find the repeating and missing number",
    question: "An array of size n should hold 1..n. One number appears twice and one is missing. Find both.",
    example: "[3, 1, 2, 5, 3] \u2192 repeating 3, missing 4",
    hint: "Flip signs to mark visited values",
    signal: "one repeated, one missing from 1..n",
    brute: "Count each number from 1..n \u2014 O(n\u00b2), or O(n) extra space with a frequency array.",
    better: "Treat each value v as an address: it belongs at index v \u2212 1. Visit every element and flip the sign of the number at its address. If that address is already negative, v was seen before, so v is the repeating number. After the pass, the one index that is still positive is the missing number (index + 1).",
    time: "O(n)", space: "O(1)",
    trap: "Read each element with abs(), because it may already be flipped. The missing number is the positive index + 1, not the index. The array is changed, so work on a copy if the caller needs the original.",
    steps: {
      lines: [
        "[3, 1, 2, 5, 3], n = 5   (value v lives at index v \u2212 1)",
        "3 \u2192 flip a[2]: [3, 1, \u22122, 5, 3].   1 \u2192 flip a[0]: [\u22123, 1, \u22122, 5, 3].",
        "\u22122 is read as 2 \u2192 flip a[1]: [\u22123, \u22121, \u22122, 5, 3].   5 \u2192 flip a[4]: [\u22123, \u22121, \u22122, 5, \u22123].",
        "Last element \u22123 is read as 3, and a[2] is already negative \u2192 repeating = 3.",
        "Only a[3] is still positive \u2192 missing = 3 + 1 = 4 \u2713"
      ],
      pseudo: [
        "rep = -1;  missing = -1",
        "for i from 0 to n - 1:",
        "    v = abs(a[i])",
        "    if a[v - 1] < 0:  rep = v          // address already flipped: seen before",
        "    else:             a[v - 1] = -a[v - 1]",
        "for i from 0 to n - 1:",
        "    if a[i] > 0:  missing = i + 1      // nobody flipped this address",
        "return (rep, missing)"
      ]
    },
    template: null,
    bites: {}
  },

  {
    id: 29, type: "full", block: 1, group: "C",
    name: "Count Inversions",
    question: "Count the pairs (i, j) with i < j and a[i] > a[j].",
    example: "[5, 3, 2, 4] \u2192 4",
    hint: "Merge sort",
    signal: "out-of-order pairs",
    brute: "Check every pair \u2014 O(n\u00b2).",
    better: "While merging two sorted halves, if left[i] > right[j], everything still left in the left half is also bigger, so add them all at once.",
    time: "O(n log n)", space: "O(n)",
    trap: "Strict > (equal values aren't inversions), and add the whole leftover count, not 1.",
    steps: {
      lines: [
        "Split [5, 3, 2, 4] into [5, 3] and [2, 4].",
        "[5, 3] sorts to [3, 5] with 1 inversion.  [2, 4] has 0.",
        "Merge [3, 5] with [2, 4]: 3 > 2, so add 2 (both 3 and 5 are bigger), take 2.",
        "3 \u2264 4, take 3.  5 > 4, add 1, take 4.",
        "Total 1 + 0 + 2 + 1 = 4 \u2713"
      ],
      pseudo: [
        "merge(left, right):",
        "  while both have items:",
        "    if left[i] <= right[j]: take left[i]",
        "    else: count += (items left in left half); take right[j]"
      ]
    },
    template: "T8",
    bites: {
      java: "Use a long counter: inversions can reach about n\u00b2/2.",
      cpp: "Use a long long counter: inversions can reach about n\u00b2/2."
    }
  },

  {
    id: 31, type: "full", block: 1, group: "C",
    name: "Maximum Product Subarray in an Array",
    question: "Find the largest product of any contiguous subarray.",
    example: "[2, 3, \u22122, 4] \u2192 6  (the subarray 2, 3)",
    hint: "Prefix and suffix products",
    signal: "best contiguous subarray product",
    brute: "Multiply out every subarray \u2014 O(n\u00b2).",
    better: "Keep a product from the left (pre) and a product from the right (suf) in the same loop, and track the largest value either one reaches. A zero wipes out the product, so restart at 1 after it. Why it works: in a stretch with no zeros, the best subarray is a prefix or a suffix of that stretch (an odd number of negatives is fixed by cutting at the first or the last negative).",
    time: "O(n)", space: "O(1)",
    trap: "Reset pre or suf to 1 when it hits 0, or every later product stays 0. Go in BOTH directions: the best subarray can be a suffix, as in [\u22123, 2, 4] \u2192 8.",
    steps: {
      lines: [
        "[2, 3, \u22122, 4]:  pre = suf = 1, best = \u2212\u221e",
        "pre (from the left): 2, 6, \u221212, \u221248 \u2192 best 6",
        "suf (from the right): 4, \u22128, \u221224, \u221248 \u2192 best stays 6",
        "Best = 6 \u2713  (the subarray 2, 3)",
        "Why both: in [\u22123, 2, 4], pre gives \u22123, \u22126, \u221224 but suf gives 4, 8 \u2192 best 8"
      ],
      pseudo: [
        "pre = 1;  suf = 1;  best = -infinity",
        "for i from 0 to n - 1:",
        "    if pre == 0: pre = 1",
        "    if suf == 0: suf = 1",
        "    pre = pre * a[i]",
        "    suf = suf * a[n - 1 - i]",
        "    best = max(best, pre, suf)"
      ]
    },
    template: "T5",
    bites: {
      java: "Products grow fast. Use long if the values or n can be large.",
      cpp: "Products grow fast. Use long long if the values or n can be large."
    }
  },

  {
    id: 32, type: "full", block: 1, group: "C",
    name: "Merge two sorted arrays without extra space",
    question: "Arrays a (size n) and b (size m) are each sorted. Rearrange them in place so a holds the n smallest values and b the rest, both still sorted.",
    example: "a = [1, 4, 8, 10], b = [2, 3, 9] \u2192 a = [1, 2, 3, 4], b = [8, 9, 10]",
    hint: "Swap from the ends, then sort both",
    signal: "merge in place, no extra array",
    brute: "Copy both into a third array and merge \u2014 uses O(n + m) extra space.",
    better: "Compare a's last element with b's first. While a[i] > b[j], swap them and move i left and j right. Then sort each array separately.",
    time: "O(min(n, m) + n log n + m log m)", space: "O(1)",
    trap: "Stop at the first pair already in order. After swapping, both arrays are unsorted, so the final sorts are required.",
    steps: {
      lines: [
        "a = [1, 4, 8, 10], b = [2, 3, 9]",
        "10 > 2, swap \u2192 a = [1, 4, 8, 2], b = [10, 3, 9]",
        "8 > 3, swap \u2192 a = [1, 4, 3, 2], b = [10, 8, 9]",
        "4 \u2264 9, stop.  Sort a \u2192 [1, 2, 3, 4], sort b \u2192 [8, 9, 10] \u2713"
      ],
      pseudo: [
        "i = n - 1;  j = 0",
        "while i >= 0 and j < m and a[i] > b[j]:",
        "    swap a[i], b[j];  i--;  j++",
        "sort a;  sort b"
      ]
    },
    check: "The gap method (O((n + m) log(n + m)), no sorting) is the other standard way. Swap-then-sort is the easier one to remember.",
    template: null,
    bites: {
      python: "Sort in place with a.sort(). Writing a = sorted(a) only rebinds your local name, so the caller's list stays unchanged."
    }
  },

  // ================= GROUP D: sorted and two-pointer sums =================

  {
    id: 21, type: "full", block: 1, group: "D",
    name: "Two Sum",
    question: "Find two numbers in the array that add up to the target and return their indices.",
    example: "[2, 6, 5, 8, 11], target 14 \u2192 indices 1 and 3",
    hint: "Hashmap of values seen",
    signal: "two numbers that add to a target",
    brute: "Try every pair \u2014 O(n\u00b2).",
    better: "For each x, check whether (target \u2212 x) is already in a map of earlier values (value \u2192 index). If yes, you're done; if not, store x.",
    time: "O(n)", space: "O(n)",
    trap: "Look up before inserting, so a number can't pair with itself. Sorting plus two pointers loses the original indices.",
    steps: {
      lines: [
        "[2, 6, 5, 8, 11], target 14, map empty",
        "2 \u2192 need 12, not seen, store 2.  6 \u2192 need 8, not seen, store 6.  5 \u2192 need 9, store 5.",
        "8 \u2192 need 6, found at index 1 \u2192 answer (1, 3) \u2713"
      ],
      pseudo: [
        "seen = empty map",
        "for i, x in array:",
        "    if (target - x) in seen: return (seen[target - x], i)",
        "    seen[x] = i"
      ]
    },
    check: "If a version only asks yes / no, sort + two pointers (O(n log n), O(1) space) also works.",
    template: null, bites: {}
  },

  {
    id: 22, type: "full", block: 1, group: "D",
    name: "3 Sum",
    question: "Find all unique triplets in the array that sum to 0.",
    example: "[\u22121, 0, 1, 2, \u22121, \u22124] \u2192 [\u22121, \u22121, 2], [\u22121, 0, 1]",
    hint: "Sort + fix one + two pointers",
    signal: "all unique triplets with sum 0",
    brute: "Three nested loops, then a set to remove duplicates \u2014 O(n\u00b3).",
    better: "Sort. Fix i, then move two pointers l and r inward: sum too small \u2192 l++, too big \u2192 r\u2212\u2212. Skip repeated values so triplets stay unique.",
    time: "O(n\u00b2)", space: "O(1) extra (output aside)",
    trap: "Skip duplicates for i, and for l and r after a hit; otherwise you output repeated triplets.",
    steps: {
      lines: [
        "Sorted: [\u22124, \u22121, \u22121, 0, 1, 2]",
        "i at \u22121 (first): l = \u22121, r = 2 \u2192 sum 0 \u2713 [\u22121, \u22121, 2].  Move both: l = 0, r = 1 \u2192 sum 0 \u2713 [\u22121, 0, 1].",
        "i at the second \u22121: same value as before, skip.",
        "i at \u22124 and i at 0 find nothing. Two triplets \u2713"
      ],
      pseudo: []
    },
    template: "T6", bites: {}
  },

  {
    id: 23, type: "full", block: 1, group: "D",
    name: "4 Sum",
    question: "Find all unique quadruplets that sum to the target.",
    example: "[1, 0, \u22121, 0, \u22122, 2], target 0 \u2192 [\u22122, \u22121, 1, 2], [\u22122, 0, 0, 2], [\u22121, 0, 0, 1]",
    hint: "Sort + fix two + two pointers",
    signal: "all unique quadruplets",
    brute: "Four nested loops plus a set \u2014 O(n\u2074).",
    better: "Sort. Fix i and j with two loops, then run two pointers l and r on the rest. Skip repeated values at all four positions.",
    time: "O(n\u00b3)", space: "O(1) extra (output aside)",
    trap: "Skip duplicates at all four positions, not just the pointers.",
    steps: {
      lines: [
        "Sorted: [\u22122, \u22121, 0, 0, 1, 2], target 0",
        "Fix \u22122 and \u22121: pointers find 1 + 2 \u2192 [\u22122, \u22121, 1, 2]",
        "Fix \u22122 and 0: pointers find 0 + 2 \u2192 [\u22122, 0, 0, 2]",
        "Fix \u22121 and 0: pointers find 0 + 1 \u2192 [\u22121, 0, 0, 1] \u2713"
      ],
      pseudo: []
    },
    template: "T6",
    bites: {
      java: "Four values near 10\u2079 overflow int. Add them in a long.",
      cpp: "Four values near 10\u2079 overflow int. Add them in a long long."
    }
  },

  // ================= GROUP E: hashing and prefix sums =================

  {
    id: 33, type: "mini", block: 1, group: "E",
    name: "Basic Hashing",
    question: "You get an array and many queries, each asking 'how many times does x appear?'. Answer them all fast.",
    example: "[1, 3, 2, 1, 3], queries 1, 3, 4 \u2192 2, 2, 0",
    idea: "Count every value once into a map (or a plain array if values are small); each query is then a lookup. O(n + q) time, O(n) space, instead of O(n\u00b7q) rescanning.",
    trap: "A direct-index array only works for small, non-negative values; otherwise use a hash map. A missing key means 0.",
    template: null,
    bites: {
      cpp: "In an unordered_map, m[x] on a missing key inserts it with 0. Use m.find(x) or m.count(x) for read-only lookups."
    }
  },

  {
    id: 34, type: "full", block: 1, group: "E",
    name: "Longest Consecutive Sequence in an Array",
    question: "In an unsorted array, find the length of the longest run of consecutive integers (like 1, 2, 3, 4), in any order of appearance.",
    example: "[100, 4, 200, 1, 3, 2] \u2192 4  (1, 2, 3, 4)",
    hint: "Hash set, start only at run starts",
    signal: "consecutive values, unsorted, want O(n)",
    brute: "Sort, then scan the runs \u2014 O(n log n), and skip duplicates.",
    better: "Put every value in a set. For each x whose predecessor (x \u2212 1) is not in the set, x starts a run: count x + 1, x + 2\u2026 while they exist. Keep the longest.",
    time: "O(n)", space: "O(n)",
    trap: "Only start counting at run starts (x \u2212 1 missing); starting everywhere degrades to O(n\u00b2).",
    steps: {
      lines: [
        "Set {100, 4, 200, 1, 3, 2}",
        "100: 99 missing, run of 1.   200: 199 missing, run of 1.",
        "4, 3, 2: each has its predecessor in the set, skip.",
        "1: 0 missing, so walk 2, 3, 4 \u2192 run of 4.  Longest = 4 \u2713"
      ],
      pseudo: [
        "set = all values;  best = 0",
        "for x in set:",
        "    if (x - 1) not in set:             // x starts a run",
        "        len = 1",
        "        while (x + len) in set: len++",
        "        best = max(best, len)"
      ]
    },
    template: null, bites: {}
  },

  {
    id: 35, type: "full", block: 1, group: "E",
    name: "Longest subarray with sum K",
    question: "Find the length of the longest subarray whose sum equals K. Values can be negative.",
    example: "[10, 5, 2, 7, 1, 9], K = 15 \u2192 4  (5, 2, 7, 1)",
    hint: "Prefix sum + hashmap",
    signal: "longest subarray with sum K",
    brute: "Try every subarray \u2014 O(n\u00b2).",
    better: "Keep a running prefix sum. If (sum \u2212 K) appeared as an earlier prefix, the elements after it sum to K. Store each prefix sum's FIRST index in a map, so the length is as large as possible.",
    time: "O(n)", space: "O(n)",
    trap: "Don't overwrite a stored index (the first one is the longest). Seed the map with {0: \u22121} so subarrays from index 0 count.",
    steps: {
      lines: [
        "Prefix sums: 10, 15, 17, 24, 25, 34.  Map starts {0: \u22121}.",
        "At index 1 the sum is 15, need 0 \u2192 found at \u22121 \u2192 length 2.",
        "At index 4 the sum is 25, need 10 \u2192 found at index 0 \u2192 length 4.",
        "Best = 4 \u2713"
      ],
      pseudo: []
    },
    template: "T4",
    bites: {
      java: "Use long for the prefix sum if values can be large.",
      cpp: "Use long long for the prefix sum if values can be large."
    }
  },

  {
    id: 36, type: "full", block: 1, group: "E",
    name: "Largest Subarray with Sum 0",
    question: "Find the length of the longest subarray whose sum is 0.",
    example: "[9, \u22123, 3, \u22121, 6, \u22125] \u2192 5  (\u22123, 3, \u22121, 6, \u22125)",
    hint: "Prefix sum + hashmap (K = 0)",
    signal: "longest subarray with sum 0",
    brute: "Try every subarray \u2014 O(n\u00b2).",
    better: "If the same prefix sum appears at two indices, everything between them sums to 0. Store the first index of each prefix sum; the answer is the biggest gap.",
    time: "O(n)", space: "O(n)",
    trap: "Keep the first index only, and seed {0: \u22121} so a prefix that sums to 0 from the start counts.",
    steps: {
      lines: [
        "Prefix sums: 9, 6, 9, 8, 14, 9.",
        "9 first seen at index 0. It repeats at index 2 \u2192 length 2.",
        "It repeats again at index 5 \u2192 length 5 \u2212 0 = 5.",
        "Best = 5 \u2713"
      ],
      pseudo: []
    },
    template: "T4",
    bites: {
      java: "Use long for the prefix sum if values can be large.",
      cpp: "Use long long for the prefix sum if values can be large."
    }
  },

  {
    id: 37, type: "full", block: 1, group: "E",
    name: "Count subarrays with given sum",
    question: "Count how many subarrays have a sum equal to K.",
    example: "[3, 1, 2, 4], K = 6 \u2192 2  (3, 1, 2 and 2, 4)",
    hint: "Prefix sum + hashmap",
    signal: "count subarrays with sum K",
    brute: "Try every subarray \u2014 O(n\u00b2).",
    better: "Keep a running sum. The subarrays ending here with sum K are as many as the earlier prefixes equal to (sum \u2212 K). Count prefix sums in a map.",
    time: "O(n)", space: "O(n)",
    trap: "Start the map with {0: 1}, or subarrays from index 0 are missed. Look up before storing the current sum.",
    steps: {
      lines: [
        "Map starts {0: 1}, sum 0, count 0.",
        "3 \u2192 sum 3, need \u22123: none.  1 \u2192 sum 4, need \u22122: none.",
        "2 \u2192 sum 6, need 0: found once \u2192 count 1  (3, 1, 2).",
        "4 \u2192 sum 10, need 4: found once \u2192 count 2  (2, 4).  Answer 2 \u2713"
      ],
      pseudo: []
    },
    template: "T4",
    bites: {
      java: "Use long for the running sum and for the count (it can reach about n\u00b2/2).",
      cpp: "Use long long for the running sum and for the count (it can reach about n\u00b2/2)."
    }
  }

]);
