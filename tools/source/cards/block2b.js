// DSA Streak flashcards, BLOCK 2 part B: #54 to #63 and #66 to #69 (14 cards).
// Same format as cards-block1.js and cards-block2a.js. Load after cards-block2a.js.
// Templates T1, T2, T3 live in cards-block2a.js; these cards link to them by id.
// Walk-throughs follow the T1 form (lo < hi, hi = mid). Binary-search traces were run and checked.

window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

window.DSA_DECK.cards.push(...[

  // ================= GROUP G: binary search on answer =================

  {
    id: 54, type: "full", block: 2, group: "G",
    name: "Koko eating bananas",
    question: "Koko has piles of bananas and h hours. Each hour she picks one pile and eats up to k bananas from it (a smaller pile still takes the whole hour). Find the smallest k that finishes all piles within h hours.",
    example: "piles [3, 6, 7, 11], h = 8 → 4",
    hint: "Binary search on answer",
    signal: "smallest speed that still works",
    brute: "Try k = 1, 2, 3… until all piles finish within h hours.",
    better: "If speed k works, every faster speed works too. So binary search k between 1 and the biggest pile, where hours(k) = Σ ceil(pile / k). Keep the smallest k with hours ≤ h.",
    time: "O(n · log max)", space: "O(1)",
    trap: "Use ceiling division. When mid works, keep it (hi = mid); don't throw it away.",
    steps: {
      lines: [
        "piles [3, 6, 7, 11], h = 8:  lo = 1, hi = 11",
        "mid 6 → hours 1+1+2+2 = 6 ≤ 8, works → hi = 6.   mid 3 → 1+2+3+4 = 10 > 8, fails → lo = 4.",
        "mid 5 → 1+2+2+3 = 8 ≤ 8, works → hi = 5.   mid 4 → 1+2+2+3 = 8 ≤ 8, works → hi = 4.",
        "lo = hi = 4 → answer 4 ✓"
      ],
      pseudo: [
        "lo = 1;  hi = max(piles)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    hours = sum of ceil(pile / mid) over all piles",
        "    if hours <= h: hi = mid",
        "    else:          lo = mid + 1",
        "return lo"
      ]
    },
    template: "T1",
    bites: {
      java: "The hours sum can exceed int; use long. Ceil without floats: (pile + k - 1) / k.",
      cpp: "The hours sum can exceed int; use long long. Ceil without floats: (pile + k - 1) / k.",
      python: "Don't use /: it gives floats. Use (pile + k - 1) // k."
    }
  },

  {
    id: 55, type: "full", block: 2, group: "G",
    name: "Minimum days to make M bouquets",
    question: "bloomDay[i] is the day flower i blooms. A bouquet needs k ADJACENT bloomed flowers, and each flower is used once. Find the fewest days to make m bouquets, or −1 if it's impossible.",
    example: "bloomDay [7, 7, 7, 7, 12, 7, 7], m = 2, k = 3 → 12",
    hint: "Binary search on answer (days)",
    signal: "minimum days so that m groups of k adjacent flowers are ready",
    brute: "Try day = 1, 2, 3… until enough bouquets can be made.",
    better: "If m bouquets are possible on day d, they're possible on any later day. Binary search the day between min and max of bloomDay. To check a day, scan left to right counting a run of bloomed flowers; every k in a row makes a bouquet.",
    time: "O(n · log max)", space: "O(1)",
    trap: "First check m · k > n → −1. In the check, an unbloomed flower resets the run, and so does finishing a bouquet.",
    steps: {
      lines: [
        "[7, 7, 7, 7, 12, 7, 7], m = 2, k = 3: m · k = 6 ≤ 7 flowers, so it's possible.  lo = 7, hi = 12",
        "mid 9 → flowers 1–4 bloomed, 5th not, 6–7 bloomed: runs of 4 and 2 → 1 bouquet < 2, fails → lo = 10.",
        "mid 11 → same runs, 1 bouquet, fails → lo = 12.",
        "lo = hi = 12 → answer 12 ✓"
      ],
      pseudo: [
        "if m * k > n: return -1",
        "lo = min(bloomDay);  hi = max(bloomDay)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if bouquets(mid) >= m: hi = mid",
        "    else:                  lo = mid + 1",
        "return lo",
        "",
        "bouquets(day):",
        "    run = 0;  count = 0",
        "    for x in bloomDay:",
        "        if x <= day:",
        "            run++",
        "            if run == k: count++; run = 0",
        "        else:",
        "            run = 0",
        "    return count"
      ]
    },
    template: "T1",
    bites: {
      java: "m · k can overflow int. Multiply in long before comparing with n.",
      cpp: "m · k can overflow int. Multiply in long long before comparing with n."
    }
  },

  {
    id: 56, type: "full", block: 2, group: "G",
    name: "Capacity to Ship Packages Within D Days",
    question: "Packages must ship in the given order, and a ship carries at most its capacity each day. Find the smallest capacity that ships everything within D days.",
    example: "weights [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], D = 5 → 15",
    hint: "Binary search on answer (minimize the biggest load)",
    signal: "smallest capacity so everything ships within D days",
    brute: "Try capacities from the heaviest package upward until the days fit.",
    better: "A bigger ship never needs more days, so binary search the capacity between the heaviest package and the total weight. To check one, load packages greedily in order, starting a new day when the next one won't fit; count the days.",
    time: "O(n · log sum)", space: "O(1)",
    trap: "Start lo at the heaviest package (a smaller ship can never carry it), not 1. The greedy check keeps the order.",
    steps: {
      lines: [
        "weights 1..10, D = 5:  lo = 10 (heaviest), hi = 55 (total)",
        "mid 32 → 2 days, works → hi = 32.   mid 21 → 3 days, works → hi = 21.   mid 15 → 5 days, works → hi = 15.",
        "mid 12 → 6 days, fails → lo = 13.   mid 14 → 6 days, fails → lo = 15.",
        "lo = hi = 15 → answer 15 ✓"
      ],
      pseudo: [
        "lo = max(weights);  hi = sum(weights)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if daysNeeded(mid) <= D: hi = mid",
        "    else:                    lo = mid + 1",
        "return lo",
        "",
        "daysNeeded(cap):",
        "    days = 1;  load = 0",
        "    for w in weights:",
        "        if load + w > cap: days++; load = 0",
        "        load = load + w",
        "    return days"
      ]
    },
    template: "T1", bites: {}
  },

  {
    id: 57, type: "full", block: 2, group: "G",
    name: "Kth Missing Positive Number",
    question: "A sorted array holds distinct positive integers. The positive integers not in it are 'missing'. Find the kth missing one.",
    example: "[2, 3, 4, 7, 11], k = 5 → 9   (missing: 1, 5, 6, 8, 9, 10, …)",
    hint: "Binary search on index (missing count)",
    signal: "kth missing number in a sorted array",
    brute: "Count 1, 2, 3…, skipping numbers that are in the array, until you've counted k missing — O(n + k).",
    better: "Before a[i], exactly a[i] − (i + 1) numbers are missing (a[i] would equal i + 1 if nothing were missing). That count only grows with i, so binary search the first index with at least k missing. The answer is then k + that index.",
    time: "O(log n)", space: "O(1)",
    trap: "Return k + lo (lo = how many array values sit before the answer). If no index has k missing, lo = n and the formula still holds.",
    steps: {
      lines: [
        "[2, 3, 4, 7, 11]: missing before each value = 1, 1, 1, 3, 6.  k = 5, lo = 0, hi = 5",
        "mid 2 → 1 < 5, lo = 3.   mid 4 → 6 ≥ 5, hi = 4.   mid 3 → 3 < 5, lo = 4.",
        "lo = 4, so 4 array values (2, 3, 4, 7) sit before the answer.",
        "Answer = k + lo = 5 + 4 = 9 ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n                         // n = 'no index qualifies'",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if a[mid] - (mid + 1) >= k: hi = mid   // already k or more missing before a[mid]",
        "    else:                       lo = mid + 1",
        "return k + lo"
      ]
    },
    check: "Assumes a strictly increasing array of positive integers and k ≥ 1. This is the same shape as T1 / lower bound, run on the index.",
    template: "T1", bites: {}
  },

  {
    id: 58, type: "full", block: 2, group: "G",
    name: "Painter's Partition",
    question: "Boards of given lengths are painted in order. Each painter paints one continuous section, all painters work at the same time, and 1 unit of length takes 1 unit of time. With k painters, find the minimum time to paint everything.",
    example: "boards [10, 20, 30, 40], k = 2 → 60",
    hint: "Binary search on answer (minimize the biggest workload)",
    signal: "split into k continuous parts, minimize the largest part",
    brute: "Try every time limit from the longest board upward until k painters are enough.",
    better: "Same search as #56: binary search the time between the longest board and the total length. To check a time T, give boards to a painter in order until the next one won't fit under T, then start a new painter. Works if painters needed ≤ k.",
    time: "O(n · log sum)", space: "O(1)",
    trap: "lo must be the longest board (a board can't be split). The greedy check must keep the boards in order.",
    steps: {
      lines: [
        "Same loop and greedy check as #56 (packages = boards, days = painters).",
        "boards [10, 20, 30, 40], k = 2:  lo = 40, hi = 100",
        "mid 70 → 2 painters, works → hi = 70.   mid 55 → 3 painters, fails → lo = 56.   mid 63 → works → hi = 63.",
        "mid 59 → fails → lo = 60.   mid 61 → works → hi = 61.   mid 60 → works → hi = 60.",
        "lo = hi = 60 → answer 60  (10 + 20 + 30 | 40) ✓"
      ],
      pseudo: [
        "lo = max(boards);  hi = sum(boards)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if paintersNeeded(mid) <= k:  hi = mid",
        "    else:                         lo = mid + 1",
        "return lo",
        "",
        "paintersNeeded(limit):",
        "    painters = 1;  load = 0",
        "    for b in boards:",
        "        if load + b > limit: painters++; load = 0",
        "        load = load + b",
        "    return painters"
      ]
    },
    template: "T1", bites: {}
  },

  {
    id: 59, type: "full", block: 2, group: "G",
    name: "Aggressive Cows",
    question: "Stalls sit at given positions. Place k cows in stalls so that the smallest distance between any two cows is as large as possible. Return that largest smallest-distance.",
    example: "stalls [0, 3, 4, 7, 10, 9], k = 4 → 3",
    hint: "Binary search on answer (maximize the minimum)",
    signal: "maximize the minimum distance",
    brute: "Try distances d = 1, 2, 3… and keep the largest one that still fits k cows.",
    better: "Sort the stalls. If distance d works, any smaller d works too, so binary search d between 1 and (last − first). To check d: put the first cow in the first stall, then each next cow in the first stall at least d beyond the previous one; works if you place ≥ k cows.",
    time: "O(n log n + n · log range)", space: "O(1)",
    trap: "Sort the stalls first. You want the LARGEST d that works, so round mid up.",
    steps: {
      lines: [
        "Sorted stalls [0, 3, 4, 7, 9, 10], k = 4:  lo = 1, hi = 10",
        "mid 6 → cows at 0, 7 → only 2, fails → hi = 5.",
        "mid 3 → cows at 0, 3, 7, 10 → 4, works → lo = 3.",
        "mid 4 → cows at 0, 4, 9 → 3, fails → hi = 3.   lo = hi = 3 → answer 3 ✓"
      ],
      pseudo: [
        "sort stalls",
        "lo = 1;  hi = last stall - first stall",
        "while lo < hi:",
        "    mid = (lo + hi + 1) / 2              // round UP",
        "    if cowsPlaced(mid) >= k: lo = mid",
        "    else:                    hi = mid - 1",
        "return lo",
        "",
        "cowsPlaced(d):",
        "    count = 1;  last = stalls[0]",
        "    for s in stalls from the second:",
        "        if s - last >= d: count++; last = s",
        "    return count"
      ]
    },
    template: "T1", bites: {}
  },

  {
    id: 60, type: "full", block: 2, group: "G",
    name: "Book Allocation Problem",
    question: "Books with given page counts go to m students. Each student gets a continuous block of books, and everyone gets at least one book. Minimize the largest number of pages any student reads. Return −1 if there are fewer books than students.",
    example: "pages [25, 46, 28, 49, 24], m = 4 → 71",
    hint: "Binary search on answer (minimize the biggest load)",
    signal: "split into m continuous parts, minimize the largest part",
    brute: "Try every page limit from the biggest book upward until m students are enough.",
    better: "Same search as #56 and #58: binary search the limit between the biggest book and the total pages. To check a limit, hand out books in order until the next won't fit, then start a new student. Works if students needed ≤ m.",
    time: "O(n · log sum)", space: "O(1)",
    trap: "If m > number of books return −1. A limit that needs FEWER than m students still works, because you can split further without raising the maximum.",
    steps: {
      lines: [
        "Same loop and greedy check as #56 (packages = books, days = students).",
        "pages [25, 46, 28, 49, 24], m = 4:  lo = 49, hi = 172",
        "mid 110 → 2 students, works → hi = 110.   mid 79 → 3, works → hi = 79.   mid 64 → 5, fails → lo = 65.",
        "mid 72 → 4, works → hi = 72.   mid 68 → fails → lo = 69.   mid 70 → fails → lo = 71.   mid 71 → 4, works → hi = 71.",
        "lo = hi = 71 → answer 71  (25 + 46 | 28 | 49 | 24) ✓"
      ],
      pseudo: [
        "if m > n: return -1",
        "lo = max(pages);  hi = sum(pages)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if studentsNeeded(mid) <= m:  hi = mid",
        "    else:                         lo = mid + 1",
        "return lo",
        "",
        "studentsNeeded(limit):",
        "    students = 1;  load = 0",
        "    for p in pages:",
        "        if load + p > limit: students++; load = 0",
        "        load = load + p",
        "    return students"
      ]
    },
    check: "Assumes −1 is returned when students outnumber books.",
    template: "T1", bites: {}
  },

  // ================= GROUP H: harder binary search =================

  {
    id: 61, type: "full", block: 2, group: "H",
    name: "Find peak element",
    question: "Find an index i where a[i] is bigger than both neighbours (outside the array counts as −∞). Any peak is fine.",
    example: "[1, 2, 1, 3, 5, 6, 4] → index 1 or 5",
    hint: "Binary search on slope",
    signal: "any element bigger than both neighbours",
    brute: "Scan and check every element — O(n).",
    better: "Compare a[mid] with a[mid + 1]. If it's going uphill (a[mid] < a[mid + 1]), a peak must lie to the right. Otherwise a peak is at mid or to the left. The ends count as −∞, so a peak always exists.",
    time: "O(log n)", space: "O(1)",
    trap: "Compare with the right neighbour and use hi = mid (not mid − 1): mid itself may be the peak.",
    steps: {
      lines: [
        "[1, 2, 1, 3, 5, 6, 4]:  lo = 0, hi = 6",
        "mid 3 → 3 < 5, uphill, lo = 4.   mid 5 → 6 > 4, downhill, hi = 5.   mid 4 → 5 < 6, uphill, lo = 5.",
        "lo = hi = 5 → peak at index 5 (value 6) ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n - 1",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if a[mid] < a[mid + 1]: lo = mid + 1     // uphill: a peak is to the right",
        "    else:                   hi = mid         // downhill: a peak is at mid or left",
        "return lo"
      ]
    },
    check: "Assumes adjacent elements are distinct and the function returns an index of any peak.",
    template: null, bites: {}
  },

  {
    id: 62, type: "full", block: 2, group: "H",
    name: "Median of 2 sorted arrays",
    question: "Two sorted arrays a and b. Find the median of all their elements combined, as if merged. Odd total → the middle value; even total → the average of the two middle values.",
    example: "a = [1, 2], b = [3, 4, 5, 6] → 3.5",
    hint: "Binary search the partition of the smaller array",
    signal: "median of two sorted arrays, faster than merging",
    brute: "Merge both arrays and read the middle — O(n + m).",
    better: "The median splits everything into a left half and a right half. Binary search how many elements i the smaller array contributes to the left half; the other array contributes j = half − i. The split is right when each side's biggest left value ≤ the other side's smallest right value. Otherwise move i.",
    time: "O(log(min(n, m)))", space: "O(1)",
    trap: "Search on the smaller array so j stays in range. Use −∞ and +∞ when a split touches an array's edge.",
    steps: {
      lines: [
        "a = [1, 2] (the smaller), b = [3, 4, 5, 6]. The left half holds (2 + 4 + 1) / 2 = 3 elements.",
        "Try i = 1 from a, so j = 2 from b:  left 1 | 3, 4   right 2 | 5, 6.   Is 4 ≤ 2? No → too few from a, lo = 2.",
        "Try i = 2, j = 1:  left 1, 2 | 3   right (nothing = +∞) | 4, 5, 6.   2 ≤ 4 and 3 ≤ ∞ ✓",
        "Even total: median = (max(2, 3) + min(∞, 4)) / 2 = 3.5 ✓"
      ],
      pseudo: [
        "let A be the smaller array, B the other;  half = (n + m + 1) / 2",
        "lo = 0;  hi = size of A",
        "while lo <= hi:",
        "    i = (lo + hi) / 2;  j = half - i              // i from A, j from B go left",
        "    maxLeftA = A[i-1] or -inf;   minRightA = A[i] or +inf",
        "    maxLeftB = B[j-1] or -inf;   minRightB = B[j] or +inf",
        "    if maxLeftA <= minRightB and maxLeftB <= minRightA:",
        "        if (n + m) is odd: return max(maxLeftA, maxLeftB)",
        "        return (max(maxLeftA, maxLeftB) + min(minRightA, minRightB)) / 2",
        "    else if maxLeftA > minRightB: hi = i - 1       // took too many from A",
        "    else:                         lo = i + 1       // took too few from A"
      ]
    },
    check: "Odd total returns the middle value; even total returns the average (possibly a decimal). Some versions round differently.",
    template: null,
    bites: {
      java: "Average with / 2.0 (a double); (x + y) / 2 truncates. Use Integer.MIN_VALUE / MAX_VALUE as the ±∞ sentinels.",
      cpp: "Average with / 2.0 (a double); (x + y) / 2 truncates. Use INT_MIN / INT_MAX as the ±∞ sentinels.",
      python: "float('-inf') and float('inf') work as the sentinels."
    }
  },

  {
    id: 63, type: "full", block: 2, group: "H",
    name: "Kth element of 2 sorted arrays",
    question: "Two sorted arrays a and b and a number k. Find the kth smallest element of everything combined (counting from 1).",
    example: "a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5 → 6",
    hint: "Same partition search as the median",
    signal: "kth smallest of two sorted arrays",
    brute: "Merge until you've passed k elements — O(k).",
    better: "Same split idea as #62, but the left side must hold exactly k elements: take i from the smaller array and j = k − i from the other. When the split is valid, the kth smallest is the biggest value on the left side.",
    time: "O(log(min(n, m)))", space: "O(1)",
    trap: "i can only range from max(0, k − m) to min(k, n), so that j = k − i stays inside the other array.",
    steps: {
      lines: [
        "A = [1, 4, 8, 10] (smaller), B = [2, 3, 6, 7, 9], k = 5:  i runs from max(0, 5 − 5) = 0 to min(5, 4) = 4.",
        "Try i = 2, j = 3:  left 1, 4 | 2, 3, 6   right 8, 10 | 7, 9.",
        "Check 4 ≤ 7 and 6 ≤ 8 ✓ → valid split.",
        "Answer = max(4, 6) = 6 ✓"
      ],
      pseudo: [
        "let A be the smaller array (size n), B the other (size m)",
        "lo = max(0, k - m);  hi = min(k, n)           // i = how many we take from A",
        "while lo <= hi:",
        "    i = (lo + hi) / 2;  j = k - i",
        "    maxLeftA = A[i-1] or -inf;   minRightA = A[i] or +inf",
        "    maxLeftB = B[j-1] or -inf;   minRightB = B[j] or +inf",
        "    if maxLeftA <= minRightB and maxLeftB <= minRightA: return max(maxLeftA, maxLeftB)",
        "    else if maxLeftA > minRightB: hi = i - 1",
        "    else:                         lo = i + 1"
      ]
    },
    template: null, bites: {}
  },

  {
    id: 66, type: "full", block: 2, group: "H",
    name: "Find row with maximum 1's",
    question: "Each row of a 0/1 matrix is sorted (all 0s, then all 1s). Find the row with the most 1s. On a tie, the smaller index wins; if there are no 1s at all, return −1.",
    example: "[[0, 1, 1], [1, 1, 1], [0, 0, 0]] → 1",
    hint: "Lower bound in each row",
    signal: "sorted rows of 0s and 1s, row with most 1s",
    brute: "Count the 1s in every row — O(n · m).",
    better: "In each row, the first 1's position is a lower bound search for the value 1, and the row's 1s = m − that index. Track the row with the biggest count.",
    time: "O(n · log m)", space: "O(1)",
    trap: "A row with no 1s has lower bound m, i.e. 0 ones. Update only on a strictly bigger count so ties keep the smaller index.",
    steps: {
      lines: [
        "[[0, 1, 1], [1, 1, 1], [0, 0, 0]], m = 3",
        "Row 0: first 1 at index 1 → 2 ones.   Row 1: first 1 at index 0 → 3 ones.   Row 2: no 1, index 3 → 0 ones.",
        "Biggest count 3, in row 1 ✓"
      ],
      pseudo: [
        "best = -1;  bestCount = 0",
        "for each row r:",
        "    first1 = lowerBound(row r, 1)          // first index with value >= 1",
        "    count = m - first1",
        "    if count > bestCount: bestCount = count; best = r",
        "return best"
      ]
    },
    check: "Assumes 0-indexed rows and −1 when no row has a 1. A staircase walk (O(n + m)) is the other standard method.",
    template: "T2", bites: {}
  },

  {
    id: 67, type: "full", block: 2, group: "H",
    name: "Search in a 2D Matrix",
    question: "Each row of the matrix is sorted, and each row starts with a number bigger than the last number of the row above. Does target exist?",
    example: "[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target = 3 → true",
    hint: "Treat it as one flattened sorted array",
    signal: "rows sorted, and each row continues from the previous one",
    brute: "Scan every cell — O(n · m).",
    better: "Read the matrix row by row as one long sorted list of n · m numbers. Binary search indices 0 .. n·m − 1, and turn mid into a cell: row = mid / m, col = mid % m.",
    time: "O(log(n · m))", space: "O(1)",
    trap: "Divide and take the remainder by the number of COLUMNS (m), not rows.",
    steps: {
      lines: [
        "4 columns, lo = 0, hi = 11, target 3",
        "mid 5 → row 1, col 1 → 11 > 3, hi = 4.   mid 2 → row 0, col 2 → 5 > 3, hi = 1.",
        "mid 0 → 1 < 3, lo = 1.   mid 1 → row 0, col 1 → 3 = target ✓"
      ],
      pseudo: [
        "lo = 0;  hi = n * m - 1",
        "while lo <= hi:",
        "    mid = (lo + hi) / 2",
        "    v = mat[mid / m][mid % m]              // m = number of columns",
        "    if v == target: return true",
        "    else if v < target: lo = mid + 1",
        "    else:               hi = mid - 1",
        "return false"
      ]
    },
    template: "T2", bites: {}
  },

  {
    id: 68, type: "full", block: 2, group: "H",
    name: "Search in 2D matrix - II",
    question: "Each row is sorted left to right and each column is sorted top to bottom, but rows are NOT chained to each other like in #67. Does target exist?",
    example: "[[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], …], target = 5 → true",
    hint: "Staircase walk from a corner (not binary search)",
    signal: "rows sorted and columns sorted",
    brute: "Scan every cell — O(n · m). Or binary search each row — O(n · log m).",
    better: "Start at the top-right corner. If the cell is bigger than target, the whole column below is bigger too, so move left. If it's smaller, the whole row to its left is smaller, so move down. Each step throws away a row or a column.",
    time: "O(n + m)", space: "O(1)",
    trap: "Start at the top-right (or bottom-left): from the top-left both directions grow, so you can't decide. Don't use the flatten trick from #67.",
    steps: {
      lines: [
        "Target 5, start at the top-right: 15",
        "15 > 5 → left to 11.   11 > 5 → left to 7.   7 > 5 → left to 4.",
        "4 < 5 → down to row 1, same column: 5 = target ✓"
      ],
      pseudo: [
        "r = 0;  c = m - 1",
        "while r < n and c >= 0:",
        "    if mat[r][c] == target: return true",
        "    else if mat[r][c] > target: c--        // the whole column below is bigger",
        "    else:                       r++        // the whole row to the left is smaller",
        "return false"
      ]
    },
    template: null, bites: {}
  },

  {
    id: 69, type: "full", block: 2, group: "H",
    name: "Find Peak Element - II",
    question: "In a matrix where no two adjacent cells are equal, find a cell bigger than its 4 neighbours (outside the grid counts as −∞). Return its position; any peak is fine.",
    example: "[[1, 2, 3, 4], [2, 3, 9, 5], [3, 4, 6, 7]] → (1, 2), value 9",
    hint: "Binary search on columns, using the column max",
    signal: "peak in a 2D grid",
    brute: "Check every cell against its 4 neighbours — O(n · m).",
    better: "Take the middle column and find its biggest cell. Compare it with its left and right neighbours: bigger than both → peak. If the right neighbour is bigger, a peak exists to the right (lo = mid + 1); otherwise to the left (hi = mid − 1).",
    time: "O(n · log m)", space: "O(1)",
    trap: "Always use the maximum of the whole column, not just a cell. Its up and down neighbours are then automatically smaller. Treat missing neighbours as −∞.",
    steps: {
      lines: [
        "3 × 4 grid, lo = 0, hi = 3",
        "mid 1 → column [2, 3, 4], max 4 in row 2. Left 3, right 6 → right is bigger, lo = 2.",
        "mid 2 → column [3, 9, 6], max 9 in row 1. Left 3, right 5 → 9 beats both → peak (1, 2) ✓"
      ],
      pseudo: [
        "lo = 0;  hi = m - 1",
        "while lo <= hi:",
        "    mid = (lo + hi) / 2",
        "    r = row of the maximum in column mid",
        "    left  = mat[r][mid-1] or -inf;   right = mat[r][mid+1] or -inf",
        "    if mat[r][mid] > left and mat[r][mid] > right: return (r, mid)",
        "    else if right > mat[r][mid]: lo = mid + 1",
        "    else:                        hi = mid - 1"
      ]
    },
    check: "Assumes no two adjacent cells are equal, and that returning any peak's position is accepted.",
    template: null, bites: {}
  }

]);
