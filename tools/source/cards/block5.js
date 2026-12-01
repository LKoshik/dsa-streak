// DSA Streak flashcards, BLOCK 5: gap-fillers in finished topics + Recursion Hard. 14 cards.
//   #18 (Pascal III), #30 (Reverse Pairs), #38 (xor K), #64, #65, #70 (binary search on answer), #75 (substrings)
//   #93 to #99 (Recursion Hard: palindrome partitioning ... expression add operators)
// Same deck format as blocks 1 to 4. Pure data, no UI. Card id = sheet problem number.
// LOAD ORDER: after block1.js and block2a.js, because this file adds members / variants to templates T1, T4, T8.
// Skipped on purpose: #83 (theory video, no problem to solve).
// Every algorithm here was run and checked against brute force; traces come from those runs.
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };

  // ---------- small patches to templates that live in other blocks ----------
  const T = (id) => window.DSA_DECK.templates.find((t) => t.id === id);
  const addMembers = (id, ...ms) => {
    const t = T(id);
    if (!t) return;
    ms.forEach((m) => { if (!t.members.includes(m)) t.members.push(m); });
  };
  const addVariant = (id, variant) => {
    const t = T(id);
    if (!t) return;
    t.variants = t.variants || [];
    if (!t.variants.some((v) => v.label === variant.label)) t.variants.push(variant);
  };

  addMembers("T8", 30);
  addVariant("T8", {
    label: "Counting rule is NOT the sort order (like #30: a[i] > 2 * a[j])",
    pseudo: [
      "// after both halves are sorted, BEFORE merging:",
      "j = mid + 1",
      "for i from lo to mid:",
      "    while j <= hi and a[i] > 2 * a[j]: j++",
      "    total += j - (mid + 1)              // j never moves back: a bigger a[i] only qualifies more",
      "// then merge the two halves normally, with no counting inside the merge"
    ]
  });

  addMembers("T4", 38);
  addVariant("T4", {
    label: "Prefix XOR (like #38)",
    pseudo: [
      "seen = map { 0 : 1 };  x = 0;  count = 0",
      "for v in array:",
      "    x = x XOR v                            // xor of the prefix so far",
      "    count = count + (seen[x XOR K] or 0)   // XOR undoes itself: (x XOR K) plays the role of (sum - K)",
      "    seen[x] = (seen[x] or 0) + 1"
    ]
  });

  addMembers("T1", 64, 65, 70);
  addVariant("T1", {
    label: "Answer is a real number (like #64)",
    pseudo: [
      "lo = 0;  hi = largest possible              // the answer can be a fraction",
      "repeat 100 times:                           // fixed rounds, not 'while lo != hi'",
      "    mid = (lo + hi) / 2",
      "    if works(mid): hi = mid                 // no +1 here: mid is a real number, not an index",
      "    else:          lo = mid",
      "return hi"
    ]
  });

  // ---------- helpers ----------
  const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, pseudo, template, bites, check) => ({
    id, type: "full", block: 5, group, name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo }, template: template || null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, group, name, question, example, idea, trap, lines, pseudo, template, bites, check) => ({
    id, type: "mini", block: 5, group, name, question, example, idea, trap, template: template || null, bites: bites || {},
    steps: { lines, pseudo }, ...(check ? { check } : {})
  });

  window.DSA_DECK.cards.push(...[

    // ================= GAP-FILLERS =================

    Mi(18, "A2", "Pascal's Triangle III",
      "Given n, print the first n rows of Pascal's triangle.",
      "n = 5 → [1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]",
      "Build each row from the row above it. A row starts and ends with 1, and every middle value is the sum of the two values just above it. (Or build each row alone with the #17 trick and repeat.) O(n²) time, and the answer itself has about n²/2 values.",
      "Row r has r values. Only the middle values are sums; the first and last are always 1, so a row with 1 or 2 values has no sums at all.",
      [
        "n = 5. Row 1 is [1].  Row 2 is [1, 1].",
        "Row 3: start 1, middle = 1 + 1 = 2, end 1 → [1, 2, 1]",
        "Row 4: 1, then 1 + 2 = 3, then 2 + 1 = 3, then 1 → [1, 3, 3, 1]",
        "Row 5: 1, 4, 6, 4, 1 ✓"
      ],
      [
        "triangle = empty list",
        "for r from 1 to n:",
        "    row = array of r ones                         // first and last stay 1",
        "    for i from 1 to r - 2:                        // only the middle values",
        "        row[i] = triangle[r - 2][i - 1] + triangle[r - 2][i]   // two values above",
        "    add row to triangle",
        "return triangle"
      ],
      null,
      {
        java: "Use List<List<Integer>>. int is enough up to about n = 30; use long for bigger rows.",
        cpp: "Use vector<vector<long long>> if n can be above about 30."
      }),

    F(30, "C", "Reverse Pairs",
      "Count the pairs (i, j) with i < j and a[i] > 2 × a[j].",
      "[1, 3, 2, 3, 1] → 2  (3 and 1, two times)",
      "Merge sort: count first, merge after",
      "pairs where the left value is more than twice the right value",
      "Check every pair — O(n²).",
      "Same idea as Count Inversions (#29), but the rule a[i] > 2 × a[j] is not the same as the sort order, so you cannot count inside the merge. Sort both halves first. Then, BEFORE merging, count across them: for each i in the left half, move a pointer j along the right half while a[i] > 2 × a[j]. Then merge normally.",
      "O(n log n)",
      "O(n)",
      "Count BEFORE you merge, while both halves are still sorted. j never goes back, because a bigger a[i] only qualifies more items. And 2 × a[j] must be computed in a wide type, or big values overflow.",
      [
        "[1, 3, 2, 3, 1] splits into [1, 3, 2] and [3, 1]. Count inside each half, then across.",
        "Inside [1, 3, 2]: 1 > 2 × 3? no.  3 > 2 × 2? no.  1 > 2 × 2? no → 0 pairs. It sorts to [1, 2, 3].",
        "Inside [3, 1]: 3 > 2 × 1 → 1 pair. It sorts to [1, 3].",
        "Across: left [1, 2, 3], right [1, 3].  For 1: 1 > 2? no.  For 2: 2 > 2? no.  For 3: 3 > 2 yes, 3 > 6 no → 1 pair.",
        "Total 0 + 1 + 1 = 2 ✓"
      ],
      [
        "sortAndCount(a, lo, hi):",
        "    if lo >= hi: return 0",
        "    mid = (lo + hi) / 2",
        "    total = sortAndCount(a, lo, mid) + sortAndCount(a, mid + 1, hi)",
        "    j = mid + 1",
        "    for i from lo to mid:                    // pass 1: count only",
        "        while j <= hi and a[i] > 2 * a[j]: j++",
        "        total += j - (mid + 1)",
        "    merge a[lo..mid] and a[mid+1..hi] normally   // pass 2: sort only",
        "    return total"
      ],
      "T8",
      {
        java: "Write a[i] > 2L * a[j] (a long multiply). With int, 2 * a[j] can overflow. Keep total in a long.",
        cpp: "Write a[i] > 2LL * a[j]. Keep total in a long long."
      }),

    F(38, "E", "Count subarrays with given xor K",
      "Count the subarrays whose XOR is equal to K.",
      "[4, 2, 2, 6, 4], K = 6 → 4  ([4,2], [2,2,6], [6], [4,2,2,6,4])",
      "Prefix XOR + hashmap (like #37, but with XOR)",
      "count subarrays with xor K",
      "Try every start, and keep a running xor as the end grows — O(n²).",
      "XOR undoes itself: (xor of a[0..i]) XOR (xor of a[0..j]) = xor of a[j+1..i]. So if the prefix xor now is x, a subarray ending here has xor K exactly when an earlier prefix had xor (x XOR K). Count how many times each prefix xor has appeared, and add that count.",
      "O(n)",
      "O(n)",
      "Seed the map with {0: 1} so subarrays that start at index 0 count. Look up (x XOR K) BEFORE you store x. The map stores HOW MANY times (we count all subarrays), not the first index.",
      [
        "[4, 2, 2, 6, 4], K = 6.  Prefix xors: 4, 6, 4, 2, 6.  Map starts {0: 1}.",
        "x = 4: need 4 XOR 6 = 2, not seen. Store 4.",
        "x = 6: need 0, seen once → count 1 ([4, 2]). Store 6.",
        "x = 4: need 2, not seen. Store 4 (now twice).",
        "x = 2: need 4, seen twice → count 3 ([2, 2, 6] and [6]). Store 2.",
        "x = 6: need 0, seen once → count 4 ([4, 2, 2, 6, 4]).  Answer 4 ✓"
      ],
      [
        "seen = map { 0 : 1 };  x = 0;  count = 0",
        "for v in array:",
        "    x = x XOR v                            // xor of the prefix so far",
        "    count = count + (seen[x XOR K] or 0)   // look up BEFORE storing",
        "    seen[x] = (seen[x] or 0) + 1",
        "return count"
      ],
      "T4",
      {
        java: "Use long for count (it can reach n(n+1)/2). map.getOrDefault(x ^ K, 0) avoids null checks.",
        cpp: "Use long long for count. Reading map[x ^ K] creates a 0 if missing, which is harmless here."
      }),

    F(64, "G", "Minimize Max Distance to Gas Station",
      "Gas stations stand at sorted positions on a line. You may add k new stations anywhere (not only on whole numbers). Find the smallest possible value of the biggest gap between neighbouring stations.",
      "[1, 13, 17, 23], k = 5 → 3.0  (an answer within about 0.000001 is accepted)",
      "Binary search on answer, but the answer is a real number",
      "minimize the maximum distance after adding k points",
      "Add the stations one at a time: always put the next one into the currently biggest gap (a max-heap does this in O(k log n)). It is correct, but slow when k is large.",
      "Binary search the biggest allowed gap d. To check d: a gap g needs ceil(g / d) − 1 new stations to be cut into pieces of size at most d. Add this up over all gaps. If the total is ≤ k, d works, so try smaller. If not, try bigger.",
      "O(n · log(max gap / precision))",
      "O(1)",
      "d is a real number, so there is no +1 and no 'lo <= hi'. Use hi = mid when it works and lo = mid when it fails, and run a fixed number of rounds (like 100). A gap exactly d long needs 0 stations: ceil(g / d) − 1 handles that.",
      [
        "Gaps: 12, 4, 6.  k = 5.  lo = 0, hi = 12 (the biggest gap).",
        "d = 6: stations needed = 1 + 0 + 0 = 1 ≤ 5 → works, hi = 6",
        "d = 3: needed = 3 + 1 + 1 = 5 ≤ 5 → works, hi = 3",
        "d = 1.5: needed = 7 + 2 + 3 = 12 > 5 → fails, lo = 1.5",
        "d = 2.25: needed = 5 + 1 + 2 = 8 > 5 → fails, lo = 2.25. The range keeps closing in on 3.",
        "Anything below 3 needs more than 5 stations (d = 2.9 needs 7), so the answer is 3.0 ✓"
      ],
      [
        "lo = 0;  hi = biggest gap between neighbours",
        "repeat 100 times:",
        "    mid = (lo + hi) / 2",
        "    if stationsNeeded(mid) <= k:  hi = mid        // mid is enough, try smaller",
        "    else:                         lo = mid",
        "return hi",
        "",
        "stationsNeeded(d):",
        "    total = 0",
        "    for each gap g between neighbouring stations:",
        "        total = total + ceil(g / d) - 1           // cut g into pieces of size at most d",
        "    return total"
      ],
      "T1",
      {
        python: "math.ceil(g / d) is fine. Python floats are doubles, so 100 rounds is plenty.",
        java: "Use double, and divide as (double) g / d. Math.ceil gives a double, so cast the total to long before comparing with k.",
        cpp: "Use double. ceil() gives a double, so cast the total to long long before comparing with k."
      },
      "Some platforms want the answer rounded to 2 decimals instead. Check the output format on yours."),

    F(65, "G", "Split array - largest sum",
      "Split an array into k continuous parts so that the largest part sum is as small as possible. Return that smallest largest-sum.",
      "[7, 2, 5, 10, 8], k = 2 → 18  ([7, 2, 5] and [10, 8])",
      "Binary search on answer — the same as Painter's Partition",
      "split into k continuous parts, minimize the largest sum",
      "Try every limit from max(a) upward until k parts are enough. (Trying every way to place the cuts is far too slow.)",
      "This is exactly #58 (painters) and #60 (books) in new words. Binary search the limit between max(a) and sum(a). To check a limit, walk left to right and start a new part when the next number would go over the limit. If the number of parts is ≤ k, the limit works.",
      "O(n · log sum)",
      "O(1)",
      "lo = max(a), not 0: one number cannot be cut. If the check gives fewer than k parts, that is fine, because you can always cut a part smaller without raising the largest sum (when k ≤ n). Keep the numbers in order.",
      [
        "[7, 2, 5, 10, 8], k = 2.  lo = 10 (biggest number), hi = 32 (total).",
        "limit 21: [7, 2, 5] (adding 10 would make 24 > 21) | [10, 8] → 2 parts ≤ 2, works → hi = 21",
        "limit 15: [7, 2, 5] | [10] | [8] → 3 parts > 2, fails → lo = 16",
        "limit 18: [7, 2, 5] | [10, 8] → 2 parts, works → hi = 18",
        "limit 17: [7, 2, 5] | [10] | [8] → 3 parts, fails → lo = 18",
        "lo = hi = 18 → answer 18 ✓"
      ],
      [
        "lo = max(a);  hi = sum(a)",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if partsNeeded(mid) <= k:  hi = mid",
        "    else:                      lo = mid + 1",
        "return lo",
        "",
        "partsNeeded(limit):                      // same check as #56 and #58",
        "    parts = 1;  load = 0",
        "    for x in a:",
        "        if load + x > limit: parts++; load = 0",
        "        load = load + x",
        "    return parts"
      ],
      "T1",
      {
        java: "If numbers can be large, keep hi and load in long.",
        cpp: "If numbers can be large, keep hi and load in long long."
      }),

    F(70, "H", "Matrix Median",
      "A matrix has n rows and m columns, and n × m is odd. Every row is sorted. Find the median of all the numbers, without putting them all in one array.",
      "[[1, 3, 5], [2, 6, 9], [3, 6, 9]] → 5  (all sorted: 1 2 3 3 5 6 6 9 9)",
      "Binary search on the value; count with an upper bound in every row",
      "median of a matrix whose rows are sorted",
      "Copy everything into one array and sort it — O(nm log nm) time and O(nm) space.",
      "The median is the smallest value x such that at least (n·m) / 2 + 1 numbers are ≤ x. Binary search x between the smallest and the largest number. To check x, count the numbers ≤ x in each row with an upper bound (#41), and add the counts.",
      "O(n · log m · log(max − min))",
      "O(1)",
      "Count numbers ≤ mid (upper bound), not < mid. lo is the smallest value in the first column and hi is the largest value in the last column (rows are sorted). The final x is always a number from the matrix, because the count only jumps at values that exist.",
      [
        "9 numbers, so we want the smallest x with count(≤ x) ≥ 5.  lo = 1, hi = 9.",
        "x = 5: counts per row 3 + 1 + 1 = 5 ≥ 5 → works, hi = 5",
        "x = 3: counts 2 + 1 + 1 = 4 < 5 → fails, lo = 4",
        "x = 4: counts 2 + 1 + 1 = 4 < 5 → fails, lo = 5",
        "lo = hi = 5 → median 5 ✓"
      ],
      [
        "need = (n * m) / 2 + 1                   // how many numbers must be <= the median",
        "lo = smallest value in the first column;  hi = largest value in the last column",
        "while lo < hi:",
        "    mid = (lo + hi) / 2",
        "    if countAtMost(mid) >= need:  hi = mid",
        "    else:                         lo = mid + 1",
        "return lo",
        "",
        "countAtMost(x):",
        "    total = 0",
        "    for each row:",
        "        total = total + (index of the first element > x in this row)   // upper bound, #41",
        "    return total"
      ],
      "T1",
      {
        python: "bisect.bisect_right(row, x) is the upper bound.",
        java: "Write your own upper bound (a small binary search). Arrays.binarySearch does not give it.",
        cpp: "upper_bound(row.begin(), row.end(), x) - row.begin() is the count of elements <= x."
      },
      "This card is for an odd n × m, as on the sheet. With an even count the median needs two middle values."),

    F(75, "S", "Count Number of Substrings",
      "Count the substrings (not necessarily different) that have exactly K different letters.",
      "s = \"aba\", K = 2 → 3  (ab, ba, aba)",
      "Sliding window: atMost(K) − atMost(K − 1)",
      "count substrings with exactly K distinct characters",
      "Check every substring with a count array — O(n²).",
      "'Exactly K' is hard for a window, but 'at most K' is easy, so answer = atMost(K) − atMost(K − 1). To count atMost(k): move the right end r. If the window has more than k different letters, move the left end l until it is fine again. Every start from l to r gives a valid substring ending at r, so add r − l + 1.",
      "O(n)",
      "O(1)  (26 letters)",
      "Add r − l + 1 (all substrings ending at r), not 1. A letter stops counting as 'different' only when its count falls to 0. Guard k < 0 (return 0). The same trick comes back in #187, #188 and #189.",
      [
        "s = \"aba\", K = 2.  Answer = atMost(2) − atMost(1).",
        "atMost(2): the window never has more than 2 letters. r = 0 adds 1, r = 1 adds 2, r = 2 adds 3 → 6 (all substrings).",
        "atMost(1): r = 0 ('a') adds 1.  r = 1 ('b') makes 2 letters, so move l past 'a' → window 'b', adds 1.  r = 2 ('a') makes 2 letters, move l past 'b' → window 'a', adds 1 → 3.",
        "6 − 3 = 3 ✓  (ab, ba, aba)"
      ],
      [
        "answer = atMost(K) - atMost(K - 1)",
        "",
        "atMost(k):",
        "    if k < 0: return 0",
        "    count = array of 26 zeros;  distinct = 0;  l = 0;  total = 0",
        "    for r from 0 to n - 1:",
        "        count[s[r]]++;  if count[s[r]] == 1: distinct++",
        "        while distinct > k:                // too many letters: shrink from the left",
        "            count[s[l]]--;  if count[s[l]] == 0: distinct--",
        "            l++",
        "        total = total + (r - l + 1)       // every start from l to r works",
        "    return total"
      ],
      null,
      {
        java: "Use long for total: it can reach n(n+1)/2.",
        cpp: "Use long long for total: it can reach n(n+1)/2."
      },
      "On the sheet this is the GeeksforGeeks version: exactly K different letters. If your link asks something else, the card needs changing."),

    // ================= RECURSION HARD =================

    F(93, "R", "Palindrome partitioning",
      "Cut a string into pieces so that every piece is a palindrome. Return all the ways to do it.",
      "aab → [a, a, b] and [aa, b]",
      "Backtracking: choose where the next piece ends",
      "partition so that every part is a palindrome, list all",
      "Generate every way to cut the string (2^(n−1) ways) and keep the ones where every piece is a palindrome.",
      "Cut one piece at a time. From position start, try each end. If s[start..end] is a palindrome, add it to the path and recurse from end + 1. When start reaches n, save a copy of the path. A bad piece is dropped at once, so its whole branch is never explored.",
      "O(n · 2ⁿ)",
      "O(n) depth (output aside)",
      "Save a COPY of the path, because you keep changing it. Undo (remove the last piece) after each recursive call. For long strings, precompute a table of 'is s[i..j] a palindrome' once, instead of checking again and again.",
      [
        "s = aab. Start at 0.",
        "Piece 'a' is a palindrome → path [a], go to 1. Piece 'a' → path [a, a], go to 2. Piece 'b' → path [a, a, b]. start = 3 = n → save [a, a, b] ✓",
        "Undo 'b', undo 'a'. At 1, piece 'ab' is not a palindrome → skip.",
        "Undo 'a'. At 0, piece 'aa' is a palindrome → path [aa], go to 2. Piece 'b' → save [aa, b] ✓",
        "At 0, piece 'aab' is not a palindrome → skip. Done: 2 ways."
      ],
      [
        "go(start, path):",
        "    if start == n:",
        "        save a copy of path;  return",
        "    for end from start to n - 1:",
        "        piece = s[start .. end]                // end is included here",
        "        if piece is a palindrome:",
        "            add piece to path",
        "            go(end + 1, path)",
        "            remove the last piece from path   // undo",
        "",
        "go(0, empty path)"
      ],
      null,
      {
        python: "s[start:end + 1] — the end is NOT included, so add 1. Save path[:] (a copy), not path.",
        java: "s.substring(start, end + 1) — the end is exclusive, so add 1. Save new ArrayList<>(path).",
        cpp: "s.substr(start, end - start + 1) — the second number is a length. result.push_back(path) copies the vector."
      }),

    F(94, "R", "Word Search",
      "Given a grid of letters and a word, tell if the word can be made by walking through neighbouring cells (up, down, left, right). One cell can be used only once for one word.",
      "grid  ABCE / SFCS / ADEE,  word ABCCED → true;  word ABCB → false",
      "DFS from every cell, with backtracking",
      "word in a grid, neighbouring cells, no cell reused",
      "Generate every walk in the grid and compare it with the word. Far too many walks.",
      "Try every cell as the start. From a cell that matches word[k], mark it as used, try the 4 neighbours for word[k + 1], then un-mark it. If k reaches the length of the word, you found it. A wrong letter stops that path at once, so most branches die early.",
      "O(m · n · 3^L)  (L = length of the word)",
      "O(L) depth",
      "Un-mark the cell when you come back (this is the backtrack step), or other paths cannot use it. Check the borders and the letter BEFORE going deeper. Return true as soon as one path works.",
      [
        "Grid: row 0 = A B C E, row 1 = S F C S, row 2 = A D E E.  Word ABCCED.",
        "Start (0,0) A ✓ → right (0,1) B ✓ → right (0,2) C ✓",
        "Next letter C: down (1,2) is C ✓.  Next E: down (2,2) is E ✓.  Next D: left (2,1) is D ✓",
        "All 6 letters matched → true ✓",
        "For ABCB: after A, B, C at (0,2), the next B has no neighbour B (the only B is (0,1) and it is already used) → every path fails → false"
      ],
      [
        "exist():",
        "    for each cell (r, c): if go(r, c, 0): return true",
        "    return false",
        "",
        "go(r, c, k):",
        "    if k == length(word): return true",
        "    if (r, c) is outside the grid or grid[r][c] != word[k]: return false",
        "    saved = grid[r][c];  grid[r][c] = \"#\"          // mark as used",
        "    found = go(r+1, c, k+1) or go(r-1, c, k+1) or go(r, c+1, k+1) or go(r, c-1, k+1)",
        "    grid[r][c] = saved                           // un-mark (backtrack)",
        "    return found"
      ],
      null,
      {
        python: "Strings cannot be changed. Turn each row into a list of characters, or keep a separate visited set.",
        java: "Use char[][]: set board[r][c] = '#' and then restore it. word.toCharArray() makes indexing easy.",
        cpp: "Set board[r][c] = '#' and restore it. Pass the board by reference, not by value."
      }),

    F(95, "R", "N Queen",
      "Place n queens on an n × n board so that no two queens attack each other (same row, column or diagonal). Return all the boards.",
      "n = 4 → 2 boards:  .Q.. / ...Q / Q... / ..Q.   and   ..Q. / Q... / ...Q / .Q..",
      "Backtracking row by row, with column and diagonal sets",
      "place n queens safely, list all the arrangements",
      "Try every way to put n queens on n² squares and check each — hopeless. Even 'one queen per row' gives nⁿ boards.",
      "Put exactly one queen in each row, going down. For row r, try each column c. A square is safe if its column, its '\\' diagonal (r − c) and its '/' diagonal (r + c) are all free. Keep three sets (or boolean arrays) so the check is O(1). Place the queen, go to row r + 1, then remove it.",
      "about O(n!)",
      "O(n) (output aside)",
      "Two squares share a diagonal when r − c is equal, or when r + c is equal. With arrays, store r − c + (n − 1) so the index is never negative. When you come back, free all three marks.",
      [
        "n = 4.  Row 0: try column 0 → mark column 0, r − c = 0, r + c = 0.",
        "Row 1: col 0 same column ✗, col 1 same diagonal (r − c = 0) ✗, col 2 ✓. Row 2: cols 0, 1, 2, 3 all ✗ → dead end, go back.",
        "Row 1: col 3 ✓. Row 2: col 1 ✓. Row 3: cols 0, 1, 2, 3 all ✗ → dead end. Row 0 col 0 gives nothing.",
        "Row 0: col 1 → row 1 col 3 → row 2 col 0 → row 3 col 2 → all 4 rows done → save .Q.. / ...Q / Q... / ..Q. ✓",
        "Row 0: col 2 gives the mirror board ..Q. / Q... / ...Q / .Q..  Row 0: col 3 gives nothing.  Total 2 ✓"
      ],
      [
        "place(r):",
        "    if r == n:",
        "        save the board built from queenCol[0 .. n-1];  return",
        "    for c from 0 to n - 1:",
        "        if c in cols or (r - c) in diag1 or (r + c) in diag2: continue    // attacked",
        "        queenCol[r] = c",
        "        add c to cols;  add (r - c) to diag1;  add (r + c) to diag2",
        "        place(r + 1)",
        "        remove c from cols;  remove (r - c) from diag1;  remove (r + c) from diag2   // undo",
        "",
        "place(0)"
      ],
      null,
      {
        python: "Use sets for the columns, r − c and r + c. Build a row with '.' * c + 'Q' + '.' * (n − c − 1).",
        java: "Use boolean arrays: cols[n], diag1[2n − 1] at index r − c + n − 1, diag2[2n − 1] at index r + c.",
        cpp: "Use vector<bool> (or arrays): cols of size n, and two of size 2n − 1 for the diagonals (index r − c + n − 1 and r + c)."
      }),

    F(96, "R", "Rat in a Maze",
      "A rat starts at the top-left cell of an n × n grid and wants to reach the bottom-right cell. 1 = open, 0 = blocked. It moves Down, Left, Right or Up, and may not visit a cell twice on one path. Return all paths as strings, in sorted order.",
      "[[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]] → DDRDRR, DRDDRR",
      "Backtracking, trying the moves in the order D, L, R, U",
      "all paths from the start to the end of a maze",
      "There is no cheaper way to list all paths: you must walk them. (Trying the moves in any order and sorting the answer at the end works too, but costs extra.)",
      "DFS from (0,0). At each cell, try the moves in the order D, L, R, U (this is alphabetical), so the answer comes out already sorted. Mark the cell as visited, try the moves, then un-mark it. At the last cell, save the path string.",
      "O(4^(n²)) in the worst case",
      "O(n²)",
      "If the start or the end cell is 0, return an empty list. Un-mark the cell when you come back, or you lose other paths. Check the border, the wall and the visited mark BEFORE moving.",
      [
        "Grid: row 0 = 1 0 0 0, row 1 = 1 1 0 1, row 2 = 1 1 0 0, row 3 = 0 1 1 1.",
        "Start (0,0). Try D → (1,0). D → (2,0). At (2,0): D is a wall, L is outside, R → (2,1) is open.",
        "(2,1): D → (3,1). (3,1): D is outside, L is a wall, R → (3,2). (3,2): D is outside, L is visited, R → (3,3) = goal → save DDRDRR ✓",
        "Back at (1,0): D is done, L is outside, R → (1,1). (1,1): D → (2,1). (2,1): D → (3,1), then R, R → save DRDDRR ✓",
        "D came before R at every step, so the list is already sorted ✓"
      ],
      [
        "if grid[0][0] == 0 or grid[n-1][n-1] == 0: return empty list",
        "",
        "go(r, c, path):",
        "    if (r, c) == (n-1, n-1): save path;  return",
        "    visited[r][c] = true",
        "    for (letter, dr, dc) in [(\"D\", 1, 0), (\"L\", 0, -1), (\"R\", 0, 1), (\"U\", -1, 0)]:   // alphabetical",
        "        nr = r + dr;  nc = c + dc",
        "        if inside the grid and grid[nr][nc] == 1 and not visited[nr][nc]:",
        "            go(nr, nc, path + letter)",
        "    visited[r][c] = false                         // un-mark (backtrack)",
        "",
        "go(0, 0, \"\")"
      ],
      null,
      {
        python: "path + letter makes a new string each time, so the path needs no undo. The visited mark still needs one.",
        java: "Pass path + letter, or use a StringBuilder (append, then deleteCharAt the last one to undo).",
        cpp: "Pass path + letter by value, or use string with pop_back() to undo."
      }),

    F(97, "R", "M Coloring Problem",
      "A graph has n nodes and some edges. Can the nodes be coloured with at most m colours so that no two joined nodes have the same colour? Return true or false.",
      "n = 4, m = 3, edges 0-1, 1-2, 2-3, 3-0, 0-2 → true  (colours 1, 2, 3, 2).  With m = 2 → false",
      "Backtracking: colour the nodes one by one",
      "colour nodes so neighbours differ, at most m colours",
      "Try all m^n colourings and check every edge for each one.",
      "Colour node 0, then node 1, and so on. For a node, try colours 1 to m. A colour is safe if no neighbour already has it. If safe, set it and go to the next node. If the later nodes fail, reset this node and try the next colour. If every colour fails, return false to the caller.",
      "O(m^n) worst case, much less with the early cuts",
      "O(n)",
      "Reset the colour to 0 when you go back. Return true the moment all nodes are coloured, so the first answer stops the search. Build the adjacency list first so the neighbour check is quick.",
      [
        "Edges: 0-1, 1-2, 2-3, 3-0, 0-2.  m = 3.  Colours are 1, 2, 3.",
        "Node 0: no coloured neighbour → colour 1.",
        "Node 1: neighbour 0 has 1 → try 1 ✗, 2 ✓ → colour 2.",
        "Node 2: neighbours 0 (colour 1) and 1 (colour 2) → 1 ✗, 2 ✗, 3 ✓ → colour 3.",
        "Node 3: neighbours 2 (colour 3) and 0 (colour 1) → 1 ✗, 2 ✓ → colour 2. All 4 nodes done → true ✓",
        "With m = 2: node 2 would need a third colour (nodes 0, 1, 2 form a triangle). Going back and trying other colours for nodes 1 and 0 never helps → false."
      ],
      [
        "build an adjacency list from the edges",
        "color = array of n zeros                // 0 means 'not coloured yet'",
        "",
        "go(node):",
        "    if node == n: return true           // everyone is coloured",
        "    for c from 1 to m:",
        "        if no neighbour of node has color[neighbour] == c:",
        "            color[node] = c",
        "            if go(node + 1): return true",
        "            color[node] = 0             // undo, try the next colour",
        "    return false",
        "",
        "return go(0)"
      ],
      null,
      {},
      "Some versions give the graph as an adjacency matrix instead of an edge list. The idea is the same."),

    F(98, "R", "Sudoku Solver",
      "Fill the empty cells ('.') of a 9 × 9 Sudoku so that every row, every column and every 3 × 3 box contains the digits 1 to 9 once.",
      "The first row 53..7.... becomes 534678912 (the puzzle has exactly one answer).",
      "Backtracking: first empty cell, try the digits 1 to 9",
      "fill a Sudoku board",
      "Put all 9 digits in every empty cell and check at the end — 9^(empty cells), impossible.",
      "Find the next empty cell. Try the digits 1 to 9. A digit is allowed if it is not already in the cell's row, column or 3 × 3 box. Put it in and solve the rest. If the rest cannot be solved, set the cell back to '.' and try the next digit. If no digit fits, return false to the caller. When no empty cell is left, return true.",
      "O(9^E) worst case  (E = empty cells), far less in practice",
      "O(E) depth",
      "The solver must RETURN true or false. Without it, after finding the answer you would keep going and undo it. Always reset the cell to '.' when a digit fails. The box of cell (r, c) starts at row (r / 3) × 3 and column (c / 3) × 3.",
      [
        "Take the first empty cell: row 0, column 2. Row 0 already has 5, 3, 7. Column 2 has 8. Its box has 5, 3, 6, 9, 8.",
        "So the digits that are left are 1, 2, 4. Try 1: put it in and move on to the next empty cell...",
        "Later some cell has no allowed digit → return false → come back, set this cell to '.' and try 2. That fails too (the puzzle has only one answer, and it is not 1 or 2 here).",
        "Try 4 → the rest of the board fills with no dead end → solve() returns true all the way up ✓.  Row 0 is 534678912."
      ],
      [
        "solve():",
        "    find the first cell (r, c) with board[r][c] == \".\"",
        "    if there is none: return true                 // the board is full",
        "    for d from \"1\" to \"9\":",
        "        if d is not in row r, not in column c, and not in the 3x3 box:",
        "            board[r][c] = d",
        "            if solve(): return true",
        "            board[r][c] = \".\"                      // undo",
        "    return false                                    // no digit fits: go back",
        "",
        "box of (r, c): rows (r / 3) * 3 to +2,  columns (c / 3) * 3 to +2"
      ],
      null,
      {
        python: "Use a list of lists of characters so you can assign board[r][c] = d. Compare characters ('5'), not numbers.",
        java: "char[][] board. Use (char) ('0' + d) to turn a number into a digit character.",
        cpp: "board is a vector<vector<char>>. Loop with char ch = '1'; ch <= '9'; ch++ — digits are characters."
      },
      "On the sheet the board is changed in place and the function returns nothing. Inside, still use a helper that returns bool like above."),

    F(99, "R", "Expression Add Operators",
      "Given a string of digits and a target, put +, − or × between the digits (or nothing, to join digits into a bigger number) so that the expression equals the target. Return all such expressions. A number cannot have a leading zero.",
      "\"123\", target 6 → \"1+2+3\", \"1*2*3\"",
      "Backtracking: choose the next number and the operator, and track the last term",
      "insert + − * between digits to reach a target",
      "Build every expression (4^(n−1) of them) as a string, then evaluate each one. The evaluation is slow and easy to get wrong.",
      "Build the expression while you recurse, and keep two numbers: value (the result so far) and last (the last term that was added or subtracted). For +cur: value + cur, last = cur. For −cur: value − cur, last = −cur. For ×cur: multiplication belongs to the last term only, so value = value − last + last × cur, and last = last × cur. No evaluation is needed at the end: just compare value with target.",
      "O(4ⁿ)",
      "O(n) depth",
      "Multiplication must fix only the last term: value − last + last × cur. The first number has no operator before it. A number with a leading 0 (like '05') is not allowed, but '0' alone is: stop growing the number when its first digit is '0' and it already has more than one digit. Use a wide integer for value.",
      [
        "num = 123, target 6. First number: take 1 → value 1, last 1.",
        "Next number 2:  + gives value 3, last 2.   − gives −1, last −2.   × gives 1 − 1 + 1 × 2 = 2, last 2.",
        "From '1+2' (value 3, last 2) add 3:  + gives 6 = target → save 1+2+3 ✓.   − gives 0, × gives 3 − 2 + 2 × 3 = 7: no.",
        "From '1*2' (value 2, last 2) add × 3: value = 2 − 2 + 2 × 3 = 6 = target → save 1*2*3 ✓",
        "Joined numbers do not work: 12 and 3 give 15, 9, 36;  1 and 23 give 24, −22, 23;  123 alone is 123.  Answer: 1+2+3 and 1*2*3 ✓"
      ],
      [
        "go(i, expr, value, last):",
        "    if i == n:",
        "        if value == target: save expr",
        "        return",
        "    for j from i to n - 1:",
        "        if j > i and num[i] == \"0\": break              // no leading zeros",
        "        cur = the number made of num[i .. j]",
        "        if i == 0:",
        "            go(j + 1, str(cur), cur, cur)               // first number: no operator",
        "        else:",
        "            go(j + 1, expr + \"+\" + str(cur), value + cur, cur)",
        "            go(j + 1, expr + \"-\" + str(cur), value - cur, -cur)",
        "            go(j + 1, expr + \"*\" + str(cur), value - last + last * cur, last * cur)",
        "",
        "go(0, \"\", 0, 0)"
      ],
      null,
      {
        python: "No overflow in Python. Strings are new each call, so expr needs no undo.",
        java: "Use long for value, last and cur ('2147483648' does not fit in int). Pass expr + op + piece, or use a StringBuilder and setLength to undo.",
        cpp: "Use long long for value, last and cur. Pass expr + op + piece by value."
      },
      "The order of the answers is not fixed; judges accept any order.")

  ]);
})();
