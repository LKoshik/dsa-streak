// DSA Streak flashcards, BLOCK 4: Recursion (#78-82, 84-92), 14 cards.
// Same deck format as the other blocks. (Wrapped in a function so helper names do not clash with block 3.)
(function () {
  window.DSA_DECK = window.DSA_DECK || { templates: [], cards: [] };
  const F = (id, name, question, example, hint, signal, brute, better, time, space, trap, lines, bites, check) => ({
    id, type: "full", block: 4, group: "R", name, question, example, hint, signal, brute, better, time, space, trap,
    steps: { lines, pseudo: [] }, template: null, bites: bites || {}, ...(check ? { check } : {})
  });
  const Mi = (id, name, question, example, idea, trap, bites, check) => ({
    id, type: "mini", block: 4, group: "R", name, question, example, idea, trap, template: null, bites: bites || {}, ...(check ? { check } : {})
  });
  window.DSA_DECK.cards.push(...[
    F(78, "Pow(x,n)", "Compute x to the power n. n can be very big or negative.", "x = 2, n = 10 → 1024",
      "Fast power (binary exponentiation)", "x to the power n, n is huge or negative",
      "Multiply x by itself n times: O(n). Too slow for a big n.",
      "If n is even: x^n = (x^(n/2))². If n is odd: x^n = x × (x^(n/2))², where n / 2 rounds down. So n halves at every step. If n is negative, compute with -n and return 1 / result.",
      "O(log n)", "O(log n) for the recursion (O(1) if you use a loop)",
      "Base case: n = 0 returns 1. Square the half result once, do not call the function twice. Handle negative n at the start.",
      ["pow(2, 10) = pow(2, 5)²", "pow(2, 5) = 2 × pow(2, 2)²   (odd: one extra x, and 5 / 2 rounds down to 2)", "pow(2, 2) = pow(2, 1)²;  pow(2, 1) = 2 × pow(2, 0)² = 2 × 1 = 2", "Coming back: 2² = 4, then 2 × 4² = 32, then 32² = 1024 ✓"],
      { java: "n = -2³¹: -n does not fit in an int. Store n in a long first.", cpp: "n = -2³¹: -n does not fit in an int. Store n in a long long first." }),
    F(79, "Generate Parentheses", "Given n pairs of brackets, generate all valid combinations.", "n = 3 → ((())), (()()), (())(), ()(()), ()()()",
      "Backtracking with open and close counts", "generate all valid combinations of n pairs",
      "Build all 2^(2n) strings of ( and ), then keep only the valid ones.",
      "Build one character at a time. Add '(' if open < n. Add ')' if close < open. When the length is 2n, save the string.",
      "O(4ⁿ / √n)", "O(n) depth (output aside)",
      "The rule close < open before adding ')' keeps every string valid, so you never need to check at the end. If you share one string, remove the last character after each try.",
      ["n = 2. Start ''", "'(' → '((' (open is 2 now) → only ')' allowed → '(()' → '(())' length 4, save", "Back at '(' → ')' gives '()' → '(' gives '()(' → ')' gives '()()' length 4, save", "Result: (()), ()() ✓"]),
    F(80, "Power Set", "Return all subsets of an array of different numbers.", "[1, 2, 3] → [], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]",
      "Take or skip each element", "all subsets, power set",
      "Bit masks: for every number from 0 to 2ⁿ − 1, pick the elements whose bit is 1. Same O(n · 2ⁿ) cost and not recursive, so it is a fine alternative. The take-or-skip recursion is the one the later backtracking cards build on.",
      "At index i, you have two choices: skip a[i], or take it. Then go to i + 1. When i = n, save a copy of the current list.",
      "O(n · 2ⁿ)", "O(n) recursion (output aside)",
      "Save a COPY of the list, because the same list keeps changing. After the 'take' branch, remove the last element (backtrack).",
      ["a = [1, 2]", "skip 1 → skip 2 → save []", "skip 1 → take 2 → save [2]", "take 1 → skip 2 → save [1]", "take 1 → take 2 → save [1, 2]", "4 subsets = 2² ✓ (order can be different)"]),
    F(81, "Count Good Numbers", "A digit string of length n is good if digits at even positions (0, 2, 4…) are even and digits at odd positions are prime. Count good strings, modulo 10⁹ + 7.", "n = 4 → 400",
      "Counting + fast power", "count the strings, answer modulo 10⁹ + 7",
      "Make every digit string and test it. Impossible, because n can be 10¹⁵.",
      "Even positions: there are ⌈n / 2⌉ of them, 5 choices each (0, 2, 4, 6, 8). Odd positions: ⌊n / 2⌋ of them, 4 choices each (2, 3, 5, 7). Answer = 5^⌈n/2⌉ × 4^⌊n/2⌋ mod (10⁹ + 7), using fast power.",
      "O(log n)", "O(1) with a loop",
      "Take the mod after every multiplication. Positions start at 0, so for an odd n there is one more even position than odd positions.",
      ["n = 4: 2 even positions, 2 odd positions", "5² = 25 and 4² = 16", "25 × 16 = 400 ✓", "n = 1: one even position → 5"],
      { java: "n goes up to 10¹⁵, so n itself must be a long. Use long for the multiplications too, and take the mod each time.", cpp: "n goes up to 10¹⁵, so n itself must be a long long. Use long long for the multiplications too, and take the mod each time." }),
    F(82, "Reverse a Stack", "Reverse a stack using recursion only. Do not use another stack or array.", "stack (top first) 3, 2, 1 → 1, 2, 3",
      "Two recursions: pop everything, then insert at the bottom", "reverse a stack using recursion only",
      "Pop everything into a list and push back. It works, but the list is extra space.",
      "reverse(s): if s is empty, stop. Pop x, call reverse(s), then call insertAtBottom(s, x). insertAtBottom(s, x): if s is empty, push x. Else pop y, call insertAtBottom(s, x), then push y back.",
      "O(n²)", "O(n) recursion",
      "You need two functions. insertAtBottom must pop, recurse, and then push back what it popped.",
      ["Stack bottom → top: [1, 2, 3]", "reverse pops 3, then 2, then 1, and the stack is empty", "insertAtBottom(1) → [1]", "insertAtBottom(2): pop 1, push 2 → [2], push 1 back → [2, 1]", "insertAtBottom(3): the same way → [3, 2, 1]", "Bottom → top [3, 2, 1], so the top is 1 now ✓"]),
    Mi(84, "Check if there exists a subsequence with sum K", "Is there a subsequence of the array whose sum is exactly k?", "[1, 2, 3], k = 5 → true (2 + 3)",
      "At every index take or skip the element: f(i, sum). If sum = k, return true. If i = n, return false. Return f(i + 1, sum + a[i]) OR f(i + 1, sum). O(2ⁿ) time, O(n) space.",
      "Return true as soon as one path works, so you stop early. A subsequence can skip elements; a subarray cannot."),
    Mi(85, "Count all subsequences with sum K", "Count the subsequences whose sum is exactly k.", "[1, 2, 1], k = 2 → 2  (the two 1s, and the 2)",
      "The same take or skip recursion, but return a number: f(i + 1, sum + a[i]) + f(i + 1, sum). At i = n return 1 if sum = k, else 0. O(2ⁿ) time.",
      "ADD the two results (not OR). Count only at i = n so every subsequence is counted once. Stopping early when sum > k is only safe if all numbers are positive."),
    Mi(86, "Generate Binary Strings Without Consecutive 1s", "Generate all binary strings of length n with no two 1s next to each other.", "n = 3 → 000, 001, 010, 100, 101",
      "Build left to right. You can always put 0. You can put 1 only if the previous character is not 1. At length n, save the string. O(2ⁿ) time, O(n) depth.",
      "Pass the previous character as a parameter. The first position has no previous character, so 1 is allowed there."),
    F(87, "Combination Sum", "Find all unique combinations that add up to the target. You can use the same number again and again. All numbers are different.", "[2, 3, 6, 7], target = 7 → [2, 2, 3], [7]",
      "Backtracking: stay on the number or move on", "the same number can be used many times",
      "Try every sequence of numbers and remove repeated combinations with a set. Too much repeated work.",
      "At index i: if a[i] ≤ remaining, take it and STAY at i (it can be used again). Then skip it and move to i + 1. If remaining = 0, save a copy. If i = n, stop.",
      "About 2^(target ÷ smallest number)", "O(n + target ÷ smallest number) depth",
      "After 'take', stay at the same index. After the call, remove the number (backtrack). Save a copy of the list.",
      ["[2, 3, 6, 7], target 7", "take 2 (5 left), take 2 (3 left), take 2 (1 left): nothing fits, go back", "At 3 left, skip 2 and take 3 → 0 left → save [2, 2, 3]", "Later: skip 2, 3, 6; take 7 → save [7]", "Result [2, 2, 3], [7] ✓"]),
    F(88, "Combination Sum II", "Each number can be used only once. The array can have repeated values. Find all unique combinations that add up to the target.", "[1, 1, 2, 5, 6, 7, 10], target = 8 → [1, 1, 6], [1, 2, 5], [1, 7], [2, 6]",
      "Sort + skip equal values at the same level", "each number once, no repeated combinations",
      "Find all combinations and remove repeated ones with a set. It needs extra work and memory.",
      "Sort the array. Loop i from start: skip a[i] if i > start and a[i] = a[i − 1]. If a[i] > remaining, break (the rest are bigger). Take a[i] and recurse from i + 1.",
      "O(2ⁿ · k)", "O(n) depth",
      "Skip with i > start, not i > 0. The same value may appear deeper in a path (like two 1s), but not twice as the first pick at one level. Recurse with i + 1.",
      ["Sorted [1, 1, 2, 5, 6, 7, 10], target 8", "Take the first 1 (7 left). Next level: take the second 1 (i = start, allowed) → 6 left → take 6 → [1, 1, 6]", "At the top level the second 1 has i > start and equals the one before, so it is skipped. That stops [1, 2, 5] and [1, 7] from coming twice", "Result [1, 1, 6], [1, 2, 5], [1, 7], [2, 6] ✓"]),
    Mi(89, "Subsets I", "Return the sum of every subset of the array.", "[2, 3] → 0, 2, 3, 5 (order can differ)",
      "Take or skip each element and carry the running sum. At i = n, save the sum. There are 2ⁿ sums. O(2ⁿ) time, O(n) depth (output aside).",
      "Save at i = n, once per path. The empty subset gives 0. Sort the answer if the question asks for sorted order.",
      {}, "In this sheet 'Subsets I' means the subset SUMS. If a version asks for the subsets themselves, it is the same as Power Set (#80)."),
    F(90, "Subsets II", "The array can have repeated values. Return all unique subsets.", "[1, 2, 2] → [], [1], [1, 2], [1, 2, 2], [2], [2, 2]",
      "Sort + skip equal values at the same level", "unique subsets, the array has repeated values",
      "Make all 2ⁿ subsets and remove repeated ones with a set of sorted lists.",
      "Sort. Recurse with a start index: save a copy of the current list, then for i from start to n − 1: skip a[i] if i > start and a[i] = a[i − 1]; add a[i], recurse with i + 1, remove a[i].",
      "O(n · 2ⁿ)", "O(n) depth (output aside)",
      "Sort first, or equal values are not next to each other. Skip with i > start (same level), not i > 0.",
      ["Sorted [1, 2, 2]. Save []", "i = 0: add 1 → save [1] → add 2 → save [1, 2] → add the second 2 → save [1, 2, 2]", "i = 1: add 2 → save [2] → add the second 2 → save [2, 2]", "i = 2 at the top: equals the one before and i > start → skip", "6 subsets ✓"]),
    F(91, "Combination Sum III", "Find all combinations of exactly k different numbers from 1 to 9 that add up to n.", "k = 3, n = 7 → [1, 2, 4]",
      "Backtracking with two limits", "k numbers from 1 to 9, each used once",
      "Check all subsets of 1 to 9 (only 512) and keep those with size k and sum n.",
      "Recurse with a start number: for i from start to 9, add i, recurse with i + 1, remove i. When k numbers are chosen, save if the sum is n. Stop early if the sum is already more than n.",
      "O(C(9, k) · k)", "O(k) depth",
      "Save only when you have exactly k numbers AND the sum is n. All numbers are positive, so stop as soon as the sum is too big. Next start is i + 1 so no number repeats.",
      ["k = 3, n = 7", "Take 1, take 2: sum 3. Take 3 → sum 6 with 3 numbers, not 7. Take 4 → sum 7 with 3 numbers ✓ [1, 2, 4]", "Every other choice makes the sum too big or too small", "Result [1, 2, 4] ✓"]),
    F(92, "Letter Combinations of a Phone Number", "Digits 2 to 9 map to letters like a phone keypad. Return all letter combinations the digits can make.", "'23' → ad, ae, af, bd, be, bf, cd, ce, cf",
      "Backtracking, one digit per level", "digits to letters, all combinations",
      "Nested loops, one for each digit. But you do not know how many digits there are, so you need recursion (or a list that grows digit by digit).",
      "Map: 2 abc, 3 def, 4 ghi, 5 jkl, 6 mno, 7 pqrs, 8 tuv, 9 wxyz. At position i, for every letter of digit i, add it and go to i + 1. When i = number of digits, save the string.",
      "O(4ⁿ · n)", "O(n) depth (output aside)",
      "If the input is empty, return an empty list, not a list with an empty string. The digits 7 and 9 have four letters, the others three.",
      ["'23': digit 2 gives a, b, c. Digit 3 gives d, e, f", "a → ad, ae, af", "b → bd, be, bf", "c → cd, ce, cf", "3 × 3 = 9 combinations ✓"])
  ]);

  // ---- Pseudocode for every card in this block (S = id, pseudo lines, optional walk-through lines for mini cards) ----
  const S = (id, pseudo, lines) => {
    const c = window.DSA_DECK.cards.find(x => x.id === id);
    c.steps = { lines: lines || (c.steps && c.steps.lines) || [], pseudo };
  };
  S(78, [`power(x, n):`, `    if n < 0: return 1 / power(x, -n)`, `    if n == 0: return 1`, `    half = power(x, n / 2)           // integer division, call it ONCE`, `    if n is even: return half * half`, `    else:         return x * half * half   // odd n: one extra x`]);
  S(79, [`generate(current, open, close):`, `    if length(current) == 2 * n:`, `        save current;  return`, `    if open < n:      generate(current + "(", open + 1, close)`, `    if close < open:  generate(current + ")", open, close + 1)`, ``, `generate("", 0, 0)`]);
  S(80, [`solve(i, current):`, `    if i == n:`, `        save a copy of current;  return`, `    solve(i + 1, current)            // skip a[i]`, `    current.add(a[i])`, `    solve(i + 1, current)            // take a[i]`, `    current.removeLast()             // backtrack`, ``, `solve(0, [])`]);
  S(81, [`MOD = 1000000007`, `evenPositions = (n + 1) / 2          // integer division`, `oddPositions  = n / 2`, `return power(5, evenPositions) * power(4, oddPositions) % MOD`, ``, `power(b, e):                         // fast power with mod`, `    result = 1;  b = b % MOD`, `    while e > 0:`, `        if e is odd: result = result * b % MOD`, `        b = b * b % MOD`, `        e = e / 2`, `    return result`]);
  S(82, [`reverse(s):`, `    if s is empty: return`, `    x = s.pop()`, `    reverse(s)`, `    insertAtBottom(s, x)`, ``, `insertAtBottom(s, x):`, `    if s is empty:  s.push(x);  return`, `    y = s.pop()`, `    insertAtBottom(s, x)`, `    s.push(y)                        // put back what we took out`]);
  S(84, [`f(i, sum):`, `    if sum == k: return true`, `    if i == n:   return false`, `    if f(i + 1, sum + a[i]): return true     // take a[i]`, `    return f(i + 1, sum)                     // skip a[i]`],
    [`[1, 2, 3], k = 5`, `Take 1, take 2, take 3 → sum 6, no.  Take 1, take 2, skip 3 → sum 3, no`, `Take 1, skip 2, take 3 → sum 4, no.  Take 1, skip 2, skip 3 → sum 1, no`, `Skip 1, take 2, take 3 → sum 5 = k → return true ✓`]);
  S(85, [`f(i, sum):`, `    if i == n:`, `        return 1 if sum == k else 0`, `    return f(i + 1, sum + a[i]) + f(i + 1, sum)    // take + skip`],
    [`[1, 2, 1], k = 2`, `All 8 choices give sums: 0, 1, 2, 3, 1, 2, 3, 4`, `Sum 2 appears for [2], and for [1, 1] (first and last 1)`, `Answer 2 ✓`]);
  S(86, [`gen(current, prev):`, `    if length(current) == n:`, `        save current;  return`, `    gen(current + "0", "0")                  // 0 is always allowed`, `    if prev != "1":`, `        gen(current + "1", "1")              // 1 only after a 0`, ``, `gen("", "0")`],
    [`n = 3`, `Start: put 0 or 1`, `0 → 00 → 000 and 001`, `0 → 01 → only 010 (after a 1, only 0 is allowed)`, `1 → 10 → 100 and 101`, `11 is never made.  5 strings ✓`]);
  S(87, [`solve(i, remaining, current):`, `    if remaining == 0:  save a copy of current;  return`, `    if i == n or remaining < 0:  return`, `    current.add(a[i])`, `    solve(i, remaining - a[i], current)      // take, STAY at i`, `    current.removeLast()`, `    solve(i + 1, remaining, current)         // skip, move on`]);
  S(88, [`sort(a)`, `solve(start, remaining, current):`, `    if remaining == 0:  save a copy of current;  return`, `    for i from start to n - 1:`, `        if i > start and a[i] == a[i - 1]: continue    // same value, same level`, `        if a[i] > remaining: break                     // sorted: the rest are bigger`, `        current.add(a[i])`, `        solve(i + 1, remaining - a[i], current)`, `        current.removeLast()`]);
  S(89, [`f(i, sum):`, `    if i == n:  save sum;  return`, `    f(i + 1, sum)                            // skip a[i]`, `    f(i + 1, sum + a[i])                     // take a[i]`, ``, `f(0, 0)`],
    [`[2, 3]`, `skip 2, skip 3 → sum 0`, `skip 2, take 3 → sum 3`, `take 2, skip 3 → sum 2`, `take 2, take 3 → sum 5`, `Sums 0, 3, 2, 5 ✓ (sort them if sorted order is needed)`]);
  S(90, [`sort(a)`, `solve(start, current):`, `    save a copy of current                   // every state is a subset`, `    for i from start to n - 1:`, `        if i > start and a[i] == a[i - 1]: continue`, `        current.add(a[i])`, `        solve(i + 1, current)`, `        current.removeLast()`, ``, `solve(0, [])`]);
  S(91, [`solve(start, current, sum):`, `    if size(current) == k:`, `        if sum == n: save a copy of current`, `        return`, `    for i from start to 9:`, `        if sum + i > n: break                // numbers only get bigger`, `        current.add(i)`, `        solve(i + 1, current, sum + i)`, `        current.removeLast()`, ``, `solve(1, [], 0)`]);
  S(92, [`map = { 2:"abc", 3:"def", 4:"ghi", 5:"jkl", 6:"mno", 7:"pqrs", 8:"tuv", 9:"wxyz" }`, `if digits is empty: return []`, ``, `solve(i, current):`, `    if i == length(digits):  save current;  return`, `    for each letter in map[digits[i]]:`, `        solve(i + 1, current + letter)`, ``, `solve(0, "")`]);
})();
