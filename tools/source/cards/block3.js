// DSA Streak flashcards, BLOCK 3: Arrays basics (#1-11), Arrays medium (#15-17, 19, 20, 24), Strings (#71-74, 76, 77).
// Same deck format as blocks 1-2 (templates: none here). F = "full" card, Mi = "mini" card.
(function () {
window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };
const F = (id, group, name, question, example, hint, signal, brute, better, time, space, trap, lines, bites, check) => ({
  id, type: "full", block: 3, group, name, question, example, hint, signal, brute, better, time, space, trap,
  steps: { lines, pseudo: [] }, template: null, bites: bites || {}, ...(check ? { check } : {})
});
const Mi = (id, group, name, question, example, idea, trap, bites) => ({
  id, type: "mini", block: 3, group, name, question, example, idea, trap, template: null, bites: bites || {}
});
window.DSA_DECK.cards.push(...[
  Mi(1, "A", "Linear Search", "Given an array and a number x, return the index of x, or −1 if it is not there.", "[4, 9, 2, 7], x = 2 → 2",
    "Walk from left to right and compare each element with x. Return the index at the first match. If the loop ends, return −1. O(n) time, O(1) space.",
    "Return −1 after the loop, not inside it, or you stop after the first element.",
    { python: "list.index(x) raises an error when x is missing. Use a loop or check x in list first." }),
  Mi(2, "A", "Largest Element", "Find the largest number in an array.", "[3, 8, 1, 6] → 8",
    "Keep one variable, max. Start it with a[0] and update it whenever you see something bigger. O(n) time, O(1) space.",
    "Do not start max at 0. If all numbers are negative, you will return the wrong answer."),
  Mi(3, "A", "Second Largest Element", "Find the second largest distinct number in an array.", "[7, 7, 5, 3] → 5",
    "One pass with two variables, largest and second. If x > largest: second = largest, then largest = x. Else if x > second and x ≠ largest: second = x. O(n) time, O(1) space.",
    "Move largest into second before you overwrite largest. Use x ≠ largest so duplicates do not count. If all values are equal, there is no second (return −1)."),
  Mi(4, "A", "Maximum Consecutive Ones", "In an array of 0s and 1s, find the longest run of 1s.", "[1, 1, 0, 1, 1, 1] → 3",
    "Keep count and best. On a 1: count + 1 and best = max(best, count). On a 0: count = 0. O(n) time, O(1) space.",
    "Update best every time you count a 1, so a run at the very end is not missed."),
  Mi(5, "A", "Left Rotate Array by One", "Move every element one place to the left. The first element goes to the end.", "[1, 2, 3, 4, 5] → [2, 3, 4, 5, 1]",
    "Save a[0] in temp. Shift every element one step left, from left to right. Put temp at the last place. O(n) time, O(1) space.",
    "Save the first element before you shift, or it is lost.",
    { python: "a[1:] + a[:1] gives the answer, but it builds a new list (O(n) extra space)." }),
  F(6, "A", "Left Rotate Array by K Places", "Rotate the array k places to the left.", "[1, 2, 3, 4, 5, 6, 7], k = 3 → [4, 5, 6, 7, 1, 2, 3]",
    "Reverse three times", "rotate by k places",
    "Rotate by one, k times: O(n·k). Or copy into a new array with new[(i + n − k) % n] = a[i] (that is the destination index): O(n) extra space.",
    "Set k = k % n. Reverse the first k elements, reverse the remaining n − k elements, then reverse the whole array.",
    "O(n)", "O(1)", "Always do k = k % n first, because k can be bigger than n. Reverse the first k, not the last k, for a LEFT rotation.",
    ["[1, 2, 3, 4, 5, 6, 7], k = 3", "Reverse first 3: [3, 2, 1, 4, 5, 6, 7]", "Reverse the rest: [3, 2, 1, 7, 6, 5, 4]", "Reverse all: [4, 5, 6, 7, 1, 2, 3] ✓"]),
  F(7, "A", "Move Zeros to End", "Move all zeros to the end. Keep the order of the other numbers.", "[0, 1, 0, 3, 12] → [1, 3, 12, 0, 0]",
    "Two pointers: a write position", "move zeros to the end, keep the order of the others",
    "Copy the non-zero numbers to a new array, then fill the rest with zeros: O(n) extra space.",
    "Keep a write pointer j (the next place for a non-zero). Scan i from left to right. When a[i] ≠ 0, swap a[i] with a[j] and j + 1.",
    "O(n)", "O(1)", "The order of the non-zero numbers must stay the same, so scan from the left. Swapping a cell with itself (i = j) is fine.",
    ["[0, 1, 0, 3, 12], j = 0", "i = 1 (1): swap with j = 0 → [1, 0, 0, 3, 12], j = 1", "i = 3 (3): swap with j = 1 → [1, 3, 0, 0, 12], j = 2", "i = 4 (12): swap with j = 2 → [1, 3, 12, 0, 0] ✓"]),
  F(8, "A", "Remove duplicates from sorted array", "Remove duplicates in place. Return how many unique values there are. The first part of the array must hold them.", "[1, 1, 2, 2, 3] → 3, array starts [1, 2, 3]",
    "Two pointers: slow and fast", "sorted array, remove duplicates in place",
    "Put everything in a set and write it back: O(n) extra space.",
    "Slow pointer j marks the last unique value. Fast pointer i goes from 1 to n − 1. If a[i] ≠ a[j]: j + 1, then a[j] = a[i]. The answer is j + 1.",
    "O(n)", "O(1)", "This works because duplicates sit next to each other in a sorted array. Return j + 1 (a count), not j (an index).",
    ["[1, 1, 2, 2, 3], j = 0", "i = 1: 1 = 1, skip", "i = 2: 2 ≠ 1 → j = 1, a[1] = 2", "i = 3: 2 = 2, skip", "i = 4: 3 ≠ 2 → j = 2, a[2] = 3", "Answer j + 1 = 3, first three are 1, 2, 3 ✓"]),
  F(9, "A", "Find missing number", "An array holds n − 1 different numbers from 1 to n. Find the missing one.", "[1, 2, 4, 5], n = 5 → 3",
    "Sum formula (or XOR)", "numbers from 1 to n, exactly one is missing",
    "For each number from 1 to n, search the array: O(n²). Or mark seen numbers in a flag array: O(n) extra space.",
    "The sum of 1 to n is n(n + 1) / 2. Subtract the sum of the array. What is left is the missing number. (XOR version: XOR all of 1..n with all array items.)",
    "O(n)", "O(1)", "n is the array length + 1. The sum can overflow in Java and C++, so use long, or use the XOR way.",
    ["[1, 2, 4, 5], n = 5", "Expected sum = 5 × 6 / 2 = 15", "Array sum = 12", "15 − 12 = 3 ✓"],
    { java: "Use long for n * (n + 1) / 2 when n is large.", cpp: "Use long long for n * (n + 1) / 2 when n is large." }),
  F(10, "A", "Union of two sorted arrays", "Return the sorted union of two sorted arrays, with no repeated values.", "[1, 2, 2, 4] and [2, 3, 4] → [1, 2, 3, 4]",
    "Merge with two pointers, skip repeats", "union of two sorted arrays",
    "Put both arrays in a set, then sort: O((n + m) log(n + m)).",
    "Two pointers i and j. Take the smaller value. Add it only if it is different from the last value in the result. When one array ends, finish the other the same way.",
    "O(n + m)", "O(1) extra (output aside)", "Compare with the LAST item of the result, not with a neighbour in the same array. When both values are equal, move both pointers.",
    ["a = [1, 2, 2, 4], b = [2, 3, 4]", "1 is smaller → [1]", "2 = 2 → add 2 → [1, 2], move both", "a has 2, b has 3: 2 is the same as the last → skip", "3 < 4 → add 3 → [1, 2, 3]", "4 = 4 → add 4 → [1, 2, 3, 4] ✓"]),
  F(11, "A", "Intersection of two sorted arrays", "Return the common elements of two sorted arrays.", "[1, 2, 2, 3, 3, 4, 5, 6] and [2, 3, 3, 5, 6, 6, 7] → [2, 3, 3, 5, 6]",
    "Two pointers: move the smaller", "common elements of two sorted arrays",
    "For every element of a, search b: O(n·m).",
    "Pointers i and j. If a[i] = b[j]: add it and move both. If a[i] < b[j]: i + 1. Otherwise j + 1.",
    "O(n + m)", "O(1) extra (output aside)", "Move the pointer with the smaller value. On a match, move both so each copy is used once.",
    ["a = [1, 2, 2, 3, 3, 4, 5, 6], b = [2, 3, 3, 5, 6, 6, 7]", "1 < 2 → i + 1", "2 = 2 → add 2, move both", "a has 2, b has 3: 2 < 3 → i + 1", "3 = 3 → add; 3 = 3 → add", "4 < 5 → i + 1; 5 = 5 → add; 6 = 6 → add", "Result [2, 3, 3, 5, 6] ✓"],
    {}, "Repeated values: this keeps matching copies (a 2 in both arrays gives one 2). If a version wants unique values only, skip repeats."),
  F(15, "A2", "Print the matrix in spiral manner", "Return all items of the matrix in spiral order.", "[[1, 2, 3], [4, 5, 6], [7, 8, 9]] → 1 2 3 6 9 8 7 4 5",
    "Four borders that shrink", "print or return in spiral order",
    "Mark visited cells in a second matrix and turn when blocked: O(n·m) extra space.",
    "Keep top, bottom, left, right. Go along the top row (then top + 1), down the right column (right − 1), along the bottom row if top ≤ bottom (bottom − 1), up the left column if left ≤ right (left + 1). Repeat while top ≤ bottom and left ≤ right.",
    "O(n·m)", "O(1) extra (output aside)", "Check top ≤ bottom and left ≤ right before the bottom row and the left column. If you skip it, a single row or column is printed twice.",
    ["3×3: top 0, bottom 2, left 0, right 2", "Top row: 1 2 3. Right column: 6 9", "Bottom row: 8 7. Left column: 4", "Now top = bottom = left = right = 1: top row gives 5", "1 2 3 6 9 8 7 4 5 ✓"]),
  Mi(16, "A2", "Pascal's Triangle I", "Given a row r and a column c (counting from 1), find the value at that place in Pascal's triangle.", "r = 5, c = 3 → 6",
    "The value is C(r − 1, c − 1): choose k = c − 1 from n = r − 1. Compute it in a loop: res = res × (n − i) / (i + 1) for i from 0 to k − 1. O(c) time, O(1) space.",
    "Multiply first and then divide, so the division is always exact. Use long in Java and C++.",
    { java: "Use long for res.", cpp: "Use long long for res." }),
  Mi(17, "A2", "Pascal's Triangle II", "Print the n-th row of Pascal's triangle.", "n = 5 → 1 4 6 4 1",
    "Each item comes from the one before it: next = prev × (n − col) / col, starting with 1 and col = 1 to n − 1. O(n) time, O(1) extra space.",
    "Row n has n items. Multiply before you divide. The formula is the same as in nCr, one step at a time."),
  F(19, "A2", "Rotate matrix by 90 degrees", "Rotate an n × n matrix 90 degrees clockwise, in place.", "[[1, 2, 3], [4, 5, 6], [7, 8, 9]] → [[7, 4, 1], [8, 5, 2], [9, 6, 3]]",
    "Transpose, then reverse each row", "rotate the matrix, in place",
    "Make a new matrix with ans[j][n − 1 − i] = a[i][j]: O(n²) extra space.",
    "Transpose in place (swap a[i][j] and a[j][i] for j > i). Then reverse every row.",
    "O(n²)", "O(1)", "Swap only the upper triangle (j > i), or you undo your own swaps. For anticlockwise, reverse every row first and then transpose.",
    ["[[1, 2, 3], [4, 5, 6], [7, 8, 9]]", "Transpose: [[1, 4, 7], [2, 5, 8], [3, 6, 9]]", "Reverse each row: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] ✓"]),
  F(20, "A2", "Set Matrix Zeroes", "If a cell is 0, set its whole row and whole column to 0. Do it in place.", "[[1, 1, 1], [1, 0, 1], [1, 1, 1]] → [[1, 0, 1], [0, 0, 0], [1, 0, 1]]",
    "Use the first row and first column as markers", "if a cell is 0, zero its row and column, in place",
    "Copy the matrix and zero the rows and columns using the copy: O(n·m) extra space.",
    "Better: two arrays, row[] and col[], remember which rows and columns have a zero (O(n + m) space). Best: use the first row and first column of the matrix itself as those arrays, with one extra flag for column 0.",
    "O(n·m)", "O(1)", "Zero the inside cells first and the first row and first column last. Remember if column 0 had a zero before you use it as markers.",
    ["[[1, 1, 1], [1, 0, 1], [1, 1, 1]]", "Cell (1, 1) is 0 → mark a[1][0] = 0 and a[0][1] = 0", "Inner cells: zero a cell if its row marker or column marker is 0 → (1, 1), (1, 2), (2, 1)", "Column-0 flag is fine, first row had no zero → nothing more", "[[1, 0, 1], [0, 0, 0], [1, 0, 1]] ✓"]),
  F(24, "A2", "Sort an array of 0's 1's and 2's", "The array has only 0, 1 and 2. Sort it in one pass, without a sort function.", "[2, 0, 1] → [0, 1, 2]",
    "Dutch national flag: three pointers", "only 0, 1 and 2, sort in one pass",
    "Count the 0s, 1s and 2s, then write them back (two passes): O(n). Or a normal sort: O(n log n).",
    "low = 0, mid = 0, high = n − 1. If a[mid] is 0: swap(low, mid), low + 1, mid + 1. If 1: mid + 1. If 2: swap(mid, high), high − 1.",
    "O(n)", "O(1)", "After swapping with high, do NOT move mid, because the new value at mid is not checked yet. After swapping with low it is safe to move mid.",
    ["[2, 0, 1], low = 0, mid = 0, high = 2", "a[0] = 2 → swap(0, 2) → [1, 0, 2], high = 1", "a[0] = 1 → mid = 1", "a[1] = 0 → swap(0, 1) → [0, 1, 2], low = 1, mid = 2", "mid > high, stop → [0, 1, 2] ✓"]),
  Mi(71, "S", "Remove Outermost Parentheses", "Remove the outermost pair of every primitive group in a valid parentheses string.", "(()())(()) → ()()()",
    "Walk with a depth counter. For '(': keep it if depth > 0, then depth + 1. For ')': depth − 1, then keep it if depth > 0. O(n) time.",
    "Check depth BEFORE adding for '(' and AFTER subtracting for ')'. Build the answer with a list or StringBuilder."),
  Mi(72, "S", "Maximum Nesting Depth of the Parentheses", "Find the biggest number of brackets open at the same time. Other characters are ignored.", "(1+(2*3)+((8)/4))+1 → 3",
    "Keep cur and best. '(' → cur + 1 and best = max(best, cur). ')' → cur − 1. Skip other characters. O(n) time, O(1) space.",
    "Update best right after you add one, not after you subtract."),
  Mi(73, "S", "Roman to Integer", "Convert a Roman numeral to a number.", "MCMXCIV → 1994",
    "Use a map of symbol values. Go left to right: if a symbol is smaller than the one on its right, subtract it. Otherwise add it. O(n) time.",
    "Look at the next symbol, and be careful at the last index. M(1000) − C(100) + M(1000) − X(10) + C(100) − I(1) + V(5) = 1994."),
  Mi(74, "S", "String to Integer (atoi)", "Convert a string to a 32-bit integer by the atoi rules.", "'   -42abc' → −42",
    "Skip leading spaces. Read one optional + or −. Read digits: result = result × 10 + digit. Stop at the first non-digit. Clamp to the 32-bit range.",
    "Check for overflow BEFORE you multiply by 10. No digits at all means 0.",
    { python: "Python integers never overflow, so clamp at the end with min and max.", java: "Use a long, or check result > (MAX - digit) / 10 before multiplying.", cpp: "Use a long long, or check result > (INT_MAX - digit) / 10 before multiplying." }),
  F(76, "S", "Longest Palindromic Substring", "Find the longest substring that reads the same forwards and backwards.", "babad → bab (or aba)",
    "Expand around the center", "longest palindromic substring",
    "Check every substring to see if it is a palindrome: O(n³).",
    "Every palindrome has a center: n single letters (odd length) and n − 1 gaps between letters (even length). From each center, expand outward while both sides match. Remember the longest.",
    "O(n²)", "O(1)", "Try both centers, (i, i) and (i, i + 1). Save the start index and the length, and cut the substring only at the end.",
    ["babad", "Center at index 1 ('a'): b = b → 'bab', length 3", "Center at index 2 ('b'): a = a → 'aba', then b ≠ d, length 3", "Longest is 3 → 'bab' ✓ ('aba' is also correct)"]),
  Mi(77, "S", "Sum of Beauty of All Substrings", "The beauty of a string is (highest letter count) − (lowest letter count among letters that appear). Add the beauty of every substring.", "aabcb → 5",
    "For each start i, extend the end j to the right and keep a count array of 26 letters. Beauty = max count − min non-zero count. Add it to the total. O(26·n²) time.",
    "The minimum must ignore letters with count 0. Reset the count array for each new start.")
]);

  // ---- Pseudocode for every card in this block (S = id, pseudo lines, optional walk-through lines for mini cards) ----
  const S = (id, pseudo, lines) => {
    const c = window.DSA_DECK.cards.find(x => x.id === id);
    c.steps = { lines: lines || (c.steps && c.steps.lines) || [], pseudo };
  };
  S(1, [`for i from 0 to n - 1:`, `    if a[i] == x: return i      // first match`, `return -1                       // only after the whole loop`],
    [`[4, 9, 2, 7], x = 2`, `i = 0: 4 ≠ 2, go on`, `i = 1: 9 ≠ 2, go on`, `i = 2: 2 = 2 → return 2 ✓`, `If x were 5: the loop ends and we return −1`]);
  S(2, [`max = a[0]                      // not 0`, `for i from 1 to n - 1:`, `    if a[i] > max: max = a[i]`, `return max`],
    [`[3, 8, 1, 6], max = 3`, `8 > 3 → max = 8`, `1 > 8? no.  6 > 8? no`, `Answer 8 ✓`]);
  S(3, [`largest = -infinity;  second = -infinity`, `for x in a:`, `    if x > largest:`, `        second = largest        // move the old largest down FIRST`, `        largest = x`, `    else if x > second and x != largest:`, `        second = x`, `return second                   // still -infinity → no second, return -1`],
    [`[7, 7, 5, 3], largest = second = −∞`, `7: bigger than largest → second = −∞, largest = 7`, `7: not bigger than largest; equals largest → ignore`, `5: bigger than second and ≠ 7 → second = 5`, `3: not bigger than 5 → ignore`, `Answer 5 ✓`]);
  S(4, [`count = 0;  best = 0`, `for x in a:`, `    if x == 1:`, `        count = count + 1`, `        best = max(best, count)`, `    else:`, `        count = 0`, `return best`],
    [`[1, 1, 0, 1, 1, 1]`, `1 → count 1, best 1.   1 → count 2, best 2`, `0 → count 0`, `1 → count 1.  1 → count 2.  1 → count 3, best 3`, `Answer 3 ✓`]);
  S(5, [`temp = a[0]                     // save it first`, `for i from 0 to n - 2:`, `    a[i] = a[i + 1]            // shift left, left to right`, `a[n - 1] = temp`],
    [`[1, 2, 3, 4, 5], temp = 1`, `a[0] = 2, a[1] = 3, a[2] = 4, a[3] = 5`, `a[4] = temp = 1`, `[2, 3, 4, 5, 1] ✓`]);
  S(6, [`k = k % n`, `reverse(a, 0, k - 1)             // the first k`, `reverse(a, k, n - 1)             // the rest`, `reverse(a, 0, n - 1)             // the whole array`, ``, `reverse(a, l, r):`, `    while l < r:`, `        swap(a[l], a[r])`, `        l = l + 1;  r = r - 1`]);
  S(7, [`j = 0                           // next place for a non-zero`, `for i from 0 to n - 1:`, `    if a[i] != 0:`, `        swap(a[i], a[j])`, `        j = j + 1`]);
  S(8, [`if n == 0: return 0`, `j = 0                           // last unique value`, `for i from 1 to n - 1:`, `    if a[i] != a[j]:`, `        j = j + 1`, `        a[j] = a[i]`, `return j + 1                    // a count, not an index`]);
  S(9, [`expected = n * (n + 1) / 2`, `actual = sum of all items in a`, `return expected - actual`, ``, `// XOR way (no overflow):`, `x = 0`, `for v from 1 to n: x = x XOR v`, `for y in a:        x = x XOR y`, `return x`]);
  S(10, [`i = 0;  j = 0;  result = []`, `while i < n and j < m:`, `    if a[i] < b[j]:    take = a[i];  i = i + 1`, `    else if a[i] > b[j]: take = b[j];  j = j + 1`, `    else:              take = a[i];  i = i + 1;  j = j + 1   // equal: use both`, `    add_if_new(take)`, `while i < n: add_if_new(a[i]);  i = i + 1`, `while j < m: add_if_new(b[j]);  j = j + 1`, ``, `add_if_new(v): if result is empty or result.last != v: append v`]);
  S(11, [`i = 0;  j = 0;  result = []`, `while i < n and j < m:`, `    if a[i] == b[j]:`, `        append a[i] to result;  i = i + 1;  j = j + 1`, `    else if a[i] < b[j]:  i = i + 1`, `    else:                 j = j + 1`, `return result`]);
  S(15, [`top = 0;  bottom = n - 1;  left = 0;  right = m - 1`, `while top <= bottom and left <= right:`, `    for c from left to right:  add a[top][c]`, `    top = top + 1`, `    for r from top to bottom:  add a[r][right]`, `    right = right - 1`, `    if top <= bottom:`, `        for c from right down to left:  add a[bottom][c]`, `        bottom = bottom - 1`, `    if left <= right:`, `        for r from bottom down to top:  add a[r][left]`, `        left = left + 1`]);
  S(16, [`n = r - 1;  k = c - 1             // we want C(n, k)`, `res = 1`, `for i from 0 to k - 1:`, `    res = res * (n - i) / (i + 1)    // multiply first, then divide`, `return res`],
    [`r = 5, c = 3  →  n = 4, k = 2`, `i = 0: res = 1 × 4 / 1 = 4`, `i = 1: res = 4 × 3 / 2 = 6`, `Answer 6 ✓`]);
  S(17, [`res = 1;  print 1`, `for col from 1 to n - 1:`, `    res = res * (n - col) / col`, `    print res`],
    [`n = 5`, `start: 1`, `col 1: 1 × 4 / 1 = 4`, `col 2: 4 × 3 / 2 = 6`, `col 3: 6 × 2 / 3 = 4`, `col 4: 4 × 1 / 4 = 1`, `Row: 1 4 6 4 1 ✓`]);
  S(19, [`// 1) transpose`, `for i from 0 to n - 1:`, `    for j from i + 1 to n - 1:       // upper triangle only`, `        swap(a[i][j], a[j][i])`, `// 2) reverse every row`, `for i from 0 to n - 1:`, `    reverse(a[i])`]);
  S(20, [`col0 = 1                        // does column 0 need zeroing?`, `for i from 0 to n - 1:`, `    if a[i][0] == 0: col0 = 0`, `    for j from 1 to m - 1:`, `        if a[i][j] == 0:`, `            a[i][0] = 0;  a[0][j] = 0   // mark row i and column j`, `for i from n - 1 down to 0:         // backwards, so markers stay safe`, `    for j from m - 1 down to 1:`, `        if a[i][0] == 0 or a[0][j] == 0: a[i][j] = 0`, `    if col0 == 0: a[i][0] = 0`]);
  S(24, [`low = 0;  mid = 0;  high = n - 1`, `while mid <= high:`, `    if a[mid] == 0:`, `        swap(a[low], a[mid]);  low = low + 1;  mid = mid + 1`, `    else if a[mid] == 1:`, `        mid = mid + 1`, `    else:`, `        swap(a[mid], a[high]);  high = high - 1   // do NOT move mid`]);
  S(71, [`depth = 0;  result = ""`, `for ch in s:`, `    if ch == "(":`, `        if depth > 0: add ch to result      // check BEFORE adding`, `        depth = depth + 1`, `    else:`, `        depth = depth - 1`, `        if depth > 0: add ch to result      // check AFTER subtracting`, `return result`],
    [`(()())(())`, `( : depth is 0 → skip it, depth = 1`, `( : depth 1 → keep, depth = 2`, `) : depth = 1, still > 0 → keep`, `( : keep, depth = 2.   ) : keep, depth = 1`, `) : depth = 0 → skip.  First group gives ()()`, `Second group (()) gives ()  →  ()()() ✓`]);
  S(72, [`cur = 0;  best = 0`, `for ch in s:`, `    if ch == "(":`, `        cur = cur + 1`, `        best = max(best, cur)`, `    else if ch == ")":`, `        cur = cur - 1`, `return best`],
    [`(1+(2*3)+((8)/4))+1  → only the brackets matter: ( ( ) ( ( ) ) )`, `( → cur 1, best 1`, `( → cur 2, best 2`, `) → cur 1`, `( → cur 2.   ( → cur 3, best 3`, `) → 2.   ) → 1.   ) → 0`, `Answer 3 ✓`]);
  S(73, [`value = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 }`, `total = 0`, `for i from 0 to n - 1:`, `    if i < n - 1 and value[s[i]] < value[s[i + 1]]:`, `        total = total - value[s[i]]     // like IV or CM`, `    else:`, `        total = total + value[s[i]]`, `return total`],
    [`MCMXCIV`, `M: next C is smaller → +1000 = 1000`, `C: next M is bigger → −100 = 900`, `M: next X is smaller → +1000 = 1900`, `X: next C is bigger → −10 = 1890`, `C: next I is smaller → +100 = 1990`, `I: next V is bigger → −1 = 1989`, `V: last symbol → +5 = 1994 ✓`]);
  S(74, [`i = 0`, `while i < n and s[i] == " ": i = i + 1       // skip spaces`, `sign = 1`, `if i < n and s[i] is "+" or "-":`, `    if s[i] == "-": sign = -1`, `    i = i + 1`, `result = 0`, `while i < n and s[i] is a digit:`, `    d = digit value of s[i]`, `    if result > (MAX - d) / 10:                  // would overflow`, `        return (sign == 1) ? MAX : MIN`, `    result = result * 10 + d`, `    i = i + 1`, `return sign * result                        // MAX = 2^31 - 1, MIN = -2^31`],
    [`'   -42abc'`, `Skip the 3 spaces`, `See '-' → sign = −1`, `'4' → result 4.   '2' → result 42`, `'a' is not a digit → stop`, `sign × result = −42 ✓`]);
  S(76, [`best_start = 0;  best_len = 1`, `for center from 0 to n - 1:`, `    expand(center, center)             // odd length`, `    expand(center, center + 1)         // even length`, `return s from best_start, length best_len`, ``, `expand(l, r):`, `    while l >= 0 and r < n and s[l] == s[r]:`, `        l = l - 1;  r = r + 1`, `    length = r - l - 1                 // the loop stops one step too far`, `    if length > best_len: best_len = length;  best_start = l + 1`]);
  S(77, [`total = 0`, `for i from 0 to n - 1:`, `    count = array of 26 zeros          // reset for every start`, `    for j from i to n - 1:`, `        count[s[j]] = count[s[j]] + 1`, `        hi = largest value in count`, `        lo = smallest value in count that is > 0`, `        total = total + (hi - lo)`, `return total`],
    [`aabcb`, `start 0: a, aa, aab, aabc, aabcb → beauty 0, 0, 1, 1, 1`, `start 1: a, ab, abc, abcb → 0, 0, 0, 1`, `start 2: b, bc, bcb → 0, 0, 1`, `start 3 and 4: only 0`, `Total 3 + 1 + 1 = 5 ✓`]);
})();
